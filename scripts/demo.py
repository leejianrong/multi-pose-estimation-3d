"""Start the whole pipeline for a live demo: 3 camera nodes, fusion and the indah dashboard.

One page does everything: the dashboard, the room view, the simulation that feeds the cameras,
and the sound. Open the printed URL in normal Chrome (GPU + audio) and keep the tab visible; click
once to start sound. Ctrl-C stops everything. Logs go to runs/demo/. Needs network on first run
(`uv run --with indah`, and the pose models).
"""

from __future__ import annotations

import contextlib
import json
import os
import signal
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DASH_PORT = 8000  # indah binds the first free port from here


def wait_port(port: int, timeout: float) -> None:
    end = time.time() + timeout
    while time.time() < end:
        with socket.socket() as s:
            s.settimeout(0.5)
            if s.connect_ex(("127.0.0.1", port)) == 0:
                return
        time.sleep(0.5)
    raise TimeoutError(f"port {port} did not open in {timeout:.0f}s")


def main() -> int:
    room = json.loads((ROOT / "config" / "room.json").read_text())
    nodes = room["services"]["nodes"]
    if not all(
        (ROOT / "app" / f"dist-{m}" / f"{m}.js").exists() for m in ("room", "feeder", "sound")
    ):
        subprocess.run(["npm", "run", "build:modules"], cwd=ROOT / "app", check=True)
    log_dir = ROOT / "runs" / "demo"
    log_dir.mkdir(parents=True, exist_ok=True)
    procs: list[subprocess.Popen] = []

    def spawn(cmd: list[str], name: str, cwd: Path = ROOT) -> None:
        log = open(log_dir / f"{name}.log", "w")  # noqa: SIM115
        proc = subprocess.Popen(
            cmd, cwd=cwd, stdout=log, stderr=subprocess.STDOUT, start_new_session=True
        )
        procs.append(proc)

    def stop(*_: object) -> None:
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)  # also set when launched from a non-interactive shell
    try:
        for cam, port in nodes.items():
            spawn(
                ["uv", "run", "camera-node", "--camera", cam, "--port", str(port)]
                + ["--calibration", f"calibration/{cam}.json"],
                cam,
            )
        spawn(
            ["uv", "run", "fusion", "--port", str(room["services"]["fusion"]), "--nodes"]
            + [f"ws://127.0.0.1:{p}/poses" for p in nodes.values()],
            "fusion",
        )
        spawn(["uv", "run", "--with", "indah", "python", "scripts/dashboard_indah.py"], "indah")
        print("Starting (the first run downloads the pose models)...", flush=True)
        wait_port(DASH_PORT, 120)
        for p in [*nodes.values(), room["services"]["fusion"]]:
            wait_port(p, 180)
        print(f"\nReady: open http://localhost:{DASH_PORT}/ in Chrome, click once for sound.")
        print("Ctrl-C to stop.\n")
        while all(p.poll() is None for p in procs):
            time.sleep(1)
        print(f"A service exited early; see the logs in {log_dir}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 0
    finally:
        for (
            p
        ) in procs:  # each service has its own process group, so wrappers and children go together
            with contextlib.suppress(ProcessLookupError):
                os.killpg(p.pid, signal.SIGTERM)
        for p in procs:
            try:
                p.wait(10)
            except subprocess.TimeoutExpired:
                with contextlib.suppress(ProcessLookupError):
                    os.killpg(p.pid, signal.SIGKILL)


if __name__ == "__main__":
    sys.exit(main())
