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
