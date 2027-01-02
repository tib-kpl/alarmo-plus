"""Tests for the sirens."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.sirens import SirenManager, config_with_defaults


class FakeServices:
    """Records service calls."""

    def __init__(self):
        """Start without calls."""
        self.calls = []

    async def async_call(self, domain, service, data, blocking=False, **kwargs):
        """Record a service call."""
        self.calls.append((domain, service, data, kwargs["target"]["entity_id"]))


def _state(state="off", features=0):
    return SimpleNamespace(state=state, attributes={"supported_features": features})


def _manager(states, alarm_areas=None, **config):
    tasks = []
    hass = SimpleNamespace(
        states=SimpleNamespace(get=states.get),
        services=FakeServices(),
        async_create_task=tasks.append,
        bus=SimpleNamespace(async_fire=lambda *a, **k: None),
        data={"alarmo_plus": {"areas": alarm_areas or {}}},
    )
    manager = SirenManager.__new__(SirenManager)
    manager.hass = hass
    manager.config = config_with_defaults(
        {"enabled": True, "sirens": ["siren.hall", "switch.outdoor"], **config}
    )
    manager._unsub = []
    manager._cancel_timer = None
    manager._max_timers = []
    manager._settled = {}
    manager._triggered = set()
    manager._silent = set()
    manager.active = []
    manager.reason = None
    manager.last_event = None
    return manager, hass, tasks


async def _run(tasks):
    while tasks:
        await tasks.pop(0)


def _patch():
    return (
        patch("custom_components.alarmo_plus.sirens.async_dispatcher_send"),
        patch(
            "custom_components.alarmo_plus.sirens.async_call_later",
            return_value=lambda: None,
        ),
    )


async def test_sound_on_trigger_and_stop_on_disarm():
    """Triggered: every siren on; disarmed: off again."""
    states = {"siren.hall": _state(), "switch.outdoor": _state()}
    manager, hass, tasks = _manager(states)
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "pending")
        assert not tasks
        manager._async_state_changed("house", "pending", "triggered")
        await _run(tasks)
        assert hass.services.calls == [
            ("siren", "turn_on", {}, "siren.hall"),
            ("homeassistant", "turn_on", {}, "switch.outdoor"),
        ]
        assert manager.reason == "alarm"
        hass.services.calls.clear()
        manager._async_state_changed("house", "triggered", "disarmed")
        await _run(tasks)
    assert hass.services.calls == [
        ("siren", "turn_off", {}, "siren.hall"),
        ("homeassistant", "turn_off", {}, "switch.outdoor"),
    ]
    assert manager.active == []
    assert manager.last_event["reason"] == "disarmed"


async def test_waits_for_every_triggered_area():
    """Disarming one area does not silence the alarm of another."""
    manager, hass, tasks = _manager({"siren.hall": _state()}, sirens=["siren.hall"])
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        manager._async_state_changed("garage", "armed_away", "triggered")
        await _run(tasks)
        assert len(hass.services.calls) == 1  # sounded once
        manager._async_state_changed("house", "triggered", "disarmed")
        await _run(tasks)
        assert manager.active == ["siren.hall"]
        manager._async_state_changed("garage", "triggered", "armed_away")
        await _run(tasks)
    assert manager.active == []
    assert manager.last_event["reason"] == "alarm_over"


async def test_only_the_chosen_areas_and_not_the_master():
    """Other areas and the master entity do not sound the sirens."""
    manager, _hass, tasks = _manager({"siren.hall": _state()}, areas=["house"])
    manager._async_state_changed("garage", "armed_away", "triggered")
    manager._async_state_changed(None, "armed_away", "triggered")
    assert not tasks


async def test_disabled_or_restored_at_startup_does_nothing():
    """Switched off, or a state restored at startup: no siren."""
    manager, _hass, tasks = _manager({"siren.hall": _state()}, enabled=False)
    manager._async_state_changed("house", "armed_away", "triggered")
    assert not tasks
    assert manager.last_event["reason"] == "disabled"
    manager, _hass, tasks = _manager({"siren.hall": _state()})
    manager._async_state_changed("house", None, "triggered")
    assert not tasks


async def test_unavailable_sirens_are_skipped_and_volume_is_sent():
    """Unavailable sirens are left out; the volume goes to sirens that take it."""
    states = {
        "siren.hall": _state(features=1 | 2 | 8),
        "switch.outdoor": _state("unavailable"),
    }
    manager, hass, tasks = _manager(states, volume=80)
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
    assert hass.services.calls == [
        ("siren", "turn_on", {"volume_level": 0.8}, "siren.hall"),
    ]


async def test_test_never_interrupts_a_real_alarm():
    """A test while the alarm sounds is refused."""
    manager, _hass, tasks = _manager({"siren.hall": _state()}, sirens=["siren.hall"])
    p1, p2 = _patch()
    with p1, p2:
        assert await manager.async_test() == "started"
        assert manager.reason == "test"
        # the alarm takes over a running test
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
        assert manager.reason == "alarm"
        assert await manager.async_test() == "alarm_active"


async def test_switching_off_the_feature_silences_the_alarm():
    """Disabling while the sirens sound stops them."""
    manager, hass, tasks = _manager({"siren.hall": _state()}, sirens=["siren.hall"])
    manager._store = SimpleNamespace(async_delay_save=lambda *a: None)
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
        manager.async_update_config({"enabled": False})
        await _run(tasks)
    assert manager.active == []
    assert hass.services.calls[-1] == ("siren", "turn_off", {}, "siren.hall")


def _area(silent):
    return SimpleNamespace(silent=silent, name="House", entity_id="alarm.house")


async def test_silent_alarm_does_not_sound_the_sirens():
    """A silent alarm leaves the sirens off, and disarming it does nothing."""
    area = _area(True)
    manager, hass, tasks = _manager({"siren.hall": _state()}, {"house": area})
    manager._async_state_changed("house", "armed_away", "triggered")
    assert not tasks
    assert manager.last_event["reason"] == "silent"
    # another (silent) trigger of the same alarm: still nothing
    manager._async_alarm_event("trigger", "house", {})
    assert not tasks
    manager._async_state_changed("house", "triggered", "disarmed")
    assert not tasks
    assert hass.services.calls == []


async def test_silent_alarm_that_becomes_audible_sounds_the_sirens():
    """A normal sensor triggering during a silent alarm starts the sirens."""
    area = _area(True)
    manager, hass, tasks = _manager(
        {"siren.hall": _state()}, {"house": area}, sirens=["siren.hall"]
    )
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        area.silent = False  # the alarm entity is updated before the event
        manager._async_alarm_event("trigger", "house", {})
        await _run(tasks)
        assert hass.services.calls == [("siren", "turn_on", {}, "siren.hall")]
        # further triggers do not switch them on again
        manager._async_alarm_event("trigger", "house", {})
        assert not tasks
        manager._async_state_changed("house", "triggered", "disarmed")
        await _run(tasks)
    assert hass.services.calls[-1] == ("siren", "turn_off", {}, "siren.hall")


def test_defaults():
    """A missing configuration is switched off."""
    assert config_with_defaults(None) == {
        "enabled": False,
        "sirens": [],
        "areas": [],
        "max_minutes": 0,
        "volume": None,
    }
