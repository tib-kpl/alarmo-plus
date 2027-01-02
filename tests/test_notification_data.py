"""The data of a notification: empty values left out, critical only when wanted."""

from custom_components.alarmo_plus.automations import (
    without_empty,
    prepare_notification,
)

TRIGGER = {"type": "notification", "triggers": [{"event": "triggered"}]}


def test_empty_values_are_left_out():
    """A `data:` with nothing under it made Home Assistant refuse the call."""
    assert without_empty({"message": "m", "title": None, "data": None}) == {
        "message": "m"
    }
    assert without_empty({"message": "m", "data": {"push": None, "url": "/x"}}) == {
        "message": "m",
        "data": {"url": "/x"},
    }


def test_critical_only_when_wanted():
    """Unchecked: a plain notification; unset on a trigger: critical."""
    data = {"message": "m", "data": None}
    plain = prepare_notification(
        {**TRIGGER, "critical": False}, "notify", "mobile_app_x", data, "fr"
    )
    assert plain == {"message": "m"}
    critical = prepare_notification(TRIGGER, "notify", "mobile_app_x", data, "fr")
    assert critical["data"]["push"]["interruption-level"] == "critical"
    # not the Companion app: nothing added
    other = prepare_notification(TRIGGER, "notify", "telegram", data, "fr")
    assert other == {"message": "m"}
