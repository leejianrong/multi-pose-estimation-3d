"""Action labels as JSONL: one line per stretch of an activity (MP3D-46)."""

import json

from posesim.labels import read_jsonl, windows, write_jsonl


def labels(spec: str) -> dict[int, dict]:
    """'iiwwwa' -> frame labels: i idle, w walk, a wave."""
    names = {"i": "idle", "w": "walk", "a": "wave"}
    return {
        i: {"activity": names[c], "action": "wave" if c == "a" else None}
        for i, c in enumerate(spec)
    }


def test_windows_are_the_unbroken_stretches_with_their_times():
    w = windows(labels("iiwwwa"), fps=10)
    assert [(x["activity"], x["start_frame"], x["end_frame"]) for x in w] == [
        ("idle", 0, 1),
        ("walk", 2, 4),
        ("wave", 5, 5),
    ]
    assert w[1]["t_start"] == 0.2
    assert w[1]["t_end"] == 0.5  # end of the last frame in the window
    assert all(x["person"] == 0 for x in w)


def test_an_action_inside_an_activity_is_named():
    w = windows(labels("aa"), fps=10)
    assert w[0]["action"] == "wave"


def test_string_keys_from_json_work_and_gaps_split_a_window():
    lab = {str(k): v for k, v in labels("wwwww").items()}
    del lab["2"]  # a frame that was never labelled
    w = windows(lab, fps=10)
    assert [(x["start_frame"], x["end_frame"]) for x in w] == [(0, 1), (3, 4)]


def test_jsonl_round_trips_one_object_per_line(tmp_path):
    w = windows(labels("iiwwwa"), fps=10)
    path = tmp_path / "labels.jsonl"
    write_jsonl(path, w)
    lines = path.read_text().splitlines()
    assert len(lines) == 3
    assert json.loads(lines[0])["activity"] == "idle"
    assert read_jsonl(path) == w


def test_no_labels_give_an_empty_file(tmp_path):
    write_jsonl(tmp_path / "l.jsonl", windows({}, fps=10))
    assert (tmp_path / "l.jsonl").read_text() == ""
