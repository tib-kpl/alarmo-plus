"""Siren models: how to sound each one, and what else it can show.

Each model is a driver. The generic one switches an entity (siren, switch,
input_boolean) on and off. Others drive a device more closely: the Ring Alarm
Outdoor Siren sounds with its red light flashing, lights its logo at night and
flashes its green light when the alarm changes.

A siren is stored as a dict: id, name, model, enabled, the entity (generic) or
the device (others), and the options of its model.
"""

from __future__ import annotations

from copy import deepcopy
from typing import Any, ClassVar

SIREN_DOMAINS = ("siren", "switch", "input_boolean")
# SirenEntityFeature.VOLUME_SET
FEATURE_VOLUME_SET = 8


def _device_text(device) -> str:
    return " ".join(
        str(getattr(device, attr, "") or "")
        for attr in ("manufacturer", "model", "model_id", "name")
    ).lower()


def _is_zwave(device) -> bool:
    return any(ident and ident[0] == "zwave_js" for ident in (device.identifiers or ()))


class SirenDriver:
    """A model of siren."""

    model = ""
    # the siren is an entity (generic) rather than a device
    uses_entity = False
    # options of the model, with their default values
    defaults: ClassVar[dict[str, Any]] = {}
    # tests the panel offers for this model
    tests: tuple[str, ...] = ("siren",)

    def matches(self, device) -> bool:
        """Whether a device of Home Assistant is a siren of this model."""
        return False

    def describe(self) -> dict:
        """What the panel needs to know of the model."""
        return {
            "model": self.model,
            "uses_entity": self.uses_entity,
            "defaults": deepcopy(self.defaults),
            "tests": list(self.tests),
        }

    def available(self, hass, siren: dict) -> bool:
        """Whether the siren can be used right now."""
        return True

    async def async_sound(self, hass, siren: dict, on: bool, volume, call) -> None:
        """Sound the siren, or stop it (volume in %, None: its own)."""

    def reacts_to(
        self, siren: dict, old: str, new: str, transition: str | None = None
    ) -> bool:
        """Whether a change of the alarm calls for async_state.

        transition: "from>to" between two settled states (the exit and entry
        delays left out, an arming counted with the mode it goes to).
        """
        return False

    async def async_state(
        self, hass, siren: dict, old: str, new: str, call, transition=None
    ) -> None:
        """The alarm of its area changed state (green light...)."""

    async def async_night(
        self, hass, siren: dict, night: bool, call, force: bool = False
    ) -> None:
        """Night started or ended (logo...); force: apply even if unused."""

    async def async_test(self, hass, siren: dict, what: str, on: bool, call) -> None:
        """Start (on) or end a test of one feature."""
        if what == "siren":
            await self.async_sound(hass, siren, on, siren.get("test_volume"), call)


class GenericSiren(SirenDriver):
    """Any siren, switch or input_boolean: switched on and off."""

    model = "generic"
    uses_entity = True
    # volume % and longest sound in minutes (None: those of the sirens page)
    defaults: ClassVar[dict[str, Any]] = {"volume": None, "max_minutes": None}

    def available(self, hass, siren: dict) -> bool:
        """Known to Home Assistant and not unavailable."""
        state = hass.states.get(siren.get("entity_id") or "")
        return bool(state) and state.state not in ("unavailable", "unknown")

    async def async_sound(self, hass, siren, on, volume, call) -> None:
        """turn_on / turn_off; the volume for the sirens that take it."""
        entity_id = siren["entity_id"]
        data: dict[str, Any] = {}
        if entity_id.split(".", 1)[0] == "siren":
            domain = "siren"
            state = hass.states.get(entity_id)
            features = (state.attributes.get("supported_features") if state else 0) or 0
            if on and volume is not None and features & FEATURE_VOLUME_SET:
                data["volume_level"] = round(int(volume) / 100, 2)
        else:
            domain = "homeassistant"
        await call(
            domain, "turn_on" if on else "turn_off", data, {"entity_id": entity_id}
        )


