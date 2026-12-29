"""Tests for the indicator lights."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.presence import EntityController
from custom_components.alarmo_plus.indicators import (
    IndicatorManager,
    hex_to_rgb,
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
