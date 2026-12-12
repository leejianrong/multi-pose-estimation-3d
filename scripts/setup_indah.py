"""The setup screen (MP3D-33): design a room, then save it. Optional: indah is not a dependency.

    make design        # builds the browser module, then runs this page

A top-down editor for the room, cameras, objects and speakers, with the camera coverage shown on
the floor. Every edit is validated in Python (python/posesim/layout.py); a bad one is refused and
the last good layout kept.
"""

# pyright: basic
from __future__ import annotations

import json
import os
from pathlib import Path

import indah  # type: ignore[import-not-found]

from posesim.design_session import DesignSession
from posesim.layout import DESIGNS_DIR, load

ROOT = Path(__file__).resolve().parent.parent
MODULE = ROOT / "app" / "dist-editor" / "editor.js"
START = Path(os.environ.get("POSESIM_DESIGN", DESIGNS_DIR / "default.json"))

ROOM = json.loads((ROOT / "config" / "room.json").read_text())  # avatar, lighting, surfaces
RENDER = json.loads((ROOT / "config" / "render.json").read_text())
QUALITY = os.environ.get("POSESIM_QUALITY", "normal")  # the preview redraws on every edit
PREVIEW = ROOT / "app" / "dist-preview" / "preview.js"

if MODULE.exists():
    indah.register_component("posesim-editor", module=MODULE, events=["change"])
if PREVIEW.exists():
    indah.register_component("posesim-preview", module=PREVIEW)


def build() -> indah.Session:
    session = DesignSession(load(START))
    layout = indah.Signal(session.layout.model_dump(mode="json"))
    coverage = indah.Signal(session.coverage)
    errors = indah.Signal(list(session.errors))
    status = indah.Signal("")
    name = indah.Signal("my room" if session.layout.name == "default" else session.layout.name)

    def refresh() -> None:
        indah.batch(
            lambda: (
                layout.set(session.layout.model_dump(mode="json")),
                coverage.set(session.coverage),
                errors.set(list(session.errors)),
            )
        )

    def on_change(detail) -> None:
        session.apply(detail)
        refresh()  # the editor always gets the authoritative layout back, valid or not

    def on_save() -> None:
        path = session.save(name.value)
        status.set(f"saved {path.relative_to(ROOT)}" if path else "not saved")
        refresh()

    if not (MODULE.exists() and PREVIEW.exists()):
        return indah.Session(indah.Text("Build the modules first: `npm run build:setup` in app/."))
    page = indah.Column(
        children=[
            indah.Text(
                "# Design a room\n\nDrag cameras, objects and speakers; drag a camera's white "
                "dot to aim it. The coloured floor shows how many cameras see a standing person.",
                markdown=True,
            ),
            indah.custom(
                "posesim-editor",
                layout=layout,
                coverage=coverage,
                errors=errors,
                on_change=on_change,
            ),
            indah.Card(
                title="3D preview (drag to orbit; blue frustums are the cameras)",
                children=[
                    indah.custom(
                        "posesim-preview",
                        layout=layout,
                        config=ROOM,
                        render=RENDER,
                        quality=QUALITY,
                        repoBase="/repo",
                    )
                ],
            ),
            indah.Row(
                children=[
                    indah.TextInput(name, label="Design name", on_submit=on_save),
                    indah.Button("Save design", on_click=on_save),
                    indah.Text(lambda: status.value),
                ]
            ),
        ]
    )
    return indah.Session(page)


app = indah.create_app(session_factory=build)
# the preview fetches the avatar, textures and HDRI from the repo's assets, same-origin
from starlette.routing import Mount  # type: ignore[import-not-found]  # noqa: E402
from starlette.staticfiles import StaticFiles  # type: ignore[import-not-found]  # noqa: E402

app.router.routes.append(Mount("/repo/assets", StaticFiles(directory=ROOT / "assets")))

if __name__ == "__main__":
    indah.launch(app)
