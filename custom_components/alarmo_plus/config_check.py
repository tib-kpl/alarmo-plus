"""Check the configuration for things that cannot work.

A sensor, a lamp, a siren or an action target that was deleted from Home
Assistant, an action without a target, an area without sensors... Each finding
has a kind (translated by the panel), a level ("error": it does not work, or
"warning": it probably is not what was meant) and the values to show.
"""

from __future__ import annotations

from typing import Any
from datetime import timedelta

from homeassistant.core import CoreState, HomeAssistant, callback
from homeassistant.util import slugify
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from . import const

LEVEL_ERROR = "error"
LEVEL_WARNING = "warning"

# the services of these domains need no entity (they address a service or a device)
NO_ENTITY_DOMAINS = ("notify", "script", "persistent_notification", "alarmo_plus")


def _finding(level: str, kind: str, **values: Any) -> dict[str, Any]:
    return {"level": level, "kind": kind, **values}


def _exists(hass: HomeAssistant, registry: er.EntityRegistry, entity_id: str) -> bool:
    return hass.states.get(entity_id) is not None or bool(registry.async_get(entity_id))


class _Check:
    """The findings of one run."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.registry = er.async_get(hass)
        self.found: list[dict[str, Any]] = []

    def missing(self, entity_id: str | None) -> bool:
        """Whether an entity is set but exists neither in states nor in registry."""
        return bool(entity_id) and not _exists(self.hass, self.registry, entity_id)

    def add(self, level: str, kind: str, **values: Any) -> None:
        self.found.append(_finding(level, kind, **values))

    def sensors(self, sensors: dict, areas: dict, groups: dict) -> None:
        for entity_id, sensor in sensors.items():
            if self.missing(entity_id):
                self.add(LEVEL_ERROR, "sensor_missing", entity_id=entity_id)
            elif sensor.get("enabled", True) and not (
                sensor.get("modes") or sensor.get("always_on")
            ):
                self.add(LEVEL_WARNING, "sensor_no_modes", entity_id=entity_id)
            if sensor.get("area") and sensor["area"] not in areas:
                self.add(LEVEL_ERROR, "sensor_area_missing", entity_id=entity_id)
        for area_id, area in areas.items():
            if not any(s.get("area") == area_id for s in sensors.values()):
                self.add(LEVEL_WARNING, "area_no_sensors", name=area["name"])
        for group in groups.values():
            for entity_id in group.get("entities", []):
                if entity_id not in sensors:
                    self.add(
                        LEVEL_WARNING,
                        "group_sensor_unknown",
                        name=group["name"],
                        entity_id=entity_id,
                    )

    def automations(self, automations: dict, sensors: dict) -> None:
        for automation in automations.values():
            if not automation.get("enabled", True):
                continue
            name = automation.get("name") or automation.get("automation_id")
            actions = automation.get("actions") or []
            if not actions:
                self.add(LEVEL_WARNING, "automation_no_action", name=name)
            for trigger in automation.get("triggers") or []:
                self._trigger(name, trigger, sensors)
            for action in actions:
                self._action(name, action)

    def _trigger(self, name: str, trigger: dict, sensors: dict) -> None:
        for entity_id in trigger.get("sensors") or []:
            if entity_id not in sensors:
                self.add(
                    LEVEL_WARNING,
                    "automation_sensor_unknown",
                    name=name,
                    entity_id=entity_id,
                )
        if self.missing(trigger.get("entity_id")):
            self.add(
                LEVEL_ERROR,
                "automation_entity_missing",
                name=name,
                entity_id=trigger["entity_id"],
            )

    def _action(self, name: str, action: dict) -> None:
        service = action.get("service") or ""
        domain, _, command = service.partition(".")
        if not command or not self.hass.services.has_service(domain, command):
            self.add(LEVEL_ERROR, "action_service_missing", name=name, service=service)
            return
        entity_id = action.get("entity_id")
        if self.missing(entity_id):
            self.add(
                LEVEL_ERROR, "action_entity_missing", name=name, entity_id=entity_id
            )
        elif (
            not entity_id
            and domain not in NO_ENTITY_DOMAINS
            and not any(
                key in (action.get("data") or {})
                for key in ("entity_id", "device_id", "area_id")
            )
        ):
            self.add(LEVEL_WARNING, "action_no_target", name=name, service=service)

    def lamps_and_sirens(self, data: dict) -> None:
        indicators = data.get("indicators")
        if indicators is not None:
            config = indicators.config
            lamps = set(config["lights"])
            for state in config["states"].values():
                lamps.update(state.get("lights") or [])
            if config["enabled"] and not lamps:
                self.add(LEVEL_WARNING, "indicators_no_lamps")
            for entity_id in sorted(lamps):
                if self.missing(entity_id):
                    self.add(LEVEL_ERROR, "lamp_missing", entity_id=entity_id)
        sirens = data.get("sirens")
        if sirens is not None:
            config = sirens.config
            if config["enabled"] and not config["sirens"]:
                self.add(LEVEL_WARNING, "sirens_none")
            registry = dr.async_get(self.hass)
            for siren in config["sirens"]:
                if siren.get("entity_id"):
                    if self.missing(siren["entity_id"]):
                        self.add(
                            LEVEL_ERROR, "siren_missing", entity_id=siren["entity_id"]
                        )
                elif siren.get("device_id") and not registry.async_get(
                    siren["device_id"]
                ):
                    name = siren.get("name") or siren["device_id"]
                    self.add(LEVEL_ERROR, "siren_missing", entity_id=name)


def async_check_config(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Return what is wrong with the configuration, errors first."""
    data = hass.data.get(const.DOMAIN, {})
    coordinator = data.get("coordinator")
    if coordinator is None:
        return []
    store = coordinator.store
    check = _Check(hass)
    sensors = store.async_get_sensors()
    check.sensors(sensors, store.async_get_areas(), store.async_get_sensor_groups())
    check.automations(store.async_get_automations(), sensors)
    check.lamps_and_sirens(data)
    return sorted(check.found, key=lambda f: f["level"] != LEVEL_ERROR)


