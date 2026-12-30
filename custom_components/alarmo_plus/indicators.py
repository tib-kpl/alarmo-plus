"""Indicator lights: colour lamps that show the state changes of the alarm.

When the alarm changes state, the chosen lamps take a colour for a few seconds
and then go back to exactly what they were doing before (on/off, brightness and
colour).

A lamp that was off is turned off again, but a lamp keeps the colour it last had:
it would come back on in the colour of the indicator (switched on by hand or by
the presence simulation). So the colour and brightness each lamp last had outside
the indications are remembered, and a lamp that was off first gets them back for
a moment before it is turned off.
"""

from __future__ import annotations

import asyncio
import logging
from copy import deepcopy
from typing import Any

from homeassistant.core import Event, Context, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.const import EVENT_STATE_CHANGED
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from . import const
from .presence import EntityController

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.indicators"
STORAGE_VERSION = 1
SAVE_DELAY = 5
LOOKS_STORAGE_KEY = f"{const.DOMAIN}.indicators_looks"
# a lamp that was off gets its own colour back this long before it is turned off
LOOK_PAUSE = 1.0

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
# lamps without colour flash instead, this many times per state (0 = stay lit)
DEFAULT_BLINKS = {
    "disarmed": 1,
    "armed_home": 2,
    "armed_away": 3,
    "armed_night": 2,
    "armed_custom_bypass": 3,
    "armed_vacation": 3,
    "arming": 4,
    "pending": 6,
    "triggered": 10,
}

DEFAULT_CONFIG: dict[str, Any] = {
    "enabled": False,
    "lights": [],
    "duration": 5,
    "brightness": 100,
    "blink_interval": 0.4,
    "states": {
        state: {
            "enabled": True,
            "color": DEFAULT_COLORS[state],
            "blinks": DEFAULT_BLINKS[state],
            # only show this state when the alarm comes from one of these armed
            # modes (empty = always), e.g. disarming after "away"
            "only_from": [],
            # colour lamps flash in colour too, instead of a steady colour
            "blink_color": False,
            # lamps without colour flash (otherwise they just stay lit)
            "blink_plain": True,
            # lamps of this state (empty = the default lamps)
            "lights": [],
            # stay lit (or keep flashing) until the next state change of the alarm
            "until_change": False,
        }
        for state in STATES
    },
}


def config_with_defaults(config: dict | None) -> dict:
    """Stored configuration completed with the default values."""
    merged = deepcopy(DEFAULT_CONFIG)
    config = config or {}
    for key in ("enabled", "lights", "duration", "brightness", "blink_interval"):
        if key in config:
            merged[key] = config[key]
    for state, values in (config.get("states") or {}).items():
        if state in merged["states"]:
            merged["states"][state].update(values)
    return merged


