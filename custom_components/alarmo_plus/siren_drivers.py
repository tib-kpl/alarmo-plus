"""Siren models: how to sound each one, and what else it can show.

Each model is a driver. The generic one switches an entity (siren, switch,
input_boolean) on and off, with a tone for the sirens that offer several (Aeotec
Siren 6, Zooz, Heiman...). Others drive a device more closely: the Ring Alarm
Outdoor Siren sounds with its red light flashing, lights its logo at night and
flashes its green light when the alarm changes; a Zigbee warning device (IAS WD,
over ZHA or Zigbee2MQTT: Develco/frient, Heiman, Bitron, Climax, SmartThings...)
sounds with its strobe and squawks when the alarm is armed or disarmed.

A siren is stored as a dict: id, name, model, enabled, the entity (generic) or
the device (others), and the options of its model.
"""

from __future__ import annotations

import json
import logging
from copy import deepcopy
from typing import Any, ClassVar

_LOGGER = logging.getLogger(__name__)

SIREN_DOMAINS = ("siren", "switch", "input_boolean")
# SirenEntityFeature.TONES, VOLUME_SET
FEATURE_TONES = 4
FEATURE_VOLUME_SET = 8


def _device_text(device) -> str:
    return " ".join(
        str(getattr(device, attr, "") or "")
        for attr in ("manufacturer", "model", "model_id", "name")
    ).lower()


def _is_zwave(device) -> bool:
    return any(ident and ident[0] == "zwave_js" for ident in (device.identifiers or ()))


def _identifiers(device, domain: str) -> list[str]:
    return [
        str(ident[1])
        for ident in (device.identifiers or ())
        if len(ident) > 1 and ident[0] == domain
    ]


def _device(hass, device_id: str):
    """A device of the registry of Home Assistant (None: unknown)."""
    from homeassistant.helpers import device_registry as dr  # noqa: PLC0415

    return dr.async_get(hass).async_get(device_id) if device_id else None


class SirenDriver:
    """A model of siren."""

    model = ""
    # the siren is an entity (generic) rather than a device
    uses_entity = False
    # options of the model, with their default values
    defaults: ClassVar[dict[str, Any]] = {}
    # tests the panel offers for this model
    tests: tuple[str, ...] = ("siren",)

    def matches(self, device, siren_platforms=frozenset()) -> bool:
        """Whether a device of Home Assistant is a siren of this model.

        siren_platforms: the integrations that give the device a siren entity.
        """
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
    # volume %, longest sound in minutes (None: those of the sirens page) and
    # tone, for the sirens that offer several (None: their own)
    defaults: ClassVar[dict[str, Any]] = {
        "volume": None,
        "max_minutes": None,
        "tone": None,
    }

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
            tone = siren.get("tone")
            if on and tone not in (None, "") and features & FEATURE_TONES:
                data["tone"] = tone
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

    def matches(self, device, siren_platforms=frozenset()) -> bool:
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


LEVELS = ("low", "medium", "high", "very_high")
WARNING_MODES = (
    "burglar",
    "fire",
    "emergency",
    "police_panic",
    "fire_panic",
    "emergency_panic",
)
# Zigbee2MQTT models of warning devices that do not call themselves sirens
Z2M_WARNING_MODELS = ("AV2010/29A", "SZ-SRN12N", "SRAC-23B-ZBSR", "ZR1-EN", "81868")
# sirens of Tuya that name themselves sirens but play melodies (no IAS WD)
Z2M_MELODY_SIRENS = ("TS0601", "NAS-AB02B2", "TS0224")


def _level(percent) -> int:
    """A volume in % as a level: 1-25 low, 26-50 medium, 51-75 high, else very high."""
    percent = max(1, min(100, int(percent if percent is not None else 100)))
    return (percent - 1) // 25


