"""The puppet's actions in config/room.json must refer to clips that exist and be well formed."""

import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ROOM = json.loads((ROOT / "config" / "room.json").read_text())
PUPPET = ROOM["avatar"]["puppet"]
BUTTONS = {"crouch", "sit", "arms_up", "wave", "dance", "punch", "jump"}


def clip_names() -> set[str]:
    data = (ROOT / ROOM["avatar"]["animation_path"]).read_bytes()
    n = struct.unpack("<I", data[12:16])[0]
    return {a.get("name") for a in json.loads(data[20 : 20 + n])["animations"]}


def test_every_action_button_has_an_action():
    assert BUTTONS <= set(PUPPET["actions"])


def test_every_clip_the_puppet_uses_is_in_the_animation_library():
    wanted = set(PUPPET["clips"].values())
    wanted |= {a["clip"] for a in PUPPET["actions"].values() if "clip" in a}
    wanted |= {g["clip"] for a in PUPPET["actions"].values() for g in a.get("segments", [])}
    assert wanted <= clip_names(), wanted - clip_names()


def test_an_action_is_a_clip_or_an_arm_pose_and_arm_poses_have_a_duration():
    for name, a in PUPPET["actions"].items():
        assert ("clip" in a) or ("arms" in a) or ("segments" in a), name
        if "segments" in a:
            assert all(g["seconds"] > 0 for g in a["segments"]), name
        if "arms" in a:
            assert a.get("seconds", 0) > 0, f"{name}: an arm pose needs a duration"
            assert all(len(v) == 3 for v in a["arms"].values()), name


def test_a_tour_stop_lands_inside_the_touch_zone_even_with_the_arrival_tolerance():
    """Standing at stand_distance, arrive_m short of the spot, must still count as touching."""
    touch_m = 0.3  # app/src/proximity.ts BOUNDARIES
    tour = ROOM["avatar"]["tour"]
    assert tour["stand_distance_m"] + PUPPET["arrive_m"] < touch_m


def test_a_tour_only_uses_actions_that_exist_and_has_a_sane_dwell():
    tour = ROOM["avatar"]["tour"]
    assert set(tour["actions"]) <= set(PUPPET["actions"])
    lo, hi = tour["dwell_s"]
    assert 0 < lo <= hi
