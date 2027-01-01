"""Notifications about a trigger sound even in Do Not Disturb."""

from custom_components.alarmo_plus.automations import (
    is_critical,
    with_buttons,
    with_critical,
    is_mobile_app_notify,
)


def _notification(event: str, critical=None) -> dict:
    return {
        "type": "notification",
        "triggers": [{"event": event}],
        "critical": critical,
    }


def test_critical_by_default_only_for_triggers() -> None:
    """Triggered notifications are critical, the others are not."""
    assert is_critical(_notification("triggered"))
    assert not is_critical(_notification("armed"))


def test_choice_overrides_the_default() -> None:
    """The user can switch it off for a trigger or on for another event."""
    assert not is_critical(_notification("triggered", critical=False))
    assert is_critical(_notification("arm_failure", critical=True))


def test_actions_are_never_critical() -> None:
    """Only notifications get the critical payload."""
    assert not is_critical({"type": "action", "triggers": [{"event": "triggered"}]})


def test_only_companion_app_services() -> None:
    """The payload is meant for the mobile_app notify services."""
    assert is_mobile_app_notify("notify", "mobile_app_phone")
    assert not is_mobile_app_notify("notify", "telegram")
    assert not is_mobile_app_notify("light", "mobile_app_phone")


def test_payload_keeps_what_the_user_set() -> None:
    """IOS and Android keys are added without overriding the user's own."""
    data = with_critical(
        {
            "message": "Alarm",
            "data": {"channel": "mine", "push": {"sound": {"volume": 0.5}}},
        }
    )
    assert data["message"] == "Alarm"
    assert data["data"]["channel"] == "mine"
    assert data["data"]["ttl"] == 0
    assert data["data"]["priority"] == "high"
    push = data["data"]["push"]
    assert push["interruption-level"] == "critical"
    assert push["sound"] == {"name": "default", "critical": 1, "volume": 0.5}


def test_buttons_are_added_under_the_notification() -> None:
    """The chosen buttons get a title in the language of Home Assistant."""
    data = with_buttons(
        {"message": "Alarm"}, ["ALARMO_DISARM", "ALARMO_SILENCE_SIREN"], "fr"
    )
    assert data["data"]["actions"] == [
        {"action": "ALARMO_DISARM", "title": "Désarmer"},
        {"action": "ALARMO_SILENCE_SIREN", "title": "Couper la sirène"},
    ]
    # an unknown language falls back to English
    assert (
        with_buttons({}, ["ALARMO_DISARM"], "xx")["data"]["actions"][0]["title"]
        == "Disarm"
    )


def test_no_buttons_unless_chosen_and_own_buttons_kept() -> None:
    """Nothing is added without a choice, nor over the user's own buttons."""
    assert with_buttons({"message": "a"}, None, "en") == {"message": "a"}
    own = {"data": {"actions": [{"action": "X", "title": "x"}]}}
    assert with_buttons(own, ["ALARMO_DISARM"], "en") == own
