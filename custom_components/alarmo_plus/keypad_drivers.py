"""Keypad models: how to read the keys of each one and how to drive its display.

Each model is a driver. It says which events bring its keys, turns such an event
into a key name and a code, and turns a display (disarmed, exit delay, code
refused...) into the service call that shows it. A new model only needs a new
driver added to DRIVERS; the rest of Alarmo (and the panel) follow.

Key names: enter, disarm, arm_away, arm_home, arm_night, fire, police, panic,
medical, cancel. Displays: disarmed, armed_home, armed_night, armed_away, arming
and pending (with a delay in seconds), triggered, bypass (sensors open),
invalid_code.

Keys come from events of Home Assistant (Z-Wave JS, ZHA) or from MQTT
(Zigbee2MQTT). A press can carry a context (the transaction of a Zigbee keypad,
the key it answers): it is given back with the next display, so that the reply
reaches the keypad that asked.
"""

from __future__ import annotations

import json
import time
import logging
from typing import Any, ClassVar

_LOGGER = logging.getLogger(__name__)

# keys that call for help: they fire an event, one of them can trigger the alarm
PANIC_KEYS = ("fire", "police", "panic", "medical")


class KeypadDriver:
    """A model of keypad."""

    model = ""
    # event types of Home Assistant that bring the keys
    events: tuple[str, ...] = ()
    # options of the panel that apply to this model
    options: tuple[str, ...] = ("force_arm",)
    # the help key that can trigger the alarm (None: none)
    trigger_key: str | None = None

    def matches(self, device) -> bool:
        """Whether a device of Home Assistant is a keypad of this model."""
        return False

    # keys read from MQTT (Zigbee2MQTT) rather than from events
    mqtt = False
    # the keypad answers by itself first (ZHA): after a refusal the state of the
    # alarm is shown again, to correct it
    resync_after_refusal = False

    def read_key(self, event_type: str, data: dict) -> tuple | None:
        """Key name and code of an event, and maybe a context (None: no key)."""
        return None

    def mqtt_topic(self, hass, device) -> str | None:
        """The MQTT topic that brings the keys of a device."""
        return None

    def read_mqtt(self, payload: dict) -> tuple | None:
        """Key name, code and context of an MQTT message (None: no key)."""
        return None

    def display(
        self, name: str, keypad: dict, delay: int | None = None
    ) -> tuple[str, str, dict[str, Any]] | None:
        """Service (domain, service, data) that shows a display (None: not shown)."""
        return None

    async def async_display(
        self,
        hass,
        keypad: dict,
        name: str,
        delay: int | None = None,
        context: dict | None = None,
    ) -> None:
        """Show a display on a keypad (by default the service of display())."""
        call = self.display(name, keypad, delay)
        if call is None:
            return
        domain, service, data = call
        await hass.services.async_call(
            domain,
            service,
            data,
            blocking=False,
            target={"device_id": keypad["device_id"]},
        )

    def describe(self) -> dict:
        """What the panel needs to know of the model."""
        return {
            "model": self.model,
            "options": list(self.options),
            "trigger_key": self.trigger_key,
        }


def _device_text(device) -> str:
    return " ".join(
        str(getattr(device, attr, "") or "")
        for attr in ("manufacturer", "model", "model_id", "name")
    ).lower()


def _is_zwave(device) -> bool:
    # identifiers are usually (domain, id), but some integrations add more parts
    return any(ident and ident[0] == "zwave_js" for ident in (device.identifiers or ()))


class RingKeypad(KeypadDriver):
    """Ring Alarm keypads over Z-Wave JS: keys by the Entry Control class."""

    events = ("zwave_js_notification",)
    KEYS: ClassVar[dict] = {
        2: "enter",
        3: "disarm",
        5: "arm_away",
        6: "arm_home",
        25: "cancel",
    }

    def is_ring_keypad(self, device) -> bool:
        """A Ring keypad of either generation."""
        text = _device_text(device)
        return _is_zwave(device) and "ring" in text and "keypad" in text

    def read_key(self, event_type: str, data: dict) -> tuple[str, str | None] | None:
        """Entry Control notification: event_type is the key, event_data the code."""
        if data.get("command_class") != 111:
            return None
        name = self.KEYS.get(data.get("event_type"))
        if name is None:
            return None  # a code being typed, or typed without a key after it
        return name, data.get("event_data") or None

    @staticmethod
    def _indicator(prop, value, property_key=None) -> tuple[str, str, dict]:
        data: dict[str, Any] = {
            "command_class": "135",
            "endpoint": 0,
            "property": prop,
            "value": value,
        }
        if property_key is not None:
            data["property_key"] = property_key
        return "zwave_js", "set_value", data


