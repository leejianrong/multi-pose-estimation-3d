"""Matching people across views and triangulating each (MP3D-55)."""

import itertools
import json
import random
from pathlib import Path

import numpy as np
from skeletons import person

from posesim.association import associate, epipolar_cost
from posesim.calibration import look_at
from posesim.fusion import fuse_frame
from posesim.messages import Person2D, Pose2D

CFG = json.loads((Path(__file__).resolve().parents[2] / "config" / "fusion.json").read_text())
CALIBS = {
    c.id: c
    for c in [
        look_at("cam0", (-3.6, -2.6, 2.8), (0, 0, 1.0), 60),
        look_at("cam1", (3.6, -2.6, 2.8), (0, 0, 1.0), 60),
        look_at("cam2", (0.0, 2.8, 2.8), (0, 0, 1.0), 60),
    ]
}


def project(calib, joints3d):
    """A person's 17 joints into a camera as a Person2D (joints that are None get confidence 0)."""
    kp = np.zeros((17, 3))
    for i, j in enumerate(joints3d):
        if j is None:
            continue
        kp[i, :2] = calib.project(np.array([j[:3]]))[0]
        kp[i, 2] = 0.9
    return Person2D(bbox=[0, 0, 640, 480], score=0.9, keypoints=kp.tolist())


def poses_of(people3d, cams=None, frame=1, shuffle_seed=None):
    cams = cams or list(CALIBS)
    out = {}
    for cam in cams:
        dets = [project(CALIBS[cam], p) for p in people3d]
        if shuffle_seed is not None:
            random.Random(shuffle_seed).shuffle(dets)
        out[cam] = Pose2D(camera_id=cam, frame_id=frame, t_capture=0.1, people=dets)
    return out


def joints_of(skel):
    return [np.array([j[:3] if j else [np.nan] * 3 for j in p.joints]) for p in skel.people]


def truth_array(p):
    return np.array([j[:3] if j else [np.nan] * 3 for j in p])


def nearest_error(est, truths):
    """Largest joint error of `est` against the closest true person (the joints it has)."""
    errs = []
    for t in truths:
        t = truth_array(t)
        ok = ~np.isnan(t).any(axis=1) & ~np.isnan(est).any(axis=1)
        errs.append(np.abs(est[ok] - t[ok]).max() if ok.sum() >= 6 else np.inf)
    return min(errs)


def test_epipolar_cost_is_zero_for_the_same_person_and_large_for_another():
    a, b = person(x=-1.0, y=0.0), person(x=1.0, y=0.5)
    pa0, pa1, pb1 = (
        project(CALIBS["cam0"], a),
        project(CALIBS["cam1"], a),
        project(CALIBS["cam1"], b),
    )
    same = epipolar_cost(CALIBS["cam0"], pa0, CALIBS["cam1"], pa1, 0.3, 6)
    other = epipolar_cost(CALIBS["cam0"], pa0, CALIBS["cam1"], pb1, 0.3, 6)
    assert same is not None and same < 0.5
    assert other is not None and other > 10 * max(same, 0.1)


def test_two_people_become_two_groups_each_seen_by_all_cameras():
    people = [person(x=-1.0, y=0.0), person(x=1.0, y=0.6)]
    groups = associate(CALIBS, poses_of(people), CFG)
    assert len(groups) == 2
    assert all(sorted(g) == ["cam0", "cam1", "cam2"] for g in groups)


def test_a_person_seen_by_only_two_cameras_still_gets_a_group():
    people = [person(x=-1.0, y=0.0), person(x=1.0, y=0.6)]
    poses = poses_of(people)
    poses["cam2"] = poses["cam2"].model_copy(update={"people": poses["cam2"].people[:1]})
    groups = associate(CALIBS, poses, CFG)
    assert sorted(len(g) for g in groups) == [2, 3]


def test_two_people_cross_and_stay_separate_through_every_frame():
    """Walk two people through each other; each fused skeleton must be one real person."""
    for step in range(31):
        x = -1.5 + 0.1 * step
        a, b = person(x=x, y=-0.35), person(x=-x, y=0.35)
        skel = fuse_frame(CALIBS, poses_of([a, b]), fusion_cfg=CFG)
        assert len(skel.people) == 2, step
        for est in joints_of(skel):
            assert nearest_error(est, [a, b]) < 1e-3, step


