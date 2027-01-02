"""Zigbee sirens (ZHA, Zigbee2MQTT by what each can do) and generic tones."""

import json
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.helpers import all_devices
from custom_components.alarmo_plus.siren_drivers import (
    DRIVERS,
    ZigbeeSiren,
    GenericSiren,
    capabilities,
    siren_with_defaults,
)

ZHA_DEVICE = SimpleNamespace(
    id="zha-dev",
    identifiers={("zha", "00:15:8d:00:01:02:03:04")},
    manufacturer="frient A/S",
    model="SIRZB-110",
    model_id=None,
    name="frient siren",
    via_device_id=None,
)
BRIDGE = SimpleNamespace(
    id="bridge",
    identifiers={("mqtt", "zigbee2mqtt_bridge_z2m")},
    name="Zigbee2MQTT Bridge",
)


def _z2m(dev_id, ieee, name, model_id):
    return SimpleNamespace(
        id=dev_id,
        identifiers={("mqtt", f"zigbee2mqtt_{ieee}")},
        manufacturer="",
        model="",
        model_id=model_id,
        name=name,
        via_device_id="bridge",
    )


FRIENT = _z2m("frient", "0x01", "Garden siren", "SIRZB-110")
SONOFF = _z2m("sonoff", "0x02", "Hall siren", "SNZB-09P")
TUYA = _z2m("tuya", "0x03", "Neo siren", "NAS-AB02B2")
PLUG = _z2m("plug", "0x04", "Plug", "ZBMINI")
CLIMAX = _z2m("climax", "0x05", "Climax", "SRAC-23B-ZBSR")
DEVICES = {d.id: d for d in (ZHA_DEVICE, BRIDGE, FRIENT, SONOFF, TUYA, PLUG, CLIMAX)}

BRIDGE_DEVICES = [
    {  # frient: IAS WD with squawk
        "ieee_address": "0x01",
        "definition": {
            "exposes": [
                {
                    "type": "composite",
                    "property": "warning",
                    "access": 2,
                    "features": [
                        {
                            "type": "enum",
                            "property": "mode",
                            "values": ["stop", "burglar", "fire"],
                        },
                        {
                            "type": "enum",
                            "property": "level",
                            "values": list(("low", "medium", "high", "very_high")),
                        },
                        {"type": "binary", "property": "strobe"},
                        {
                            "type": "enum",
                            "property": "strobe_level",
                            "values": ["low", "high"],
                        },
                    ],
                },
                {
                    "type": "composite",
                    "property": "squawk",
                    "access": 2,
                    "features": [],
                },
            ]
        },
    },
    {  # Sonoff SNZB-09P: a siren_on switch and its settings
        "ieee_address": "0x02",
        "definition": {
            "exposes": [
                {
                    "type": "binary",
                    "property": "siren_on",
                    "access": 2,
                    "value_on": True,
                    "value_off": False,
                },
                {
                    "type": "enum",
                    "property": "alarm_sound_type",
                    "access": 7,
                    "values": ["doorbell", "alarm", "siren"],
                },
                {
                    "type": "enum",
                    "property": "alarm_volume_level",
                    "access": 7,
                    "values": ["low", "medium", "high"],
                },
                {
                    "type": "numeric",
                    "property": "alarm_duration",
                    "access": 7,
                    "value_min": 1,
                    "value_max": 1800,
                    "unit": "s",
                },
            ]
        },
    },
    {  # Tuya NEO: alarm ON/OFF, melody 1-18, duration in minutes
        "ieee_address": "0x03",
        "definition": {
            "exposes": [
                {
                    "type": "binary",
                    "property": "alarm",
                    "access": 3,
                    "value_on": "ON",
                    "value_off": "OFF",
                },
                {
                    "type": "numeric",
                    "property": "melody",
                    "access": 3,
                    "value_min": 1,
                    "value_max": 18,
                },
                {
                    "type": "numeric",
                    "property": "volume",
                    "access": 3,
                    "value_min": 0,
                    "value_max": 100,
                },
                {
                    "type": "numeric",
                    "property": "duration",
                    "access": 3,
                    "value_min": 0,
                    "value_max": 30,
                    "unit": "min",
                },
            ]
        },
    },
    {  # a plug: not a siren
        "ieee_address": "0x04",
        "definition": {
            "exposes": [
                {
                    "type": "switch",
                    "features": [{"type": "binary", "property": "state", "access": 7}],
                }
            ]
        },
    },
    {  # Climax: warning with a single mode, no squawk
        "ieee_address": "0x05",
        "definition": {
            "exposes": [
                {
                    "type": "composite",
                    "property": "warning",
                    "access": 2,
                    "features": [
                        {
                            "type": "enum",
                            "property": "mode",
                            "values": ["stop", "burglar"],
                        },
                    ],
                },
            ]
        },
    },
]


