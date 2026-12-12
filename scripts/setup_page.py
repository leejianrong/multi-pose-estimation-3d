"""The setup page (MP3D-33, MP3D-34, MP3D-38): design a room, preview it, then go live.

Built by scripts/dashboard_indah.py when the app is in setup mode. indah is optional, so this
file is not type-checked strictly.
"""

# pyright: basic
from __future__ import annotations

from collections.abc import Awaitable, Callable
from pathlib import Path

import indah  # type: ignore[import-not-found]

from posesim.design_session import DesignSession
from posesim.layout import Layout

ROOT = Path(__file__).resolve().parent.parent


def build_setup(
    layout: Layout,
    room_cfg: dict,
    render_cfg: dict,
    quality: str,
    go_live: Callable[[Layout], Awaitable[str | None]],
    reload_token: indah.Signal,
) -> indah.Component:
    """The setup page. `go_live(layout)` returns an error message, or None once live mode is up."""
    session = DesignSession(layout)
    layout_sig = indah.Signal(session.layout.model_dump(mode="json"))
    coverage = indah.Signal(session.coverage)
    errors = indah.Signal(list(session.errors))
    status = indah.Signal("")
    selected_id: list[str | None] = [None]  # the object being designed, if one is selected
    selected = indah.Signal(None)
    name = indah.Signal("my room" if session.layout.name == "default" else session.layout.name)

    def selected_spec():
        return next(
            (o.model_dump(mode="json") for o in session.layout.objects if o.id == selected_id[0]),
            None,
        )

    def refresh() -> None:
        indah.batch(
            lambda: (
                layout_sig.set(session.layout.model_dump(mode="json")),
                coverage.set(session.coverage),
                errors.set(list(session.errors)),
                selected.set(selected_spec()),
            )
        )

    def on_select(detail) -> None:
        selected_id[0] = detail["id"] if detail and detail.get("kind") == "object" else None
        selected.set(selected_spec())

    def on_design(spec) -> None:
        if selected_id[0] and spec:
            session.update_object(selected_id[0], spec)
            refresh()

    def on_change(detail) -> None:
        session.apply(detail)
        refresh()  # the editor always gets the authoritative layout back, valid or not

    def on_save() -> None:
        path = session.save(name.value)
        status.set(f"saved {path.relative_to(ROOT)}" if path else "not saved")
        refresh()

    async def on_live() -> None:
        if session.errors:
            status.set("fix the problems above first")
            return
        status.set("starting cameras and fusion (the first run loads the pose models)...")
        problem = await go_live(session.layout)
        if problem:
            status.set(problem)

    return indah.Column(
        children=[
            indah.custom("posesim-reload", token=reload_token),
            indah.Text(
                "# Design a room\n\nDrag cameras, objects and speakers; drag a camera's white dot "
                "to aim it. The coloured floor shows how many cameras see a standing person. "
                "**Go live** applies this design: cameras and fusion restart from it.",
                markdown=True,
            ),
            indah.custom(
                "posesim-editor",
                layout=layout_sig,
                coverage=coverage,
                errors=errors,
                on_change=on_change,
                on_select=on_select,
            ),
            indah.Card(
                title="Object designer",
                children=[indah.custom("posesim-designer", spec=selected, on_change=on_design)],
            ),
            indah.Card(
                title="Sound preview (spatial mix over your speakers)",
                children=[
                    indah.custom("posesim-mixpreview", layout=layout_sig, config=room_cfg),
                ],
            ),
            indah.Card(
                title="3D preview (drag to orbit; blue frustums are the cameras)",
                children=[
                    indah.custom(
                        "posesim-preview",
                        layout=layout_sig,
                        config=room_cfg,
                        render=render_cfg,
                        quality=quality,
                        repoBase="/repo",
                    )
                ],
            ),
            indah.Row(
                children=[
                    indah.TextInput(name, label="Design name", on_submit=on_save),
                    indah.Button("Save design", on_click=on_save),
                    indah.Button("Go live", on_click=on_live),
                    indah.Text(lambda: status.value),
                ]
            ),
            indah.Text(
                lambda: (
                    f"Heads up: {round(100 * (1 - coverage.value['covered_fraction']))}% of the "
                    "floor is seen by fewer than 2 cameras; people there will not be tracked in 3D."
                    if coverage.value["covered_fraction"] < 1
                    else ""
                )
            ),
        ]
    )
