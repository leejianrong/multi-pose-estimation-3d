"""Applying a design: calibration is regenerated and the nodes and fusion are reloaded from it."""

import json
from pathlib import Path

import numpy as np

from posesim.calibration import load as load_calib
from posesim.fusion import fuse_frame, load_calibrations
from posesim.layout import Layout, load
from posesim.messages import Person2D, Pose2D
from posesim.services import ServiceManager

ROOT = Path(__file__).resolve().parents[2]


class FakeProc:
    def __init__(self, name: str, log: list[str]) -> None:
        self.name, self.log, self.alive = name, log, True

    def poll(self):
        return None if self.alive else 0

    def terminate(self) -> None:
        self.alive = False
        self.log.append(f"stop {self.name}")

    def wait(self, timeout=None) -> None:
        pass

    def kill(self) -> None:
        self.alive = False


def manager(tmp_path: Path):
    events: list[str] = []
    waited: list[int] = []

    def spawn(cmd: list[str], name: str) -> FakeProc:
        events.append(f"start {name}")
        return FakeProc(name, events)

    return (
        ServiceManager(tmp_path, spawn=spawn, wait=lambda port, _t: waited.append(port)),
        events,
        waited,
    )


def design(cams: list[tuple[str, list[float]]]) -> Layout:
    return Layout.model_validate(
        {
            "version": 2,
            "name": "t",
            "room": {"size": [8, 6, 3]},
            "image": {"width": 640, "height": 480},
            "cameras": [
                {"id": i, "position": p, "target": [0, 0, 0.9], "vfov_deg": 45} for i, p in cams
            ],
        }
    )


THREE = [("cam0", [-3.6, -2.6, 2.8]), ("cam1", [3.6, -2.6, 2.8]), ("cam2", [0, 2.8, 2.6])]


def test_start_writes_calibration_and_launches_one_node_per_camera_plus_fusion(tmp_path):
    m, events, waited = manager(tmp_path)
    plan = m.start(design(THREE))
    assert events == ["start cam0", "start cam1", "start cam2", "start fusion"]
    assert plan.node_ports == {"cam0": 9001, "cam1": 9002, "cam2": 9003}
    assert plan.fusion_port == 9100
    assert sorted(waited) == [9001, 9002, 9003, 9100]
    for cam in ("cam0", "cam1", "cam2"):
        assert load_calib(plan.calibration_dir / f"{cam}.json").id == cam


def test_the_default_design_gives_the_same_calibration_as_the_checked_in_files(tmp_path):
    m, _, _ = manager(tmp_path)
    plan = m.start(load(ROOT / "designs" / "default.json"))
    for cam in ("cam0", "cam1", "cam2"):
        assert load_calib(plan.calibration_dir / f"{cam}.json") == load_calib(
            ROOT / "calibration" / f"{cam}.json"
        )


def test_reload_stops_the_old_services_before_starting_new_ones(tmp_path):
    m, events, _ = manager(tmp_path)
    m.start(design(THREE))
    events.clear()
    m.start(design(THREE[:2]))
    stops = [i for i, e in enumerate(events) if e.startswith("stop")]
    starts = [i for i, e in enumerate(events) if e.startswith("start")]
    assert len(stops) == 4 and len(starts) == 3  # 2 nodes + fusion
    assert max(stops) < min(starts)


def test_a_removed_camera_leaves_no_stale_calibration_behind(tmp_path):
    m, _, _ = manager(tmp_path)
    plan = m.start(design(THREE))
    m.start(design(THREE[:2]))
    left = sorted(p.stem for p in plan.calibration_dir.glob("*.json"))
    assert left == ["cam0", "cam1"]


def test_fusion_is_told_the_new_cameras_and_calibration_dir(tmp_path):
    m, _, _ = manager(tmp_path)
    m.start(design(THREE))
    fusion_cmd = m.commands["fusion"]
    assert fusion_cmd[fusion_cmd.index("--calibration-dir") + 1].endswith("calibration")
    nodes = fusion_cmd[fusion_cmd.index("--nodes") + 1 :]
    assert nodes == [f"ws://127.0.0.1:{p}/poses" for p in (9001, 9002, 9003)]


def test_stop_ends_everything_and_is_safe_twice(tmp_path):
    m, events, _ = manager(tmp_path)
    m.start(design(THREE))
    m.stop()
    m.stop()
    assert sum(e.startswith("stop") for e in events) == 4
    assert not m.running


def test_camera_ids_need_not_start_with_cam(tmp_path):
    m, _, _ = manager(tmp_path)
    plan = m.start(design([("front-left", [-3, -2, 2.5]), ("front-right", [3, -2, 2.5])]))
    assert sorted(load_calibrations(plan.calibration_dir)) == ["front-left", "front-right"]


def project_pose(calibs, cam: str, X: np.ndarray) -> Pose2D:
    kp = np.hstack([calibs[cam].project(X), np.full((len(X), 1), 0.9)])
    return Pose2D(
        camera_id=cam,
        frame_id=1,
        t_capture=0.1,
        people=[Person2D(bbox=[0, 0, 640, 480], score=0.9, keypoints=kp.tolist())],
    )


def test_fusion_after_a_reload_triangulates_with_the_new_rig_not_the_old_one(tmp_path):
    X = np.random.default_rng(3).uniform([-0.5, -0.5, 0.1], [0.5, 0.5, 1.8], (17, 3))
    m, _, _ = manager(tmp_path)
    old = load_calibrations(m.start(design(THREE)).calibration_dir)
    moved = [("cam0", [-3.9, 2.0, 2.8]), ("cam1", [3.9, 2.0, 2.8]), ("cam2", [0, -2.8, 2.6])]
    new = load_calibrations(m.start(design(moved)).calibration_dir)
    seen_by_new_rig = {c: project_pose(new, c, X) for c in new}  # what the moved cameras would see

    def worst_error(rig) -> float:
        """Largest joint error, or infinity if fusion could not place the person at all."""
        people = fuse_frame(rig, seen_by_new_rig).people
        if not people:
            return float("inf")
        errs = [np.abs(np.array(j[:3]) - X[i]).max() for i, j in enumerate(people[0].joints) if j]
        return max(errs) if len(errs) == len(X) else float("inf")  # a dropped joint is a failure

    assert worst_error(new) < 1e-3
    assert worst_error(old) > 0.2  # a stale fusion would be wrong or lose joints


def test_json_written_is_plain_calibration(tmp_path):
    m, _, _ = manager(tmp_path)
    plan = m.start(design(THREE))
    data = json.loads((plan.calibration_dir / "cam0.json").read_text())
    assert data["id"] == "cam0" and data["width"] == 640
