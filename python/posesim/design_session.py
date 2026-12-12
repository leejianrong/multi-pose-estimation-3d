"""State behind the setup screen: the layout being edited, its problems and its coverage (MP3D-33).

The browser editor sends a whole edited layout; this validates it. A bad edit keeps the last good
layout and reports why, so the editor can never leave the system holding a layout that cannot run.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from .coverage import coverage
from .layout import DESIGNS_DIR, Layout, LayoutError, SculptureSpec, save, validate

RESERVED = {"default"}  # the built-in design: tests and the demo start from it
NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9 _-]{0,60}")


class DesignSession:
    def __init__(self, layout: Layout, designs_dir: Path = DESIGNS_DIR) -> None:
        self.layout = layout
        self.designs_dir = designs_dir
        self.errors: list[str] = []
        self.coverage: dict[str, Any] = coverage(layout).to_dict()

    def apply(self, data: Any) -> bool:
        try:
            layout = validate(data)
        except LayoutError as e:
            self.errors = e.problems
            return False
        self.layout = layout
        self.errors = []
        self.coverage = coverage(layout).to_dict()
        return True

    def update_object(self, object_id: str, changes: dict[str, Any]) -> bool:
        """Apply redesigned fields to one sculpture (from the object designer).

        `changes` may be the whole object or just the fields that changed; the rest is kept, so a
        designer holding a stale position cannot move the object.

        A bigger sculpture is nudged back inside the room rather than refused; one that cannot
        fit at all is refused with the reason.
        """
        data = self.layout.model_dump(mode="json")
        index = next((i for i, o in enumerate(data["objects"]) if o["id"] == object_id), None)
        if index is None:
            self.errors = [f"there is no object {object_id}"]
            return False
        spec = {**data["objects"][index], **changes}
        try:
            half_x, half_y = SculptureSpec.model_validate(spec).half_extent
        except ValueError:
            half_x = half_y = 0.0  # let the full validation below explain what is wrong
        w, d, _ = data["room"]["size"]
        x, y = spec["position"]
        spec = {
            **spec,
            "position": [
                max(-(w / 2 - half_x), min(w / 2 - half_x, x)) if half_x < w / 2 else x,
                max(-(d / 2 - half_y), min(d / 2 - half_y, y)) if half_y < d / 2 else y,
            ],
        }
        data["objects"][index] = spec
        return self.apply(data)

    def save(self, name: str) -> Path | None:
        """Save as `name` (file: lower-cased, dashed); None, with errors set, if the name is bad."""
        name = name.strip()
        if not NAME.fullmatch(name):
            self.errors = ["a design name is letters, digits, spaces, - or _ (up to 61 characters)"]
            return None
        if name.lower() in RESERVED:
            self.errors = [f'"{name}" is the built-in design; save under another name']
            return None
        named = self.layout.model_copy(update={"name": name})
        path = self.designs_dir / (re.sub(r"[ _]+", "-", name.lower()) + ".json")
        save(named, path)
        self.layout = named
        self.errors = []
        return path
