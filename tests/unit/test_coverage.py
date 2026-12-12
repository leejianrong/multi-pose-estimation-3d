"""Calibration comes from the layout, and the rig is checked for blind spots before it is used."""

import json
from pathlib import Path

import numpy as np

from posesim import calibration
from posesim.coverage import coverage, layout_to_calibrations
from posesim.layout import Layout, load

ROOT = Path(__file__).resolve().parents[2]


def with_cameras(cams: list[dict], size=(8.0, 6.0, 3.0)) -> Layout:
    return Layout.model_validate(
        {
            "version": 2,
            "name": "t",
            "room": {"size": size},
            "image": {"width": 640, "height": 480},
            "cameras": cams,
        }
    )


def cam(i: str, pos, target, fov=45) -> dict:
    return {"id": i, "position": pos, "target": target, "vfov_deg": fov}


def test_calibrations_match_the_checked_in_files():
    layout = load(ROOT / "designs" / "default.json")
    for c in layout_to_calibrations(layout):
        on_disk = calibration.load(ROOT / "calibration" / f"{c.id}.json")
        assert c == on_disk


def test_moving_a_camera_moves_its_calibration():
    a = with_cameras([cam("a", [-3, -2, 2.5], [0, 0, 1]), cam("b", [3, -2, 2.5], [0, 0, 1])])
    b = with_cameras([cam("a", [-3, -2, 2.5], [0, 0, 1]), cam("b", [3, 2, 2.5], [0, 0, 1])])
    ca, cb = layout_to_calibrations(a)[1], layout_to_calibrations(b)[1]
    assert np.allclose(ca.center, [3, -2, 2.5])
    assert np.allclose(cb.center, [3, 2, 2.5])
    assert ca != cb


def test_the_default_rig_covers_where_people_walk_but_not_the_whole_floor():
    layout = load(ROOT / "designs" / "default.json")
    whole = coverage(layout)
    assert 0.3 < whole.covered_fraction < 0.6  # the cameras all aim at the middle
    report = coverage(layout, region=(-1.5, -1.5, 1.5, 1.5))  # the avatar walks a 1.3 m circle
    assert report.uncovered_area_m2 == 0.0
    assert report.covered_fraction == 1.0


def test_two_cameras_staring_at_one_corner_leave_a_blind_area():
    layout = with_cameras(
        [cam("a", [-3.5, -2.5, 2.5], [-3, -2, 1], 30), cam("b", [-3.5, -2.0, 2.5], [-3, -2, 1], 30)]
    )
    report = coverage(layout)
    assert report.covered_fraction < 0.2
    assert report.uncovered_area_m2 > 30
    assert "uncovered" in report.summary()


def test_a_floor_spot_seen_by_only_one_camera_counts_as_uncovered():
    # b looks away from most of the room: spots only a sees are not enough to triangulate
    layout = with_cameras(
        [cam("a", [-3, -2, 2.5], [0, 0, 1], 70), cam("b", [3, 2.8, 2.5], [4, 3, 1], 30)]
    )
    report = coverage(layout)
    assert report.uncovered_area_m2 > 10
    assert report.min_cameras == 0 or report.min_cameras == 1


def test_blind_regions_are_reported_as_boxes_in_room_metres():
    layout = with_cameras(
        [cam("a", [-3.5, -2.5, 2.5], [-3, -2, 1], 30), cam("b", [-3.5, -2.0, 2.5], [-3, -2, 1], 30)]
    )
    report = coverage(layout)
    x0, y0, x1, y1 = report.blind_box
    assert -4 <= x0 < x1 <= 4 and -3 <= y0 < y1 <= 3
    assert x1 > 3  # the far side of the room is unseen


def test_a_taller_requirement_is_stricter():
    layout = load(ROOT / "designs" / "default.json")
    loose = coverage(layout, heights_m=(0.1,))
    strict = coverage(layout, heights_m=(0.1, 0.9, 1.7, 2.4))
    assert strict.covered_fraction <= loose.covered_fraction


def test_report_serialises_to_json():
    json.dumps(coverage(load(ROOT / "designs" / "default.json")).to_dict())
