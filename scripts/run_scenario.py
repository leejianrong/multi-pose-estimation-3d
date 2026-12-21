"""Run the V1 scenario headless: start nodes + fusion + Vite, drive the sim, check targets.

Exit code 0 only if every target is met. Report goes to runs/<timestamp>/report.json.
"""

from __future__ import annotations

import argparse
import json
import os
import socket
import subprocess
import sys
import time
from pathlib import Path

from posesim.labels import windows, write_jsonl
from posesim.scenario_checks import baseline_for, evaluate, node_capacity_fps, regression_checks

ROOT = Path(__file__).resolve().parent.parent

TARGETS = {
    "mpjpe_median_mm_max": 80.0,
    "person_frame_ratio_min": 0.95,
    "node_fps_min": 10.0,
}  # node_fps_min is per node capacity


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_port(port: int, timeout: float) -> None:
    t0 = time.time()
    while time.time() - t0 < timeout:
        with socket.socket() as s:
            s.settimeout(0.3)
            if s.connect_ex(("127.0.0.1", port)) == 0:
                return
        time.sleep(0.3)
    raise TimeoutError(f"port {port} did not open")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration", type=float, default=20, help="sim seconds")
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--timeout", type=float, default=240)
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--quality", help="render level from config/render.json (default: its default)")
    ap.add_argument("--det-interval", type=int, default=3, help="run the detector every N frames")
    ap.add_argument(
        "--gl",
        choices=["software", "hardware"],
        default="software",
        help="software = SwiftShader (portable, slow); hardware = the machine's GPU",
    )
    ap.add_argument(
        "--performance",
        help="replay a recorded puppet performance (a file in performances/) instead of the "
        "scripted walk; its length sets the duration",
    )
    ap.add_argument(
        "--tour",
        type=int,
        metavar="SEED",
        help="walk a seeded tour of the objects (face each, dwell, act) instead of the circle",
    )
    ap.add_argument("--stops", type=int, help="objects to visit on a tour (config default)")
    ap.add_argument("--people", type=int, default=1, help="scripted walkers, 1 to 5 (MP3D-53)")
    ap.add_argument("--seed", type=int, default=0, help="seed for the walkers' rings and phases")
    ap.add_argument(
        "--characters",
        choices=["male", "female", "mix"],
        help="who walks: default is male for one person, a mix for several",
    )
    ap.add_argument("--dump-frames", action="store_true", help="keep received JPEGs in the run dir")
    args = ap.parse_args()

    room = json.loads((ROOT / "config" / "room.json").read_text())
    nodes = room["services"]["nodes"]
    fusion_port = room["services"]["fusion"]
    run_dir = ROOT / "runs" / time.strftime("%Y%m%d-%H%M%S")
    run_dir.mkdir(parents=True, exist_ok=True)
    procs: list[subprocess.Popen] = []

    env = {**os.environ, "POSESIM_GL": args.gl}
    if args.dump_frames:
        env["POSESIM_DUMP_DIR"] = str(run_dir / "frames")

    def spawn(cmd: list[str], name: str, cwd: Path = ROOT) -> None:
        log = open(run_dir / f"{name}.log", "w")  # noqa: SIM115
        procs.append(subprocess.Popen(cmd, cwd=cwd, env=env, stdout=log, stderr=subprocess.STDOUT))

    try:
        for cam, port in nodes.items():
            spawn(
                [
                    "uv",
                    "run",
                    "camera-node",
                    "--camera",
                    cam,
                    "--calibration",
                    f"calibration/{cam}.json",
                    "--port",
                    str(port),
                    "--det-interval",
                    str(args.det_interval),
                ],
                cam,
            )
        spawn(
            [
                "uv",
                "run",
                "fusion",
                "--port",
                str(fusion_port),
                "--nodes",
                *[f"ws://127.0.0.1:{p}/poses" for p in nodes.values()],
            ],
            "fusion",
        )
        vite_port = free_port()
        spawn(["npx", "vite", "--port", str(vite_port), "--strictPort"], "vite", ROOT / "app")
        for p in [*nodes.values(), fusion_port, vite_port]:
            wait_port(p, 120)
        url = (
            f"http://127.0.0.1:{vite_port}/?scenario=v1&duration={args.duration}&fps={args.fps}"
            + (f"&quality={args.quality}" if args.quality else "")
            + (f"&performance={args.performance}" if args.performance else "")
            + (f"&tour={args.tour}" if args.tour is not None else "")
            + (f"&stops={args.stops}" if args.stops else "")
            + (f"&people={args.people}&seed={args.seed}" if args.people > 1 else "")
            + (f"&characters={args.characters}" if args.characters else "")
        )
        out = subprocess.run(
            ["node", "scripts/scenario.mjs", url, str(run_dir / "room.png"), str(args.timeout)],
            cwd=ROOT / "app",
            capture_output=True,
            text=True,
            timeout=args.timeout + 60,
        )
        sys.stderr.write(out.stderr)
        report = json.loads(out.stdout.strip().splitlines()[-1])
    finally:
        for p in procs:
            p.terminate()
        for p in procs:
            try:
                p.wait(10)
            except subprocess.TimeoutExpired:
                p.kill()

    checks: dict[str, bool] = {}
    if "error" not in report:
        report["person_frame_ratio"] = report["frames_with_person"] / max(1, report["frames_sent"])
        report["node_capacity_fps"] = node_capacity_fps(report)
        # Pass/fail uses node capacity, not end-to-end throughput: send_fps and node_fps are
        # reported but depend on the browser's rendering speed (software GL here).
        checks = evaluate(report, TARGETS, list(nodes))
        if args.performance or args.tour is not None or args.people > 1:
            # The person ratio and the baseline are for the scripted circle walk. A performance
            # goes wherever it was recorded, including where fewer than 2 cameras see; the ratio
            # is still reported. With several people fusion still follows one until MP3D-55.
            checks.pop("person_frame_ratio", None)
        else:
            gate = json.loads((ROOT / "config" / "regression_baseline.json").read_text())
            checks |= regression_checks(report, baseline_for(gate, report.get("quality", "")))
    gt_people = report.pop("gt_people_by_frame", None)
    if gt_people:
        (run_dir / "gt_people.json").write_text(json.dumps(gt_people))
    labels = report.pop("labels_by_frame", None)
    if labels:
        write_jsonl(run_dir / "labels.jsonl", windows(labels, args.fps))
    plan = report.pop("performance_plan", None)
    if plan:
        (run_dir / "performance.json").write_text(json.dumps(plan, indent=1))
    report["targets"] = TARGETS
    report["checks"] = checks
    report["passed"] = bool(checks) and all(checks.values())
    (run_dir / "report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report) if args.json else json.dumps(report, indent=2))
    print(f"run dir: {run_dir}", file=sys.stderr)
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
