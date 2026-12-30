"""Tests for the indicator lights."""

import asyncio
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.presence import (
    HistoryState,
    PresenceManager,
    EntityController,
)
from custom_components.alarmo_plus.indicators import (
    IndicatorManager,
    hex_to_rgb,
    light_look,
    config_with_defaults,
)


class FakeServices:
    """Records service calls."""

    def __init__(self):
        """Start without calls."""
        self.calls = []

    async def async_call(self, domain, service, data, blocking=False, **kwargs):
        """Record a service call."""
        self.calls.append((domain, service, data, kwargs.get("target")))


class FakeStore:
    """Counts the delayed saves."""

    def __init__(self):
        """Nothing saved yet."""
        self.saves = 0

    def async_delay_save(self, data_func, delay):
        """Record a save."""
        self.saves += 1


def _manager(states):
    hass = SimpleNamespace(
        states=SimpleNamespace(get=states.get),
        services=FakeServices(),
        async_create_task=lambda coro: coro.close(),
    )
    manager = IndicatorManager.__new__(IndicatorManager)
    manager.hass = hass
    manager.config = config_with_defaults(
        {"enabled": True, "lights": ["light.a", "light.b"], "duration": 5}
    )
    manager._controller = EntityController(hass)
    manager._saved = {}
    manager._cancel_timer = None
    manager._generation = 0
    manager._restored = set()
    manager._last_mode = {}
    manager._until_change = False
    manager._looks = {}
    manager._looks_store = FakeStore()
    manager._pausing = {}
    return manager, hass


def _light(state, **attrs):
    base = {"supported_color_modes": ["rgb"], "friendly_name": "lamp"}
    return SimpleNamespace(state=state, attributes={**base, **attrs})


def test_hex_to_rgb():
    """Colours are stored as #rrggbb."""
    assert hex_to_rgb("#ff8800") == [255, 136, 0]


def test_defaults_are_filled_in():
    """A missing configuration gives every state a colour."""
    config = config_with_defaults({"states": {"armed_away": {"color": "#112233"}}})
    assert config["states"]["armed_away"] == {
        "enabled": True,
        "color": "#112233",
        "blinks": 3,
        "only_from": [],
        "blink_color": False,
        "blink_plain": True,
        "lights": [],
        "until_change": False,
    }
    assert config["states"]["triggered"]["color"] == "#ff0000"
    assert config["enabled"] is False


async def test_colour_then_back_to_the_previous_state():
    """Lamps take the colour, then return to on/off, brightness and colour."""
    states = {
        "light.a": _light(
            "on", color_mode="rgb", rgb_color=(0, 0, 255), brightness=120
        ),
        "light.b": _light("off"),
    }
    manager, hass = _manager(states)
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("armed_away")
        # the lamps are now red; the alarm changes again before the end
        states["light.a"] = _light("on", color_mode="rgb", rgb_color=(255, 0, 0))
        states["light.b"] = _light("on", color_mode="rgb", rgb_color=(255, 0, 0))
        await manager.async_indicate("triggered")
    colours = [c for c in hass.services.calls if c[2].get("rgb_color")]
    assert len(colours) == 4
    assert colours[0][2]["rgb_color"] == [255, 0, 0]

    hass.services.calls.clear()
    await manager._async_restore()
    calls = {c[3]["entity_id"]: c for c in hass.services.calls}
    # restored from the state saved before the FIRST colour, not the red one
    assert calls["light.a"][1] == "turn_on"
    assert calls["light.a"][2]["brightness"] == 120
    assert calls["light.a"][2]["rgb_color"] == (0, 0, 255)
    assert calls["light.b"][1] == "turn_off"


async def test_lamp_without_colour_just_turns_on():
    """A white-only lamp is switched on, without a colour."""
    states = {"light.a": _light("off", supported_color_modes=["brightness"])}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["disarmed"]["blinks"] = 0  # no flashing: stay lit
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("disarmed")
    assert "rgb_color" not in hass.services.calls[0][2]
    assert hass.services.calls[0][1] == "turn_on"


