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
