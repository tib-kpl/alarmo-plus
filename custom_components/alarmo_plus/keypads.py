"""Keypads driven by Alarmo (Ring Alarm keypads, and more models to come).

Replaces the usual blueprints: the keys of each keypad arm and disarm its area
(the code typed is checked by Alarmo), and the keypad shows the state of the
area (disarmed, armed home, armed away, exit and entry delay with a countdown,
alarm, code refused, sensors open). Only disarmed, home and away are shown: the
other modes do not exist on these keypads.

What is specific to a model (which events bring its keys, how its display is
set) lives in keypad_drivers.py.
"""

from __future__ import annotations

import time
import logging
from copy import deepcopy
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)

from . import const
from .keypad_drivers import DRIVERS, PANIC_KEYS, KeypadDriver

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.keypads"
STORAGE_VERSION = 1
SAVE_DELAY = 5

EVENT_KEYPAD = f"{const.DOMAIN}_keypad"

# a second press of the arm key (or Enter) within this time arms anyway when
# sensors were open at the first press
FORCE_WINDOW = 15
# the same key with the same code again within this time is the same press
REPEAT_SECONDS = 1.0
# after a start, the devices need a moment before the keypads listen
RESEND_DELAY = 30

STATES_SHOWN = (
    "disarmed",
    "armed_home",
    "armed_away",
    "arming",
    "pending",
    "triggered",
)
DISPLAYS = (*STATES_SHOWN, "bypass", "invalid_code")
DEFAULT_MODEL = "ring_v2"
# names of the first version of this page
OLD_MODELS = {"v1": "ring_v1", "v2": "ring_v2"}

DEFAULT_KEYPAD: dict[str, Any] = {
    "name": "",
    "device_id": "",
    "model": DEFAULT_MODEL,
    # area whose alarm the keypad arms and shows (None: the master)
    "area": None,
    "enabled": True,
    # a second press arms anyway when sensors are open
    "force_arm": True,
    # the help key of the model (police, panic) triggers the alarm
    "panic_trigger": False,
}
KEYPAD_KEYS = (*DEFAULT_KEYPAD, "id")


def keypad_with_defaults(keypad: dict) -> dict:
    """A stored keypad completed with the default values."""
    merged = deepcopy(DEFAULT_KEYPAD)
    for key, value in keypad.items():
        if key in KEYPAD_KEYS:
            merged[key] = value
    merged["model"] = OLD_MODELS.get(merged["model"], merged["model"])
    if merged["model"] not in DRIVERS:
        merged["model"] = DEFAULT_MODEL
    return merged


