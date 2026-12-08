"""The player sends recorded frames at the camera rate, all cameras of a frame together."""

import asyncio
import json
import time

import cv2
import numpy as np
import pytest
from websockets.asyncio.client import connect

from posesim.camera_node import CameraNode, serve_node
from posesim.frame_source import SimSource
from posesim.player import play

pytestmark = pytest.mark.integration


def write_frames(d, n: int) -> None:
    for fid in range(n):
        for cam in ("cam0", "cam1"):
            ok, buf = cv2.imencode(".jpg", np.full((48, 64, 3), fid * 10, np.uint8))
            assert ok
            (d / f"{cam}_{fid:05d}.jpg").write_bytes(buf.tobytes())


@pytest.mark.asyncio
async def test_frames_arrive_at_the_set_rate_with_sim_clock_timestamps(tmp_path):
    write_frames(tmp_path, 8)
    seen: dict[str, list[tuple[int, float, float]]] = {"cam0": [], "cam1": []}
    tasks = []
    ports = {"cam0": 19401, "cam1": 19402}
    for cam, port in ports.items():
        src = SimSource()
        node = CameraNode(cam, src, lambda _img: ([], {}))
        tasks.append(asyncio.create_task(serve_node(node, src, "127.0.0.1", port)))
    try:
        await asyncio.sleep(0.4)
        subs = [await connect(f"ws://127.0.0.1:{p}/poses") for p in ports.values()]
        t0 = time.monotonic()
        report = await play(tmp_path, ports, fps=20.0)
        assert report["frames"] == 8
        for cam, ws in zip(ports, subs, strict=True):
            while True:
                try:
                    m = await asyncio.wait_for(ws.recv(), 0.5)
                except TimeoutError:
                    break
                d = json.loads(m)
                seen[cam].append((d["frame_id"], d["t_capture"], time.monotonic() - t0))
        # 8 frames at 20 FPS take about 0.35 s to send, not instantly
        assert report["duration_s"] >= 0.3
        assert report["sent_fps"] == pytest.approx(20.0, rel=0.3)
        for cam in ports:
            assert seen[cam], cam
            fid, t_capture, _ = seen[cam][-1]
            assert t_capture == pytest.approx(fid / 20.0)  # sim clock, not wall clock
    finally:
        for t in tasks:
            t.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
