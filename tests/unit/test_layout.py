"""A layout is the one file that describes a design: room, cameras, objects, speakers."""

import copy
import json
from pathlib import Path

import pytest

from posesim.layout import Layout, LayoutError, load, migrate_v1, save

ROOT = Path(__file__).resolve().parents[2]


def good() -> dict:
    return {
        "version": 2,
        "name": "test room",
        "room": {"size": [8.0, 6.0, 3.0]},
        "image": {"width": 640, "height": 480},
        "cameras": [
            {"id": "cam0", "position": [-3.6, -2.6, 2.8], "target": [0, 0, 0.9], "vfov_deg": 45},
            {"id": "cam1", "position": [3.6, -2.6, 2.8], "target": [0, 0, 0.9], "vfov_deg": 45},
        ],
        "objects": [
            {
                "id": "obj0",
                "seed": 11,
                "position": [-2.7, 1.2],
                "yaw_deg": 20,
                "size": [1.8, 0.9, 0.8],
                "waves": 3,
                "amplitude": 0.16,
                "color": "#2f6f8f",
            }
        ],
        "speakers": [{"id": "spk0", "position": [-3.5, 2.8, 1.0], "channel": "left"}],
    }


def test_round_trip_keeps_everything(tmp_path):
    path = tmp_path / "a.json"
    layout = Layout.model_validate(good())
    save(layout, path)
    assert load(path) == layout
    assert json.loads(path.read_text())["version"] == 2


def rejects(mutate, message: str, tmp_path):
    data = copy.deepcopy(good())
    mutate(data)
    path = tmp_path / "bad.json"
    path.write_text(json.dumps(data))
    with pytest.raises(LayoutError, match=message):
        load(path)


def test_malformed_json_is_named(tmp_path):
    path = tmp_path / "x.json"
    path.write_text("{not json")
    with pytest.raises(LayoutError, match="x.json.*not valid JSON"):
        load(path)


def test_missing_file_is_named(tmp_path):
    with pytest.raises(LayoutError, match="nope.json.*not found"):
        load(tmp_path / "nope.json")


def test_wrong_version_says_which_versions_load(tmp_path):
    rejects(lambda d: d.update(version=1), "version 1.*expected 2", tmp_path)


def test_a_camera_outside_the_room_is_rejected_by_name(tmp_path):
    rejects(
        lambda d: d["cameras"][0].update(position=[9, 0, 2]), "cam0.*outside the room", tmp_path
    )


def test_an_object_that_pokes_through_a_wall_is_rejected(tmp_path):
    rejects(
        lambda d: d["objects"][0].update(position=[-3.9, 0]), "obj0.*outside the room", tmp_path
    )


def test_one_camera_cannot_triangulate(tmp_path):
    rejects(lambda d: d.update(cameras=d["cameras"][:1]), "at least 2 cameras", tmp_path)


def test_duplicate_ids_are_rejected(tmp_path):
    rejects(lambda d: d["cameras"][1].update(id="cam0"), "duplicate.*cam0", tmp_path)


def test_a_camera_looking_at_itself_is_rejected(tmp_path):
    rejects(lambda d: d["cameras"][0].update(target=[-3.6, -2.6, 2.8]), "cam0.*target", tmp_path)


def test_bad_colour_and_size_are_rejected(tmp_path):
    rejects(lambda d: d["objects"][0].update(color="blue"), "color", tmp_path)
    rejects(lambda d: d["objects"][0].update(size=[1, 0, 1]), "size", tmp_path)


def test_unknown_fields_are_rejected_so_typos_do_not_pass(tmp_path):
    rejects(lambda d: d["cameras"][0].update(vfov=45), "vfov", tmp_path)


def test_error_message_names_the_field_path(tmp_path):
    rejects(lambda d: d["cameras"][1].update(vfov_deg=400), r"cameras\.1\.vfov_deg", tmp_path)


def test_the_checked_in_room_migrates_to_the_default_design():
    room = json.loads((ROOT / "config" / "room.json").read_text())
    objects = json.loads((ROOT / "config" / "objects.json").read_text())
    migrated = migrate_v1(room, objects, name="default")
    assert load(ROOT / "designs" / "default.json") == migrated
    assert [c.id for c in migrated.cameras] == ["cam0", "cam1", "cam2"]
    assert len(migrated.objects) == len(objects["objects"])
    assert migrated.speakers  # v1 had none; migration adds a left/right pair


def test_a_rippled_sculpture_needs_more_room_than_its_nominal_box():
    plain = Layout.model_validate(good()).objects[0].model_copy(update={"amplitude": 0.0})
    rippled = plain.model_copy(update={"amplitude": 0.3})
    assert rippled.half_extent[0] > plain.half_extent[0] * 1.4  # up to 1 + 1.6 * amplitude


def test_a_sculpture_whose_ripple_pokes_through_the_wall_is_rejected(tmp_path):
    def big_ripple(d):
        d["objects"][0].update(position=[-3.0, 1.2], amplitude=0.4, size=[1.8, 0.9, 0.8], yaw_deg=0)

    rejects(big_ripple, "obj0.*extends outside the room", tmp_path)
