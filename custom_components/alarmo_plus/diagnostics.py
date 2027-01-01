"""Diagnostics: the configuration, without codes and personal data."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.config_entries import ConfigEntry
from homeassistant.components.diagnostics import async_redact_data

from . import const
from .config_check import async_check_config

# codes, who the alarm talks to and where it publishes
TO_REDACT = {
    "code",
    "targets",
    "panel_users",
    "state_topic",
    "command_topic",
    "event_topic",
}


def _redact_action(action: dict) -> dict:
    """Hide which phone a notification goes to."""
    service = action.get("service") or ""
    if service.startswith("notify."):
        action = {**action, "service": "notify.<redacted>"}
    return action


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return the diagnostics of the config entry."""
    data = hass.data.get(const.DOMAIN, {})
    coordinator = data["coordinator"]
    store = coordinator.store

    users = [
        {**user, "name": "<redacted>"} for user in store.async_get_users().values()
    ]
    automations = {}
    for key, automation in store.async_get_automations().items():
        automations[key] = {
            **automation,
            "name": "<redacted>",
            "actions": [_redact_action(a) for a in automation.get("actions", [])],
        }

    health = data.get("health")
    return async_redact_data(
        {
            "config": store.async_get_config(),
            "areas": store.async_get_areas(),
            "sensors": store.async_get_sensors(),
            "sensor_groups": store.async_get_sensor_groups(),
            "users": users,
            "automations": automations,
            "indicators": data["indicators"].config if "indicators" in data else None,
            "sirens": data["sirens"].config if "sirens" in data else None,
            "sensors_needing_attention": len(health.problems) if health else None,
            "config_check": async_check_config(hass),
        },
        TO_REDACT,
    )
