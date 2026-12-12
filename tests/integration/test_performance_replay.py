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


def test_the_ground_truth_is_a_rigid_skeleton_even_when_limbs_are_posed_by_ik(runs):
    """Bone lengths stay the same on every frame: IK moves joints, it never stretches the rig."""
    gt = runs[0]["gt_by_frame"]
    bones = [(5, 7), (7, 9), (6, 8), (8, 10), (11, 13), (13, 15), (12, 14), (14, 16)]

    def length(f: str, a: int, b: int) -> float:
        p, q = gt[f][a], gt[f][b]
        return sum((x - y) ** 2 for x, y in zip(p, q, strict=True)) ** 0.5

    for a, b in bones:
        lengths = [length(str(f), a, b) for f in range(len(gt))]
        assert max(lengths) - min(lengths) < 0.02, (a, b, min(lengths), max(lengths))


def test_a_hand_set_limb_ends_where_it_was_told_to(runs):
    """After the fade-in the left wrist is at its goal: shoulder + reach * [forward, right, up]."""
    import math

    gt, labels = runs[0]["gt_by_frame"], runs[0]["labels_by_frame"]
    frame = "100"  # the goal was set at frame 78
    goal = labels[frame]["limbs"]["left_hand"]
    heading = labels[frame]["heading"]
    s, e, w = (gt[frame][i] for i in (5, 7, 9))
    reach = math.dist(s, e) + math.dist(e, w)
    fwd = (math.cos(heading), math.sin(heading))
    right = (math.sin(heading), -math.cos(heading))
    want = (
        s[0] + reach * (goal[0] * fwd[0] + goal[1] * right[0]),
        s[1] + reach * (goal[0] * fwd[1] + goal[1] * right[1]),
        s[2] + reach * goal[2],
    )
    assert math.dist(w, want) < 0.03


def test_the_labels_name_the_activity_of_every_frame(runs):
    labels = runs[0]["labels_by_frame"]
    assert len(labels) == 120
    assert labels["5"]["activity"] == "walk"
    assert labels["30"]["activity"] == "wave"  # frames 22 to 52
    assert labels["70"]["activity"] == "idle"  # keys released at 67
    assert labels["60"]["activity"] == "walk"
    assert labels["105"]["activity"] == "punch"
