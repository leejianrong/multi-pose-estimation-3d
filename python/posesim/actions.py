"""How the sim's actions differ as COCO-17 skeletons: which joints tell them apart (MP3D-45).

Works on ground-truth skeletons (the pipeline reproduces them to about 30 mm, see
docs/puppet.md), expressed in a body frame so where the person stands and which way they face do
not matter.
"""

from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from itertools import combinations
from typing import Any

import numpy as np

JOINT_IDS = list(range(5, 17))
JOINT_NAMES = [
    "l_shoulder", "r_shoulder", "l_elbow", "r_elbow", "l_wrist", "r_wrist",
    "l_hip", "r_hip", "l_knee", "r_knee", "l_ankle", "r_ankle",
]  # fmt: skip


def _xyz(joint: Sequence[float] | None) -> list[float]:
    return list(joint[:3]) if joint is not None else [float("nan")] * 3


def body_frame(gt: Sequence[Sequence[float] | None]) -> np.ndarray:
    """Joints 5-16 (12 x 3) relative to the pelvis, turned so the hips lie along the Y axis."""
    pts = np.array([_xyz(gt[i]) for i in JOINT_IDS], float)
    pelvis = (pts[JOINT_NAMES.index("l_hip")] + pts[JOINT_NAMES.index("r_hip")]) / 2
    pts = pts - pelvis
    hip = pts[JOINT_NAMES.index("l_hip")] - pts[JOINT_NAMES.index("r_hip")]
    a = math.atan2(hip[1], hip[0]) - math.pi / 2  # rotate the left-to-right hip axis onto +Y
    c, s = math.cos(-a), math.sin(-a)
    x, y = pts[:, 0] * c - pts[:, 1] * s, pts[:, 0] * s + pts[:, 1] * c
    return np.column_stack([x, y, pts[:, 2]])


def _pelvis_z(gt: Sequence[Sequence[float] | None]) -> float:
    return (gt[11][2] + gt[12][2]) / 2  # type: ignore[index]


def summarise(
    gt_by_frame: Mapping[Any, Sequence[Sequence[float] | None]],
    labels_by_frame: Mapping[Any, Mapping[str, Any]],
    fps: float,
) -> dict[str, dict[str, Any]]:
    """Per activity: mean body-frame pose (12 x 3, metres) and mean joint speed (12, m/s)."""
    by: dict[str, list[tuple[int, np.ndarray]]] = {}
    items_gt: dict[str, list[Sequence[Sequence[float] | None]]] = {}
    for k in sorted(gt_by_frame, key=int):
        label = labels_by_frame.get(k)
        if label is not None:
            name = str(label["activity"])
            by.setdefault(name, []).append((int(k), body_frame(gt_by_frame[k])))
            items_gt.setdefault(name, []).append(gt_by_frame[k])
    out: dict[str, dict[str, Any]] = {}
    for activity, items in by.items():
        poses = np.array([p for _, p in items])
        speeds = [
            np.linalg.norm(b - a, axis=1) * fps
            for (fa, a), (fb, b) in zip(items, items[1:], strict=False)
            if fb == fa + 1
        ]
        pelvis_z = [_pelvis_z(joints) for joints in items_gt[activity]]
        out[activity] = {
            "frames": len(items),
            "pelvis_z": (float(np.mean(pelvis_z)), float(np.max(pelvis_z))),
            "pose": np.nanmean(poses, axis=0),
            "speed": np.mean(speeds, axis=0) if speeds else np.zeros(12),
        }
    return out


def distinguish(summary: Mapping[str, Mapping[str, Any]], limits: Mapping[str, float]) -> dict:
    """Pairwise pose and motion distances, and the joints that set each action apart from idle.

    Two activities are distinguishable if some joint's mean position differs by `pose_cm_min`, or
    some joint's mean speed by `motion_cm_s_min` (the largest over the twelve joints: waving moves
    one wrist, which a mean over all joints would hide).
    """
    pairs = {}
    for a, b in combinations(sorted(summary), 2):
        pose_cm = (
            float(np.nanmax(np.linalg.norm(summary[a]["pose"] - summary[b]["pose"], axis=1))) * 100
        )
        motion = float(np.max(np.abs(summary[a]["speed"] - summary[b]["speed"]))) * 100
        pairs[f"{a}|{b}"] = {
            "pose_cm": pose_cm,
            "motion_cm_s": motion,
            "distinguishable": pose_cm >= limits["pose_cm_min"]
            or motion >= limits["motion_cm_s_min"],
        }
    top: dict[str, list[tuple[str, float]]] = {}
    base = summary.get("idle")
    if base is not None:
        for name, s in summary.items():
            if name == "idle":
                continue
            d = np.linalg.norm(s["pose"] - base["pose"], axis=1) * 100
            order = np.argsort(-np.nan_to_num(d))[:3]
            top[name] = [(JOINT_NAMES[i], float(d[i])) for i in order]
    heights = {n: s["pelvis_z"] for n, s in summary.items() if "pelvis_z" in s}
    return {"pairs": pairs, "top_joints": top, "pelvis_z": heights}


def markdown_table(result: Mapping[str, Any]) -> str:
    lines = [
        "| action | joints that differ most from idle (cm) | pelvis height, mean / max (m) |",
        "| --- | --- | --- |",
    ]
    for name, joints in result["top_joints"].items():
        z = result["pelvis_z"].get(name)
        height = f"{z[0]:.2f} / {z[1]:.2f}" if z else ""
        lines.append(
            f"| {name} | " + ", ".join(f"{j} {d:.0f}" for j, d in joints) + f" | {height} |"
        )
    weak = [k.replace("|", " / ") for k, v in result["pairs"].items() if not v["distinguishable"]]
    lines += ["", "Pairs that cannot be told apart: " + (", ".join(weak) if weak else "none") + "."]
    return "\n".join(lines)
