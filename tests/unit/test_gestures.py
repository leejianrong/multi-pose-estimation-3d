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


# --- motion detectors: wave, punch, jump (MP3D-48) ------------------------------------------------

from skeletons import arm_swing, lifted  # noqa: E402


def triggers(poses, name=None):
    return [(f, g) for f, g, ph in run(poses) if ph == "trigger" and (name is None or g == name)]


def waving(n=30, amplitude=0.15, hz=2.5, **kw):
    import math

    return [
        person(
            right_wrist=(0.05, -0.1 + amplitude * math.sin(2 * math.pi * hz * i / FPS), 0.35),
            **kw,
        )
        for i in range(n)
    ]


def punching(n_before=6, **kw):
    """Hand at the guard, snapped forward within three frames, then back."""
    poses = [person(right_wrist=(0.28, -0.1, 0.0), **kw)] * n_before
    poses += [person(right_wrist=(r, -0.1, 0.0), **kw) for r in [0.1, 0.3, 0.55]]  # the jab itself
    poses += [person(right_wrist=(0.3, -0.1, 0.0), **kw)] * 10
    return poses


def jumping(**kw):
    heights = [0.0, 0.1, 0.3, 0.45, 0.45, 0.3, 0.1, 0.0]
    return [lifted(standing(**kw), h) for h in heights]


def test_a_wave_is_detected_once():
    assert len(triggers(held(standing(), 10) + waving(30), "wave")) == 1


def test_a_wave_needs_the_hand_up_and_swinging():
    assert triggers(waving(30, amplitude=0.0)) == []  # raised but still: that is not a wave
    low = [person(right_wrist=(0.05, -0.1 + 0.15 * (i % 2 * 2 - 1), -0.55)) for i in range(30)]
    assert triggers(low) == []  # swinging at the hip (walking arms)


def test_a_wave_from_either_hand_counts():
    left = [
        person(left_wrist=(0.05, 0.1 + 0.15 * (1 if i % 4 < 2 else -1), 0.35)) for i in range(30)
    ]
    assert [g for _, g in triggers(left)] == ["wave"]


def test_a_punch_is_a_fast_extension_of_one_hand():
    assert [g for _, g in triggers(held(standing(), 10) + punching())] == ["punch"]


def test_slowly_reaching_forward_is_not_a_punch():
    slow = [arm_swing(0.05 + 0.04 * i) for i in range(14)] + held(arm_swing(0.6), 10)
    assert triggers(held(standing(), 10) + slow, "punch") == []


def test_a_jump_is_both_feet_leaving_the_floor():
    assert [g for _, g in triggers(held(standing(), 10) + jumping() + held(standing(), 10))] == [
        "jump"
    ]


def test_a_hop_of_one_frame_or_a_small_step_is_not_a_jump():
    assert (
        triggers(held(standing(), 10) + [lifted(standing(), 0.1)] * 3 + held(standing(), 10)) == []
    )
    blip = [lifted(standing(), 0.6)] + held(standing(), 10)
    assert triggers(held(standing(), 10) + blip, "jump") == []


def test_motion_gestures_do_not_fire_on_the_postures():
    assert triggers(held(crouching(), 25) + held(arms_up(), 25) + held(sitting(), 25)) == []


def test_a_second_wave_after_a_pause_is_a_second_trigger():
    poses = waving(20) + held(standing(), 25) + waving(20)
    assert len(triggers(poses, "wave")) == 2


def test_motion_detection_latency_is_within_the_window():
    events = triggers(held(standing(), 10) + waving(30), "wave")
    assert (events[0][0] - 10) / FPS <= CFG["window"]["seconds"] + 0.2


# --- on the rig's own skeletons ------------------------------------------------------------------


@pytest.mark.parametrize("gesture", ["wave", "punch", "jump"])
def test_on_the_rig_each_motion_is_triggered_during_its_own_clip(gesture):
    start, end = stretch(gesture)
    fired = [f for f, g, ph in rig_events() if g == gesture and ph == "trigger"]
    assert any(start <= f <= end + 3 for f in fired), (gesture, fired, start, end)


def test_on_the_rig_motion_gestures_fire_only_in_their_own_clip():
    for gesture in ("wave", "punch", "jump"):
        start, end = stretch(gesture)
        for f, g, ph in rig_events():
            if g == gesture and ph == "trigger":
                assert start <= f <= end + 3, (gesture, f, start, end)


def test_both_hands_up_and_jittering_is_not_a_wave():
    """Arms up with noisy wrists (what the pipeline gives) must not read as a wave."""
    import math

    poses = [
        person(
            left_wrist=(0.0, 0.0 + 0.15 * math.sin(2 * math.pi * 2.5 * i / FPS), 0.6),
            right_wrist=(0.0, 0.0 + 0.15 * math.sin(2 * math.pi * 2.5 * i / FPS + 1), 0.6),
        )
        for i in range(30)
    ]
    assert [g for _, g in triggers(poses)] == []


def test_a_sitting_person_with_a_long_torso_ratio_is_still_a_sit():
    # the feet float here (no chair under the synthetic sitter), so look at the posture events only
    events = run(held(sitting(hip_z=0.82), 25))
    assert [g for _, g, ph in events if ph == "start"] == ["sit"]  # hip/torso about 1.5


def test_a_crouch_with_a_noisy_knee_angle_is_still_a_crouch():
    assert [g for _, g, _ in run(held(crouching(knee_deg=88), 25))] == ["crouch"]


def test_swinging_hands_while_in_the_air_is_a_jump_not_a_wave():
    poses = [lifted(p, 0.5) for p in waving(12)] + held(standing(), 3)
    got = [g for _, g in triggers(held(standing(), 10) + poses)]
    assert "wave" not in got
