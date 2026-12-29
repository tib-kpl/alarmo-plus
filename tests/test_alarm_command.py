"""Arming and disarming from the panel: administrators need no code."""

from typing import Any

import pytest

from tests.helpers import (
    cleanup_timers,
    assert_alarm_state,
    setup_alarmo_entry,
    patch_alarmo_integration_dependencies,
)
from tests.factories import AreaFactory

ENTITY = "alarm_control_panel.test_area"


@pytest.fixture(autouse=True)
def expected_lingering_timers():
    """Fix expected lingering timers for tests."""
    return True


async def _setup(hass: Any) -> None:
    area = AreaFactory.create_area(
        area_id="area_1", name="Test Area", modes=["armed_away"]
    )
    storage, entry = setup_alarmo_entry(
        hass, areas=[area], sensors=[], entry_id="test_command"
    )
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()


@pytest.mark.asyncio
async def test_admin_arms_and_disarms_without_code(
    hass: Any, enable_custom_integrations: Any, hass_ws_client: Any, hass_admin_user
):
    """The command needs no code and names the Home Assistant user."""
    await _setup(hass)
    assert hass.states.get(ENTITY).attributes["code_arm_required"]
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {
            "type": "alarmo_plus/alarm_command",
            "entity_id": ENTITY,
            "command": "armed_away",
        }
    )
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert hass.states.get(ENTITY).state in ("arming", "armed_away")
    assert hass.states.get(ENTITY).attributes["changed_by"] == hass_admin_user.name

    await client.send_json_auto_id(
        {"type": "alarmo_plus/alarm_command", "entity_id": ENTITY, "command": "disarm"}
    )
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert_alarm_state(hass, ENTITY, "disarmed")
    await cleanup_timers(hass)


@pytest.mark.asyncio
async def test_non_admin_is_refused(
    hass: Any,
    enable_custom_integrations: Any,
    hass_ws_client: Any,
    hass_read_only_access_token: str,
):
    """Without admin rights the command is refused and nothing changes."""
    await _setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id(
        {
            "type": "alarmo_plus/alarm_command",
            "entity_id": ENTITY,
            "command": "armed_away",
        }
    )
    msg = await client.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"
    assert_alarm_state(hass, ENTITY, "disarmed")
    await cleanup_timers(hass)


@pytest.mark.asyncio
async def test_unknown_entity(
    hass: Any, enable_custom_integrations: Any, hass_ws_client: Any
):
    """An entity that is not an Alarmo area is reported."""
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": "alarmo_plus/alarm_command",
            "entity_id": "alarm_control_panel.x",
            "command": "disarm",
        }
    )
    msg = await client.receive_json()
    assert msg["error"]["code"] == "not_found"
    await cleanup_timers(hass)
