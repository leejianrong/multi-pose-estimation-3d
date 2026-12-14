"""Render the scripted scenario offline, then replay it through the real pipeline at camera rate.

Rendering is slow in software GL, so it happens first with no services running. The camera nodes
and fusion then see a steady stream of recorded frames at the true rate, so the speed they report
is the pipeline's, not the renderer's. Open loop: the scenario cannot react to the pipeline
(sculptures do not pulse), and interactive modes still need live rendering.

    uv run python scripts/run_recorded.py [--quality realistic] [--duration 20] [--fps 10]
    uv run python scripts/run_recorded.py --frames-from runs/<id>   # replay, no render
"""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

from websockets.asyncio.client import connect

from posesim.labels import windows, write_jsonl
from posesim.messages import Pose2D, Skeleton3D
from posesim.player import play
from posesim.scenario_checks import baseline_for, evaluate, node_capacity_fps, regression_checks
from posesim.scoring import score, score_by_label
from posesim.scoring_multi import score_multi
from run_scenario import TARGETS, free_port, wait_port

ROOT = Path(__file__).resolve().parent.parent


def render(args: argparse.Namespace, run_dir: Path) -> dict[str, Any]:
    port = free_port()
    log = open(run_dir / "vite.log", "w")  # noqa: SIM115
    vite = subprocess.Popen(
        ["npx", "vite", "--port", str(port), "--strictPort"],
        cwd=ROOT / "app",
        stdout=log,
        stderr=subprocess.STDOUT,
        start_new_session=True,
    )
    try:
        wait_port(port, 60)
        url = f"http://127.0.0.1:{port}/?render=1&duration={args.duration}&fps={args.fps}"
        if args.quality:
            url += f"&quality={args.quality}"
        if args.condition:
            url += f"&condition={args.condition}"
        if args.performance:
            url += f"&performance={args.performance}"
        if args.tour is not None:
            url += f"&tour={args.tour}"
        if getattr(args, "people", 1) > 1:
            url += f"&people={args.people}&seed={args.seed}"
            if getattr(args, "layout", None):
                url += f"&layout={args.layout}"
        if args.stops:
            url += f"&stops={args.stops}"
        out = subprocess.run(
            ["node", "scripts/render_frames.mjs", url, str(run_dir / "frames"), str(args.timeout)],
            cwd=ROOT / "app",
            capture_output=True,
            text=True,
            timeout=args.timeout + 60,
        )
        sys.stderr.write(out.stderr)
        report = json.loads(out.stdout.strip().splitlines()[-1])
    finally:
        vite.terminate()
        vite.wait(10)
    if "error" in report:
        raise SystemExit(f"render failed: {report['error']}")
    (run_dir / "gt.json").write_text(json.dumps(report.pop("gt_by_frame")))
    plan = report.pop("performance_plan", None)
    if plan:
        (run_dir / "performance.json").write_text(json.dumps(plan, indent=1))
    gt_people = report.pop("gt_people_by_frame", {})
    if gt_people:
        (run_dir / "gt_people.json").write_text(json.dumps(gt_people))
    labels_by_frame = report.pop("labels_by_frame", {})
    (run_dir / "labels.json").write_text(json.dumps(labels_by_frame))
    write_jsonl(run_dir / "labels.jsonl", windows(labels_by_frame, report["fps"]))
    (run_dir / "render.json").write_text(json.dumps(report, indent=2))
    return report


