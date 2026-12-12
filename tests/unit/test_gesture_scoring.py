"""Precision and recall of detected gestures against the sim's labels (MP3D-49)."""

import pytest

from posesim.gesture_scoring import check_targets, score_events
from posesim.messages import GestureEvent


def ev(gesture, t, phase="trigger", frame=0):
    return GestureEvent(person=0, gesture=gesture, phase=phase, frame_id=frame, t=t)


def win(activity, t0, t1):
    return {"person": 0, "activity": activity, "action": activity, "t_start": t0, "t_end": t1}


LIMITS = {"early_s": 0.2, "late_s": 1.0}


def test_a_detection_inside_its_label_window_is_a_hit():
    s = score_events([ev("wave", 5.0)], [win("wave", 4.0, 7.0)], ["wave"], LIMITS)
    assert s["wave"] == {
        "tp": 1,
        "fp": 0,
        "fn": 0,
        "precision": 1.0,
        "recall": 1.0,
        "late_s": [1.0],
    }


def test_latency_is_measured_from_the_start_of_the_window():
    s = score_events([ev("wave", 4.6)], [win("wave", 4.0, 7.0)], ["wave"], LIMITS)
    assert s["wave"]["late_s"] == [pytest.approx(0.6)]


def test_a_detection_just_after_the_window_still_counts_within_the_allowed_lag():
    assert (
        score_events([ev("punch", 5.8)], [win("punch", 5.0, 5.9)], ["punch"], LIMITS)["punch"]["tp"]
        == 1
    )
    assert (
        score_events([ev("punch", 7.5)], [win("punch", 5.0, 5.9)], ["punch"], LIMITS)["punch"]["fp"]
        == 1
    )


def test_a_miss_is_a_false_negative_and_a_stray_event_a_false_positive():
    s = score_events([ev("wave", 20.0)], [win("wave", 4.0, 7.0)], ["wave"], LIMITS)["wave"]
    assert (s["tp"], s["fp"], s["fn"]) == (0, 1, 1)
    assert s["precision"] == 0.0 and s["recall"] == 0.0


def test_two_detections_in_one_window_are_one_hit_and_one_false_positive():
    s = score_events([ev("wave", 4.5), ev("wave", 5.5)], [win("wave", 4.0, 7.0)], ["wave"], LIMITS)[
        "wave"
    ]
    assert (s["tp"], s["fp"], s["fn"]) == (1, 1, 0)


def test_postures_are_matched_on_their_start_events_only():
    events = [ev("crouch", 4.7, "start"), ev("crouch", 7.9, "end"), ev("sit", 12.0, "start")]
    s = score_events(
        events, [win("crouch", 4.0, 7.0), win("sit", 11.0, 15.0)], ["crouch", "sit"], LIMITS
    )
    assert s["crouch"]["tp"] == 1 and s["crouch"]["fp"] == 0
    assert s["sit"]["tp"] == 1


def test_a_gesture_never_performed_and_never_detected_has_no_score():
    s = score_events([], [], ["jump"], LIMITS)["jump"]
    assert s["precision"] is None and s["recall"] is None


def test_other_activities_make_detections_false_positives():
    s = score_events(
        [ev("wave", 9.0)], [win("dance", 8.0, 13.0), win("wave", 1.0, 4.0)], ["wave"], LIMITS
    )["wave"]
    assert (s["tp"], s["fp"], s["fn"]) == (0, 1, 1)


def test_check_targets_names_every_gesture_that_misses():
    scores = {
        "wave": {"precision": 1.0, "recall": 1.0},
        "punch": {"precision": 0.5, "recall": 1.0},
        "jump": {"precision": 1.0, "recall": 0.67},
        "sit": {"precision": None, "recall": None},
    }
    checks, failures = check_targets(scores, {"precision": 0.9, "recall": 0.9})
    assert checks["wave"] is True and checks["punch"] is False and checks["jump"] is False
    assert failures == ["punch: precision 0.50 < 0.90", "jump: recall 0.67 < 0.90"]
    assert "sit" not in checks  # nothing to judge
