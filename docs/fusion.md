# Multi-person fusion (MP3D-55)

`fuse_frame` (`python/posesim/fusion.py`) turns one frame's `Pose2D` from each camera into a `Skeleton3D` with one `Person3D` per person. All thresholds are in `config/fusion.json`.

## Who is who across the views (`python/posesim/association.py`)

A person in camera A and the same person in camera B satisfy the epipolar constraint joint by joint: a joint at x in A lies on the line F x in B. The cost of pairing two detections is the mean distance in pixels (undistorted, both directions) of their confident joints from those lines, over at least `min_joints` joints both cameras are sure of.

Detections are grouped one camera at a time. The camera with the most detections is the reference, and each of its people starts a group. Every other camera's people are assigned to groups by Hungarian matching on the group's mean cost against all its members (so a third camera settles a pair that one pair of cameras finds ambiguous), accepted only under `epipolar_gate_px`; a person nobody matched starts a group of their own. Cameras are taken in a fixed order, so the result does not depend on the order cameras or detections arrive in. Detections under `min_score`, or with fewer than `min_joints` confident joints, are ignored.

A group of two or more views is triangulated joint by joint as before (weighted DLT with reprojection gating, ADR-0007). `track_id` is only the index in a fixed order (by position); stable identity is the tracker's job (MP3D-56).

## People seen by one camera

With `single_view.enabled` (off by default, so single-person behaviour is unchanged) a person only one camera sees is lifted rough-and-ready: their ankles' rays are cut with the floor plane to find where they stand, and every joint is put where its ray meets the vertical plane through that spot facing the camera. Depth is a guess (tests allow 35 cm), confidence is halved (`conf_scale`), and the person is flagged `partial` with one entry in `views`. A person with no visible ankle is dropped.

## Tests (`tests/unit/test_association.py`)

- Two people walk through each other (30 frames, 0.7 m apart at the closest): each frame gives two skeletons, each one real person to within 1 mm, never a mix of the two. With 2 px of jitter on every joint they still never mix (error under 8 cm; a swap would be 70 cm).
- Two people close together on one camera's line of sight, where that camera pair alone is ambiguous, are still told apart.
- Shuffling the camera order and the detection order (24 camera orders x 4 shuffles) gives identical output; five people all come out; a detection only one camera sees does not become a person; a person seen by two of three cameras gets a group.
- The single-view lift is off by default and, when on, gives a `partial` person near the truth.

The V1 scenario (one person, real pipeline) still passes its targets and its regression baseline with the new fusion.

# Tracker (MP3D-56)

`posesim.tracker.Tracker` (thresholds in `config/fusion.json`, `tracker`) gives fusion's people stable ids. Fusion runs it on every skeleton it publishes, and resets it when the sim restarts.

- **Prediction and matching.** Each known person is moved forward at their last velocity (ground plane only: a crouch or a jump is not walking). New people are assigned to them by Hungarian matching on the mean distance between the predicted and the new joints, gated at `gate_m` (0.6 m) plus `speed_gate_mps` (2.5) times the time since the person was last seen. Matching on whole bodies rather than one centre point keeps two people apart when their centres pass close.
- **Coasting.** A person who is not detected is carried along their velocity for `coast_s` (0.5 s), emitted with `partial: true`, no `views` and zero joint confidence so the gesture detectors ignore them but zones and sound do not flicker; after that they are dropped. Someone who reappears inside the coast time keeps their id; one who returns later is new.
- **Ids are never reused** in a run, and a person who jumps further than the gate is a new person, not the same one teleporting.

Tests (`tests/unit/test_tracker.py`): a walker keeps one id; two people keep two; two people crossing 0.7 m apart (detection order shuffled) keep theirs through every frame; coast then drop at 0.5 s and the coasted person keeps moving; return inside the coast time keeps the id, after it does not; ids are not reused; reset restarts them; and fusion itself gives the same id to the same person frame after frame (`test_fusion.py`). The V1 single-person scenario still passes its targets with the tracker in place.

