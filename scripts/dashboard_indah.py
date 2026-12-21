"""The posesim app, built with indah: design a room, then run it live. Optional dependency.

One process, three modes. Entry mode (scripts/entry_page.py) is the start screen: pick a room,
people, characters and quality. Setup mode (scripts/setup_page.py) is the room editor with a 3D
preview, opened from "Design your own". **Go live** applies the design: calibration is regenerated,
the camera nodes and fusion are restarted from it (python/posesim/services.py) and the page reloads
into live mode. Live mode connects to the camera nodes' /poses and the fusion websocket:
per-camera FPS and latency, a timing chart, 2D keypoints per camera, the 3D room view and the
simulation that feeds the cameras (the <posesim-feeder> module; it reports each frame's MPJPE to
fusion on /accuracy). **Edit design** goes back to the entry screen. `make demo` starts on the entry
screen; POSESIM_MODE=live skips it and runs designs/default.json (or POSESIM_DESIGN) with the
POSESIM_* settings. Build the browser modules first with `npm run build:modules` in app/.

    uv run --with indah python scripts/dashboard_indah.py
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
from collections.abc import Callable
from pathlib import Path
from statistics import median

import indah  # type: ignore[import-not-found]
import websockets

from entry_page import build_entry
from posesim.coverage import layout_to_calibrations
from posesim.layout import DESIGNS_DIR, Layout, load
from posesim.services import FUSION_PORT, NODE_PORT_BASE, Plan, ServiceManager
from posesim.track_color import track_color
from setup_page import build_setup

ROOT = Path(__file__).resolve().parent.parent
BASE_ROOM = json.loads((ROOT / "config" / "room.json").read_text())  # avatar, lighting, surfaces
HOST = "127.0.0.1"
FPS_TARGET = 10.0
MPJPE_TARGET_MM = 80.0
PALETTE = ["#2f6f8f", "#b0583a", "#6b8f4e", "#8a5fa8", "#b8902e", "#3f8f87", "#a8456b", "#667"]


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


MODULE_NAMES = (
    "room",
    "feeder",
    "sound",
    "editor",
    "preview",
    "designer",
    "mixpreview",
    "puppet",
    "timeline",
    "reload",
    "entry",
)
MODULES = {name: ROOT / "app" / f"dist-{name}" / f"{name}.js" for name in MODULE_NAMES}
HAVE_MODULES = all(p.exists() for p in MODULES.values())  # built by `npm run build:modules` in app/
if HAVE_MODULES:
    for name, path in MODULES.items():
        events = {
            "editor": ["change", "select"],
            "designer": ["change"],
            "entry": ["go", "design"],
        }.get(name, [])
        indah.register_component(f"posesim-{name}", module=path, events=events)
RENDER = json.loads((ROOT / "config" / "render.json").read_text())
QUALITY = os.environ.get(
    "POSESIM_QUALITY"
)  # draft | normal | realistic; default in config/render.json
# who walks the room; the entry screen replaces these. A ?people=3 on the page URL also works.
SESSION = {
    "people": int(os.environ.get("POSESIM_PEOPLE", "1")),
    "seed": int(os.environ.get("POSESIM_SEED", "0")),
    "layout": os.environ.get("POSESIM_LAYOUT", "rings"),
    "characters": os.environ.get("POSESIM_CHARACTERS", "mix"),
}


class LiveContext:
    """Everything the live page needs to know about the design that is running."""

    def __init__(self, layout: Layout, plan: Plan) -> None:
        self.layout = layout
        self.cams = list(plan.node_ports)
        self.node_ports = plan.node_ports
        self.fusion_port = plan.fusion_port
        self.W, self.H = layout.image.width, layout.image.height
        self.RW, self.RH = layout.room.size[0], layout.room.size[1]
        self.colors = {c: PALETTE[i % len(PALETTE)] for i, c in enumerate(self.cams)}
        self.room = {
            **BASE_ROOM,
            "size": list(layout.room.size),
            "camera_width": self.W,
            "camera_height": self.H,
            "cameras": [{"id": c} for c in self.cams],
            "services": {"nodes": dict(plan.node_ports), "fusion": plan.fusion_port},
        }
        self.objects = [o.model_dump(mode="json") for o in layout.objects]
        self.speakers = [s.model_dump(mode="json") for s in layout.speakers]
        self.calibs = [c.model_dump() for c in layout_to_calibrations(layout)]
        self.tile = blank_png(self.W // 4, self.H // 4, (24, 28, 36))
        self.map = blank_png(int(self.RW * 60), int(self.RH * 60), (24, 28, 36))
        self.sculptures = [
            {
                "x": (o["position"][0] - o["size"][0] / 2 + self.RW / 2) / self.RW,
                "y": (self.RH / 2 - o["position"][1] - o["size"][1] / 2) / self.RH,
                "w": o["size"][0] / self.RW,
                "h": o["size"][1] / self.RH,
                "label": o["id"],
                "color": o["color"],
            }
            for o in self.objects
        ]


class Monitor:
    def __init__(self, ctx: LiveContext) -> None:
        self.ctx = ctx
        self.cams = ctx.cams
        self.fps = {c: indah.Signal("-") for c in self.cams}
        self.tone = {c: indah.Signal("neutral") for c in self.cams}
        self.node_ms = {c: indah.Signal("-") for c in self.cams}
        self.keypoints = {c: indah.Signal([]) for c in self.cams}
        self.image = {c: indah.Signal(ctx.tile) for c in self.cams}
        self._kp_by_frame = {c: {} for c in self.cams}
        self.people = indah.Signal("0")
        self.mpjpe = indah.Signal("-")
        self.mpjpe_tone = indah.Signal("neutral")
        self._errors = deque(maxlen=100)
        self.fuse_wait_ms = indah.Signal("-")
        self.floor = indah.Signal([])
        self.people3d = indah.Signal([])
        self.people_ids = indah.Signal([])
        self.sim_t = indah.Signal(0.0)
        self.chart = indah.Chart(
            series=[{"label": c, "stroke": ctx.colors[c]} for c in self.cams],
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
            {"x": x / self.ctx.W, "y": y / self.ctx.H, "color": self.ctx.colors[cam]}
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
                self.people_ids.set([p["track_id"] for p in m["people"]]),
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
                pts.append(
                    {
                        "x": (x + self.ctx.RW / 2) / self.ctx.RW,
                        "y": (self.ctx.RH / 2 - y) / self.ctx.RH,
                        "color": track_color(p["track_id"]),
                    }
                )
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


def build_live(
    ctx: LiveContext, reload_token: indah.Signal, edit_design: Callable[[], None]
) -> indah.Component:
    mon = Monitor(ctx)
    started: list[asyncio.Task] = []

    async def start() -> None:
        if started:
            return
        for cam, port in ctx.node_ports.items():
            url = f"ws://{HOST}:{port}/poses"
            started.append(asyncio.create_task(listen(url, lambda m, c=cam: mon.on_pose(c, m))))
        for cam, port in ctx.node_ports.items():
            url = f"ws://{HOST}:{port}/preview"
            started.append(
                asyncio.create_task(listen(url, lambda m, c=cam: mon.on_preview(c, m), binary=True))
            )
        url = f"ws://{HOST}:{ctx.fusion_port}"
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
                    config=ctx.room,
                    render=RENDER,
                    quality=QUALITY,
                    objects=ctx.objects,
                    session=SESSION,
                    trackIds=mon.people_ids,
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
                    config=ctx.room,
                    render=RENDER,
                    quality=QUALITY,
                    calibs=ctx.calibs,
                    objects=ctx.objects,
                    repoBase="/repo",
                    session=SESSION,
                    host=HOST,
                    fps=10,
                ),
                indah.custom("posesim-puppet"),
                indah.custom("posesim-timeline", config=ctx.room, host=HOST),
                indah.custom(
                    "posesim-sound",
                    config=ctx.room,
                    objects=ctx.objects,
                    speakers=ctx.speakers,
                    host=HOST,
                ),
            ],
        )
        if HAVE_MODULES
        else None
    )
    floor = indah.Card(
        title="Room, top-down",
        children=[
            indah.ImageOverlay(ctx.map, boxes=ctx.sculptures, points=lambda: mon.floor.value),
            indah.Text(lambda: f"fusion {mon.fuse_wait_ms.value} per frame"),
        ],
    )
    page = indah.Column(
        children=[
            indah.custom("posesim-reload", token=reload_token),
            indah.Text("# posesim live\n\nPipeline view: nodes, fusion, room.", markdown=True),
            indah.Row(
                children=[
                    indah.Button("Connect to pipeline", on_click=start),
                    indah.Button("Edit design", on_click=edit_design),
                ]
            ),
            *([simulation] if simulation else []),
            stats,
            indah.Grid(columns="1fr 1fr", children=[room3d or floor, mon.chart]),
            tiles,
        ]
    )
    return page


class App:
    """Which page the server builds, and the services behind live mode (one user, one process)."""

    def __init__(self) -> None:
        self.mode = {"live": "live", "setup": "setup"}.get(
            os.environ.get("POSESIM_MODE", ""), "entry"
        )
        self.layout = load(Path(os.environ.get("POSESIM_DESIGN", DESIGNS_DIR / "default.json")))
        self.services = ServiceManager(ROOT / "runs" / "live")
        self.context: LiveContext | None = None

    def go_live(self, layout: Layout) -> None:
        plan = self.services.start(layout)  # blocks until the nodes and fusion are listening
        self.layout = layout
        self.context = LiveContext(layout, plan)
        self.mode = "live"

    def go_entry(self) -> None:
        """Stop the services and show the entry screen again."""
        self.services.stop()
        self.context = None
        self.mode = "entry"


APP = App()


def build(ctx: indah.Context) -> indah.Session:
    reload_token = indah.Signal(0)

    def bump() -> None:
        """Make this tab load the page for the new mode.

        indah resumes a tab's session on reload, so the old session is dropped first (a little
        after the token goes out; <posesim-reload> waits longer than that before reloading).
        """
        reload_token.set(reload_token.value + 1)

        async def drop() -> None:
            await asyncio.sleep(0.5)
            ctx.app.state.store.discard(ctx.sid)

        ctx.spawn(drop())

    if APP.mode == "live" and APP.context is not None:

        def edit_design() -> None:
            APP.go_entry()
            bump()

        return indah.Session(build_live(APP.context, reload_token, edit_design))

    async def go_live(layout: Layout) -> str | None:
        try:
            await asyncio.to_thread(APP.go_live, layout)
        except Exception as e:  # a missing model, a port in use, a node that crashed
            return f"could not go live: {e} (see runs/live/logs)"
        bump()
        return None

    if APP.mode == "entry":

        async def go_with_choice(layout: Layout, session: dict, quality: str) -> str | None:
            global QUALITY
            SESSION.update(session)
            QUALITY = quality
            return await go_live(layout)

        def open_editor() -> None:
            APP.mode = "setup"
            bump()

        return indah.Session(
            build_entry(QUALITY or RENDER["default"], go_with_choice, open_editor, reload_token)
        )

    def back_to_entry() -> None:
        APP.mode = "entry"
        bump()

    return indah.Session(
        build_setup(
            APP.layout, BASE_ROOM, RENDER, QUALITY or "normal", go_live, reload_token, back_to_entry
        )
    )


# The sim and sound modules talk to the nodes and fusion from the browser, so the CSP must allow
# them: ports for up to 16 cameras, then fusion.
CONNECT = [f"ws://{HOST}:{NODE_PORT_BASE + i}" for i in range(16)] + [f"ws://{HOST}:{FUSION_PORT}"]
app = indah.create_app(session_factory=build, csp_connect_hosts=CONNECT)
# indah has no static-files option, but its app is a plain Starlette app, so the avatar and
# animation files can be served same-origin (the room module may fetch them under indah's CSP).
from starlette.routing import Mount  # type: ignore[import-not-found]  # noqa: E402
from starlette.staticfiles import StaticFiles  # type: ignore[import-not-found]  # noqa: E402

app.router.routes.append(Mount("/repo/assets", StaticFiles(directory=ROOT / "assets")))

if __name__ == "__main__":
    if APP.mode == "live":
        print(
            "Starting cameras and fusion (the first run downloads the pose models)...", flush=True
        )
        APP.go_live(APP.layout)
    indah.launch(app)
