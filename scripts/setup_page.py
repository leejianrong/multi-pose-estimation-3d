"""The setup page (MP3D-33, MP3D-34, MP3D-38): design a room, preview it, then go live.

Built by scripts/dashboard_indah.py when the app is in setup mode. indah is optional, so this
file is not type-checked strictly.
"""

# pyright: basic
from __future__ import annotations

import base64
from collections.abc import Awaitable, Callable
from pathlib import Path

import indah  # type: ignore[import-not-found]

from posesim.design_library import DesignLibrary, LibraryError, stem_of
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
    back: Callable[[], None] | None = None,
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

    library = DesignLibrary(session.designs_dir)
    chosen = indah.Signal("default")
    listing = indah.Signal([])  # (stem, label) options of the library
    thumb_tick = indah.Signal(0)  # bumped when files change, so the thumbnail is redrawn

    def thumbnail() -> str:
        thumb_tick.value  # noqa: B018  (read so the image follows file changes)
        try:
            svg = library.thumbnail(chosen.value).encode()
            return "data:image/svg+xml;base64," + base64.b64encode(svg).decode()
        except LibraryError:
            return ""

    confirm_delete = indah.Signal(False)
    lib_status = indah.Signal("")

    def refresh_library(pick: str | None = None) -> None:
        entries = library.entries()
        stems = [e.stem for e in entries]
        want = pick or chosen.value
        want = want if want in stems else (stems[0] if stems else "")

        def label(e) -> str:
            if e.error:
                return f"{e.stem} (broken: {e.error})"
            return f"{e.name}: {e.cameras} cameras, {e.objects} objects, {e.speakers} speakers"

        def apply() -> None:
            listing.set([(e.stem, label(e)) for e in entries])
            chosen.set(want)
            thumb_tick.set(thumb_tick.value + 1)

        indah.batch(apply)

    refresh_library()

    def lib_action(fn) -> None:
        try:
            lib_status.set(fn() or "")
        except LibraryError as e:
            lib_status.set(str(e))

    def on_open() -> str:
        layout = library.load(chosen.value)
        if not session.apply(layout.model_dump(mode="json")):
            return "that design does not fit the current rules: " + "; ".join(session.errors)
        name.set("my room" if layout.name == "default" else layout.name)
        selected_id[0] = None
        refresh()
        return f"opened {layout.name}"

    def on_duplicate() -> str:
        stem = library.duplicate(chosen.value, name.value)
        refresh_library(stem)
        return f"copied to {stem}.json"

    def on_rename() -> str:
        stem = library.rename(chosen.value, name.value)
        refresh_library(stem)
        return f"renamed to {stem}.json"

    def on_delete() -> str:
        gone = chosen.value
        library.delete(gone)
        confirm_delete.set(False)
        refresh_library()
        return f"deleted {gone}"

    def ask_delete() -> None:
        if chosen.value == "default":
            lib_status.set("the built-in design cannot be deleted")
        else:
            confirm_delete.set(True)

    def on_save() -> None:
        path = session.save(name.value)
        status.set(f"saved {path.relative_to(ROOT)}" if path else "not saved")
        if path:
            refresh_library(stem_of(name.value))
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
            indah.Card(
                title="Design library (saved in designs/)",
                children=[
                    indah.Row(
                        children=[
                            indah.Select(chosen, options=listing, label="Design"),
                            indah.Image(thumbnail, alt="top-down view of the design"),
                        ]
                    ),
                    indah.Row(
                        children=[
                            indah.Button("Open", on_click=lambda: lib_action(on_open)),
                            indah.Button(
                                "Duplicate as name below", on_click=lambda: lib_action(on_duplicate)
                            ),
                            indah.Button(
                                "Rename to name below", on_click=lambda: lib_action(on_rename)
                            ),
                            indah.Button("Delete", on_click=ask_delete),
                            indah.Text(lambda: lib_status.value),
                        ]
                    ),
                    indah.Modal(
                        [
                            indah.Text(lambda: f"Delete {chosen.value}? This cannot be undone."),
                            indah.Row(
                                children=[
                                    indah.Button(
                                        "Delete it", on_click=lambda: lib_action(on_delete)
                                    ),
                                    indah.Button(
                                        "Keep it", on_click=lambda: confirm_delete.set(False)
                                    ),
                                ]
                            ),
                        ],
                        open=confirm_delete,
                        title="Delete design",
                        size="sm",
                    ),
                ],
            ),
            indah.Row(
                children=[
                    indah.TextInput(name, label="Design name", on_submit=on_save),
                    indah.Button("Save design", on_click=on_save),
                    indah.Button("Go live", on_click=on_live),
                    *([indah.Button("Back to start", on_click=back)] if back else []),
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