class ZigbeeWarningSiren(SirenDriver):
    """Zigbee warning devices (IAS WD cluster), over ZHA or Zigbee2MQTT.

    ZHA: the actions zha.warning_device_warn (mode 0 stops) and
    zha.warning_device_squawk, by the IEEE address. Zigbee2MQTT: "warning" and
    "squawk" published to <base topic>/<friendly name>/set. The sound has a
    level (low to very high) rather than a volume: the volume in % is turned
    into one. A squawk is a short beep (and flash) that says armed or disarmed;
    the device ignores it while it sounds.
    """

    model = "zigbee_warning"
    tests = ("siren", "squawk")
    defaults: ClassVar[dict[str, Any]] = {
        # volume of the alarm, % (None: the volume of the sirens page, else 100)
        "volume": None,
        # longest sound, minutes (None: the one of the sirens page, 0: no limit)
        "max_minutes": None,
        # volume of a test, %
        "test_volume": 10,
        # kind of sound (what each one sounds like depends on the device)
        "warning_mode": "burglar",
        # strobe with the sound, and its brightness
        "strobe": True,
        "strobe_level": "high",
        # squawk for these changes ("disarmed>armed_away": from the start of the
        # exit delay): "disarmed" when the change ends disarmed, else "armed"
        "squawk_transitions": [],
        "squawk_level": "medium",
        "squawk_strobe": True,
        # the area whose alarm changes make it squawk (None: the master)
        "area": None,
    }
    # the device stops by itself after this (Alarmo stops it before)
    MAX_SECONDS = 3600

    def matches(self, device, siren_platforms=frozenset()) -> bool:
        """A ZHA device with a siren entity, or a siren of Zigbee2MQTT."""
        if _identifiers(device, "zha"):
            return "zha" in siren_platforms
        if not any(i.startswith("zigbee2mqtt_") for i in _identifiers(device, "mqtt")):
            return False
        model_id = str(getattr(device, "model_id", "") or "").upper()
        if any(m in model_id for m in Z2M_MELODY_SIRENS):
            return False
        text = _device_text(device)
        return (
            "siren" in text
            or "warning device" in text
            or any(m.lower() in text for m in Z2M_WARNING_MODELS)
        )

    @staticmethod
    def address(hass, siren: dict) -> tuple[str, str] | None:
        """("zha", IEEE address) or ("z2m", MQTT topic); None: device unknown."""
        device = _device(hass, siren.get("device_id") or "")
        if device is None:
            return None
        ieee = _identifiers(device, "zha")
        if ieee:
            return "zha", ieee[0]
        if not device.name:
            return None
        base = "zigbee2mqtt"
        via = getattr(device, "via_device_id", None)
        bridge = _device(hass, via) if via else None
        for ident in _identifiers(bridge, "mqtt") if bridge else ():
            if ident.startswith("zigbee2mqtt_bridge_"):
                base = ident.removeprefix("zigbee2mqtt_bridge_")
        return "z2m", f"{base}/{device.name}"

    def available(self, hass, siren: dict) -> bool:
        """Its device is known."""
        return self.address(hass, siren) is not None

    async def _send(self, hass, siren: dict, zha: tuple, z2m: dict, call) -> None:
        """zha: (action, data without the IEEE); z2m: the message to publish."""
        address = self.address(hass, siren)
        if address is None:
            _LOGGER.warning("Siren %s: its device is unknown", siren.get("name"))
            return
        kind, where = address
        if kind == "zha":
            service, data = zha
            await call("zha", service, {"ieee": where, **data}, {})
        else:
            payload = json.dumps(z2m)
            await call(
                "mqtt", "publish", {"topic": f"{where}/set", "payload": payload}, {}
            )

    @staticmethod
    def _choice(value, choices: tuple, default: str) -> str:
        return value if value in choices else default

    def warning(self, siren: dict, on: bool, volume) -> tuple[tuple, dict]:
        """The command of ZHA and the message of Zigbee2MQTT that sound or stop."""
        if not on:
            return (
                (
                    "warning_device_warn",
                    {"mode": 0, "strobe": 0, "level": 0, "duration": 0},
                ),
                {
                    "warning": {
                        "mode": "stop",
                        "level": "low",
                        "strobe": False,
                        "duration": 0,
                    }
                },
            )
        mode = self._choice(siren.get("warning_mode"), WARNING_MODES, "burglar")
        strobe = bool(siren.get("strobe", True))
        strobe_level = self._choice(siren.get("strobe_level"), LEVELS, "high")
        level = _level(volume)
        return (
            (
                "warning_device_warn",
                {
                    "mode": WARNING_MODES.index(mode) + 1,
                    "strobe": int(strobe),
                    "level": level,
                    "duration": self.MAX_SECONDS,
                    "duty_cycle": 50,
                    "intensity": LEVELS.index(strobe_level),
                },
            ),
            {
                "warning": {
                    "mode": mode,
                    "level": LEVELS[level],
                    "strobe": strobe,
                    "strobe_level": strobe_level,
                    "strobe_duty_cycle": 5,
                    "duration": self.MAX_SECONDS,
                }
            },
        )

    def squawk(self, siren: dict, armed: bool) -> tuple[tuple, dict]:
        """The command of ZHA and the message of Zigbee2MQTT of a squawk."""
        level = self._choice(siren.get("squawk_level"), LEVELS, "medium")
        strobe = bool(siren.get("squawk_strobe", True))
        return (
            (
                "warning_device_squawk",
                {
                    "mode": 0 if armed else 1,
                    "strobe": int(strobe),
                    "level": LEVELS.index(level),
                },
            ),
            {
                "squawk": {
                    "state": "system_is_armed" if armed else "system_is_disarmed",
                    "level": level,
                    "strobe": strobe,
                }
            },
        )

    async def async_sound(self, hass, siren, on, volume, call) -> None:
        """Warning with its strobe, or stop."""
        await self._send(hass, siren, *self.warning(siren, on, volume), call)

    def reacts_to(self, siren, old, new, transition=None) -> bool:
        """A change chosen for the squawk."""
        return bool(transition) and transition in (
            siren.get("squawk_transitions") or []
        )

    async def async_state(self, hass, siren, old, new, call, transition=None) -> None:
        """Squawk "disarmed" when the change ends disarmed, else "armed"."""
        if self.reacts_to(siren, old, new, transition):
            armed = transition.split(">", 1)[1] != "disarmed"
            await self._send(hass, siren, *self.squawk(siren, armed), call)

    async def async_test(self, hass, siren, what, on, call) -> None:
        """Siren at the test volume, or an "armed" squawk."""
        if what == "siren":
            volume = siren.get("test_volume") or 10
            await self.async_sound(hass, siren, on, volume, call)
        elif what == "squawk" and on:
            await self._send(hass, siren, *self.squawk(siren, True), call)


DRIVERS: dict[str, SirenDriver] = {
    driver.model: driver
    for driver in (GenericSiren(), RingOutdoorSiren(), ZigbeeWarningSiren())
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
