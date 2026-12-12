# Actions and how they differ (MP3D-45)

The figure can do seven named actions (`avatar.puppet.actions` in `config/room.json`; buttons in the controls, see [puppet.md](puppet.md)). The six the gesture work needs, plus dance:

| action | made from | lasts |
| --- | --- | --- |
| crouch | clip `Crouch_Idle_Loop` | 3 s |
| sit | clip `Sitting_Idle_Loop` (no chair, so it sits in the air) | 4 s |
| arms up | **no clip fits**: both hands IK-posed above the head | 3 s |
| wave | **no clip fits**: right hand IK-posed at head height, wiggling at 2.5 Hz | 3 s |
| punch | clip `Punch_Jab` | 0.9 s |
| jump | three clips in turn (`Jump_Start`, `Jump_Loop`, `Jump_Land`) with a **procedural hop**: the library's jump clips never leave the floor, so the middle segment lifts the figure 0.45 m on a parabola | 3.2 s |
| dance | clip `Dance_Loop` | 5 s |

The library also has spell, push and interact clips; none of them looked more distinct than these, so they are not used.

## Which joints tell them apart

`uv run python scripts/action_table.py` renders `performances/actions.json` (each action in turn with a second of standing between) headless, takes the ground-truth skeletons and the labels, and works in a body frame (pelvis at the origin, hips along one axis, so position and facing do not matter). For each action it lists the joints whose mean position differs most from standing; the last column is the pelvis height in the world, which the body frame hides and which is what a jump changes:

| action | joints that differ most from idle (cm) | pelvis height, mean / max (m) |
| --- | --- | --- |
| crouch | l_ankle 54, r_ankle 53, l_knee 50 | 0.52 / 0.78 |
| sit | r_ankle 71, r_knee 59, l_ankle 47 | 0.61 / 0.82 |
| arms_up | l_wrist 108, r_wrist 105, l_elbow 53 | 0.96 / 0.97 |
| wave | r_wrist 95, r_elbow 47, l_wrist 2 | 0.96 / 0.97 |
| dance | r_wrist 32, l_wrist 23, r_ankle 21 | 0.96 / 0.99 |
| punch | l_wrist 66, r_wrist 41, l_elbow 32 | 0.93 / 0.95 |
| jump | r_wrist 36, l_ankle 31, l_wrist 26 | 0.97 / 1.41 |

Pairs that cannot be told apart: none.

Reading it: crouch and sit are told by the legs (ankles and knees move up toward the pelvis), arms up by both wrists (more than a metre), wave by the right wrist and elbow alone (the left wrist moves 2 cm), punch by the wrists and a bent elbow, dance by small movements of wrists and ankles, and jump by the pelvis height (up to 1.41 m against 0.96 m standing) as well as a tucked pose. Crouch and sit are the closest pair: both have the ankles far from the pelvis, and what separates them is how far and which knee.

Two actions count as distinguishable if some joint's mean position differs by 10 cm, or some joint's mean speed by 30 cm/s (`config/gestures.json`, `distinguishable`). All 28 pairs, including each action against idle, pass. The check also runs as `tests/integration/test_actions_performance.py`, together with checks that every action plays in order and returns to idle, lasts as long as configured (this found a bug: an action configured for 5.0 s ran 51 frames at 10 fps because 0.1 added fifty times is just under 5.0), and that a jump lifts the pelvis at least 25 cm.

The table is computed from ground truth. The pipeline reproduces ground truth to about 30 mm (see the per-activity scores in [puppet.md](puppet.md)), so differences of 10 cm and more survive it; whether the detectors can use them is what MP3D-47 and MP3D-48 measure.

## Ground-truth labels beside each run (MP3D-46)

Every frame the sim says what the figure is doing (`app/src/labels.ts`: `activity` is `idle`, `walk` or the action's name, plus the action, limbs posed by hand, position and heading). `run_scenario.py` and `run_recorded.py` now write `labels.jsonl` into the run directory, one JSON line per unbroken stretch:

```json
{"person": 0, "activity": "wave", "action": "wave", "start_frame": 140, "end_frame": 169, "t_start": 14.0, "t_end": 17.0}
```

`end_frame` is the last frame inside the window and `t_end` the end of that frame. `person` is always 0 until the sim has more than one figure (MP3D-53). The per-frame form stays in `labels.json` (recorded runs) for scoring; `posesim.labels` reads and writes both shapes. Labels match what plays: the integration test renders `performances/actions.json` and checks that each action's window starts on the frame it was commanded, has the configured length, and is followed by idle.
