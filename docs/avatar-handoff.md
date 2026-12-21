# Swapping the avatar

Status: MP3D-9 is done. The sim uses the Quaternius Superhero Male (Universal Base Characters,
CC0) walking the `Walk_Loop` clip from the Universal Animation Library (CC0). Both share one
65-joint rig, so three.js binds the clip to the character by bone name and **no Blender step is
needed**. Everything is set in `config/room.json` (`avatar.path`, `avatar.animation_path`,
`avatar.clip`).

To use a different character, it must keep the same joint names, or `BONES` and `resolveSides()`
in `app/src/sim.ts` need updating. Add a row per file to `ASSETS.md`, then verify as below.

## How to check it

```bash
make setup
uv run python scripts/run_scenario.py --duration 8 --timeout 300 --dump-frames
uv run python scripts/analyze_run.py runs/<latest>
```

`analyze_run.py` prints median MPJPE both as-is and with left/right swapped. **As-is must be the
smaller number.** If the swapped one is smaller, the ground-truth side or facing in `sim.ts` is
wrong (this happened with CesiumMan: swapped 96 mm, as-is 549 mm, until `fwd` was negated).
`scripts/replay_frames.py <runs/.../frames> --out <dir>` draws the detections on every frame.

Known facts worth keeping:
- Ground truth exists only for COCO joints 5 to 16 (no face joints), so MPJPE covers those.
- First run downloads the ONNX models to `~/.cache/rtmlib`. `RtmPoseEstimator` takes a file lock
  because rtmlib's downloader is not safe for three processes at once.
- Headless Chromium uses SwiftShader (software GL), so FPS in headless runs is pessimistic. Run
  `make dev` and open the app in a normal browser for the interactive view (start the three nodes
  and fusion first: see `scripts/run_scenario.py` for the exact commands).

## Done when (MP3D-9)

- Detector finds the person in at least 95% of frames per camera (`replay_frames.py`).
- Median MPJPE at most 80 mm and at least 95% of frames with a 3D person (`run_scenario.py` exits 0).
- `ASSETS.md` updated. Then finish MP3D-5, 7 and 8 and mark the PR ready.

## Female avatar (MP3D-74)

`avatar.female_path` in `config/room.json` is the second character (Quaternius `Superhero_Female`, same rig and the same animation library, so the bone names and clips are shared). `Session.characters` (`male`, `female`, `mix`; URL `?characters=`, env `POSESIM_CHARACTERS`) decides who wears which; a mix alternates male, female, male... so a single person is still the male figure. Checked with `run_scenario.py --characters female`: as-is MPJPE 34 mm against 445 mm L/R-swapped.
