"""Pass/fail checks for a headless scenario report (out of the script so they can be tested)."""

from __future__ import annotations

from typing import Any


def node_capacity_fps(report: dict[str, Any]) -> dict[str, float]:
    """What each node could sustain if frames arrived fast enough: 1000 / median node time.

    This does not depend on how fast the browser can render and send frames, which is what limits
    end-to-end throughput (`send_fps`, `node_fps`) on a machine without a GPU.
    """
    return {
        cam: 1000 / st["node_total_ms"]["median_ms"]
        for cam, st in report["stage_ms"]["nodes"].items()
        if "node_total_ms" in st
    }


def evaluate(report: dict[str, Any], targets: dict[str, float], cams: list[str]) -> dict[str, bool]:
    """The V1 checks. `node_capacity` needs every camera in `cams` to have reported."""
    ratio = report["frames_with_person"] / max(1, report["frames_sent"])
    capacity = node_capacity_fps(report)
    mpjpe = report["mpjpe_median_mm"]
    return {
        "mpjpe_median": mpjpe is not None and mpjpe <= targets["mpjpe_median_mm_max"],
        "person_frame_ratio": ratio >= targets["person_frame_ratio_min"],
        "node_capacity": all(capacity.get(c, 0.0) >= targets["node_fps_min"] for c in cams),
    }


def regression_checks(report: dict[str, Any], baseline: dict[str, float] | None) -> dict[str, bool]:
    """Fail if error rose more than `mpjpe_rise_mm_max` over the stored baseline, or the share
    of frames with a person dropped by more than `person_ratio_drop_max`.

    No baseline for this render level means no gate (an empty result).
    """
    if baseline is None:
        return {}
    ratio = report["frames_with_person"] / max(1, report["frames_sent"])
    mpjpe = report["mpjpe_median_mm"]
    return {
        "mpjpe_vs_baseline": mpjpe is not None
        and mpjpe <= baseline["mpjpe_median_mm"] + baseline["mpjpe_rise_mm_max"],
        "person_ratio_vs_baseline": ratio
        >= baseline["person_frame_ratio"] - baseline["person_ratio_drop_max"],
    }


def baseline_for(
    cfg: dict[str, Any], quality: str, condition: str = "baseline"
) -> dict[str, float] | None:
    """The stored baseline for a render level, or None for other conditions and unknown levels."""
    level = cfg["levels"].get(quality)
    if level is None or condition != "baseline":
        return None
    return {
        **level,
        "mpjpe_rise_mm_max": cfg["mpjpe_rise_mm_max"],
        "person_ratio_drop_max": cfg["person_ratio_drop_max"],
    }


def multi_checks(
    report: dict[str, Any], targets: dict[str, float], cams: list[str]
) -> dict[str, bool]:
    """The multi-person checks (MP3D-58): matched MPJPE, no ID switches, node capacity.

    `report["multi"]` is score_multi's result. A node that never reported fails capacity.
    """
    multi = report["multi"]
    capacity = node_capacity_fps(report)
    mpjpe = multi["mpjpe_median_mm"]
    return {
        "mpjpe_median": mpjpe is not None and mpjpe <= targets["mpjpe_median_mm_max"],
        "id_switches": multi["id_switches"] <= targets["id_switches_max"],
        "node_capacity": all(capacity.get(c, 0.0) >= targets["node_fps_min"] for c in cams),
    }
