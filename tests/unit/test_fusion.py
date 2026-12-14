import numpy as np

from posesim.calibration import look_at
from posesim.fusion import Fusion, fuse_frame
from posesim.messages import Person2D, Pose2D

CALIBS = {
    c.id: c
    for c in [
        look_at("cam0", (-3.6, -2.6, 2.8), (0, 0, 1.0), 60),
        look_at("cam1", (3.6, -2.6, 2.8), (0, 0, 1.0), 60),
        look_at("cam2", (0.0, 2.8, 2.8), (0, 0, 1.0), 60),
    ]
}
X = np.random.default_rng(1).uniform([-0.5, -0.5, 0.1], [0.5, 0.5, 1.8], (17, 3))


def pose(cam: str, frame_id: int = 1, visible: bool = True) -> Pose2D:
    if not visible:
        return Pose2D(camera_id=cam, frame_id=frame_id, t_capture=0.1, people=[])
    kp = np.hstack([CALIBS[cam].project(X), np.full((17, 1), 0.9)])
    return Pose2D(
        camera_id=cam,
        frame_id=frame_id,
        t_capture=0.1,
        people=[Person2D(bbox=[0, 0, 640, 480], score=0.9, keypoints=kp.tolist())],
    )


def test_three_views_recover_skeleton_within_1mm():
    skel = fuse_frame(CALIBS, {c: pose(c) for c in CALIBS})
    assert len(skel.people) == 1
    est = np.array([j[:3] for j in skel.people[0].joints])  # type: ignore[index]
    assert np.abs(est - X).max() < 1e-3
    assert not skel.people[0].partial


def test_two_views_still_work_and_flag_down_camera():
    skel = fuse_frame(CALIBS, {"cam0": pose("cam0"), "cam1": pose("cam1")})
    assert len(skel.people) == 1
    assert skel.cameras_down == ["cam2"]


def test_single_view_yields_no_skeleton():
    skel = fuse_frame(
        CALIBS,
        {
            "cam0": pose("cam0"),
            "cam1": pose("cam1", visible=False),
            "cam2": pose("cam2", visible=False),
        },
    )
    assert skel.people == []


def test_fusion_emits_when_all_cameras_arrive_without_waiting():
    f = Fusion(CALIBS)
    for c in CALIBS:
        f.add(pose(c, 5))
    out = f.ready(now=0.0)
    assert [s.frame_id for s in out] == [5]


def test_fusion_waits_for_window_then_emits_with_two_views():
    f = Fusion(CALIBS, window_s=0.15)
    f.add(pose("cam0", 7))
    f.add(pose("cam1", 7))
    import time

    t0 = time.monotonic()
    assert f.ready(t0) == []
    out = f.ready(t0 + 0.2)
    assert len(out) == 1 and len(out[0].people) == 1


def test_late_result_for_emitted_frame_is_ignored():
    f = Fusion(CALIBS)
    for c in CALIBS:
        f.add(pose(c, 9))
    f.ready(0.0)
    f.add(pose("cam0", 8))
    assert f.pending == {}


def feed(fusion: Fusion, frames: range, t0: float) -> list[int]:
    """Feed all cameras for each frame at 10 FPS from time t0, return the emitted frame ids."""
    out: list[int] = []
    for i, fid in enumerate(frames):
        now = t0 + i * 0.1
        for cam in CALIBS:
            fusion.add(pose(cam, fid), now)
        out += [s.frame_id for s in fusion.ready(now)]
    return out


def test_frames_restart_after_a_quiet_gap_are_not_dropped():
    # the sim page was reloaded: frame ids start again at 0 while fusion kept running
    fusion = Fusion(CALIBS)
    assert feed(fusion, range(10), t0=100.0) == list(range(10))
    assert feed(fusion, range(10), t0=110.0) == list(range(10))


def test_late_frames_inside_a_run_are_still_dropped():
    fusion = Fusion(CALIBS)
    feed(fusion, range(10), t0=100.0)
    fusion.add(pose("cam0", 5), 100.95)  # 0.05 s after frame 9: a straggler, not a restart
    assert 5 not in fusion.pending


def test_frame_ids_jumping_far_back_restart_even_without_a_gap():
    fusion = Fusion(CALIBS)
    feed(fusion, range(300, 310), t0=100.0)
    assert feed(fusion, range(0, 5), t0=101.0) == list(range(5))


# --- gesture events ride along on /gestures (MP3D-50) ---------------------------------------


class _Viewer:
    def __init__(self):
        self.sent: list[str] = []

    async def send(self, data: str) -> None:
        self.sent.append(data)


def _crouch_skeleton(frame_id: int):
    import sys
    from pathlib import Path

    sys.path.insert(0, str(Path(__file__).parent))
    from skeletons import crouching, skeleton, standing

    return skeleton(frame_id, crouching() if frame_id >= 5 else standing(), fps=10)


def test_fusion_sends_gesture_events_to_gesture_viewers_only():
    import asyncio
    import json
    from pathlib import Path

    from posesim.gestures import load_config

    cfg = load_config(Path(__file__).resolve().parents[2] / "config" / "gestures.json")
    f = Fusion(CALIBS, gestures=cfg)
    gest, skel_viewer = _Viewer(), _Viewer()
    f.gesture_viewers.add(gest)  # type: ignore[arg-type]
    f.subscribers.add(skel_viewer)  # type: ignore[arg-type]

    async def go():
        for i in range(25):
            await f.publish(_crouch_skeleton(i))

    asyncio.run(go())
    events = [json.loads(m) for m in gest.sent]
    assert [(e["gesture"], e["phase"]) for e in events] == [("crouch", "start")]
    assert all("gesture" not in json.loads(m) for m in skel_viewer.sent)  # skeletons stay skeletons
    assert len(skel_viewer.sent) == 25


def test_fusion_without_a_gesture_config_still_publishes_skeletons():
    import asyncio

    f = Fusion(CALIBS)
    v = _Viewer()
    f.subscribers.add(v)  # type: ignore[arg-type]
    asyncio.run(f.publish(_crouch_skeleton(1)))
    assert len(v.sent) == 1


def test_fusion_gives_the_same_person_the_same_id_frame_after_frame():
    import sys
    from pathlib import Path

    sys.path.insert(0, str(Path(__file__).parent))
    from skeletons import person
    from test_association import poses_of

    f = Fusion(CALIBS)
    got = []
    for i in range(1, 8):
        a, b = person(x=-1.0 + 0.1 * i, y=-0.4), person(x=1.0 - 0.1 * i, y=0.4)
        for p in poses_of([a, b], frame=i).values():
            f.add(p.model_copy(update={"t_capture": i / 10}), now=float(i))
        for skel in f.ready(now=float(i)):
            got.append(sorted((p.track_id, round(p.joints[11][1], 1)) for p in skel.people))  # type: ignore[index]
    assert len(got) == 7
    assert all(g == got[0] for g in got)  # (id, y) pairs never swap
    assert len({i for i, _ in got[0]}) == 2
