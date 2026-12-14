"""A tracker that keeps people's IDs through crossings and short drops (MP3D-56)."""

import json
from pathlib import Path

from skeletons import person

from posesim.messages import Person3D, Skeleton3D
from posesim.tracker import Tracker

CFG = json.loads((Path(__file__).resolve().parents[2] / "config" / "fusion.json").read_text())[
    "tracker"
]
FPS = 10


def frame(i: int, people: list[list[list[float] | None]]) -> Skeleton3D:
    return Skeleton3D(
        frame_id=i,
        t_capture=i / FPS,
        t_fused=0.0,
        people=[
            Person3D(track_id=k, joints=j, views=["cam0", "cam1"]) for k, j in enumerate(people)
        ],
        cameras_used=["cam0", "cam1"],
    )


def ids(skel: Skeleton3D) -> list[tuple[int, float]]:
    """(track id, x of the pelvis) sorted by x."""
    out = []
    for p in skel.people:
        hips = [j for j in (p.joints[11], p.joints[12]) if j]
        out.append((p.track_id, sum(j[0] for j in hips) / len(hips)))
    return sorted(out, key=lambda t: t[1])


def test_one_person_keeps_one_id_while_walking():
    tr = Tracker(CFG)
    seen = {tr.update(frame(i, [person(x=0.1 * i, y=0.0)])).people[0].track_id for i in range(40)}
    assert len(seen) == 1


def test_two_people_get_two_ids_and_keep_them():
    tr = Tracker(CFG)
    first = ids(tr.update(frame(0, [person(x=-1.0, y=0.0), person(x=1.0, y=0.5)])))
    assert len({i for i, _ in first}) == 2
    for i in range(1, 30):
        out = tr.update(
            frame(i, [person(x=-1.0 + 0.02 * i, y=0.0), person(x=1.0 + 0.02 * i, y=0.5)])
        )
        assert [t for t, _ in ids(out)] == [t for t, _ in first]


def test_ids_are_kept_through_a_crossing():
    tr = Tracker(CFG)
    left = right = None
    for i in range(31):
        x = -1.5 + 0.1 * i
        a, b = (
            person(x=x, y=-0.35),
            person(x=-x, y=0.35),
        )  # a walks right, b walks left, 0.7 m apart
        out = tr.update(frame(i, [b, a]))  # order of detections is arbitrary
        by_y = {
            round(p.joints[11][1] + p.joints[12][1], 1): p.track_id
            for p in out.people
            if p.joints[11] and p.joints[12]
        }
        if i == 0:
            left, right = by_y[-0.7], by_y[0.7]
        assert (by_y[-0.7], by_y[0.7]) == (left, right), i  # a (y=-0.35) is still `left`


def test_a_person_who_vanishes_is_coasted_then_dropped_after_half_a_second():
    tr = Tracker(CFG)
    for i in range(10):
        tr.update(frame(i, [person(x=0.1 * i, y=0.0)]))
    last_id = tr.update(frame(10, [person(x=1.0, y=0.0)])).people[0].track_id
    coasted = [tr.update(frame(i, [])) for i in range(11, 15)]  # 0.1 to 0.4 s gone
    assert all(len(s.people) == 1 and s.people[0].track_id == last_id for s in coasted)
    assert all(s.people[0].partial and s.people[0].views == [] for s in coasted)
    # it keeps moving along its velocity while coasting
    xs = [ids(s)[0][1] for s in coasted]
    assert xs[0] < xs[-1] and xs[-1] > 1.2
    gone = [tr.update(frame(i, [])) for i in range(15, 18)]
    assert gone[-1].people == []  # more than 0.5 s without a detection


def test_a_person_who_returns_inside_the_coast_time_keeps_their_id():
    tr = Tracker(CFG)
    for i in range(10):
        tr.update(frame(i, [person(x=0.1 * i, y=0.0)]))
    first = tr.update(frame(10, [person(x=1.0, y=0.0)])).people[0].track_id
    for i in range(11, 14):
        tr.update(frame(i, []))
    back = tr.update(frame(14, [person(x=1.4, y=0.0)]))
    assert [p.track_id for p in back.people] == [first]
    assert not back.people[0].partial


def test_a_person_who_returns_after_the_coast_time_is_a_new_person():
    tr = Tracker(CFG)
    first = tr.update(frame(0, [person(x=0.0, y=0.0)])).people[0].track_id
    for i in range(1, 12):
        tr.update(frame(i, []))
    again = tr.update(frame(12, [person(x=0.1, y=0.0)])).people[0].track_id
    assert again != first


def test_ids_are_never_reused():
    tr = Tracker(CFG)
    seen = []
    for k in range(4):  # four people one after another, each leaving before the next arrives
        for i in range(k * 20, k * 20 + 5):
            seen.append(tr.update(frame(i, [person(x=2.0 * k, y=0.0)])).people[0].track_id)
        for i in range(k * 20 + 5, k * 20 + 20):
            tr.update(frame(i, []))
    assert len(set(seen)) == 4


def test_a_far_jump_is_a_new_person_not_the_same_one():
    tr = Tracker(CFG)
    a = tr.update(frame(0, [person(x=-2.0, y=0.0)])).people[0].track_id
    out = tr.update(frame(1, [person(x=2.0, y=2.0)]))
    new = [p.track_id for p in out.people if not p.partial]
    assert new and new[0] != a


def test_a_reset_starts_the_ids_again():
    tr = Tracker(CFG)
    tr.update(frame(0, [person(x=0.0, y=0.0)]))
    tr.reset()
    assert tr.update(frame(0, [person(x=0.0, y=0.0)])).people[0].track_id == 0
