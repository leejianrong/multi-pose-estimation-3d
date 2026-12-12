"""Layout to calibration, and a blind-spot check for the camera rig (MP3D-32).

A floor spot is covered when at least two cameras see a standing person there: every probe
height (feet, hips, shoulders by default) must project inside the image, in front of the camera.
Occlusion by sculptures is not modelled, so this is a best case.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from .calibration import Calibration, look_at
from .layout import Layout

PROBE_HEIGHTS_M = (0.1, 0.9, 1.7)  # feet, hips, shoulders and head of an adult
MARGIN_PX = 10  # a joint right on the image edge is not usable
MIN_CAMERAS = 2  # triangulation needs two views


def layout_to_calibrations(layout: Layout) -> list[Calibration]:
    return [
        look_at(
            c.id,
            c.position,
            c.target,
            c.vfov_deg,
            layout.image.width,
            layout.image.height,
            c.dist,
        )
        for c in layout.cameras
    ]


@dataclass
class CoverageReport:
    step_m: float
    xs: np.ndarray  # cell centres, metres
    ys: np.ndarray
    counts: np.ndarray  # cameras seeing each cell, shape (len(ys), len(xs))
    evaluated: np.ndarray  # cells inside the region being judged (all of the floor by default)

    @property
    def covered(self) -> np.ndarray:
        return self.counts >= MIN_CAMERAS

    @property
    def blind(self) -> np.ndarray:
        return self.evaluated & ~self.covered

    @property
    def covered_fraction(self) -> float:
        return float(self.covered[self.evaluated].mean())

    @property
    def uncovered_area_m2(self) -> float:
        return round(float(self.blind.sum()) * self.step_m**2, 3)

    @property
    def min_cameras(self) -> int:
        return int(self.counts[self.evaluated].min())

    @property
    def blind_box(self) -> tuple[float, float, float, float]:
        """Bounding box (x0, y0, x1, y1) of all blind cells, or zeros when there are none."""
        ys, xs = np.nonzero(self.blind)
        if len(xs) == 0:
            return (0.0, 0.0, 0.0, 0.0)
        h = self.step_m / 2
        return (
            float(self.xs[xs.min()] - h),
            float(self.ys[ys.min()] - h),
            float(self.xs[xs.max()] + h),
            float(self.ys[ys.max()] + h),
        )

    def summary(self) -> str:
        if self.uncovered_area_m2 == 0:
            return f"every floor spot is seen by at least {MIN_CAMERAS} cameras"
        x0, y0, x1, y1 = self.blind_box
        return (
            f"{self.uncovered_area_m2:.1f} m2 uncovered "
            f"({1 - self.covered_fraction:.0%} of the area checked), "
            f"within x {x0:.1f} to {x1:.1f}, y {y0:.1f} to {y1:.1f} m"
        )

    def to_dict(self) -> dict:
        return {
            "step_m": self.step_m,
            "covered_fraction": self.covered_fraction,
            "uncovered_area_m2": self.uncovered_area_m2,
            "blind_box": list(self.blind_box),
            "counts": self.counts.tolist(),
            "evaluated": self.evaluated.tolist(),
            "xs": self.xs.tolist(),
            "ys": self.ys.tolist(),
        }


def _sees(calib: Calibration, pts: np.ndarray) -> np.ndarray:
    cam = (calib.R_np @ pts.T).T + calib.t_np
    in_front = cam[:, 2] > 0.1
    px = calib.project(pts)
    return (
        in_front
        & (px[:, 0] >= MARGIN_PX)
        & (px[:, 0] <= calib.width - MARGIN_PX)
        & (px[:, 1] >= MARGIN_PX)
        & (px[:, 1] <= calib.height - MARGIN_PX)
    )


def coverage(
    layout: Layout,
    step_m: float = 0.25,
    heights_m: tuple[float, ...] = PROBE_HEIGHTS_M,
    calibrations: list[Calibration] | None = None,
    region: tuple[float, float, float, float] | None = None,
) -> CoverageReport:
    """Count the cameras that see a standing person at each floor cell.

    `region` (x0, y0, x1, y1, metres) limits which cells are judged, for example where people
    are expected to walk; the default is the whole floor.
    """
    calibs = calibrations or layout_to_calibrations(layout)
    w, d, _ = layout.room.size
    xs = np.arange(-w / 2 + step_m / 2, w / 2, step_m)
    ys = np.arange(-d / 2 + step_m / 2, d / 2, step_m)
    gx, gy = np.meshgrid(xs, ys)
    counts = np.zeros(gx.shape, dtype=int)
    for c in calibs:
        seen = np.ones(gx.size, dtype=bool)
        for z in heights_m:
            pts = np.column_stack([gx.ravel(), gy.ravel(), np.full(gx.size, z)])
            seen &= _sees(c, pts)
        counts += seen.reshape(gx.shape)
    if region is None:
        evaluated = np.ones(gx.shape, dtype=bool)
    else:
        x0, y0, x1, y1 = region
        evaluated = (gx >= x0) & (gx <= x1) & (gy >= y0) & (gy <= y1)
        if not evaluated.any():
            raise ValueError(f"region {region} contains no floor cells")
    return CoverageReport(step_m, xs, ys, counts, evaluated)
