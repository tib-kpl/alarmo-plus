"""Tests for the battery / communication health of the Alarmo sensors."""

from types import SimpleNamespace
from datetime import timedelta

from homeassistant.util import dt as dt_util

from custom_components.alarmo_plus.health import (
    STATUS_OK,
    STATUS_CHECK,
    STATUS_WATCH,
    STATUS_FAILED,
    SensorHealthMonitor,
    describe,
)
from custom_components.alarmo_plus.sensors import SensorHandler
from custom_components.alarmo_plus.automations import validate_health_area


def _monitor(states: dict):
    monitor = SensorHealthMonitor.__new__(SensorHealthMonitor)
    monitor.hass = SimpleNamespace(states=SimpleNamespace(get=states.get))
    return monitor


def _state(value, device_class=None, changed_ago=None):
    attrs = {"device_class": device_class} if device_class else {}
    last_changed = dt_util.utcnow() - (changed_ago or timedelta(0))
    return SimpleNamespace(state=value, attributes=attrs, last_changed=last_changed)


def _entry(entity_id, domain="sensor", platform="zha"):
    return SimpleNamespace(
        entity_id=entity_id, domain=domain, platform=platform, disabled_by=None
    )


def test_battery_thresholds():
    """20 % or less is watch, 10 % or less is check, above is fine."""
    for level, expected in (
        ("55", STATUS_OK),
        ("18", STATUS_WATCH),
        ("9", STATUS_CHECK),
    ):
        states = {"sensor.bat": _state(level, "battery")}
        result = _monitor(states)._battery([_entry("sensor.bat")])
        assert result["result"]["status"] == expected
        assert result["level"] == float(level)


def test_battery_low_flag():
    """A binary battery sensor that is on means the battery is low."""
    states = {"binary_sensor.bat": _state("on", "battery")}
    result = _monitor(states)._battery([_entry("binary_sensor.bat", "binary_sensor")])
    assert result["result"]["status"] == STATUS_CHECK
    assert result["level"] is None


def test_no_battery_sensor():
    """Devices without battery sensor are not reported on."""
    states = {"sensor.temp": _state("21", "temperature")}
    assert _monitor(states)._battery([_entry("sensor.temp")]) is None


def test_unavailable_duration():
    """Unavailable for 20 min is check, for 2 h failed, shorter is ignored."""
    cases = (
        (timedelta(minutes=5), None),
        (timedelta(minutes=30), STATUS_CHECK),
        (timedelta(hours=3), STATUS_FAILED),
    )
    for age, expected in cases:
        state = _state("unavailable", changed_ago=age)
        result = _monitor({})._connectivity("binary_sensor.door", state)
        assert (result or {}).get("status") == expected


def test_available_and_missing_entities():
    """Available sensors are fine, a missing entity has failed."""
    assert _monitor({})._connectivity("binary_sensor.door", _state("off")) is None
    assert (
        _monitor({})._connectivity("binary_sensor.door", None)["status"]
        == STATUS_FAILED
    )


def test_describe_reasons():
    """Reasons are readable, with the battery level and in French when asked."""
    assert describe({"reason": "battery_low", "battery": 8.0}) == "battery low (8%)"
    assert (
        describe({"reason": "unavailable", "battery": None}, "fr") == "ne répond plus"
    )
    silent = {"reason": "silent", "silent_for": 3 * 86400, "battery": None}
    assert describe(silent) == "silent for 3 d"


def test_health_trigger_area():
    """A health trigger without area, or for the master, matches every sensor."""
    assert validate_health_area({}, "area_1")
    assert validate_health_area({"area": 0}, "area_1")
    assert validate_health_area({"area": "area_1"}, "area_1")
    assert not validate_health_area({"area": "area_2"}, "area_1")


def test_unavailable_sensor_that_was_open_blocks_arming():
    """A sensor that went unavailable while open is not considered closed."""
    handler = SensorHandler.__new__(SensorHandler)
    handler._state_listener = None
    handler._group_state_listener = None
    handler._subscriptions = []
    config = {
        "trigger_unavailable": False,
        "always_on": False,
        "use_exit_delay": True,
        "allow_open": False,
        "auto_bypass": False,
        "auto_bypass_modes": [],
        "area": "a1",
        "enabled": True,
        "modes": ["armed_away"],
        "type": "door",
    }
    handler._config = {"binary_sensor.door": config}
    handler._unavailable_state_mem = {"binary_sensor.door": "open"}
    handler.active_sensors_for_alarm_state = lambda *a, **k: ["binary_sensor.door"]
    state = SimpleNamespace(state="unavailable", attributes={})
    handler.hass = SimpleNamespace(states=SimpleNamespace(get=lambda e: state))

    open_sensors, bypassed = handler.validate_arming_event("a1", "armed_away")
    assert open_sensors == {"binary_sensor.door": "unavailable"}

    # it was closed before: a dropout does not get in the way
    handler._unavailable_state_mem = {"binary_sensor.door": "closed"}
    assert handler.validate_arming_event("a1", "armed_away") == ({}, [])
    # forced arming bypasses it
    handler._unavailable_state_mem = {"binary_sensor.door": "open"}
    _open, bypassed = handler.validate_arming_event(
        "a1", "armed_away", bypass_open_sensors=True
    )
    assert bypassed == ["binary_sensor.door"]
