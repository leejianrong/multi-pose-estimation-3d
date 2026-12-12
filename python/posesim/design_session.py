"""State behind the setup screen: the layout being edited, its problems and its coverage (MP3D-33).

The browser editor sends a whole edited layout; this validates it. A bad edit keeps the last good
layout and reports why, so the editor can never leave the system holding a layout that cannot run.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from .coverage import coverage
from .layout import DESIGNS_DIR, Layout, LayoutError, save, validate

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
