"""The sim page reports its MPJPE to fusion on /accuracy; fusion relays it to /accuracy viewers."""

import asyncio

import pytest
from websockets.asyncio.client import connect

from posesim.calibration import look_at
from posesim.fusion import Fusion, run

pytestmark = pytest.mark.integration


@pytest.mark.asyncio
async def test_accuracy_reports_reach_accuracy_viewers_only():
    calibs = {"cam0": look_at("cam0", (-3.6, -2.6, 2.8), (0, 0, 1.0), 60)}
    task = asyncio.create_task(run(Fusion(calibs), [], "127.0.0.1", 19301))
    try:
        await asyncio.sleep(0.3)
        async with (
            connect("ws://127.0.0.1:19301/accuracy") as viewer,
            connect("ws://127.0.0.1:19301") as skeleton_viewer,
            connect("ws://127.0.0.1:19301/accuracy") as sender,
        ):
            await asyncio.sleep(0.2)
            await sender.send('{"frame_id": 7, "mpjpe_mm": 28.5}')
            got = await asyncio.wait_for(viewer.recv(), 2)
            assert '"frame_id":7' in str(got).replace(" ", "") and "28.5" in str(got)
            with pytest.raises(TimeoutError):  # skeleton subscribers never see accuracy messages
                await asyncio.wait_for(skeleton_viewer.recv(), 0.5)
            await sender.send("not json")  # a bad message is dropped, the connection survives
            await sender.send('{"frame_id": 8, "mpjpe_mm": 30}')
            assert "30" in str(await asyncio.wait_for(viewer.recv(), 2))
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)


@pytest.mark.asyncio
async def test_gesture_events_reach_gesture_viewers_over_the_socket():
    import json
    import sys
    from pathlib import Path

    from posesim.gestures import load_config

    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "unit"))
    from skeletons import crouching, skeleton, standing

    cfg = load_config(Path(__file__).resolve().parents[2] / "config" / "gestures.json")
    calibs = {"cam0": look_at("cam0", (-3.6, -2.6, 2.8), (0, 0, 1.0), 60)}
    fusion = Fusion(calibs, gestures=cfg)
    task = asyncio.create_task(run(fusion, [], "127.0.0.1", 19302))
    try:
        await asyncio.sleep(0.3)
        async with (
            connect("ws://127.0.0.1:19302/gestures") as gestures,
            connect("ws://127.0.0.1:19302") as skeletons,
        ):
            await asyncio.sleep(0.2)
            for i in range(25):
                await fusion.publish(skeleton(i, crouching() if i >= 5 else standing(), fps=10))
            event = json.loads(await asyncio.wait_for(gestures.recv(), 2))
            assert (event["gesture"], event["phase"]) == ("crouch", "start")
            assert "people" in json.loads(await asyncio.wait_for(skeletons.recv(), 2))
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)
