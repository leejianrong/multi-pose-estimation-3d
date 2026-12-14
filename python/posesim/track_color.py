"""The colour of a tracked person, the same in every view (config/fusion.json `track_palette`)."""

from __future__ import annotations

import json
from functools import cache
from pathlib import Path

CONFIG = Path(__file__).resolve().parents[2] / "config" / "fusion.json"


@cache
def palette() -> tuple[str, ...]:
    return tuple(json.loads(CONFIG.read_text())["track_palette"])


def track_color(track_id: int) -> str:
    p = palette()
    return p[track_id % len(p)]  # Python's % is never negative for a positive length