# Multi-person evaluation (MP3D-57)

`posesim.scoring_multi.score_multi` scores fused people against every ground-truth person (`gt_people.json`, MP3D-53). Per frame, estimates are matched to ground truth by Hungarian assignment on the mean per-joint error over joints 5 to 16, accepted under 0.5 m. It reports, overall and per ground-truth person: median and p95 MPJPE of the matched people, **ID switches** (each time the track id a person is matched to differs from the last id they were matched to; a gap with the same id afterwards is not a switch), **misses** (a ground-truth person with no match in a frame) and **false positives** (an estimate matched to nobody). `scripts/run_recorded.py` adds it to its report as `multi` whenever the run has several people.

Tests (`tests/unit/test_scoring_multi.py`): perfect estimates give zero error and no switches; a known swap of two ids mid-run is two switches (one per person) and does not hurt the error; the order of estimates does not matter; a gap with the same id is not a switch, a new id after a gap is; an extra estimate is a false positive and disturbs nothing else; an estimate 2 m off is not matched; frames without ground truth are skipped.

## First real number: three walkers (before MP3D-58 sets targets)

`uv run python scripts/run_recorded.py --people 3 --seed 1 --duration 20` (160 frames, realistic quality, concentric rings, the single-person fusion thresholds):

| | median MPJPE | p95 | ID switches | misses | false positives |
| --- | --- | --- | --- | --- | --- |
| all three | 64 mm | 270 mm | 12 | 50 of 480 | 48 |
| person 0 / 1 / 2 | 65 / 74 / 60 mm | 255 / 282 / 263 mm | 5 / 5 / 2 | | |

The median is inside the 80 mm target the epic sets, but the tail is long and the ids do not hold: 12 switches in 20 s against a target of 0. Node capacity in the same run was 8.6 to 9.7 FPS per node, under 10, as `docs/capacity.md` warned. These are the numbers MP3D-58 has to move.

# Crossing scenarios (MP3D-58)

`uv run python scripts/run_crossing.py` renders three and five people walking back and forth along lines through the middle of the room (`?people=N&layout=crossing`, `crossingPaths` in `app/src/crowd.ts`: every pair of lines crosses, and start phases are drawn so nobody comes within 0.4 m of anybody else for the first 15 s), replays them through the real camera nodes, fusion and tracker, scores them with `score_multi`, and checks the targets in `config/fusion.json` (`crowd_targets`: median MPJPE 80 mm, 0 ID switches, node capacity 10 FPS). It exits 1 and names each failed check; `tests/unit/test_run_crossing.py` covers the exit code and `test_scenario_checks.py` the checks.

The paths only stay 0.4 m apart for 15 s: with five walkers going back and forth, every pair crosses repeatedly and a longer clear stretch could not be found (a random draw never works, a one-at-a-time draw works to about 15 s). The default duration is 15 s.

## Result, seed 1, realistic quality: both scenarios miss

| | median MPJPE | p95 | ID switches | misses | false positives | node capacity (FPS) |
| --- | --- | --- | --- | --- | --- | --- |
| 3 people | 46 mm (pass) | 214 mm | 5 (target 0) | 69 of 450 | 24 | 9.1 to 11.3 (cam1 fails) |
| 5 people | 88 mm (target 80) | 402 mm | 30 (target 0) | 321 of 750 | 51 | 4.2 to 6.2 |

The miss is recorded, not tuned away. What the numbers say:

- **Most ID switches follow missed frames.** Five people were unmatched in 43% of person-frames: a walker hidden behind another or out of two views has no skeleton, and the tracker coasts for only 0.5 s before it drops them and hands out a new id when they reappear. Fusion needs two views and nothing yet bridges longer occlusions (the single-view lift of MP3D-55 is off).
- **Accuracy holds at three people** (46 mm, inside the target) **and degrades at five** (88 mm, tail 400 mm), where partial views and mismatched joints grow.
- **Node capacity is the CPU.** RTMPose runs on every box every frame, so cost grows with people; this machine gives about 10 FPS per node at three and 4 to 6 at five (`docs/capacity.md`). Reaching 10 FPS at five needs more threads per node, a faster machine, or running pose on fewer frames.

