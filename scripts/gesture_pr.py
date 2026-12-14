"""Precision and recall of the gesture detectors on the real pipeline (MP3D-49).

Renders a performance headless (every action several times, performances/gesture_eval.json),
sends the frames through the camera nodes and fusion, runs the detectors on the fused skeletons
and scores the detections against the sim's labels. Prints P and R per gesture, saves them, and
exits 1 if any gesture is under the targets in config/gestures.json, naming which and why.

    uv run python scripts/gesture_pr.py                      # render + replay + score (minutes)
    uv run python scripts/gesture_pr.py --from-run runs/<id> # rescore a finished run (seconds)
    uv run python scripts/gesture_pr.py --offline runs/<id>  # nodes on a run's frames, in order

--offline gives every frame to every node, one after the other, so it does not depend on how busy
the machine is (the live replay drops frames when the nodes cannot keep up). It is slower and is
not the real-time pipeline, so it measures perception and fusion, not capacity.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from posesim.gesture_scoring import check_targets, score_events  # noqa: E402
from posesim.gestures import GestureDetector, load_config  # noqa: E402
from posesim.labels import windows  # noqa: E402
from posesim.messages import Skeleton3D  # noqa: E402
from run_recorded import render, replay  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
GESTURES = ["crouch", "sit", "arms_up", "wave", "punch", "jump"]


def offline_skeletons(run_dir: Path, det_interval: int) -> list[Skeleton3D]:
    """Every frame of a rendered run through in-process estimators, fusion and the tracker."""
    import cv2

    from posesim.fusion import fuse_frame, load_calibrations, load_fusion_config
    from posesim.messages import Pose2D
    from posesim.pose import RtmPoseEstimator
    from posesim.tracker import Tracker

    calibs = load_calibrations(ROOT / "calibration")
    cfg = load_fusion_config(ROOT / "config" / "fusion.json")
    estimators = {c: RtmPoseEstimator(det_interval=det_interval, threads=3) for c in calibs}
    tracker = Tracker(cfg["tracker"])
    frames = run_dir / "frames"
    skeletons = []
    for f in range(len(list(frames.glob("cam0_*.jpg")))):
        poses = {}
        for cam, est in estimators.items():
            image = cv2.imread(str(frames / f"{cam}_{f:05d}.jpg"))
            if image is None:
                raise SystemExit(f"missing frame {cam}_{f:05d}.jpg in {frames}")
            people, _ = est(image)
            poses[cam] = Pose2D(
                camera_id=cam, frame_id=f, t_capture=f / 10, people=people, timings_ms={}
            )
        skeletons.append(tracker.update(fuse_frame(calibs, poses, cfg)))
    return skeletons


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--performance", default="performances/gesture_eval.json")
    ap.add_argument("--quality", default="realistic")
    ap.add_argument("--det-interval", type=int, default=3)
    ap.add_argument("--timeout", type=float, default=1800, help="render timeout, seconds")
    ap.add_argument("--from-run", type=Path, help="rescore this run's saved skeletons")
    ap.add_argument("--offline", type=Path, help="run the nodes on this run's frames in order")
    ap.add_argument("--config", type=Path, default=ROOT / "config" / "gestures.json")
    args = ap.parse_args()
    fps = 10

    if args.offline:
        run_dir = args.offline
        skeletons = offline_skeletons(run_dir, args.det_interval)
        (run_dir / "skeletons_offline.jsonl").write_text(
            "".join(s.model_dump_json() + "\n" for s in skeletons)
        )
    elif args.from_run:
        run_dir = args.from_run
        skeletons = [
            Skeleton3D.model_validate_json(line)
            for line in (run_dir / "skeletons.jsonl").read_text().splitlines()
        ]
    else:
        run_dir = ROOT / "runs" / (time.strftime("%Y%m%d-%H%M%S") + "-gestures")
        run_dir.mkdir(parents=True)
        ns = argparse.Namespace(
            duration=0,
            fps=fps,
            quality=args.quality,
            condition=None,
            performance=args.performance,
            tour=None,
            stops=None,
            timeout=args.timeout,
            det_interval=args.det_interval,
        )
        render(ns, run_dir)
        result = asyncio.run(replay(ns, run_dir / "frames", run_dir))
        skeletons = sorted(result["skeletons"], key=lambda s: s.frame_id)
        (run_dir / "skeletons.jsonl").write_text(
            "".join(s.model_dump_json() + "\n" for s in skeletons)
        )

    cfg = load_config(args.config)
    labels = json.loads((run_dir / "labels.json").read_text())
    det = GestureDetector(cfg)
    events = [e for s in skeletons for e in det.update(s)]
    (run_dir / "gestures.jsonl").write_text("".join(e.model_dump_json() + "\n" for e in events))

    scores = score_events(events, windows(labels, fps), GESTURES, cfg["match"])
    checks, failures = check_targets(scores, cfg["targets"])
    report = {"scores": scores, "checks": checks, "failures": failures, "targets": cfg["targets"]}
    (run_dir / "gesture_pr.json").write_text(json.dumps(report, indent=2))

    head = f"{'gesture':9s} {'TP':>3s} {'FP':>3s} {'FN':>3s} {'precision':>10s} {'recall':>7s}"
    print(head + f" {'latency':>8s}")
    for g, s in scores.items():
        p = "-" if s["precision"] is None else f"{s['precision']:.2f}"
        r = "-" if s["recall"] is None else f"{s['recall']:.2f}"
        lag = f"{sum(s['late_s']) / len(s['late_s']):.2f} s" if s["late_s"] else "-"
        print(f"{g:9s} {s['tp']:3d} {s['fp']:3d} {s['fn']:3d} {p:>10s} {r:>7s} {lag:>8s}")
    print(
        "\n"
        + (
            "all gestures reach the targets"
            if not failures
            else "below target:\n  " + "\n  ".join(failures)
        )
    )
    print(f"\nrun dir: {run_dir}", file=sys.stderr)
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
