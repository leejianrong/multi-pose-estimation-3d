"""Run the recorded scenario once per lighting condition and print a table (MP3D-29).

    uv run python scripts/lighting_sweep.py [--quality realistic] [--only dim backlit]

Each condition is rendered offline and replayed through the real nodes (scripts/run_recorded.py),
so the numbers are the pipeline's on that light. The sim has no sensor noise and no auto-exposure,
so dim conditions are kinder here than on a real camera; read the table as an order of difficulty.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run(condition: str, quality: str, duration: float) -> dict:
    out = subprocess.run(
        ["uv", "run", "python", "scripts/run_recorded.py", "--json", "--condition", condition]
        + ["--quality", quality, "--duration", str(duration)],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    lines = [ln for ln in out.stdout.splitlines() if ln.startswith("{")]
    if not lines:
        sys.stderr.write(out.stderr[-2000:])
        raise SystemExit(f"{condition}: no report")
    return json.loads(lines[-1])


def table(rows: list[dict]) -> str:
    head = (
        "| Condition | Median MPJPE | p95 MPJPE | Frames with a person "
        "| Slowest node capacity | Checks |"
    )
    out = [head, "|---|---|---|---|---|---|"]
    for r in rows:

        def mm(v: float | None) -> str:
            return "none" if v is None else f"{v:.1f} mm"

        slow = min(r["node_capacity_fps"].values())
        ok = (
            "pass"
            if r["passed"]
            else "FAIL: " + ", ".join(k for k, v in r["checks"].items() if not v)
        )
        out.append(
            f"| {r['condition']} | {mm(r['mpjpe_median_mm'])} | {mm(r['mpjpe_p95_mm'])} "
            f"| {r['person_frame_ratio']:.0%} | {slow:.0f} FPS | {ok} |"
        )
    return "\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--quality", default="realistic")
    ap.add_argument("--duration", type=float, default=20)
    ap.add_argument("--only", nargs="*", help="conditions to run (default: all)")
    args = ap.parse_args()
    names = args.only or list(
        json.loads((ROOT / "config" / "lighting_conditions.json").read_text())
    )
    rows = []
    for n in names:
        print(f"== {n}", file=sys.stderr)
        rows.append(run(n, args.quality, args.duration))
    print(table(rows))
    (ROOT / "runs" / "lighting_sweep.json").write_text(json.dumps(rows, indent=2))
    return 0 if all(r["passed"] for r in rows) else 1


if __name__ == "__main__":
    sys.exit(main())
