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


def test_unchecked_box_wins_over_the_yaml():
    """A critical sound written in the data is taken away when the box is off."""
    written = {
        "message": "m",
        "title": "t",
        "data": {"push": {"sound": {"name": "default", "critical": 1, "volume": 1}}},
    }
    plain = prepare_notification(
        {**TRIGGER, "critical": False}, "notify", "mobile_app_x", written, "fr"
    )
    assert plain == {
        "message": "m",
        "title": "t",
        "data": {"push": {"sound": "default"}},
    }
    # other things written are kept
    written["data"]["url"] = "/lovelace/alarm"
    written["data"]["channel"] = "alarm_stream"
    plain = prepare_notification(
        {**TRIGGER, "critical": False}, "notify", "mobile_app_x", written, "fr"
    )
    assert plain["data"] == {"push": {"sound": "default"}, "url": "/lovelace/alarm"}
    # checked: critical, the written sound kept
    critical = prepare_notification(TRIGGER, "notify", "mobile_app_x", written, "fr")
    assert critical["data"]["push"]["sound"]["critical"] == 1
    assert critical["data"]["push"]["interruption-level"] == "critical"


def test_a_notify_entity_gets_only_the_message_and_title():
    """notify.send_message refuses data: the phones' data is left out for it."""
    sent = prepare_notification(
        TRIGGER,
        "notify",
        "send_message",
        {
            "entity_id": "notify.ipad",
            "message": "m",
            "title": "t",
            "data": {"push": {"sound": {"critical": 1}}},
        },
        "fr",
    )
    assert sent == {"entity_id": "notify.ipad", "message": "m", "title": "t"}