class RingKeypadV1(RingKeypad):
    """Ring Alarm keypad, 1st generation (4AK1E9, 4AK1S7): one number per display."""

    model = "ring_v1"
    options = ("force_arm", "panic_trigger")
    trigger_key = "panic"
    KEYS: ClassVar[dict] = {**RingKeypad.KEYS, 18: "panic"}  # Cancel and Enter held 3 s
    VALUES: ClassVar[dict] = {
        "disarmed": 3,
        "armed_home": 1,
        "armed_away": 2,
        "triggered": 4,
        "bypass": 5,
        "invalid_code": 8,
    }
    # countdowns exist only for these lengths (seconds)
    EXIT: ClassVar[dict] = {15: 23, 30: 39, 45: 55, 60: 71}
    ENTRY: ClassVar[dict] = {15: 22, 30: 38, 45: 54, 60: 70}

    def matches(self, device) -> bool:
        """The 1st generation names itself 4AK1E9 or 4AK1S7 (4AK1SZ is the 2nd)."""
        text = _device_text(device)
        return self.is_ring_keypad(device) and any(
            mark in text for mark in ("4ak1e9", "4ak1s7", "1st")
        )

    @staticmethod
    def nearest(table: dict[int, int], seconds: int) -> int:
        """The countdown closest to the delay."""
        return table[min(table, key=lambda length: (abs(length - seconds), length))]

    def display(self, name, keypad, delay=None):
        """The number of the display, written to the "value" property."""
        if name == "arming":
            value = self.nearest(self.EXIT, int(delay or 0))
        elif name == "pending":
            value = self.nearest(self.ENTRY, int(delay or 0))
        elif name in self.VALUES:
            value = self.VALUES[name]
        else:
            return None
        return self._indicator("value", value)


class RingKeypadV2(RingKeypad):
    """Ring Alarm keypad, 2nd generation (4AK1SZ): indicator and property each."""

    model = "ring_v2"
    options = ("force_arm", "panic_trigger")
    trigger_key = "police"
    # fire, police and medical are sent when held until the lights go out
    KEYS: ClassVar[dict] = {**RingKeypad.KEYS, 16: "fire", 17: "police", 19: "medical"}
    MODES: ClassVar[dict] = {"disarmed": 2, "armed_home": 10, "armed_away": 11}
    EXIT, ENTRY = 18, 17

    def matches(self, device) -> bool:
        """Any other Ring keypad is taken for a 2nd generation."""
        return self.is_ring_keypad(device) and not RingKeypadV1().matches(device)

    @staticmethod
    def format_timeout(seconds) -> str:
        """Countdown as Z-Wave JS takes it ("1m30s")."""
        seconds = max(0, int(seconds or 0))
        return f"{seconds // 60}m{seconds % 60}s"

    def display(self, name, keypad, delay=None):
        """Modes and alarm at full level (the keypad's own settings dim them)."""
        if name in self.MODES:
            return self._indicator(self.MODES[name], 99, 1)
        if name in ("arming", "pending"):
            indicator = self.EXIT if name == "arming" else self.ENTRY
            return self._indicator(indicator, self.format_timeout(delay), "timeout")
        if name == "triggered":
            return self._indicator(13, 99, 9)
        if name == "bypass":
            return self._indicator(16, 99, 1)
        if name == "invalid_code":
            return self._indicator(9, 99, 1)
        return None


# ---------------------------------------------------------------- Zigbee

# Zigbee keypads of the IAS ACE standard: arm and disarm commands with the code
# typed, a reply (arm response) and the state of the panel with a countdown.
# Models checked with Zigbee2MQTT and ZHA.
IAS_MODELS = (
    "keyzb-110",  # Develco intelligent keypad
    "kepzb-110",  # frient intelligent keypad (the same)
    "3400-d",  # Centralite 3-Series security keypad
    "xhk1-ue",  # Xfinity keypad (Universal Electronics)
    "xhk1-tc",  # Xfinity keypad (Technicolor)
    "urc4450bc0-x-r",  # Xfinity keypad (Universal Electronics, other name)
)
# IAS ACE arm modes, as numbers (ZHA) and as names (Zigbee2MQTT)
IAS_KEYS = {0: "disarm", 1: "arm_home", 2: "arm_night", 3: "arm_away"}
Z2M_KEYS = {
    "disarm": "disarm",
    "arm_day_zones": "arm_home",
    "arm_night_zones": "arm_night",
    "arm_all_zones": "arm_away",
    "emergency": "panic",
    "panic": "panic",
    "fire": "fire",
}
# reply to a key (arm response): Zigbee2MQTT names
KEY_NOTIFICATIONS = {
    "disarm": "disarm",
    "arm_home": "arm_day_zones",
    "arm_night": "arm_night_zones",
    "arm_away": "arm_all_zones",
}
DISPLAY_NOTIFICATIONS = {"invalid_code": "invalid_code", "bypass": "not_ready"}
# state of the panel: Zigbee2MQTT names and IAS ACE numbers
Z2M_PANEL = {
    "disarmed": "disarm",
    "armed_home": "arm_day_zones",
    "armed_night": "arm_night_zones",
    "armed_away": "arm_all_zones",
    "arming": "exit_delay",
    "pending": "entry_delay",
    "triggered": "in_alarm",
    "bypass": "not_ready",
}
PANEL_EXIT_DELAY, PANEL_ENTRY_DELAY, PANEL_NOT_READY = 4, 5, 6
MAX_DELAY = 255  # seconds remaining: one byte


