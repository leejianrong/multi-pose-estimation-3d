"""Which joints tell the sim's actions apart? (MP3D-45)

Renders performances/actions.json (every action in turn, with idle between) headless, takes the
ground-truth skeletons and the per-frame labels, and prints, per action, the joints that differ
most from standing still, and which pairs of actions cannot be told apart. Limits are in
config/gestures.json. Exit code 1 if any action cannot be told apart from another.

    uv run python scripts/action_table.py [--markdown docs/actions-table.md]
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from posesim.actions import distinguish, markdown_table, summarise  # noqa: E402
from run_recorded import render  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--performance", default="performances/actions.json")
    ap.add_argument("--quality", default="draft", help="ground truth does not depend on it")
    ap.add_argument("--timeout", type=float, default=600)
    ap.add_argument("--markdown", type=Path, help="also write the table here")
    ap.add_argument("--from-run", type=Path, help="reuse a run dir with gt.json and labels.json")
    args = ap.parse_args()

    if args.from_run:
        run_dir = args.from_run
    else:
        run_dir = ROOT / "runs" / (time.strftime("%Y%m%d-%H%M%S") + "-actions")
        run_dir.mkdir(parents=True)
        render(
            argparse.Namespace(
                duration=0,
                fps=10,
                quality=args.quality,
                condition=None,
                performance=args.performance,
                tour=None,
                stops=None,
                timeout=args.timeout,
            ),
            run_dir,
        )
    gt = json.loads((run_dir / "gt.json").read_text())
    labels = json.loads((run_dir / "labels.json").read_text())
    limits = json.loads((ROOT / "config" / "gestures.json").read_text())["distinguishable"]
    result = distinguish(summarise(gt, labels, fps=10), limits)
    (run_dir / "action_table.json").write_text(json.dumps(result, indent=2))
    table = markdown_table(result)
    print(table)
    if args.markdown:
        args.markdown.write_text(table + "\n")
    print(f"\nrun dir: {run_dir}", file=sys.stderr)
    return 0 if all(p["distinguishable"] for p in result["pairs"].values()) else 1


if __name__ == "__main__":
    sys.exit(main())
