"""What the entry screen shows and what a choice on it means (MP3D-69).

Cards come from `config/presets.json` (the presets, in order, with their copy) followed by any other
design saved in `designs/`. A choice is checked here so the live page never starts from a bad one.
"""

from __future__ import annotations

import json
from pathlib import Path

from posesim.layout import DESIGNS_DIR, Layout, LayoutError, load

PRESETS_PATH = Path(__file__).resolve().parents[2] / "config" / "presets.json"
RENDER_PATH = Path(__file__).resolve().parents[2] / "config" / "render.json"
MAX_PEOPLE = 5
CHARACTERS = ("male", "female", "mix")
DEFAULT_PEOPLE = 2  # for a saved design, which has no suggestion of its own


class EntryError(ValueError):
    """A choice that cannot start a session; the message says why in words."""


def _card(layout: Layout, id_: str, title: str, blurb: str, people: int, saved: bool) -> dict:
    return {
        "id": id_,
        "title": title,
        "blurb": blurb,
        "people": people,
        "saved": saved,
        "size": [layout.room.size[0], layout.room.size[1]],
        "objects": [
            {
                "x": o.position[0],
                "y": o.position[1],
                "yaw": o.yaw_deg,
                "length": o.size[0],
                "width": o.size[1],
            }
            for o in layout.objects
        ],
        "cameras": [{"x": c.position[0], "y": c.position[1]} for c in layout.cameras],
    }


def room_cards(designs_dir: Path = DESIGNS_DIR, presets_path: Path = PRESETS_PATH) -> list[dict]:
    presets = json.loads(presets_path.read_text())["presets"]
    cards, seen = [], set()
    for p in presets:
        path = designs_dir / f"{p['id']}.json"
        if not path.is_file():
            continue
        cards.append(_card(load(path), p["id"], p["title"], p["blurb"], p["people"], False))
        seen.add(p["id"])
    for path in sorted(designs_dir.glob("*.json")):
        if path.stem in seen:
            continue
        try:
            layout = load(path)
        except LayoutError:
            continue  # a broken file is the editor's problem, not a card
        blurb = f"{len(layout.objects)} sculptures, saved from the room editor."
        cards.append(_card(layout, path.stem, layout.name, blurb, DEFAULT_PEOPLE, True))
    return cards


def quality_names(render_path: Path = RENDER_PATH) -> list[str]:
    return list(json.loads(render_path.read_text())["levels"])


def resolve(choice: dict, designs_dir: Path = DESIGNS_DIR) -> tuple[Layout, dict, str]:
    """The layout, session settings and picture quality that a choice from the page means."""
    room, people = str(choice.get("room", "")), choice.get("people")
    if not room or "/" in room or "\\" in room or room.startswith("."):
        raise EntryError(f"there is no room {room!r}")
    path = designs_dir / f"{room}.json"
    if not path.is_file():
        raise EntryError(f"there is no room {room!r}")
    if not isinstance(people, int) or isinstance(people, bool) or not 1 <= people <= MAX_PEOPLE:
        raise EntryError(f"people must be a whole number from 1 to {MAX_PEOPLE}")
    characters = choice.get("characters")
    if characters not in CHARACTERS:
        raise EntryError(f"characters must be one of {', '.join(CHARACTERS)}")
    quality = choice.get("quality")
    if quality not in quality_names():
        raise EntryError(f"quality must be one of {', '.join(quality_names())}")
    try:
        layout = load(path)
    except LayoutError as e:
        raise EntryError(f"room {room!r} does not load: {e}") from None
    return layout, {"people": people, "characters": characters}, quality