def _identifiers(device, domain: str) -> list[str]:
    return [
        str(ident[1])
        for ident in (device.identifiers or ())
        if len(ident) > 1 and ident[0] == domain
    ]


def _is_ias_model(device) -> bool:
    text = _device_text(device)
    return any(model in text for model in IAS_MODELS)


def _reply(keypad_key: str | None, name: str, context: dict) -> str | None:
    """The arm response to a key: accepted (its mode), refused, already done."""
    if name in DISPLAY_NOTIFICATIONS:
        return DISPLAY_NOTIFICATIONS[name]
    if context.get("already"):
        return "already_disarmed"
    return KEY_NOTIFICATIONS.get(keypad_key or "")


class Zigbee2MqttKeypad(KeypadDriver):
    """IAS ACE keypads over Zigbee2MQTT: keys and displays by MQTT."""

    model = "z2m_ias"
    mqtt = True
    options = ("force_arm", "panic_trigger")
    trigger_key = "panic"

    def matches(self, device) -> bool:
        """A device of Zigbee2MQTT of a known keypad model."""
        is_z2m = any(
            ident.startswith("zigbee2mqtt_") for ident in _identifiers(device, "mqtt")
        )
        return is_z2m and _is_ias_model(device)

    def mqtt_topic(self, hass, device) -> str | None:
        """<base topic>/<friendly name>; the base topic comes from the bridge."""
        if device is None or not device.name:
            return None
        base = "zigbee2mqtt"
        via = getattr(device, "via_device_id", None)
        if via:
            from homeassistant.helpers import device_registry as dr  # noqa: PLC0415

            bridge = dr.async_get(hass).async_get(via)
            for ident in _identifiers(bridge, "mqtt") if bridge else ():
                if ident.startswith("zigbee2mqtt_bridge_"):
                    base = ident.removeprefix("zigbee2mqtt_bridge_")
        return f"{base}/{device.name}"

    def read_mqtt(self, payload: dict) -> tuple | None:
        """{"action": "arm_all_zones", "action_code": "1234", ...}."""
        key = Z2M_KEYS.get(str(payload.get("action") or ""))
        if key is None:
            return None
        code = payload.get("action_code")
        context = {"key": key}
        if payload.get("action_transaction") is not None:
            context["transaction"] = payload["action_transaction"]
        return key, (str(code) if code not in (None, "") else None), context

    @staticmethod
    def messages(name: str, delay: int | None, context: dict | None) -> list[dict]:
        """The arm_mode messages of a display: the reply first, then the state."""
        messages = []
        if context and context.get("transaction") is not None:
            reply = _reply(context.get("key"), name, context)
            if reply:
                messages.append(
                    {"arm_mode": {"mode": reply, "transaction": context["transaction"]}}
                )
        mode = Z2M_PANEL.get(name)
        if mode:
            arm_mode: dict[str, Any] = {"mode": mode}
            if name in ("arming", "pending"):
                arm_mode["delay"] = max(0, min(MAX_DELAY, int(delay or 0)))
            messages.append({"arm_mode": arm_mode})
        return messages

    async def async_display(self, hass, keypad, name, delay=None, context=None):
        """Publish to <topic>/set."""
        from homeassistant.helpers import device_registry as dr  # noqa: PLC0415
        from homeassistant.components import mqtt  # noqa: PLC0415

        topic = self.mqtt_topic(hass, dr.async_get(hass).async_get(keypad["device_id"]))
        if not topic:
            return
        for message in self.messages(name, delay, context):
            await mqtt.async_publish(hass, f"{topic}/set", json.dumps(message))


