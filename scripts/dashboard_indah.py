"""Prototype dashboard built with indah (MP3D-16). Optional: indah is not a project dependency.

`make demo` starts this together with the nodes and fusion. Build the browser modules first with
`npm run build:modules` in app/. To run just this script:

    uv run --with indah python scripts/dashboard_indah.py

It connects to the camera nodes' /poses and the fusion websocket, so it shows what the pipeline
produces: per-camera FPS and latency, a timing chart, 2D keypoints per camera and a top-down
room map.
The camera tiles show the node's /preview image (about 2 per second) with that frame's keypoints.
The simulation runs in this page too (the <posesim-feeder> module), so no other page is needed;
it reports each frame's MPJPE to fusion on /accuracy.
"""

# pyright: basic
from __future__ import annotations

import asyncio
import base64
import json
import os
import struct
import time
import zlib
from collections import deque
from pathlib import Path
from statistics import median

import indah  # type: ignore[import-not-found]
import websockets

ROOT = Path(__file__).resolve().parent.parent
ROOM = json.loads((ROOT / "config" / "room.json").read_text())
OBJECTS = json.loads((ROOT / "config" / "objects.json").read_text())["objects"]
W, H = ROOM["camera_width"], ROOM["camera_height"]
RW, RH = ROOM["size"][0], ROOM["size"][1]
HOST = "127.0.0.1"
FPS_TARGET = 10.0
MPJPE_TARGET_MM = 80.0
COLORS = {"cam0": "#2f6f8f", "cam1": "#b0583a", "cam2": "#6b8f4e"}


def blank_png(w: int, h: int, rgb: tuple[int, int, int]) -> bytes:
    raw = b"".join(b"\x00" + bytes(rgb) * w for _ in range(h))

    def chunk(tag: bytes, data: bytes) -> bytes:
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw))
        + chunk(b"IEND", b"")
    )


MODULES = {
    name: ROOT / "app" / f"dist-{name}" / f"{name}.js" for name in ("room", "feeder", "sound")
}
HAVE_MODULES = all(p.exists() for p in MODULES.values())  # built by `npm run build:modules` in app/
if HAVE_MODULES:
    for name, path in MODULES.items():
        indah.register_component(f"posesim-{name}", module=path)