def _driver():
    driver = ZigbeeSiren()
    driver.read_bridge_devices(json.dumps(BRIDGE_DEVICES))
    return driver


def _siren(device_id, **options):
    return siren_with_defaults(
        {
            "id": "s",
            "name": "S",
            "model": "zigbee_warning",
            "device_id": device_id,
            **options,
        }
    )


class Calls:
    """Records the calls of a driver."""

    def __init__(self):
        """Start without calls."""
        self.calls = []

    async def __call__(self, domain, service, data, target):
        """Record a call."""
        self.calls.append((domain, service, data))

    def messages(self):
        """The MQTT messages published, by topic."""
        return [
            (c[2]["topic"], json.loads(c[2]["payload"]))
            for c in self.calls
            if c[0] == "mqtt"
        ]


def _patch():
    return patch(
        "custom_components.alarmo_plus.siren_drivers._device",
        lambda hass, device_id: DEVICES.get(device_id),
    )


def test_capabilities_from_the_exposes():
    """Each siren by what it exposes; a plug is not one."""
    caps = {
        d["ieee_address"]: capabilities(d["definition"]["exposes"])
        for d in BRIDGE_DEVICES
    }
    assert caps["0x01"]["kind"] == "warning" and caps["0x01"]["squawk"]
    assert caps["0x01"]["modes"] == ["burglar", "fire"]
    assert caps["0x02"]["kind"] == "switch"
    assert caps["0x02"]["switch"]["property"] == "siren_on"
    assert caps["0x02"]["sound"]["values"] == ["doorbell", "alarm", "siren"]
    assert caps["0x03"]["switch"]["value_on"] == "ON"
    assert caps["0x04"]["kind"] is None
    assert caps["0x05"]["modes"] == ["burglar"] and not caps["0x05"]["squawk"]
    assert capabilities(None) == {"kind": None}


def test_recognised_only_when_described():
    """ZHA: with a siren entity of ZHA; Zigbee2MQTT: once the bridge describes it."""
    assert DRIVERS["zigbee_warning"].matches(ZHA_DEVICE, {"zha"})
    assert not DRIVERS["zigbee_warning"].matches(ZHA_DEVICE, set())
    assert not ZigbeeSiren().matches(FRIENT)  # the bridge has said nothing yet
    driver = _driver()
    assert driver.matches(FRIENT) and driver.matches(SONOFF) and driver.matches(TUYA)
    assert not driver.matches(PLUG)
    assert not driver.matches(BRIDGE)


async def test_zha_sounds_and_stops_by_the_ieee_address():
    """warning_device_warn: burglar, level from the volume, strobe; mode 0 stops."""
    calls = Calls()
    siren = _siren("zha-dev", strobe_level="low")
    with _patch():
        await ZigbeeSiren().async_sound(None, siren, True, 60, calls)
        await ZigbeeSiren().async_sound(None, siren, False, 60, calls)
    (d1, s1, on), (_d2, _s2, off) = calls.calls
    assert (d1, s1) == ("zha", "warning_device_warn")
    assert on["ieee"] == "00:15:8d:00:01:02:03:04"
    assert on["mode"] == 1 and on["level"] == 2 and on["strobe"] == 1
    assert on["intensity"] == 0 and on["duration"] == 3600
    assert off["mode"] == 0 and off["strobe"] == 0


async def test_warning_device_of_zigbee2mqtt():
    """Warning with the modes it offers, published to <base>/<name>/set."""
    calls = Calls()
    driver = _driver()
    with _patch():
        await driver.async_sound(
            None, _siren("frient", warning_mode="fire"), True, None, calls
        )
        await driver.async_sound(
            None, _siren("climax", warning_mode="fire"), True, 30, calls
        )
        await driver.async_sound(None, _siren("frient"), False, None, calls)
    (t1, m1), (_t2, m2), (_t3, m3) = calls.messages()
    assert t1 == "z2m/Garden siren/set"
    assert m1["warning"]["mode"] == "fire" and m1["warning"]["level"] == "very_high"
    assert m1["warning"]["strobe"] is True and m1["warning"]["strobe_level"] == "high"
    assert m2["warning"]["mode"] == "burglar"  # the only one it has
    assert "strobe" not in m2["warning"]
    assert m3["warning"]["mode"] == "stop"


