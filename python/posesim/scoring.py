"""Score fused skeletons against ground truth (the Python twin of app/src/metrics.ts)."""

from __future__ import annotations

import statistics
from collections.abc import Iterable, Mapping, Sequence

import numpy as np

from .messages import Skeleton3D

EVAL_JOINTS = range(5, 17)  # shoulders to ankles: what the avatar rig can supply ground truth for


def mpjpe(
    gt: Sequence[Sequence[float] | None], est: Sequence[Sequence[float] | None]
) -> float | None:
    """Mean per-joint position error in metres over joints 5-16, or None with under 6 joints."""
    d: list[float] = []
    for i in EVAL_JOINTS:
        g, e = gt[i], est[i]
        if g is not None and e is not None:
            d.append(float(np.linalg.norm(np.array(g[:3]) - np.array(e[:3]))))
    return sum(d) / len(d) if len(d) >= 6 else None


def score(
    skeletons: Iterable[Skeleton3D], gt_by_frame: Mapping[int, Sequence[Sequence[float] | None]]
) -> dict[str, float | int | None]:
    """Median and p95 MPJPE (mm) of the first person per frame, and how many frames had a person."""
    errors: list[float] = []
    frames = with_person = 0
    for skel in skeletons:
        gt = gt_by_frame.get(skel.frame_id)
        if gt is None:
            continue
        frames += 1
        if not skel.people:
            continue
        with_person += 1
        e = mpjpe(gt, skel.people[0].joints)
        if e is not None:
            errors.append(e * 1000)
    errors.sort()
    return {
        "frames": frames,
        "frames_with_person": with_person,
        "person_frame_ratio": with_person / frames if frames else 0.0,
        "mpjpe_median_mm": statistics.median(errors) if errors else None,
        "mpjpe_p95_mm": errors[min(len(errors) - 1, int(0.95 * len(errors)))] if errors else None,
    }


def score_by_label(
    skeletons: Iterable[Skeleton3D],
    gt_by_frame: Mapping[int, Sequence[Sequence[float] | None]],
    labels_by_frame: Mapping[int, Mapping[str, object]],
) -> dict[str, dict[str, float | int | None]]:
    """`score` per activity (walk, idle, wave, ...): where does the pipeline do worse?"""
    groups: dict[str, list[Skeleton3D]] = {}
    for skel in skeletons:
        label = labels_by_frame.get(skel.frame_id)
        if label is not None:
            groups.setdefault(str(label["activity"]), []).append(skel)
    return {name: score(group, gt_by_frame) for name, group in sorted(groups.items())}
