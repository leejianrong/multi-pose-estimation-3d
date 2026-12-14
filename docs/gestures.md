# Gesture detection (E4)

Rule-based detectors over the fused 3D skeletons (`python/posesim/gestures.py`). Every threshold is in `config/gestures.json`. A `GestureDetector` takes each `Skeleton3D` in order, keeps about a second of history per tracked person, and returns `GestureEvent`s (`posesim.messages`): a held posture gives a `start` and an `end`; an instantaneous gesture gives one `trigger`.

## Posture detectors (MP3D-47)

Three shape numbers per skeleton, all independent of where the person stands and which way they face:

| number | meaning |
| --- | --- |
| `hip_per_torso` | pelvis height divided by the shoulder-to-hip distance (about 1.75 standing) |
| `knee_deg`, `thigh_pitch_deg` | the knee angle (about 157 standing) and how far the thigh points below horizontal (about 70 standing), each averaged over the legs that are visible |
| `wrists_above_shoulder` | the lower of the two wrists, above its shoulder, in torso lengths |

| posture | rule (`config/gestures.json`, `posture`) | values measured on the rig |
| --- | --- | --- |
| crouch | `hip_per_torso` below 1.25, knee below 82 deg, thigh below 40 deg | 0.96, 67 deg, 10 deg |
| sit | `hip_per_torso` below 1.45, knee 82 to 125 deg, thigh below 40 deg | 1.09, 96 deg, 4 deg |
| arms up | both wrists more than 0.3 torso lengths above their shoulders | 1.05 |

Crouch and sit are both "low with thighs near horizontal"; the knee angle separates them (a deep bend against a right angle). One arm up is not arms up, which keeps it apart from a wave.

A posture is on when at least 70% of the last second's frames satisfy its rule, and off when under 30% do (`window` in the config), so a blip shorter than the window is ignored and an event comes about 0.7 s after the posture starts. A joint under `min_conf` is treated as missing, and a rule that needs a missing joint does not fire. Tracks that have not been seen for 2 s are forgotten.

Tested two ways:

- **Synthetic skeletons** (`tests/unit/test_gestures.py`, built from a few numbers in `tests/unit/skeletons.py`): each posture is detected when held and ends when left; standing, other headings and positions, and a walker with swinging arms and bending knees give nothing; crouch and sit are not confused; one arm up is not arms up; a 3-frame blip is ignored; two people are tracked separately.
- **The rig's own skeletons** (`tests/fixtures/actions_gt.json`, ground truth from `performances/actions.json`: a walk, then each action in turn): each posture is detected inside its own clip and nowhere else, and nothing fires while walking or standing. This is ground truth, so it says the rules are right; how they hold up on the pipeline's estimated skeletons is what MP3D-49 measures.

## Motion detectors (MP3D-48)

Wave, punch and jump need movement over time, so they look at the last second of frames and give one `trigger` event each (not a start and an end). Wrist and ankle numbers are in torso lengths and relative to the shoulder, in a frame built from the shoulders (lateral, forward, up), so they do not depend on where the person stands or faces, or on how tall they are.

| gesture | rule (`config/gestures.json`, `motion`) | rig values |
| --- | --- | --- |
| wave | one wrist stays near or above its shoulder (at least -0.35), swings 0.27 or more side to side, and reverses direction at least 3 times | wave: up from -0.2, range 0.5; dance 0.2, idle 0.0 |
| punch | in the last 0.5 s a wrist reaches 0.68 or more in front of its shoulder and moves forward at 2.5 or more per second | punch: reach 0.76, speed 5.5; the nearest non-punch (dance) 0.65 and 3.2 |
| jump | the lower ankle is 0.55 or more above the floor for at least 2 frames | jump: 1.05; the highest otherwise (walking) 0.29 |

A trigger fires when the rule first holds and arms again after the rule has been false for `rearm_s` (0.6 s for a punch, 1 s for a wave or jump), so a long wave is one event and a second wave after a pause is another.

