"""2D accuracy of the camera nodes per person: GT projected into each camera against detections."""

import numpy as np
import pytest

from posesim.calibration import look_at
from posesim.capacity import gt_pixels, match_people, summarise
from posesim.messages import Person2D, Pose2D

CAM = look_at("cam0", (0.0, -4.0, 2.5), (0, 0, 1.0), 60)


def body(x: float, y: float) -> np.ndarray:
    """A crude 17-joint body standing at (x, y): head to ankles down a 1.7 m line."""
    pts = np.zeros((17, 3))
    for i in range(17):
        pts[i] = (x + 0.15 * ((i % 3) - 1), y, 1.7 - 0.1 * i)
    return pts


def det(px: np.ndarray, conf: float = 0.9, noise: float = 0.0) -> Person2D:
    kp = np.hstack([px + noise, np.full((17, 1), conf)])
    return Person2D(bbox=[0, 0, 640, 480], score=0.9, keypoints=kp.tolist())


def pose(people: list[Person2D]) -> Pose2D:
    return Pose2D(camera_id="cam0", frame_id=1, t_capture=0.1, people=people)


def test_gt_pixels_projects_each_person_and_flags_what_is_out_of_view():
    out = gt_pixels(CAM, [body(0, 0), body(30, 0)])  # the second is far off to the side
    assert out[0].px.shape == (17, 2)
    assert out[0].visible.all()
    assert not out[1].visible.any()


def test_detections_are_matched_to_the_right_person_whatever_their_order():
    a, b = body(-1, 0), body(1, 0)
    gts = gt_pixels(CAM, [a, b])
    p = pose([det(gts[1].px), det(gts[0].px)])  # b first
    errs = match_people(CAM, gts, p)
    assert errs[0] == pytest.approx(0, abs=1e-6)
    assert errs[1] == pytest.approx(0, abs=1e-6)


def test_the_error_is_the_pixel_distance_over_the_torso_and_limb_joints():
    gts = gt_pixels(CAM, [body(0, 0)])
    errs = match_people(CAM, gts, pose([det(gts[0].px, noise=3.0)]))
    assert errs[0] == pytest.approx(3.0 * 2**0.5, abs=1e-6)


def test_a_person_nobody_detected_has_no_error():
    gts = gt_pixels(CAM, [body(-1, 0), body(1, 0)])
    errs = match_people(CAM, gts, pose([det(gts[0].px)]))
    assert errs[0] is not None and errs[1] is None


def test_people_out_of_view_are_not_counted_as_missed():
    gts = gt_pixels(CAM, [body(0, 0), body(30, 0)])
    errs = match_people(CAM, gts, pose([det(gts[0].px)]))
    assert 1 not in errs  # nothing to detect, so neither a hit nor a miss


def test_a_far_off_detection_does_not_match():
    gts = gt_pixels(CAM, [body(0, 0)])
    errs = match_people(CAM, gts, pose([det(gts[0].px, noise=300.0)]))
    assert errs[0] is None


def test_summarise_gives_recall_and_error_percentiles():
    s = summarise([{0: 2.0, 1: None}, {0: 4.0, 1: 6.0}])
    assert s["people_seen"] == 4
    assert s["recall"] == pytest.approx(0.75)
    assert s["median_px"] == pytest.approx(4.0)
    assert s["p95_px"] <= 6.0