async def test_disabled_state_is_ignored():
    """A state that is switched off does not light the lamps."""
    states = {"light.a": _light("off")}
    manager, hass = _manager(states)
    manager.config["states"]["pending"]["enabled"] = False
    await manager.async_indicate("pending")
    assert hass.services.calls == []
    assert manager._saved == {}


async def test_lamp_without_colour_flashes_then_goes_back():
    """A white-only lamp flashes the given number of times, then is restored."""
    states = {
        "light.a": _light("on", supported_color_modes=["brightness"], brightness=90)
    }
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager._saved = {"light.a": states["light.a"]}
    await manager._async_blink("light.a", 2, 0.001, manager._generation)
    sequence = [c[1] for c in hass.services.calls]
    assert sequence == ["turn_on", "turn_off", "turn_on", "turn_off", "turn_on"]
    assert hass.services.calls[-1][2]["brightness"] == 90  # back to what it was
    assert "light.a" in manager._restored


async def test_a_newer_indication_stops_the_flashing():
    """When the alarm changes again, the older flashing stops."""
    states = {"light.a": _light("off", supported_color_modes=["brightness"])}
    manager, hass = _manager(states)
    manager._saved = {"light.a": states["light.a"]}
    manager._generation = 5
    await manager._async_blink("light.a", 3, 0.001, 4)  # an older generation
    assert hass.services.calls == []


def test_coloured_lamps_are_told_apart():
    """Only lamps with a colour mode count as coloured."""
    manager, _ = _manager(
        {
            "light.a": _light("on", supported_color_modes=["rgb"]),
            "light.b": _light("on", supported_color_modes=["color_temp"]),
        }
    )
    assert manager._has_colour("light.a")
    assert not manager._has_colour("light.b")


async def test_plug_flashes_and_goes_back_to_its_state():
    """A smart plug (switch) is flashed and then put back as it was."""
    states = {"switch.plug": SimpleNamespace(state="on", attributes={})}
    manager, hass = _manager(states)
    manager._saved = {"switch.plug": states["switch.plug"]}
    await manager._async_blink("switch.plug", 2, 0.001, manager._generation)
    services = [(c[0], c[1]) for c in hass.services.calls]
    assert services[:4] == [
        ("homeassistant", "turn_on"),
        ("homeassistant", "turn_off"),
        ("homeassistant", "turn_on"),
        ("homeassistant", "turn_off"),
    ]
    assert services[-1] == ("homeassistant", "turn_on")  # it was on
    assert "switch.plug" in manager._restored


async def test_turning_off_sends_no_parameters():
    """light.turn_off does not accept a brightness: the lamp must be turned off bare."""
    states = {"light.a": _light("off", supported_color_modes=["brightness"])}
    manager, hass = _manager(states)
    manager._saved = {"light.a": states["light.a"]}
    await manager._async_blink("light.a", 1, 0.001, manager._generation)
    for _domain, service, data, _target in hass.services.calls:
        if service == "turn_off":
            assert data == {}
        else:
            assert set(data) <= {"brightness_pct", "brightness"}


async def test_two_indications_in_a_row_keep_the_original_state():
    """A second test right after the first keeps the lamp's original state."""
    states = {
        "light.a": _light("on", supported_color_modes=["brightness"], brightness=200)
    }
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["blink_interval"] = 0.001
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("disarmed")
        await manager._async_blink("light.a", 1, 0.001, manager._generation)
        # the device has not reported the restored state yet: it still reads "off"
        states["light.a"] = _light("off", supported_color_modes=["brightness"])
        hass.services.calls.clear()
        await manager.async_indicate("armed_away")
        await manager._async_blink("light.a", 3, 0.001, manager._generation)
    # the lamp goes back to the ORIGINAL state: on, at 200
    assert hass.services.calls[-1][1] == "turn_on"
    assert hass.services.calls[-1][2]["brightness"] == 200


