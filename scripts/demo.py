"""Start the whole pipeline for a live demo: the indah app, which starts nodes and fusion.

One page does everything: the dashboard, the room view, the simulation that feeds the cameras,
and the sound. Open the printed URL in normal Chrome (GPU + audio) and keep the tab visible; click
once to start sound. Ctrl-C stops everything. Logs go to runs/demo/. Needs network on first run
(`uv run --with indah`, and the pose models).
"""

from __future__ import annotations

import contextlib
import os
import re
import signal
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def wait_for_url(log: Path, timeout: float) -> str:
    """The address indah printed: it takes the first free port from 8000, not always 8000."""
    end = time.time() + timeout
    while time.time() < end:
        found = re.search(
            r"indah is running at (http://\S+)", log.read_text() if log.exists() else ""
        )
        if found:
            return found.group(1)
        time.sleep(0.5)
    raise TimeoutError(f"indah did not start within {timeout:.0f}s; see {log}")


def main() -> int:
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
        # the app starts the camera nodes and fusion itself, and restarts them on a new design
        spawn(["uv", "run", "--with", "indah", "python", "scripts/dashboard_indah.py"], "indah")
        print("Starting...", flush=True)
        url = wait_for_url(log_dir / "indah.log", 420)
        print(f"\nReady: open {url} in Chrome.", flush=True)
        print("Ctrl-C to stop.\n", flush=True)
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
