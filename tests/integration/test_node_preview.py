"""A camera-node republishes the newest received JPEG, unchanged, on /preview at a low rate."""

import asyncio

import cv2
import numpy as np
import pytest
from websockets.asyncio.client import connect

from posesim.camera_node import CameraNode, serve_node
from posesim.frame_source import SimSource
from posesim.messages import pack_frame, unpack_frame

pytestmark = pytest.mark.integration


def jpeg(shade: int) -> bytes:
    ok, buf = cv2.imencode(".jpg", np.full((48, 64, 3), shade, np.uint8))
    assert ok
    return buf.tobytes()


@pytest.mark.asyncio
async def test_preview_gets_the_latest_jpeg_at_a_limited_rate():
    src = SimSource()
    node = CameraNode("cam0", src, lambda _img: ([], {}))
    task = asyncio.create_task(serve_node(node, src, "127.0.0.1", 19201, preview_fps=5.0))
    try:
        await asyncio.sleep(0.3)
        async with connect("ws://127.0.0.1:19201/preview") as prev:
            async with connect("ws://127.0.0.1:19201/frames") as sender:
                for i in range(1, 31):  # 30 frames in ~0.6 s, far faster than 5/s
                    await sender.send(
                        pack_frame(
                            {"camera_id": "cam0", "frame_id": i, "t_capture": 0.0}, jpeg(i * 8)
                        )
                    )
                    await asyncio.sleep(0.02)
                got = []
                try:
                    while True:
                        got.append(await asyncio.wait_for(prev.recv(), 0.5))
                except TimeoutError:
                    pass
        assert 1 <= len(got) <= 6  # limited by preview_fps, not one per frame
        header, data = unpack_frame(got[-1])  # type: ignore[arg-type]
        assert header["camera_id"] == "cam0" and header["frame_id"] == 30
        assert data == jpeg(30 * 8)  # the received bytes, not re-encoded
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)
