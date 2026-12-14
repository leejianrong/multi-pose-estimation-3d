"""Evaluate several people at once: who is whom, how far off, and did the ids hold (MP3D-57).

Each frame, estimated people are matched to ground-truth people with Hungarian assignment on the
mean per-joint error (joints 5 to 16, like the single-person MPJPE); a match needs an error under
`MAX_MATCH_M`. Unmatched ground truth is a miss and an unmatched estimate a false positive. An ID
switch is counted for a ground-truth person each time the track id they are matched to differs
from the last id they were matched to (a gap with the same id afterwards is not a switch).
"""

from __future__ import annotations

import statistics
from collections.abc import Iterable, Mapping, Sequence
from typing import Any

import numpy as np
from scipy.optimize import linear_sum_assignment

from .messages import Skeleton3D
from .scoring import mpjpe

MAX_MATCH_M = 0.5
BIG = 1e6


def _percentile(xs: list[float], q: float) -> float | None:
    s = sorted(xs)
    return s[min(len(s) - 1, int(q * len(s)))] if s else None


def score_multi(
    skeletons: Iterable[Skeleton3D],
    gt_people_by_frame: Mapping[int, Sequence[Sequence[Sequence[float] | None]]],
    max_match_m: float = MAX_MATCH_M,
) -> dict[str, Any]:
    errors: dict[int, list[float]] = {}
    switches: dict[int, int] = {}
    last_id: dict[int, int] = {}
    frames = misses = false_pos = 0
    for skel in sorted(skeletons, key=lambda s: s.frame_id):
        gts = gt_people_by_frame.get(skel.frame_id)
        if gts is None:
            continue
        frames += 1
        ests = [p for p in skel.people if any(p.joints)]
        cost = np.full((len(gts), len(ests)), BIG)
        for g, gt in enumerate(gts):
            for e, p in enumerate(ests):
                d = mpjpe(gt, p.joints)
                if d is not None and d <= max_match_m:
                    cost[g, e] = d
        matched: dict[int, int] = {}
        if cost.size:
            rows, cols = linear_sum_assignment(cost)
            matched = {int(g): int(e) for g, e in zip(rows, cols, strict=True) if cost[g, e] < BIG}
        for g in range(len(gts)):
            errors.setdefault(g, [])
            switches.setdefault(g, 0)
            if g not in matched:
                misses += 1
                continue
            p = ests[matched[g]]
            errors[g].append(float(cost[g, matched[g]]) * 1000)
            if g in last_id and last_id[g] != p.track_id:
                switches[g] += 1
            last_id[g] = p.track_id
        false_pos += len(ests) - len(matched)
    every = [e for v in errors.values() for e in v]
    return {
        "frames": frames,
        "people": len(errors),
        "mpjpe_median_mm": statistics.median(every) if every else None,
        "mpjpe_p95_mm": _percentile(every, 0.95),
        "id_switches": sum(switches.values()),
        "misses": misses,
        "false_positives": false_pos,
        "per_person": {
            g: {
                "frames_matched": len(errors[g]),
                "mpjpe_median_mm": statistics.median(errors[g]) if errors[g] else None,
                "mpjpe_p95_mm": _percentile(errors[g], 0.95),
                "id_switches": switches[g],
            }
            for g in sorted(errors)
        },
    }
