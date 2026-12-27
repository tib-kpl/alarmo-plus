"""Binary sensor reporting the Alarmo sensors that need attention."""

from homeassistant.core import callback
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.components.binary_sensor import (
    BinarySensorEntity,
    BinarySensorDeviceClass,
)

from . import const
from .health import SIGNAL_HEALTH_UPDATED


async def async_setup_entry(hass, config_entry, async_add_entities):
    """Add the sensor-health problem entity."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    async_add_entities([SensorProblemsBinarySensor(hass, coordinator.id)], False)


class SensorProblemsBinarySensor(BinarySensorEntity):
    """On when a sensor used by Alarmo is almost out of battery or silent."""

    _attr_should_poll = False
    _attr_has_entity_name = False
    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_icon = "mdi:battery-alert"

    def __init__(self, hass, device_id: str) -> None:
        """Initialize the entity."""
        self.hass = hass
        self._attr_name = "Sensors need attention"
        self._attr_unique_id = f"{const.DOMAIN}_sensor_problems"
        self.entity_id = "binary_sensor.alarmo_plus_sensor_problems"
        self._attr_device_info = DeviceInfo(identifiers={(const.DOMAIN, device_id)})

    @property
    def _monitor(self):
        return self.hass.data.get(const.DOMAIN, {}).get("health")

    @property
    def is_on(self) -> bool:
        """Whether at least one sensor needs attention."""
        return bool(self._monitor and self._monitor.problems)

    @property
    def extra_state_attributes(self) -> dict:
        """List the sensors with their status and the reason."""
        monitor = self._monitor
        problems = monitor.problems if monitor else []
        watch = [
            r
            for r in (monitor.results.values() if monitor else [])
            if r["status"] == "watch"
        ]
        return {
            "count": len(problems),
            "problems": [
                {
                    "entity_id": r["entity_id"],
                    "name": r["name"],
                    "status": r["status"],
                    "reason": r["reason"],
                    "battery": r["battery"],
                    "source": r["source"],
                }
                for r in problems
            ],
            "watch": [r["entity_id"] for r in watch],
        }

    async def async_added_to_hass(self) -> None:
        """Follow the monitor."""
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_HEALTH_UPDATED, self._async_update
            )
        )

    @callback
    def _async_update(self) -> None:
        self.async_write_ha_state()
