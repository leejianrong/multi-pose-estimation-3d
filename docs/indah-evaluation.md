# Evaluation: indah for the demo dashboard (MP3D-16)

[indah](https://github.com/leejianrong/indah) is a Python UI framework: reactive signals, one port, a pre-built shell, no Node. I built a prototype dashboard with it, `scripts/dashboard_indah.py`, and ran it against the live pipeline.

![indah prototype](img/indah-dashboard-prototype.png)

Run it next to `make demo` with the sim page open: `uv run --with indah python scripts/dashboard_indah.py`, then press "Connect to pipeline". indah is not a project dependency.

## What it replaces well

About 190 lines of Python gave:

- Per-camera FPS as `Stat` cards, coloured warn/ok against the 10 FPS target.
- A streaming `Chart` of node time per frame, one line per camera.
- Camera images with keypoints (`ImageOverlay` points) and a top-down room map with sculpture boxes and the person's pelvis.
- Light and dark themes, card layout and typography, with no CSS written by us.

It is a clear step up in looks from the hand-built dashboard, and it gets that from the framework's default design.

## What it cannot replace

- **The room view.** The 3D scene with orbit controls, the avatar, ground-truth and estimated skeletons and the pulsing sculptures is three.js in the sim page. indah has no 3D view. A custom component can ship an ES module that defines an element, so three.js could in principle be bundled into one, but I did not try it.
- **Ground truth and MPJPE** (solved, MP3D-20). Ground truth exists only inside the sim page, so the page now sends each frame's error to fusion (`/accuracy`), which relays it to dashboards. The indah dashboard shows the median of the last 100. In a 40 s run the sim page and the indah card both read 28 mm.
- **Camera images** (solved, MP3D-19). Frames go from the sim page to the nodes, so the page cannot get them directly. Each node now serves its newest processed frame's JPEG on `/preview` (2 per second, the bytes as received, no re-encoding), and the tiles show it with that frame's keypoints.

The result is two pages: the sim page (room view, audio) and the indah page (pipeline health).

## Recommendation

Use indah for the pipeline dashboard (FPS, timings, keypoints, map), and keep the three.js page for the room, sound and the accuracy readout. Do not try to put the room view inside indah yet.

If one page matters more than the look, the cheaper alternative is to copy indah's colours and type into the existing dashboard.

The two earlier gaps (camera images, MPJPE) are closed. What is left is the 3D room view (MP3D-21).

## Not verified

- The FPS cards in an earlier screenshot read 0.3. In a plain `make demo` page, headless software GL redraws the room view every animation frame and starves the frame capture, so I verified with the sim page in scenario mode (it redraws once a second). Real speed needs a GPU run (MP3D-17).
