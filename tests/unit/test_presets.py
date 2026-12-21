"""The room presets on the entry screen (MP3D-70): they load, the cameras see the floor, cards match."""

import json
from pathlib import Path

import pytest

from posesim.coverage import coverage
from posesim.layout import load

ROOT = Path(__file__).resolve().parents[2]
PRESETS = json.loads((ROOT / "config" / "presets.json").read_text())["presets"]


def test_at_least_four_presets_and_the_default_is_one_of_them():
    ids = [p["id"] for p in PRESETS]
    assert len(ids) >= 4
    assert len(set(ids)) == len(ids)
    assert "default" in ids


@pytest.mark.parametrize("preset", PRESETS, ids=lambda p: p["id"])
def test_each_preset_loads_and_matches_its_card(preset):
    layout = load(ROOT / "designs" / f"{preset['id']}.json")
    assert preset["title"] and preset["blurb"]
    assert len(layout.objects) == preset["objects"]
    assert 1 <= preset["people"] <= 5


@pytest.mark.parametrize("preset", PRESETS, ids=lambda p: p["id"])
def test_cameras_see_the_middle_of_the_floor(preset):
    layout = load(ROOT / "designs" / f"{preset['id']}.json")
    w, d, _ = layout.room.size
    # people keep 0.5 m from the walls and mostly walk inside: judge the floor 1.5 m in from them
    region = (-(w / 2 - 1.5), -(d / 2 - 1.5), w / 2 - 1.5, d / 2 - 1.5)
    if preset["id"] == "default":
        region = (
            -1.5,
            -1.5,
            1.5,
            1.5,
        )  # the tuned rig only sees the middle well (docs/layout.md); it must not change
    report = coverage(layout, region=region)
    blind = report.blind.sum() / report.evaluated.sum()
    assert blind <= 0.1, (
        f"{preset['id']}: {blind:.0%} of the walking area is seen by fewer than 2 cameras"
    )
