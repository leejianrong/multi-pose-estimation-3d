# posesim

A simulation testbed for an interactive art installation. Resin-cast wavy sculptures stand in a virtual room. Three virtual cameras watch the people moving among them. A CPU-only pipeline estimates each person's 3D pose and tracks them, a rule-based detector recognises gestures, and the result drives stereo music.

![Room view: three glossy sculptures, ground-truth skeleton in green](docs/img/room.png)

```mermaid
flowchart LR
  sim["three.js sim<br/>room, avatars, sculptures"] -- "JPEG frames (WS)" --> n0["camera-node cam0"] & n1["camera-node cam1"] & n2["camera-node cam2"]
  n0 & n1 & n2 -- "Pose2D" --> fusion["fusion<br/>association, triangulation,<br/>tracker, gestures"]
  fusion -- "Skeleton3D, GestureEvent" --> app["browser app<br/>proximity zones, dashboard,<br/>action sounds, music"]
  sim -. "ground truth" .-> app
```

The sim is built to be swapped for real cameras later: a calibration file (OpenCV model) and a `FrameSource` interface sit between the cameras and the pipeline.

## Status

| Area | State |
|---|---|
| One person, three views, 3D skeleton | Done and measured: median MPJPE 28 mm (target 80), same frames give identical skeletons. Real-GPU frame rate not measured (needs a GPU). |
| Sculptures, proximity zones, sound | Done. Zone events and sound follow the *estimated* skeleton, per person. The sounds were checked by offline rendering only; nobody has listened to them yet. |
| Several people | Association across views, a tracker with stable ids, ids and colours in the dashboard. A 3 and 5 person crossing scenario **misses its targets** (ID switches, node capacity): see [docs/fusion.md](docs/fusion.md). |
| Gestures | Six rule-based detectors (crouch, sit, arms up, wave, punch, jump): 1.00 precision and recall on the 48-instance eval, scored offline. The thresholds were tuned on that data. See [docs/gestures.md](docs/gestures.md). |
| Not done | Lens distortion, a real-camera check, a fourth camera or other layout for crowds. Work is tracked on the Pandan board MP3D. |

## Quick start

Needs Python 3.11+ with [uv](https://docs.astral.sh/uv/), and Node 24.

```bash
make setup           # frozen Python + Node dependencies
make dev             # sim app only (Vite)
make demo            # (POSESIM_QUALITY=draft|normal|realistic, see docs/render-quality.md) full live demo on one page (indah): nodes + fusion + sim + sound; open the printed URL in Chrome
uv run python scripts/run_scenario.py --duration 20
```

The scenario script starts 3 camera nodes, fusion and the Vite server, drives a headless Chromium, checks the V1 targets and writes `runs/<timestamp>/report.json` and `room.png`. The first run downloads about 40 MB of RTMPose/YOLOX ONNX weights. It exits non-zero when a target is missed.

## Usage

```bash
# Keep the received frames, then re-run detection offline with L/R diagnostics
uv run python scripts/run_scenario.py --dump-frames
uv run python scripts/analyze_run.py runs/<timestamp>

# One service by hand (ports come from config/room.json)
uv run camera-node --camera cam0 --calibration calibration/cam0.json --port 9001
uv run fusion --nodes ws://127.0.0.1:9001/poses ws://127.0.0.1:9002/poses ws://127.0.0.1:9003/poses --port 9100
```

Geometry, camera poses, thresholds and sculpture seeds live in `config/` (`room.json`, `objects.json`). Regenerate calibration with `uv run python scripts/make_calibration.py`.

## Docs

- [PLAN.md](PLAN.md), [SLICES.md](SLICES.md), [QUESTIONS.md](QUESTIONS.md) and the [ADRs](docs/adr/): what and why.
- [docs/avatar-handoff.md](docs/avatar-handoff.md): swapping the avatar and verifying the swap (no Blender needed).
- [docs/fusion.md](docs/fusion.md), [docs/gestures.md](docs/gestures.md), [docs/capacity.md](docs/capacity.md): multi-person fusion and tracking, gestures and sound, node capacity, each with its measured results and misses.
- [ASSETS.md](ASSETS.md): licence ledger for every asset and model.

## Contributing

Run `make hooks` once per clone, then `make check` before pushing. Branch per card, PR only. Conventions are in [CLAUDE.md](CLAUDE.md). Questions and bugs go in GitHub issues.

## License

Apache-2.0, see [LICENSE](LICENSE). The pose model weights' training-data terms have not been audited, see [ASSETS.md](ASSETS.md).
