"""Tests for the Ring keypads (1st and 2nd generation)."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.keypads import KeypadManager, keypad_with_defaults
from custom_components.alarmo_plus.keypad_drivers import DRIVERS, RingKeypadV2

V1, V2 = "ring_v1", "ring_v2"
KEY_ENTER, KEY_DISARM, KEY_AWAY, KEY_HOME, KEY_POLICE = 2, 3, 5, 6, 17


def indicator_values(model, display, keypad, delay=None):
    """The zwave_js.set_value data of a display."""
    call = DRIVERS[model].display(display, keypad, delay)
    return call[2] if call else None


format_timeout = RingKeypadV2.format_timeout

DEVICE = "keypad-device"


class FakeServices:
    """Records the zwave_js.set_value calls."""

    def __init__(self):
        """Start without calls."""
        self.calls = []

    async def async_call(self, domain, service, data, blocking=False, **kwargs):
        """Record a service call."""
        self.calls.append((domain, service, data, kwargs["target"]["device_id"]))


class FakeArea:
    """An Alarmo area that records what the keypad asked."""

    def __init__(self, state="disarmed", codes=("1234",), open_sensors=False):
        """Start in the given state."""
        self.state = state
        self.delay = None
        self.codes = codes
        self.open_sensors = open_sensors
        self.calls = []

    async def async_alarm_disarm(self, code, **kwargs):
        """Disarm when the code is right."""
        self.calls.append(("disarm", code))
        if code in self.codes:
            self.state = "disarmed"
            return True
        return None

    async def async_service_arm_handler(self, code, mode, skip_delay, force):
        """Arm like Alarmo: code first, then the open sensors."""
        self.calls.append(("arm", mode, code, force))
        if code not in self.codes:
            return {"armed": False, "reason": "invalid_code"}
        if self.open_sensors and not force:
            return {"armed": False, "reason": "open_sensors", "sensors": ["door"]}
        self.state = f"armed_{mode}"
        return {"armed": True, "reason": "ok"}

    async def async_alarm_trigger(self, code=None):
        """Trigger the alarm."""
        self.calls.append(("trigger",))
        self.state = "triggered"


def _manager(area, **keypad):
    tasks = []
    fired = []
    hass = SimpleNamespace(
        services=FakeServices(),
        async_create_task=tasks.append,
        bus=SimpleNamespace(async_fire=lambda *a, **k: fired.append(a)),
        data={"alarmo_plus": {"areas": {"house": area}, "master": None}},
    )
    manager = KeypadManager.__new__(KeypadManager)
    manager.hass = hass
    manager.keypads = [
        keypad_with_defaults(
            {"id": "k1", "name": "Hall", "device_id": DEVICE, "area": "house", **keypad}
        )
    ]
    manager._unsubs = []
    manager._cancel_resend = None
    manager._last_press = {}
    manager._force = {}
    manager.last_event = {}
    manager._context = {}
    manager._mqtt_unsubs = []
    return manager, hass, tasks, fired


async def _run(tasks):
    while tasks:
        await tasks.pop(0)


def _press(manager, key, code=None):
    manager._async_event(
        SimpleNamespace(
            event_type="zwave_js_notification",
            data={
                "device_id": DEVICE,
                "command_class": 111,
                "event_type": key,
                "event_data": code,
            },
        )
    )


def _patch():
    return patch("custom_components.alarmo_plus.keypads.async_dispatcher_send")


def test_v1_displays():
    """1st generation: one number per display, countdowns of fixed lengths."""
    keypad = keypad_with_defaults({})
    assert indicator_values(V1, "disarmed", keypad)["value"] == 3
    assert indicator_values(V1, "armed_home", keypad)["value"] == 1
    assert indicator_values(V1, "armed_away", keypad)["value"] == 2
    assert indicator_values(V1, "triggered", keypad)["value"] == 4
    assert indicator_values(V1, "invalid_code", keypad)["value"] == 8
    assert indicator_values(V1, "bypass", keypad)["value"] == 5
    assert indicator_values(V1, "arming", keypad, 30)["value"] == 39
    assert indicator_values(V1, "pending", keypad, 30)["value"] == 38
    # the closest length for the others, never "code refused"
    assert indicator_values(V1, "arming", keypad, 20)["value"] == 23
    assert indicator_values(V1, "arming", keypad, 120)["value"] == 71
    data = indicator_values(V1, "disarmed", keypad)
    assert data["command_class"] == "135"
    assert data["property"] == "value"
    assert "property_key" not in data
    assert indicator_values(V1, "armed_night", keypad) is None
    # the first version of the page said v1 / v2
    assert keypad_with_defaults({"model": "v1"})["model"] == V1


def test_v2_displays():
    """2nd generation: indicator and property; full level, the keypad dims it."""
    keypad = keypad_with_defaults({"brightness": 50})  # an old setting: dropped
    assert indicator_values(V2, "disarmed", keypad) == {
        "command_class": "135",
        "endpoint": 0,
        "property": 2,
        "property_key": 1,
        "value": 99,
    }
    assert indicator_values(V2, "armed_home", keypad)["property"] == 10
    assert indicator_values(V2, "armed_away", keypad)["property"] == 11
    exit_delay = indicator_values(V2, "arming", keypad, 90)
    assert (exit_delay["property"], exit_delay["property_key"]) == (18, "timeout")
    assert exit_delay["value"] == "1m30s"
    assert indicator_values(V2, "pending", keypad, 30)["property"] == 17
    triggered = indicator_values(V2, "triggered", keypad)
    assert (triggered["property"], triggered["property_key"]) == (13, 9)
    assert triggered["value"] == 99
    assert "brightness" not in keypad
    assert indicator_values(V2, "invalid_code", keypad)["property"] == 9
    assert indicator_values(V2, "bypass", keypad)["property"] == 16
    assert indicator_values(V2, "armed_vacation", keypad) is None
    assert format_timeout(45) == "0m45s"


async def test_enter_with_code_disarms():
    """A code and Enter disarm the area; a wrong code shows "code refused"."""
    area = FakeArea("armed_away")
    manager, hass, tasks, _ = _manager(area)
    with _patch():
        _press(manager, KEY_ENTER, "0000")
        await _run(tasks)
        assert area.state == "armed_away"
        assert hass.services.calls[-1][2]["property"] == 9  # code refused
        assert manager.last_event["k1"]["result"] == "invalid_code"

        _press(manager, KEY_DISARM, "1234")
        await _run(tasks)
        assert area.state == "disarmed"
        assert manager.last_event["k1"]["result"] == "disarmed"


async def test_arm_keys_arm_home_and_away_only():
    """The keys arm home and away, with the code typed before."""
    area = FakeArea()
    manager, _, tasks, _ = _manager(area)
    with _patch():
        _press(manager, KEY_HOME, "1234")
        await _run(tasks)
        assert area.calls[-1] == ("arm", "home", "1234", False)
        area.state = "disarmed"
        _press(manager, KEY_AWAY, "1234")
        await _run(tasks)
        assert area.calls[-1] == ("arm", "away", "1234", False)


async def test_second_press_arms_with_open_sensors():
    """Sensors open: the keypad says so, a second press arms anyway."""
    area = FakeArea(open_sensors=True)
    manager, hass, tasks, _ = _manager(area)
    with _patch():
        _press(manager, KEY_AWAY, "1234")
        await _run(tasks)
        assert area.state == "disarmed"
        assert hass.services.calls[-1][2]["property"] == 16  # bypass needed
        # Enter without code (as the keypad sends it) confirms, with the code of before
        manager._last_press.clear()
        _press(manager, KEY_ENTER)
        await _run(tasks)
        assert area.calls[-1] == ("arm", "away", "1234", True)
        assert area.state == "armed_away"


async def test_no_second_chance_when_force_arm_is_off():
    """Without force_arm, a second press is refused again."""
    area = FakeArea(open_sensors=True)
    manager, _, tasks, _ = _manager(area, force_arm=False)
    with _patch():
        _press(manager, KEY_AWAY, "1234")
        await _run(tasks)
        manager._last_press.clear()
        _press(manager, KEY_AWAY, "1234")
        await _run(tasks)
        assert area.calls[-1] == ("arm", "away", "1234", False)
        assert area.state == "disarmed"


async def test_repeated_event_is_one_press():
    """Z-Wave can report one press twice: it is handled once."""
    area = FakeArea("armed_away")
    manager, _, tasks, _ = _manager(area)
    with _patch():
        _press(manager, KEY_DISARM, "1234")
        _press(manager, KEY_DISARM, "1234")
        await _run(tasks)
        assert area.calls == [("disarm", "1234")]


async def test_police_key_fires_event_and_can_trigger():
    """Panic keys always fire an event; police triggers the alarm if chosen."""
    area = FakeArea()
    manager, _, tasks, fired = _manager(area)
    with _patch():
        _press(manager, KEY_POLICE)
        await _run(tasks)
        assert fired[-1][0] == "alarmo_plus_keypad"
        assert fired[-1][1]["key"] == "police"
        assert area.state == "disarmed"

    area = FakeArea()
    manager, _, tasks, _ = _manager(area, panic_trigger=True, model=V2)
    with _patch():
        _press(manager, KEY_POLICE)
        await _run(tasks)
        assert area.state == "triggered"


async def test_state_changes_are_shown():
    """The keypad follows the area; night and vacation are not sent."""
    area = FakeArea()
    manager, hass, tasks, _ = _manager(area, model=V1)
    with _patch():
        area.delay = 30
        manager._async_state_changed("house", "disarmed", "arming")
        await _run(tasks)
        assert hass.services.calls[-1][2]["value"] == 39
        assert hass.services.calls[-1][3] == DEVICE
        count = len(hass.services.calls)
        manager._async_state_changed("house", "disarmed", "armed_night")
        await _run(tasks)
        assert len(hass.services.calls) == count
        # another area: not this keypad
        manager._async_state_changed("garage", "disarmed", "armed_away")
        await _run(tasks)
        assert len(hass.services.calls) == count


async def test_enter_without_code_is_ignored():
    """Enter alone (sent by the keypad after some keys) changes nothing."""
    area = FakeArea("arming")
    manager, hass, tasks, _ = _manager(area)
    with _patch():
        _press(manager, KEY_ENTER)
        await _run(tasks)
        assert area.calls == []
        assert hass.services.calls == []
        assert manager.last_event["k1"]["result"] == "no_code"


def test_every_model_describes_itself():
    """The panel gets the options of each model."""
    for model, driver in DRIVERS.items():
        description = driver.describe()
        assert description["model"] == model
        assert "force_arm" in description["options"]


def test_devices_with_odd_identifiers_are_read():
    """Identifiers with three parts (some integrations) do not break the search."""

    def device(identifiers, model="4AK1E9"):
        return SimpleNamespace(
            identifiers=identifiers,
            manufacturer="Ring",
            model=model,
            model_id=None,
            name="Ring Alarm Keypad",
        )

    odd = device({("other", "a", "b"), ()})
    assert not DRIVERS["ring_v1"].matches(odd)
    assert not DRIVERS["ring_v2"].matches(odd)
    v1 = device({("zwave_js", "123-4"), ("zwave_js", "123-4-840:1:2:3")})
    assert DRIVERS["ring_v1"].matches(v1)
    v2 = device({("zwave_js", "123-5")}, model="4AK1SZ")
    assert DRIVERS["ring_v2"].matches(v2)
    assert not DRIVERS["ring_v1"].matches(v2)
