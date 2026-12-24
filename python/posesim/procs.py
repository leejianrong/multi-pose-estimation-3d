"""Small helpers for the scripts that start the pipeline as child processes."""

from __future__ import annotations

import os
import signal
import subprocess


def _signal(p: subprocess.Popen, sig: int) -> None:
    """Signal the process, and its whole process group when it leads one (start_new_session)."""
    try:
        if os.getpgid(p.pid) == p.pid:
            os.killpg(p.pid, sig)
        else:
            p.send_signal(sig)
    except ProcessLookupError:
        pass


def terminate_all(procs: list[subprocess.Popen], grace_s: float = 10.0) -> None:
    """Ask each process to stop, then kill any that has not exited after `grace_s`.

    Start children with `start_new_session=True` so what they start (npx starts vite) stops too.
    """
    for p in procs:
        _signal(p, signal.SIGTERM)
    for p in procs:
        try:
            p.wait(grace_s)
        except subprocess.TimeoutExpired:
            _signal(p, signal.SIGKILL)
            p.wait()


def camera_node_command(cam: str, port: int, det_interval: int) -> list[str]:
    """The command line that starts one camera node on its calibration."""
    return [
        *["uv", "run", "camera-node", "--camera", cam, "--port", str(port)],
        *["--calibration", f"calibration/{cam}.json", "--det-interval", str(det_interval)],
    ]
