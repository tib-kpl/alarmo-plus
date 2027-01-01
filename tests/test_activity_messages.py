"""Tests for the lines the alarm writes in its history (logbook)."""

from types import SimpleNamespace

from custom_components.alarmo_plus import const
from custom_components.alarmo_plus.event import EventHandler


def _log(event, args):
    fired = []
    handler = EventHandler.__new__(EventHandler)
    handler._subscription = lambda: None  # what __del__ unsubscribes
    handler.hass = SimpleNamespace(
        bus=SimpleNamespace(async_fire=lambda name, data: fired.append(data))
    )
    entity = SimpleNamespace(name="House", entity_id="alarm_control_panel.house")
    entity.changed_by = None
    handler._log_activity(event, entity, args)
    return [data["message"] for data in fired]


def test_refused_command_says_which_and_in_what_state():
    """A refused command names the command and the state of the alarm."""
    messages = _log(
        const.EVENT_COMMAND_NOT_ALLOWED, {"command": "arm_away", "state": "arming"}
    )
    assert messages == ["command arm_away not allowed in state arming"]


def test_disarming_a_disarmed_alarm_is_not_written():
    """Nothing to do is nothing to tell (keypads send it at every Enter)."""
    messages = _log(
        const.EVENT_COMMAND_NOT_ALLOWED, {"command": "disarm", "state": "disarmed"}
    )
    assert messages == []


def test_refused_command_without_details_keeps_the_old_text():
    """Without command or state, the general text stays."""
    messages = _log(const.EVENT_COMMAND_NOT_ALLOWED, {})
    assert messages == ["command not allowed in the current state"]