def test_origin_of_a_disarm():
    """A disarm comes from the armed mode just before, also across a trigger."""
    manager, _ = _manager({})
    manager._resolve_origin("a", "disarmed", "armed_away")
    assert manager._resolve_origin("a", "armed_away", "disarmed") == "armed_away"

    manager._resolve_origin("a", "disarmed", "armed_home")
    manager._resolve_origin("a", "armed_home", "pending")
    manager._resolve_origin("a", "pending", "triggered")
    assert manager._resolve_origin("a", "triggered", "disarmed") == "armed_home"

    # cancelling the exit delay is not a disarm from an armed mode
    manager._resolve_origin("a", "disarmed", "arming")
    assert manager._resolve_origin("a", "arming", "disarmed") is None
    # an alarm triggered while disarmed has no origin either
    manager._resolve_origin("a", "disarmed", "triggered")
    assert manager._resolve_origin("a", "triggered", "disarmed") is None


def test_only_from_filters_the_state_change():
    """With 'away' chosen, a disarm after another mode is ignored."""
    manager, _hass = _manager({})
    manager.config["states"]["disarmed"]["only_from"] = ["armed_away"]

    manager.last_change = None
    manager._async_state_changed("a", "armed_home", "disarmed")
    assert manager.last_change["result"] == "other_origin"

    # coming from away: the lights are shown (a task is started, nothing is ignored)
    manager.last_change = None
    manager._async_state_changed("a", "armed_away", "disarmed")
    assert manager.last_change is None


async def test_colour_lamp_flashes_in_its_colour():
    """With blink_color, a colour lamp flashes in the colour, then goes back."""
    states = {"light.a": _light("on", color_mode="rgb", rgb_color=(0, 0, 255))}
    manager, hass = _manager(states)
    manager._saved = {"light.a": states["light.a"]}
    await manager._async_blink(
        "light.a", 2, 0.001, manager._generation, rgb=[255, 0, 0]
    )
    sequence = [c[1] for c in hass.services.calls]
    assert sequence == ["turn_on", "turn_off", "turn_on", "turn_off", "turn_on"]
    assert hass.services.calls[0][2]["rgb_color"] == [255, 0, 0]
    assert hass.services.calls[-1][2]["rgb_color"] == (0, 0, 255)


async def test_blink_color_starts_a_flash_on_colour_lamps():
    """blink_color makes the colour lamps flash instead of a steady colour."""
    states = {"light.a": _light("off")}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["pending"]["blink_color"] = True
    started = []
    hass.async_create_task = lambda coro: (started.append(coro), coro.close())
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("pending")
    assert len(started) == 1  # a flash task, no steady colour
    assert hass.services.calls == []


async def test_forever_flash_stops_on_the_next_indication():
    """Flashing until the change goes on until a newer generation."""
    states = {"light.a": _light("off")}
    manager, hass = _manager(states)
    manager._saved = {"light.a": states["light.a"]}

    async def bump_after_some_calls(*args, **kwargs):
        await FakeServices.async_call(hass.services, *args, **kwargs)
        if len(hass.services.calls) >= 12:
            manager._generation += 1

    hass.services.async_call = bump_after_some_calls
    await manager._async_blink(
        "light.a", 1, 0.001, manager._generation, rgb=[255, 0, 0], forever=True
    )
    # far more than the single flash asked for, and no restore at the end
    assert len(hass.services.calls) == 12


async def test_until_change_sets_no_timer_and_the_next_change_restores():
    """Shown until the change: no timer, and an ignored change restores."""
    states = {"light.a": _light("on", color_mode="rgb", rgb_color=(0, 0, 255))}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["triggered"]["until_change"] = True
    manager.config["states"]["disarmed"]["only_from"] = ["armed_away"]
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ) as timer:
        await manager.async_indicate("triggered")
        assert not timer.called
    assert manager._until_change

    restores = []
    hass.async_create_task = lambda coro: (restores.append(coro), coro.close())
    # disarmed after "home" is filtered out: the lamps must still go back
    manager._async_state_changed("a", "triggered", "disarmed")
    assert manager.last_change["result"] == "other_origin"
    assert len(restores) == 1
    assert not manager._until_change


async def test_a_test_never_stays_until_the_change():
    """Testing a state shown until the change still ends by itself."""
    states = {"light.a": _light("off")}
    manager, _hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["pending"]["until_change"] = True
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ) as timer:
        await manager.async_indicate("pending", test=True)
        assert timer.called
    assert not manager._until_change


