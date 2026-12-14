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