def light_look(attributes) -> dict[str, Any]:
    """The brightness and colour of a lamp that is on, as turn_on parameters."""
    look: dict[str, Any] = {}
    if attributes.get("brightness") is not None:
        look["brightness"] = attributes["brightness"]
    mode = attributes.get("color_mode")
    if mode:
        key = "color_temp_kelvin" if mode == "color_temp" else f"{mode}_color"
        value = attributes.get(key)
        if value is not None:
            look[key] = list(value) if isinstance(value, (list, tuple)) else value
    return look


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
        self._generation = 0
        # the armed mode each area was last in (to know where a disarm comes from)
        self._last_mode: dict[str | None, str] = {}
        # lamps already given back during the current series of indications
        self._restored: set[str] = set()
        # the last state change seen, and what was done with it (for the panel)
        self.last_change: dict[str, Any] | None = None
        # the lamps show a state "until the next change": any change ends it
        self._until_change = False
        # brightness and colour each lamp last had outside the indications
        self._looks_store = Store(hass, STORAGE_VERSION, LOOKS_STORAGE_KEY)
        self._looks: dict[str, dict[str, Any]] = {}
        self._unsub_lights = None
        # lamps lit in their own colour for a moment before being turned off,
        # with the state to give back (what they were before the indications)
        self._pausing: dict[str, Any] = {}

    async def async_load(self) -> None:
        """Load the configuration."""
        self.config = config_with_defaults(await self._store.async_load())
        self._looks = await self._looks_store.async_load() or {}

    @callback
    def async_start(self) -> None:
        """Follow the state changes of the alarm."""
        self._unsub = async_dispatcher_connect(
            self.hass, "alarmo_plus_state_updated", self._async_state_changed
        )
        self._unsub_lights = self.hass.bus.async_listen(
            EVENT_STATE_CHANGED, self._async_light_changed
        )

    async def async_stop(self) -> None:
        """Stop and give the lamps back."""
        if self._unsub:
            self._unsub()
            self._unsub = None
        if self._unsub_lights:
            self._unsub_lights()
            self._unsub_lights = None
        await self._async_restore()

    async def async_delete(self) -> None:
        """Remove the stored configuration."""
        await self._store.async_remove()
        await self._looks_store.async_remove()

    # ------------------------------------------------- colour of the lamps

    def _all_lights(self) -> set[str]:
        """The default lamps and the lamps of every state."""
        lights = set(self.config["lights"])
        for settings in self.config["states"].values():
            lights.update(settings.get("lights") or [])
        return lights

    @callback
    def _async_light_changed(self, event: Event) -> None:
        """Remember the colour of a lamp switched on outside the indications."""
        entity_id = event.data.get("entity_id", "")
        if not entity_id.startswith("light.") or entity_id in self._saved:
            return  # not a lamp, or it is showing the alarm right now
        new_state = event.data.get("new_state")
        if new_state is None or new_state.state != "on":
            return
        if entity_id in self._all_lights():
            self._remember_look(entity_id, new_state)

    def _remember_look(self, entity_id: str, state) -> None:
        look = light_look(state.attributes)
        if look and self._looks.get(entity_id) != look:
            self._looks[entity_id] = look
            self._looks_store.async_delay_save(lambda: self._looks, SAVE_DELAY)

    def look_attributes(self, entity_id: str) -> dict[str, Any]:
        """The last known brightness and colour of a lamp, as state attributes."""
        look = dict(self._looks.get(entity_id) or {})
        for key in list(look):
            if key == "color_temp_kelvin":
                look["color_mode"] = "color_temp"
            elif key.endswith("_color"):
                look["color_mode"] = key.removesuffix("_color")
        return look

    async def _async_give_back(self, entity_id: str, saved, generation: int) -> None:
        """Put a lamp back as it was before the indications."""
        if saved is None or saved.state not in ("on", "off"):
            return
        look = self._looks.get(entity_id) if saved.state == "off" else None
        if look and entity_id.startswith("light."):
            # the lamp was off: its own colour first, or it would keep the
            # colour of the indicator for the next time it is switched on
            await self.hass.services.async_call(
                "light",
                "turn_on",
                dict(look),
                blocking=False,
                target={"entity_id": entity_id},
                context=Context(),
            )
            self._pausing[entity_id] = saved
            try:
                await asyncio.sleep(LOOK_PAUSE)
            finally:
                self._pausing.pop(entity_id, None)
            if generation != self._generation:
                return  # a newer indication took the lamp meanwhile
        await self._controller.update_entity(entity_id, saved, False, 0)

    @callback
    def async_update_config(self, data: dict) -> None:
        """Change the configuration (partial updates are merged)."""
        current = deepcopy(self.config)
        for key in ("enabled", "lights", "duration", "brightness", "blink_interval"):
            if key in data:
                current[key] = data[key]
        for state, values in (data.get("states") or {}).items():
            current["states"][state].update(values)
        self.config = current
        self._store.async_delay_save(lambda: self.config, SAVE_DELAY)

    # ------------------------------------------------------------ indicating

    def _record(self, state: str, result: str) -> None:
        self.last_change = {
            "state": state,
            "result": result,
            "at": dt_util.now().isoformat(),
        }
        _LOGGER.debug("Indicator lights: alarm state %s -> %s", state, result)

    @callback
    def _async_state_changed(self, area_id, old_state, new_state) -> None:
        if not old_state or not new_state:
            return  # restoring the state at startup
        state = str(new_state)
        origin = self._resolve_origin(area_id, str(old_state), state)
        if not self.config["enabled"]:
            self._record(state, "disabled")
            self._end_until_change()
            return
        allowed = self.config["states"].get(state, {}).get("only_from") or []
        if allowed and origin not in allowed:
            self._record(state, "other_origin")
            self._end_until_change()
            return
        self.hass.async_create_task(self._async_handle(state))

    @callback
    def _end_until_change(self) -> None:
        """The alarm changed: a state shown "until the next change" is over."""
        if self._until_change:
            self._until_change = False
            self.hass.async_create_task(self._async_restore())

    def _resolve_origin(self, area_id, old_state: str, new_state: str) -> str | None:
        """The armed mode the alarm comes from, also across pending/triggered."""
        if new_state in const.ARM_MODES:
            self._last_mode[area_id] = new_state
        origin = None
        if old_state in const.ARM_MODES:
            origin = old_state
        elif old_state in ("pending", "triggered"):
            origin = self._last_mode.get(area_id)
        if new_state == "disarmed":
            self._last_mode.pop(area_id, None)
        return origin

    async def _async_handle(self, state: str) -> None:
        result = await self.async_indicate(state)
        self._record(state, result)
        if result != "shown":
            self._end_until_change()

    async def async_indicate(self, state: str, test: bool = False) -> str:
        """Show the colour of `state` on the lamps for a few seconds.

        Returns what happened: "shown", "state_disabled" or "no_lights".
        """
        settings = self.config["states"].get(state)
        if not settings or (not settings["enabled"] and not test):
            return "state_disabled"
        # a state with its own lamps uses them, otherwise the default ones
        chosen = settings.get("lights") or self.config["lights"]
        lights = [e for e in chosen if self.hass.states.get(e)]
        if not lights:
            return "no_lights"
        # remember what each lamp was doing, but only once per series of
        # indications: the state of a lamp that is flashing or just given back
        # (the device may not have reported it yet) is not "what it was"
        for entity_id in lights:
            if entity_id in self._pausing:
                # it is lit in its own colour only on the way to off
                self._saved[entity_id] = self._pausing.pop(entity_id)
            elif entity_id not in self._saved:
                current = self.hass.states.get(entity_id)
                self._saved[entity_id] = current
                if entity_id.startswith("light.") and current.state == "on":
                    self._remember_look(entity_id, current)
            self._restored.discard(entity_id)
        self._generation += 1
        generation = self._generation
        rgb = hex_to_rgb(settings["color"])
        blinks = int(settings.get("blinks", 0))
        blink_color = bool(settings.get("blink_color"))
        blink_plain = bool(settings.get("blink_plain", True))
        # a test always ends by itself
        until_change = bool(settings.get("until_change")) and not test
        interval = float(self.config["blink_interval"])
        wait = int(self.config["duration"])
        for entity_id in lights:
            colour = self._has_colour(entity_id)
            # a lamp without colour flashes or stays lit as chosen; a colour lamp
            # flashes in its colour when asked to. Until the change, the number
            # of flashes does not count: they flash until the alarm changes state.
            flashes = blink_color if colour else blink_plain
            if (blinks or until_change) and flashes:
                self.hass.async_create_task(
                    self._async_blink(
                        entity_id,
                        blinks,
                        interval,
                        generation,
                        rgb=rgb if colour else None,
                        forever=until_change,
                    )
                )
                wait = max(wait, int(blinks * 2 * interval) + 1)
            else:
                await self._async_colour(entity_id, rgb)
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        self._until_change = until_change
        if not until_change:
            self._cancel_timer = async_call_later(
                self.hass, wait, self._async_timer_finished
            )
        return "shown"

    def _has_colour(self, entity_id: str) -> bool:
        state = self.hass.states.get(entity_id)
        modes = (state.attributes.get("supported_color_modes") if state else None) or []
        return any(mode in modes for mode in COLOR_MODES)

    async def _async_blink(
        self,
        entity_id: str,
        blinks: int,
        interval: float,
        generation: int,
        rgb: list[int] | None = None,
        forever: bool = False,
    ) -> None:
        """Flash a lamp (in a colour if given), then give it back.

        With `forever` it flashes until a newer indication or the restore.
        """
        data: dict[str, Any] = {"brightness_pct": int(self.config["brightness"])}
        if rgb is not None:
            data["rgb_color"] = rgb
        count = 0
        while forever or count < blinks:
            count += 1
            for on in (True, False):
                if generation != self._generation:
                    return  # a newer indication took over
                await self._async_switch(entity_id, on, data)
                await asyncio.sleep(interval)
        if generation != self._generation:
            return
        self._restored.add(entity_id)
        await self._async_give_back(entity_id, self._saved.get(entity_id), generation)

    async def _async_switch(self, entity_id: str, on: bool, data: dict | None = None):
        """Switch a lamp or a plug on or off."""
        domain = "light" if entity_id.startswith("light.") else "homeassistant"
        await self.hass.services.async_call(
            domain,
            "turn_on" if on else "turn_off",
            # only turning a light on accepts parameters (brightness, colour)
            (data or {}) if domain == "light" and on else {},
            blocking=False,
            target={"entity_id": entity_id},
            context=Context(),
        )

    async def _async_colour(self, entity_id: str, rgb: list[int]) -> None:
        if not entity_id.startswith("light."):
            await self._async_switch(entity_id, True)  # a plug just switches on
            return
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
        self._generation += 1
        self._until_change = False
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        saved, self._saved = self._saved, {}
        restored, self._restored = self._restored, set()
        # all at once: a lamp that was off waits a moment between its colour
        # and turning off
        await asyncio.gather(
            *(
                self._async_give_back(entity_id, state, self._generation)
                for entity_id, state in saved.items()
                if entity_id not in restored  # a flashing lamp is already back
            )
        )
