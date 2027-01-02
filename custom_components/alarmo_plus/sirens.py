"""Sirens: sound the chosen sirens while the alarm is triggered.

When an area is triggered the sirens are switched on, unless the alarm is silent
(every sensor that caused it is a silent one); if a normal sensor then triggers
too, the alarm becomes audible and the sirens start. They are switched off again
when no area is triggered any more (disarmed, or back to armed once the trigger
time is over), after an optional maximum duration, or by hand from the panel.
Only the sirens Alarmo switched on are switched off.

Each siren has its own settings and model (siren_drivers.py): a generic one is
an entity switched on and off; a Ring Alarm Outdoor Siren also flashes its red
light with the sound, lights its logo at night and flashes its green light when
the alarm changes.
"""

from __future__ import annotations

import logging
from copy import deepcopy
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.setup import async_when_setup
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
)
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)

from . import const
from .helpers import all_devices
from .siren_drivers import (
    DRIVERS,
    SIREN_DOMAINS,
    SirenDriver,
    siren_with_defaults,
)

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.sirens"
STORAGE_VERSION = 1
SAVE_DELAY = 5

__all__ = ["SIREN_DOMAINS", "SirenManager", "config_with_defaults"]

TEST_SECONDS = 3
# the logo stays lit this long when tested
LOGO_TEST_SECONDS = 10
# after a start, the devices need a moment before they listen
RESEND_DELAY = 30
SUN = "sun.sun"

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
    """Stored configuration completed with the default values.

    The sirens were a list of entities at first: each becomes a generic siren.
    """
    merged = deepcopy(DEFAULT_CONFIG)
    for key, value in (config or {}).items():
        if key in CONFIG_KEYS:
            merged[key] = value
    sirens = []
    for item in merged["sirens"] or []:
        siren = siren_with_defaults(item)
        if siren["id"] and siren["id"] not in {s["id"] for s in sirens}:
            sirens.append(siren)
    merged["sirens"] = sirens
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
        # the end of the longest sound, one timer for each duration
        self._max_timers: list = []
        # the last settled state of each alarm (not in an exit or entry delay)
        self._settled: dict = {}
        # the areas (within the chosen ones) that are triggered right now
        self._triggered: set[str] = set()
        # triggered areas whose alarm is silent, so far: no siren for them yet
        self._silent: set[str] = set()
        # the sirens Alarmo switched on, and why ("alarm" or "test")
        self.active: list[str] = []
        self.reason: str | None = None
        # the last thing done (or not done) with the sirens, for the panel
        self.last_event: dict[str, Any] | None = None
        # tests of one feature of one siren running: (siren id, what) -> cancel
        self._tests: dict[tuple[str, str], Any] = {}
        self._started = False

    async def async_load(self) -> None:
        """Load the configuration."""
        self.config = config_with_defaults(await self._store.async_load())

    @callback
    def async_start(self) -> None:
        """Follow the state changes of the alarm, and the sun for the logos."""
        self._unsub = [
            async_dispatcher_connect(
                self.hass, "alarmo_plus_state_updated", self._async_state_changed
            ),
            async_dispatcher_connect(
                self.hass, "alarmo_plus_event", self._async_alarm_event
            ),
            async_track_state_change_event(self.hass, SUN, self._async_sun_changed),
            async_call_later(self.hass, RESEND_DELAY, self._async_apply_night_all),
        ]
        self._started = True
        # MQTT may be set up after Alarmo: called when it is (at once if it is)
        async_when_setup(self.hass, "mqtt", self._async_mqtt_ready)

    async def _async_mqtt_ready(self, hass, _component) -> None:
        if not getattr(self, "_started", False):
            return
        from homeassistant.components import mqtt  # noqa: PLC0415

        if await mqtt.async_wait_for_mqtt_client(hass) and self._started:
            await self._async_follow_zigbee2mqtt()

    async def _async_follow_zigbee2mqtt(self) -> None:
        """Read what the devices of Zigbee2MQTT can do (<base>/bridge/devices).

        Only the devices it describes as sirens are offered as Zigbee sirens.
        """
        from homeassistant.components import mqtt  # noqa: PLC0415

        driver = DRIVERS.get("zigbee_warning")
        if driver is None or not hasattr(driver, "read_bridge_devices"):
            return
        bases = {"zigbee2mqtt"}
        for device in all_devices(dr.async_get(self.hass)):
            for ident in device.identifiers or ():
                if len(ident) > 1 and ident[0] == "mqtt":
                    if str(ident[1]).startswith("zigbee2mqtt_bridge_"):
                        bases.add(str(ident[1]).removeprefix("zigbee2mqtt_bridge_"))

        @callback
        def _received(msg) -> None:
            driver.read_bridge_devices(msg.payload)
            # the panel offers the sirens now described
            async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

        for base in bases:
            try:
                self._unsub.append(
                    await mqtt.async_subscribe(
                        self.hass, f"{base}/bridge/devices", _received
                    )
                )
            except Exception as err:  # no Zigbee2MQTT siren is offered then
                _LOGGER.debug("Zigbee2MQTT devices of %s not read: %s", base, err)

    async def async_stop(self) -> None:
        """Stop following the alarm and silence the sirens."""
        self._started = False
        while self._unsub:
            self._unsub.pop()()
        for cancel in self._tests.values():
            cancel()
        self._tests = {}
        await self.async_silence("unload")

    async def async_delete(self) -> None:
        """Remove the stored configuration."""
        await self._store.async_remove()

    @callback
    def async_update_config(self, data: dict) -> None:
        """Change the configuration (partial updates are merged).

        A list of entities for "sirens" (the first version of the page) sets the
        generic sirens and keeps the others.
        """
        current = deepcopy(self.config)
        for key in CONFIG_KEYS:
            if key in data:
                current[key] = data[key]
        if "sirens" in data and all(isinstance(s, str) for s in data["sirens"]):
            kept = [s for s in self.config["sirens"] if s["model"] != "generic"]
            old = {s["id"]: s for s in self.config["sirens"]}
            current["sirens"] = [old.get(e) or e for e in data["sirens"]] + kept
        self.config = config_with_defaults(current)
        self._save()
        if not self.config["enabled"] and self.reason == "alarm":
            self.hass.async_create_task(self.async_silence("disabled"))

    def _save(self) -> None:
        self._store.async_delay_save(lambda: self.config, SAVE_DELAY)

    @callback
    def async_save_siren(self, siren: dict) -> str:
        """Add a siren (no id) or change one; returns its id."""
        item = siren_with_defaults(siren)
        if not item["id"]:
            item["id"] = dt_util.utcnow().strftime("%Y%m%d%H%M%S%f")
        sirens = list(self.config["sirens"])
        index = next((i for i, s in enumerate(sirens) if s["id"] == item["id"]), None)
        if index is None:
            sirens.append(item)
        else:
            sirens[index] = item
        self.config = {**self.config, "sirens": sirens}
        self._save()
        # its logo follows the new settings (off included) right away
        self.hass.async_create_task(self._async_apply_night(item, force=True))
        return item["id"]

    @callback
    def async_remove_siren(self, siren_id: str) -> None:
        """Forget a siren (its logo is switched off)."""
        siren = self.siren(siren_id)
        if siren is None:
            return
        self.config = {
            **self.config,
            "sirens": [s for s in self.config["sirens"] if s["id"] != siren_id],
        }
        self._save()
        off = {**siren, "logo": "off"}
        self.hass.async_create_task(self._async_apply_night(off, force=True))

    def siren(self, siren_id: str) -> dict | None:
        """A siren by its id."""
        return next((s for s in self.config["sirens"] if s["id"] == siren_id), None)

    @staticmethod
    def driver(siren: dict) -> SirenDriver:
        """The driver of the model of a siren."""
        return DRIVERS.get(siren["model"]) or DRIVERS["generic"]

    def available_devices(self) -> list[dict]:
        """The devices a model other than the generic one recognises."""
        registry = dr.async_get(self.hass)
        # the integrations that give each device a siren entity
        platforms: dict[str, set[str]] = {}
        for entry in er.async_get(self.hass).entities.values():
            if entry.domain == "siren" and entry.device_id:
                platforms.setdefault(entry.device_id, set()).add(entry.platform)
        found = []
        for device in all_devices(registry):
            for name, driver in DRIVERS.items():
                if driver.uses_entity:
                    continue
                try:
                    if driver.matches(device, platforms.get(device.id, set())):
                        found.append(
                            {
                                "device_id": device.id,
                                "name": device.name_by_user
                                or device.name
                                or device.model
                                or "",
                                "model": name,
                                # what the device can do (Zigbee sirens)
                                **(
                                    {
                                        "caps": driver.device_capabilities(
                                            device, platforms.get(device.id, set())
                                        )
                                    }
                                    if hasattr(driver, "device_capabilities")
                                    else {}
                                ),
                            }
                        )
                        break
                except Exception as err:  # an odd device must not hide the page
                    _LOGGER.debug("Siren check of %s failed: %s", device.id, err)
        return sorted(found, key=lambda item: item["name"])

    def as_dict(self) -> dict:
        """Configuration and live status, for the panel."""
        return {
            **config_with_defaults(self.config),
            "active": list(self.active),
            "reason": self.reason,
            "last_event": self.last_event,
            "models": [driver.describe() for driver in DRIVERS.values()],
            "available": self.available_devices(),
            "night": self._night(),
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
        self._changes_to_sirens(area_id, str(old_state), str(new_state))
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
        self._schedule_max_durations()

    def _max_minutes(self, siren: dict | None) -> int:
        """The longest sound of a siren: its own, else the one of the page."""
        own = siren.get("max_minutes") if siren else None
        return int(self.config["max_minutes"] or 0) if own is None else int(own)

    def _schedule_max_durations(self) -> None:
        """A timer for each duration, stopping the sirens that have it."""
        groups: dict[int, list[str]] = {}
        for siren_id in self.active:
            minutes = self._max_minutes(self.siren(siren_id))
            if minutes:
                groups.setdefault(minutes, []).append(siren_id)
        for minutes, ids in groups.items():

            @callback
            def _over(_now, ids=ids) -> None:
                self.hass.async_create_task(self._async_max_duration(ids))

            self._max_timers.append(async_call_later(self.hass, minutes * 60, _over))

    def _cancel_max_durations(self) -> None:
        for cancel in self._max_timers:
            cancel()
        self._max_timers = []

    async def _async_max_duration(self, ids: list[str]) -> None:
        """These sirens reached their longest sound: stop them, the others go on."""
        if self.reason != "alarm":
            return
        area_id = next(iter(self._triggered), None)
        if all(siren_id in ids for siren_id in self.active):
            await self.async_silence("max_duration", area_id)
            return
        for siren_id in ids:
            if siren_id in self.active:
                self.active.remove(siren_id)
                siren = self.siren(siren_id)
                if siren is not None:
                    await self._async_switch(siren, False)
        names = [
            (siren.get("name") or siren.get("entity_id") or siren["id"])
            for siren in map(self.siren, ids)
            if siren is not None
        ]
        self._log(area_id, f"sirens off (max duration): {', '.join(names)}")
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

    # ------------------------------------------------------------ extras

    def _follows(self, siren: dict, area_id) -> bool:
        """Whether the changes of this alarm concern the siren (green light)."""
        wanted = siren.get("area") or None
        if wanted is None and not self.hass.data.get(const.DOMAIN, {}).get("master"):
            return True  # no master: any area
        return wanted == (area_id or None)

    @callback
    def _changes_to_sirens(self, area_id, old: str, new: str) -> None:
        transition = self._transition(area_id, old, new)
        for siren in self.config["sirens"]:
            driver = self.driver(siren)
            if (
                siren["enabled"]
                and driver.reacts_to(siren, old, new, transition)
                and self._follows(siren, area_id)
            ):
                self.hass.async_create_task(
                    driver.async_state(
                        self.hass, siren, old, new, self._call, transition
                    )
                )

    def _alarm_entity(self, area_id):
        data = self.hass.data.get(const.DOMAIN, {})
        if area_id is None or area_id == "master":
            return data.get("master")
        return (data.get("areas") or {}).get(area_id)

    def _transition(self, area_id, old: str, new: str) -> str | None:
        """The change "from>to" between two settled states of an alarm, or None.

        The exit and entry delays are left out: disarmed, then arming for away,
        is disarmed>armed_away at once (the mode comes from the alarm); the end
        of the exit delay is no change. Armed, entry delay, then disarmed is
        armed_away>disarmed.
        """
        if new == "arming":
            target = getattr(self._alarm_entity(area_id), "arm_mode", None)
        elif new == "pending":
            target = None
        else:
            target = new
        before = self._settled.get(area_id)
        if before is None and old not in ("arming", "pending"):
            before = old
        self._settled[area_id] = target or before
        if target and before and target != before:
            return f"{before}>{target}"
        return None

    def _night(self) -> bool:
        state = self.hass.states.get(SUN)
        return bool(state) and state.state == "below_horizon"

    @callback
    def _async_sun_changed(self, event) -> None:
        old, new = event.data.get("old_state"), event.data.get("new_state")
        if old is not None and new is not None and old.state == new.state:
            return
        self.hass.async_create_task(self._async_apply_night_all())

    async def _async_apply_night_all(self, _now=None) -> None:
        for siren in self.config["sirens"]:
            await self._async_apply_night(siren)

    async def _async_apply_night(self, siren: dict, force: bool = False) -> None:
        if not siren["enabled"] and not force:
            return
        if (siren["id"], "logo") in self._tests:
            return  # a test of the logo is running: it restores it at its end
        await self.driver(siren).async_night(
            self.hass, siren, self._night(), self._call, force=force
        )

    async def async_test_siren(self, siren_id: str, what: str) -> str:
        """Test one feature of one siren: siren (a few seconds), green, logo."""
        siren = self.siren(siren_id)
        if siren is None:
            return "not_found"
        driver = self.driver(siren)
        if not driver.supports(self.hass, siren, what):
            return "not_supported"
        if what == "siren" and self.reason == "alarm":
            return "alarm_active"
        if not driver.available(self.hass, siren):
            return "unavailable"
        key = (siren_id, what)
        if key in self._tests:
            self._tests.pop(key)()
        errors: list[str] = []

        async def call(domain, service, data, target) -> None:
            # waits for the device, so that a refused command is said
            if not await self._call(domain, service, data, target, blocking=True):
                errors.append(f"{domain}.{service}")

        await driver.async_test(self.hass, siren, what, True, call)
        if errors:
            return "failed"
        seconds = {"siren": TEST_SECONDS, "logo": LOGO_TEST_SECONDS}.get(what)
        if seconds:

            @callback
            def _over(_now) -> None:
                self._tests.pop(key, None)
                self.hass.async_create_task(
                    self._async_feature_test_over(siren_id, what)
                )

            self._tests[key] = async_call_later(self.hass, seconds, _over)
        return "started"

    async def _async_feature_test_over(self, siren_id: str, what: str) -> None:
        siren = self.siren(siren_id)
        if siren is None:
            return
        if what == "siren" and self.reason != "alarm":
            await self.driver(siren).async_test(
                self.hass, siren, what, False, self._call
            )
        elif what == "logo":
            await self._async_apply_night(siren, force=True)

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
        self._cancel_max_durations()
        sirens = [
            siren
            for siren in self.config["sirens"]
            if siren["enabled"] and self.driver(siren).available(self.hass, siren)
        ]
        if not sirens:
            return []
        self.active = [siren["id"] for siren in sirens]
        self.reason = reason
        for siren in sirens:
            await self._async_switch(siren, True)
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
        return [siren["name"] or siren["entity_id"] or siren["id"] for siren in sirens]

    async def async_silence(self, reason: str = "manual", area_id=None) -> bool:
        """Switch off the sirens Alarmo switched on. False if none were on."""
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None
        self._cancel_max_durations()
        active, self.active = self.active, []
        was_alarm = self.reason == "alarm"
        self.reason = None
        if not active:
            return False
        for siren_id in active:
            siren = self.siren(siren_id)
            if siren is not None:
                await self._async_switch(siren, False)
        if reason != "unload":
            self._record("stopped", reason, area_id)
            if was_alarm:
                self._log(area_id, f"sirens off ({reason.replace('_', ' ')})")
            async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
        return True

    async def _async_switch(self, siren: dict, on: bool) -> None:
        """Sound a siren or stop it; its own volume, else the one of the page."""
        volume = siren.get("volume")
        if volume is None:
            volume = self.config["volume"]
        try:
            await self.driver(siren).async_sound(
                self.hass, siren, on, volume, self._call
            )
        except Exception as err:  # one siren must not stop the others
            _LOGGER.error(
                "Could not switch %s %s: %s",
                siren["name"] or siren["entity_id"] or siren["id"],
                "on" if on else "off",
                err,
            )

    async def _call(
        self, domain: str, service: str, data: dict, target: dict, blocking=False
    ) -> bool:
        """A service call for a driver; errors are logged, not raised."""
        try:
            await self.hass.services.async_call(
                domain,
                service,
                data,
                blocking=blocking,
                target=target,
                context=Context(),
            )
        except Exception as err:  # one siren must not stop the others
            _LOGGER.error("Siren: %s.%s failed: %s", domain, service, err)
            return False
        return True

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
