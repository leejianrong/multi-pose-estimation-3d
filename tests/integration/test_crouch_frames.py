"""Real frames of a person crouching, seen by a camera where the detector finds no box (MP3D-61).

The frames are camera 0 of the gesture eval, from the moment the figure starts to crouch. YOLOX-tiny
returns nothing for the crouched body, so an estimator that trusts the detector alone loses the
person after three frames; the one that keeps tracked boxes (`merge_boxes`) keeps them.
"""

from pathlib import Path

import cv2
import pytest

from posesim.pose import RtmPoseEstimator

pytestmark = pytest.mark.integration

FRAMES = sorted((Path(__file__).resolve().parents[1] / "fixtures" / "crouch").glob("cam0_*.jpg"))


def seen_frames(keep_rounds: int) -> list[bool]:
    est = RtmPoseEstimator(det_interval=3, threads=2)
    est._box_cfg["keep_rounds"] = keep_rounds
    seen = []
    for f in FRAMES:
        people, _ = est(cv2.imread(str(f)))
        seen.append(any(sum(k[2] > 0.3 for k in p.keypoints) >= 6 for p in people))
    return seen


def test_the_fixture_is_there():
    assert len(FRAMES) == 12


def test_a_crouching_person_is_kept_in_every_frame():
    assert all(seen_frames(keep_rounds=10))


def test_without_keeping_boxes_the_person_is_lost_after_the_first_frames():
    # the contrast that makes the test above mean something
    assert sum(seen_frames(keep_rounds=0)) <= 4


def test_the_shipped_config_keeps_boxes_long_enough_for_a_crouch():
    est = RtmPoseEstimator(det_interval=3, threads=2)
    assert all(seen_frames_with(est))


def seen_frames_with(est: RtmPoseEstimator) -> list[bool]:
    seen = []
    for f in FRAMES:
        people, _ = est(cv2.imread(str(f)))
        seen.append(any(sum(k[2] > 0.3 for k in p.keypoints) >= 6 for p in people))
    return seen
