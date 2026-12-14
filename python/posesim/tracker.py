"""A constant-velocity tracker: stable `track_id`s through crossings and short drops (MP3D-56).

Fusion gives each frame's people without identity. The tracker predicts every known person
forward at their last velocity, assigns the new people to them by Hungarian matching on the mean
joint distance, and gives out ids that are never reused. A person who goes missing is coasted
along their velocity for `coast_s` (flagged `partial`, with no views) and then dropped; one who
comes back inside that time keeps their id.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from typing import Any

import numpy as np
from scipy.optimize import linear_sum_assignment

from .messages import Person3D, Skeleton3D

NAN3 = [np.nan] * 3


def _array(joints: list[list[float] | None]) -> np.ndarray:
    return np.array([j[:3] if j else NAN3 for j in joints], dtype=float)


def _centroid(a: np.ndarray) -> np.ndarray:
    return np.nanmean(a, axis=0)


@dataclass
class _Track:
    id: int
    joints: np.ndarray  # (17, 3), NaN where unknown
    t: float
    vel: np.ndarray = field(default_factory=lambda: np.zeros(3))
    hits: int = 1

    def predicted(self, t: float) -> np.ndarray:
        dt = max(0.0, t - self.t)
        return self.joints + self.vel * dt


class Tracker:
    def __init__(self, cfg: Mapping[str, Any]) -> None:
        self.cfg = cfg
        self.tracks: list[_Track] = []
        self._next_id = 0

    def reset(self) -> None:
        self.tracks.clear()
        self._next_id = 0

    def _match(self, dets: list[tuple[Person3D, np.ndarray]], t: float) -> dict[int, int]:
        """Detection index -> track index, by whole-body distance inside each track's gate."""
        cost = np.full((len(self.tracks), len(dets)), 1e6)
        for r, tr in enumerate(self.tracks):
            pred = tr.predicted(t)
            gate = self.cfg["gate_m"] + self.cfg["speed_gate_mps"] * max(0.0, t - tr.t)
            for c, (_, d) in enumerate(dets):
                ok = ~np.isnan(pred).any(axis=1) & ~np.isnan(d).any(axis=1)
                dist = (
                    float(np.linalg.norm(pred[ok] - d[ok], axis=1).mean())
                    if ok.sum() >= 3
                    else float(np.linalg.norm(_centroid(pred) - _centroid(d)))
                )
                if dist <= gate:
                    cost[r, c] = dist
        matched: dict[int, int] = {}  # detection index -> track index
        if cost.size:
            rows, cols = linear_sum_assignment(cost)
            matched = {int(c): int(r) for r, c in zip(rows, cols, strict=True) if cost[r, c] < 1e6}
        return matched

    def update(self, skel: Skeleton3D) -> Skeleton3D:
        """The same skeleton with stable ids on its people, plus coasting people not seen now."""
        t = skel.t_capture
        dets = [(p, _array(p.joints)) for p in skel.people if any(j for j in p.joints)]
        matched = self._match(dets, t)
        out: list[Person3D] = []
        seen: set[int] = set()
        for c, (p, d) in enumerate(dets):
            if c in matched:
                tr = self.tracks[matched[c]]
                seen.add(matched[c])
                dt = t - tr.t
                if dt > 0:
                    v = (_centroid(d) - _centroid(tr.joints)) / dt
                    v[2] = 0.0  # height changes (crouch, jump) are not walking
                    tr.vel = self.cfg["vel_alpha"] * v + (1 - self.cfg["vel_alpha"]) * tr.vel
                tr.joints, tr.t, tr.hits = d, t, tr.hits + 1
                out.append(p.model_copy(update={"track_id": tr.id}))
            else:
                tr = _Track(self._next_id, d, t)
                self._next_id += 1
                self.tracks.append(tr)
                seen.add(len(self.tracks) - 1)
                out.append(p.model_copy(update={"track_id": tr.id}))
        keep: list[_Track] = []
        for i, tr in enumerate(self.tracks):
            if i in seen:
                keep.append(tr)
            elif t - tr.t <= self.cfg["coast_s"] and tr.hits >= self.cfg["min_hits"]:
                keep.append(tr)
                moved = tr.predicted(t)
                out.append(
                    Person3D(
                        track_id=tr.id,
                        joints=[
                            None if np.isnan(row).any() else [*map(float, row), 0.0]
                            for row in moved
                        ],
                        partial=True,
                        views=[],
                    )
                )
        self.tracks = keep
        out.sort(key=lambda p: p.track_id)
        return skel.model_copy(update={"people": out})
