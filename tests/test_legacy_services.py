"""The alarmo.* aliases kept for existing automations, and the service selectors."""

from typing import Any
from pathlib import Path

import pytest
from homeassistant.util.yaml import load_yaml_dict
from homeassistant.helpers.service import async_get_all_descriptions

from tests.helpers import (
    cleanup_timers,
    setup_alarmo_entry,
    patch_alarmo_integration_dependencies,
)
from tests.factories import AreaFactory

SERVICES_YAML = (
    Path(__file__).parent.parent / "custom_components" / "alarmo_plus" / "services.yaml"
)


@pytest.fixture(autouse=True)
def expected_lingering_timers():
    """Fix expected lingering timers for tests."""
    return True


@pytest.mark.asyncio
async def test_aliases_are_described_without_an_alarmo_integration(
    hass: Any, enable_custom_integrations: Any, caplog: Any
):
    """Listing the services logs no error although "alarmo" is not installed."""
    area = AreaFactory.create_area(area_id="area_1", modes=["armed_away"])
    storage, entry = setup_alarmo_entry(
        hass, areas=[area], sensors=[], entry_id="test_legacy"
    )
    with patch_alarmo_integration_dependencies(storage):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        assert hass.services.has_service("alarmo", "arm")

        descriptions = await async_get_all_descriptions(hass)

        assert "Failed to load services.yaml" not in caplog.text
        arm = descriptions["alarmo"]["arm"]
        assert arm["name"].endswith("(Alarmo Plus)")
        assert "alarmo_plus.arm" in arm["description"]
        assert arm["fields"]["mode"]["name"] == "Mode"
        await cleanup_timers(hass)


def test_entity_selectors_offer_alarmo_plus_entities():
    """The entities of the services belong to alarmo_plus, not to alarmo."""
    services = load_yaml_dict(str(SERVICES_YAML))
    for service, spec in services.items():
        for field, value in (spec.get("fields") or {}).items():
            entity = (value.get("selector") or {}).get("entity") or {}
            if "integration" in entity:
                assert entity["integration"] == "alarmo_plus", f"{service}.{field}"
