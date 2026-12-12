# Layout (v2) and designs

A design is one JSON file under `designs/` that says everything about a room set-up: room size, cameras (position, aim target, vertical field of view, lens distortion), sculptures (the same parameters the sim already uses), and speakers (position, left or right channel). `python/posesim/layout.py` loads and saves it.

Room frame as everywhere else: metres, Z up, +Y front, origin at the room centre on the floor.

## What loading checks

A layout that loads is one the rest of the system can use. `load()` raises `LayoutError` naming the file and the field path (for example `cameras.1.vfov_deg: ...`) for:

- bad JSON, a missing file, or a version other than 2 (it says which version it found)
- unknown fields, so a typo like `vfov` fails instead of being ignored
- fewer than 2 cameras (triangulation needs two views), or duplicate ids
- a camera or speaker outside the room, or a sculpture whose yawed footprint pokes through a wall
- a camera whose target equals its position, a colour that is not `#rrggbb`, non-positive sizes

Whether the cameras actually cover the floor is a separate check (MP3D-32).

## Status

`designs/default.json` is generated from `config/room.json` and `config/objects.json` by `scripts/migrate_layout.py` (v1 had no speakers, so a left and right pair is added on the front wall). A test keeps the two in step. The rest of the system still reads the v1 files; moving it onto designs comes with the setup-to-live switch (MP3D-38) and calibration from a layout (MP3D-32).
