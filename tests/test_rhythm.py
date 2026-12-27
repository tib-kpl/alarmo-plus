"""Tests for the learned reporting rhythm of devices."""

import time
from types import SimpleNamespace

from custom_components.alarmo_plus.rhythm import (
    DAY,
    HOUR,
    RhythmTracker,
)


def _tracker(last_ago, gaps=None):
    hass = SimpleNamespace()
    tracker = RhythmTracker.__new__(RhythmTracker)
    tracker.hass = hass
    now = time.time()
    tracker._started = now - 30 * DAY  # Home Assistant was up for a long time
    tracker._last = {"dev": now - last_ago}
    tracker._gaps = {"dev": gaps or []}
    tracker._since = {"dev": now - 30 * DAY}
    tracker._entity_keys = {}
    return tracker


def test_learned_rhythm_thresholds():
    """A device reporting every 30 min is flagged when it stays silent."""
    gaps = [1800] * 10
    assert _tracker(40 * 60, gaps).evaluate("dev") is None
    assert _tracker(90 * 60, gaps).evaluate("dev")["status"] == "watch"
    assert _tracker(3 * HOUR, gaps).evaluate("dev")["status"] == "check"
    assert _tracker(7 * HOUR, gaps).evaluate("dev")["status"] == "failed"
    assert _tracker(7 * HOUR, gaps).evaluate("dev")["typical_gap"] == 1800


def test_no_rhythm_without_enough_reports():
    """Not enough reports or an event-driven device: days of silence are needed."""
    assert _tracker(1 * DAY).evaluate("dev") is None
    assert _tracker(3 * DAY).evaluate("dev")["status"] == "watch"
    assert _tracker(8 * DAY).evaluate("dev")["status"] == "check"
    # a very slow "rhythm" is treated as event driven too
    slow = [20 * HOUR] * 10
    assert _tracker(1 * DAY, slow).evaluate("dev") is None


def test_downtime_of_home_assistant_is_not_counted():
    """Right after a restart nothing is reported as silent."""
    tracker = _tracker(5 * DAY, [1800] * 10)
    tracker._started = time.time() - 60
    assert tracker.evaluate("dev") is None
