"""Recorded frames -> camera-node pose -> fusion reproduce identical Skeleton3D (V1, MP3D-8)."""

from pathlib import Path

import pytest

from posesim.calibration import load
from posesim.pose import RtmPoseEstimator
from posesim.replay import replay

pytestmark = pytest.mark.integration
ROOT = Path(__file__).resolve().parents[2]
FRAMES = ROOT / "tests" / "fixtures" / "frames"


def stable(skel) -> dict:
    """Everything except wall-clock fields."""
    return skel.model_dump(exclude={"t_fused", "timings_ms"})


def test_same_recorded_frames_give_identical_skeletons():
    calibs = {c: load(ROOT / "calibration" / f"{c}.json") for c in ("cam0", "cam1", "cam2")}
    first = replay(FRAMES, calibs, lambda _cam: RtmPoseEstimator())
    # a second run builds fresh estimators, so no detector state carries over
    second = replay(FRAMES, calibs, lambda _cam: RtmPoseEstimator())
    assert len(first) == 10
    assert all(s.people for s in first), "replay must actually yield a person on every frame"
    assert [stable(s) for s in first] == [stable(s) for s in second]
