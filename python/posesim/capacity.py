"""2D accuracy of the camera nodes with several people (MP3D-54).

Fusion follows one person until MP3D-55, so a 3D error per person is not defined yet. The nodes
already detect everyone, though, so this scores them where they work: each person's ground truth
is projected into a camera and matched to that camera's detections (Hungarian, on the mean pixel
distance over the limb and torso joints); the matched error in pixels and the share of visible
people found are what change with the number of people and with how often the detector runs.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from typing import Any

import numpy as np
from scipy.optimize import linear_sum_assignment

from .calibration import Calibration
from .messages import Pose2D

JOINTS = slice(5, 17)  # the MPJPE joints: shoulders to ankles
MIN_VISIBLE = 8  # of those 12: a person with fewer in the image is not asked to be detected
MAX_MATCH_PX = 80.0  # a detection further than this on average is somebody else, or nothing
MIN_CONF = 0.3
MARGIN_PX = 5


@dataclass
class GtPerson:
    px: np.ndarray  # (17, 2) undistorted pixels
    visible: np.ndarray  # (17,) the joint is in front of the camera and inside the image


def gt_pixels(calib: Calibration, people: Sequence[Any]) -> list[GtPerson]:
    out = []
    for sk in people:
        pts = np.array([j if j is not None else [np.nan] * 3 for j in sk], dtype=float)
        ok = ~np.isnan(pts).any(axis=1)
        px = np.full((len(pts), 2), np.nan)
        cam = (calib.R_np @ pts[ok].T).T + calib.t_np
        in_front = cam[:, 2] > 0.1
        proj = calib.project(pts[ok])
        px[ok] = proj
        vis = np.zeros(len(pts), dtype=bool)
        inside = (
            (proj[:, 0] >= MARGIN_PX)
            & (proj[:, 0] < calib.width - MARGIN_PX)
            & (proj[:, 1] >= MARGIN_PX)
            & (proj[:, 1] < calib.height - MARGIN_PX)
            & in_front
        )
        vis[np.flatnonzero(ok)] = inside
        out.append(GtPerson(px=px, visible=vis))
    return out


def match_people(
    calib: Calibration, gts: Sequence[GtPerson], pose: Pose2D
) -> dict[int, float | None]:
    """Per ground-truth person that this camera can see: the matched pixel error, or None if missed.

    A person with fewer than MIN_VISIBLE joints in the image is left out of the result.
    """
    wanted = [i for i, g in enumerate(gts) if g.visible[JOINTS].sum() >= MIN_VISIBLE]
    if not wanted:
        return {}
    dets = []
    for p in pose.people:
        kp = np.array(p.keypoints)
        dets.append((calib.undistort(kp[:, :2]), kp[:, 2]))
    cost = np.full((len(wanted), len(dets)), 1e6)
    for r, gi in enumerate(wanted):
        g = gts[gi]
        for c, (xy, conf) in enumerate(dets):
            use = g.visible & (conf >= MIN_CONF)
            use[:5] = False
            use[17:] = False
            if use.sum() >= MIN_VISIBLE // 2:
                cost[r, c] = float(np.linalg.norm(xy[use] - g.px[use], axis=1).mean())
    out: dict[int, float | None] = dict.fromkeys(wanted)
    if dets:
        rows, cols = linear_sum_assignment(cost)
        for r, c in zip(rows, cols, strict=True):
            if cost[r, c] <= MAX_MATCH_PX:
                out[wanted[r]] = float(cost[r, c])
    return out


def summarise(frames: Sequence[dict[int, float | None]]) -> dict[str, Any]:
    """Recall of the visible people and the pixel-error percentiles over all frames and people."""
    errs = [e for f in frames for e in f.values() if e is not None]
    seen = sum(len(f) for f in frames)
    return {
        "people_seen": seen,
        "recall": len(errs) / seen if seen else None,
        "median_px": float(np.median(errs)) if errs else None,
        "p95_px": float(np.percentile(errs, 95)) if errs else None,
    }
