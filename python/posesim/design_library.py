"""The design library behind the setup screen: the saved designs in designs/ (MP3D-37).

Designs are plain files, so the library persists across restarts by construction. The built-in
`default` design can be duplicated but not renamed or deleted: tests and the demo start from it.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

from .layout import DESIGNS_DIR, Layout, LayoutError, load, save

BUILTIN = "default"
NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9 _-]{0,60}")


class LibraryError(ValueError):
    pass


@dataclass(frozen=True)
class Entry:
    stem: str
    name: str
    cameras: int = 0
    objects: int = 0
    speakers: int = 0
    builtin: bool = False
    error: str = ""


def stem_of(name: str) -> str:
    return re.sub(r"[ _]+", "-", name.strip().lower())


def thumbnail_svg(layout: Layout, width: int = 240) -> str:
    """The room from above (front, +Y, at the top): objects, cameras and speakers, as an SVG."""
    w, d, _ = layout.room.size
    s = width / w
    height = round(d * s)

    def px(x: float, y: float) -> tuple[float, float]:
        return round((x + w / 2) * s, 1), round((d / 2 - y) * s, 1)

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}">',
        f'<rect width="{width}" height="{height}" fill="#f3eee4" stroke="#8a8478"/>',
    ]
    for o in layout.objects:
        cx, cy = px(o.position[0], o.position[1])
        ow, oh = round(o.size[0] * s, 1), round(o.size[1] * s, 1)
        parts.append(
            f'<rect data-kind="object" x="{round(cx - ow / 2, 1)}" y="{round(cy - oh / 2, 1)}" '
            f'width="{ow}" height="{oh}" rx="4" fill="{o.color}" fill-opacity="0.85" '
            f'transform="rotate({-o.yaw_deg} {cx} {cy})"/>'
        )
    for c in layout.cameras:
        x, y = px(c.position[0], c.position[1])
        parts.append(f'<circle data-kind="camera" cx="{x}" cy="{y}" r="5" fill="#2a6f8f"/>')
    for sp in layout.speakers:
        x, y = px(sp.position[0], sp.position[1])
        fill = "#6b8f4e" if sp.channel == "left" else "#b0583a"
        parts.append(
            f'<rect data-kind="speaker" x="{x - 4}" y="{y - 4}" width="8" height="8" '
            f'fill="{fill}"/>'
        )
    parts.append("</svg>")
    return "".join(parts)


class DesignLibrary:
    def __init__(self, designs_dir: Path = DESIGNS_DIR) -> None:
        self.dir = designs_dir

    def _path(self, stem: str) -> Path:
        path = self.dir / f"{stem}.json"
        if "/" in stem or "\\" in stem or stem.startswith(".") or not path.is_file():
            raise LibraryError(f"there is no design {stem!r}")
        return path

    def entries(self) -> list[Entry]:
        out = []
        for path in sorted(self.dir.glob("*.json")):
            stem = path.stem
            try:
                lay = load(path)
            except LayoutError as e:
                out.append(Entry(stem, stem, error=str(e).splitlines()[0]))
                continue
            out.append(
                Entry(
                    stem,
                    lay.name,
                    len(lay.cameras),
                    len(lay.objects),
                    len(lay.speakers),
                    builtin=stem == BUILTIN,
                )
            )
        return out

    def load(self, stem: str) -> Layout:
        try:
            return load(self._path(stem))
        except LayoutError as e:
            raise LibraryError(str(e).splitlines()[0]) from None

    def thumbnail(self, stem: str) -> str:
        return thumbnail_svg(self.load(stem))

    def _free_stem(self, name: str) -> tuple[str, str]:
        name = name.strip()
        if not NAME.fullmatch(name):
            raise LibraryError("a design name is letters, digits, spaces, - or _ (up to 61 chars)")
        stem = stem_of(name)
        if stem == BUILTIN:
            raise LibraryError(f'"{name}" is the built-in design; use another name')
        if (self.dir / f"{stem}.json").exists():
            raise LibraryError(f'a design called "{name}" already exists')
        return name, stem

    def duplicate(self, stem: str, name: str) -> str:
        source = self.load(stem)
        name, new = self._free_stem(name)
        save(source.model_copy(update={"name": name}), self.dir / f"{new}.json")
        return new

    def rename(self, stem: str, name: str) -> str:
        if stem == BUILTIN:
            raise LibraryError("the built-in design cannot be renamed; duplicate it instead")
        source = self.load(stem)
        name, new = self._free_stem(name)
        save(source.model_copy(update={"name": name}), self.dir / f"{new}.json")
        self._path(stem).unlink()
        return new

    def delete(self, stem: str) -> None:
        if stem == BUILTIN:
            raise LibraryError("the built-in design cannot be deleted")
        self._path(stem).unlink()
