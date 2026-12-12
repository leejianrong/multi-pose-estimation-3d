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


# --- action sounds (MP3D-50): each of the six is audible and unlike the others -----------------


def test_every_action_sound_is_audible_and_starts_at_once(measured):
    for name, m in measured["actions"].items():
        assert m["peak"] > 0.02, f"{name} is silent"
        assert 0 <= m["first_ms"] < 150, f"{name} starts {m['first_ms']} ms in"


def test_the_six_action_sounds_differ_in_length_or_pitch(measured):
    """Distinct by ear is judged by what can be measured: how long it lasts and how high it is."""
    acts = measured["actions"]
    assert len(acts) == 6
    names = sorted(acts)
    for i, a in enumerate(names):
        for b in names[i + 1 :]:
            da, db = acts[a], acts[b]
            long_ratio = max(da["duration_s"], db["duration_s"]) / max(
                1e-3, min(da["duration_s"], db["duration_s"])
            )
            pitch_ratio = max(da["zero_cross_hz"], db["zero_cross_hz"]) / max(
                1.0, min(da["zero_cross_hz"], db["zero_cross_hz"])
            )
            assert long_ratio > 1.25 or pitch_ratio > 1.25, (a, b, da, db)


# --- limb mapping (MP3D-51): the timbre controls really change the audio -------------------------


def test_a_higher_hand_makes_the_drone_brighter(measured):
    t = measured["timbre"]
    assert t["bright_quiet"]["brightness"] > 1.5 * t["dark_quiet"]["brightness"]


def test_faster_limbs_make_the_drone_louder(measured):
    t = measured["timbre"]
    assert t["bright_loud"]["rms"] > 2 * t["bright_quiet"]["rms"]
