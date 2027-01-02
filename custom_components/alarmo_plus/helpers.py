"""Helper functions for Alarmo integration."""

from collections.abc import Mapping

from homeassistant.core import (
    HomeAssistant,
)


def friendly_name_for_entity_id(entity_id: str, hass: HomeAssistant):
    """Helper to get friendly name for entity."""
    state = hass.states.get(entity_id)
    if state and state.attributes.get("friendly_name"):
        return state.attributes["friendly_name"]

    return entity_id


def all_devices(registry) -> list:
    """Every device entry of the device registry, on any version of Home Assistant.

    Since 2026.12 iterating registry.devices gives the entries and using it as a
    mapping (.values()...) is deprecated, to stop working in 2027.9; before, it
    was a mapping of device ids to entries.
    """
    devices = registry.devices
    if isinstance(devices, Mapping):
        return list(devices.values())
    return list(devices)


def omit(obj: dict, blacklisted_keys: list):
    """Helper to omit blacklisted keys from a dict."""
    return {key: val for key, val in obj.items() if key not in blacklisted_keys}


def push_action_needs_code(config: dict, action: str, alarm_state: str | None) -> bool:
    """Whether a notification button would skip a code that is required.

    The buttons of a notification cannot ask for a code. When codes are required,
    they may only be used when the user explicitly allowed it.
    """
    from . import const  # noqa: PLC0415

    if action == const.EVENT_ACTION_SILENCE_SIREN:
        # stopping the sirens leaves the alarm as it is: no code needed
        return False
    if config.get(const.ATTR_PUSH_WITHOUT_CODE):
        return False
    if action == const.EVENT_ACTION_DISARM:
        return bool(config.get(const.ATTR_CODE_DISARM_REQUIRED))
    if alarm_state in const.ARM_MODES:
        return bool(
            config.get(const.ATTR_CODE_MODE_CHANGE_REQUIRED)
            or config.get("code_arm_required")
        )
    return bool(config.get("code_arm_required"))
