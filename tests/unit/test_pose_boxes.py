"""Box bookkeeping of the pose estimator (MP3D-61): a person the detector stops finding is kept
while the pose model still sees them, because YOLOX-tiny returns nothing for a crouched person."""

import numpy as np

from posesim.pose import TrackedBox, duplicates, merge_boxes

CFG = {"match_iou": 0.3, "keep_score": 0.45, "keep_rounds": 3}
PD = {"min_joint_conf": 0.3, "duplicate_min_joints": 5, "duplicate_dist": 0.06}
A = [100.0, 100.0, 200.0, 300.0]
A_MOVED = [110.0, 100.0, 210.0, 300.0]
B = [400.0, 100.0, 500.0, 300.0]


def test_a_detection_replaces_the_tracked_box_it_overlaps():
    out = merge_boxes([A_MOVED], [TrackedBox(A, 0.8, 1)], CFG)
    assert [(t.box, t.misses) for t in out] == [(A_MOVED, 0)]


def test_a_tracked_person_the_detector_misses_is_kept_while_the_pose_score_holds():
    out = merge_boxes([], [TrackedBox(A, 0.7, 0)], CFG)
    assert [(t.box, t.misses) for t in out] == [(A, 1)]


def test_a_missed_person_is_dropped_when_the_pose_score_is_low():
    assert merge_boxes([], [TrackedBox(A, 0.3, 0)], CFG) == []


def test_a_missed_person_is_dropped_after_keep_rounds_misses():
    box = TrackedBox(A, 0.9, 0)
    for _ in range(CFG["keep_rounds"]):
        out = merge_boxes([], [box], CFG)
        assert len(out) == 1
        box = out[0]
    assert merge_boxes([], [box], CFG) == []


def test_a_new_detection_is_added_next_to_a_kept_one():
    out = merge_boxes([B], [TrackedBox(A, 0.8, 0)], CFG)
    assert sorted(t.box[0] for t in out) == [100.0, 400.0]
    assert {t.box[0]: t.misses for t in out} == {100.0: 1, 400.0: 0}


def test_two_tracked_people_do_not_both_claim_one_detection():
    near = [105.0, 100.0, 205.0, 300.0]
    out = merge_boxes([A], [TrackedBox(A, 0.8, 0), TrackedBox(near, 0.8, 0)], CFG)
    assert [t.misses for t in out] == [0]  # one took the detection, the other was a duplicate


def test_nothing_in_nothing_out():
    assert merge_boxes([], [], CFG) == []


def test_a_missed_box_inside_a_detection_is_a_duplicate_and_is_dropped():
    # the tracked box shrank to a crouch; the detector now boxes the same person tall
    tall = [90.0, 50.0, 230.0, 350.0]
    small = [120.0, 220.0, 190.0, 330.0]  # overlap with tall is below match_iou
    out = merge_boxes([tall], [TrackedBox(small, 0.8, 0)], CFG)
    assert [t.box for t in out] == [tall]


def test_a_missed_box_whose_centre_is_inside_another_kept_box_is_dropped_too():
    big = TrackedBox([90.0, 50.0, 230.0, 350.0], 0.8, 0)
    small = TrackedBox([120.0, 220.0, 190.0, 330.0], 0.8, 0)
    out = merge_boxes([], [big, small], CFG)
    assert [t.box for t in out] == [big.box]


def _body(x: float, y: float, h: float = 200.0, conf: float = 0.9) -> np.ndarray:
    """A 17-joint stand-in for a person: joints spread down a column h pixels tall."""
    return np.array([[x, y + h * k / 16, conf] for k in range(17)])


def test_two_poses_on_the_same_person_keep_only_the_higher_scoring_one():
    """MP3D-77: after an occlusion two boxes can settle on one person, and the second
    skeleton fuses into a ghost person."""
    assert duplicates([_body(300, 100), _body(302, 101), _body(600, 100)], [0.7, 0.8, 0.6], PD) == {
        0
    }


def test_a_partial_pose_on_the_same_person_is_a_duplicate_too():
    fragment = _body(301, 100)
    fragment[8:, 2] = 0.1  # only the top half is visible
    assert duplicates([_body(300, 100), fragment], [0.8, 0.4], PD) == {1}


def test_neighbours_who_overlap_in_the_image_are_both_kept():
    assert duplicates([_body(300, 100), _body(340, 100)], [0.8, 0.7], PD) == set()