async def test_switch_sirens_of_zigbee2mqtt():
    """Sonoff and Tuya: their settings, then their switch; off by the switch."""
    calls = Calls()
    driver = _driver()
    with _patch():
        await driver.async_sound(None, _siren("sonoff", tone="siren"), True, 60, calls)
        await driver.async_sound(None, _siren("sonoff"), False, 60, calls)
        await driver.async_sound(None, _siren("tuya", tone="5"), True, 40, calls)
    (t1, m1), (_t2, m2), (_t3, m3) = calls.messages()
    assert t1 == "z2m/Hall siren/set"
    assert m1 == {
        "alarm_sound_type": "siren",
        "alarm_volume_level": "medium",
        "alarm_duration": 1800,
        "siren_on": True,
    }
    assert list(m1)[-1] == "siren_on"
    assert m2 == {"siren_on": False}
    assert m3 == {"melody": 5, "volume": 40, "duration": 30, "alarm": "ON"}


async def test_squawk_on_chosen_changes_only_when_it_can():
    """Armed / disarmed beep; a siren without squawk stays quiet."""
    driver = _driver()
    changes = ["disarmed>armed_away", "armed_away>disarmed"]
    calls = Calls()
    with _patch():
        siren = _siren("frient", squawk_transitions=changes)
        assert not driver.reacts_to(siren, "disarmed", "arming", "disarmed>armed_home")
        await driver.async_state(
            None, siren, "disarmed", "arming", calls, "disarmed>armed_away"
        )
        await driver.async_state(
            None, siren, "armed_away", "disarmed", calls, "armed_away>disarmed"
        )
        sonoff = _siren("sonoff", squawk_transitions=changes)
        await driver.async_state(
            None, sonoff, "disarmed", "arming", calls, "disarmed>armed_away"
        )
        assert not driver.supports(None, sonoff, "squawk")
        assert driver.supports(None, siren, "squawk")
        zha = _siren("zha-dev", squawk_transitions=["armed_away>disarmed"])
        await driver.async_state(
            None, zha, "armed_away", "disarmed", calls, "armed_away>disarmed"
        )
    states = [m["squawk"]["state"] for _t, m in calls.messages()[:2]]
    assert states == ["system_is_armed", "system_is_disarmed"]
    assert len(calls.calls) == 3
    assert (
        calls.calls[-1][1] == "warning_device_squawk"
        and calls.calls[-1][2]["mode"] == 1
    )


async def test_unknown_or_undescribed_device_sends_nothing():
    """A removed device, or one the bridge has not described: not available."""
    calls = Calls()
    with _patch():
        assert not ZigbeeSiren().available(None, _siren("gone"))
        assert not ZigbeeSiren().available(None, _siren("frient"))
        await ZigbeeSiren().async_test(None, _siren("frient"), "siren", True, calls)
    assert not calls.calls


async def test_generic_sends_the_tone_when_the_siren_offers_tones():
    """Tone only with the TONES feature."""
    calls = Calls()
    states = {
        "siren.a": SimpleNamespace(
            state="off", attributes={"supported_features": 4 | 8}
        ),
        "siren.b": SimpleNamespace(state="off", attributes={"supported_features": 8}),
    }
    hass = SimpleNamespace(states=SimpleNamespace(get=states.get))
    driver = GenericSiren()
    for entity, on in (("siren.a", True), ("siren.b", True), ("siren.a", False)):
        siren = siren_with_defaults({"entity_id": entity, "tone": 3})
        await driver.async_sound(hass, siren, on, 50, calls)
    assert calls.calls[0][2] == {"volume_level": 0.5, "tone": 3}
    assert calls.calls[1][2] == {"volume_level": 0.5}
    assert calls.calls[2][2] == {}


def test_all_devices_on_old_and_new_registries():
    """A mapping (before HA 2026.12) or a view that yields the entries."""

    class View:
        def __init__(self, entries):
            self.entries = entries

        def __iter__(self):
            return iter(self.entries)

    old = SimpleNamespace(devices={"a": ZHA_DEVICE, "b": FRIENT})
    new = SimpleNamespace(devices=View([ZHA_DEVICE, FRIENT]))
    assert all_devices(old) == all_devices(new) == [ZHA_DEVICE, FRIENT]