Tests: synthetic skeletons for each (a wave from either hand; a hand raised but still, or swinging at the hip as a walker's does, is not a wave; slowly reaching forward is not a punch; a one-frame hop or a small step is not a jump; the postures fire nothing; the latency is within the window) and the rig's own skeletons (each fires inside its own clip, and nowhere else, while walking and standing give nothing).

The punch has the thinnest margin: the library's jab only reaches 0.76 torso lengths (about 42 cm) because it starts from a guard, and the dance's arm swing reaches 0.65 and peaks at 3.2 per second. The thresholds sit between those on ground truth; on estimated skeletons, whose joints jitter by about 3 cm, a one-frame speed is noisy, so expect the punch to be the gesture that needs tuning in MP3D-49.

## Precision and recall (MP3D-49)

`scripts/gesture_pr.py` renders `performances/gesture_eval.json` (every action three times, in shuffled order, at spots all cameras see, facing random ways; built by `scripts/make_gesture_eval.py`), runs the camera nodes and fusion, feeds the fused skeletons to the detectors and scores the events against the sim's label windows (`posesim.gesture_scoring`). A detection counts if it lands inside a window of its gesture from 0.2 s before it starts to 1 s after it ends (`match` in the config); each window is hit once, extra detections are false positives, unhit windows are misses. It prints and saves P, R and latency per gesture (`runs/<id>/gesture_pr.json`), checks both against `targets` (0.9) and exits 1 naming each gesture that misses. `--from-run runs/<id>` rescores a saved run in seconds.

First run (realistic quality, 3 examples per gesture):

| gesture | P | R | mean latency |
| --- | --- | --- | --- |
| crouch | 1.00 | 0.67 | 1.2 s |
| sit, arms up, wave, punch, jump | 1.00 | 1.00 | 0.3 to 1.0 s |

Two things changed after that run, both on estimated skeletons: the thigh-pitch limit went from 30 to 40 degrees (the estimate reads about 32 where the truth is 8), and the punch limits relaxed from 0.72 / 4.5 to 0.68 / 2.5 (at 10 fps and a detection every third frame the jab's speed is blurred, and one jab only reached 0.71). Both were tuned on this same run with only 3 examples per gesture, so the 1.00 scores are optimistic; run with `--repeats` higher in `make_gesture_eval.py` for a firmer number.

The remaining crouch miss is not the detector: in that window the pipeline kept the person in 1 of 30 frames (a blind spot or occlusion), so there was nothing to detect. Crouch stays under the 0.9 target and the script says so.

## Action sounds, v0 (MP3D-50)

Fusion runs the `GestureDetector` on every skeleton it publishes and sends the `GestureEvent`s as JSON on a second websocket path, `ws://host:9100/gestures` (skeletons stay on the root path). `fusion --gestures ''` turns detection off.

`<posesim-sound>` listens to that stream. `ActionSounder` (`app/src/action-sound.ts`) keeps each person's latest pelvis from the skeleton stream and, on a `start` (held posture) or `trigger` (movement) event, plays that gesture's patch on the sculpture nearest the person, panned to that sculpture's side. An `end` is silent. There is no conductor yet (that is E5): every action has one fixed patch.

| action | patch (`config/room.json`, `action_sounds`) |
| --- | --- |
| crouch | low membrane thump, C2 |
| sit | soft FM tone, G2, long tail |
| arms up | rising sawtooth sweep, C4 to C6 |
| wave | AM bell, E5 |
| punch | short noise burst |
| jump | square blip sweeping A4 to A5 |

**Distinct**: `tests/integration/test_audio_graph.py` renders each patch alone through Tone.js offline in Chromium and requires every pair to differ by 25% or more in length or in pitch (zero-crossing rate), and each to be audible. The rendered numbers: crouch 0.36 s, sit 1.6 s, arms up 1.4 s, wave 0.9 s, punch 0.08 s noise, jump 0.3 s. That is a measurable stand-in; nobody has listened to them (no audio device here), so tune by ear on real speakers.

**Latency**: the sound is requested in the same tick the event arrives (`lastLatencyMs`, tested against `action_sound_latency_ms` = 150 in the config); Tone then adds its 0.1 s look-ahead, and the offline render starts sound within 3 ms of the request. So the sound follows the event by about 0.1 s, plus the websocket hop on localhost. On top of that is the detector's own delay, 0.3 to 1.2 s from the start of the movement (see MP3D-49), which is the larger part of what a person perceives.

## Continuous limb mapping (MP3D-51)

Beside the gesture sounds, the person nearest each sculpture shapes that sculpture's drone as they move (`app/src/limb-map.ts`, thresholds in `config/room.json` `limb_mapping`):

| limb | sound | mapping |
| --- | --- | --- |
| height of the higher wrist | brightness: lowpass cutoff on the drone | 300 Hz at 0.8 m or below to 5 kHz at 1.9 m or above, logarithmic in between |
| speed of the faster wrist | loudness, on top of the proximity gain | 0.25 for a still limb up to 1.0 at 2 m/s |

Both are smoothed with a one-pole filter (0.25 s) before they reach the sound, and Tone ramps the filter and gain over another 0.1 s, so a hand that jumps 0.9 m moves the sound over several frames and never steps or dips back (unit-tested on a step input). A person who has not been seen for 1 s is forgotten, and a sculpture with nobody near goes back to the dark, quiet rest values. The drone is now a sawtooth, so the filter is audible; a sine has nothing for it to remove.

Mixing with the gesture sounds needs nothing extra: the gesture patches (MP3D-50) go straight to the output through their own synths, so a wave plays over a drone that is already brightening with the raised hand.

Checked on real audio in `tests/integration/test_audio_graph.py` (offline Tone.js render): the open filter is about four times brighter than the closed one, and full loudness is four times the rms of the floor. Not yet heard by ear.

## Gesture timeline (MP3D-52)

`<posesim-timeline>` (in the dashboard's simulation card, next to the puppet controls) shows what the figure was doing against what the detectors said, live:

![Timeline: crouch, wave and arms up detected; a punch and a jump missed; a sit detected that never happened](img/gesture-timeline.png)

One row per gesture over the last 60 s. A grey bar is the sim's own label window for that gesture (the feeder sends the figure's activity for every frame on `posesim:label`, on the same sim clock as fusion's events). A detection from fusion's `/gestures` is a tick: green if it fell inside a window of its gesture (a hit), red if there was no label for it (a false detection). A bar with a red outline is a gesture that was labelled and never detected (a missed one). The log under the chart repeats this in words: the counts, then the last eight verdicts with the detection lag.

The matching is the one in `posesim.gesture_scoring`, with the same limits (`match` in `config/gestures.json`): a detection counts from 0.2 s before a label window starts to 1 s after it ends, each window once, and a miss is declared only after that grace has passed, so a movement still in progress is not shown as missed. The labels exist only with the puppet on (the scripted walker only walks), so with it off the log says so. The picture above was drawn from made-up events to check the rendering; `app/src/gesture-timeline.test.ts` covers the matching.

### Larger run (8 examples per gesture, a different seed)

`performances/gesture_eval_large.json` (`make_gesture_eval.py --seed 2 --repeats 8 --out ...`; 48 gesture instances) was run with the thresholds above, which had been tuned on the small run only. It was the more honest test, and it found four problems:

| gesture | P / R before | cause | change |
| --- | --- | --- | --- |
| wave | 0.50 / 1.00 | the wave rule fired on arms up (6 times) and on a jump (2): estimated wrists jitter by more than the swing threshold | a wave needs the other wrist down (`other_wrist_up_torso_max`) and no frame with the feet in the air (`airborne_torso`) |
| sit | 0.88 / 0.88 | one sit had hip/torso 1.46 against a limit of 1.45 | limit 1.55 (standing is 1.75) |
| crouch | 1.00 / 0.12 | most misses: see below. One window had an estimated knee of 87 deg against a limit of 82 | crouch and sit now split at 92 deg (crouches measured 52 to 87, sits 98 to 113) |
| jump | 1.00 / 0.88 | one jump where the pipeline had the person in 13 of 32 frames | none (perception) |

After the changes, on the same run: sit, arms up, wave and punch score 1.00 / 1.00, jump 1.00 / 0.88, crouch 1.00 / 0.25. Both runs rescore in seconds with `--from-run`. These changes were again tuned on the data they are scored on, so a third seed would be the fair test.

**Crouch is a perception problem, not a rule problem.** In the six missed crouches the pipeline kept the person in 2 to 6 of 30 frames and fused from one camera (`cameras_used` median 1): a crouched person is smaller, partly hidden by a sculpture or out of a camera's frame, and fusion needs two views. The crouches that were seen by two or more cameras were all detected. Fixing that belongs to the pose and fusion stages (a lower camera, a single-view fallback for a person already being tracked, or a better detector at small scale), not to the gesture rules. It is on the board as its own card.

## Crouch recall fixed in the pose stage (MP3D-61)

The six missed crouches were not a blind spot of the cameras: the person was in view, but YOLOX-tiny returns no box at all for a crouched body (nothing even at a 0.05 score threshold), and the estimator replaced its propagated boxes with the detector's empty answer every third frame. So the camera lost the person the moment they crouched, and fusion was left with one camera. `merge_boxes` (`python/posesim/pose.py`, settings in `config/pose.json`) now keeps a tracked person's box through detector rounds that miss them while the pose model still scores them (`keep_score` 0.45, up to `keep_rounds` 10 rounds, 30 frames), and drops a kept box whose centre lies inside another box, which would be the same person twice (without that rule the first version made a second, ghost person in 1050 of 3456 frames and precision fell to 0.8 to 0.89).

Scored offline, with every frame processed in order (no dropped frames, no load): before, crouch 1.00 / 0.25 and the other five 1.00 / 1.00; after, all six gestures 1.00 / 1.00 on the 48 instances, and never more than one person in the frames of this single-person run. Crouches last 3 s, so 10 rounds is enough; a longer value was not needed.

Caveats: the offline scorer is a scratch script (it calls the estimator, `fuse_frame`, the tracker and the detectors in a loop); the live replay would not give a usable number, because the shared machine ran at a load average of 30 to 40 and the nodes dropped most frames (a live run gave crouch 0.50 and arms up 0.25, all of it dropped-frame noise). The multi-person crossing runs are unchanged within their run-to-run spread (3 people: 21 ID switches against 5 and 15 before; 5 people: 27 against 30 and 20), so I found no sign that box keeping hurts there, but those runs are too noisy to prove it. These are still the same 48 instances the thresholds were tuned on.

### Scoring without the machine-load noise (MP3D-64)

`uv run python scripts/gesture_pr.py --offline runs/<id>` runs the camera-node code (estimator, then `fuse_frame` and the tracker) in one process over a rendered run's frames, every frame in order, and scores the detections. It is slower than the live replay (about 15 minutes for the 48-instance run) and it is not real time, so it says nothing about capacity, but its numbers do not move with how busy the machine is: the live replay drops frames when the nodes cannot keep up. It saves `skeletons_offline.jsonl` next to the live skeletons and rewrites `gestures.jsonl` and `gesture_pr.json`. This replaces the scratch script used for MP3D-61.
