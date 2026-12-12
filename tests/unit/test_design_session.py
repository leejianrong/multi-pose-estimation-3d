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