RENDER = json.loads((ROOT / "config" / "render.json").read_text())
QUALITY = os.environ.get(
    "POSESIM_QUALITY"
)  # draft | normal | realistic; default in config/render.json
CALIBS = [
    json.loads((ROOT / "calibration" / f"{cam}.json").read_text())
    for cam in ROOM["services"]["nodes"]
]
TILE = blank_png(W // 4, H // 4, (24, 28, 36))
MAP = blank_png(int(RW * 60), int(RH * 60), (24, 28, 36))
SCULPTURES = [
    {
        "x": (o["position"][0] - o["size"][0] / 2 + RW / 2) / RW,
        "y": (RH / 2 - o["position"][1] - o["size"][1] / 2) / RH,
        "w": o["size"][0] / RW,
        "h": o["size"][1] / RH,
        "label": o["id"],
        "color": o["color"],
    }
    for o in OBJECTS
]


class Monitor:
    def __init__(self) -> None:
        self.cams = list(ROOM["services"]["nodes"])
        self.fps = {c: indah.Signal("-") for c in self.cams}
        self.tone = {c: indah.Signal("neutral") for c in self.cams}
        self.node_ms = {c: indah.Signal("-") for c in self.cams}
        self.keypoints = {c: indah.Signal([]) for c in self.cams}
        self.image = {c: indah.Signal(TILE) for c in self.cams}
        self._kp_by_frame = {c: {} for c in self.cams}
        self.people = indah.Signal("0")
        self.mpjpe = indah.Signal("-")
        self.mpjpe_tone = indah.Signal("neutral")
        self._errors = deque(maxlen=100)
        self.fuse_wait_ms = indah.Signal("-")
        self.floor = indah.Signal([])
        self.people3d = indah.Signal([])
        self.sim_t = indah.Signal(0.0)
        self.chart = indah.Chart(
            series=[{"label": c, "stroke": COLORS[c]} for c in self.cams],
            title="Node time per frame (ms)",
            x_label="frame",
        )
        self._times = {c: deque(maxlen=30) for c in self.cams}
        self._ms = {c: deque(maxlen=60) for c in self.cams}
        self._latest = {c: None for c in self.cams}

    def on_pose(self, cam: str, m: dict) -> None:
        now = time.monotonic()
        self._times[cam].append(now)
        t = self._times[cam]
        if len(t) > 1:
            fps = (len(t) - 1) / (t[-1] - t[0])
            self.fps[cam].set(f"{fps:.1f}")
            self.tone[cam].set("ok" if fps >= FPS_TARGET else "warn")
        total = m["timings_ms"].get("node_total_ms")
        if total is not None:
            self._ms[cam].append(total)
            self.node_ms[cam].set(f"{median(self._ms[cam]):.0f} ms")
        pts = [
            {"x": x / W, "y": y / H, "color": COLORS[cam]}
            for person in m["people"]
            for x, y, c in person["keypoints"]
            if c > 0.3
        ]
        self.keypoints[cam].set(pts)
        by_frame = self._kp_by_frame[cam]
        by_frame[m["frame_id"]] = pts
        by_frame.pop(m["frame_id"] - 60, None)

    def on_preview(self, cam: str, data: bytes) -> None:
        """A /preview packet: 4-byte header length, JSON header, JPEG; shown with its keypoints."""
        n = int.from_bytes(data[:4], "big")
        header = json.loads(data[4 : 4 + n])
        uri = "data:image/jpeg;base64," + base64.b64encode(data[4 + n :]).decode()
        pts = self._kp_by_frame[cam].get(header["frame_id"], [])
        indah.batch(lambda: (self.image[cam].set(uri), self.keypoints[cam].set(pts)))

    def on_accuracy(self, m: dict) -> None:
        """The sim page's ground-truth error for one frame (relayed by fusion on /accuracy)."""
        self._errors.append(m["mpjpe_mm"])
        value = median(self._errors)
        self.mpjpe.set(f"{value:.0f} mm")
        self.mpjpe_tone.set("ok" if value <= MPJPE_TARGET_MM else "warn")

    def on_skeleton(self, m: dict) -> None:
        self.people.set(str(len(m["people"])))
        indah.batch(
            lambda: (
                self.people3d.set([p["joints"] for p in m["people"]]),
                self.sim_t.set(m["t_capture"]),  # the avatar walks to the same sim time
            )
        )
        self.fuse_wait_ms.set(f"{m['timings_ms'].get('fuse_ms', 0):.1f} ms")
        pts = []
        for p in m["people"]:
            hips = [j for j in (p["joints"][11], p["joints"][12]) if j]
            if hips:
                x = sum(j[0] for j in hips) / len(hips)
                y = sum(j[1] for j in hips) / len(hips)
                pts.append({"x": (x + RW / 2) / RW, "y": (RH / 2 - y) / RH, "color": "#e8b923"})
        self.floor.set(pts)
        # one chart row per fused frame, with each node's latest time
        row = [m["frame_id"]] + [self._ms[c][-1] if self._ms[c] else None for c in self.cams]
        self.chart.push(*row)


async def listen(url: str, on_msg, binary: bool = False) -> None:
    while True:
        try:
            async with websockets.connect(url, max_size=8 * 1024 * 1024) as ws:
                async for raw in ws:
                    on_msg(raw if binary else json.loads(raw))
        except (OSError, websockets.ConnectionClosed):
            await asyncio.sleep(1)


def build() -> indah.Session:
    mon = Monitor()
    started: list[asyncio.Task] = []

    async def start() -> None:
        if started:
            return
        for cam, port in ROOM["services"]["nodes"].items():
            url = f"ws://{HOST}:{port}/poses"
            started.append(asyncio.create_task(listen(url, lambda m, c=cam: mon.on_pose(c, m))))
        for cam, port in ROOM["services"]["nodes"].items():
            url = f"ws://{HOST}:{port}/preview"
            started.append(
                asyncio.create_task(listen(url, lambda m, c=cam: mon.on_preview(c, m), binary=True))
            )
        url = f"ws://{HOST}:{ROOM['services']['fusion']}"
        started.append(asyncio.create_task(listen(url, mon.on_skeleton)))
        started.append(asyncio.create_task(listen(url + "/accuracy", mon.on_accuracy)))

    try:  # connect as soon as the page opens; the button below is the fallback
        asyncio.get_running_loop().create_task(start())
    except RuntimeError:
        pass

    stats = indah.Grid(
        columns=5,
        children=[
            *[
                indah.Stat(
                    lambda c=c: mon.fps[c].value,
                    label=f"{c} FPS",
                    tone=lambda c=c: mon.tone[c].value,
                    help=f"target {FPS_TARGET:.0f}",
                )
                for c in mon.cams
            ],
            indah.Stat(lambda: mon.people.value, label="People in 3D"),
            indah.Stat(
                lambda: mon.mpjpe.value,
                label="MPJPE (median of 100)",
                tone=lambda: mon.mpjpe_tone.value,
                help=f"target {MPJPE_TARGET_MM:.0f} mm",
            ),
        ],
    )
    tiles = indah.Grid(
        columns=3,
        children=[
            indah.Card(
                title=f"{c} keypoints",
                children=[
                    indah.ImageOverlay(
                        lambda c=c: mon.image[c].value, points=lambda c=c: mon.keypoints[c].value
                    ),
                    indah.Text(lambda c=c: f"node median {mon.node_ms[c].value}"),
                ],
            )
            for c in mon.cams
        ],
    )
    room3d = (
        indah.Card(
            title="Room, 3D (three.js module)",
            children=[
                indah.custom(
                    "posesim-room",
                    config=ROOM,
                    render=RENDER,
                    quality=QUALITY,
                    objects=OBJECTS,
                    people=mon.people3d,
                    t=mon.sim_t,
                    repoBase="/repo",
                )
            ],
        )
        if HAVE_MODULES
        else None
    )
    simulation = (
        indah.Card(
            title="Simulation and sound (keep this tab visible)",
            children=[
                indah.custom(
                    "posesim-feeder",
                    config=ROOM,
                    render=RENDER,
                    quality=QUALITY,
                    calibs=CALIBS,
                    objects=OBJECTS,
                    repoBase="/repo",
                    host=HOST,
                    fps=10,
                ),
                indah.custom("posesim-sound", config=ROOM, objects=OBJECTS, host=HOST),
            ],
        )
        if HAVE_MODULES
        else None
    )
    floor = indah.Card(
        title="Room, top-down",
        children=[
            indah.ImageOverlay(MAP, boxes=SCULPTURES, points=lambda: mon.floor.value),
            indah.Text(lambda: f"fusion {mon.fuse_wait_ms.value} per frame"),
        ],
    )
    page = indah.Column(
        children=[
            indah.Text("# posesim live\n\nPipeline view: nodes, fusion, room.", markdown=True),
            indah.Button("Connect to pipeline", on_click=start),
            *([simulation] if simulation else []),
            stats,
            indah.Grid(columns="1fr 1fr", children=[room3d or floor, mon.chart]),
            tiles,
        ]
    )
    return indah.Session(page)


# The simulation module talks to the nodes and fusion from the browser, so the CSP must allow them.
CONNECT = [
    f"ws://{HOST}:{port}"
    for port in [*ROOM["services"]["nodes"].values(), ROOM["services"]["fusion"]]
]
app = indah.create_app(session_factory=build, csp_connect_hosts=CONNECT)
# indah has no static-files option, but its app is a plain Starlette app, so the avatar and
# animation files can be served same-origin (the room module may fetch them under indah's CSP).
from starlette.routing import Mount  # type: ignore[import-not-found]  # noqa: E402
from starlette.staticfiles import StaticFiles  # type: ignore[import-not-found]  # noqa: E402

app.router.routes.append(Mount("/repo/assets", StaticFiles(directory=ROOT / "assets")))

if __name__ == "__main__":
    indah.launch(app)
