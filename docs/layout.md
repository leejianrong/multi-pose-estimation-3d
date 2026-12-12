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

## Calibration and coverage (MP3D-32)

`posesim.coverage.layout_to_calibrations(layout)` builds the calibrations from a design, and `scripts/make_calibration.py [--design designs/x.json]` writes them (it replaces the old fixed rig; output for the default design is byte-identical to the checked-in files, and a test keeps it so).

`coverage(layout)` counts, for every 0.25 m floor cell, the cameras that see a standing person there: feet, hips and shoulders must all project inside the image (10 px margin) and in front of the camera. A cell is covered with 2 or more cameras, the minimum to triangulate. The report gives the uncovered area, a bounding box of the blind cells and a per-cell count map; `region=(x0, y0, x1, y1)` limits the check to where people are expected. Sculpture occlusion is not modelled, so this is a best case.

**Finding for the default rig:** all three cameras aim at the room centre, so only 38% of the 8 x 6 m floor has two or more cameras (the ±1.5 m box where the avatar walks is fully covered). People near the walls are not triangulated. The setup editor should show this map and warn; whether a design with blind areas may go live is MP3D-38's call.
