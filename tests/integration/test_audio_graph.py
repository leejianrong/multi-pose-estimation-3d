"""The spatial mix on real audio: render the Tone.js graph offline in Chromium, measure L and R."""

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
def measured():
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
        out = subprocess.run(
            ["node", "scripts/audio_check.mjs", f"http://127.0.0.1:{port}/audio-check.html"],
            cwd=APP,
            capture_output=True,
            text=True,
            timeout=120,
        )
        assert out.returncode == 0, out.stderr
        return json.loads(out.stdout)
    finally:
        vite.terminate()
        vite.wait(10)


def test_a_sculpture_near_the_left_speaker_comes_out_mostly_left(measured):
    m = measured["near_left"]
    assert m["left"] > 4 * m["right"]


def test_a_sculpture_near_the_right_speaker_comes_out_mostly_right(measured):
    m = measured["near_right"]
    assert m["right"] > 3 * m["left"]


def test_a_sculpture_between_the_speakers_is_balanced(measured):
    m = measured["middle"]
    assert m["left"] == pytest.approx(m["right"], rel=0.02)


def test_moving_a_speaker_changes_what_comes_out(measured):
    before, after = measured["near_left"], measured["right_speaker_moved_left"]
    assert after["right"] > 2 * before["right"]  # the right-channel speaker is now near the sound


def test_extra_speakers_fold_into_the_two_channels(measured):
    m = measured["four_speakers_near_left"]
    assert m["left"] > 4 * m["right"]
