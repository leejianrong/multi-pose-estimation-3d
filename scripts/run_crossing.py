"""Crossing scenarios: three and five people walk back and forth through each other (MP3D-58).

Renders each scenario (`?people=N&layout=crossing`), replays it through the real camera nodes and
fusion with the tracker, scores it against every person's ground truth, and checks the targets in
config/fusion.json (`crowd_targets`): matched MPJPE, no ID switches, node capacity. Exits 1 if any
check of either scenario fails, and says which.

    uv run python scripts/run_crossing.py [--people 3 5] [--duration 15] [--seed 1]
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from posesim.scenario_checks import multi_checks  # noqa: E402
from posesim.scoring_multi import score_multi  # noqa: E402
from run_recorded import render, replay  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def run_one(n: int, args: argparse.Namespace, out_dir: Path, targets: dict) -> dict:
    run_dir = out_dir / f"people{n}"
    run_dir.mkdir()
    ns = argparse.Namespace(
        duration=args.duration,
        fps=10.0,
        quality=args.quality,
        condition=None,
        performance=None,
        tour=None,
        stops=None,
        people=n,
        seed=args.seed,
        layout="crossing",
        timeout=1800,
        det_interval=3,
    )
    render(ns, run_dir)
    gt_people = {int(k): v for k, v in json.loads((run_dir / "gt_people.json").read_text()).items()}
    result = asyncio.run(replay(ns, run_dir / "frames", run_dir))
    # the nodes' output, so fusion and the tracker can be re-run on it (scripts/refuse.py)
    for cam, poses in result["poses"].items():
        (run_dir / f"poses_{cam}.jsonl").write_text(
            "".join(p.model_dump_json() + "\n" for p in poses)
        )
    report = {
        "people": n,
        "multi": score_multi(result["skeletons"], gt_people),
        "stage_ms": result["stage_ms"],
    }
    cams = list(result["stage_ms"]["nodes"])
    report["checks"] = multi_checks(report, targets, cams)
    report["passed"] = all(report["checks"].values())
    (run_dir / "crossing_report.json").write_text(json.dumps(report, indent=2))
    return report


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--people", type=int, nargs="+", default=[3, 5])
    ap.add_argument(
        "--duration", type=float, default=15, help="sim seconds (paths are clear for 15)"
    )
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--quality", default="realistic")
    args = ap.parse_args()
    targets = json.loads((ROOT / "config" / "fusion.json").read_text())["crowd_targets"]
    out_dir = ROOT / "runs" / (time.strftime("%Y%m%d-%H%M%S") + "-crossing")
    out_dir.mkdir(parents=True)
    failures: list[str] = []
    for n in args.people:
        r = run_one(n, args, out_dir, targets)
        m = r["multi"]
        mp = "-" if m["mpjpe_median_mm"] is None else f"{m['mpjpe_median_mm']:.0f} mm"
        print(
            f"{n} people: median MPJPE {mp}, {m['id_switches']} ID switches, "
            f"{m['misses']} misses, {m['false_positives']} false positives"
        )
        for name, ok in r["checks"].items():
            print(f"  {'pass' if ok else 'FAIL'}  {name}")
            if not ok:
                failures.append(f"{n} people: {name}")
    print("\n" + ("all scenarios pass" if not failures else "below target: " + "; ".join(failures)))
    print(f"run dir: {out_dir}", file=sys.stderr)
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
