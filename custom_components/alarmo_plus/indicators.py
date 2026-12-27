"""Indicator lights: colour lamps that show the state changes of the alarm.

When the alarm changes state, the chosen lamps take a colour for a few seconds
and then go back to exactly what they were doing before (on/off, brightness and
colour).
"""

from __future__ import annotations

import logging
from copy import deepcopy
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from . import const
from .presence import EntityController

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.indicators"
STORAGE_VERSION = 1
SAVE_DELAY = 5

STATES = [
    "disarmed",
    "armed_home",
    "armed_away",
    "armed_night",
    "armed_custom_bypass",
    "armed_vacation",
    "arming",
    "pending",
    "triggered",
]
DEFAULT_COLORS = {
    "disarmed": "#00c853",
    "armed_home": "#ff8c00",
    "armed_away": "#ff0000",
    "armed_night": "#8000ff",
    "armed_custom_bypass": "#ff00c8",
    "armed_vacation": "#00c8ff",
    "arming": "#ffdc00",
    "pending": "#ff5000",
    "triggered": "#ff0000",
}
COLOR_MODES = ("rgb", "rgbw", "rgbww", "hs", "xy")

DEFAULT_CONFIG: dict[str, Any] = {
    "enabled": False,
    "lights": [],
    "duration": 5,
    "brightness": 100,
    "states": {
        state: {"enabled": True, "color": DEFAULT_COLORS[state]} for state in STATES
    },
}


def config_with_defaults(config: dict | None) -> dict:
    """Stored configuration completed with the default values."""
    merged = deepcopy(DEFAULT_CONFIG)
    config = config or {}
    for key in ("enabled", "lights", "duration", "brightness"):
        if key in config:
            merged[key] = config[key]
    for state, values in (config.get("states") or {}).items():
        if state in merged["states"]:
            merged["states"][state].update(values)
    return merged


def hex_to_rgb(value: str) -> list[int]:
    """'#ff8800' to [255, 136, 0]."""
    value = value.lstrip("#")
    return [int(value[i : i + 2], 16) for i in (0, 2, 4)]


class IndicatorManager:
    """Shows the state of the alarm on colour lamps."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the manager."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.config: dict = deepcopy(DEFAULT_CONFIG)
        self._controller = EntityController(hass)
        self._saved: dict[str, Any] = {}
        self._cancel_timer = None
        self._unsub = None

    async def async_load(self) -> None:
        """Load the configuration."""
        self.config = config_with_defaults(await self._store.async_load())

    @callback
    def async_start(self) -> None:
        """Follow the state changes of the alarm."""
        self._unsub = async_dispatcher_connect(
            self.hass, "alarmo_plus_state_updated", self._async_state_changed
        )

    async def async_stop(self) -> None:
        """Stop and give the lamps back."""
        if self._unsub:
            self._unsub()
            self._unsub = None
        await self._async_restore()

    async def async_delete(self) -> None:
        """Remove the stored configuration."""
        await self._store.async_remove()

    @callback
    def async_update_config(self, data: dict) -> None:
        """Change the configuration (partial updates are merged)."""
        current = deepcopy(self.config)
        for key in ("enabled", "lights", "duration", "brightness"):
            if key in data:
                current[key] = data[key]
        for state, values in (data.get("states") or {}).items():
            current["states"][state].update(values)
        self.config = current
        self._store.async_delay_save(lambda: self.config, SAVE_DELAY)

    # ------------------------------------------------------------ indicating

    @callback
    def _async_state_changed(self, area_id, old_state, new_state) -> None:
        if not old_state or not self.config["enabled"] or not new_state:
            return  # nothing at startup, nothing when switched off
        self.hass.async_create_task(self.async_indicate(str(new_state)))

    async def async_indicate(self, state: str, test: bool = False) -> None:
        """Show the colour of `state` on the lamps for a few seconds."""
        settings = self.config["states"].get(state)
        if not settings or (not settings["enabled"] and not test):
            return
        lights = [e for e in self.config["lights"] if self.hass.states.get(e)]
        if not lights:
            return
        if not self._saved:
            # remember what the lamps were doing, but only once: when the alarm
            # changes state again before the end, the colours are not "saved"
            self._saved = {e: self.hass.states.get(e) for e in lights}
        rgb = hex_to_rgb(settings["color"])
        for entity_id in lights:
            await self._async_colour(entity_id, rgb)
        if self._cancel_timer:
            self._cancel_timer()
        self._cancel_timer = async_call_later(
            self.hass, int(self.config["duration"]), self._async_timer_finished
        )

    async def _async_colour(self, entity_id: str, rgb: list[int]) -> None:
        state = self.hass.states.get(entity_id)
        modes = state.attributes.get("supported_color_modes") or []
        data: dict[str, Any] = {"brightness_pct": int(self.config["brightness"])}
        if any(mode in modes for mode in COLOR_MODES):
            data["rgb_color"] = rgb
        await self.hass.services.async_call(
            "light",
            "turn_on",
            data,
            blocking=False,
            target={"entity_id": entity_id},
            context=Context(),
        )

    @callback
    def _async_timer_finished(self, _now) -> None:
        self._cancel_timer = None
        self.hass.async_create_task(self._async_restore())

    async def _async_restore(self) -> None:
        """Put the lamps back as they were before the first colour."""
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        saved, self._saved = self._saved, {}
        for entity_id, state in saved.items():
            if state is None or state.state not in ("on", "off"):
                continue
            await self._controller.update_entity(entity_id, state, False, 0)
