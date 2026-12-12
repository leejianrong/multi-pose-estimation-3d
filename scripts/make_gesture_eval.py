"""Build performances/gesture_eval.json: every action several times, at different spots and facings.

Between actions the figure walks a short way to a spot seen by all cameras, turns to a new heading
and stands for a second, so the detectors also meet walking, standing and a dance (which is not a
gesture to detect). Seeded, so the file is reproducible.

    uv run python scripts/make_gesture_eval.py [--seed 1] [--repeats 3]
"""

from __future__ import annotations

import argparse
import json
import math
import random
from pathlib import Path

from posesim.coverage import coverage
from posesim.layout import load

ROOT = Path(__file__).resolve().parent.parent
FPS = 10
SPEED = 1.1  # m/s, a little under the figure's 1.2 so it has arrived when the action starts
ACTION_SECONDS = {
    "crouch": 3.0,
    "sit": 4.0,
    "arms_up": 3.0,
    "wave": 3.0,
    "dance": 5.0,
    "punch": 0.9,
    "jump": 3.2,
}


def spots() -> list[tuple[float, float]]:
    """Floor cells every camera sees, clear of the sculptures."""
    layout = load(ROOT / "designs" / "default.json")
    cov = coverage(layout, step_m=0.25)
    n = len(layout.cameras)
    objects = [o.position for o in layout.objects]
    return [
        (float(x), float(y))
        for iy, y in enumerate(cov.ys)
        for ix, x in enumerate(cov.xs)
        if cov.counts[iy][ix] >= n and all(math.hypot(x - ox, y - oy) > 1.3 for ox, oy in objects)
    ]


def build(seed: int, repeats: int) -> dict:
    rng = random.Random(seed)
    cells = spots()
    order = list(ACTION_SECONDS) * repeats
    rng.shuffle(order)
    x, y = 0.0, 0.9
    events: list[dict] = [{"frame": 0, "azimuth": 1.5708}]
    frame = 10
    for name in order:
        near = [c for c in cells if 0.6 < math.hypot(c[0] - x, c[1] - y) < 1.8] or cells
        nx, ny = rng.choice(near)
        events.append({"frame": frame, "cmd": {"type": "walkTo", "x": nx, "y": ny}})
        frame += math.ceil(math.hypot(nx - x, ny - y) / SPEED * FPS) + 3
        theta = rng.uniform(-math.pi, math.pi)
        events.append(
            {
                "frame": frame,
                "cmd": {
                    "type": "face",
                    "x": nx + 2 * math.cos(theta),
                    "y": ny + 2 * math.sin(theta),
                },
            }
        )
        frame += 6
        events.append({"frame": frame, "cmd": {"type": "action", "name": name}})
        frame += round(ACTION_SECONDS[name] * FPS) + 10
        x, y = nx, ny
    return {
        "version": 1,
        "fps": FPS,
        "room": [8, 6],
        "start": [0.0, 0.9, 1.5708],
        "frames": frame,
        "events": events,
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--repeats", type=int, default=3)
    ap.add_argument("--out", type=Path, default=ROOT / "performances" / "gesture_eval.json")
    args = ap.parse_args()
    perf = build(args.seed, args.repeats)
    args.out.write_text(json.dumps(perf, indent=1) + "\n")
    print(f"{args.out}: {perf['frames']} frames, {perf['frames'] / FPS:.0f} s")


if __name__ == "__main__":
    main()
