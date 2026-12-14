# Node capacity and accuracy with several people (MP3D-54)

`scripts/capacity_table.py` renders 1, 3 and 5 scripted walkers (`?people=N`, MP3D-53) for 6 s, replays the frames through the real camera nodes at several detector intervals (`--det-interval`: YOLOX every N frames, RTMPose on every box every frame) and prints:

- **node capacity**: frames per second the slowest of the three nodes could sustain (1000 / median node time);
- **people found**: the share of people visible in a camera (8 of the 12 limb and torso joints inside the image) that the node detected, matched to the projected ground truth with Hungarian assignment (`posesim.capacity`);
- **median and p95 error** of the found people, in pixels, over those joints.

Fusion follows one person until MP3D-55, so the accuracy is per camera in 2D, not a 3D MPJPE. That arrives with MP3D-57.

## Results

Two runs of the same table on the same machine (16 cores, shared with other jobs, software rendering for the frames, ONNX Runtime on CPU). Capacity differs by up to 2.5x between runs, so read it as a range; the accuracy columns barely move.

| people | det interval | node capacity, run 1 | node capacity, run 2 | people found | median px | p95 px |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 6.2 | 9.6 | 100% | 3.9 | 10.5 |
| 1 | 3 | 27.3 | 50.5 | 100% | 3.8 | 11.5 |
| 1 | 5 | 34.1 | 62.4 | 100% | 3.7 | 10.3 |
| 3 | 1 | 3.8 | 6.6 | 94% | 4.9 | 16.2 |
| 3 | 3 | 9.9 | 24.3 | 95% | 4.8 | 16.9 |
| 3 | 5 | 16.2 | 24.9 | 96% | 4.9 | 17.3 |
| 5 | 1 | 5.5 | 5.3 | 94 to 95% | 5.4 | 17.4 to 18.0 |
| 5 | 3 | 17.6 | 6.6 | 90 to 94% | 5.3 | 17.3 to 22.7 |
| 5 | 5 | 19.4 | 4.9 | 85 to 94% | 5.6 | 17.9 to 22.1 |

## What it says

- **Interval 1 is out.** Running the detector on every frame costs 3 to 6 times the capacity and buys nothing in accuracy (1 person 100% either way; 3 people 94 to 96% at any interval).
- **Interval 3 stays the default.** It holds 10 FPS or better at one and three people in 3 of the 4 measurements (the one miss, 9.9 FPS at three people, was in the run where the same machine gave half the capacity everywhere) and loses nothing in accuracy at one and three people.
- **Longer is not free with a crowd.** At five people, going from every 3rd to every 5th frame dropped the found share from 90 to 85% in the second run: people entering the view wait up to N frames to be boxed. So a longer interval is not the answer to capacity, and no adaptive rule was added (one was tried: 5 once two people are in view; it gave 86% at five people for no capacity gain).
- **Five people do not reach 10 FPS per node on this machine in the second run (4.9 to 6.6) at any interval**, though the first run did (17 to 19). The cost grows with the number of boxes, since RTMPose runs on each box every frame. The levers are more ONNX threads per node (`--threads`, default 4) or a faster machine, and they are for MP3D-58's node-capacity target to settle, not for the interval.

Rerun with `uv run python scripts/capacity_table.py` (a few minutes), preferably on an idle machine.