ISSUE_PREFIX = "config_"
REPAIR_INTERVAL = timedelta(minutes=10)


def issue_id(finding: dict[str, Any]) -> str:
    """A stable identifier for a finding, so that a repair appears only once."""
    parts = [finding["kind"]] + [
        str(finding[key]) for key in ("name", "entity_id", "service") if key in finding
    ]
    return ISSUE_PREFIX + slugify("_".join(parts))


class ConfigRepairs:
    """Show the findings of the check in Settings > Repairs, until they are solved."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the repairs."""
        self.hass = hass
        self._issues: set[str] = set()
        self._unsubs: list = []

    @callback
    def async_start(self) -> None:
        """Check now and then, and after each change of the configuration."""
        self._unsubs += [
            async_track_time_interval(self.hass, self._async_tick, REPAIR_INTERVAL),
            async_dispatcher_connect(
                self.hass, "alarmo_plus_config_updated", self._async_changed
            ),
        ]
        self.async_sync()

    @callback
    def async_stop(self) -> None:
        """Stop and remove the repairs."""
        while self._unsubs:
            self._unsubs.pop()()
        for issue in self._issues:
            ir.async_delete_issue(self.hass, const.DOMAIN, issue)
        self._issues.clear()

    @callback
    def _async_tick(self, _now: Any) -> None:
        self.async_sync()

    @callback
    def _async_changed(self, *_args: Any) -> None:
        self.async_sync()

    @callback
    def async_sync(self) -> None:
        """Create the repairs that are needed and remove the solved ones."""
        # the entities of other integrations are not all there while Home
        # Assistant starts: do not report them as missing before it has started
        if self.hass.state is not CoreState.running:
            return
        wanted = {issue_id(f): f for f in async_check_config(self.hass)}
        for issue, finding in wanted.items():
            ir.async_create_issue(
                self.hass,
                const.DOMAIN,
                issue,
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity.ERROR
                if finding["level"] == LEVEL_ERROR
                else ir.IssueSeverity.WARNING,
                translation_key=f"config_{finding['kind']}",
                translation_placeholders={
                    key: str(finding.get(key) or "-")
                    for key in ("name", "entity_id", "service")
                },
            )
        for issue in self._issues - wanted.keys():
            ir.async_delete_issue(self.hass, const.DOMAIN, issue)
        self._issues = set(wanted)
