"""Score detected gestures against the sim's action labels: precision and recall (MP3D-49).

Matching is by event, not by frame. A detection is a hit if it falls inside a label window of the
same gesture (from `early_s` before it starts to `late_s` after it ends, which allows for the
detector's latency); each window can be hit once, and any further detection is a false positive.
A posture is matched on its `start` event, a movement on its `trigger`. A window with no hit is a
false negative.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping, Sequence
from typing import Any

from .messages import GestureEvent

HELD = {"crouch", "sit", "arms_up"}


def score_events(
    events: Iterable[GestureEvent],
    windows: Sequence[Mapping[str, Any]],
    gestures: Sequence[str],
    limits: Mapping[str, float],
) -> dict[str, dict[str, Any]]:
    out: dict[str, dict[str, Any]] = {}
    for g in gestures:
        phase = "start" if g in HELD else "trigger"
        det = sorted((e for e in events if e.gesture == g and e.phase == phase), key=lambda e: e.t)
        truth = [w for w in windows if w["activity"] == g]
        hit = [False] * len(truth)
        tp = fp = 0
        lags: list[float] = []
        for e in det:
            for i, w in enumerate(truth):
                inside = w["t_start"] - limits["early_s"] <= e.t <= w["t_end"] + limits["late_s"]
                if inside and not hit[i]:
                    hit[i] = True
                    tp += 1
                    lags.append(round(e.t - w["t_start"], 6))
                    break
            else:
                fp += 1
        fn = hit.count(False)
        out[g] = {
            "tp": tp,
            "fp": fp,
            "fn": fn,
            "precision": tp / (tp + fp) if tp + fp else None,
            "recall": tp / (tp + fn) if tp + fn else None,
            "late_s": lags,
        }
    return out


def check_targets(
    scores: Mapping[str, Mapping[str, Any]], targets: Mapping[str, float]
) -> tuple[dict[str, bool], list[str]]:
    """Per gesture, whether precision and recall both reach their targets, and why not if not.

    A gesture with nothing to judge (never performed and never detected) is left out.
    """
    checks: dict[str, bool] = {}
    failures: list[str] = []
    for g, s in scores.items():
        parts = [(m, s[m]) for m in ("precision", "recall") if s[m] is not None]
        if not parts:
            continue
        bad = [f"{g}: {m} {v:.2f} < {targets[m]:.2f}" for m, v in parts if v < targets[m]]
        checks[g] = not bad
        failures += bad
    return checks, failures
