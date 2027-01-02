"""Zigbee keypads (IAS ACE) over Zigbee2MQTT and ZHA."""

from types import SimpleNamespace
from unittest.mock import patch

import pytest

from tests.test_keypads import DEVICE, FakeArea, _run, _patch, _manager
from custom_components.alarmo_plus.keypad_drivers import (
    DRIVERS,
    ZhaKeypad,
    Zigbee2MqttKeypad,
)

Z2M, ZHA = "z2m_ias", "zha_ias"


def device(identifiers, model, manufacturer="Develco", name="Keypad", via=None):
    """A device of the registry, as the drivers see it."""
    return SimpleNamespace(
        id=DEVICE,
        identifiers=identifiers,
        manufacturer=manufacturer,
        model=model,
        model_id=None,
        name=name,
        via_device_id=via,
    )


def test_models_are_recognised():
    """Known keypads of Zigbee2MQTT and ZHA; nothing else."""
    z2m = device({("mqtt", "zigbee2mqtt_0x0015bc")}, "Intelligent keypad (KEYZB-110)")
    assert DRIVERS[Z2M].matches(z2m)
    assert not DRIVERS[ZHA].matches(z2m)
    xfinity = device({("mqtt", "zigbee2mqtt_0x01")}, "Xfinity keypad (XHK1-UE)")
    assert DRIVERS[Z2M].matches(xfinity)
    bulb = device({("mqtt", "zigbee2mqtt_0x02")}, "Bulb (LED1545G12)")
    assert not DRIVERS[Z2M].matches(bulb)

    centralite = device({("zha", "00:0d:6f:00:0a:90:69:e8")}, "3400", "CentraLite")
    assert DRIVERS[ZHA].matches(centralite)
    frient = device({("zha", "00:15:bc:00:2f:00:01:02")}, "KEPZB-110", "frient A/S")
    assert DRIVERS[ZHA].matches(frient)
    assert not DRIVERS[Z2M].matches(frient)
    for driver in ("ring_v1", "ring_v2"):
        assert not DRIVERS[driver].matches(centralite)


def test_z2m_topic_and_keys():
    """Keys from the action of Zigbee2MQTT, with the code and the transaction."""
    driver = DRIVERS[Z2M]
    assert driver.mqtt_topic(None, device(set(), "", name="Hall")) == "zigbee2mqtt/Hall"
    assert driver.read_mqtt(
        {"action": "arm_all_zones", "action_code": "1234", "action_transaction": 12}
    ) == ("arm_away", "1234", {"key": "arm_away", "transaction": 12})
    assert driver.read_mqtt({"action": "arm_night_zones", "action_code": ""}) == (
        "arm_night",
        None,
        {"key": "arm_night"},
    )
    assert driver.read_mqtt({"action": "emergency"})[0] == "panic"
    assert driver.read_mqtt({"action": ""}) is None
    assert driver.read_mqtt({"battery": 80}) is None


def test_z2m_messages():
    """The reply to the key first (with its transaction), then the panel state."""
    messages = Zigbee2MqttKeypad.messages
    arming = messages("arming", 30, {"key": "arm_away", "transaction": 12})
    assert arming == [
        {"arm_mode": {"mode": "arm_all_zones", "transaction": 12}},
        {"arm_mode": {"mode": "exit_delay", "delay": 30}},
    ]
    assert messages("invalid_code", None, {"key": "disarm", "transaction": 3}) == [
        {"arm_mode": {"mode": "invalid_code", "transaction": 3}}
    ]
    assert messages("bypass", None, {"key": "arm_home", "transaction": 4}) == [
        {"arm_mode": {"mode": "not_ready", "transaction": 4}},
        {"arm_mode": {"mode": "not_ready"}},
    ]
    already = {"key": "disarm", "transaction": 5, "already": True}
    assert messages("disarmed", None, already)[0] == {
        "arm_mode": {"mode": "already_disarmed", "transaction": 5}
    }
    # a change of the alarm with no key: the state only; delays fit in a byte
    assert messages("pending", 600, None) == [
        {"arm_mode": {"mode": "entry_delay", "delay": 255}}
    ]
    assert messages("armed_night", None, None) == [
        {"arm_mode": {"mode": "arm_night_zones"}}
    ]


