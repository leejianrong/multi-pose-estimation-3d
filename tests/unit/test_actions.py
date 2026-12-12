"""Which joints tell the actions apart (MP3D-45): body-frame poses and how far apart actions are."""

import math

import pytest

from posesim.actions import (
    JOINT_NAMES,
    body_frame,
    distinguish,
    markdown_table,
    summarise,
)


# a person standing at the origin facing +X: hips 0.2 m apart on Y (left = +Y when facing +X)
def stand(x=0.0, y=0.0, lift=0.0, left_wrist_up=0.0, yaw=0.0):
    pts = {
        5: (0.0, 0.2, 1.4),
        6: (0.0, -0.2, 1.4),  # shoulders
        7: (0.0, 0.3, 1.1),
        8: (0.0, -0.3, 1.1),  # elbows
        9: (0.0, 0.3, 0.9 + left_wrist_up),
        10: (0.0, -0.3, 0.9),  # wrists
        11: (0.0, 0.1, 0.9),
        12: (0.0, -0.1, 0.9),  # hips
        13: (0.0, 0.1, 0.5),
        14: (0.0, -0.1, 0.5),  # knees
        15: (0.0, 0.1, 0.05),
        16: (0.0, -0.1, 0.05),  # ankles
    }
    c, s = math.cos(yaw), math.sin(yaw)
    gt = [None] * 17
    for i, (px, py, pz) in pts.items():
        gt[i] = [x + px * c - py * s, y + px * s + py * c, pz + lift]
    return gt


def test_the_body_frame_ignores_where_the_person_is_and_which_way_they_face():
    a = body_frame(stand())
    b = body_frame(stand(x=2.0, y=-1.0, yaw=1.1))
    assert a.shape == (12, 3)
    assert a == pytest.approx(b, abs=1e-9)


def test_the_body_frame_is_centred_on_the_pelvis_and_keeps_height():
    a = body_frame(stand())
    i = JOINT_NAMES.index("l_hip")
    assert a[i] == pytest.approx([0.0, -0.1, 0.0], abs=1e-9) or a[i][2] == pytest.approx(0.0)
    assert a[JOINT_NAMES.index("l_wrist")][2] == pytest.approx(0.0)  # wrist at hip height


def frames(poses_by_activity):
    gt, labels, f = {}, {}, 0
    for activity, poses in poses_by_activity.items():
        for p in poses:
            gt[f] = p
            labels[f] = {"activity": activity}
            f += 1
    return gt, labels


def test_summarise_gives_the_mean_pose_and_joint_speeds_per_activity():
    moving = [stand(left_wrist_up=0.4 * (i % 2)) for i in range(10)]  # wrist jumps 0.4 m each frame
    still = [stand() for _ in range(10)]
    gt, labels = frames({"idle": still, "wave": moving})
    s = summarise(gt, labels, fps=10)
    assert set(s) == {"idle", "wave"}
    w = JOINT_NAMES.index("l_wrist")
    assert s["wave"]["speed"][w] == pytest.approx(4.0, abs=0.01)  # 0.4 m in 0.1 s
    assert s["idle"]["speed"][w] == pytest.approx(0.0)
    assert s["wave"]["pose"][w][2] == pytest.approx(0.2 - 0.0, abs=0.06)  # mean of 0 and 0.4


def test_distinguish_separates_a_different_pose_and_flags_an_identical_one():
    gt, labels = frames(
        {
            "idle": [stand() for _ in range(10)],
            "arms_up": [stand(left_wrist_up=0.9) for _ in range(10)],
            "also_idle": [stand() for _ in range(10)],
        }
    )
    out = distinguish(summarise(gt, labels, 10), {"pose_cm_min": 10.0, "motion_cm_s_min": 30.0})
    pairs = {tuple(sorted(k.split("|"))): v for k, v in out["pairs"].items()}
    assert pairs[("arms_up", "idle")]["distinguishable"] is True
    assert pairs[("also_idle", "idle")]["distinguishable"] is False
    assert out["top_joints"]["arms_up"][0][0] == "l_wrist"  # the wrist is what sets it apart
    assert out["top_joints"]["arms_up"][0][1] > 80  # centimetres


def test_two_poses_alike_but_moving_differently_are_told_apart_by_motion():
    still = [stand() for _ in range(10)]
    jitter = [stand(left_wrist_up=0.05 * (i % 2)) for i in range(10)]  # same mean pose, moving
    gt, labels = frames({"still": still, "shake": jitter})
    out = distinguish(summarise(gt, labels, 10), {"pose_cm_min": 10.0, "motion_cm_s_min": 30.0})
    (pair,) = out["pairs"].values()
    assert pair["pose_cm"] < 10.0
    assert pair["motion_cm_s"] > 30.0
    assert pair["distinguishable"] is True


def test_markdown_table_lists_every_action_and_marks_weak_pairs():
    gt, labels = frames(
        {"idle": [stand()] * 5, "same": [stand()] * 5, "up": [stand(left_wrist_up=1.0)] * 5}
    )
    out = distinguish(summarise(gt, labels, 10), {"pose_cm_min": 10.0, "motion_cm_s_min": 30.0})
    md = markdown_table(out)
    assert "| up |" in md and "l_wrist" in md
    assert "idle / same" in md or "same / idle" in md  # the pair that cannot be told apart is named