def test_two_people_standing_close_in_a_line_of_sight_are_still_told_apart():
    """Close together on cam0's line of sight: that pair is ambiguous, the others settle it."""
    a, b = person(x=-0.5, y=-0.3), person(x=0.0, y=0.4)
    skel = fuse_frame(CALIBS, poses_of([a, b]), fusion_cfg=CFG)
    assert len(skel.people) == 2
    for est in joints_of(skel):
        assert nearest_error(est, [a, b]) < 1e-3


def test_the_result_does_not_depend_on_the_order_of_cameras_or_detections():
    people = [person(x=-1.2, y=0.1), person(x=0.2, y=-0.4), person(x=1.4, y=0.9)]
    base = fuse_frame(CALIBS, poses_of(people), fusion_cfg=CFG)
    want = sorted(map(tuple, (np.nan_to_num(e).round(6).ravel() for e in joints_of(base))))
    for seed, cams in itertools.product(range(4), itertools.permutations(CALIBS)):
        skel = fuse_frame(
            CALIBS, poses_of(people, cams=list(cams), shuffle_seed=seed), fusion_cfg=CFG
        )
        got = sorted(map(tuple, (np.nan_to_num(e).round(6).ravel() for e in joints_of(skel))))
        assert got == want, (seed, cams)


def test_a_detection_nobody_else_sees_does_not_become_a_person():
    people = [person(x=-1.0, y=0.0)]
    poses = poses_of(people)
    ghost = project(CALIBS["cam0"], person(x=2.0, y=2.0))
    poses["cam0"] = poses["cam0"].model_copy(update={"people": [*poses["cam0"].people, ghost]})
    skel = fuse_frame(CALIBS, poses, fusion_cfg=CFG)
    assert len(skel.people) == 1


def test_five_people_all_come_out():
    xs = [(-2.0, 0.0), (-1.0, 0.8), (0.0, -0.5), (1.0, 0.7), (2.0, -0.2)]
    people = [person(x=x, y=y) for x, y in xs]
    skel = fuse_frame(CALIBS, poses_of(people), fusion_cfg=CFG)
    assert len(skel.people) == 5
    for est in joints_of(skel):
        assert nearest_error(est, people) < 1e-3


def test_one_view_people_are_not_fused_unless_enabled():
    people = [person(x=-1.0, y=0.0)]
    poses = poses_of(people, cams=["cam0"])
    assert fuse_frame({"cam0": CALIBS["cam0"]}, poses, fusion_cfg=CFG).people == []


def test_one_view_people_are_lifted_to_the_floor_and_flagged_partial_when_enabled():
    cfg = {**CFG, "single_view": {**CFG["single_view"], "enabled": True}}
    a = person(x=-1.0, y=0.0)
    poses = poses_of([a], cams=["cam0"])
    skel = fuse_frame(CALIBS, poses, fusion_cfg=cfg)
    assert len(skel.people) == 1
    p = skel.people[0]
    assert p.partial and p.views == ["cam0"]
    est = np.array([j[:3] if j else [np.nan] * 3 for j in p.joints])
    truth = truth_array(a)
    ok = ~np.isnan(est).any(axis=1) & ~np.isnan(truth).any(axis=1)
    assert np.abs(est[ok] - truth[ok]).max() < 0.35  # depth is a floor-plane guess: tens of cm off
    assert all(j is None or j[3] <= 0.5 * 0.9 + 1e-9 for j in p.joints)  # confidence is halved


def test_pixel_noise_does_not_swap_people_in_a_crossing():
    rng = np.random.default_rng(3)
    for step in range(0, 31, 3):
        x = -1.5 + 0.1 * step
        a, b = person(x=x, y=-0.35), person(x=-x, y=0.35)
        poses = poses_of([a, b])
        for pose in poses.values():
            for p in pose.people:
                kp = np.array(p.keypoints)
                kp[:, :2] += rng.normal(0, 2.0, (17, 2))  # 2 px of jitter on every joint
                p.keypoints = kp.tolist()
        skel = fuse_frame(CALIBS, poses, fusion_cfg=CFG)
        assert len(skel.people) == 2, step
        for est in joints_of(skel):
            assert nearest_error(est, [a, b]) < 0.08, step  # mixed-up joints would be 0.7 m out
