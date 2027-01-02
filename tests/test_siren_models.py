"""Sirens configured one by one, and the Ring Alarm Outdoor Siren."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.sirens import SirenManager, config_with_defaults
from custom_components.alarmo_plus.siren_drivers import (
    DRIVERS,
    RingOutdoorSiren,
    siren_with_defaults,
)

RING = {
    "id": "ring1",
    "name": "Outdoor",
    "model": "ring_outdoor",
    "device_id": "ring-device",
    "volume": 60,
    "green_states": ["arming", "disarmed"],
    "logo": "night",
    "logo_brightness": 40,
}


class Services:
    """Records service calls with their target."""

    def __init__(self):
        """Start without calls."""
        self.calls = []

    async def async_call(self, domain, service, data, blocking=False, **kwargs):
        """Record a service call."""
        self.calls.append((domain, service, data, kwargs["target"]))


def _indicators(call):
    """The indicator objects of an invoke_cc_api call."""
    domain, service, data, target = call
    assert (domain, service) == ("zwave_js", "invoke_cc_api")
    assert data["command_class"] == 135 and data["method_name"] == "set"
    assert target == {"device_id": "ring-device"}
    return {
        (o["indicatorId"], o["propertyId"]): o["value"] for o in data["parameters"][0]
    }


def _manager(states=None, sirens=None, **config):
    tasks = []
    states = states or {}
    hass = SimpleNamespace(
        states=SimpleNamespace(get=states.get),
        services=Services(),
        async_create_task=tasks.append,
        bus=SimpleNamespace(async_fire=lambda *a, **k: None),
        data={"alarmo_plus": {"areas": {}, "master": None}},
    )
    manager = SirenManager.__new__(SirenManager)
    manager.hass = hass
    manager._store = SimpleNamespace(async_delay_save=lambda *a: None)
    manager.config = config_with_defaults(
        {"enabled": True, "sirens": sirens if sirens is not None else [RING], **config}
    )
    manager._unsub = []
    manager._cancel_timer = None
    manager._max_timers = []
    manager._settled = {}
    manager._triggered = set()
    manager._silent = set()
    manager._tests = {}
    manager.active = []
    manager.reason = None
    manager.last_event = None
    return manager, hass, tasks


async def _run(tasks):
    while tasks:
        await tasks.pop(0)


def _patch(later=None):
    return (
        patch("custom_components.alarmo_plus.sirens.async_dispatcher_send"),
        patch(
            "custom_components.alarmo_plus.sirens.async_call_later",
            (lambda hass, delay, action: later.append(action) or (lambda: None))
            if later is not None
            else (lambda *a: lambda: None),
        ),
    )


def test_old_list_of_entities_becomes_generic_sirens():
    """The first version stored entity ids: each is a generic siren."""
    config = config_with_defaults(
        {"sirens": ["siren.hall", "switch.out", "siren.hall"]}
    )
    assert [s["id"] for s in config["sirens"]] == ["siren.hall", "switch.out"]
    assert config["sirens"][0]["model"] == "generic"
    assert config["sirens"][0]["entity_id"] == "siren.hall"
    ring = siren_with_defaults({"model": "ring_outdoor", "device_id": "x"})
    assert ring["test_volume"] == 10 and ring["logo"] == "off"
    assert siren_with_defaults({"model": "unknown", "entity_id": "siren.a"})[
        "model"
    ] == ("generic")


async def test_ring_sounds_with_its_red_light_and_stops():
    """Trigger: sound at its volume with the red light; disarm: both off."""
    manager, hass, tasks = _manager()
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
        assert _indicators(hass.services.calls[-1]) == {(13, 9): 60, (13, 1): 100}
        assert manager.active == ["ring1"]
        manager._async_state_changed("house", "triggered", "disarmed")
        await _run(tasks)
    calls = [c for c in hass.services.calls if _indicators(c).get((13, 1)) == 0]
    assert len(calls) == 1
    assert manager.active == []


async def test_ring_without_own_volume_takes_the_page_volume():
    """No volume of its own: the volume of the sirens page."""
    manager, hass, tasks = _manager(sirens=[{**RING, "volume": None}], volume=25)
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
    assert _indicators(hass.services.calls[0])[(13, 9)] == 25


async def test_green_light_flashes_on_chosen_changes():
    """Arming and disarming flash the green light; arming home does not."""
    manager, hass, tasks = _manager()
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "disarmed", "arming")
        await _run(tasks)
        assert _indicators(hass.services.calls[-1])[(80, 4)] == 3
        manager._async_state_changed("house", "arming", "armed_away")
        manager._async_state_changed("house", "armed_away", "armed_away")
        await _run(tasks)
        assert len(hass.services.calls) == 1
        manager._async_state_changed("house", "armed_away", "disarmed")
        await _run(tasks)
    assert len(hass.services.calls) == 2


async def test_logo_follows_the_night():
    """Night: the logo at its brightness; day: off; "off" mode sends nothing."""
    states = {"sun.sun": SimpleNamespace(state="below_horizon")}
    manager, hass, _tasks = _manager(states)
    await manager._async_apply_night_all()
    assert _indicators(hass.services.calls[-1]) == {(48, 1): 40}
    states["sun.sun"] = SimpleNamespace(state="above_horizon")
    await manager._async_apply_night_all()
    assert _indicators(hass.services.calls[-1]) == {(48, 1): 0}

    manager, hass, _tasks = _manager(states, sirens=[{**RING, "logo": "off"}])
    await manager._async_apply_night_all()
    assert hass.services.calls == []
    # saving a siren whose logo is off switches it off once
    manager2, hass2, tasks2 = _manager(states, sirens=[])
    manager2.async_save_siren({**RING, "logo": "off"})
    await _run(tasks2)
    assert _indicators(hass2.services.calls[-1]) == {(48, 1): 0}


async def test_tests_of_each_feature():
    """Siren at the test volume then off; a green flash; the logo then back."""
    later = []
    states = {"sun.sun": SimpleNamespace(state="above_horizon")}
    manager, hass, _tasks = _manager(states)
    p1, p2 = _patch(later)
    with p1, p2:
        assert await manager.async_test_siren("ring1", "siren") == "started"
        assert _indicators(hass.services.calls[-1]) == {(13, 9): 10, (13, 1): 100}
        later.pop()(None)
        await _run(_tasks)
        assert _indicators(hass.services.calls[-1]) == {(13, 1): 0}

        assert await manager.async_test_siren("ring1", "green") == "started"
        assert _indicators(hass.services.calls[-1])[(80, 1)] == 100
        assert not later  # a flash ends by itself

        assert await manager.async_test_siren("ring1", "logo") == "started"
        assert _indicators(hass.services.calls[-1]) == {(48, 1): 40}
        later.pop()(None)
        await _run(_tasks)
        assert _indicators(hass.services.calls[-1]) == {(48, 1): 0}  # day: off

        assert await manager.async_test_siren("nope", "siren") == "not_found"
        manager.reason = "alarm"
        assert await manager.async_test_siren("ring1", "siren") == "alarm_active"


async def test_generic_and_ring_together_and_removal():
    """A generic siren and a Ring sound together; removing the Ring keeps the other."""
    states = {"siren.hall": SimpleNamespace(state="off", attributes={})}
    manager, hass, tasks = _manager(states, sirens=["siren.hall", RING])
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
    assert ("siren", "turn_on", {}, {"entity_id": "siren.hall"}) in hass.services.calls
    assert manager.active == ["siren.hall", "ring1"]
    manager.async_remove_siren("ring1")
    await _run(tasks)
    assert [s["id"] for s in manager.config["sirens"]] == ["siren.hall"]
    # the old page sets the generic sirens and keeps the others
    manager.async_save_siren(RING)
    await _run(tasks)
    manager.async_update_config({"sirens": ["siren.hall", "switch.out"]})
    assert [s["id"] for s in manager.config["sirens"]] == [
        "siren.hall",
        "switch.out",
        "ring1",
    ]


def test_ring_is_recognised():
    """A Ring siren over Z-Wave; not a Ring keypad."""
    siren = SimpleNamespace(
        identifiers={("zwave_js", "1-56")},
        manufacturer="Ring",
        model="5AT3T4",
        model_id=None,
        name="Ring Alarm Outdoor Siren",
    )
    keypad = SimpleNamespace(
        identifiers={("zwave_js", "1-10")},
        manufacturer="Ring",
        model="4AK1SZ",
        model_id=None,
        name="Ring Keypad",
    )
    assert DRIVERS["ring_outdoor"].matches(siren)
    assert not DRIVERS["ring_outdoor"].matches(keypad)
    assert RingOutdoorSiren().green_objects(50)[2]["value"] == 20  # capped


async def test_a_refused_test_is_said():
    """The device refuses the command: the test says so, nothing stays planned."""
    later = []
    manager, hass, _tasks = _manager()

    async def refuse(*args, **kwargs):
        raise RuntimeError("Z-Wave error")

    hass.services.async_call = refuse
    p1, p2 = _patch(later)
    with p1, p2:
        assert await manager.async_test_siren("ring1", "siren") == "failed"
    assert not later


async def test_each_siren_stops_after_its_own_duration():
    """The Ring stops after its 1 minute; the generic one after the page's 3."""
    later = []
    states = {"siren.hall": SimpleNamespace(state="off", attributes={})}
    manager, hass, tasks = _manager(
        states, sirens=["siren.hall", {**RING, "max_minutes": 1}], max_minutes=3
    )
    delays = []
    p1 = patch("custom_components.alarmo_plus.sirens.async_dispatcher_send")
    p2 = patch(
        "custom_components.alarmo_plus.sirens.async_call_later",
        lambda hass, delay, action: (
            delays.append(delay) or later.append(action) or (lambda: None)
        ),
    )
    with p1, p2:
        manager._async_state_changed("house", "armed_away", "triggered")
        await _run(tasks)
        assert sorted(delays) == [60, 180]
        ring_over = later[delays.index(60)]
        hall_over = later[delays.index(180)]
        ring_over(None)
        await _run(tasks)
        assert manager.active == ["siren.hall"]
        assert manager.reason == "alarm"
        assert _indicators(hass.services.calls[-1]) == {(13, 1): 0}
        hall_over(None)
        await _run(tasks)
    assert manager.active == []
    assert manager.last_event["reason"] == "max_duration"
    assert hass.services.calls[-1][:2] == ("siren", "turn_off")


