# Render quality levels

`config/render.json` defines three levels. The sim page takes `?quality=<level>`, `run_scenario.py` takes `--quality <level>`, and `POSESIM_QUALITY=<level> make demo` sets it for the one-page demo. The default is `realistic`. Camera resolution is not a level: it is the camera's spec (`camera_width`, `camera_height`).

| Level | Image-based light and tone mapping | Shadows | What it is for |
|---|---|---|---|
| draft | off (hemisphere and key light only) | off | fast iteration |
| normal | on | off | everyday demos |
| realistic | on | on, soft, 2048 map | what the pipeline should be proven on |

## Measured cost

Headless Chromium on software GL (SwiftShader), this machine has no GPU. 20 s scenario, 2 runs per level (2026-12-08). Capture time is the median time to render and encode the three camera images of one frame.

| Level | Capture time per frame | End-to-end speed | Median MPJPE | Frames with a person | Slowest node capacity | Scenario |
|---|---|---|---|---|---|---|
| draft | 104 and 127 ms | 6.4 and 5.7 FPS | 28.3 and 28.4 mm | 100% | 35 and 21 FPS | pass |
| normal | 163 and 197 ms | 4.3 and 3.7 FPS | 28.7 and 29.3 mm | 100% | 40 and 21 FPS | pass |
| realistic | 266 and 242 ms | 3.0 and 3.0 FPS | 29.4 and 29.3 mm | 100% | 27 and 21 FPS | pass |

Reading it: realistic costs about 2.2 times the capture time of draft, and about half of that extra cost is the shadows. Accuracy moved by about 1 mm across levels, which is within what two runs can tell apart. Node capacity stayed above the 10 FPS target everywhere. These speeds are software-rendering numbers: they say how the levels compare, not how fast a GPU machine would be (MP3D-17).

## Offline render, then replay (MP3D-60)

Rendering need not be real time. `scripts/run_recorded.py` renders the scripted scenario to JPEG files first (`?render=1`, sim clock stepped per frame, no services running), then starts the camera nodes and fusion and replays the files at the true camera rate with sim-clock timestamps. The nodes and fusion run at their own speed, undisturbed by the renderer, and the report scores them the same way as `run_scenario.py`. `--frames-from runs/<id>` replays an earlier recording without rendering.

Realistic level, 20 s at 10 FPS, software GL (2026-12-08): rendering took 43 s (214 ms per frame, offline, so it does not limit the pipeline), replay ran at 10.0 FPS with a person in 100% of frames, median MPJPE 29.6 mm (live run: about 29.3 mm), node capacity 26 to 47 FPS.

Limits: the recording is open loop, so sculptures do not pulse, and interactive modes still need live rendering. Frames are a JPEG sequence (MJPEG-like), not a video container. The replay does not exercise video decoding, which a real camera would.

## Room surfaces (MP3D-26)

The floor is a wood deck and the walls are plaster, both CC0 Poly Haven PBR sets at 1k (diffuse, normal, roughness; `config/room.json` `surfaces`, `ASSETS.md`), with a baseboard along every wall. Flat grey planes gave the detector an unrealistically clean background. The floor grid is now dashboard-only (layer 1) because a painted grid would show in every camera image. Realistic scenario with the textures: median MPJPE 29.0 mm, person frames 100% (before: about 29.3 mm). Images: `docs/img/camera-lit-cam0.jpg` (camera) and `docs/img/room.png` (dashboard).

## Contact shadows (MP3D-27)

A soft dark disc under the avatar and under each sculpture (`contact_shadows` per level in `config/render.json`, on at every level). It is a textured plane, not a shadow map, so it costs one extra draw per object and works on the draft and normal levels that have no real shadows; on realistic it adds grounding where the key light's shadow is soft. Image: `docs/img/camera-contact-shadow-cam1.jpg`.

Cost per frame of three camera images (software GL, 20 s scenario, 2026-12-09): capture 240 ms on realistic and 226 ms on normal, against 210 to 266 ms and 163 to 197 ms before; the difference is inside run-to-run spread, and the render call itself stays under 1 ms (the time is in JPEG encoding). Median MPJPE 28.6 mm (realistic) and 28.5 mm (normal), person frames 100%. Note the normal figure also includes the PBR textures from MP3D-26, so the capture comparison for that level is not clean.

## Regression gate (MP3D-30)

`config/regression_baseline.json` stores the median MPJPE and person-frame ratio per render level. `run_scenario.py` and `run_recorded.py` add two checks, `mpjpe_vs_baseline` (fails if error rises more than 10 mm) and `person_ratio_vs_baseline` (fails if the person ratio drops more than 6 points), so a lighting or material change that breaks detection fails the run instead of passing under the loose 80 mm target. It applies to the baseline lighting only; the conditions in `docs/lighting-sweep.md` are meant to be worse. The ratio is loose on purpose: live draft runs lose frames to timing (measured 91% to 98%), not detection. The logic is unit-tested in `tests/unit/test_scenario_checks.py`, including a report that is 10.4 mm worse and one that loses 10% of frames. When a change moves the baseline on purpose, update the file in the same PR.

## The room view (MP3D-73)

The dashboard room view draws what the cameras only ever saw: walls and skirting, a glossy wood floor that mirrors the people and sculptures (a planar reflection, not on the draft level) and a dark surround. Each wall is drawn from inside only, so the walls nearest you vanish as you orbit and you can always look in. The wire outline is hidden and the grid is faint.

This is `Sim.dressForDisplay()`, called only by `<posesim-room>` on its own display-only `Sim`. The `Sim` that renders the camera images never calls it, so the sensor cameras get the same lit, matt-floored room as before. One side effect of turning every wall to face inward: the wall texture on two of the four walls is now the right way round in camera images (it was mirrored, being seen from behind).

## The live dashboard (MP3D-71)

`app/src/live-element.ts` (`<posesim-live>`) is the whole live page: the room view, the three camera feeds, the controls for the figure you drive, who the cameras see, and a pipeline bar. It opens its own sockets to the camera nodes (`/poses`, `/preview`) and fusion (skeletons, `/gestures`, `/accuracy`), so Python only passes it the design and the settings. It hosts the room view, the camera feeder and the sound as child elements, so all of it is one bundle (`dist-live/live.js`). indah refuses a module over 1 MB and this one is about 990 kB after minifying (`vite.module.config.ts`): check the size when adding to it. Thresholds for the wording and the numbers are in `config/dashboard.json`.