async def test_until_change_flashes_even_with_no_count():
    """Until the change the number of flashes does not count: lamps still flash."""
    states = {
        "light.a": _light("off", supported_color_modes=["brightness"]),
        "light.b": _light("off"),
    }
    manager, hass = _manager(states)
    manager.config["states"]["pending"].update(blinks=0, until_change=True)
    started = []
    hass.async_create_task = lambda coro: (started.append(coro), coro.close())
    await manager.async_indicate("pending")
    # the white lamp flashes, the colour lamp (steady colour) just takes the colour
    assert len(started) == 1
    assert [c[3]["entity_id"] for c in hass.services.calls] == ["light.b"]


async def test_state_lights_replace_the_default_ones():
    """A state with its own lamps uses them; the others use the default list."""
    states = {"light.a": _light("off"), "light.b": _light("off")}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["armed_away"]["lights"] = ["light.b"]
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("armed_away")
        assert {c[3]["entity_id"] for c in hass.services.calls} == {"light.b"}
        hass.services.calls.clear()
        await manager.async_indicate("disarmed")
    assert {c[3]["entity_id"] for c in hass.services.calls} == {"light.a"}


async def test_plain_lamp_stays_lit_when_not_asked_to_flash():
    """blink_plain off: a lamp without colour is just switched on."""
    states = {"light.a": _light("off", supported_color_modes=["brightness"])}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager.config["states"]["triggered"]["blink_plain"] = False
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("triggered")
    assert [c[1] for c in hass.services.calls] == ["turn_on"]


def _event(entity_id, new_state):
    return SimpleNamespace(data={"entity_id": entity_id, "new_state": new_state})


def test_look_of_a_lamp():
    """Brightness and the colour of the current colour mode, as turn_on data."""
    assert light_look(
        {"brightness": 80, "color_mode": "xy", "xy_color": (0.3, 0.4)}
    ) == {"brightness": 80, "xy_color": [0.3, 0.4]}
    assert light_look(
        {"brightness": 50, "color_mode": "color_temp", "color_temp_kelvin": 2700}
    ) == {"brightness": 50, "color_temp_kelvin": 2700}
    assert light_look({"color_mode": None, "brightness": None}) == {}


def test_the_colour_of_a_lamp_switched_on_is_remembered():
    """Only for the lamps of the indicators, and not while they show the alarm."""
    manager, _ = _manager({})
    manager.config["states"]["armed_away"]["lights"] = ["light.c"]
    warm = _light("on", color_mode="color_temp", color_temp_kelvin=2700)
    manager._async_light_changed(_event("light.a", warm))
    manager._async_light_changed(_event("light.c", warm))
    manager._async_light_changed(_event("light.other", warm))
    manager._async_light_changed(_event("light.b", _light("off")))
    assert manager._looks == {
        "light.a": {"color_temp_kelvin": 2700},
        "light.c": {"color_temp_kelvin": 2700},
    }
    # red during an indication: not the colour of the lamp
    manager._saved = {"light.a": _light("off")}
    red = _light("on", color_mode="rgb", rgb_color=(255, 0, 0))
    manager._async_light_changed(_event("light.a", red))
    assert manager._looks["light.a"] == {"color_temp_kelvin": 2700}


async def test_a_lamp_that_was_off_gets_its_colour_back_before_turning_off():
    """So it does not come back on red (by hand or by the presence simulation)."""
    states = {"light.a": _light("off"), "light.b": _light("off")}
    manager, hass = _manager(states)
    manager._looks = {"light.a": {"brightness": 60, "rgb_color": [255, 200, 150]}}
    with (
        patch(
            "custom_components.alarmo_plus.indicators.async_call_later",
            return_value=lambda: None,
        ),
        patch("custom_components.alarmo_plus.indicators.LOOK_PAUSE", 0),
    ):
        await manager.async_indicate("armed_away")
        hass.services.calls.clear()
        await manager._async_restore()
    a = [c for c in hass.services.calls if c[3]["entity_id"] == "light.a"]
    assert [c[1] for c in a] == ["turn_on", "turn_off"]
    assert a[0][2] == {"brightness": 60, "rgb_color": [255, 200, 150]}
    # a lamp whose colour is not known yet is just turned off
    b = [c for c in hass.services.calls if c[3]["entity_id"] == "light.b"]
    assert [c[1] for c in b] == ["turn_off"]


