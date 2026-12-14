import json

from posesim.track_color import CONFIG, palette, track_color


def test_the_same_id_always_has_the_same_colour():
    assert [track_color(i) for i in range(10)] == [track_color(i) for i in range(10)]


def test_the_first_people_get_different_colours():
    first = [track_color(i) for i in range(len(palette()))]
    assert len(set(first)) == len(first)


def test_it_is_the_palette_in_the_config_that_the_browser_also_reads():
    assert palette() == tuple(json.loads(CONFIG.read_text())["track_palette"])
    assert track_color(1) == palette()[1]


def test_ids_beyond_the_palette_wrap_and_negative_ids_work():
    n = len(palette())
    assert track_color(n) == track_color(0)
    assert track_color(-1) == track_color(n - 1)
