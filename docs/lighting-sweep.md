# Lighting robustness sweep (MP3D-29)

A real space has dim corners, windows behind people, mixed bulbs and hard sun. `config/lighting_conditions.json` defines each as overrides on the realistic lighting (`?condition=` on the sim page, `--condition` on `scripts/run_recorded.py`); `scripts/lighting_sweep.py` renders each offline and replays it through the real nodes.

Realistic level, 20 s at 10 FPS, software GL, 2026-12-09:

| Condition | Median MPJPE | p95 MPJPE | Frames with a person | Slowest node capacity | Checks |
|---|---|---|---|---|---|
| baseline | 28.6 mm | 43.1 mm | 100% | 43 FPS | pass |
| dim (all lights 15%) | 30.3 mm | 47.5 mm | 100% | 47 FPS | pass |
| backlit (window behind) | 28.3 mm | 45.5 mm | 100% | 45 FPS | pass |
| warm_cool (mixed colour temperature) | 28.8 mm | 41.1 mm | 100% | 62 FPS | pass |
| hard_shadow (low sun, half the figure dark) | 31.7 mm | 47.5 mm | 100% | 52 FPS | pass |
| very_dim (all lights 4%) | 44.1 mm | 76.5 mm | 100% | 30 FPS | pass |

## Worst case

`very_dim`: median error rises by about 15 mm over baseline and the p95 by about 33 mm, close to the 80 mm target, while the person is still found in every frame. Every other condition stays within about 3 mm of baseline. So the models tolerate colour, backlight and hard shadow well; what hurts is losing light.

## What to do about it

- Light the installation floor: a minimum light level at the cameras is the cheapest fix. Measure lux at head height on site and compare with the `dim` and `very_dim` renders.
- If the room must be dark, use cameras with a fast lens and a manual exposure ceiling, or IR illumination with IR-sensitive cameras. The models were not trained on IR images, so that needs its own test.
- Do not change the models first (out of scope for this card).

## Caveats: why the real world is harder

The sim has no sensor noise, no auto-exposure and no motion blur, and its JPEGs are clean. A real camera in dim light raises its gain, which adds noise and blur on top of fewer photons, so the real `dim` is likely worse than `dim` here. Treat the table as an order of difficulty, not a prediction. Adding sensor noise and auto-exposure to the camera renders is the next step if this matters; it is not done.
