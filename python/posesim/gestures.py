"""Rule-based gesture detectors over fused 3D skeletons (MP3D-47, MP3D-48).

Everything is a rule over joint heights and angles in a window of about a second, with thresholds
in config/gestures.json. A detector sees one person at a time; `GestureDetector` keeps a short
history per tracked person and turns what the detectors say into `GestureEvent`s.
"""

from __future__ import annotations

import json
import math
from collections import deque
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any

import numpy as np

from .messages import GestureEvent, Skeleton3D

Joints = Sequence[Sequence[float] | None]
Features = dict[str, float | None]

# COCO-17
L_SH, R_SH, L_WR, R_WR, L_HIP, R_HIP, L_KNEE, R_KNEE, L_ANK, R_ANK = (
    5,
    6,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
)


def load_config(path: Path | str) -> dict[str, Any]:
    return json.loads(Path(path).read_text())


def _pt(joints: Joints, i: int, min_conf: float) -> np.ndarray | None:
    j = joints[i]
    if j is None or (len(j) > 3 and j[3] < min_conf):
        return None
    return np.array(j[:3], float)


def _mid(a: np.ndarray | None, b: np.ndarray | None) -> np.ndarray | None:
    if a is None or b is None:
        return None
    return (a + b) / 2


def _angle(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
    u, v = a - b, c - b
    return math.degrees(
        math.acos(float(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v)), -1, 1)))
    )


def posture_features(joints: Joints, min_conf: float) -> Features | None:
    """Shape numbers for one skeleton, or None if it cannot even be sized (no shoulders or hips).

    A number whose joints are missing is None, so a rule that needs it does not fire.
    """
    p = {i: _pt(joints, i, min_conf) for i in range(5, 17)}
    shoulders, hips = _mid(p[L_SH], p[R_SH]), _mid(p[L_HIP], p[R_HIP])
    if shoulders is None or hips is None:
        return None
    torso = float(np.linalg.norm(shoulders - hips))
    if torso < 1e-3:
        return None
    f: Features = {"hip_per_torso": float(hips[2]) / torso, "torso_m": torso}
    knees, pitches = [], []
    for hip_i, knee_i, ankle_i in ((L_HIP, L_KNEE, L_ANK), (R_HIP, R_KNEE, R_ANK)):
        hip, knee, ankle = p[hip_i], p[knee_i], p[ankle_i]
        if hip is None or knee is None:
            continue
        d = hip - knee
        pitches.append(math.degrees(math.asin(float(d[2]) / float(np.linalg.norm(d)))))
        if ankle is not None:
            knees.append(_angle(hip, knee, ankle))
    f["knee_deg"] = float(np.mean(knees)) if knees else None
    f["thigh_pitch_deg"] = float(np.mean(pitches)) if pitches else None
    ups = []
    for wrist_i, sh_i in ((L_WR, L_SH), (R_WR, R_SH)):
        wrist, sh = p[wrist_i], p[sh_i]
        if wrist is not None and sh is not None:
            ups.append((float(wrist[2]) - float(sh[2])) / torso)
    # the lower of the two wrists: both must be up
    f["wrists_above_shoulder"] = min(ups) if len(ups) == 2 else None
    return f


def _within(value: float | None, lo: float | None = None, hi: float | None = None) -> bool:
    return value is not None and (lo is None or value >= lo) and (hi is None or value <= hi)


def crouch(f: Features, c: Mapping[str, float]) -> bool:
    return (
        _within(f["hip_per_torso"], hi=c["hip_per_torso_max"])
        and _within(f["knee_deg"], hi=c["knee_deg_max"])
        and _within(f["thigh_pitch_deg"], hi=c["thigh_pitch_deg_max"])
    )


def sit(f: Features, c: Mapping[str, float]) -> bool:
    return (
        _within(f["hip_per_torso"], hi=c["hip_per_torso_max"])
        and _within(f["knee_deg"], c["knee_deg_min"], c["knee_deg_max"])
        and _within(f["thigh_pitch_deg"], hi=c["thigh_pitch_deg_max"])
    )


def arms_up(f: Features, c: Mapping[str, float]) -> bool:
    return _within(f["wrists_above_shoulder"], lo=c["wrists_above_shoulder_min"])


POSTURES: dict[str, Callable[[Features, Mapping[str, float]], bool]] = {
    "crouch": crouch,
    "sit": sit,
    "arms_up": arms_up,
}


class _Track:
    def __init__(self) -> None:
        self.history: deque[tuple[float, Features | None]] = deque()
        self.active: set[str] = set()
        self.last_seen = 0.0


class GestureDetector:
    """Feed it each fused skeleton in order; it returns the events that skeleton caused."""

    def __init__(self, config: Mapping[str, Any]) -> None:
        self.cfg = config
        self.tracks: dict[int, _Track] = {}

    def update(self, skel: Skeleton3D) -> list[GestureEvent]:
        w = self.cfg["window"]
        events: list[GestureEvent] = []
        for person in skel.people:
            track = self.tracks.setdefault(person.track_id, _Track())
            track.last_seen = skel.t_capture
            track.history.append((skel.t_capture, posture_features(person.joints, w["min_conf"])))
            while track.history and track.history[0][0] < skel.t_capture - w["seconds"]:
                track.history.popleft()
            events += self._postures(person.track_id, track, skel)
        for tid in [
            t for t, tr in self.tracks.items() if skel.t_capture - tr.last_seen > w["forget_s"]
        ]:
            del self.tracks[tid]
        return events

    def _postures(self, pid: int, track: _Track, skel: Skeleton3D) -> list[GestureEvent]:
        w = self.cfg["window"]
        span = track.history[-1][0] - track.history[0][0]
        if span < 0.6 * w["seconds"]:
            return []  # not enough history to call anything
        out = []
        for name, rule in POSTURES.items():
            rules = self.cfg["posture"][name]
            hits = sum(1 for _, f in track.history if f is not None and rule(f, rules))
            on = hits / len(track.history) >= w["fraction"]
            off = hits / len(track.history) < 1 - w["fraction"]
            if on and name not in track.active:
                track.active.add(name)
                out.append(self._event(pid, name, "start", skel))
            elif off and name in track.active:
                track.active.discard(name)
                out.append(self._event(pid, name, "end", skel))
        return out

    @staticmethod
    def _event(pid: int, gesture: str, phase: str, skel: Skeleton3D) -> GestureEvent:
        return GestureEvent(
            person=pid, gesture=gesture, phase=phase, frame_id=skel.frame_id, t=skel.t_capture
        )
