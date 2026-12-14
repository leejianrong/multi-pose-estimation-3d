"""fusion: Pose2D from N camera-nodes -> Skeleton3D (ADR-0002, ADR-0007).

V1 handles one person: per view the highest-scoring detection is used. Multi-person association
and tracking arrive in V2.
"""

from __future__ import annotations

import argparse
import asyncio
import contextlib
import json
import logging
import time
from pathlib import Path
from typing import Any

import numpy as np
from websockets.asyncio.client import connect
from websockets.asyncio.server import ServerConnection, serve

from .association import associate, lift_single_view
from .calibration import Calibration, load
from .gestures import GestureDetector, load_config
from .messages import Accuracy, Person3D, Pose2D, Skeleton3D
from .tracker import Tracker
from .triangulate import triangulate_skeleton

log = logging.getLogger("fusion")

RESTART_QUIET_S = 2.0  # no poses for this long, then a low frame id: the sim restarted
RESTART_JUMP = 50  # or the frame id fell this far below the last one emitted


def load_calibrations(directory: Path | str) -> dict[str, Calibration]:
    """Every camera calibration in a directory, by camera id (any file name)."""
    return {c.id: c for c in map(load, sorted(Path(directory).glob("*.json")))}


def load_fusion_config(path: Path | str = "config/fusion.json") -> dict[str, Any]:
    return json.loads(Path(path).read_text())


def fuse_frame(
    calibs: dict[str, Calibration],
    poses: dict[str, Pose2D],
    fusion_cfg: dict[str, Any] | None = None,
) -> Skeleton3D:
    """Pure function: poses for one frame_id -> Skeleton3D, one Person3D per person seen by at least
    two cameras (or by one, when `single_view.enabled`: a rough floor-plane lift flagged partial).

    People are matched across views by `associate` and triangulated separately. `track_id` here is
    only the index in a fixed order (by position); stable identity is the tracker's job.
    """
    cfg = fusion_cfg or _default_config()
    any_pose = next(iter(poses.values()))
    people: list[Person3D] = []
    used_cams: set[str] = set()
    for group in associate(calibs, poses, cfg):
        cams = sorted(group)
        if len(cams) >= 2:
            kps = [np.array(poses[c].people[group[c]].keypoints, dtype=np.float64) for c in cams]
            res = triangulate_skeleton(
                [calibs[c] for c in cams],
                kps,
                cfg["min_joint_conf"],
                cfg["max_reproj_px"],
            )
            joints: list[list[float] | None] = [
                None if r is None else [*map(float, r.point), r.confidence] for r in res
            ]
            if sum(j is not None for j in joints) < 4:
                continue
        elif cfg["single_view"]["enabled"]:
            lifted = lift_single_view(
                calibs[cams[0]],
                poses[cams[0]].people[group[cams[0]]],
                cfg["single_view"],
                cfg["min_joint_conf"],
            )
            if lifted is None or sum(j is not None for j in lifted) < 4:
                continue
            joints = lifted
        else:
            continue
        used_cams.update(cams)
        people.append(
            Person3D(
                track_id=0,
                joints=joints,
                partial=any(j is None for j in joints) or len(cams) < 2,
                views=cams,
            )
        )
    people.sort(key=_position)
    for i, p in enumerate(people):
        p.track_id = i
    return Skeleton3D(
        frame_id=any_pose.frame_id,
        t_capture=any_pose.t_capture,
        t_fused=time.time(),
        people=people,
        cameras_used=sorted(used_cams),
        cameras_down=sorted(set(calibs) - set(poses)),
    )


def _position(p: Person3D) -> tuple[float, float]:
    pts = np.array([j[:2] for j in p.joints if j is not None])
    return (round(float(pts[:, 0].mean()), 3), round(float(pts[:, 1].mean()), 3))


_CONFIG: dict[str, Any] | None = None


def _default_config() -> dict[str, Any]:
    global _CONFIG
    if _CONFIG is None:
        _CONFIG = load_fusion_config(Path(__file__).resolve().parents[2] / "config" / "fusion.json")
    return _CONFIG


