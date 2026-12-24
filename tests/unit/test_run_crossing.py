"""The crossing-scenario runner exits non-zero when any scenario misses a target (MP3D-58)."""

import importlib.util
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("run_crossing", ROOT / "scripts" / "run_crossing.py")
run_crossing = importlib.util.module_from_spec(spec)  # type: ignore[arg-type]
sys.path.insert(0, str(ROOT / "scripts"))
spec.loader.exec_module(run_crossing)  # type: ignore[union-attr]


def fake_report(n, mpjpe=50.0, switches=0, capacity_ok=True):
    checks = {
        "mpjpe_median": mpjpe <= 80,
        "id_switches": switches == 0,
        "node_capacity": capacity_ok,
    }
    return {
        "people": n,
        "multi": {
            "mpjpe_median_mm": mpjpe,
            "id_switches": switches,
            "misses": 0,
            "false_positives": 0,
        },
        "checks": checks,
        "passed": all(checks.values()),
    }


def run_main(monkeypatch, tmp_path, reports, capsys):
    monkeypatch.setattr(run_crossing, "ROOT", tmp_path)
    (tmp_path / "config").mkdir()
    (tmp_path / "config" / "fusion.json").write_text(
        '{"crowd_targets": {"mpjpe_median_mm_max": 80, "id_switches_max": 0, "node_fps_min": 10}}'
    )
    monkeypatch.setattr(run_crossing, "run_one", lambda n, args, out_dir, targets: reports[n])
    monkeypatch.setattr(sys, "argv", ["run_crossing.py", "--people", *map(str, reports)])
    code = run_crossing.main()
    return code, capsys.readouterr().out


def test_exit_zero_when_every_scenario_passes(monkeypatch, tmp_path, capsys):
    code, out = run_main(monkeypatch, tmp_path, {3: fake_report(3), 5: fake_report(5)}, capsys)
    assert code == 0
    assert "all scenarios pass" in out


@pytest.mark.parametrize(
    ("bad", "named"),
    [
        (dict(switches=2), "5 people: id_switches"),
        (dict(mpjpe=120.0), "5 people: mpjpe_median"),
        (dict(capacity_ok=False), "5 people: node_capacity"),
    ],
)
def test_exit_one_and_the_miss_is_named_when_a_target_fails(
    monkeypatch, tmp_path, capsys, bad, named
):
    code, out = run_main(
        monkeypatch, tmp_path, {3: fake_report(3), 5: fake_report(5, **bad)}, capsys
    )
    assert code == 1
    assert named in out
    assert "3 people: " not in out.split("below target:")[1]


def test_render_url_carries_only_the_options_that_were_set():
    from argparse import Namespace

    from run_recorded import render_url

    args = Namespace(
        duration=12,
        fps=10.0,
        quality="draft",
        condition=None,
        performance=None,
        tour=None,
        stops=None,
        people=3,
        seed=1,
        layout="crossing",
    )
    url = render_url(args, 5173)
    assert url == (
        "http://127.0.0.1:5173/?render=1&duration=12&fps=10.0&quality=draft"
        "&people=3&seed=1&layout=crossing"
    )
    solo = Namespace(**{**vars(args), "people": 1, "quality": None, "tour": 4})
    assert render_url(solo, 5173) == "http://127.0.0.1:5173/?render=1&duration=12&fps=10.0&tour=4"


def test_scenario_url_adds_people_and_characters_only_when_asked():
    from argparse import Namespace

    from run_scenario import scenario_url

    args = Namespace(
        duration=20,
        fps=10,
        quality=None,
        performance=None,
        tour=None,
        stops=None,
        people=1,
        seed=0,
        characters=None,
    )
    assert scenario_url(args, 5173) == "http://127.0.0.1:5173/?scenario=v1&duration=20&fps=10"
    many = Namespace(**{**vars(args), "people": 3, "seed": 2, "characters": "mix"})
    assert scenario_url(many, 5173).endswith("&people=3&seed=2&characters=mix")
