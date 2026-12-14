from posesim.scenario_checks import (
    baseline_for,
    evaluate,
    node_capacity_fps,
    regression_checks,
)

TARGETS = {"mpjpe_median_mm_max": 80.0, "person_frame_ratio_min": 0.95, "node_fps_min": 10.0}


def report(cap_ms: dict[str, float], run_fps: float = 5.0) -> dict:
    return {
        "frames_sent": 100,
        "frames_with_person": 100,
        "mpjpe_median_mm": 30.0,
        "node_fps": dict.fromkeys(cap_ms, run_fps),
        "send_fps": run_fps,
        "stage_ms": {
            "nodes": {c: {"node_total_ms": {"median_ms": ms}} for c, ms in cap_ms.items()}
        },
    }


def test_capacity_is_one_over_median_node_time():
    assert node_capacity_fps(report({"cam0": 40.0})) == {"cam0": 25.0}


def test_slow_browser_does_not_fail_fast_nodes():
    # throughput 5 FPS (browser-bound) but every node needs only 40 ms per frame
    checks = evaluate(
        report({"cam0": 40, "cam1": 40, "cam2": 40}), TARGETS, ["cam0", "cam1", "cam2"]
    )
    assert checks["node_capacity"] is True


def test_one_slow_node_fails_even_if_the_others_are_fast():
    checks = evaluate(
        report({"cam0": 40, "cam1": 150, "cam2": 40}), TARGETS, ["cam0", "cam1", "cam2"]
    )
    assert checks["node_capacity"] is False


def test_a_node_that_never_reported_fails_instead_of_passing_vacuously():
    checks = evaluate(report({"cam0": 40, "cam1": 40}), TARGETS, ["cam0", "cam1", "cam2"])
    assert checks["node_capacity"] is False


def test_accuracy_checks_are_unchanged():
    r = report({"cam0": 40})
    r["mpjpe_median_mm"] = 120.0
    r["frames_with_person"] = 50
    checks = evaluate(r, TARGETS, ["cam0"])
    assert checks["mpjpe_median"] is False
    assert checks["person_frame_ratio"] is False


BASELINE = {
    "mpjpe_median_mm": 28.6,
    "person_frame_ratio": 1.0,
    "mpjpe_rise_mm_max": 10.0,
    "person_ratio_drop_max": 0.02,
}


def test_within_baseline_passes_the_gate():
    r = report({"cam0": 40})  # 30.0 mm, every frame has a person
    assert regression_checks(r, BASELINE) == {
        "mpjpe_vs_baseline": True,
        "person_ratio_vs_baseline": True,
    }


def test_gate_fails_when_error_rises_more_than_allowed():
    r = report({"cam0": 40}) | {"mpjpe_median_mm": 39.0}  # +10.4 mm over baseline
    assert regression_checks(r, BASELINE)["mpjpe_vs_baseline"] is False


def test_one_lost_frame_in_two_hundred_is_not_a_regression():
    r = report({"cam0": 40}) | {"frames_sent": 200, "frames_with_person": 199}
    assert regression_checks(r, BASELINE)["person_ratio_vs_baseline"] is True


def test_gate_fails_when_frames_lose_the_person():
    r = report({"cam0": 40}) | {"frames_with_person": 90}
    assert regression_checks(r, BASELINE)["person_ratio_vs_baseline"] is False


def test_no_mpjpe_is_a_regression():
    r = report({"cam0": 40}) | {"mpjpe_median_mm": None}
    assert regression_checks(r, BASELINE)["mpjpe_vs_baseline"] is False


def test_no_baseline_for_a_level_means_no_gate():
    assert regression_checks(report({"cam0": 40}), None) == {}


def test_baseline_file_gives_the_level_and_the_allowed_rise():
    cfg = {
        "mpjpe_rise_mm_max": 10.0,
        "person_ratio_drop_max": 0.02,
        "levels": {"realistic": {"mpjpe_median_mm": 28.6, "person_frame_ratio": 1.0}},
    }
    assert baseline_for(cfg, "realistic") == BASELINE
    assert baseline_for(cfg, "draft") is None
    assert baseline_for(cfg, "realistic", "dim") is None  # dim light is allowed to be worse


# --- multi-person scenarios (MP3D-58) ---------------------------------------------------------

from posesim.scenario_checks import multi_checks  # noqa: E402

MULTI_TARGETS = {"mpjpe_median_mm_max": 80.0, "id_switches_max": 0, "node_fps_min": 10.0}


def multi_report(mpjpe=60.0, switches=0, cap_ms=None):
    cap_ms = cap_ms or {"cam0": 50.0, "cam1": 60.0}
    return {
        "multi": {"mpjpe_median_mm": mpjpe, "id_switches": switches},
        "stage_ms": {
            "nodes": {c: {"node_total_ms": {"median_ms": ms}} for c, ms in cap_ms.items()}
        },
    }


def test_a_multi_person_run_that_meets_every_target_passes():
    assert all(multi_checks(multi_report(), MULTI_TARGETS, ["cam0", "cam1"]).values())


def test_each_multi_person_target_fails_on_its_own():
    t, cams = MULTI_TARGETS, ["cam0", "cam1"]
    assert multi_checks(multi_report(mpjpe=95.0), t, cams) == {
        "mpjpe_median": False,
        "id_switches": True,
        "node_capacity": True,
    }
    assert multi_checks(multi_report(switches=1), t, cams)["id_switches"] is False
    assert (
        multi_checks(multi_report(cap_ms={"cam0": 50.0, "cam1": 150.0}), t, cams)["node_capacity"]
        is False
    )


def test_no_matched_people_fails_the_accuracy_check():
    assert (
        multi_checks(multi_report(mpjpe=None), MULTI_TARGETS, ["cam0", "cam1"])["mpjpe_median"]
        is False
    )


def test_a_node_that_never_reported_fails_capacity():
    assert (
        multi_checks(multi_report(), MULTI_TARGETS, ["cam0", "cam1", "cam2"])["node_capacity"]
        is False
    )
