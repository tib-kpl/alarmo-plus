"""Sirens: sound the chosen sirens while the alarm is triggered.

When an area is triggered the sirens are switched on, unless the alarm is silent
(every sensor that caused it is a silent one); if a normal sensor then triggers
too, the alarm becomes audible and the sirens start. They are switched off again
when no area is triggered any more (disarmed, or back to armed once the trigger
time is over), after an optional maximum duration, or by hand from the panel.
Only the sirens Alarmo switched on are switched off.
"""

from __future__ import annotations

import logging
from copy import deepcopy
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)

from . import const

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.sirens"
STORAGE_VERSION = 1
SAVE_DELAY = 5

SIREN_DOMAINS = ("siren", "switch", "input_boolean")
# SirenEntityFeature.VOLUME_SET
FEATURE_VOLUME_SET = 8
TEST_SECONDS = 3

DEFAULT_CONFIG: dict[str, Any] = {
    "enabled": False,
    "sirens": [],
    # the areas whose alarm sounds the sirens (empty = every area)
    "areas": [],
    # switch the sirens off after this many minutes (0 = until the alarm stops)
    "max_minutes": 0,
    # volume in % for sirens that support it (None = the siren's own setting)
    "volume": None,
}
CONFIG_KEYS = tuple(DEFAULT_CONFIG)


def config_with_defaults(config: dict | None) -> dict:
    """Stored configuration completed with the default values."""
    merged = deepcopy(DEFAULT_CONFIG)
    for key, value in (config or {}).items():
        if key in CONFIG_KEYS:
            merged[key] = value
    return merged


