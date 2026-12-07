from posesim.scenario_checks import evaluate, node_capacity_fps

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