async def test_a_lamp_that_was_on_is_remembered_when_the_alarm_changes():
    """Its colour is known for later, even with no state change seen before."""
    states = {"light.a": _light("on", color_mode="rgb", rgb_color=(1, 2, 3))}
    manager, _ = _manager(states)
    manager.config["lights"] = ["light.a"]
    with patch(
        "custom_components.alarmo_plus.indicators.async_call_later",
        return_value=lambda: None,
    ):
        await manager.async_indicate("armed_away")
    assert manager._looks["light.a"] == {"rgb_color": [1, 2, 3]}


async def test_a_new_indication_during_the_pause_keeps_the_lamp_off_after():
    """Lit in its colour on the way to off, the lamp is still saved as off."""
    states = {"light.a": _light("off")}
    manager, hass = _manager(states)
    manager.config["lights"] = ["light.a"]
    manager._looks = {"light.a": {"rgb_color": [255, 200, 150]}}
    with (
        patch(
            "custom_components.alarmo_plus.indicators.async_call_later",
            return_value=lambda: None,
        ),
        patch("custom_components.alarmo_plus.indicators.LOOK_PAUSE", 0.05),
    ):
        await manager.async_indicate("armed_away")
        restore = asyncio.create_task(manager._async_restore())
        await asyncio.sleep(0.01)  # lit in its own colour now
        states["light.a"] = _light("on", color_mode="rgb", rgb_color=(255, 200, 150))
        await manager.async_indicate("disarmed")
        await restore
    assert manager._saved["light.a"].state == "off"
    # the older give back did not turn off the new indication
    assert hass.services.calls[-1][1] == "turn_on"


def test_look_as_state_attributes():
    """The remembered look gives back the colour mode of its colour."""
    manager, _ = _manager({})
    manager._looks = {
        "light.a": {"brightness": 60, "xy_color": [0.3, 0.4]},
        "light.b": {"color_temp_kelvin": 2700},
    }
    assert manager.look_attributes("light.a") == {
        "brightness": 60,
        "xy_color": [0.3, 0.4],
        "color_mode": "xy",
    }
    assert manager.look_attributes("light.b")["color_mode"] == "color_temp"
    assert manager.look_attributes("light.c") == {}


def _presence(looks):
    indicators, _ = _manager({})
    indicators._looks = looks
    presence = PresenceManager.__new__(PresenceManager)
    presence.hass = SimpleNamespace(data={"alarmo_plus": {"indicators": indicators}})
    return presence


def test_simulation_switches_a_lamp_on_in_its_known_colour():
    """The history has no colour: the colour known by the indicators is used."""
    presence = _presence({"light.a": {"brightness": 60, "rgb_color": [1, 2, 3]}})
    recorded = HistoryState("on", {"friendly_name": "lamp"}, None)
    state = presence._with_known_look("light.a", recorded)
    assert state.attributes["rgb_color"] == [1, 2, 3]
    assert state.attributes["color_mode"] == "rgb"
    # a recorded colour, a lamp turned off or an unknown lamp: unchanged
    coloured = HistoryState("on", {"color_mode": "xy", "xy_color": [0.1, 0.2]}, None)
    assert presence._with_known_look("light.a", coloured) is coloured
    off = HistoryState("off", {}, None)
    assert presence._with_known_look("light.a", off) is off
    assert presence._with_known_look("light.b", recorded) is recorded


async def test_simulation_brightness_replaces_the_recorded_one():
    """Home Assistant refuses brightness and brightness_pct together."""
    hass = SimpleNamespace(services=FakeServices())
    controller = EntityController(hass)
    state = SimpleNamespace(
        state="on",
        attributes={"brightness": 60, "color_mode": "rgb", "rgb_color": [1, 2, 3]},
    )
    await controller.update_entity("light.a", state, False, 40)
    data = hass.services.calls[-1][2]
    assert data == {"brightness_pct": 40, "rgb_color": [1, 2, 3]}
    await controller.update_entity("light.a", state, False, 0)
    assert hass.services.calls[-1][2] == {"brightness": 60, "rgb_color": [1, 2, 3]}