def test_zha_keys_and_echo():
    """zha_event of the arm command; our own copy to the ZHA panel is ignored."""
    driver = ZhaKeypad()

    def event(arm_mode, code, cluster_id=0x0501):
        return {
            "device_id": DEVICE,
            "cluster_id": cluster_id,
            "endpoint_id": 44,
            "command": "arm",
            "params": {"arm_mode": arm_mode, "code": code, "zone_id": 0},
        }

    assert driver.read_key("zha_event", event(3, "1234")) == (
        "arm_away",
        "1234",
        {"key": "arm_away"},
    )
    assert driver.read_key("zha_event", event(0, "5678"))[0] == "disarm"
    assert driver.read_key("zha_event", event(2, ""))[:2] == ("arm_night", None)
    assert driver.read_key("zha_event", event(3, "1234", cluster_id=6)) is None
    assert driver.endpoint(SimpleNamespace(id=DEVICE, model="x")) == 44

    driver._copied[DEVICE] = (__import__("time").monotonic(), "9999")
    assert driver.read_key("zha_event", event(3, "9999")) is None  # our copy
    assert driver.read_key("zha_event", event(0, "1234"))[0] == "disarm"


@pytest.fixture
def sent():
    """Record the displays sent by every driver, with their context."""
    displays = []

    async def display(hass, keypad, name, delay=None, context=None):
        displays.append((name, context))

    patchers = [patch.object(d, "async_display", display) for d in DRIVERS.values()]
    for patcher in patchers:
        patcher.start()
    yield displays
    for patcher in patchers:
        patcher.stop()


async def test_z2m_answers_the_transaction(sent):
    """Open sensors, then a wrong code, then already disarmed: each answered."""
    area = FakeArea(open_sensors=True)
    manager, _hass, tasks, _fired = _manager(area, model=Z2M)
    keypad = manager.keypads[0]
    driver = DRIVERS[Z2M]
    with _patch():
        manager._async_press(
            keypad,
            driver.read_mqtt(
                {
                    "action": "arm_all_zones",
                    "action_code": "1234",
                    "action_transaction": 7,
                }
            ),
        )
        await _run(tasks)
        assert sent[-1] == ("bypass", {"key": "arm_away", "transaction": 7})

        area.state = "armed_away"
        manager._async_press(
            keypad,
            driver.read_mqtt(
                {"action": "disarm", "action_code": "0000", "action_transaction": 8}
            ),
        )
        await _run(tasks)
        assert sent[-1] == ("invalid_code", {"key": "disarm", "transaction": 8})

        area.state = "disarmed"
        manager._async_press(
            keypad,
            driver.read_mqtt(
                {"action": "disarm", "action_code": "1234", "action_transaction": 9}
            ),
        )
        await _run(tasks)
        assert sent[-1] == (
            "disarmed",
            {"key": "disarm", "transaction": 9, "already": True},
        )
        assert manager.last_event["k1"]["result"] == "already_disarmed"


async def test_night_key_arms_night(sent):
    """The night key of a Zigbee keypad arms the night mode."""
    area = FakeArea()
    manager, _hass, tasks, _fired = _manager(area, model=Z2M)
    with _patch():
        manager._async_press(
            manager.keypads[0],
            DRIVERS[Z2M].read_mqtt(
                {"action": "arm_night_zones", "action_code": "1234"}
            ),
        )
        await _run(tasks)
    assert area.calls[-1] == ("arm", "night", "1234", False)
    assert area.state == "armed_night"


