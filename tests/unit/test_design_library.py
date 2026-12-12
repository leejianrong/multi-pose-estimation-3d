"""The design library: list, duplicate, rename, delete, thumbnail (files in the designs folder)."""

import shutil
from pathlib import Path

import pytest

from posesim.design_library import DesignLibrary, LibraryError, thumbnail_svg
from posesim.layout import load

ROOT = Path(__file__).resolve().parents[2]


@pytest.fixture
def lib(tmp_path):
    shutil.copy(ROOT / "designs" / "default.json", tmp_path / "default.json")
    return DesignLibrary(tmp_path)


def test_lists_designs_with_a_summary(lib):
    (entry,) = lib.entries()
    assert (entry.stem, entry.name) == ("default", "default")
    assert (entry.cameras, entry.objects, entry.speakers) == (3, 3, 2)
    assert entry.builtin is True


def test_duplicate_makes_a_new_named_copy_and_it_persists(lib, tmp_path):
    stem = lib.duplicate("default", "Studio A")
    assert stem == "studio-a"
    assert load(tmp_path / "studio-a.json").name == "Studio A"
    assert [e.stem for e in DesignLibrary(tmp_path).entries()] == [
        "default",
        "studio-a",
    ]  # a fresh start sees it


def test_a_duplicate_cannot_take_an_existing_or_bad_name(lib):
    lib.duplicate("default", "Studio A")
    with pytest.raises(LibraryError, match="already"):
        lib.duplicate("default", "studio a")
    with pytest.raises(LibraryError, match="name is"):
        lib.duplicate("default", "../evil")
    with pytest.raises(LibraryError, match="built-in"):
        lib.duplicate("default", "Default")


def test_rename_moves_the_file_and_the_name_inside_it(lib, tmp_path):
    lib.duplicate("default", "Studio A")
    assert lib.rename("studio-a", "Studio B") == "studio-b"
    assert not (tmp_path / "studio-a.json").exists()
    assert load(tmp_path / "studio-b.json").name == "Studio B"


def test_the_built_in_design_cannot_be_renamed_or_deleted(lib):
    with pytest.raises(LibraryError, match="built-in"):
        lib.rename("default", "Other")
    with pytest.raises(LibraryError, match="built-in"):
        lib.delete("default")


def test_delete_removes_the_file(lib, tmp_path):
    lib.duplicate("default", "Studio A")
    lib.delete("studio-a")
    assert not (tmp_path / "studio-a.json").exists()
    with pytest.raises(LibraryError, match="no design"):
        lib.delete("studio-a")


def test_a_stem_cannot_escape_the_folder(lib):
    with pytest.raises(LibraryError, match="no design"):
        lib.delete("../default")


def test_a_broken_file_is_listed_as_broken_not_a_crash(lib, tmp_path):
    (tmp_path / "oops.json").write_text("{not json")
    broken = next(e for e in lib.entries() if e.stem == "oops")
    assert broken.error


def test_thumbnail_is_a_top_down_svg_with_the_room_cameras_objects_and_speakers():
    svg = thumbnail_svg(load(ROOT / "designs" / "default.json"))
    assert svg.startswith("<svg") and "</svg>" in svg
    assert svg.count('data-kind="camera"') == 3
    assert svg.count('data-kind="object"') == 3
    assert svg.count('data-kind="speaker"') == 2
    assert "#" in svg  # object colours
