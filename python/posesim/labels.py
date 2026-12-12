"""Ground-truth action labels beside a run: one JSON line per stretch of an activity (MP3D-46).

The sim labels every frame (app/src/labels.ts); a window is an unbroken run of frames with the same
activity, so the gesture scorer (MP3D-49) and the dashboard timeline (MP3D-52) can compare detected
gestures against what was really playing.
"""

from __future__ import annotations

import json
from collections.abc import Mapping
from pathlib import Path
from typing import Any


def windows(
    labels_by_frame: Mapping[Any, Mapping[str, Any]], fps: float, person: int = 0
) -> list[dict]:
    """Unbroken stretches of one activity, in frame order. `end_frame` is the last frame in it."""
    out: list[dict] = []
    for frame in sorted(int(k) for k in labels_by_frame):
        label = labels_by_frame.get(frame, labels_by_frame.get(str(frame)))
        assert label is not None
        activity = str(label["activity"])
        last = out[-1] if out else None
        if last and last["activity"] == activity and last["end_frame"] == frame - 1:
            last["end_frame"] = frame
        else:
            out.append(
                {
                    "person": person,
                    "activity": activity,
                    "action": label.get("action"),
                    "start_frame": frame,
                    "end_frame": frame,
                }
            )
    for w in out:
        w["t_start"] = round(w["start_frame"] / fps, 6)
        w["t_end"] = round((w["end_frame"] + 1) / fps, 6)
    return out


def write_jsonl(path: Path, rows: list[dict]) -> None:
    path.write_text("".join(json.dumps(r) + "\n" for r in rows))


def read_jsonl(path: Path) -> list[dict]:
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
