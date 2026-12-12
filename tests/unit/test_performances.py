"""Recorded puppet performances in performances/ are well formed (MP3D-42)."""

import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
FILES = sorted((ROOT / "performances").glob("*.json"))
ROOM = json.loads((ROOT / "config" / "room.json").read_text())
ACTIONS = set(ROOM["avatar"]["puppet"]["actions"])
LIMBS = {"left_hand", "right_hand", "left_foot", "right_foot"}


def test_there_is_an_example():
    assert any(f.name == "example.json" for f in FILES)


@pytest.mark.parametrize("path", FILES, ids=lambda p: p.name)
def test_a_performance_is_consistent(path):
    p = json.loads(path.read_text())
    assert p["version"] == 1
    assert p["fps"] > 0 and p["frames"] > 0 and len(p["start"]) == 3
    w, d = p["room"]
    assert abs(p["start"][0]) < w / 2 and abs(p["start"][1]) < d / 2
    frames = [e["frame"] for e in p["events"]]
    assert frames == sorted(frames), "events must be in frame order"
    assert all(0 <= f < p["frames"] for f in frames)
    for e in p["events"]:
        if "cmd" in e:
            c = e["cmd"]
            assert c["type"] in {"action", "limb", "walkTo", "face"}
            if c["type"] == "action":
                assert c["name"] in ACTIONS
            if c["type"] == "limb":
                assert c["limb"] in LIMBS and len(c["goal"]) == 3
        else:
            assert "keys" in e or "azimuth" in e
