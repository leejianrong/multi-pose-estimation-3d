"""Every action rendered in turn: the labels match what plays, and the actions differ."""

import json
import socket
import subprocess
import time
from pathlib import Path

import pytest

from posesim.actions import distinguish, summarise
from posesim.services import wait_port

pytestmark = pytest.mark.integration
ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / "app"
ACTIONS = ["crouch", "sit", "arms_up", "wave", "dance", "punch", "jump"]


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def report(tmp_path_factory):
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
        url = (
            f"http://127.0.0.1:{port}/?render=1&fps=10&quality=draft"
            "&performance=performances/actions.json"
        )
        out = subprocess.run(
            ["node", "scripts/render_frames.mjs", url, str(tmp_path_factory.mktemp("a")), "600"],
            cwd=APP,
            capture_output=True,
            text=True,
            timeout=700,
        )
        assert out.returncode == 0, out.stderr
        return json.loads(out.stdout.strip().splitlines()[-1])
    finally:
        vite.terminate()
        vite.wait(10)


def runs(labels: dict) -> list[tuple[str, int]]:
    """(activity, frames) for each unbroken stretch, in order."""
    out: list[tuple[str, int]] = []
    for k in sorted(labels, key=int):
        a = labels[k]["activity"]
        if out and out[-1][0] == a:
            out[-1] = (a, out[-1][1] + 1)
        else:
            out.append((a, 1))
    return out


def test_every_action_plays_in_turn_and_returns_to_idle(report):
    played = [a for a, _ in runs(report["labels_by_frame"]) if a not in ("idle", "walk")]
    assert played == ACTIONS


def test_each_action_lasts_as_long_as_it_is_configured_to(report):
    room = json.loads((ROOT / "config" / "room.json").read_text())["avatar"]["puppet"]["actions"]
    frames = dict(runs(report["labels_by_frame"]))
    for name in ("crouch", "sit", "arms_up", "wave", "dance"):
        assert frames[name] == round(room[name]["seconds"] * 10)
    assert frames["jump"] == round(sum(g["seconds"] for g in room["jump"]["segments"]) * 10)


def test_all_actions_can_be_told_apart_from_each_other_and_from_idle(report):
    limits = json.loads((ROOT / "config" / "gestures.json").read_text())["distinguishable"]
    out = distinguish(summarise(report["gt_by_frame"], report["labels_by_frame"], 10), limits)
    weak = [k for k, v in out["pairs"].items() if not v["distinguishable"]]
    assert not weak, weak


def test_a_jump_lifts_the_pelvis_off_the_floor(report):
    out = distinguish(
        summarise(report["gt_by_frame"], report["labels_by_frame"], 10),
        {"pose_cm_min": 10, "motion_cm_s_min": 30},
    )
    idle_mean, idle_max = out["pelvis_z"]["idle"]
    assert out["pelvis_z"]["jump"][1] > idle_max + 0.25


def test_the_label_windows_start_when_each_action_was_commanded(report):
    from posesim.labels import windows

    perf = json.loads((ROOT / "performances" / "actions.json").read_text())
    commanded = {e["cmd"]["name"]: e["frame"] for e in perf["events"] if "cmd" in e}
    started = {w["activity"]: w["start_frame"] for w in windows(report["labels_by_frame"], 10)}
    for name in ACTIONS:
        assert started[name] == commanded[name], name