class Fusion:
    def __init__(
        self,
        calibs: dict[str, Calibration],
        window_s: float = 0.15,
        gestures: dict | None = None,
    ):
        self.calibs = calibs
        self.detector = GestureDetector(gestures) if gestures else None
        self.tracker = Tracker(_default_config()["tracker"])
        self.gesture_viewers: set[ServerConnection] = set()
        self.window_s = window_s
        self.pending: dict[int, tuple[float, dict[str, Pose2D]]] = {}
        self.last_emitted = -1
        self._last_add = time.monotonic()
        self.subscribers: set[ServerConnection] = set()
        self.accuracy_viewers: set[ServerConnection] = set()
        self.last_seen: dict[str, float] = {}

    def add(self, pose: Pose2D, now: float | None = None) -> None:
        now = time.monotonic() if now is None else now
        if pose.frame_id <= self.last_emitted and self._restarted(pose.frame_id, now):
            self.pending.clear()  # the sim started a new run: frame ids begin again
            self.last_emitted = -1
            self.tracker.reset()
        self.last_seen[pose.camera_id] = now
        self._last_add = now
        if pose.frame_id <= self.last_emitted:
            return  # late result for a frame already emitted
        _, group = self.pending.setdefault(pose.frame_id, (now, {}))
        group[pose.camera_id] = pose

    def _restarted(self, frame_id: int, now: float) -> bool:
        """An id at or below the last emitted one is a straggler, unless the stream went quiet or
        the ids jumped far back, which means the sim restarted."""
        return now - self._last_add > RESTART_QUIET_S or self.last_emitted - frame_id > RESTART_JUMP

    def ready(self, now: float) -> list[Skeleton3D]:
        out = []
        for fid in sorted(self.pending):
            t0, group = self.pending[fid]
            if len(group) == len(self.calibs) or now - t0 > self.window_s:
                skel = self.tracker.update(fuse_frame(self.calibs, group))
                skel.cameras_down = sorted(
                    c for c in self.calibs if now - self.last_seen.get(c, -1e9) > 1.0
                )
                skel.timings_ms["fuse_wait_ms"] = (now - t0) * 1000
                out.append(skel)
                self.last_emitted = fid
                del self.pending[fid]
        for fid in [f for f in self.pending if f < self.last_emitted]:
            del self.pending[fid]
        return out

    async def publish(self, skel: Skeleton3D) -> None:
        await self._send(self.subscribers, skel.model_dump_json())
        if self.detector:
            for event in self.detector.update(skel):
                await self._send(self.gesture_viewers, event.model_dump_json())

    @staticmethod
    async def _send(viewers: set[ServerConnection], data: str) -> None:
        for ws in list(viewers):
            try:
                await ws.send(data)
            except Exception:
                viewers.discard(ws)

    async def relay_accuracy(self, raw: str | bytes) -> None:
        """Forward a sim-page accuracy report to /accuracy viewers; a malformed one is dropped."""
        try:
            data = Accuracy.model_validate_json(raw).model_dump_json()
        except ValueError:
            log.warning("bad accuracy message dropped")
            return
        for ws in list(self.accuracy_viewers):
            try:
                await ws.send(data)
            except Exception:
                self.accuracy_viewers.discard(ws)

    async def pump(self) -> None:
        while True:
            for skel in self.ready(time.monotonic()):
                await self.publish(skel)
            await asyncio.sleep(0.01)

    async def read_node(self, url: str) -> None:
        while True:
            try:
                async with connect(url) as ws:
                    log.info("connected to %s", url)
                    async for data in ws:
                        self.add(Pose2D.model_validate_json(data))
            except Exception as e:
                log.warning("node %s unavailable: %s", url, e)
                await asyncio.sleep(1.0)


async def run(fusion: Fusion, node_urls: list[str], host: str, port: int) -> None:
    async def handler(ws: ServerConnection) -> None:
        path = ws.request.path if ws.request else ""
        if path.endswith("/accuracy"):  # the sim page sends here and dashboards listen here
            fusion.accuracy_viewers.add(ws)
            try:
                async for raw in ws:
                    await fusion.relay_accuracy(raw)
            finally:
                fusion.accuracy_viewers.discard(ws)
            return
        viewers = fusion.gesture_viewers if path.endswith("/gestures") else fusion.subscribers
        viewers.add(ws)
        try:
            await ws.wait_closed()
        finally:
            viewers.discard(ws)

    async with serve(handler, host, port):
        log.info("fusion publishing Skeleton3D on ws://%s:%d", host, port)
        tasks = [asyncio.create_task(fusion.pump())] + [
            asyncio.create_task(fusion.read_node(u)) for u in node_urls
        ]
        try:
            await asyncio.Future()
        finally:
            for t in tasks:
                t.cancel()
            for t in tasks:
                with contextlib.suppress(asyncio.CancelledError):
                    await t


def main() -> None:
    ap = argparse.ArgumentParser(prog="fusion")
    ap.add_argument("--calibration-dir", default="calibration")
    ap.add_argument("--nodes", nargs="+", required=True, help="ws://host:port/poses per camera")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=9100)
    ap.add_argument("--window-ms", type=float, default=150)
    ap.add_argument("--gestures", default="config/gestures.json", help="'' turns detection off")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(message)s")
    calibs = load_calibrations(args.calibration_dir)
    gestures = load_config(args.gestures) if args.gestures else None
    fusion = Fusion(calibs, args.window_ms / 1000, gestures)
    asyncio.run(run(fusion, args.nodes, args.host, args.port))


if __name__ == "__main__":
    main()
