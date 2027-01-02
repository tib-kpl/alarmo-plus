"""Zigbee warning devices (ZHA, Zigbee2MQTT) and the tone of generic sirens."""

import json
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.helpers import all_devices
from custom_components.alarmo_plus.siren_drivers import (
    DRIVERS,
    GenericSiren,
    ZigbeeWarningSiren,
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
Z2M_DEVICE = SimpleNamespace(
    id="z2m-dev",
    identifiers={("mqtt", "zigbee2mqtt_0x00158d0001020304")},
    manufacturer="Heiman",
    model="Smart siren",
    model_id="HS2WD-E",
    name="Garden siren",
    via_device_id="bridge",
)
DEVICES = {d.id: d for d in (ZHA_DEVICE, BRIDGE, Z2M_DEVICE)}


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


def _patch():
    return patch(
        "custom_components.alarmo_plus.siren_drivers._device",
        lambda hass, device_id: DEVICES.get(device_id),
    )


def test_recognised_on_zha_and_zigbee2mqtt():
    """ZHA: with a siren entity of ZHA; Zigbee2MQTT: a siren, not a Tuya melody one."""
    driver = DRIVERS["zigbee_warning"]
    assert driver.matches(ZHA_DEVICE, {"zha"})
    assert not driver.matches(ZHA_DEVICE, set())
    assert driver.matches(Z2M_DEVICE)
    tuya = SimpleNamespace(**{**vars(Z2M_DEVICE), "model_id": "TS0601"})
    assert not driver.matches(tuya)
    bitron = SimpleNamespace(
        **{**vars(Z2M_DEVICE), "model": "Outdoor", "model_id": "AV2010/29A"}
    )
    assert driver.matches(bitron)
    ring = SimpleNamespace(
        identifiers={("zwave_js", "1-5")},
        manufacturer="Ring",
        model="",
        model_id="",
        name="Siren",
    )
    assert not driver.matches(ring)


async def test_zha_sounds_and_stops_by_the_ieee_address():
    """warning_device_warn: burglar, level from the volume, strobe; mode 0 stops."""
    calls = Calls()
    siren = _siren("zha-dev", strobe_level="low")
    with _patch():
        await ZigbeeWarningSiren().async_sound(None, siren, True, 60, calls)
        await ZigbeeWarningSiren().async_sound(None, siren, False, 60, calls)
    (d1, s1, on), (_d2, _s2, off) = calls.calls
    assert (d1, s1) == ("zha", "warning_device_warn")
    assert on["ieee"] == "00:15:8d:00:01:02:03:04"
    assert on["mode"] == 1 and on["level"] == 2 and on["strobe"] == 1
    assert on["intensity"] == 0 and on["duration"] == 3600
    assert off["mode"] == 0 and off["strobe"] == 0


async def test_zigbee2mqtt_publishes_to_the_bridge_topic():
    """Warning published to <base topic>/<friendly name>/set."""
    calls = Calls()
    siren = _siren("z2m-dev", warning_mode="fire", strobe=False)
    with _patch():
        await ZigbeeWarningSiren().async_sound(None, siren, True, None, calls)
    domain, service, data = calls.calls[0]
    assert (domain, service) == ("mqtt", "publish")
    assert data["topic"] == "z2m/Garden siren/set"
    warning = json.loads(data["payload"])["warning"]
    assert warning["mode"] == "fire" and warning["level"] == "very_high"
    assert warning["strobe"] is False


async def test_squawk_on_chosen_changes():
    """Armed when the change ends armed, disarmed when it ends disarmed."""
    driver = ZigbeeWarningSiren()
    siren = _siren(
        "z2m-dev", squawk_transitions=["disarmed>armed_away", "armed_away>disarmed"]
    )
    calls = Calls()
    assert not driver.reacts_to(siren, "disarmed", "arming", "disarmed>armed_home")
    with _patch():
        await driver.async_state(
            None, siren, "disarmed", "arming", calls, "disarmed>armed_away"
        )
        await driver.async_state(
            None, siren, "armed_away", "disarmed", calls, "armed_away>disarmed"
        )
    states = [json.loads(c[2]["payload"])["squawk"]["state"] for c in calls.calls]
    assert states == ["system_is_armed", "system_is_disarmed"]
    zha = _siren("zha-dev", squawk_transitions=["armed_away>disarmed"])
    with _patch():
        await driver.async_state(
            None, zha, "armed_away", "disarmed", calls, "armed_away>disarmed"
        )
    assert (
        calls.calls[-1][1] == "warning_device_squawk"
        and calls.calls[-1][2]["mode"] == 1
    )


async def test_unknown_device_is_unavailable_and_sends_nothing():
    """A removed device: not available, nothing sent."""
    calls = Calls()
    siren = _siren("gone")
    with _patch():
        assert not ZigbeeWarningSiren().available(None, siren)
        await ZigbeeWarningSiren().async_test(None, siren, "siren", True, calls)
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
    await driver.async_sound(
        hass, siren_with_defaults({"entity_id": "siren.a", "tone": 3}), True, 50, calls
    )
    await driver.async_sound(
        hass, siren_with_defaults({"entity_id": "siren.b", "tone": 3}), True, 50, calls
    )
    await driver.async_sound(
        hass, siren_with_defaults({"entity_id": "siren.a", "tone": 3}), False, 50, calls
    )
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

    old = SimpleNamespace(devices={"a": ZHA_DEVICE, "b": Z2M_DEVICE})
    new = SimpleNamespace(devices=View([ZHA_DEVICE, Z2M_DEVICE]))
    assert all_devices(old) == all_devices(new) == [ZHA_DEVICE, Z2M_DEVICE]
