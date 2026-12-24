"""camera-node: frames in, Pose2D out (ADR-0002). One process per camera.

WebSocket endpoints on one port: /frames (sim pushes frames), /poses (fusion subscribes),
/preview (viewers get the newest processed frame's JPEG at a low rate, for dashboards).
"""

from __future__ import annotations

import argparse
import asyncio
import contextlib
import json
import logging
import time

from websockets.asyncio.server import ServerConnection, serve

from .calibration import load
from .frame_source import FrameSource, SimSource
from .messages import Pose2D, pack_frame, unpack_frame
from .pose import PoseEstimator, RtmPoseEstimator

log = logging.getLogger("camera_node")


class CameraNode:
    def __init__(self, camera_id: str, source: FrameSource, estimator: PoseEstimator):
        self.camera_id = camera_id
        self.source = source
        self.estimator = estimator
        self.subscribers: set[ServerConnection] = set()
        self.previewers: set[ServerConnection] = set()
        self._received: dict[int, bytes] = {}  # last few JPEGs as received, by frame_id
        # Newest frame whose pose was published, so a viewer can draw the poses on the same image.
        self.latest_jpeg: tuple[int, bytes] | None = None
        self.processed = 0
        self._t_start = time.perf_counter()

    @property
    def fps(self) -> float:
        return self.processed / max(1e-6, time.perf_counter() - self._t_start)

    def remember(self, frame_id: int, jpeg: bytes) -> None:
        self._received[frame_id] = jpeg
        self._received.pop(frame_id - 16, None)

    async def publish(self, msg: Pose2D) -> None:
        data = msg.model_dump_json()
        for ws in list(self.subscribers):
            try:
                await ws.send(data)
            except Exception:
                self.subscribers.discard(ws)

    async def run(self) -> None:
        async for frame in self.source.frames():
            t0 = time.perf_counter()
            people, timings = await asyncio.to_thread(self.estimator, frame.image)
            timings["decode_ms"] = frame.decode_ms
            timings["node_total_ms"] = (time.perf_counter() - t0) * 1000 + frame.decode_ms
            self.processed += 1
            jpeg = self._received.get(frame.frame_id)
            if jpeg is not None:
                self.latest_jpeg = (frame.frame_id, jpeg)
            await self.publish(
                Pose2D(
                    camera_id=self.camera_id,
                    frame_id=frame.frame_id,
                    t_capture=frame.t_capture,
                    people=people,
                    timings_ms=timings,
                )
            )


async def preview_loop(node: CameraNode, fps: float) -> None:
    """Send the newest processed frame's JPEG to previewers at most `fps` times a second.

    The bytes are the ones the sim sent, so there is no extra encoding work on the node.
    """
    sent = -1
    while True:
        await asyncio.sleep(1 / fps)
        latest = node.latest_jpeg
        if latest is None or latest[0] == sent or not node.previewers:
            continue
        sent = latest[0]
        data = pack_frame({"camera_id": node.camera_id, "frame_id": latest[0]}, latest[1])
        for ws in list(node.previewers):
            try:
                await ws.send(data)
            except Exception:
                node.previewers.discard(ws)


async def _hold_open(ws: ServerConnection, viewers: set[ServerConnection]) -> None:
    """Keep `ws` in `viewers` until it closes."""
    viewers.add(ws)
    try:
        await ws.wait_closed()
    finally:
        viewers.discard(ws)


async def _accept_frames(node: CameraNode, source: SimSource, ws: ServerConnection) -> None:
    async for data in ws:
        if not isinstance(data, bytes):
            continue
        try:
            source.push(data)
            header, jpeg = unpack_frame(data)
            node.remember(int(header["frame_id"]), jpeg)
        except ValueError as e:
            log.warning("bad frame dropped: %s", e)


async def _cancel_all(tasks: list[asyncio.Task]) -> None:
    for task in tasks:
        task.cancel()
    for task in tasks:
        with contextlib.suppress(asyncio.CancelledError):
            await task


async def serve_node(
    node: CameraNode, source: SimSource, host: str, port: int, preview_fps: float = 2.0
) -> None:
    async def handler(ws: ServerConnection) -> None:
        path = ws.request.path if ws.request else ""
        if path.endswith("/poses"):
            await _hold_open(ws, node.subscribers)
        elif path.endswith("/preview"):
            await _hold_open(ws, node.previewers)
        elif path.endswith("/frames"):
            await _accept_frames(node, source, ws)
        elif path.endswith("/status"):
            await ws.send(json.dumps({"camera_id": node.camera_id, "fps": node.fps}))
        else:
            await ws.close(code=1008, reason="unknown path")

    async with serve(handler, host, port, max_size=8 * 1024 * 1024):
        log.info(
            "%s listening on ws://%s:%d (/frames, /poses, /preview)", node.camera_id, host, port
        )
        tasks = [
            asyncio.create_task(node.run()),
            asyncio.create_task(preview_loop(node, preview_fps)),
        ]
        try:
            await asyncio.Future()
        finally:
            await _cancel_all(tasks)


def main() -> None:
    ap = argparse.ArgumentParser(prog="camera-node")
    ap.add_argument("--camera", required=True)
    ap.add_argument("--calibration", required=True, help="calibration JSON for this camera")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, required=True)
    ap.add_argument("--det-interval", type=int, default=3)
    ap.add_argument("--preview-fps", type=float, default=2.0, help="max /preview rate")
    ap.add_argument("--threads", type=int, default=4, help="ONNX Runtime threads for this node")
    ap.add_argument(
        "--det-score",
        type=float,
        default=0.4,
        help="no effect with the humanart YOLOX-tiny ONNX: NMS is in the graph and rtmlib "
        "hard-codes a 0.3 cut-off, so scores cannot be thresholded here",
    )
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(message)s")
    calib = load(args.calibration)
    if calib.id != args.camera:
        raise SystemExit(f"calibration id {calib.id!r} does not match --camera {args.camera!r}")
    source = SimSource()
    node = CameraNode(
        args.camera,
        source,
        RtmPoseEstimator(
            det_interval=args.det_interval, threads=args.threads, det_score_thr=args.det_score
        ),
    )
    asyncio.run(serve_node(node, source, args.host, args.port, args.preview_fps))


if __name__ == "__main__":
    main()
