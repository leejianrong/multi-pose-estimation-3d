"""Write calibration/<cam>.json from a design (ADR-0003, MP3D-32) and report camera coverage.

uv run python scripts/make_calibration.py [--design designs/default.json] [--out calibration]
"""

from __future__ import annotations

import argparse
from pathlib import Path

from posesim.calibration import save
from posesim.coverage import coverage, layout_to_calibrations
from posesim.layout import load

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--design", type=Path, default=ROOT / "designs" / "default.json")
    ap.add_argument("--out", type=Path, default=ROOT / "calibration")
    args = ap.parse_args()
    layout = load(args.design)
    args.out.mkdir(parents=True, exist_ok=True)
    for calib in layout_to_calibrations(layout):
        save(calib, args.out / f"{calib.id}.json")
        print("wrote", calib.id)
    print("coverage:", coverage(layout).summary())


if __name__ == "__main__":
    main()
