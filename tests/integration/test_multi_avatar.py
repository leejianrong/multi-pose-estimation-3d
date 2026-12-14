"""One, three and five scripted walkers in the sim, each with its own ground truth (MP3D-53)."""

import json
import math
import socket
import subprocess
import time
from pathlib import Path

import pytest

from posesim.services import wait_port

pytestmark = pytest.mark.integration
APP = Path(__file__).resolve().parents[2] / "app"
PELVIS = (11, 12)


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def pelvis(sk):
    return [(sk[11][i] + sk[12][i]) / 2 for i in range(3)]


@pytest.fixture(scope="module")
def reports(tmp_path_factory):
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
        out = {}
        for n in (1, 3, 5):
            url = f"http://127.0.0.1:{port}/?render=1&duration=2&fps=10&quality=draft&people={n}&seed=4"
            r = subprocess.run(
                [
                    "node",
                    "scripts/render_frames.mjs",
                    url,
                    str(tmp_path_factory.mktemp(f"p{n}")),
                    "600",
                ],
                cwd=APP,
                capture_output=True,
                text=True,
                timeout=700,
            )
            assert r.returncode == 0, r.stderr
            out[n] = json.loads(r.stdout.strip().splitlines()[-1])
        return out
    finally:
        vite.terminate()
        vite.wait(10)


def test_the_report_says_how_many_people_and_has_each_ones_ground_truth(reports):
    for n in (3, 5):
        rep = reports[n]
        assert rep["people"] == n
        for frame, people in rep["gt_people_by_frame"].items():
            assert len(people) == n, frame
            assert all(len(sk) == 17 and sk[11] and sk[12] for sk in people)


def test_one_person_is_unchanged_and_needs_no_extra_ground_truth(reports):
    assert reports[1]["people"] == 1
    assert reports[1]["gt_people_by_frame"] == {}


def test_person_zero_is_the_single_person_ground_truth(reports):
    for n in (3, 5):
        for f, people in reports[n]["gt_people_by_frame"].items():
            assert people[0] == reports[n]["gt_by_frame"][f]


def test_the_extra_people_walk_the_same_circle_as_the_single_walker(reports):
    """Adding walkers does not move person 0: it is the same path as the one-person run."""
    assert reports[3]["gt_by_frame"] == reports[1]["gt_by_frame"]
    assert reports[5]["gt_by_frame"] == reports[1]["gt_by_frame"]


def test_people_are_apart_and_inside_the_room(reports):
    for n in (3, 5):
        for f, people in reports[n]["gt_people_by_frame"].items():
            ps = [pelvis(sk) for sk in people]
            for i, a in enumerate(ps):
                assert abs(a[0]) < 4 and abs(a[1]) < 3, (f, i, a)
                for b in ps[i + 1 :]:
                    assert math.dist(a[:2], b[:2]) >= 0.35, (f, a, b)


def test_every_person_moves(reports):
    people = reports[5]["gt_people_by_frame"]
    first, last = people["0"], people["19"]
    for i in range(5):
        assert math.dist(pelvis(first[i])[:2], pelvis(last[i])[:2]) > 0.5, i
