"""The entry screen's data (MP3D-69): room cards from presets and saved designs; the choice."""

import json
from pathlib import Path

import pytest

from posesim.entry import EntryError, resolve, room_cards

ROOT = Path(__file__).resolve().parents[2]
PRESETS = ROOT / "config" / "presets.json"
DESIGNS = ROOT / "designs"
PRESET_IDS = [p["id"] for p in json.loads(PRESETS.read_text())["presets"]]


def test_cards_start_with_the_presets_in_order_with_their_copy():
    cards = room_cards(DESIGNS, PRESETS)
    assert [c["id"] for c in cards[: len(PRESET_IDS)]] == PRESET_IDS
    gallery = next(c for c in cards if c["id"] == "gallery")
    assert gallery["title"] == "Gallery"
    assert gallery["people"] == 3
    assert gallery["size"] == [10.0, 7.0]
    assert len(gallery["objects"]) == 5
    assert len(gallery["cameras"]) == 3
    assert {"x", "y", "yaw", "length", "width"} <= set(gallery["objects"][0])


def test_saved_designs_follow_the_presets(tmp_path):
    for stem in ["default", "studio"]:
        (tmp_path / f"{stem}.json").write_text((DESIGNS / f"{stem}.json").read_text())
    mine = tmp_path / "mine.json"
    mine.write_text(
        (DESIGNS / "studio.json").read_text().replace('"name": "studio"', '"name": "my room"')
    )
    presets = tmp_path / "presets.json"
    presets.write_text(
        json.dumps(
            {
                "presets": [
                    {"id": "default", "title": "Open", "blurb": "b", "objects": 3, "people": 1}
                ]
            }
        )
    )
    cards = room_cards(tmp_path, presets)
    assert [c["id"] for c in cards] == ["default", "mine", "studio"]
    mine_card = next(c for c in cards if c["id"] == "mine")
    assert mine_card["title"] == "my room"
    assert mine_card["saved"] is True
    assert next(c for c in cards if c["id"] == "default")["saved"] is False


def test_a_broken_design_is_left_off(tmp_path):
    (tmp_path / "bad.json").write_text("{}")
    assert all(c["id"] != "bad" for c in room_cards(tmp_path, PRESETS))


def test_resolve_returns_the_layout_and_session():
    layout, session, quality = resolve(
        {"room": "studio", "people": 2, "characters": "female", "quality": "draft"}, DESIGNS
    )
    assert layout.name == "studio"
    assert session["people"] == 2 and session["characters"] == "female"
    assert quality == "draft"


@pytest.mark.parametrize(
    "bad",
    [
        {"room": "nope", "people": 2, "characters": "mix", "quality": "normal"},
        {"room": "studio", "people": 0, "characters": "mix", "quality": "normal"},
        {"room": "studio", "people": 6, "characters": "mix", "quality": "normal"},
        {"room": "studio", "people": 2, "characters": "robot", "quality": "normal"},
        {"room": "studio", "people": 2, "characters": "mix", "quality": "ultra"},
        {"room": "../x", "people": 2, "characters": "mix", "quality": "normal"},
    ],
)
def test_resolve_refuses_a_bad_choice(bad):
    with pytest.raises(EntryError):
        resolve(bad, DESIGNS)
