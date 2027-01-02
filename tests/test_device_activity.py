"""Tests for the activity chart of the keypads and sirens."""

import time
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.rhythm import STRIP_BUCKETS, BUCKET_SECONDS
from custom_components.alarmo_plus.activity import (
    DeviceActivityTracker,
    is_change,
    device_entities,
)


class FakeStore:
    """Forgets what it is asked to save."""

    def async_delay_save(self, *args):
        """Nothing is written."""


class FakeRhythm:
    """Home Assistant was always running."""

    def was_alive(self, bucket):
        """Every window has data."""
        return True


def _tracker():
    tracker = DeviceActivityTracker.__new__(DeviceActivityTracker)
    tracker.hass = SimpleNamespace()
    tracker.rhythm = FakeRhythm()
    tracker._store = FakeStore()
    tracker._buckets = {}
    tracker._since = {}
    tracker._last = {}
    tracker._backfilled = set()
    tracker._backfilling = False
    tracker._items = {}
    tracker._entity_keys = {}
    tracker._device_keys = {}
    tracker._started = time.time()
    tracker._unsubs = []
    tracker.async_set_tracked(
        {
            "keypad:k1": ("dev-keypad", ["sensor.keypad_action"]),
            "siren:s1": ("dev-siren", ["siren.garden", "switch.garden_strobe"]),
            "siren:s2": (None, ["switch.old_siren"]),
        }
    )
    return tracker


def _state_event(entity_id, old, new):
    state = lambda value: SimpleNamespace(state=value) if value is not None else None  # noqa: E731
    return SimpleNamespace(
        data={"entity_id": entity_id, "old_state": state(old), "new_state": state(new)}
    )


def _total(tracker, kind, item_id):
    return sum(v or 0 for v in tracker.results()[kind][item_id]["strip"])


def test_what_is_a_change():
    """A state that changes, not a device coming back or going away."""
    assert is_change("off", "on")
    assert not is_change("on", "on")
    assert not is_change("unavailable", "on")
    assert not is_change("on", "unknown")
    assert not is_change(None, "on")


def test_entities_of_a_device():
    """Settings, diagnostics, readings and firmware are no activity."""

    def entry(entity_id, category=None, state_class=None, disabled=None):
        return SimpleNamespace(
            entity_id=entity_id,
            domain=entity_id.split(".")[0],
            entity_category=category,
            capabilities={"state_class": state_class} if state_class else None,
            disabled_by=disabled,
        )

    entries = [
        entry("siren.garden"),
        entry("switch.garden_strobe"),
        entry("select.garden_volume", category="config"),
        entry("sensor.garden_linkquality", category="diagnostic"),
        entry("sensor.garden_temperature", state_class="measurement"),
        entry("update.garden_firmware"),
        entry("switch.garden_disabled", disabled="user"),
    ]
    with patch(
        "custom_components.alarmo_plus.activity.er.async_entries_for_device",
        return_value=entries,
    ):
        assert device_entities(None, "dev", None) == [
            "siren.garden",
            "switch.garden_strobe",
        ]
        assert device_entities(None, "dev", "sensor.garden_temperature") == [
            "sensor.garden_temperature",
            "siren.garden",
            "switch.garden_strobe",
        ]
    assert device_entities(None, None, "switch.old_siren") == ["switch.old_siren"]


def test_changes_are_counted_per_device():
    """Entities of one device changing together count once."""
    tracker = _tracker()
    tracker._async_changed(_state_event("siren.garden", "off", "on"))
    tracker._async_changed(_state_event("switch.garden_strobe", "off", "on"))
    assert _total(tracker, "sirens", "s1") == 1

    tracker._last["dev-siren"] -= 5  # a few seconds later
    tracker._async_changed(_state_event("siren.garden", "on", "off"))
    assert _total(tracker, "sirens", "s1") == 2

    # coming back online is not a change, nor an entity of nobody
    tracker._async_changed(_state_event("switch.old_siren", "unavailable", "off"))
    tracker._async_changed(_state_event("light.kitchen", "off", "on"))
    assert _total(tracker, "sirens", "s2") == 0
    assert _total(tracker, "keypads", "k1") == 0


def test_keys_pressed_on_a_keypad_are_changes():
    """A Z-Wave or ZHA event of the keypad counts."""
    tracker = _tracker()
    tracker._async_device_event(SimpleNamespace(data={"device_id": "dev-keypad"}))
    tracker._async_device_event(SimpleNamespace(data={"device_id": "other"}))
    assert _total(tracker, "keypads", "k1") == 1


def test_strip_of_a_device_followed_just_now():
    """The windows before the device was followed have no data."""
    tracker = _tracker()
    strip = tracker.results()["keypads"]["k1"]["strip"]
    assert len(strip) == STRIP_BUCKETS
    assert strip[-1] == 0
    assert strip[0] is None


def test_removed_keypad_is_forgotten():
    """Only the keypads and sirens still there are charted."""
    tracker = _tracker()
    tracker._async_device_event(SimpleNamespace(data={"device_id": "dev-keypad"}))
    tracker.async_set_tracked({"siren:s1": ("dev-siren", ["siren.garden"])})
    assert tracker.results()["keypads"] == {}
    assert "dev-keypad" not in tracker._buckets


def test_past_days_from_the_history():
    """Changes before the device was followed are added, once per burst."""
    tracker = _tracker()
    now = time.time()
    start = now - 3 * 86400
    tracker._since["dev-siren"] = now
    old = now - 2 * 86400
    tracker._merge_history({"dev-siren": [old, old + 1, old + 60]}, start)
    assert _total(tracker, "sirens", "s1") == 2
    # the windows since the start of the history now have data
    bucket = int(start // BUCKET_SECONDS) + 1
    first = int(now // BUCKET_SECONDS) - STRIP_BUCKETS + 1
    assert tracker.results()["sirens"]["s1"]["strip"][bucket - first] == 0
