"""The open periods of the sensors and the alarm states, drawn on the home page."""

from custom_components.alarmo_plus.activity import (
    MAX_PULSES,
    MERGE_PARTS,
    open_periods,
    state_periods,
)


def test_open_periods_of_a_door():
    """Each opening is a period; one still open has no end."""
    items = [("off", 0), ("on", 100), ("off", 160), ("on", 500)]
    assert open_periods(items, 0, 1000) == [[100, 160, 1], [500, None, 1]]


def test_open_at_the_start_is_not_a_detection():
    """A sensor already open when the period starts: drawn but not counted."""
    items = [("on", -50), ("off", 30), ("on", 400), ("off", 420)]
    assert open_periods(items, 0, 1000) == [[0, 30, 0], [400, 420, 1]]


def test_unavailable_closes_a_period():
    """Only open counts as open; unavailable ends the period."""
    items = [("off", 0), ("on", 100), ("unavailable", 200), ("on", 300)]
    assert open_periods(items, 0, 1000) == [[100, 200, 1], [300, None, 1]]


def test_close_pulses_are_merged():
    """Detections closer than a fraction of the period become one pulse."""
    span = MERGE_PARTS * 10  # merged when the gap is under 10 s
    items = [("off", 0), ("on", 100), ("off", 102), ("on", 105), ("off", 107)]
    items += [("on", 500), ("off", 510)]
    assert open_periods(items, 0, span) == [[100, 107, 2], [500, 510, 1]]


def test_alarm_state_periods():
    """One period per state; unknown and unavailable leave a gap."""
    items = [
        ("disarmed", -100),
        ("arming", 50),
        ("armed_away", 80),
        ("armed_away", 90),
        ("unavailable", 300),
        ("disarmed", 400),
    ]
    assert state_periods(items, 0) == [
        [0, 50, "disarmed"],
        [50, 80, "arming"],
        [80, 300, "armed_away"],
        [400, None, "disarmed"],
    ]


def test_a_very_busy_sensor_stays_light():
    """Never more than MAX_PULSES pulses, however busy the sensor."""
    items = []
    for i in range(MAX_PULSES * 3):
        items += [("on", i * 100 + 50), ("off", i * 100 + 80)]
    periods = open_periods(items, 0, MAX_PULSES * 300)
    assert len(periods) <= MAX_PULSES
    assert sum(p[2] for p in periods) == MAX_PULSES * 3
