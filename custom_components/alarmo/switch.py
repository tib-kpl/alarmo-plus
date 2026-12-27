"""Switch platform exposing the Alarmo presence simulations."""

import logging
from datetime import timedelta

from homeassistant.core import callback
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.components.switch import SwitchEntity
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.restore_state import RestoreEntity

from . import const
from .presence import (
    ACTIVE_STATES,
    OVERRIDABLE,
    ATTR_PREFERRED_ENTITY_ID,
    SIGNAL_REMOVE,
    SIGNAL_REGISTER,
    MAX_VISIBLE_NEXT_EVENTS,
    slug_entity_id,
)

_LOGGER = logging.getLogger(__name__)

SCAN_INTERVAL = timedelta(seconds=5)


async def async_setup_entry(hass, config_entry, async_add_entities):
    """Create one switch per configured presence simulation."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    manager = hass.data[const.DOMAIN]["presence"]

    @callback
    def async_add_simulation(sim):
        async_add_entities([PresenceSimulationSwitch(hass, coordinator.id, sim)], True)

    @callback
    def async_remove_simulation(sim):
        if sim.entity is not None:
            hass.async_create_task(sim.entity.async_remove(force_remove=True))

    for sim in list(manager.simulations.values()):
        async_add_simulation(sim)

    config_entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_REGISTER, async_add_simulation)
    )
    config_entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_REMOVE, async_remove_simulation)
    )


class PresenceSimulationSwitch(SwitchEntity, RestoreEntity):
    """Turns a presence simulation on and off."""

    _attr_should_poll = True
    _attr_has_entity_name = False
    _attr_icon = "mdi:home-clock"

    def __init__(self, hass, device_id, sim):
        self.hass = hass
        self._sim = sim
        self._attr_name = sim.config["name"]
        self._attr_unique_id = f"{const.DOMAIN}_presence_{sim.simulation_id}"
        self.entity_id = sim.config.get(ATTR_PREFERRED_ENTITY_ID) or slug_entity_id(
            sim.config["name"]
        )
        self._attr_device_info = DeviceInfo(identifiers={(const.DOMAIN, device_id)})
        sim.entity = self

    @callback
    def async_update_name(self, name):
        self._attr_name = name
        self.async_write_ha_state()

    @property
    def is_on(self):
        return self._sim.running

    async def async_turn_on(self, **kwargs):
        await self._sim.manager.async_start(self._sim)

    async def async_turn_off(self, **kwargs):
        await self._sim.manager.async_stop(self._sim)

    @property
    def extra_state_attributes(self):
        sim = self._sim
        attrs = dict(sim.attrs)
        attrs[const.ATTR_NAME] = sim.config["name"]
        attrs["simulation_id"] = sim.simulation_id
        attrs["scheduled_event_count"] = len(sim.next_events)
        if sim.next_events:
            when, entity_id, state = sim.next_events[0]
            attrs["next_event_datetime"] = sim.format_dt(when)
            attrs["next_entity_id"] = entity_id
            attrs["next_entity_state"] = state
        attrs["next_events"] = [
            {"datetime": sim.format_dt(when), "entity_id": entity_id, "state": state}
            for when, entity_id, state in sim.next_events[:MAX_VISIBLE_NEXT_EVENTS]
        ]
        current = []
        for entity_id in sim.simulated_entities:
            state = self.hass.states.get(entity_id)
            if state is not None:
                current.append({"entity_id": entity_id, "state": state.state})
        attrs["current_entities"] = current
        active = [e for e in current if e["state"] in ACTIVE_STATES]
        attrs["active_entities"] = active
        attrs["active_entity_count"] = len(active)
        attrs["auto_started"] = sim.auto_started
        if sim.running and sim.overrides:
            # persisted so that a run started with service overrides survives a restart
            attrs["overrides"] = {
                k: v for k, v in sim.overrides.items() if k in OVERRIDABLE
            }
        return attrs

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        sim = self._sim
        await sim.manager.async_load_snapshot_status(sim)
        last = await self.async_get_last_state()
        if last is not None and last.state == "on":
            sim.auto_started = bool(last.attributes.get("auto_started"))
            overrides = last.attributes.get("overrides")
            if isinstance(overrides, dict):
                sim.overrides = {k: v for k, v in overrides.items() if k in OVERRIDABLE}
            # mark as running; the run is relaunched once HA has started
            sim.running = True
            if self.hass.is_running:
                self.hass.async_create_task(sim.manager.async_relaunch_if_running(sim))

    async def async_will_remove_from_hass(self):
        sim = self._sim
        sim.running = False
        sim.new_run()
        if sim.entity is self:
            sim.entity = None