class RingOutdoorSiren(SirenDriver):
    """Ring Alarm Outdoor Siren over Z-Wave JS, by its Indicator command class.

    Indicators: 13 is the alarm (property 1 its level, with the red light
    flashing; property 9 the volume of the sound), 48 the logo (property 1 its
    brightness), 80 the green light (property 1 its level; 3 the period of a
    flash in tenths of a second, 4 how many flashes, 5 the time on within a
    period). They are sent with invoke_cc_api: Z-Wave JS no longer offers most
    of them as values (since 15.10).
    """

    model = "ring_outdoor"
    tests = ("siren", "green", "logo")
    defaults: ClassVar[dict[str, Any]] = {
        # volume of the alarm, % (None: the volume of the sirens page, else 100)
        "volume": None,
        # longest sound, minutes (None: the one of the sirens page, 0: no limit)
        "max_minutes": None,
        # volume of a test, %
        "test_volume": 10,
        # logo: off, on, or on at night only (sun below the horizon)
        "logo": "off",
        "logo_brightness": 30,
        # green light: flashes for these changes ("disarmed>armed_away": from
        # the start of the exit delay), or when the alarm goes into these states
        "green_transitions": [],
        "green_states": [],
        "green_flashes": 3,
        # the area whose alarm changes flash the green light (None: the master)
        "area": None,
    }
    ALARM, LOGO, GREEN = 13, 48, 80

    def matches(self, device) -> bool:
        """A Ring siren over Z-Wave (the outdoor one is the only Ring siren)."""
        text = _device_text(device)
        return _is_zwave(device) and "ring" in text and "siren" in text

    async def _set(self, siren: dict, objects: list[dict], call) -> None:
        await call(
            "zwave_js",
            "invoke_cc_api",
            {
                "command_class": 135,
                "endpoint": 0,
                "method_name": "set",
                "parameters": [objects],
            },
            {"device_id": siren["device_id"]},
        )

    @staticmethod
    def _obj(indicator: int, prop: int, value: int) -> dict:
        return {"indicatorId": indicator, "propertyId": prop, "value": int(value)}

    def sound_objects(self, on: bool, volume) -> list[dict]:
        """Sound with the red light flashing, or stop both."""
        if not on:
            return [self._obj(self.ALARM, 1, 0)]
        volume = max(1, min(100, int(volume if volume is not None else 100)))
        return [self._obj(self.ALARM, 9, volume), self._obj(self.ALARM, 1, 100)]

    def green_objects(self, flashes: int) -> list[dict]:
        """A few flashes of one second, lit half of the time."""
        return [
            self._obj(self.GREEN, 1, 100),
            self._obj(self.GREEN, 3, 10),
            self._obj(self.GREEN, 4, max(1, min(20, int(flashes)))),
            self._obj(self.GREEN, 5, 5),
        ]

    def logo_objects(self, siren: dict, on: bool) -> list[dict]:
        """The logo at its brightness, or off."""
        brightness = max(1, min(100, int(siren.get("logo_brightness") or 30)))
        return [self._obj(self.LOGO, 1, brightness if on else 0)]

    @staticmethod
    def logo_wanted(siren: dict, night: bool) -> bool:
        """Whether the logo should be lit now."""
        mode = siren.get("logo") or "off"
        return mode == "on" or (mode == "night" and night)

    async def async_sound(self, hass, siren, on, volume, call) -> None:
        """Alarm indicator: sound and red light together."""
        await self._set(siren, self.sound_objects(on, volume), call)

    def reacts_to(self, siren, old, new, transition=None) -> bool:
        """A change chosen for the green light, or a state chosen for it."""
        if transition and transition in (siren.get("green_transitions") or []):
            return True
        return new != old and new in (siren.get("green_states") or [])

    async def async_state(self, hass, siren, old, new, call, transition=None) -> None:
        """Flash the green light for a chosen change of the alarm."""
        if self.reacts_to(siren, old, new, transition):
            await self._set(
                siren, self.green_objects(siren.get("green_flashes") or 3), call
            )

    async def async_night(self, hass, siren, night, call, force=False) -> None:
        """Logo on at night (or always), off otherwise."""
        if (siren.get("logo") or "off") == "off" and not force:
            return
        wanted = self.logo_wanted(siren, night)
        await self._set(siren, self.logo_objects(siren, wanted), call)

    async def async_test(self, hass, siren, what, on, call) -> None:
        """Siren at the test volume, a green flash, or the logo lit for a while."""
        if what == "siren":
            volume = siren.get("test_volume") or 10
            await self.async_sound(hass, siren, on, volume, call)
        elif what == "green" and on:
            await self._set(
                siren, self.green_objects(siren.get("green_flashes") or 3), call
            )
        elif what == "logo":
            await self._set(siren, self.logo_objects(siren, on), call)


DRIVERS: dict[str, SirenDriver] = {
    driver.model: driver for driver in (GenericSiren(), RingOutdoorSiren())
}
DEFAULT_MODEL = "generic"


def siren_with_defaults(siren: dict | str) -> dict:
    """A stored siren completed with the default values of its model.

    A plain entity id (the first version of the sirens page) is a generic siren.
    """
    if isinstance(siren, str):
        siren = {"entity_id": siren}
    model = siren.get("model") or DEFAULT_MODEL
    if model not in DRIVERS:
        model = DEFAULT_MODEL
    driver = DRIVERS[model]
    merged: dict[str, Any] = {
        "id": "",
        "name": "",
        "model": model,
        "enabled": True,
        "entity_id": "",
        "device_id": "",
        **deepcopy(driver.defaults),
    }
    keys = set(merged)
    for key, value in siren.items():
        if key in keys:
            merged[key] = value
    merged["model"] = model
    if not merged["id"]:
        # a generic siren is known by its entity
        merged["id"] = merged["entity_id"] if driver.uses_entity else ""
    return merged
