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
