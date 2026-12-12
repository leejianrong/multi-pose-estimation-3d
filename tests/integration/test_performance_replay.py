"""A recorded puppet performance renders to the same ground truth every time (MP3D-42)."""

import json
import socket
import subprocess
import time
from pathlib import Path

import pytest

from posesim.services import wait_port

pytestmark = pytest.mark.integration
APP = Path(__file__).resolve().parents[2] / "app"


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def runs(tmp_path_factory):
    port = free_port()
    vite = subprocess.Popen(
        ["npx", "vite", "--port", str(port), "--strictPort"],
        cwd=APP,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_port(port, 30)
        time.sleep(1)
        out = []
        for i in range(2):
            url = f"http://127.0.0.1:{port}/?render=1&fps=10&quality=draft&performance=performances/example.json"
            r = subprocess.run(
                [
                    "node",
                    "scripts/render_frames.mjs",
                    url,
                    str(tmp_path_factory.mktemp(f"r{i}")),
                    "600",
                ],
                cwd=APP,
                capture_output=True,
                text=True,
                timeout=700,
            )
            assert r.returncode == 0, r.stderr
            out.append(json.loads(r.stdout.strip().splitlines()[-1]))
        return out
    finally:
        vite.terminate()
        vite.wait(10)


def test_the_replay_has_the_recorded_length(runs):
    assert runs[0]["frames"] == 120


def test_two_replays_have_identical_ground_truth_on_every_frame(runs):
    assert runs[0]["gt_by_frame"] == runs[1]["gt_by_frame"]


def test_the_replayed_figure_actually_moves_and_poses(runs):
    gt = runs[0]["gt_by_frame"]
    left_shoulder, left_wrist = 5, 9

    def reach(f: int) -> float:  # how far the left hand is from the shoulder, sideways on the floor
        s, w = gt[str(f)][left_shoulder], gt[str(f)][left_wrist]
        return ((w[0] - s[0]) ** 2 + (w[1] - s[1]) ** 2) ** 0.5

    # walks forward (+y) for 2 s
    assert gt["19"][left_wrist][1] - gt["0"][left_wrist][1] > 1.0
    # the left hand hangs by the side until frame 78, then a hand-set limb puts it out
    assert reach(70) < 0.2
    assert reach(95) > reach(70) + 0.15
