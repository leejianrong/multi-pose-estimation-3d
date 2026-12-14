"""Multi-person evaluation: match to ground truth, per-person MPJPE, ID switches (MP3D-57)."""

import pytest
from skeletons import person

from posesim.messages import Person3D, Skeleton3D
from posesim.scoring_multi import score_multi


def est(i: int, people: list[tuple[int, list]], noise: float = 0.0) -> Skeleton3D:
    return Skeleton3D(
        frame_id=i,
        t_capture=i / 10,
        t_fused=0.0,
        people=[
            Person3D(
                track_id=tid,
                joints=[None if j is None else [j[0] + noise, j[1], j[2], 0.9] for j in joints],
            )
            for tid, joints in people
        ],
        cameras_used=[],
    )


A = lambda i: person(x=-1.0 + 0.05 * i, y=-0.5)  # noqa: E731
B = lambda i: person(x=1.0 - 0.05 * i, y=0.5)  # noqa: E731


def gt_for(frames: int) -> dict[int, list]:
    return {i: [A(i), B(i)] for i in range(frames)}


def stream(frames: int, swap_at: int | None = None, noise: float = 0.0, skip=lambda i: False):
    out = []
    for i in range(frames):
        if skip(i):
            out.append(est(i, []))
            continue
        a_id, b_id = (7, 9) if swap_at is None or i < swap_at else (9, 7)
        out.append(est(i, [(a_id, A(i)), (b_id, B(i))], noise))
    return out


def test_perfect_estimates_have_zero_error_and_no_switches():
    r = score_multi(stream(20), gt_for(20))
    assert r["mpjpe_median_mm"] == pytest.approx(0, abs=1e-6)
    assert r["id_switches"] == 0
    assert r["misses"] == 0 and r["false_positives"] == 0
    assert r["frames"] == 20


def test_error_is_reported_per_person():
    skels = []
    for i in range(20):
        skels.append(
            est(
                i,
                [
                    (0, A(i)),
                    (1, [None if j is None else [j[0] + 0.05, j[1], j[2], 1] for j in B(i)]),
                ],
            )
        )
    r = score_multi(skels, gt_for(20))
    by = r["per_person"]
    assert by[0]["mpjpe_median_mm"] == pytest.approx(0, abs=1e-6)
    assert by[1]["mpjpe_median_mm"] == pytest.approx(50, abs=1e-6)
    assert r["mpjpe_median_mm"] == pytest.approx(25, abs=1e-6)


def test_matching_does_not_depend_on_the_order_of_the_estimates():
    skels = [est(i, [(9, B(i)), (7, A(i))]) for i in range(10)]  # b listed first
    r = score_multi(skels, gt_for(10))
    assert r["mpjpe_median_mm"] == pytest.approx(0, abs=1e-6)
    assert r["id_switches"] == 0


def test_a_known_swap_is_counted_once_per_person():
    r = score_multi(stream(20, swap_at=10), gt_for(20))
    assert r["id_switches"] == 2  # both ground-truth people changed id, once each
    assert r["per_person"][0]["id_switches"] == 1
    assert r["per_person"][1]["id_switches"] == 1
    assert r["mpjpe_median_mm"] == pytest.approx(0, abs=1e-6)  # the swap does not hurt the error


def test_a_person_missing_for_a_while_and_back_with_the_same_id_is_not_a_switch():
    r = score_multi(stream(20, skip=lambda i: 8 <= i < 12), gt_for(20))
    assert r["id_switches"] == 0
    assert r["misses"] == 8  # two people x four frames


def test_coming_back_under_a_new_id_after_a_gap_is_a_switch():
    skels = [est(i, [(0, A(i)), (1, B(i))]) for i in range(10)] + [
        est(i, [(5, A(i)), (6, B(i))]) for i in range(10, 20)
    ]
    r = score_multi(skels, gt_for(20))
    assert r["id_switches"] == 2


def test_an_extra_estimate_is_a_false_positive_and_does_not_disturb_the_rest():
    skels = [est(i, [(0, A(i)), (1, B(i)), (2, person(x=3.0, y=-2.0))]) for i in range(10)]
    r = score_multi(skels, gt_for(10))
    assert r["false_positives"] == 10
    assert r["id_switches"] == 0
    assert r["mpjpe_median_mm"] == pytest.approx(0, abs=1e-6)


def test_an_estimate_too_far_from_anyone_is_not_matched():
    skels = [est(i, [(0, A(i))], noise=2.0) for i in range(5)]  # 2 m off
    r = score_multi(skels, gt_for(5))
    assert r["misses"] == 10 and r["false_positives"] == 5
    assert r["mpjpe_median_mm"] is None


def test_frames_without_ground_truth_are_ignored():
    r = score_multi(stream(20), {i: v for i, v in gt_for(20).items() if i < 10})
    assert r["frames"] == 10
