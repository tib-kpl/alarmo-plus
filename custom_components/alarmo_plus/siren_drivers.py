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

    def supports(self, hass, siren: dict, what: str) -> bool:
        """Whether this siren offers a test (its device may not have it all)."""
        return what in self.tests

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
# exposes of Zigbee2MQTT that switch a siren on (Tuya "alarm", Sonoff "siren_on")
SWITCH_PROPERTIES = ("alarm", "siren_on", "siren", "alarm_on", "warning_on")
# the sound it plays, its volume and how long it sounds
SOUND_PROPERTIES = ("melody", "alarm_sound_type", "alarm_melody", "sound", "tone")
VOLUME_PROPERTIES = ("volume", "alarm_volume_level", "alarm_volume", "volume_level")
DURATION_PROPERTIES = ("duration", "alarm_duration", "max_duration")
# the longest sound asked of a siren (Alarmo stops it before)
MAX_SECONDS = 3600


def _flat(exposes):
    """Every expose, those within the features of another included."""
    for expose in exposes or ():
        if isinstance(expose, dict):
            yield expose
            yield from _flat(expose.get("features"))


def _writable(expose: dict) -> bool:
    # access: bit 2 is "set"; a definition without access is taken as settable
    return int(expose.get("access", 2) or 0) & 2 != 0


def _setting(expose: dict) -> dict:
    """What a value to set looks like: its choices, or its range."""
    if expose.get("type") == "enum":
        return {
            "property": expose["property"],
            "values": list(expose.get("values") or []),
        }
    return {
        "property": expose["property"],
        "min": expose.get("value_min", 0),
        "max": expose.get("value_max", 100),
        "unit": expose.get("unit") or "",
    }


def capabilities(exposes) -> dict:
    """What a siren of Zigbee2MQTT can do, from the exposes of its definition.

    kind "warning": IAS WD ("warning", maybe "squawk"), with the modes, levels
    and strobe it offers; kind "switch": a value that switches it on and off,
    maybe a sound, a volume and a duration; kind None: not a siren.
    """
    flat = list(_flat(exposes))
    by_property = {e.get("property"): e for e in flat if e.get("property")}
    warning = by_property.get("warning")
    if warning is not None:
        features = {f.get("property"): f for f in _flat(warning.get("features"))}
        modes = [
            m
            for m in (features.get("mode") or {}).get("values") or WARNING_MODES
            if m in WARNING_MODES
        ]
        levels = [
            level
            for level in (features.get("level") or {}).get("values") or LEVELS
            if level in LEVELS
        ]
        squawk = by_property.get("squawk")
        return {
            "kind": "warning",
            "modes": modes or ["burglar"],
            "levels": levels or list(LEVELS),
            "strobe": "strobe" in features,
            "strobe_level": "strobe_level" in features,
            "squawk": squawk is not None,
        }
    switch = next(
        (
            by_property[p]
            for p in SWITCH_PROPERTIES
            if p in by_property
            and by_property[p].get("type") == "binary"
            and _writable(by_property[p])
        ),
        None,
    )
    if switch is None:
        return {"kind": None}
    caps: dict[str, Any] = {
        "kind": "switch",
        "switch": {
            "property": switch["property"],
            "value_on": switch.get("value_on", True),
            "value_off": switch.get("value_off", False),
        },
    }
    for key, names in (
        ("sound", SOUND_PROPERTIES),
        ("volume", VOLUME_PROPERTIES),
        ("duration", DURATION_PROPERTIES),
    ):
        expose = next(
            (
                by_property[p]
                for p in names
                if p in by_property
                and by_property[p].get("type") in ("enum", "numeric")
                and _writable(by_property[p])
            ),
            None,
        )
        if expose is not None:
            caps[key] = _setting(expose)
    return caps


# ZHA: a siren entity of ZHA is an IAS WD device
ZHA_CAPABILITIES: dict[str, Any] = {
    "kind": "warning",
    "modes": list(WARNING_MODES),
    "levels": list(LEVELS),
    "strobe": True,
    "strobe_level": True,
    "squawk": True,
}


def _level(percent) -> int:
    """A volume in % as a level: 1-25 low, 26-50 medium, 51-75 high, else very high."""
    percent = max(1, min(100, int(percent if percent is not None else 100)))
    return (percent - 1) // 25