class SirenManager:
    """Sounds the sirens while the alarm is triggered."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the manager."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.config: dict = deepcopy(DEFAULT_CONFIG)
        self._unsub = []
        self._cancel_timer = None
        # the areas (within the chosen ones) that are triggered right now
        self._triggered: set[str] = set()
        # triggered areas whose alarm is silent, so far: no siren for them yet
        self._silent: set[str] = set()
        # the sirens Alarmo switched on, and why ("alarm" or "test")
        self.active: list[str] = []
        self.reason: str | None = None
        # the last thing done (or not done) with the sirens, for the panel
        self.last_event: dict[str, Any] | None = None

    async def async_load(self) -> None:
        """Load the configuration."""
        self.config = config_with_defaults(await self._store.async_load())

    @callback
    def async_start(self) -> None:
        """Follow the state changes of the alarm."""
        self._unsub = [
            async_dispatcher_connect(
                self.hass, "alarmo_plus_state_updated", self._async_state_changed
            ),
            async_dispatcher_connect(
                self.hass, "alarmo_plus_event", self._async_alarm_event
            ),
        ]

    async def async_stop(self) -> None:
        """Stop following the alarm and silence the sirens."""
        while self._unsub:
            self._unsub.pop()()
        await self.async_silence("unload")

    async def async_delete(self) -> None:
        """Remove the stored configuration."""
        await self._store.async_remove()

    @callback
    def async_update_config(self, data: dict) -> None:
        """Change the configuration (partial updates are merged)."""
        current = deepcopy(self.config)
        for key in CONFIG_KEYS:
            if key in data:
                current[key] = data[key]
        self.config = current
        self._store.async_delay_save(lambda: self.config, SAVE_DELAY)
        if not current["enabled"] and self.reason == "alarm":
            self.hass.async_create_task(self.async_silence("disabled"))

    def as_dict(self) -> dict:
        """Configuration and live status, for the panel."""
        return {
            **config_with_defaults(self.config),
            "active": list(self.active),
            "reason": self.reason,
            "last_event": self.last_event,
        }

    # ------------------------------------------------------------ alarm

    def _in_scope(self, area_id) -> bool:
        if area_id is None:
            return False  # the master follows the areas: they are enough
        areas = self.config["areas"]
        return not areas or area_id in areas

    def _is_silent(self, area_id) -> bool:
        """Whether the alarm of the area is a silent one."""
        entity = (self.hass.data.get(const.DOMAIN, {}).get("areas") or {}).get(area_id)
        return bool(getattr(entity, "silent", False))

    @callback
    def _async_state_changed(self, area_id, old_state, new_state) -> None:
        if not old_state or not new_state:
            return  # restoring the state at startup
        if not self._in_scope(area_id):
            return
        if str(new_state) == "triggered":
            if area_id not in self._triggered:
                self._triggered.add(area_id)
                self._area_triggered(area_id)
            return
        if area_id not in self._triggered:
            return
        self._triggered.discard(area_id)
        self._silent.discard(area_id)
        if not self._triggered and self.reason == "alarm":
            reason = "disarmed" if str(new_state) == "disarmed" else "alarm_over"
            self.hass.async_create_task(self.async_silence(reason, area_id))

    @callback
    def _area_triggered(self, area_id: str) -> None:
        if not self.config["enabled"]:
            self._record("ignored", "disabled", area_id)
        elif self._is_silent(area_id):
            self._silent.add(area_id)
            self._record("ignored", "silent", area_id)
        else:
            self._start(area_id)

    @callback
    def _async_alarm_event(self, event, area_id=None, args=None) -> None:
        """A silent alarm becomes audible when a normal sensor triggers too."""
        if event != const.EVENT_TRIGGER or area_id not in self._silent:
            return
        if self._is_silent(area_id) or not self.config["enabled"]:
            return
        self._silent.discard(area_id)
        self._start(area_id)

    @callback
    def _start(self, area_id: str) -> None:
        if self.reason == "alarm":
            return
        # set now: an area triggered in the same instant must not sound the
        # sirens a second time
        self.reason = "alarm"
        self.hass.async_create_task(self._async_sound(area_id))

    async def _async_sound(self, area_id: str) -> None:
        sirens = await self._async_turn_on("alarm")
        if not sirens:
            self.reason = None
            self._record("ignored", "no_sirens", area_id)
            return
        self._record("started", "triggered", area_id)
        self._log(area_id, f"sirens on: {', '.join(sirens)}")
        minutes = int(self.config["max_minutes"] or 0)
        if minutes:
            self._cancel_timer = async_call_later(
                self.hass, minutes * 60, self._async_max_duration
            )

    @callback
    def _async_max_duration(self, _now) -> None:
        self._cancel_timer = None
        area_id = next(iter(self._triggered), None)
        self.hass.async_create_task(self.async_silence("max_duration", area_id))

    # ------------------------------------------------------------ test

    async def async_test(self, seconds: int = TEST_SECONDS) -> str:
        """Sound the sirens for a few seconds. Never interrupts a real alarm."""
        if self.reason == "alarm":
            return "alarm_active"
        if not await self._async_turn_on("test"):
            return "no_sirens"
        self._record("started", "test")
        self._cancel_timer = async_call_later(self.hass, seconds, self._async_test_over)
        return "started"

    @callback
    def _async_test_over(self, _now) -> None:
        self._cancel_timer = None
        if self.reason == "test":
            self.hass.async_create_task(self.async_silence("test_over"))

    # ------------------------------------------------------------ switching

    async def _async_turn_on(self, reason: str) -> list[str]:
        """Switch the available sirens on; returns those switched on."""
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        sirens = [
            entity_id
            for entity_id in self.config["sirens"]
            if (state := self.hass.states.get(entity_id))
            and state.state not in ("unavailable", "unknown")
        ]
        if not sirens:
            return []
        self.active = sirens
        self.reason = reason
        for entity_id in sirens:
            await self._async_switch(entity_id, True)
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
        return sirens

    async def async_silence(self, reason: str = "manual", area_id=None) -> bool:
        """Switch off the sirens Alarmo switched on. False if none were on."""
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        active, self.active = self.active, []
        was_alarm = self.reason == "alarm"
        self.reason = None
        if not active:
            return False
        for entity_id in active:
            await self._async_switch(entity_id, False)
        if reason != "unload":
            self._record("stopped", reason, area_id)
            if was_alarm:
                self._log(area_id, f"sirens off ({reason.replace('_', ' ')})")
            async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
        return True

    async def _async_switch(self, entity_id: str, on: bool) -> None:
        domain = entity_id.split(".", 1)[0]
        data: dict[str, Any] = {}
        if domain == "siren":
            service_domain = "siren"
            volume = self.config["volume"]
            state = self.hass.states.get(entity_id)
            features = (state.attributes.get("supported_features") if state else 0) or 0
            if on and volume is not None and features & FEATURE_VOLUME_SET:
                data["volume_level"] = round(int(volume) / 100, 2)
        else:
            service_domain = "homeassistant"
        try:
            await self.hass.services.async_call(
                service_domain,
                "turn_on" if on else "turn_off",
                data,
                blocking=False,
                target={"entity_id": entity_id},
                context=Context(),
            )
        except Exception as err:  # one siren must not stop the others
            _LOGGER.error(
                "Could not switch %s %s: %s", entity_id, "on" if on else "off", err
            )

    # ------------------------------------------------------------ reporting

    def _record(self, action: str, reason: str, area_id=None) -> None:
        self.last_event = {
            "action": action,
            "reason": reason,
            "area": area_id,
            "at": dt_util.now().isoformat(),
        }
        _LOGGER.debug("Sirens: %s (%s)", action, reason)

    def _log(self, area_id, message: str) -> None:
        """Write to the logbook of the area."""
        entity = (self.hass.data.get(const.DOMAIN, {}).get("areas") or {}).get(area_id)
        if entity is None:
            return
        self.hass.bus.async_fire(
            f"{const.DOMAIN}_activity",
            {
                "name": getattr(entity, "name", None) or const.NAME,
                "entity_id": entity.entity_id,
                "message": message,
            },
        )
