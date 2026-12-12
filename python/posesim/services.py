"""Run the camera nodes and fusion for a design, and reload them when the design changes (MP3D-38).

`start(layout)` writes the calibration the design implies, stops whatever was running and starts
one camera-node per camera plus fusion against that calibration. The services are plain
subprocesses in the caller's process group, so stopping the app stops them too.
"""

from __future__ import annotations

import atexit
import contextlib
import socket
import subprocess
import time
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .calibration import save
from .coverage import layout_to_calibrations
from .layout import Layout

ROOT = Path(__file__).resolve().parents[2]
NODE_PORT_BASE = 9001  # camera i listens on base + i (config/room.json uses the same for cam0-2)
FUSION_PORT = 9100
HOST = "127.0.0.1"


@dataclass(frozen=True)
class Plan:
    node_ports: dict[str, int]
    fusion_port: int
    calibration_dir: Path


def wait_port(port: int, timeout: float) -> None:
    end = time.time() + timeout
    while time.time() < end:
        with socket.socket() as s:
            s.settimeout(0.5)
            if s.connect_ex((HOST, port)) == 0:
                return
        time.sleep(0.3)
    raise TimeoutError(f"port {port} did not open in {timeout:.0f}s")


def _spawn(log_dir: Path) -> Callable[[list[str], str], subprocess.Popen]:
    def spawn(cmd: list[str], name: str) -> subprocess.Popen:
        log_dir.mkdir(parents=True, exist_ok=True)
        log = open(log_dir / f"{name}.log", "w")  # noqa: SIM115
        return subprocess.Popen(cmd, cwd=ROOT, stdout=log, stderr=subprocess.STDOUT)

    return spawn


class ServiceManager:
    def __init__(
        self,
        work_dir: Path,
        spawn: Callable[[list[str], str], Any] | None = None,
        wait: Callable[[int, float], None] = wait_port,
        ready_timeout: float = 180.0,
        det_interval: int = 3,
    ) -> None:
        self.work_dir = work_dir
        self._spawn = spawn or _spawn(work_dir / "logs")
        self._wait = wait
        self.ready_timeout = ready_timeout
        self.det_interval = det_interval
        self._procs: list[Any] = []
        self.commands: dict[str, list[str]] = {}
        self.plan: Plan | None = None
        atexit.register(self.stop)

    @property
    def running(self) -> bool:
        return bool(self._procs) and all(p.poll() is None for p in self._procs)

    def start(self, layout: Layout) -> Plan:
        self.stop()
        calib_dir = self.work_dir / "calibration"
        calib_dir.mkdir(parents=True, exist_ok=True)
        for stale in calib_dir.glob("*.json"):
            stale.unlink()
        calibs = layout_to_calibrations(layout)
        for c in calibs:
            save(c, calib_dir / f"{c.id}.json")
        ports = {c.id: NODE_PORT_BASE + i for i, c in enumerate(calibs)}
        plan = Plan(ports, FUSION_PORT, calib_dir)
        self.commands = {}
        for cam, port in ports.items():
            self.commands[cam] = [
                *["uv", "run", "camera-node", "--camera", cam, "--port", str(port)],
                *["--calibration", str(calib_dir / f"{cam}.json")],
                *["--det-interval", str(self.det_interval)],
            ]
        self.commands["fusion"] = [
            *["uv", "run", "fusion", "--port", str(FUSION_PORT)],
            *["--calibration-dir", str(calib_dir)],
            "--nodes",
            *[f"ws://{HOST}:{p}/poses" for p in ports.values()],
        ]
        for name, cmd in self.commands.items():
            self._procs.append(self._spawn(cmd, name))
        try:
            for port in [*ports.values(), FUSION_PORT]:
                self._wait(port, self.ready_timeout)
        except Exception:
            self.stop()
            raise
        self.plan = plan
        return plan

    def stop(self) -> None:
        procs, self._procs = self._procs, []
        for p in procs:
            with contextlib.suppress(ProcessLookupError):
                p.terminate()
        for p in procs:
            try:
                p.wait(10)
            except subprocess.TimeoutExpired:
                with contextlib.suppress(ProcessLookupError):
                    p.kill()
        self.plan = None
