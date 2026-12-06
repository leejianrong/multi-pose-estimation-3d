"""Replay recorded frames (<cam>_<frame_id:05d>.jpg) through per-camera pose estimators and fusion.

Same code path as the live services, minus the sockets and wall-clock windows, so the output is a
pure function of the images and the estimators' state.
"""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path
from typing import Protocol

import cv2
import numpy as np

from .calibration import Calibration
from .fusion import fuse_frame
from .messages import Person2D, Pose2D, Skeleton3D


class Estimator(Protocol):
    def __call__(self, image: np.ndarray) -> tuple[list[Person2D], dict[str, float]]: ...


def replay(
    frames_dir: Path,
    calibs: dict[str, Calibration],
    make_estimator: Callable[[str], Estimator],
    fps: float = 10.0,
) -> list[Skeleton3D]:
    """One fresh estimator per camera, frames in frame_id order; one Skeleton3D per frame id."""
    estimators = {cam: make_estimator(cam) for cam in calibs}
    by_id: dict[int, dict[str, Path]] = {}
    for f in frames_dir.glob("*.jpg"):
        cam, _, fid = f.stem.rpartition("_")
        if cam in calibs:
            by_id.setdefault(int(fid), {})[cam] = f
    out: list[Skeleton3D] = []
    for fid in sorted(by_id):
        poses: dict[str, Pose2D] = {}
        for cam, path in sorted(by_id[fid].items()):
            image = cv2.imread(str(path))
            if image is None:
                continue
            people, timings = estimators[cam](image)
            poses[cam] = Pose2D(
                camera_id=cam, frame_id=fid, t_capture=fid / fps, people=people, timings_ms=timings
            )
        if poses:
            out.append(fuse_frame(calibs, poses))
    return out