async def test_zha_refusal_is_corrected(sent):
    """ZHA answered by itself: after a refusal the state is shown again."""
    area = FakeArea(state="armed_away")
    manager, _hass, tasks, _fired = _manager(area, model=ZHA)
    later = []
    with (
        _patch(),
        patch(
            "custom_components.alarmo_plus.keypads.async_call_later",
            lambda hass, delay, action: later.append(action),
        ),
    ):
        manager._async_press(manager.keypads[0], ("disarm", "0000", {"key": "disarm"}))
        await _run(tasks)
        assert sent[-1][0] == "invalid_code"
        assert len(later) == 1
        await later[0](None)
    assert sent[-1][0] == "armed_away"


class _Registry:
    """A device registry with one device."""

    def __init__(self, dev):
        """Hold the device."""
        self.dev = dev

    def async_get(self, device_id):
        """The device, whatever the id."""
        return self.dev


async def test_z2m_publishes_to_set():
    """Zigbee2MQTT: the messages go to <base topic>/<name>/set."""
    published = []

    async def publish(hass, topic, payload):
        published.append((topic, payload))

    dev = device({("mqtt", "zigbee2mqtt_0x01")}, "Intelligent keypad (KEYZB-110)")
    dev.name = "Entrée"
    registry = _Registry(dev)
    keypad = {"device_id": DEVICE}
    with (
        patch("homeassistant.components.mqtt.async_publish", publish),
        patch("homeassistant.helpers.device_registry.async_get", lambda h: registry),
    ):
        await DRIVERS[Z2M].async_display(
            None, keypad, "arming", 45, {"key": "arm_home", "transaction": 2}
        )
    assert published == [
        (
            "zigbee2mqtt/Entrée/set",
            '{"arm_mode": {"mode": "arm_day_zones", "transaction": 2}}',
        ),
        ("zigbee2mqtt/Entrée/set", '{"arm_mode": {"mode": "exit_delay", "delay": 45}}'),
    ]


async def test_zha_copies_the_state_and_sends_countdowns():
    """ZHA: states to its alarm panel (master code), countdowns to the cluster."""
    calls = []

    async def async_call(domain, service, data, blocking=False, **kwargs):
        calls.append((domain, service, data))

    entry = SimpleNamespace(
        options={
            "custom_configuration": {"zha_alarm_options": {"alarm_master_code": "4321"}}
        }
    )
    hass = SimpleNamespace(
        services=SimpleNamespace(async_call=async_call),
        config_entries=SimpleNamespace(async_entries=lambda domain: [entry]),
    )
    dev = device({("zha", "00:15:bc:00:2f:00:01:02")}, "KEPZB-110", "frient A/S")
    panel = SimpleNamespace(
        entity_id="alarm_control_panel.keypad",
        domain="alarm_control_panel",
        platform="zha",
    )
    driver = ZhaKeypad()
    keypad = {"device_id": DEVICE}
    with (
        patch(
            "homeassistant.helpers.device_registry.async_get",
            lambda h: _Registry(dev),
        ),
        patch("homeassistant.helpers.entity_registry.async_get", lambda h: None),
        patch(
            "homeassistant.helpers.entity_registry.async_entries_for_device",
            lambda reg, device_id: [panel],
        ),
    ):
        await driver.async_display(hass, keypad, "armed_away")
        await driver.async_display(hass, keypad, "pending", 30)
        await driver.async_display(hass, keypad, "invalid_code")
    assert calls[0] == (
        "alarm_control_panel",
        "alarm_arm_away",
        {"entity_id": "alarm_control_panel.keypad", "code": "4321"},
    )
    domain, service, data = calls[1]
    assert (domain, service) == ("zha", "issue_zigbee_cluster_command")
    assert data["ieee"] == "00:15:bc:00:2f:00:01:02"
    assert data["endpoint_id"] == 44  # the usual endpoint of this keypad
    assert data["params"]["panel_status"] == 5  # entry delay
    assert data["params"]["seconds_remaining"] == 30
    assert len(calls) == 2  # a refused code: ZHA answered, nothing more sent
    assert driver._copied[DEVICE][1] == "4321"  # its echo will be ignored
