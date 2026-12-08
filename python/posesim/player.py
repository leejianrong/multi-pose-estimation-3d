"""Play recorded camera frames (<cam>_<frame_id:05d>.jpg) into the camera nodes at a set rate.

The recorded-video counterpart of the sim's streamer: the nodes cannot tell the difference. All
cameras' images of one frame are sent together, and `t_capture` is the sim clock (frame / fps).
"""

from __future__ import annotations

import asyncio
import time
from pathlib import Path
from typing import Any

from websockets.asyncio.client import connect

from .messages import pack_frame


async def play(
    frames_dir: Path, ports: dict[str, int], fps: float = 10.0, host: str = "127.0.0.1"
) -> dict[str, Any]:
    """Send every frame in frame_id order at `fps`. Returns frames sent and the achieved rate."""
    by_id: dict[int, dict[str, Path]] = {}
    for f in frames_dir.glob("*.jpg"):
        cam, _, fid = f.stem.rpartition("_")
        if cam in ports:
            by_id.setdefault(int(fid), {})[cam] = f
    ids = sorted(by_id)
    socks = {cam: await connect(f"ws://{host}:{port}/frames") for cam, port in ports.items()}
    try:
        start = time.monotonic()
        for i, fid in enumerate(ids):
            delay = start + i / fps - time.monotonic()
            if delay > 0:
                await asyncio.sleep(delay)
            for cam, path in by_id[fid].items():
                header = {"camera_id": cam, "frame_id": fid, "t_capture": fid / fps}
                await socks[cam].send(pack_frame(header, path.read_bytes()))
        duration = time.monotonic() - start
    finally:
        for ws in socks.values():
            await ws.close()
    return {
        "frames": len(ids),
        "duration_s": duration,
        "sent_fps": (len(ids) - 1) / duration if len(ids) > 1 and duration > 0 else 0.0,
    }
