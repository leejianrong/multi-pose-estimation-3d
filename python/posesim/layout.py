"""The layout: one versioned file for a design (room, cameras, objects, speakers).

Room frame: metres, Z up, +Y front, origin at the room centre on the floor. A layout that loads
is one the rest of the system can use: everything is inside the room and the rig can triangulate.
"""

from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator, model_validator

LAYOUT_VERSION = 2
DESIGNS_DIR = Path(__file__).resolve().parents[2] / "designs"
Vec3 = tuple[float, float, float]
RIPPLE_REACH = 1.6  # the sculpture ripple is at most 1 + 1.6 * amplitude of its nominal size


class LayoutError(ValueError):
    """A layout that cannot be used, with the reasons in words (`problems`, one per line)."""

    def __init__(self, message: str, problems: list[str] | None = None) -> None:
        super().__init__(message)
        self.problems = problems or [message]


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")  # a typo'd field must fail, not vanish


class Room(_Strict):
    size: tuple[float, float, float]  # width (x), depth (y), height (z)

    @field_validator("size")
    @classmethod
    def _positive(cls, v: Vec3) -> Vec3:
        if any(s <= 0 for s in v):
            raise ValueError("size must be positive in every dimension")
        return v


class Image(_Strict):
    width: int = Field(gt=0)
    height: int = Field(gt=0)


class Camera(_Strict):
    id: str
    position: Vec3
    target: Vec3
    vfov_deg: float = Field(gt=10, lt=170)
    dist: tuple[float, float, float, float, float] = (0, 0, 0, 0, 0)  # lens distortion

    @model_validator(mode="after")
    def _aims_somewhere(self) -> Camera:
        if math.dist(self.position, self.target) < 1e-6:
            raise ValueError(f"camera {self.id}: target must differ from position")
        return self


class SculptureSpec(_Strict):
    id: str
    seed: int
    position: tuple[float, float]
    yaw_deg: float = 0
    size: tuple[float, float, float]  # length, width, height
    waves: int = Field(ge=0)
    amplitude: float = Field(ge=0, le=1)
    color: str
    material: Literal["resin", "matte", "metal"] = "resin"

    @field_validator("size")
    @classmethod
    def _positive(cls, v: Vec3) -> Vec3:
        if any(s <= 0 for s in v):
            raise ValueError("size must be positive in every dimension")
        return v

    @field_validator("color")
    @classmethod
    def _hex(cls, v: str) -> str:
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", v):
            raise ValueError("color must look like #2f6f8f")
        return v

    @property
    def half_extent(self) -> tuple[float, float]:
        """Half the width (x) and depth (y) of the yawed footprint, ripple included.

        The mesh ripples by up to 1 + 1.6 * amplitude (app/src/objects.ts), so that is how far it
        can reach past its nominal length-by-width box.
        """
        c, s = abs(math.cos(math.radians(self.yaw_deg))), abs(math.sin(math.radians(self.yaw_deg)))
        reach = 1 + RIPPLE_REACH * self.amplitude
        half_l, half_w = self.size[0] / 2 * reach, self.size[1] / 2 * reach
        return half_l * c + half_w * s, half_l * s + half_w * c


class Speaker(_Strict):
    id: str
    position: Vec3
    channel: Literal["left", "right"]


class Layout(_Strict):
    version: Literal[2] = LAYOUT_VERSION
    name: str
    room: Room
    image: Image
    cameras: list[Camera]
    objects: list[SculptureSpec] = []
    speakers: list[Speaker] = []

    @model_validator(mode="after")
    def _consistent(self) -> Layout:
        w, d, h = self.room.size
        if len(self.cameras) < 2:
            raise ValueError("a layout needs at least 2 cameras to triangulate")
        for kind, items in (
            ("camera", self.cameras),
            ("object", self.objects),
            ("speaker", self.speakers),
        ):
            ids = [i.id for i in items]
            dupes = sorted({i for i in ids if ids.count(i) > 1})
            if dupes:
                raise ValueError(f"duplicate {kind} id: {', '.join(dupes)}")

        def inside(p: Vec3, margin: float = 0.0) -> bool:
            return abs(p[0]) <= w / 2 - margin and abs(p[1]) <= d / 2 - margin and 0 <= p[2] <= h

        for item in (*self.cameras, *self.speakers):
            if not inside(item.position):
                raise ValueError(
                    f"{item.id} at {list(item.position)} is outside the room {[w, d, h]}"
                )
        for o in self.objects:
            x, y = o.position
            hx, hy = o.half_extent
            if abs(x) + hx > w / 2 or abs(y) + hy > d / 2:
                raise ValueError(f"{o.id} at {[x, y]} extends outside the room")
        return self


def _problems(err: ValidationError) -> list[str]:
    lines = []
    for e in err.errors():
        where = ".".join(str(p) for p in e["loc"])
        msg = e["msg"].removeprefix("Value error, ")
        lines.append(f"{where}: {msg}" if where else msg)
    return lines


def validate(data: Any) -> Layout:
    """Check layout data (already parsed from JSON); raises LayoutError listing every problem."""
    version = data.get("version") if isinstance(data, dict) else None
    if version != LAYOUT_VERSION:
        raise LayoutError(f"version {version}, expected {LAYOUT_VERSION}")
    try:
        return Layout.model_validate(data)
    except ValidationError as e:
        problems = _problems(e)
        raise LayoutError("invalid layout:\n  " + "\n  ".join(problems), problems) from None


def load(path: Path | str) -> Layout:
    path = Path(path)
    try:
        text = path.read_text()
    except FileNotFoundError:
        raise LayoutError(f"{path}: not found") from None
    try:
        data = json.loads(text)
    except json.JSONDecodeError as e:
        raise LayoutError(f"{path}: not valid JSON ({e})") from None
    try:
        return validate(data)
    except LayoutError as e:
        raise LayoutError(f"{path}: {e}", e.problems) from None


def save(layout: Layout, path: Path | str) -> None:
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(layout.model_dump(mode="json"), indent=2) + "\n")


def migrate_v1(room: dict[str, Any], objects: dict[str, Any], name: str) -> Layout:
    """Build a design from the v1 files (config/room.json and config/objects.json).

    v1 had no speakers; a left/right pair is added at the front wall so the design can be heard.
    """
    w, d, _ = room["size"]
    return Layout.model_validate(
        {
            "version": LAYOUT_VERSION,
            "name": name,
            "room": {"size": room["size"]},
            "image": {"width": room["camera_width"], "height": room["camera_height"]},
            "cameras": room["cameras"],
            "objects": objects["objects"],
            "speakers": [
                {"id": "spk-left", "position": [-w / 2 + 0.5, d / 2 - 0.3, 1.0], "channel": "left"},
                {
                    "id": "spk-right",
                    "position": [w / 2 - 0.5, d / 2 - 0.3, 1.0],
                    "channel": "right",
                },
            ],
        }
    )
