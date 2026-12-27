"""Tests for the random choice of the recorded day to replay."""

import itertools
from datetime import UTC, date, datetime, timedelta

from custom_components.alarmo_plus.variety import (
    DayPicker,
    complete_days,
    state_before_day,
)

DAYS = [date(2026, 12, 1) + timedelta(days=i) for i in range(14)]


def test_choice_is_stable_for_a_given_day():
    """Asking twice for the same day gives the same recorded day."""
    picker = DayPicker(DAYS)
    day = date(2027, 1, 5)
    assert picker.source_for(day) == picker.source_for(day)


def test_never_the_same_recorded_day_twice_in_a_row():
    """Two following days never replay the same recorded day."""
    picker = DayPicker(DAYS)
    plan = [picker.source_for(date(2027, 1, 1) + timedelta(days=i)) for i in range(80)]
    assert all(a != b for a, b in itertools.pairwise(plan))


def test_a_weekday_is_not_always_the_same_recorded_day():
    """Every Thursday does not replay the same day, like it would with an offset."""
    picker = DayPicker(DAYS)
    thursdays = []
    for i in range(120):
        day = date(2027, 1, 1) + timedelta(days=i)
        source = picker.source_for(day)
        if day.weekday() == 3:
            thursdays.append(source)
    assert len(set(thursdays)) > 2


def test_weekend_and_working_days_keep_their_type():
    """A weekend day replays a weekend day, a working day a working day."""
    picker = DayPicker(DAYS)
    for i in range(60):
        day = date(2027, 1, 1) + timedelta(days=i)
        source = picker.source_for(day)
        assert (source.weekday() >= 5) == (day.weekday() >= 5)


def test_any_day_when_the_type_is_ignored():
    """Without day type matching every recorded day can be used."""
    picker = DayPicker(DAYS, same_day_type=False)
    types = {
        picker.source_for(date(2027, 1, 4) + timedelta(days=7 * i)).weekday() >= 5
        for i in range(60)
    }
    assert types == {True, False}


def test_complete_days_leave_out_the_partial_first_and_last_day():
    """Only days recorded from midnight to midnight are used."""
    start = datetime(2026, 12, 20, 12, 0, tzinfo=UTC)
    end = datetime(2026, 12, 27, 12, 0, tzinfo=UTC)
    days = complete_days(start, end)
    assert days[0] == date(2026, 12, 21)
    assert days[-1] == date(2026, 12, 26)
    assert len(days) == 6


def test_state_before_a_day():
    """The state at the start of a recorded day is the last one before it."""

    class S:
        def __init__(self, hour_offset, name):
            self.last_updated = datetime(2026, 12, 21, 12, tzinfo=UTC) + timedelta(
                hours=hour_offset
            )
            self.state = name

    states = [S(0, "a"), S(20, "b"), S(30, "c")]  # 12:00, 08:00+1d, 18:00+1d
    assert state_before_day(states, date(2026, 12, 22)).state == "a"
    assert state_before_day(states, date(2026, 12, 21)) is None