def _scaled(setting: dict, percent):
    """A volume in % as a value of the siren: one of its choices, or in its range."""
    percent = max(1, min(100, int(percent if percent is not None else 100)))
    values = setting.get("values")
    if values:
        return values[min(len(values) - 1, (percent - 1) * len(values) // 100)]
    low, high = setting.get("min", 0), setting.get("max", 100)
    return round(low + (high - low) * percent / 100)


class ZigbeeSiren(SirenDriver):
    """Zigbee sirens, driven by what each one can do.

    ZHA: a device with a siren entity of ZHA is an IAS WD device, driven by
    zha.warning_device_warn (mode 0 stops) and zha.warning_device_squawk.
    Zigbee2MQTT describes each device (<base>/bridge/devices): a device that
    exposes "warning" gets "warning" and "squawk" messages; a device switched
    on by a value ("alarm" of Tuya, "siren_on" of Sonoff...) gets that value,
    with the sound, volume and duration it offers. Other devices are not
    offered. Messages go to <base topic>/<friendly name>/set.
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
        # IAS WD: kind of sound (what each one sounds like depends on the device)
        "warning_mode": "burglar",
        # IAS WD: strobe with the sound, and its brightness
        "strobe": True,
        "strobe_level": "high",
        # other sirens: the sound among those it offers (None: its own)
        "tone": None,
        # IAS WD: squawk for these changes ("disarmed>armed_away": from the
        # start of the exit delay): "disarmed" when the change ends disarmed
        "squawk_transitions": [],
        "squawk_level": "medium",
        "squawk_strobe": True,
        # the area whose alarm changes make it squawk (None: the master)
        "area": None,
    }
    MAX_SECONDS = MAX_SECONDS

    def __init__(self) -> None:
        """No device of Zigbee2MQTT known yet."""
        # IEEE address -> capabilities, from <base topic>/bridge/devices
        self.z2m: dict[str, dict] = {}

    def read_bridge_devices(self, payload) -> None:
        """Read the list of devices of a Zigbee2MQTT bridge."""
        if isinstance(payload, (str, bytes)):
            try:
                payload = json.loads(payload)
            except ValueError:
                return
        for device in payload if isinstance(payload, list) else ():
            if isinstance(device, dict) and device.get("ieee_address"):
                definition = device.get("definition") or {}
                self.z2m[str(device["ieee_address"])] = capabilities(
                    definition.get("exposes")
                )

    @staticmethod
    def _z2m_ieee(device) -> str | None:
        return next(
            (
                i.removeprefix("zigbee2mqtt_")
                for i in _identifiers(device, "mqtt")
                if i.startswith("zigbee2mqtt_")
                and not i.startswith("zigbee2mqtt_bridge_")
            ),
            None,
        )

    def device_capabilities(self, device, siren_platforms=frozenset()) -> dict:
        """What a device can do as a siren ({"kind": None}: not one)."""
        if _identifiers(device, "zha"):
            return (
                dict(ZHA_CAPABILITIES) if "zha" in siren_platforms else {"kind": None}
            )
        ieee = self._z2m_ieee(device)
        return self.z2m.get(ieee or "", {"kind": None})

    def matches(self, device, siren_platforms=frozenset()) -> bool:
        """A ZHA device with a siren entity, or a siren Zigbee2MQTT describes."""
        return self.device_capabilities(device, siren_platforms)["kind"] is not None

    def address(self, hass, siren: dict) -> tuple[str, str, dict] | None:
        """("zha", IEEE, caps) or ("z2m", MQTT topic, caps); None: unusable."""
        device = _device(hass, siren.get("device_id") or "")
        if device is None:
            return None
        ieee = _identifiers(device, "zha")
        if ieee:
            return "zha", ieee[0], ZHA_CAPABILITIES
        caps = self.z2m.get(self._z2m_ieee(device) or "")
        if not caps or not caps.get("kind") or not device.name:
            return None
        base = "zigbee2mqtt"
        via = getattr(device, "via_device_id", None)
        bridge = _device(hass, via) if via else None
        for ident in _identifiers(bridge, "mqtt") if bridge else ():
            if ident.startswith("zigbee2mqtt_bridge_"):
                base = ident.removeprefix("zigbee2mqtt_bridge_")
        return "z2m", f"{base}/{device.name}", caps

    def available(self, hass, siren: dict) -> bool:
        """Its device is known (and described, for Zigbee2MQTT)."""
        return self.address(hass, siren) is not None

    def supports(self, hass, siren: dict, what: str) -> bool:
        """The squawk only for the devices that have it."""
        if what != "squawk":
            return what in self.tests
        address = self.address(hass, siren)
        return address is None or bool(address[2].get("squawk"))

    @staticmethod
    def _choice(value, choices, default):
        choices = list(choices)
        if value in choices:
            return value
        return default if default in choices or not choices else choices[0]

    async def _publish(self, topic: str, message: dict, call) -> None:
        payload = json.dumps(message)
        await call("mqtt", "publish", {"topic": f"{topic}/set", "payload": payload}, {})

    def zha_warning(self, siren: dict, on: bool, volume) -> dict:
        """Data of zha.warning_device_warn that sounds or stops."""
        if not on:
            return {"mode": 0, "strobe": 0, "level": 0, "duration": 0}
        mode = self._choice(siren.get("warning_mode"), WARNING_MODES, "burglar")
        strobe_level = self._choice(siren.get("strobe_level"), LEVELS, "high")
        return {
            "mode": WARNING_MODES.index(mode) + 1,
            "strobe": int(bool(siren.get("strobe", True))),
            "level": _level(volume),
            "duration": MAX_SECONDS,
            "duty_cycle": 50,
            "intensity": LEVELS.index(strobe_level),
        }

    def z2m_message(self, siren: dict, caps: dict, on: bool, volume) -> dict:
        """The message of Zigbee2MQTT that sounds or stops, by what it can do."""
        if caps["kind"] == "warning":
            return self._z2m_warning(siren, caps, on, volume)
        return self._z2m_switch(siren, caps, on, volume)

    def _z2m_warning(self, siren: dict, caps: dict, on: bool, volume) -> dict:
        """IAS WD: "warning" with the modes, levels and strobe it offers."""
        if not on:
            return {"warning": {"mode": "stop", "strobe": False, "duration": 0}}
        levels = caps.get("levels") or list(LEVELS)
        warning: dict[str, Any] = {
            "mode": self._choice(siren.get("warning_mode"), caps["modes"], "burglar"),
            "level": levels[min(len(levels) - 1, _level(volume) * len(levels) // 4)],
            "duration": MAX_SECONDS,
        }
        if caps.get("strobe"):
            warning["strobe"] = bool(siren.get("strobe", True))
            if warning["strobe"]:
                warning["strobe_duty_cycle"] = 5
                if caps.get("strobe_level"):
                    warning["strobe_level"] = self._choice(
                        siren.get("strobe_level"), LEVELS, "high"
                    )
        return {"warning": warning}

    @staticmethod
    def _sound_value(sound: dict, tone):
        """The sound chosen as the siren takes it (None: not one it has)."""
        if tone in (None, ""):
            return None
        values = sound.get("values")
        if values is not None:
            return tone if tone in values else None
        try:  # a number within its range
            number = int(tone)
        except (TypeError, ValueError):
            return None
        return max(sound.get("min", number), min(sound.get("max", number), number))

    def _z2m_switch(self, siren: dict, caps: dict, on: bool, volume) -> dict:
        """A siren switched on by a value, with its sound, volume and duration."""
        switch = caps["switch"]
        if not on:
            return {switch["property"]: switch["value_off"]}
        message: dict[str, Any] = {}
        sound = caps.get("sound")
        value = self._sound_value(sound, siren.get("tone")) if sound else None
        if value is not None:
            message[sound["property"]] = value
        if caps.get("volume"):
            message[caps["volume"]["property"]] = _scaled(caps["volume"], volume)
        duration = caps.get("duration")
        if duration and "max" in duration:
            unit = str(duration.get("unit") or "s").lower()
            wanted = MAX_SECONDS // 60 if unit.startswith("min") else MAX_SECONDS
            message[duration["property"]] = max(
                duration.get("min", 0), min(duration["max"], wanted)
            )
        # the settings first: some sirens take them only before they sound
        message[switch["property"]] = switch["value_on"]
        return message

    async def async_sound(self, hass, siren, on, volume, call) -> None:
        """Sound or stop, the way the device can."""
        address = self.address(hass, siren)
        if address is None:
            _LOGGER.warning("Siren %s: its device is unknown", siren.get("name"))
            return
        kind, where, caps = address
        if kind == "zha":
            data = {"ieee": where, **self.zha_warning(siren, on, volume)}
            await call("zha", "warning_device_warn", data, {})
        else:
            await self._publish(where, self.z2m_message(siren, caps, on, volume), call)

    def squawk(self, siren: dict, armed: bool) -> tuple[dict, dict]:
        """Data of zha.warning_device_squawk, and the message of Zigbee2MQTT."""
        level = self._choice(siren.get("squawk_level"), LEVELS, "medium")
        strobe = bool(siren.get("squawk_strobe", True))
        return (
            {
                "mode": 0 if armed else 1,
                "strobe": int(strobe),
                "level": LEVELS.index(level),
            },
            {
                "squawk": {
                    "state": "system_is_armed" if armed else "system_is_disarmed",
                    "level": level,
                    "strobe": strobe,
                }
            },
        )

    async def _squawk(self, hass, siren: dict, armed: bool, call) -> bool:
        """A squawk, if the device can (False: it cannot)."""
        address = self.address(hass, siren)
        if address is None or not address[2].get("squawk"):
            return False
        kind, where, _caps = address
        zha, z2m = self.squawk(siren, armed)
        if kind == "zha":
            await call("zha", "warning_device_squawk", {"ieee": where, **zha}, {})
        else:
            await self._publish(where, z2m, call)
        return True

    def reacts_to(self, siren, old, new, transition=None) -> bool:
        """A change chosen for the squawk."""
        return bool(transition) and transition in (
            siren.get("squawk_transitions") or []
        )

    async def async_state(self, hass, siren, old, new, call, transition=None) -> None:
        """Squawk "disarmed" when the change ends disarmed, else "armed"."""
        if self.reacts_to(siren, old, new, transition):
            armed = transition.split(">", 1)[1] != "disarmed"
            await self._squawk(hass, siren, armed, call)

    async def async_test(self, hass, siren, what, on, call) -> None:
        """Siren at the test volume, or an "armed" squawk."""
        if what == "siren":
            volume = siren.get("test_volume") or 10
            await self.async_sound(hass, siren, on, volume, call)
        elif what == "squawk" and on:
            await self._squawk(hass, siren, True, call)


DRIVERS: dict[str, SirenDriver] = {
    driver.model: driver
    for driver in (GenericSiren(), RingOutdoorSiren(), ZigbeeSiren())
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
