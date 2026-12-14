"""Node capacity and 2D accuracy at 1, 3 and 5 people, for several detector intervals (MP3D-54).

Renders each person count once (scripted walkers, `?people=N`), then replays the frames through
the real camera nodes and fusion once per detector interval. Prints and saves a table of node
capacity (frames per second a node could sustain), the share of visible people the node found, and
the pixel error of those it found. Fusion follows a single person until MP3D-55, so the accuracy is
the 2D one from posesim.capacity.

    uv run python scripts/capacity_table.py [--people 1 3 5] [--intervals 1 2 3 5] [--seconds 6]
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from posesim.calibration import load  # noqa: E402
from posesim.capacity import gt_pixels, match_people, summarise  # noqa: E402
from posesim.scenario_checks import node_capacity_fps  # noqa: E402
from run_recorded import render, replay  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--people", type=int, nargs="+", default=[1, 3, 5])
    ap.add_argument("--intervals", type=int, nargs="+", default=[1, 2, 3, 5])
    ap.add_argument("--seconds", type=float, default=6)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--quality", default="realistic")
    ap.add_argument("--fps", type=float, default=10)
    args = ap.parse_args()
    out_dir = ROOT / "runs" / (time.strftime("%Y%m%d-%H%M%S") + "-capacity")
    out_dir.mkdir(parents=True)
    rows = []
    for n in args.people:
        run_dir = out_dir / f"people{n}"
        run_dir.mkdir()
        ns = argparse.Namespace(
            duration=args.seconds,
            fps=args.fps,
            quality=args.quality,
            condition=None,
            performance=None,
            tour=None,
            stops=None,
            people=n,
            seed=args.seed,
            timeout=1800,
            det_interval=3,
        )
        render(ns, run_dir)
        gt_people = json.loads((run_dir / "gt_people.json").read_text()) if n > 1 else None
        gt_one = json.loads((run_dir / "gt.json").read_text())
        calibs = {p.stem: load(p) for p in (ROOT / "calibration").glob("cam*.json")}
        for interval in args.intervals:
            ns.det_interval = interval
            result = asyncio.run(replay(ns, run_dir / "frames", run_dir))
            stage = {"stage_ms": result["stage_ms"]}
            cap = node_capacity_fps(stage)
            frames: list[dict[int, float | None]] = []
            for cam, poses in result["poses"].items():
                for p in poses:
                    f = str(p.frame_id)
                    people = gt_people[f] if gt_people else [gt_one[f]]
                    frames.append(match_people(calibs[cam], gt_pixels(calibs[cam], people), p))
            acc = summarise(frames)
            row = {
                "people": n,
                "det_interval": interval,
                "capacity_fps_min": min(cap.values()) if cap else None,
                "capacity_fps": cap,
                **acc,
            }
            rows.append(row)
            print(json.dumps(row), file=sys.stderr)
    (out_dir / "capacity.json").write_text(json.dumps(rows, indent=2))
    print(
        "| people | det interval | node capacity (FPS, worst) | people found | median px | p95 px |"
    )
    print("| --- | --- | --- | --- | --- | --- |")
    for r in rows:
        cap = "-" if r["capacity_fps_min"] is None else f"{r['capacity_fps_min']:.1f}"
        rec = "-" if r["recall"] is None else f"{100 * r['recall']:.0f}%"
        med = "-" if r["median_px"] is None else f"{r['median_px']:.1f}"
        p95 = "-" if r["p95_px"] is None else f"{r['p95_px']:.1f}"
        print(f"| {r['people']} | {r['det_interval']} | {cap} | {rec} | {med} | {p95} |")
    print(f"\nrun dir: {out_dir}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