async def test_green_light_on_chosen_changes_only():
    """Disarmed to away flashes at the start of the exit delay, once; home does not."""
    ring = {
        **RING,
        "green_states": [],
        "green_transitions": ["disarmed>armed_away", "armed_away>disarmed"],
    }
    manager, hass, tasks = _manager(sirens=[ring])
    alarm = SimpleNamespace(arm_mode="armed_away")
    hass.data["alarmo_plus"]["areas"] = {"house": alarm}
    p1, p2 = _patch()
    with p1, p2:
        manager._async_state_changed("house", "disarmed", "arming")
        await _run(tasks)
        assert len(hass.services.calls) == 1  # at the start of the exit delay
        manager._async_state_changed("house", "arming", "armed_away")
        await _run(tasks)
        assert len(hass.services.calls) == 1  # the end of the delay is no change
        manager._async_state_changed("house", "armed_away", "pending")
        manager._async_state_changed("house", "pending", "disarmed")
        await _run(tasks)
        assert len(hass.services.calls) == 2  # away to disarmed, entry delay between
        alarm.arm_mode = "armed_home"
        manager._async_state_changed("house", "disarmed", "arming")
        manager._async_state_changed("house", "arming", "armed_home")
        manager._async_state_changed("house", "armed_home", "armed_away")
        await _run(tasks)
    assert len(hass.services.calls) == 2  # disarmed>armed_home, home>away: not chosen
    assert manager._transition("house", "armed_away", "armed_home") == (
        "armed_away>armed_home"
    )
