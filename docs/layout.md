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

## Setup screen (MP3D-33)

`make demo` opens the entry screen, and "Design your own" there opens the editor (`scripts/setup_page.py`, an indah page with the `<posesim-editor>` element (`app/src/editor-element.ts`)).

![Setup editor](img/setup-editor.png)

Top-down, front (+Y) at the top. Drag cameras, objects and speakers; drag a camera's white dot to aim it; click an element for numeric fields; the room size has its own fields; `+ camera`, `+ object`, `+ speaker` and Delete add and remove (a design keeps at least 2 cameras). The floor is coloured by camera coverage: green is 2 or more cameras, orange 1, red none, recomputed after every edit.

![After editing](img/setup-editor-edited.png)

Edits cannot leave the room: `app/src/layout-edit.ts` clamps every move, resize and typed number (unit-tested), and the browser sends the edited layout as a `change` event. `posesim.design_session.DesignSession` validates it again with the Python schema, keeps the last good layout if it is refused and shows why, recomputes coverage, and saves to `designs/<name>.json`. `default` is reserved for the built-in design.

Not here yet: the 3D preview (MP3D-34), the object designer (MP3D-35), speaker mix (MP3D-36), the design list (MP3D-37) and going live (MP3D-38). Objects are placed with the sculpture parameters they already have; their shape is not editable yet.

## 3D preview (MP3D-34)

Below the editor, `<posesim-preview>` (`app/src/preview-element.ts`) shows the design as the sim will render it: the lit room, sculptures, an avatar for scale, speakers (cones, green left and orange right) and each camera's frustum, ending at its aim point. Under it are small thumbnails of what each camera sees, drawn with the same look-at camera the calibration is made from (`app/src/layout-camera.ts`, tested to give the same pixels). The overlays are on layer 1, so they never appear in a camera image. It follows editor changes; the thumbnails wait 350 ms after the last edit because each costs a render. It rebuilds the room only when the room size changes.

![Preview](img/setup-preview.png)

A rig problem is easy to see here: below, cam0 was dragged to the back-left corner and now looks at a bare wall, which the editor's coverage map also shows (13% covered).

![Edited](img/setup-preview-edited.png)

## Setup to live (MP3D-38)

One indah app (`scripts/dashboard_indah.py`) with three modes: entry (`scripts/entry_page.py`, the start screen), setup (the room editor) and live. `make demo` starts on the entry screen; `POSESIM_MODE=live` starts live with `designs/default.json`.

**Go live** applies the design in the editor: `posesim.services.ServiceManager` regenerates the calibration into `runs/live/calibration/`, stops the camera nodes and fusion, and starts one node per camera (ports 9001 upward) plus fusion (9100) against that calibration, then the page reloads into live mode, which builds the dashboard, room view and simulation for that design. **Edit design** stops the services and goes back to setup. The demo process is never restarted. With the models cached, going live took about 4 seconds here.

![Live from a design with four cameras](img/live-from-design.png)

The picture is a design with a fourth camera added in the editor: four camera tiles, four nodes, MPJPE 27 mm.

Things worth knowing:

- Blind spots do not block going live; the setup page warns with the share of floor seen by fewer than 2 cameras (the default design has 62%).
- Fusion now loads every `*.json` in its calibration directory, so camera ids need not start with `cam`.
- Reload consistency is tested: fast tests check that fusion triangulates with the new rig and that a stale rig fails (`tests/unit/test_services.py`), and an integration test starts real nodes, reloads to a design with fewer cameras and checks the old node is gone (`make test-integration`).
- indah resumes a tab's session on reload, so the server drops the session first and `<posesim-reload>` waits 1.2 s before reloading.
- `run_scenario.py` and `run_recorded.py` still use `config/room.json` and `calibration/`; moving them onto designs is separate work.

## Object designer (MP3D-35)

Click an object in the editor and the **Object designer** card edits it: seed (and a "new seed" button), colour, material (resin, matte, metal), length, width, height, waves and amplitude. The 3D view redraws while a slider moves and shows the footprint as a yellow line with its size; the room preview and camera thumbnails follow when a control is released. Designed objects are part of the layout, so Save keeps them (`material` is a new optional field, resin by default, so older designs look as before).

![Object designer](img/object-designer.png)

