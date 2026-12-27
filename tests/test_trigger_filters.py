"""Tests for the optional trigger filters and the panel access rules."""

from types import SimpleNamespace

from custom_components.alarmo_plus import const
from custom_components.alarmo_plus.helpers import push_action_needs_code
from custom_components.alarmo_plus.websockets import has_panel_access
from custom_components.alarmo_plus.automations import (
    validate_silent,
    validate_sensors,
)


def test_sensor_filter_empty_matches_everything():
    """A trigger without sensors behaves as before."""
    assert validate_sensors({}, {"binary_sensor.a": "open"})
    assert validate_sensors({"sensors": []}, None)


def test_sensor_filter_requires_a_listed_sensor():
    """Only events caused by a listed sensor pass."""
    trigger = {"sensors": ["binary_sensor.door"]}
    assert validate_sensors(trigger, {"binary_sensor.door": "open"})
    assert not validate_sensors(trigger, {"binary_sensor.window": "open"})
    assert not validate_sensors(trigger, None)


def test_silent_filter():
    """The silent option selects normal, silent or both alarms."""
    assert validate_silent({}, True)
    assert validate_silent({"silent": "any"}, False)
    assert validate_silent({"silent": "silent"}, True)
    assert not validate_silent({"silent": "silent"}, False)
    assert validate_silent({"silent": "normal"}, False)
    assert not validate_silent({"silent": "normal"}, True)


def _hass(panel_users):
    store = SimpleNamespace(
        async_get_config=lambda: {const.ATTR_PANEL_USERS: panel_users}
    )
    coordinator = SimpleNamespace(store=store)
    return SimpleNamespace(data={const.DOMAIN: {"coordinator": coordinator}})


def test_panel_access_rules():
    """Administrators and selected users have access, nobody else."""
    hass = _hass(["user-2"])
    admin = SimpleNamespace(id="user-1", is_admin=True)
    allowed = SimpleNamespace(id="user-2", is_admin=False)
    other = SimpleNamespace(id="user-3", is_admin=False)
    assert has_panel_access(hass, admin)
    assert has_panel_access(hass, allowed)
    assert not has_panel_access(hass, other)
    assert not has_panel_access(hass, None)


def test_push_actions_respect_the_code_settings():
    """Notification buttons cannot ask for a code, so they obey the settings."""
    none = {}
    disarm_code = {"code_disarm_required": True}
    arm_code = {"code_arm_required": True}
    allowed = {"code_disarm_required": True, "push_actions_without_code": True}

    assert not push_action_needs_code(none, "ALARMO_DISARM", "armed_away")
    assert push_action_needs_code(disarm_code, "ALARMO_DISARM", "armed_away")
    assert not push_action_needs_code(disarm_code, "ALARMO_ARM_AWAY", "disarmed")
    assert push_action_needs_code(arm_code, "ALARMO_ARM_AWAY", "disarmed")
    assert push_action_needs_code(arm_code, "ALARMO_FORCE_ARM", "disarmed")
    assert not push_action_needs_code(allowed, "ALARMO_DISARM", "armed_away")
