import pytest

from posesim.messages import Person3D, Skeleton3D
from posesim.scoring import mpjpe, score

GT = [[float(i), 0.0, 1.0] for i in range(17)]


def joints(offset: float = 0.0, missing: set[int] | None = None) -> list[list[float] | None]:
    return [
        None if i in (missing or set()) else [g[0] + offset, g[1], g[2], 1.0]
        for i, g in enumerate(GT)
    ]


def skel(fid: int, people: list[list[list[float] | None]]) -> Skeleton3D:
    return Skeleton3D(
        frame_id=fid,
        t_capture=0.0,
        t_fused=0.0,
        people=[Person3D(track_id=0, joints=j) for j in people],
        cameras_used=[],
    )


def test_mpjpe_is_zero_for_a_perfect_estimate_and_the_offset_for_a_shifted_one():
    assert mpjpe(GT, joints()) == pytest.approx(0.0)
    assert mpjpe(GT, joints(0.1)) == pytest.approx(0.1)


def test_mpjpe_uses_shoulders_to_ankles_only():
    bad_face = joints()
    bad_face[0] = [50.0, 50.0, 50.0, 1.0]  # joint 0 (nose) is outside the evaluated set
    assert mpjpe(GT, bad_face) == pytest.approx(0.0)


def test_mpjpe_needs_six_comparable_joints():
    assert mpjpe(GT, joints(missing=set(range(5, 15)))) is None


def test_score_counts_frames_with_a_person_and_takes_the_median_error():
    gt_by_frame = {0: GT, 1: GT, 2: GT, 3: GT}
    skeletons = [
        skel(0, [joints(0.01)]),
        skel(1, [joints(0.03)]),
        skel(2, [joints(0.05)]),
        skel(3, []),
    ]
    s = score(skeletons, gt_by_frame)
    assert s["frames"] == 4
    assert s["frames_with_person"] == 3
    assert s["person_frame_ratio"] == pytest.approx(0.75)
    assert s["mpjpe_median_mm"] == pytest.approx(30.0)


def test_score_ignores_frames_without_ground_truth():
    s = score([skel(9, [joints()])], {0: GT})
    assert s["mpjpe_median_mm"] is None


def test_score_by_label_splits_the_error_by_what_the_figure_was_doing():
    from posesim.scoring import score_by_label

    gt = {0: GT, 1: GT, 2: GT, 3: GT}
    skels = [
        skel(0, [joints(0.01)]),
        skel(1, [joints(0.01)]),
        skel(2, [joints(0.05)]),
        skel(3, []),  # nobody found on the last frame
    ]
    labels = {
        0: {"activity": "walk"},
        1: {"activity": "walk"},
        2: {"activity": "wave"},
        3: {"activity": "wave"},
    }
    out = score_by_label(skels, gt, labels)
    assert out["walk"]["frames"] == 2
    assert out["walk"]["mpjpe_median_mm"] == pytest.approx(10.0)
    assert out["wave"]["frames"] == 2
    assert out["wave"]["frames_with_person"] == 1
    assert out["wave"]["mpjpe_median_mm"] == pytest.approx(50.0)


def test_score_by_label_ignores_frames_without_a_label():
    from posesim.scoring import score_by_label

    assert score_by_label([skel(0, [joints()])], {0: GT}, {}) == {}