class ZhaKeypad(KeypadDriver):
    """IAS ACE keypads over ZHA.

    ZHA answers the keypad by itself, with its own alarm panel (and its master
    code): the keys are read from its zha_event, and the state of Alarmo is
    copied to that panel (with the master code), so that both agree. The
    countdowns and "sensors open", which that panel cannot show, are sent as a
    command of the cluster.
    """

    model = "zha_ias"
    events = ("zha_event",)
    options = ("force_arm",)
    resync_after_refusal = True
    CLUSTER = 0x0501  # IAS ACE
    # our own copy to the panel comes back as a zha_event: ignored for this time
    ECHO_SECONDS = 3.0

    def __init__(self) -> None:
        """Remember per device the endpoint seen and our last copy."""
        self._endpoints: dict[str, int] = {}
        self._copied: dict[str, tuple[float, str]] = {}

    def matches(self, device) -> bool:
        """A ZHA device of a known keypad model (Centralite names itself 3400)."""
        if not _identifiers(device, "zha"):
            return False
        model = str(getattr(device, "model", "") or "").lower()
        return _is_ias_model(device) or model == "3400"

    def read_key(self, event_type: str, data: dict) -> tuple | None:
        """zha_event of the arm command: params arm_mode and code."""
        if data.get("cluster_id") != self.CLUSTER or data.get("command") != "arm":
            return None
        params = data.get("params") or {}
        key = IAS_KEYS.get(params.get("arm_mode"))
        if key is None:
            return None
        device_id = data.get("device_id")
        if data.get("endpoint_id") is not None and device_id:
            self._endpoints[device_id] = data["endpoint_id"]
        code = params.get("code")
        copied = self._copied.get(device_id or "")
        if copied and time.monotonic() - copied[0] < self.ECHO_SECONDS:
            if code == copied[1]:
                return None  # our own copy of the state to the ZHA panel
        return key, (str(code) if code not in (None, "") else None), {"key": key}

    @staticmethod
    def master_code(hass) -> str:
        """The master code of the alarm panel of ZHA (its options)."""
        for entry in hass.config_entries.async_entries("zha"):
            options = entry.options.get("custom_configuration", {})
            code = options.get("zha_alarm_options", {}).get("alarm_master_code")
            if code:
                return str(code)
        return "1234"

    def endpoint(self, device) -> int:
        """The endpoint seen in its events, else the usual one of the model."""
        if device.id in self._endpoints:
            return self._endpoints[device.id]
        return 44 if "zb-110" in _device_text(device) else 1

    async def async_display(self, hass, keypad, name, delay=None, context=None):
        """Copy the state to the ZHA panel, or send the panel status."""
        from homeassistant.helpers import device_registry as dr  # noqa: PLC0415
        from homeassistant.helpers import entity_registry as er  # noqa: PLC0415

        device = dr.async_get(hass).async_get(keypad["device_id"])
        if device is None:
            return
        services = {
            "disarmed": "alarm_disarm",
            "armed_home": "alarm_arm_home",
            "armed_night": "alarm_arm_night",
            "armed_away": "alarm_arm_away",
            "triggered": "alarm_trigger",
        }
        if name in services:
            entity_id = next(
                (
                    e.entity_id
                    for e in er.async_entries_for_device(er.async_get(hass), device.id)
                    if e.domain == "alarm_control_panel" and e.platform == "zha"
                ),
                None,
            )
            if entity_id is None:
                return
            code = self.master_code(hass)
            self._copied[device.id] = (time.monotonic(), code)
            await hass.services.async_call(
                "alarm_control_panel",
                services[name],
                {"entity_id": entity_id, "code": code},
                blocking=False,
            )
            return
        status = {
            "arming": PANEL_EXIT_DELAY,
            "pending": PANEL_ENTRY_DELAY,
            "bypass": PANEL_NOT_READY,
        }.get(name)
        ieee = next(iter(_identifiers(device, "zha")), None)
        if status is None or not ieee:
            return  # a refused code: ZHA has answered, the state is shown again
        await hass.services.async_call(
            "zha",
            "issue_zigbee_cluster_command",
            {
                "ieee": ieee,
                "endpoint_id": self.endpoint(device),
                "cluster_id": self.CLUSTER,
                "cluster_type": "out",
                "command": 4,  # panel status changed
                "command_type": "client",
                "params": {
                    "panel_status": status,
                    "seconds_remaining": max(0, min(MAX_DELAY, int(delay or 0))),
                    "audible_notification": 1,
                    "alarm_status": 0,
                },
            },
            blocking=False,
        )


DRIVERS: dict[str, KeypadDriver] = {
    driver.model: driver
    for driver in (RingKeypadV1(), RingKeypadV2(), Zigbee2MqttKeypad(), ZhaKeypad())
}