Levers, for a follow-up card: turn on `single_view` with the tracker so an occluded person is held by a lifted skeleton instead of dropped; a longer coast (with a larger gate) trading ghosts for fewer switches; appearance cues in the match; and more threads per node.

# Track ids in the dashboard, zones and sound per person (MP3D-59)

- **Colour per id.** `track_palette` in `config/fusion.json` gives eight colours; a person's colour depends on their track id alone (`trackColor` in `app/src/track-color.ts`, `posesim.track_color` in Python, same file), so it does not change when other people come and go, and ids beyond eight wrap. The 3D room view draws each fused skeleton in its id's colour and lists the ids in its caption (`trackIds` prop of `<posesim-room>`); the top-down floor map draws each person's dot in the same colour. The 2D camera tiles still show every detection in the camera's own colour: the nodes detect people before fusion has given them ids.
- **Zones per person.** `ZoneTracker` already kept its state per person and object; a test now pins it (one person touching an object, another far away: only the first has events).
- **Sound per person.** `nearestDistances` (`app/src/proximity.ts`) is the distance of the closest person to each object, and the mixer turns it into gains, so two people at two objects make both sound and one person only theirs (tested through `ProximityMixer`). The limb mapping and the action sounds already follow the person nearest each sculpture (MP3D-50 and 51). Coasting people count for zones and sound, so a short drop does not cut the sound.

Not checked on screen: the colours are tested as data, but I have not looked at the room view with two live people in it.

## Trying to move the crossing results (MP3D-62, not solved)

`run_crossing.py` now saves each node's output (`poses_<cam>.jsonl`), and `scripts/refuse.py runs/<id>-crossing/people5 --set tracker.coast_s=1.5` fuses, tracks and scores it again with changed settings in seconds, so a setting can be tried without rendering.

Two things first. The same scenario scored differently on two runs (three people: 5 ID switches, then 15; five people: 30, then 20), so the detector output varies from run to run and single numbers are noisy by about a factor of two. And `refuse.py` fuses every frame with all the poses that arrived, where live fusion waits 150 ms and sometimes goes without a slow camera, so its baseline is a little different from the live score (3 people: 90 mm and 26 switches against 65 mm and 15).

One sweep on the second run's saved poses (ID switches, misses and false positives per scenario):

| setting | 3 people | 5 people |
| --- | --- | --- |
| as shipped (coast 0.5 s, gate 0.6 m) | 26 sw, 167 miss, 30 fp, 90 mm | 20 sw, 209 miss, 74 fp, 71 mm |
| single-view lift on | 28 sw, 47 miss, **142 fp**, 222 mm | 55 sw, 78 miss, **336 fp**, 189 mm |
| coast 1.5 s | 13 sw, 131 miss, 80 fp, 122 mm | 14 sw, 177 miss, 134 fp, 77 mm |
| coast 3 s, gate 1.0 m | 3 sw, 101 miss, 97 fp, 144 mm | 17 sw, 188 miss, 175 fp, 77 mm |

- **The single-view lift does not help.** It fills in missed people but with the wrong depth, so it adds more false skeletons than it saves, raises the error to 190 to 220 mm and, with five people, doubles the switches. It stays off.
- **A longer coast trades switches for ghosts.** Three people drop from 26 to 3 switches at a 3 s coast and a 1 m gate, but false positives (the coasted copies of people who have gone or turned up elsewhere) triple and the median error goes to 144 mm; at five people it barely helps. Coasted people also count for zones and sound, so ghosts would sound. So the shipped 0.5 s is kept.
- **The real cause is upstream.** A third to a half of person-frames have no skeleton at all (see the correction below). No tracker setting fixes frames that are not there. The levers left are in perception: more cameras or a better camera layout for this room (the coverage tool can test layouts), a detector that finds partly hidden people, and the threads per node for capacity.

