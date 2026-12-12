"""The setup screen (MP3D-33): design a room, then save it. Optional: indah is not a dependency.

    make design        # builds the browser module, then runs this page

A top-down editor for the room, cameras, objects and speakers, with the camera coverage shown on
the floor. Every edit is validated in Python (python/posesim/layout.py); a bad one is refused and
the last good layout kept.
"""

# pyright: basic
from __future__ import annotations

import os
from pathlib import Path

import indah  # type: ignore[import-not-found]

from posesim.design_session import DesignSession
from posesim.layout import DESIGNS_DIR, load

ROOT = Path(__file__).resolve().parent.parent
MODULE = ROOT / "app" / "dist-editor" / "editor.js"
START = Path(os.environ.get("POSESIM_DESIGN", DESIGNS_DIR / "default.json"))

if MODULE.exists():
    indah.register_component("posesim-editor", module=MODULE, events=["change"])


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

    if not MODULE.exists():
        return indah.Session(indah.Text("Build the editor first: `npm run build:editor` in app/."))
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

if __name__ == "__main__":
    indah.launch(app)
