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
