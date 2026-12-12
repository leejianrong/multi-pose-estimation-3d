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
| crouch | `hip_per_torso` below 1.25, knee below 82 deg, thigh below 30 deg | 0.96, 67 deg, 10 deg |
| sit | `hip_per_torso` below 1.45, knee 82 to 125 deg, thigh below 30 deg | 1.09, 96 deg, 4 deg |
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
| punch | in the last 0.5 s a wrist reaches 0.72 or more in front of its shoulder and moves forward at 4.5 or more per second | punch: reach 0.76, speed 5.5; the nearest non-punch (dance) 0.65 and 3.2 |
| jump | the lower ankle is 0.55 or more above the floor for at least 2 frames | jump: 1.05; the highest otherwise (walking) 0.29 |

A trigger fires when the rule first holds and arms again after the rule has been false for `rearm_s` (0.6 s for a punch, 1 s for a wave or jump), so a long wave is one event and a second wave after a pause is another.

Tests: synthetic skeletons for each (a wave from either hand; a hand raised but still, or swinging at the hip as a walker's does, is not a wave; slowly reaching forward is not a punch; a one-frame hop or a small step is not a jump; the postures fire nothing; the latency is within the window) and the rig's own skeletons (each fires inside its own clip, and nowhere else, while walking and standing give nothing).

The punch has the thinnest margin: the library's jab only reaches 0.76 torso lengths (about 42 cm) because it starts from a guard, and the dance's arm swing reaches 0.65 and peaks at 3.2 per second. The thresholds sit between those on ground truth; on estimated skeletons, whose joints jitter by about 3 cm, a one-frame speed is noisy, so expect the punch to be the gesture that needs tuning in MP3D-49.
