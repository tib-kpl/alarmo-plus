"""Health of the devices behind the Alarmo sensors (battery, communication).

The thresholds follow the Pulse integration (https://github.com/SH1FT-W/pulse):
a battery at 20 % or less is "watch", at 10 % or less "check", a sensor that is
unavailable for 20 minutes is "check" and for 2 hours "failed". When Pulse is
installed its own verdict for the device (which also learns the reporting
rhythm of each device) is used as well, and the worst of both wins.
"""

import logging
from datetime import timedelta

from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)

from . import const

_LOGGER = logging.getLogger(__name__)

PULSE_DOMAIN = "pulse"
SIGNAL_HEALTH_UPDATED = f"{const.DOMAIN}_health_updated"
EVENT_HEALTH_CHANGED = f"{const.DOMAIN}_sensor_health_changed"
CHECK_INTERVAL = timedelta(minutes=5)

STATUS_OK = "ok"
STATUS_WATCH = "watch"
STATUS_CHECK = "check"
STATUS_FAILED = "failed"
STATUS_RANK = {
    STATUS_OK: 0,
    "learning": 0,
    STATUS_WATCH: 1,
    STATUS_CHECK: 2,
    STATUS_FAILED: 3,
}
PROBLEM_STATUSES = (STATUS_CHECK, STATUS_FAILED)

BATTERY_WATCH = 20
BATTERY_CHECK = 10
UNAVAILABLE_CHECK = timedelta(minutes=20)
UNAVAILABLE_FAILED = timedelta(hours=2)


def _worse(a: dict | None, b: dict | None) -> dict | None:
    """Return the result with the worst status."""
    if a is None:
        return b
    if b is None:
        return a
    return b if STATUS_RANK[b["status"]] > STATUS_RANK[a["status"]] else a


class SensorHealthMonitor:
    """Evaluates and publishes the health of the Alarmo sensors."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the monitor."""
        self.hass = hass
        self.results: dict[str, dict] = {}
        self._first_run = True
        self._unsubs: list = []

    @callback
    def async_start(self) -> None:
        """Start the periodic evaluation."""
        self._unsubs.append(
            async_track_time_interval(self.hass, self._async_tick, CHECK_INTERVAL)
        )
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, "alarmo_plus_sensors_updated", self._async_refresh
            )
        )
        self._async_refresh()

    @callback
    def async_stop(self) -> None:
        """Stop the evaluation."""
        while self._unsubs:
            self._unsubs.pop()()

    @callback
    def _async_tick(self, _now=None) -> None:
        self._async_refresh()

    @callback
    def _async_refresh(self) -> None:
        coordinator = self.hass.data.get(const.DOMAIN, {}).get("coordinator")
        if coordinator is None:
            return
        sensors = coordinator.store.async_get_sensors()
        results = {
            entity_id: self._evaluate(entity_id)
            for entity_id, config in sensors.items()
            if config["enabled"]
        }
        previous = self.results
        self.results = results
        for entity_id, result in results.items():
            before = previous.get(entity_id, {}).get("status")
            if not self._first_run and before and before != result["status"]:
                self.hass.bus.async_fire(
                    EVENT_HEALTH_CHANGED,
                    {
                        "entity_id": entity_id,
                        "name": result["name"],
                        "status": result["status"],
                        "previous": before,
                        "reason": result["reason"],
                    },
                )
        self._first_run = False
        async_dispatcher_send(self.hass, SIGNAL_HEALTH_UPDATED)
        if {k: v["status"] for k, v in previous.items()} != {
            k: v["status"] for k, v in results.items()
        }:
            async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

    @property
    def problems(self) -> list[dict]:
        """Sensors that need attention (check or failed)."""
        return sorted(
            (r for r in self.results.values() if r["status"] in PROBLEM_STATUSES),
            key=lambda r: -STATUS_RANK[r["status"]],
        )

    # ------------------------------------------------------------ evaluation

    def _evaluate(self, entity_id: str) -> dict:
        state = self.hass.states.get(entity_id)
        name = (state.attributes.get("friendly_name") if state else None) or entity_id
        registry = er.async_get(self.hass)
        entry = registry.async_get(entity_id)
        device_id = entry.device_id if entry else None
        device_entities = (
            er.async_entries_for_device(registry, device_id) if device_id else []
        )

        result = self._connectivity(entity_id, state)
        battery = self._battery(device_entities)
        result = _worse(result, battery["result"] if battery else None)
        pulse = self._pulse(device_entities, device_id)
        result = _worse(result, pulse)

        if result is None:
            result = {"status": STATUS_OK, "reason": "", "source": "alarmo"}
        return {
            "entity_id": entity_id,
            "name": name,
            "device_id": device_id,
            "battery": battery["level"] if battery else None,
            **result,
        }

    def _connectivity(self, entity_id: str, state) -> dict | None:
        if state is None:
            return {
                "status": STATUS_FAILED,
                "reason": "entity_missing",
                "source": "alarmo",
            }
        if state.state != "unavailable":
            return None
        age = dt_util.utcnow() - state.last_changed
        if age >= UNAVAILABLE_FAILED:
            status = STATUS_FAILED
        elif age >= UNAVAILABLE_CHECK:
            status = STATUS_CHECK
        else:
            return None
        return {"status": status, "reason": "unavailable", "source": "alarmo"}

    def _battery(self, device_entities) -> dict | None:
        """Battery level of the device, from its battery sensor."""
        for entry in device_entities:
            if entry.disabled_by or entry.platform == PULSE_DOMAIN:
                continue
            state = self.hass.states.get(entry.entity_id)
            if state is None:
                continue
            device_class = state.attributes.get("device_class")
            if device_class != "battery":
                continue
            if entry.domain == "binary_sensor":
                if state.state == "on":
                    return {
                        "level": None,
                        "result": {
                            "status": STATUS_CHECK,
                            "reason": "battery_low",
                            "source": "alarmo",
                        },
                    }
                continue
            try:
                level = float(state.state)
            except (TypeError, ValueError):
                continue
            if level <= BATTERY_CHECK:
                status = STATUS_CHECK
            elif level <= BATTERY_WATCH:
                status = STATUS_WATCH
            else:
                status = STATUS_OK
            return {
                "level": level,
                "result": {
                    "status": status,
                    "reason": "battery_low" if status != STATUS_OK else "",
                    "source": "alarmo",
                },
            }
        return None

    def _pulse(self, device_entities, device_id) -> dict | None:
        """Verdict of the Pulse integration for the device, if installed."""
        for entry in device_entities:
            if entry.platform != PULSE_DOMAIN or not entry.entity_id.endswith(
                "_pulse_status"
            ):
                continue
            state = self.hass.states.get(entry.entity_id)
            if state is None or state.state not in STATUS_RANK:
                continue
            reason = state.attributes.get("reason_key") or ""
            problems = self.hass.states.get("sensor.pulse_problems")
            for item in (
                problems.attributes.get("devices") if problems else None
            ) or []:
                if item.get("device_id") == device_id and item.get("reason"):
                    reason = item["reason"]
                    break
            return {"status": state.state, "reason": reason, "source": "pulse"}
        return None
