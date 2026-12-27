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
    )
    manager = IndicatorManager.__new__(IndicatorManager)
    manager.hass = hass
    manager.config = config_with_defaults(
        {"enabled": True, "lights": ["light.a", "light.b"], "duration": 5}
    )
    manager._controller = EntityController(hass)
    manager._saved = {}
    manager._cancel_timer = None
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
    assert config["states"]["armed_away"] == {"enabled": True, "color": "#112233"}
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
