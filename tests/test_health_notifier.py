"""Tests for the notifications about the sensor health."""

import time
from types import SimpleNamespace
from datetime import datetime

from custom_components.alarmo_plus.rhythm import (
    HOUR,
    STRIP_BUCKETS,
    BUCKET_SECONDS,
    RhythmTracker,
)
from custom_components.alarmo_plus.health_notifier import (
    kind_of,
    in_quiet_hours,
    settings_with_defaults,
)


def test_kind_of_problem():
    """Battery problems are their own kind, the rest follows the status."""
    assert kind_of({"status": "check", "reason": "battery_low"}) == "battery"
    assert kind_of({"status": "failed", "reason": "battery_low"}) == "battery"
    assert kind_of({"status": "failed", "reason": "unavailable"}) == "failed"
    assert kind_of({"status": "check", "reason": "silent"}) == "check"


def test_quiet_hours_across_midnight():
    """22:00 to 07:30 is quiet at night and not during the day."""
    quiet = {"enabled": True, "start": "22:00", "end": "07:30"}
    at = lambda h, m: datetime(2026, 1, 1, h, m)  # noqa: E731
    assert in_quiet_hours(quiet, at(23, 0))
    assert in_quiet_hours(quiet, at(3, 0))
    assert in_quiet_hours(quiet, at(7, 29))
    assert not in_quiet_hours(quiet, at(7, 30))
    assert not in_quiet_hours(quiet, at(12, 0))
    assert not in_quiet_hours({**quiet, "enabled": False}, at(23, 0))
    assert not in_quiet_hours({**quiet, "end": "22:00"}, at(23, 0))


def test_quiet_hours_same_day():
    """A window inside one day works too."""
    quiet = {"enabled": True, "start": "13:00", "end": "15:00"}
    assert in_quiet_hours(quiet, datetime(2026, 1, 1, 14, 0))
    assert not in_quiet_hours(quiet, datetime(2026, 1, 1, 16, 0))


def test_settings_defaults_and_partial_levels():
    """Missing settings take their default, partial levels are completed."""
    settings = settings_with_defaults({"levels": {"check": "off"}})
    assert settings["levels"] == {"failed": "now", "check": "off", "battery": "daily"}
    assert settings["targets"] == []
    assert settings["quiet"]["enabled"] is True


def _tracker():
    tracker = RhythmTracker.__new__(RhythmTracker)
    tracker.hass = SimpleNamespace()
    tracker._buckets = {}
    tracker._alive = set()
    tracker._since = {}
    return tracker


def test_strip_counts_reports_and_marks_downtime():
    """Windows with reports count them, windows without are 0 or unknown."""
    now = time.time()
    current = int(now // BUCKET_SECONDS)
    tracker = _tracker()
    tracker._since["dev"] = now - 30 * 24 * HOUR
    tracker._count("dev", now)
    tracker._count("dev", now)
    tracker._count("dev", now - 4 * HOUR)
    tracker._alive = {current - 1, current - 3, current}

    strip = tracker.strip("dev", now)
    assert len(strip) == STRIP_BUCKETS
    assert strip[-1] == 2
    assert strip[-2] == 0  # running, nothing reported: silence
    assert strip[-3] == 1
    assert strip[-5] is None  # not running: no data


def test_strip_before_the_device_was_followed():
    """Windows before the device was followed have no data."""
    now = time.time()
    tracker = _tracker()
    tracker._since["dev"] = now - 5 * HOUR
    tracker._alive = set(
        range(int(now // BUCKET_SECONDS) - 100, int(now // BUCKET_SECONDS) + 1)
    )
    strip = tracker.strip("dev", now)
    assert strip[0] is None
    assert strip[-1] == 0


def test_history_fills_strip_and_rhythm():
    """The past days read from the history give a strip and a typical gap."""
    # end of a window, so that the window under test is always complete whatever the time of the day
    now = (int(time.time() // BUCKET_SECONDS) + 1) * BUCKET_SECONDS - 60
    tracker = _tracker()
    tracker._started = now
    tracker._last = {}
    tracker._gaps = {}
    start = now - 7 * 24 * HOUR
    # a report every 30 min for the last two days, two entities reporting together
    stamps = [now - 3 * HOUR - i * 1800 for i in range(96)]
    tracker._merge_history({"dev": stamps + [s + 2 for s in stamps]}, start)

    assert tracker.typical_gap("dev") == 1800
    assert tracker._since["dev"] == start
    strip = tracker.strip("dev", now)
    assert strip[-3] == 4  # four reports in a window of two hours
    assert strip[0] is None  # nothing recorded that day: no data
    assert tracker._last["dev"] > now - 4 * HOUR
