"""Keypad models: how to read the keys of each one and how to drive its display.

Each model is a driver. It says which events bring its keys, turns such an event
into a key name and a code, and turns a display (disarmed, exit delay, code
refused...) into the service call that shows it. A new model only needs a new
driver added to DRIVERS; the rest of Alarmo (and the panel) follow.

Key names: enter, disarm, arm_away, arm_home, fire, police, panic, medical,
cancel. Displays: disarmed, armed_home, armed_away, arming and pending (with a
delay in seconds), triggered, bypass (sensors open), invalid_code.
"""

from __future__ import annotations

from typing import Any, ClassVar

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

    def read_key(self, event_type: str, data: dict) -> tuple[str, str | None] | None:
        """Key name and code of an event (None: not a key press)."""
        return None

    def display(
        self, name: str, keypad: dict, delay: int | None = None
    ) -> tuple[str, str, dict[str, Any]] | None:
        """Service (domain, service, data) that shows a display (None: not shown)."""
        return None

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


DRIVERS: dict[str, KeypadDriver] = {
    driver.model: driver for driver in (RingKeypadV1(), RingKeypadV2())
}