async def replay(args: argparse.Namespace, frames_dir: Path, run_dir: Path) -> dict[str, Any]:
    room = json.loads((ROOT / "config" / "room.json").read_text())
    nodes: dict[str, int] = room["services"]["nodes"]
    fusion_port: int = room["services"]["fusion"]
    procs: list[subprocess.Popen] = []

    def spawn(cmd: list[str], name: str) -> None:
        log = open(run_dir / f"{name}.log", "w")  # noqa: SIM115
        procs.append(
            subprocess.Popen(
                cmd, cwd=ROOT, stdout=log, stderr=subprocess.STDOUT, start_new_session=True
            )
        )

    skeletons: list[Skeleton3D] = []
    timings: dict[str, list[dict[str, float]]] = {c: [] for c in nodes}
    poses: dict[str, list[Pose2D]] = {c: [] for c in nodes}

    async def collect_skeletons() -> None:
        async with connect(f"ws://127.0.0.1:{fusion_port}") as ws:
            async for raw in ws:
                skeletons.append(Skeleton3D.model_validate_json(raw))

    async def collect_timings(cam: str, port: int) -> None:
        async with connect(f"ws://127.0.0.1:{port}/poses") as ws:
            async for raw in ws:
                pose = Pose2D.model_validate_json(raw)
                poses[cam].append(pose)
                timings[cam].append(pose.timings_ms)

    try:
        for cam, port in nodes.items():
            spawn(
                ["uv", "run", "camera-node", "--camera", cam, "--port", str(port)]
                + [
                    "--calibration",
                    f"calibration/{cam}.json",
                    "--det-interval",
                    str(args.det_interval),
                ],
                cam,
            )
        spawn(
            ["uv", "run", "fusion", "--port", str(fusion_port), "--nodes"]
            + [f"ws://127.0.0.1:{p}/poses" for p in nodes.values()],
            "fusion",
        )
        for p in [*nodes.values(), fusion_port]:
            wait_port(p, 120)
        await asyncio.sleep(1.0)
        listeners = [asyncio.create_task(collect_skeletons())] + [
            asyncio.create_task(collect_timings(c, p)) for c, p in nodes.items()
        ]
        await asyncio.sleep(0.5)
        played = await play(frames_dir, nodes, fps=args.fps)
        await asyncio.sleep(3.0)  # let the pipeline drain
        for t in listeners:
            t.cancel()
        await asyncio.gather(*listeners, return_exceptions=True)
    finally:
        for p in procs:
            p.terminate()
        for p in procs:
            try:
                p.wait(10)
            except subprocess.TimeoutExpired:
                p.kill()

    def summary(cam: str) -> dict[str, dict[str, float]]:
        xs = sorted(t["node_total_ms"] for t in timings[cam] if "node_total_ms" in t)
        return {"node_total_ms": {"median_ms": xs[len(xs) // 2]}} if xs else {}

    return {
        "played": played,
        "skeletons": skeletons,
        "poses": poses,
        "nodes_received": {c: len(v) for c, v in timings.items()},
        "stage_ms": {"nodes": {c: summary(c) for c in nodes}},
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration", type=float, default=20, help="sim seconds")
    ap.add_argument(
        "--performance",
        help="render a recorded puppet performance (a file in performances/) instead of the walk",
    )
    ap.add_argument(
        "--tour",
        type=int,
        metavar="SEED",
        help="walk a seeded tour of the objects (face each, dwell, act) instead of the circle",
    )
    ap.add_argument("--people", type=int, default=1, help="scripted walkers, 1 to 5 (MP3D-53)")
    ap.add_argument("--seed", type=int, default=0, help="seed for the walkers' rings and phases")
    ap.add_argument("--stops", type=int, help="objects to visit on a tour (config default)")
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--quality", help="render level from config/render.json")
    ap.add_argument("--condition", help="lighting condition from config/lighting_conditions.json")
    ap.add_argument("--timeout", type=float, default=900, help="render timeout, seconds")
    ap.add_argument("--det-interval", type=int, default=3)
    ap.add_argument("--frames-from", type=Path, help="replay this run's frames, skip rendering")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    if args.frames_from:
        run_dir = args.frames_from
        render_report = json.loads((run_dir / "render.json").read_text())
    else:
        run_dir = ROOT / "runs" / (time.strftime("%Y%m%d-%H%M%S") + "-recorded")
        run_dir.mkdir(parents=True, exist_ok=True)
        render_report = render(args, run_dir)
    gt = {int(k): v for k, v in json.loads((run_dir / "gt.json").read_text()).items()}

    labels_file = run_dir / "labels.json"
    labels = (
        {int(k): v for k, v in json.loads(labels_file.read_text()).items()}
        if labels_file.exists()
        else {}
    )
    result = asyncio.run(replay(args, run_dir / "frames", run_dir))
    scored = score(result["skeletons"], gt)
    report: dict[str, Any] = {
        "quality": render_report["quality"],
        "condition": render_report.get("condition", "baseline"),
        "render": {
            "total_s": render_report["render_total_s"],
            "per_frame_ms": render_report["render_total_s"] * 1000 / render_report["frames"],
        },
        "replay": result["played"],
        "frames_sent": result["played"]["frames"],
        "frames_with_person": scored["frames_with_person"],
        "person_frame_ratio": scored["person_frame_ratio"],
        "mpjpe_median_mm": scored["mpjpe_median_mm"],
        "mpjpe_p95_mm": scored["mpjpe_p95_mm"],
        "by_activity": score_by_label(result["skeletons"], gt, labels),
        "stage_ms": result["stage_ms"],
        "nodes_received": result["nodes_received"],
    }
    people_file = run_dir / "gt_people.json"
    if people_file.exists():
        gt_people = {int(k): v for k, v in json.loads(people_file.read_text()).items()}
        report["multi"] = score_multi(result["skeletons"], gt_people)
    report["node_capacity_fps"] = node_capacity_fps(report)
    report["targets"] = TARGETS
    report["checks"] = evaluate(report, TARGETS, list(result["stage_ms"]["nodes"]))
    if render_report.get("performance") or render_report.get("people", 1) > 1:
        # a performance goes wherever it was recorded, so the circle-walk targets do not apply
        report["checks"].pop("person_frame_ratio", None)
        if render_report.get("people", 1) > 1:
            report["checks"].pop("mpjpe_median", None)  # see `multi` instead
    else:
        gate = json.loads((ROOT / "config" / "regression_baseline.json").read_text())
        report["checks"] |= regression_checks(
            report, baseline_for(gate, report["quality"], report["condition"])
        )
    report["passed"] = all(report["checks"].values())
    (run_dir / "recorded_report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report) if args.json else json.dumps(report, indent=2))
    print(f"run dir: {run_dir}", file=sys.stderr)
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