class KeypadManager:
    """Connects the keypads to the alarm."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the manager."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.keypads: list[dict] = []
        self._unsubs: list = []
        self._cancel_resend = None
        # last press per keypad, to drop the repeats of one press
        self._last_press: dict[str, tuple[str, Any, float]] = {}
        # arm refused because of open sensors: (mode, code, time) per keypad
        self._force: dict[str, tuple[str, Any, float]] = {}
        # what happened last on each keypad, for the panel
        self.last_event: dict[str, dict] = {}

    async def async_load(self) -> None:
        """Load the configuration."""
        data = await self._store.async_load()
        keypads = data.get("keypads", []) if isinstance(data, dict) else []
        self.keypads = [keypad_with_defaults(k) for k in keypads if k.get("id")]

    @callback
    def _data(self) -> dict:
        return {"keypads": self.keypads}

    @staticmethod
    def driver(keypad: dict) -> KeypadDriver:
        """The driver of the model of a keypad."""
        return DRIVERS.get(keypad["model"]) or DRIVERS[DEFAULT_MODEL]

    @callback
    def async_start(self) -> None:
        """Listen to the keypads and to the alarm."""

        @callback
        def _from_keypad(event_data) -> bool:
            return event_data.get("device_id") in {
                k["device_id"] for k in self.keypads if k["enabled"]
            }

        events = {event for driver in DRIVERS.values() for event in driver.events}
        self._unsubs = [
            self.hass.bus.async_listen(
                event, self._async_event, event_filter=_from_keypad
            )
            for event in sorted(events)
        ]
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, "alarmo_plus_state_updated", self._async_state_changed
            )
        )
        self._cancel_resend = async_call_later(
            self.hass, RESEND_DELAY, self._async_resend_all
        )

    @callback
    def async_stop(self) -> None:
        """Stop listening."""
        if self._cancel_resend:
            self._cancel_resend()
            self._cancel_resend = None
        while self._unsubs:
            self._unsubs.pop()()

    async def async_delete(self) -> None:
        """Remove the stored configuration."""
        await self._store.async_remove()

    # ------------------------------------------------------------ config

    @callback
    def async_save_keypad(self, keypad: dict) -> str:
        """Add a keypad (no id) or change one; returns its id."""
        item = keypad_with_defaults(keypad)
        if not item.get("id"):
            item["id"] = dt_util.utcnow().strftime("%Y%m%d%H%M%S%f")
            self.keypads.append(item)
        else:
            index = next(
                (i for i, k in enumerate(self.keypads) if k["id"] == item["id"]), None
            )
            if index is None:
                self.keypads.append(item)
            else:
                self.keypads[index] = item
        self._changed()
        self.hass.async_create_task(self._async_show_state(item))
        return item["id"]

    @callback
    def async_remove_keypad(self, keypad_id: str) -> None:
        """Forget a keypad."""
        self.keypads = [k for k in self.keypads if k["id"] != keypad_id]
        self.last_event.pop(keypad_id, None)
        self._changed()

    def _changed(self) -> None:
        self._store.async_delay_save(self._data, SAVE_DELAY)
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

    def as_dict(self) -> dict:
        """The keypads, what happened last, the models and the keypads found."""
        return {
            "keypads": deepcopy(self.keypads),
            "last_event": deepcopy(self.last_event),
            "models": [driver.describe() for driver in DRIVERS.values()],
            "available": self.available_devices(),
        }

    def available_devices(self) -> list[dict]:
        """The devices one of the drivers recognises, with their model."""
        registry = dr.async_get(self.hass)
        found = []
        for device in registry.devices.values():
            model = None
            for name, driver in DRIVERS.items():
                try:
                    if driver.matches(device):
                        model = name
                        break
                except Exception as err:  # an odd device must not hide the page
                    _LOGGER.debug("Keypad check of %s failed: %s", device.id, err)
            if model:
                found.append(
                    {
                        "device_id": device.id,
                        "name": device.name_by_user
                        or device.name
                        or device.model
                        or "",
                        "model": model,
                    }
                )
        return sorted(found, key=lambda item: item["name"])

    # ------------------------------------------------------------ alarm

    def _entity(self, area_id):
        data = self.hass.data.get(const.DOMAIN, {})
        if area_id in (None, "", "master"):
            return data.get("master")
        return (data.get("areas") or {}).get(area_id)

    @callback
    def _async_state_changed(self, area_id, old_state, new_state) -> None:
        if new_state is None:
            return
        entity = self._entity(area_id)
        for keypad in self.keypads:
            if keypad["enabled"] and (keypad["area"] or None) == (area_id or None):
                self._force.pop(keypad["id"], None)
                self.hass.async_create_task(
                    self._async_show(keypad, str(new_state), entity)
                )

    async def _async_resend_all(self, _now=None) -> None:
        self._cancel_resend = None
        for keypad in self.keypads:
            await self._async_show_state(keypad)

    async def _async_show_state(self, keypad: dict) -> str:
        """Show a keypad the current state of its area."""
        if not keypad["enabled"]:
            return "disabled"
        entity = self._entity(keypad["area"])
        state = getattr(entity, "state", None) if entity else None
        if not state:
            return "no_alarm"
        await self._async_show(keypad, str(state), entity)
        return "sent"

    async def _async_show(self, keypad: dict, display: str, entity=None) -> None:
        """Send a display to a keypad (night, vacation... are not shown)."""
        if display in ("arming", "pending"):
            delay = getattr(entity, "delay", None) if entity else None
        else:
            delay = None
        await self._async_send(keypad, display, delay)

    async def _async_send(self, keypad: dict, display: str, delay=None) -> None:
        if display not in DISPLAYS or not keypad["device_id"]:
            return
        call = self.driver(keypad).display(display, keypad, delay)
        if call is None:
            return
        domain, service, data = call
        try:
            await self.hass.services.async_call(
                domain,
                service,
                data,
                blocking=False,
                target={"device_id": keypad["device_id"]},
            )
        except Exception as err:  # a keypad must not break the alarm
            _LOGGER.warning(
                "Could not update the keypad %s: %s",
                keypad["name"] or keypad["id"],
                err,
            )

    async def async_test(self, keypad_id: str, display: str | None = None) -> str:
        """Show the state of the alarm (or one display) on a keypad."""
        keypad = next((k for k in self.keypads if k["id"] == keypad_id), None)
        if keypad is None:
            return "not_found"
        if display is None:
            return await self._async_show_state(keypad)
        await self._async_send(keypad, display, 30)
        return "sent"

    # ------------------------------------------------------------ keys

    @callback
    def _async_event(self, event: Event) -> None:
        device_id = event.data.get("device_id")
        for keypad in self.keypads:
            if not keypad["enabled"] or keypad["device_id"] != device_id:
                continue
            press = self.driver(keypad).read_key(event.event_type, event.data)
            if press is None or self._is_repeat(keypad, *press):
                continue
            self.hass.async_create_task(self._async_handle(keypad, *press))

    def _is_repeat(self, keypad: dict, key: str, code) -> bool:
        now = time.monotonic()
        last = self._last_press.get(keypad["id"])
        self._last_press[keypad["id"]] = (key, code, now)
        return bool(last and last[:2] == (key, code) and now - last[2] < REPEAT_SECONDS)

    async def _async_handle(self, keypad: dict, key: str, code) -> None:
        """Act on a key of a keypad."""
        entity = self._entity(keypad["area"])
        if entity is None:
            self._record(keypad, key, "no_alarm")
        elif key in PANIC_KEYS:
            await self._async_panic(keypad, entity, key)
        elif key == "cancel":
            self._force.pop(keypad["id"], None)
            self._record(keypad, key, "cancelled")
        elif key in ("arm_away", "arm_home"):
            await self._async_arm(keypad, entity, key.split("_")[1], code)
        elif key == "enter" and not code:
            force = self._pending_force(keypad)
            if force:
                # Enter confirms arming with the open sensors
                await self._async_arm(keypad, entity, force[0], None)
            else:
                # the keypad sends Enter without a code after some keys
                self._record(keypad, key, "no_code")
        elif key in ("enter", "disarm"):
            await self._async_disarm(keypad, entity, key, code)

    def _pending_force(self, keypad: dict):
        force = self._force.get(keypad["id"])
        if force and time.monotonic() - force[2] > FORCE_WINDOW:
            self._force.pop(keypad["id"], None)
            return None
        return force

    async def _async_panic(self, keypad: dict, entity, key: str) -> None:
        self.hass.bus.async_fire(
            EVENT_KEYPAD,
            {
                "keypad": keypad["name"],
                "device_id": keypad["device_id"],
                "area": keypad["area"],
                "key": key,
            },
        )
        trigger = keypad["panic_trigger"] and key == self.driver(keypad).trigger_key
        if trigger:
            await entity.async_alarm_trigger()
        self._record(keypad, key, "triggered" if trigger else "event")

    async def _async_disarm(self, keypad: dict, entity, key: str, code) -> None:
        if str(entity.state) == "disarmed":
            self._record(keypad, key, "already_disarmed")
        elif await entity.async_alarm_disarm(code):
            self._record(keypad, key, "disarmed")
        else:
            await self._async_send(keypad, "invalid_code")
            self._record(keypad, key, "invalid_code")

    async def _async_arm(self, keypad: dict, entity, mode: str, code) -> None:
        key = f"arm_{mode}"
        force = self._pending_force(keypad)
        again = bool(force and force[0] == mode and keypad["force_arm"])
        if again and not code:
            code = force[1]  # the code typed at the first press
        self._force.pop(keypad["id"], None)
        result = await entity.async_service_arm_handler(
            code, mode, skip_delay=False, force=again
        )
        reason = result.get("reason")
        if result.get("armed"):
            self._record(keypad, key, "forced" if again else reason or "ok")
        elif reason == "invalid_code":
            await self._async_send(keypad, "invalid_code")
            self._record(keypad, key, reason)
        elif reason == "open_sensors":
            if keypad["force_arm"]:
                self._force[keypad["id"]] = (mode, code, time.monotonic())
            await self._async_send(keypad, "bypass")
            self._record(keypad, key, reason, result.get("sensors"))
        else:
            self._record(keypad, key, reason or "refused")

    def _record(self, keypad: dict, key: str, result: str, sensors=None) -> None:
        self.last_event[keypad["id"]] = {
            "key": key,
            "result": result,
            "sensors": sensors or [],
            "at": dt_util.now().isoformat(),
        }
        _LOGGER.debug("Keypad %s: %s -> %s", keypad["name"], key, result)
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
