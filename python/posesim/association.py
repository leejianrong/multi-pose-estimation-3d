"""Match people across camera views, so each can be triangulated on its own (MP3D-55, ADR-0007).

A person in camera A and the same person in camera B satisfy the epipolar constraint joint by
joint: a joint seen at x in A lies on the line F x in B. The cost of pairing two detections is the
mean distance (pixels, undistorted, both directions) of their confident joints from those lines.
Detections are then grouped one camera at a time: a reference camera's people each start a group,
every other camera's people are assigned to groups by Hungarian matching on the group's mean cost,
and a person nobody matched starts a group of their own. Cameras are taken in a fixed order, so the
result does not depend on the order cameras or detections arrive in.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import numpy as np
from scipy.optimize import linear_sum_assignment

from .calibration import Calibration
from .messages import Person2D, Pose2D

INF = 1e9


def _cross(t: np.ndarray) -> np.ndarray:
    return np.array([[0, -t[2], t[1]], [t[2], 0, -t[0]], [-t[1], t[0], 0]])


def fundamental(a: Calibration, b: Calibration) -> np.ndarray:
    """F with x_b^T F x_a = 0 for undistorted pixels of the same point in cameras a and b."""
    R = b.R_np @ a.R_np.T
    t = b.t_np - R @ a.t_np
    return np.linalg.inv(b.K_np).T @ _cross(t) @ R @ np.linalg.inv(a.K_np)


def _line_distance(F: np.ndarray, xa: np.ndarray, xb: np.ndarray) -> np.ndarray:
    """Distance of each xb from the epipolar line of the matching xa (rows are points)."""
    ha = np.hstack([xa, np.ones((len(xa), 1))])
    hb = np.hstack([xb, np.ones((len(xb), 1))])
    lines = ha @ F.T  # line in b for each a
    return np.abs(np.sum(lines * hb, axis=1)) / np.maximum(np.hypot(lines[:, 0], lines[:, 1]), 1e-9)


def epipolar_cost(
    ca: Calibration,
    pa: Person2D,
    cb: Calibration,
    pb: Person2D,
    min_conf: float,
    min_joints: int,
) -> float | None:
    """Mean symmetric epipolar distance (px) over the joints both views are sure of, else None."""
    ka, kb = np.array(pa.keypoints), np.array(pb.keypoints)
    both = (ka[:, 2] >= min_conf) & (kb[:, 2] >= min_conf)
    if both.sum() < min_joints:
        return None
    xa = ca.undistort(ka[both, :2])
    xb = cb.undistort(kb[both, :2])
    F = fundamental(ca, cb)
    d = _line_distance(F, xa, xb) + _line_distance(F.T, xb, xa)
    return float(d.mean() / 2)


def _usable(p: Person2D, cfg: Mapping[str, Any]) -> bool:
    kp = np.array(p.keypoints)
    return (
        p.score >= cfg["min_score"]
        and (kp[:, 2] >= cfg["min_joint_conf"]).sum() >= cfg["min_joints"]
    )


def associate(
    calibs: Mapping[str, Calibration], poses: Mapping[str, Pose2D], cfg: Mapping[str, Any]
) -> list[dict[str, int]]:
    """Groups of detections that are the same person: camera id -> index into that pose's people.

    A group may have one member (a person only one camera saw); the caller decides what to do
    with those. Groups come out in a fixed order (by their lowest camera and detection index).
    """
    usable = {
        cam: [i for i, p in enumerate(pose.people) if _usable(p, cfg)]
        for cam, pose in sorted(poses.items())
        if cam in calibs
    }
    # Most detections first (ties by name): a camera that sees everyone makes the best reference.
    order = sorted(usable, key=lambda c: (-len(usable[c]), c))
    groups: list[dict[str, int]] = []
    for cam in order:
        dets = usable[cam]
        if not groups:
            groups = [{cam: i} for i in dets]
            continue
        cost = np.full((len(dets), len(groups)), INF)
        for r, di in enumerate(dets):
            for c, g in enumerate(groups):
                costs = [
                    epipolar_cost(
                        calibs[cam],
                        poses[cam].people[di],
                        calibs[other],
                        poses[other].people[oi],
                        cfg["min_joint_conf"],
                        cfg["min_joints"],
                    )
                    for other, oi in g.items()
                ]
                known = [x for x in costs if x is not None]
                if known:
                    cost[r, c] = float(np.mean(known))
        taken: set[int] = set()
        if cost.size:
            rows, cols = linear_sum_assignment(cost)
            for r, c in zip(rows, cols, strict=True):
                if cost[r, c] <= cfg["epipolar_gate_px"]:
                    groups[c][cam] = dets[r]
                    taken.add(r)
        groups += [{cam: di} for r, di in enumerate(dets) if r not in taken]
    return sorted(groups, key=lambda g: sorted(g.items())[0])


def lift_single_view(
    calib: Calibration, person: Person2D, cfg: Mapping[str, Any], min_conf: float
) -> list[list[float] | None] | None:
    """A rough 3D skeleton from one camera: stand the person on the floor where their ankles' rays
    meet it, and put every joint on the vertical plane through that spot facing the camera.

    Depth is a guess (the plane position), so confidence is scaled down by the caller's config.
    None if no ankle is visible.
    """
    kp = np.array(person.keypoints)
    xy = calib.undistort(kp[:, :2])
    centre = calib.center
    rays = np.hstack([xy, np.ones((len(xy), 1))]) @ np.linalg.inv(calib.K_np).T  # camera frame
    rays = rays @ calib.R_np  # world frame: R^T applied to row vectors
    floor = []
    for j in (15, 16):
        if kp[j, 2] >= min_conf and rays[j, 2] < -1e-6:
            s = (cfg["floor_z_m"] - centre[2]) / rays[j, 2]
            if s > 0:
                floor.append(centre + s * rays[j])
    if not floor:
        return None
    foot = np.mean(floor, axis=0)
    d = foot - centre
    d[2] = 0.0
    d /= np.linalg.norm(d)
    out: list[list[float] | None] = []
    for j in range(17):
        denom = float(rays[j] @ d)
        if kp[j, 2] < min_conf or denom < 1e-6:
            out.append(None)
            continue
        s = float((foot - centre) @ d) / denom
        out.append([*map(float, centre + s * rays[j]), float(kp[j, 2] * cfg["conf_scale"])])
    return out
