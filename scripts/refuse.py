"""Fuse, track and score a saved run again with different settings, in seconds (MP3D-62).

A crossing run (`scripts/run_crossing.py`) saves each node's output as poses_<cam>.jsonl. This
reads them back, runs `fuse_frame` and the tracker with the settings in config/fusion.json plus any
`--set section.key=value` overrides, and prints the multi-person score, so a setting can be tried
without rendering or running the pose models again.

    uv run python scripts/refuse.py runs/<id>-crossing/people5 --set tracker.coast_s=1.5 \
        --set single_view.enabled=true
"""

from __future__ import annotations

import argparse
import copy
import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

from posesim.calibration import load
from posesim.fusion import fuse_frame, load_fusion_config
from posesim.messages import Pose2D
from posesim.scoring_multi import score_multi
from posesim.tracker import Tracker

ROOT = Path(__file__).resolve().parent.parent


def parse_value(v: str) -> Any:
    try:
        return json.loads(v)
    except ValueError:
        return v


def apply_overrides(cfg: dict[str, Any], sets: list[str]) -> dict[str, Any]:
    out = copy.deepcopy(cfg)
    for item in sets:
        path, _, value = item.partition("=")
        *parents, key = path.split(".")
        node = out
        for p in parents:
            node = node[p]
        if key not in node:
            raise SystemExit(f"unknown setting {path}")
        node[key] = parse_value(value)
    return out


def refuse(run_dir: Path, cfg: dict[str, Any]) -> dict[str, Any]:
    calibs = {p.stem: load(p) for p in sorted((ROOT / "calibration").glob("cam*.json"))}
    frames: dict[int, dict[str, Pose2D]] = defaultdict(dict)
    for cam in calibs:
        f = run_dir / f"poses_{cam}.jsonl"
        for line in f.read_text().splitlines():
            p = Pose2D.model_validate_json(line)
            frames[p.frame_id][cam] = p
    gt = {int(k): v for k, v in json.loads((run_dir / "gt_people.json").read_text()).items()}
    tracker = Tracker(cfg["tracker"])
    skeletons = [tracker.update(fuse_frame(calibs, frames[fid], cfg)) for fid in sorted(frames)]
    return score_multi(skeletons, gt)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir", type=Path)
    ap.add_argument("--set", action="append", default=[], metavar="SECTION.KEY=VALUE")
    args = ap.parse_args()
    cfg = apply_overrides(load_fusion_config(ROOT / "config" / "fusion.json"), args.set)
    r = refuse(args.run_dir, cfg)
    mp = "-" if r["mpjpe_median_mm"] is None else f"{r['mpjpe_median_mm']:.0f}"
    print(
        f"median {mp} mm, {r['id_switches']} ID switches, {r['misses']} misses, "
        f"{r['false_positives']} false positives"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