The card stays open with these results.


### Second look: capacity and misses are linked, and node speed is the harness (MP3D-62)

Findings from profiling the saved five-person run; they correct two things above.

- **Frames are dropped.** At the live 10 FPS the five-person nodes processed 65, 65 and 78 of 150 frames, and only 17 frames had all three views (67 had two or more). A person hidden from one camera needs the other two, so a dropped frame turns an occlusion into a miss. Replaying the *same* frames at 3 FPS (nodes keep up, 108 to 145 frames each) cut the p95 error from 402 to 110 to 135 mm and the median from 88 to 42 to 48 mm. Misses stayed at 38 to 56% of person-frames, so occlusion by the other walkers, with only three cameras, is a real limit as well.
- **The node is fast on its own.** One node on an idle machine takes 57 ms per frame with four boxes (about 17 FPS). Three nodes running ONNX at once at 4 threads each take about 80 ms for the pose model alone at five boxes, and in the full harness the nodes report 140 to 200 ms: they compete with fusion, the replay client and each other for 16 shared cores. So the "node capacity" target is measured under contention that a real installation (one device per camera) would not have; on this machine it is not a clean pass or miss.
- **Batching and threads do not help.** One ONNX call with five boxes takes the same time as five calls (49 against 47 ms); one thread per node is twice as slow as two and about 2.2 times slower than four. The only Python-side cost worth cutting is rtmlib's float64 normalisation in preprocessing, about 1.7 ms per box (15%).
- **Tracker settings behave differently once frames are not dropped.** On the 3 FPS replay, a coast of 1.0 s cut ID switches from 30 to 11 and left the error at 43 mm, for 26 more false positives (82 to 108); 1.5 s with a 0.9 m gate and 2 s with a 1 m gate gave 10 to 11. The replay itself varies a lot (64 and 56 switches on two replays of identical frames at 3 FPS), so I did not change `config/fusion.json` on one scenario: a longer coast also lets ghosts drive the sound.

What is left needs more than software: a fourth camera or a different layout for this room (hardware, not tried), and a measurement of node capacity with the nodes on separate cores (the real set-up). The card moves back to todo with these notes.

### Third look: duplicate skeletons were inflating the numbers (MP3D-77, MP3D-62)

The ghost "Someone" track on the dashboard had one cause: after an occlusion the camera node sometimes returned two skeletons for the same person (joints a fraction of a percent of body height apart), and fusion triangulated the second one into an extra person. `duplicates()` in `python/posesim/pose.py` now drops the lower-scoring pose when its confident joints sit within `duplicate_dist` (6%) of body height of a better one (`config/pose.json`). Over about 2300 same-camera pairs from replays, duplicates fell under 0.05 and real neighbours stood at 0.15 or more.

Three crossing walkers, realistic draft-free replays of fresh renders (`run_crossing.py --people 3`, seeds 1 and 2), re-fused with `refuse.py`:

| setting | seed 1 | seed 2 |
| --- | --- | --- |
| as shipped (coast 0.5 s, gate 0.6 m) | 54 mm, 5 sw, 84 miss, 29 fp | 54 mm, 2 sw, 60 miss, 42 fp |
| coast 1.0 s, gate 0.8 m | 55 mm, 3 sw, 76 miss, 45 fp | 54 mm, 2 sw, 55 miss, 50 fp |
| coast 1.5 s, gate 0.9 m | 55 mm, 2 sw, 76 miss, 57 fp | 54 mm, 2 sw, 54 miss, 59 fp |

- Switches at three people are now 2 to 5, against 5 to 26 before. The median error stays at 54 to 55 mm with a longer coast; before the fix it rose to 120 to 144 mm.
- A longer coast helps one seed and not the other, and adds 15 to 30 coasted ghosts that still drive zones and sound. `config/fusion.json` is unchanged.
- Not done: five people, and node capacity with nodes on separate cores. Both still need more than software (a fourth camera or layout; separate hardware), so MP3D-62 stays open for those.
