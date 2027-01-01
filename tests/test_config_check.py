"""The configuration check reports what cannot work."""

from typing import Any

import pytest
from homeassistant.helpers import issue_registry as ir

from tests.helpers import (
    cleanup_timers,
    setup_alarmo_entry,
    patch_alarmo_integration_dependencies,
)
from tests.factories import AreaFactory, SensorFactory
from custom_components.alarmo_plus.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.alarmo_plus.config_check import issue_id, async_check_config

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


@pytest.mark.asyncio
async def test_repairs_follow_the_findings_and_diagnostics_hide_codes(
    hass: Any, enable_custom_integrations: Any
) -> None:
    """A finding is a repair until it is solved; diagnostics never show codes."""
    area = AreaFactory.create_area(area_id="area_1", name="Test Area 1")
    sensors = [
        SensorFactory.create_door_sensor(entity_id=DELETED, modes=["armed_away"]),
    ]
    storage, entry = setup_alarmo_entry(
        hass, areas=[area], sensors=sensors, entry_id="test_config_repairs"
    )
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        repairs = hass.data["alarmo_plus"]["config_repairs"]
        repairs.async_sync()
        registry = ir.async_get(hass)
        issue = issue_id({"kind": "sensor_missing", "entity_id": DELETED})
        assert registry.async_get_issue("alarmo_plus", issue) is not None

        hass.states.async_set(DELETED, "off")
        repairs.async_sync()
        assert registry.async_get_issue("alarmo_plus", issue) is None

        diagnostics = await async_get_config_entry_diagnostics(hass, entry)
        assert "config_check" in diagnostics
        assert "1234" not in str(diagnostics["users"])
        await cleanup_timers(hass)
