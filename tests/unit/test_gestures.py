"""Posture detectors: crouch, sit, arms up (MP3D-47)."""

import json
from pathlib import Path

import pytest
from skeletons import arms_up, crouching, person, sitting, skeleton, standing

from posesim.gestures import GestureDetector, load_config, posture_features

ROOT = Path(__file__).resolve().parents[2]
CFG = load_config(ROOT / "config" / "gestures.json")
FPS = 10


def run(poses, detector=None, fps=FPS):
    """Feed one pose per frame; return the events as (frame, gesture, phase)."""
    det = detector or GestureDetector(CFG)
    out = []
    for i, p in enumerate(poses):
        for e in det.update(skeleton(i, p, fps)):
            out.append((i, e.gesture, e.phase))
    return out


def held(pose, n=30):
    return [pose] * n


def test_features_read_the_shape_of_a_standing_person():
    f = posture_features(standing(), 0.3)
    assert f is not None
    assert f["hip_per_torso"] > 1.6
    assert f["knee_deg"] > 150
    assert f["thigh_pitch_deg"] > 60
    assert f["wrists_above_shoulder"] < 0


def test_features_need_the_joints_and_enough_confidence():
    j = standing()
    j[13] = j[14] = None  # both knees are missing
    f = posture_features(j, 0.3)
    assert f is not None and f["knee_deg"] is None  # arms and height can still be read
    low = standing(conf=0.1)
    assert posture_features(low, 0.3) is None  # nothing is trusted


@pytest.mark.parametrize(
    ("pose", "gesture"),
    [(crouching(), "crouch"), (sitting(), "sit"), (arms_up(), "arms_up")],
)
def test_each_posture_is_detected_when_held(pose, gesture):
    events = run(held(standing(), 12) + held(pose, 20))
    assert [(g, ph) for _, g, ph in events] == [(gesture, "start")]


@pytest.mark.parametrize("pose", [standing(), person(heading=1.0, x=3, y=-2)])
def test_standing_gives_no_events(pose):
    assert run(held(pose, 40)) == []


def test_walking_gives_no_events():
    """Alternate the legs the way a walker does: knees bend, wrists swing, never crouching."""
    poses = []
    for i in range(60):
        swing = 0.25 * (1 if i % 10 < 5 else -1)
        poses.append(
            person(
                x=0.12 * i,
                hip_z=0.95 + 0.02 * (i % 2),
                knee_deg=150 + 10 * (i % 4 < 2),
                left_wrist=(swing, 0.1, -0.5),
                right_wrist=(-swing, -0.1, -0.5),
            )
        )
    assert run(poses) == []


def test_a_posture_ends_when_it_is_left_and_the_other_ones_do_not_start():
    events = run(held(standing(), 10) + held(crouching(), 20) + held(standing(), 20))
    assert [(g, ph) for _, g, ph in events] == [("crouch", "start"), ("crouch", "end")]


def test_crouch_and_sit_are_not_confused():
    assert [g for _, g, _ in run(held(sitting(), 25))] == ["sit"]
    assert [g for _, g, _ in run(held(crouching(), 25))] == ["crouch"]


def test_one_arm_up_is_not_arms_up():
    assert run(held(person(right_wrist=(0, 0, 0.6)), 25)) == []


def test_a_blip_shorter_than_the_window_is_ignored():
    poses = held(standing(), 10) + held(crouching(), 3) + held(standing(), 20)
    assert run(poses) == []


def test_detection_comes_within_the_stated_latency():
    events = run(held(standing(), 10) + held(crouching(), 20))
    (frame, gesture, _) = events[0]
    assert gesture == "crouch"
    latency_s = (frame - 10) / FPS
    assert latency_s <= CFG["window"]["seconds"]  # within one window of the posture starting


def test_two_people_are_tracked_separately():
    det = GestureDetector(CFG)
    out = []
    for i in range(30):
        a = skeleton(i, crouching() if i >= 8 else standing(), track=1)
        b = skeleton(i, standing(), track=2)
        a.people.extend(b.people)
        out += [(e.person, e.gesture) for e in det.update(a)]
    assert out == [(1, "crouch")]


def test_a_person_who_leaves_loses_their_state():
    det = GestureDetector(CFG)
    for i in range(20):
        det.update(skeleton(i, crouching(), track=5))
    assert 5 in det.tracks
    det.update(skeleton(20, standing(), track=6))
    for i in range(21, 60):
        det.update(skeleton(i, standing(), track=6))
    assert 5 not in det.tracks


def test_the_config_is_where_the_thresholds_live():
    assert set(CFG["posture"]) == {"crouch", "sit", "arms_up"}
    assert "version" in json.loads((ROOT / "config" / "gestures.json").read_text())


# --- on the rig's own skeletons: every action of performances/actions.json, with walking ---------

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "actions_gt.json").read_text())


def rig_events():
    det = GestureDetector(CFG)
    ev = []
    for k in sorted(FIXTURE["gt"], key=int):
        j = [None if p is None else [*p, 1.0] for p in FIXTURE["gt"][k]]
        for e in det.update(skeleton(int(k), j, FIXTURE["fps"])):
            ev.append((int(k), e.gesture, e.phase))
    return ev


def stretch(activity):
    frames = sorted(int(k) for k, v in FIXTURE["labels"].items() if v == activity)
    return frames[0], frames[-1]


@pytest.mark.parametrize("gesture", ["crouch", "sit", "arms_up"])
def test_on_the_rig_each_posture_is_detected_during_its_own_clip(gesture):
    start, end = stretch(gesture)
    starts = [f for f, g, ph in rig_events() if g == gesture and ph == "start"]
    assert any(start <= f <= end for f in starts), (gesture, starts, start, end)


def test_on_the_rig_nothing_fires_while_walking_or_standing():
    walk_start, walk_end = stretch("walk")
    idle_first = min(int(k) for k, v in FIXTURE["labels"].items() if v == "idle")
    first_action = min(
        stretch(a)[0] for a in ("crouch", "sit", "arms_up", "wave", "dance", "punch", "jump")
    )
    early = [(f, g) for f, g, _ in rig_events() if f < first_action]
    assert early == [], (early, walk_start, walk_end, idle_first)


def test_on_the_rig_a_posture_does_not_fire_during_the_other_clips():
    events = rig_events()
    for gesture in ("crouch", "sit", "arms_up"):
        own = stretch(gesture)
        for f, g, ph in events:
            if g == gesture and ph == "start":
                # allowed only inside its own clip (plus the latency of one window after it)
                assert own[0] <= f <= own[1] + 10, (gesture, f)