- **Same parameters, same mesh.** The shape depends only on seed, size, waves and amplitude, through a seeded generator (`buildSculpture`, tested); colour and material change the look only, and a test checks the footprint does not move with the material.
- **The footprint is bigger than the nominal box.** The ripple can push the surface out to 1 + 1.6 x amplitude of its length and width (the footprint above is 2.48 x 1.20 m for a 1.8 x 0.9 m box at amplitude 0.3). The room checks, in Python and in the editor, use that reach, so a rippled sculpture cannot poke through a wall; enlarging one next to a wall nudges it inward instead of failing, and one too big for the room is refused with a message.
- **The designer sends only the fields it owns.** Position and yaw stay with the room editor, and the designer keeps its own edits for 1.5 s after sending them, because the server echoes every edit back and an older echo would otherwise undo a newer change. This was a real bug found while checking it in the browser.

## Speakers and the spatial mix (MP3D-36)

Speakers are part of the layout (position, left or right channel). Each sculpture's tone is spread over all the speakers by distance, so moving a speaker changes the mix. The law (`app/src/spatial-mix.ts`, constants in `config/room.json` under `audio`): the weight of a speaker is `1 / distance^1.5` (a distance under 0.5 m counts as 0.5 m, and a sculpture "sounds" from 0.5 m up), normalised so the total power is 1, whatever the position. Speakers then fold into a plain stereo pair by channel, so a design with four speakers still plays on two. The live sound (`<posesim-sound>`) feeds each speaker through its own gain node into a left and a right merge input (`SpeakerBus`, `ToneVoice` in `app/src/sound.ts`).

In setup, the **Sound preview** card shows, per sculpture, each speaker's gain as a bar and the stereo result; the play button sounds that sculpture's tone through the same graph, and moving a speaker or a sculpture in the editor updates the bars and the sound. The stereo result is what headphones give too; a binaural (head-related) preview is not done.

![Sound preview](img/sound-preview.png)

The picture is after the right speaker was dragged into the room: the bars changed from strongly left to L 0.78, R 0.62 for `obj0`.

Checked on real audio, not just on the arithmetic: `tests/integration/test_audio_graph.py` (via `app/scripts/audio_check.mjs` and `app/audio-check.html`) renders the Tone.js graph offline in headless Chromium and measures the left and right output. A sculpture near the left speaker comes out mostly left (0.21 against 0.03), near the right speaker mostly right, midway balanced, and moving the right speaker to the left side raises the right output about four times. The pure maths is in `app/src/spatial-mix.test.ts`. What I could not do is listen: this machine has no audio output, so nobody has heard it yet.

Not done: hardware audio output (out of scope for the card), per-speaker delay or level calibration, and a binaural preview.

## Design library (MP3D-37)

The **Design library** card lists every file in `designs/` with its name and counts, and a top-down thumbnail (room, objects at their yaw, cameras as blue dots, speakers as squares: green left, orange right). **Open** loads one into the editor; **Duplicate** and **Rename** use the name in the "Design name" box below; **Delete** asks first in a dialog. Saving adds the design to the list at once.

- The library is just the folder, so it persists across restarts and shows designs you add by hand. A file that does not parse is listed as broken rather than hiding the rest.
- `default` is built in: it can be duplicated but not renamed or deleted, because tests and the demo start from it. Names that clash with an existing design are refused, so nothing is overwritten silently.
- Names are checked and a stem cannot contain a path, so the library cannot reach outside `designs/`. Logic and tests: `python/posesim/design_library.py`, `tests/unit/test_design_library.py`.
- Not done: the thumbnail is drawn at the size of its container, so it is larger than it needs to be.

## Presets (MP3D-70)

Five rooms to start from, listed with their card copy in `config/presets.json`: `default` (open floor), `studio`, `gallery`, `corridor` and `atrium`. All but `default` are written by `scripts/make_presets.py` (edit the table there and rerun; it loads each file back, so a sculpture through a wall fails loudly). Wider or longer rooms get a wider lens so the three cameras still overlap. `tests/unit/test_presets.py` checks that each preset loads, that its card matches its sculpture count, and that at most 10% of the floor 1.5 m in from the walls is seen by fewer than two cameras. `default` is the tuned rig and only the middle ±1.5 m is checked.
