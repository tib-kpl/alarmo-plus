"""The arm service says whether the alarm armed and, if not, why."""

from typing import Any

import pytest
from homeassistant.exceptions import ServiceValidationError

from tests.helpers import (
    cleanup_timers,
    setup_alarmo_entry,
    patch_alarmo_integration_dependencies,
)
from tests.factories import AreaFactory, SensorFactory

ALARM_ENTITY = "alarm_control_panel.test_area_1"
WINDOW = "binary_sensor.generic_area_1_window_sensor"


@pytest.fixture(autouse=True)
def expected_lingering_timers():
    """Fix expected lingering timers for tests."""
    return True


def _setup(hass: Any):
    area = AreaFactory.create_area(area_id="area_1", name="Test Area 1")
    sensors = [
        SensorFactory.create_window_sensor(
            entity_id=WINDOW, modes=["armed_away"], use_exit_delay=False
        ),
    ]
    return setup_alarmo_entry(
        hass, areas=[area], sensors=sensors, entry_id="test_arm_result"
    )


async def _arm(hass: Any, **data: Any):
    return await hass.services.async_call(
        "alarmo_plus",
        "arm",
        {"entity_id": ALARM_ENTITY, "code": "1234", "mode": "away", **data},
        blocking=True,
        return_response=True,
    )


@pytest.mark.asyncio
async def test_open_sensor_is_reported_and_can_raise(
    hass: Any, enable_custom_integrations: Any
) -> None:
    """A refused arm returns the open sensors; raise_on_failure makes it an error."""
    storage, entry = _setup(hass)
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hass.states.async_set(WINDOW, "on")
        await hass.async_block_till_done()

        response = await _arm(hass)
        assert response[ALARM_ENTITY] == {
            "armed": False,
            "reason": "open_sensors",
            "sensors": [WINDOW],
        }

        with pytest.raises(ServiceValidationError):
            await _arm(hass, raise_on_failure=True)

        forced = await _arm(hass, force=True, raise_on_failure=True)
        assert forced[ALARM_ENTITY]["armed"] is True
        await cleanup_timers(hass)


@pytest.mark.asyncio
async def test_open_sensor_with_exit_delay_does_not_stop_arming(
    hass: Any, enable_custom_integrations: Any
) -> None:
    """A door with the exit delay may be open when arming with an exit delay."""
    door = "binary_sensor.generic_area_1_door_sensor"
    area = AreaFactory.create_area(area_id="area_1", name="Test Area 1")
    sensors = [
        SensorFactory.create_window_sensor(
            entity_id=door, modes=["armed_away", "armed_home"], use_exit_delay=True
        ),
    ]
    storage, entry = setup_alarmo_entry(
        hass, areas=[area], sensors=sensors, entry_id="test_arm_exit_delay"
    )
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hass.states.async_set(door, "on")
        await hass.async_block_till_done()

        # home has no exit delay: the open door stops the arming
        home = await _arm(hass, mode="home")
        assert home[ALARM_ENTITY]["reason"] == "open_sensors"

        # away has an exit delay: the door may stay open while leaving
        away = await _arm(hass)
        assert away[ALARM_ENTITY]["armed"] is True
        assert hass.states.get(ALARM_ENTITY).state == "arming"
        await cleanup_timers(hass)
