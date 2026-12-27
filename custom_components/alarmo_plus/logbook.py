"""Describe Alarmo activity events in the Home Assistant logbook."""

from homeassistant.core import Event, HomeAssistant, callback

from . import const

EVENT_ACTIVITY = f"{const.DOMAIN}_activity"


@callback
def async_describe_events(hass: HomeAssistant, async_describe_event) -> None:
    """Register the description of the activity events."""

    @callback
    def describe(event: Event) -> dict:
        data = event.data
        return {
            "name": data.get("name", const.NAME),
            "message": data.get("message", ""),
            "entity_id": data.get("entity_id"),
        }

    async_describe_event(const.DOMAIN, EVENT_ACTIVITY, describe)
