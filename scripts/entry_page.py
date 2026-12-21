"""The entry screen page (MP3D-69): choose a room, people, characters and quality, then go live.

Built by scripts/dashboard_indah.py when the app is in entry mode. The page itself is the
<posesim-entry> module (app/src/entry-element.ts); this file feeds it the room cards and turns its
choice into a running session. indah is optional, so this file is not type-checked strictly.
"""

# pyright: basic
from __future__ import annotations

from collections.abc import Awaitable, Callable

import indah  # type: ignore[import-not-found]

from posesim.entry import EntryError, quality_names, resolve, room_cards
from posesim.layout import Layout


def build_entry(
    default_quality: str,
    go_live: Callable[[Layout, dict, str], Awaitable[str | None]],
    open_editor: Callable[[], None],
    reload_token: indah.Signal,
) -> indah.Component:
    """`go_live(layout, session, quality)` gives an error message, or None once live."""
    status = indah.Signal("")

    async def on_go(choice) -> None:
        try:
            layout, session, quality = resolve(choice, designs_dir())
        except EntryError as e:
            status.set(str(e))
            return
        problem = await go_live(layout, session, quality)
        if problem:
            status.set(problem)

    return indah.Column(
        children=[
            indah.custom("posesim-reload", token=reload_token),
            indah.custom(
                "posesim-entry",
                rooms=room_cards(),
                qualities=quality_names(),
                quality=default_quality,
                status=status,
                on_go=on_go,
                on_design=open_editor,
            ),
        ]
    )


def designs_dir():
    from posesim.layout import DESIGNS_DIR

    return DESIGNS_DIR
