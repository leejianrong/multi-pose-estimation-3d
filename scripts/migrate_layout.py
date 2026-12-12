"""Write designs/default.json from config/room.json and config/objects.json (MP3D-31)."""

from __future__ import annotations

import json
from pathlib import Path

from posesim.layout import DESIGNS_DIR, migrate_v1, save

ROOT = Path(__file__).resolve().parent.parent

if __name__ == "__main__":
    room = json.loads((ROOT / "config" / "room.json").read_text())
    objects = json.loads((ROOT / "config" / "objects.json").read_text())
    save(migrate_v1(room, objects, name="default"), DESIGNS_DIR / "default.json")
    print("wrote", DESIGNS_DIR / "default.json")
