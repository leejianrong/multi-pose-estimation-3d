"""The setup session: take edits from the editor, keep the last valid layout, report problems."""

import copy
import json
from pathlib import Path

from posesim.design_session import DesignSession
from posesim.layout import load

ROOT = Path(__file__).resolve().parents[2]


def session() -> DesignSession:
    return DesignSession(load(ROOT / "designs" / "default.json"))


def test_a_valid_edit_is_applied_and_coverage_follows():
    s = session()
    before = s.coverage["counts"]
    data = copy.deepcopy(s.layout.model_dump(mode="json"))
    data["cameras"][2]["position"] = [0.0, 2.9, 2.6]
    data["cameras"][2]["target"] = [0.0, -2.0, 0.9]  # swing the camera to cover the front
    assert s.apply(data) is True
    assert s.errors == []
    assert s.layout.cameras[2].target == (0.0, -2.0, 0.9)
    assert s.coverage["counts"] != before


def test_an_invalid_edit_keeps_the_last_good_layout_and_says_why():
    s = session()
    good = s.layout
    data = copy.deepcopy(good.model_dump(mode="json"))
    data["cameras"][0]["position"] = [99.0, 0.0, 2.0]
    assert s.apply(data) is False
    assert s.layout == good
    assert any("cam0" in e and "outside the room" in e for e in s.errors)


def test_garbage_from_the_browser_is_reported_not_raised():
    s = session()
    assert s.apply({"nonsense": 1}) is False
    assert s.errors


def test_save_writes_a_loadable_design_and_names_it(tmp_path):
    s = DesignSession(load(ROOT / "designs" / "default.json"), designs_dir=tmp_path)
    path = s.save("My Room 1")
    assert path.name == "my-room-1.json"
    assert load(path).name == "My Room 1"


def test_save_refuses_names_that_are_not_a_file_name(tmp_path):
    s = DesignSession(load(ROOT / "designs" / "default.json"), designs_dir=tmp_path)
    for bad in ("", "   ", "../evil", "a/b"):
        assert s.save(bad) is None
        assert s.errors
    assert not list(tmp_path.iterdir())


def test_coverage_is_json_serialisable_for_the_browser():
    json.dumps(session().coverage)


def test_the_built_in_default_design_cannot_be_overwritten(tmp_path):
    s = DesignSession(load(ROOT / "designs" / "default.json"), designs_dir=tmp_path)
    assert s.save("default") is None
    assert s.save("Default") is None
    assert any("built-in" in e for e in s.errors)
    assert not list(tmp_path.iterdir())


def one_object(s: DesignSession) -> dict:
    return copy.deepcopy(s.layout.model_dump(mode="json")["objects"][0])


def test_updating_an_object_changes_it_and_keeps_the_rest():
    s = session()
    obj = one_object(s)
    obj.update(seed=99, waves=5, amplitude=0.3, color="#112233", material="metal")
    assert s.update_object(obj["id"], obj) is True
    got = next(o for o in s.layout.objects if o.id == obj["id"])
    assert (got.seed, got.waves, got.material, got.color) == (99, 5, "metal", "#112233")
    assert len(s.layout.objects) == 3


def test_growing_an_object_pushes_it_back_inside_the_room_instead_of_failing():
    s = session()
    obj = one_object(s)  # obj0 sits near the left wall
    obj["size"] = [3.5, 2.5, 1.0]
    assert s.update_object(obj["id"], obj) is True
    got = next(o for o in s.layout.objects if o.id == obj["id"])
    hx, hy = got.half_extent
    assert abs(got.position[0]) + hx <= s.layout.room.size[0] / 2 + 1e-9
    assert abs(got.position[1]) + hy <= s.layout.room.size[1] / 2 + 1e-9


def test_an_object_too_big_for_the_room_is_refused_with_a_reason():
    s = session()
    obj = one_object(s)
    obj["size"] = [20.0, 20.0, 1.0]
    assert s.update_object(obj["id"], obj) is False
    assert s.errors


def test_updating_an_unknown_object_is_reported():
    s = session()
    assert s.update_object("nope", one_object(s)) is False
    assert any("nope" in e for e in s.errors)


def test_a_designed_object_survives_save_and_load(tmp_path):
    s = DesignSession(load(ROOT / "designs" / "default.json"), designs_dir=tmp_path)
    obj = one_object(s)
    obj.update(seed=5, material="matte")
    s.update_object(obj["id"], obj)
    path = s.save("designed")
    assert path is not None
    again = next(o for o in load(path).objects if o.id == obj["id"])
    assert (again.seed, again.material) == (5, "matte")


def test_a_partial_update_changes_only_those_fields_and_keeps_position_and_yaw():
    s = session()
    before = next(o for o in s.layout.objects if o.id == "obj0")
    assert s.update_object("obj0", {"material": "metal", "waves": 6}) is True
    after = next(o for o in s.layout.objects if o.id == "obj0")
    assert (after.material, after.waves) == ("metal", 6)
    assert (after.position, after.yaw_deg, after.size) == (
        before.position,
        before.yaw_deg,
        before.size,
    )
