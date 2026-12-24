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


def _display_name(layout_name: str) -> str:
    return "my room" if layout_name == "default" else layout_name


def _selected_object_id(detail) -> str | None:
    return detail["id"] if detail and detail.get("kind") == "object" else None


def _save_message(path: Path | None) -> str:
    return f"saved {path.relative_to(ROOT)}" if path else "not saved"


def _object_spec(session, object_id: str | None):
    return next(
        (o.model_dump(mode="json") for o in session.layout.objects if o.id == object_id), None
    )


async def _start_live(session, status, go_live) -> None:
    if session.errors:
        status.set("fix the problems above first")
        return
    status.set("starting cameras and fusion (the first run loads the pose models)...")
    problem = await go_live(session.layout)
    if problem:
        status.set(problem)


def _back_button(back) -> list:
    return [indah.Button("Back to start", on_click=back)] if back else []


def _wanted_stem(stems: list[str], want: str) -> str:
    return want if want in stems else (stems[0] if stems else "")


def _entry_label(e) -> str:
    if e.error:
        return f"{e.stem} (broken: {e.error})"
    return f"{e.name}: {e.cameras} cameras, {e.objects} objects, {e.speakers} speakers"


def _coverage_note(coverage: dict) -> str:
    if coverage["covered_fraction"] >= 1:
        return ""
    return (
        f"Heads up: {round(100 * (1 - coverage['covered_fraction']))}% of the floor is seen by "
        "fewer than 2 cameras; people there will not be tracked in 3D."
    )


def _library_card(chosen, listing, thumbnail, lib_status, confirm_delete, on):
    """The design library card; `on` maps its buttons to their handlers."""
    return indah.Card(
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
                    indah.Button("Open", on_click=on["open"]),
                    indah.Button("Duplicate as name below", on_click=on["duplicate"]),
                    indah.Button("Rename to name below", on_click=on["rename"]),
                    indah.Button("Delete", on_click=on["ask_delete"]),
                    indah.Text(lambda: lib_status.value),
                ]
            ),
            indah.Modal(
                [
                    indah.Text(lambda: f"Delete {chosen.value}? This cannot be undone."),
                    indah.Row(
                        children=[
                            indah.Button("Delete it", on_click=on["delete"]),
                            indah.Button("Keep it", on_click=lambda: confirm_delete.set(False)),
                        ]
                    ),
                ],
                open=confirm_delete,
                title="Delete design",
                size="sm",
            ),
        ],
    )


class _LibraryPanel:
    """The design library: open, copy, rename and delete saved designs, with a thumbnail."""

    def __init__(self, session, name, selected_id, refresh) -> None:
        self.library = DesignLibrary(session.designs_dir)
        self.session, self.name, self.selected_id, self.refresh = (
            session,
            name,
            selected_id,
            refresh,
        )
        self.chosen = indah.Signal("default")
        self.listing = indah.Signal([])  # (stem, label) options of the library
        self.thumb_tick = indah.Signal(0)  # bumped when files change, so the thumbnail redraws
        self.confirm_delete = indah.Signal(False)
        self.status = indah.Signal("")
        self.refresh_library()

    def thumbnail(self) -> str:
        self.thumb_tick.value  # noqa: B018  (read so the image follows file changes)
        try:
            svg = self.library.thumbnail(self.chosen.value).encode()
            return "data:image/svg+xml;base64," + base64.b64encode(svg).decode()
        except LibraryError:
            return ""

    def refresh_library(self, pick: str | None = None) -> None:
        entries = self.library.entries()
        want = _wanted_stem([e.stem for e in entries], pick or self.chosen.value)

        def apply() -> None:
            self.listing.set([(e.stem, _entry_label(e)) for e in entries])
            self.chosen.set(want)
            self.thumb_tick.set(self.thumb_tick.value + 1)

        indah.batch(apply)

    def act(self, fn) -> None:
        try:
            self.status.set(fn() or "")
        except LibraryError as e:
            self.status.set(str(e))

    def open(self) -> str:
        layout = self.library.load(self.chosen.value)
        if not self.session.apply(layout.model_dump(mode="json")):
            return "that design does not fit the current rules: " + "; ".join(self.session.errors)
        self.name.set(_display_name(layout.name))
        self.selected_id[0] = None
        self.refresh()
        return f"opened {layout.name}"

    def duplicate(self) -> str:
        stem = self.library.duplicate(self.chosen.value, self.name.value)
        self.refresh_library(stem)
        return f"copied to {stem}.json"

    def rename(self) -> str:
        stem = self.library.rename(self.chosen.value, self.name.value)
        self.refresh_library(stem)
        return f"renamed to {stem}.json"

    def delete(self) -> str:
        gone = self.chosen.value
        self.library.delete(gone)
        self.confirm_delete.set(False)
        self.refresh_library()
        return f"deleted {gone}"

    def ask_delete(self) -> None:
        if self.chosen.value == "default":
            self.status.set("the built-in design cannot be deleted")
        else:
            self.confirm_delete.set(True)

    def card(self):
        return _library_card(
            self.chosen,
            self.listing,
            self.thumbnail,
            self.status,
            self.confirm_delete,
            {
                "open": lambda: self.act(self.open),
                "duplicate": lambda: self.act(self.duplicate),
                "rename": lambda: self.act(self.rename),
                "delete": lambda: self.act(self.delete),
                "ask_delete": self.ask_delete,
            },
        )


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
    name = indah.Signal(_display_name(session.layout.name))

    def selected_spec():
        return _object_spec(session, selected_id[0])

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
        selected_id[0] = _selected_object_id(detail)
        selected.set(selected_spec())

    def on_design(spec) -> None:
        if selected_id[0] and spec:
            session.update_object(selected_id[0], spec)
            refresh()

    def on_change(detail) -> None:
        session.apply(detail)
        refresh()  # the editor always gets the authoritative layout back, valid or not

    library = _LibraryPanel(session, name, selected_id, refresh)

    def on_save() -> None:
        path = session.save(name.value)
        status.set(_save_message(path))
        if path:
            library.refresh_library(stem_of(name.value))
        refresh()

    async def on_live() -> None:
        await _start_live(session, status, go_live)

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
            library.card(),
            indah.Row(
                children=[
                    indah.TextInput(name, label="Design name", on_submit=on_save),
                    indah.Button("Save design", on_click=on_save),
                    indah.Button("Go live", on_click=on_live),
                    *_back_button(back),
                    indah.Text(lambda: status.value),
                ]
            ),
            indah.Text(lambda: _coverage_note(coverage.value)),
        ]
    )
