"""The posesim app, built with indah: design a room, then run it live. Optional dependency.

One process, three modes. Entry mode (scripts/entry_page.py) is the start screen: pick a room,
people, characters and quality. Setup mode (scripts/setup_page.py) is the room editor with a 3D
preview, opened from "Design your own". **Go live** applies the design: calibration is regenerated,
the camera nodes and fusion are restarted from it (python/posesim/services.py) and the page reloads
into live mode. Live mode is one module, <posesim-live> (app/src/live-element.ts): the room
view, the three camera feeds, the controls for the figure you drive and who the cameras see. It
talks to the camera nodes and fusion itself. **Stop** goes back to the entry screen and **Edit
room** to the editor. `make demo` starts on the entry screen; POSESIM_MODE=live skips it and runs
designs/default.json (or POSESIM_DESIGN) with the POSESIM_* settings. Build the browser modules
first with `npm run build:modules` in app/.

    uv run --with indah python scripts/dashboard_indah.py
"""

# pyright: basic
from __future__ import annotations

import asyncio
import json
import os
from collections.abc import Callable
from pathlib import Path

import indah  # type: ignore[import-not-found]

from entry_page import build_entry
from posesim.coverage import layout_to_calibrations
from posesim.layout import DESIGNS_DIR, Layout, load
from posesim.services import FUSION_PORT, NODE_PORT_BASE, Plan, ServiceManager
from setup_page import build_setup

ROOT = Path(__file__).resolve().parent.parent
BASE_ROOM = json.loads((ROOT / "config" / "room.json").read_text())  # avatar, lighting, surfaces
HOST = "127.0.0.1"


MODULE_NAMES = ("editor", "preview", "designer", "mixpreview", "reload", "entry", "live")
MODULES = {name: ROOT / "app" / f"dist-{name}" / f"{name}.js" for name in MODULE_NAMES}
HAVE_MODULES = all(p.exists() for p in MODULES.values())  # built by `npm run build:modules` in app/
if HAVE_MODULES:
    for name, path in MODULES.items():
        events = {
            "editor": ["change", "select"],
            "designer": ["change"],
            "entry": ["go", "design"],
            "live": ["stop", "edit"],
        }.get(name, [])
        indah.register_component(f"posesim-{name}", module=path, events=events)
RENDER = json.loads((ROOT / "config" / "render.json").read_text())
QUALITY = os.environ.get(
    "POSESIM_QUALITY"
)  # draft | normal | realistic; default in config/render.json
# who walks the room; the entry screen sets these. A ?people=3 on the page URL also works.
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
        self.room = {
            **BASE_ROOM,
            "size": list(layout.room.size),
            "camera_width": layout.image.width,
            "camera_height": layout.image.height,
            "cameras": [{"id": c} for c in self.cams],
            "services": {"nodes": dict(plan.node_ports), "fusion": plan.fusion_port},
        }
        self.objects = [o.model_dump(mode="json") for o in layout.objects]
        self.speakers = [s.model_dump(mode="json") for s in layout.speakers]
        self.calibs = [c.model_dump() for c in layout_to_calibrations(layout)]


def build_live(
    ctx: LiveContext, reload_token: indah.Signal, stop: Callable[[], None], edit: Callable[[], None]
) -> indah.Component:
    """The live page is one module, <posesim-live> (app/src/live-element.ts): it talks to the
    camera nodes and fusion itself, so this side only hands it the design and the settings."""
    return indah.Column(
        children=[
            indah.custom("posesim-reload", token=reload_token),
            indah.custom(
                "posesim-live",
                config=ctx.room,
                render=RENDER,
                quality=QUALITY or RENDER["default"],
                calibs=ctx.calibs,
                objects=ctx.objects,
                speakers=ctx.speakers,
                session=SESSION,
                host=HOST,
                fps=10,
                repoBase="/repo",
                title=ctx.layout.name,
                on_stop=stop,
                on_edit=edit,
            ),
        ]
    )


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


def _reloader(ctx: indah.Context, reload_token: indah.Signal) -> Callable[[], None]:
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

    return bump


def _live_session(
    context: LiveContext, reload_token: indah.Signal, bump: Callable[[], None]
) -> indah.Session:
    def stop(_detail=None) -> None:  # indah passes the event detail
        APP.go_entry()
        bump()

    def edit(_detail=None) -> None:
        APP.go_entry()
        APP.mode = "setup"  # the editor opens on the design that was running
        bump()

    return indah.Session(build_live(context, reload_token, stop, edit))


def _entry_session(
    reload_token: indah.Signal, bump: Callable[[], None], go_live: Callable
) -> indah.Session:
    async def go_with_choice(layout: Layout, session: dict, quality: str) -> str | None:
        global QUALITY
        SESSION.update(session)
        QUALITY = quality
        return await go_live(layout)

    def open_editor(_detail=None) -> None:
        APP.mode = "setup"
        bump()

    return indah.Session(
        build_entry(QUALITY or RENDER["default"], go_with_choice, open_editor, reload_token)
    )


def _setup_session(
    reload_token: indah.Signal, bump: Callable[[], None], go_live: Callable
) -> indah.Session:
    def back_to_entry() -> None:
        APP.mode = "entry"
        bump()

    return indah.Session(
        build_setup(
            APP.layout, BASE_ROOM, RENDER, QUALITY or "normal", go_live, reload_token, back_to_entry
        )
    )


def build(ctx: indah.Context) -> indah.Session:
    reload_token = indah.Signal(0)
    bump = _reloader(ctx, reload_token)
    if APP.mode == "live" and APP.context is not None:
        return _live_session(APP.context, reload_token, bump)

    async def go_live(layout: Layout) -> str | None:
        try:
            await asyncio.to_thread(APP.go_live, layout)
        except Exception as e:  # a missing model, a port in use, a node that crashed
            return f"could not go live: {e} (see runs/live/logs)"
        bump()
        return None

    if APP.mode == "entry":
        return _entry_session(reload_token, bump, go_live)
    return _setup_session(reload_token, bump, go_live)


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
