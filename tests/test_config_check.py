"""The configuration check reports what cannot work."""

from typing import Any

import pytest

from tests.helpers import (
    cleanup_timers,
    setup_alarmo_entry,
    patch_alarmo_integration_dependencies,
)
from tests.factories import AreaFactory, SensorFactory
from custom_components.alarmo_plus.config_check import async_check_config

PRESENT = "binary_sensor.generic_area_1_door_sensor"
DELETED = "binary_sensor.deleted_sensor"


@pytest.fixture(autouse=True)
def expected_lingering_timers():
    """Fix expected lingering timers for tests."""
    return True


@pytest.mark.asyncio
async def test_deleted_sensor_is_reported(
    hass: Any, enable_custom_integrations: Any
) -> None:
    """A sensor that no longer exists is an error, an existing one is fine."""
    area = AreaFactory.create_area(area_id="area_1", name="Test Area 1")
    sensors = [
        SensorFactory.create_door_sensor(entity_id=PRESENT, modes=["armed_away"]),
        SensorFactory.create_door_sensor(entity_id=DELETED, modes=["armed_away"]),
    ]
    storage, entry = setup_alarmo_entry(
        hass, areas=[area], sensors=sensors, entry_id="test_config_check"
    )
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hass.states.async_set(PRESENT, "off")
        await hass.async_block_till_done()

        findings = async_check_config(hass)

        missing = [f for f in findings if f["kind"] == "sensor_missing"]
        assert [f["entity_id"] for f in missing] == [DELETED]
        assert all(f["level"] == "error" for f in missing)
        await cleanup_timers(hass)
