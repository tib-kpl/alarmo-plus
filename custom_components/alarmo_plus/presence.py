"""Presence simulation for Alarmo.

Replays the recorded state history of selected entities (lights, covers, ...)
`delta` days later, in order to make the house look inhabited while away.
Based on the presence_simulation integration by slashback100.
"""

from __future__ import annotations

import json
import uuid
import random
import asyncio
import logging
from typing import Any
from datetime import UTC, datetime, timedelta
from dataclasses import dataclass

from homeassistant.core import Context, CoreState, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.util import slugify
from homeassistant.const import EVENT_STATE_CHANGED, EVENT_HOMEASSISTANT_STARTED
from homeassistant.helpers import label_registry as lr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_send

from . import const
from .variety import (
    MIN_DAYS,
    DayPicker,
    group_by_day,
    complete_days,
    target_on_day,
    local_midnight,
    state_before_day,
)
from .shutters import DEFAULT_SHUTTERS, ShutterRoutine, shutter_config
from .presence_log import KIND_STOP, KIND_START, KIND_ACTION, KIND_KEPT_ON, PresenceLog

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.presence"
STORAGE_VERSION = 1
SNAPSHOT_VERSION = 1
SNAPSHOT_KEY = f"{const.DOMAIN}.presence_snapshot_"
SAVE_DELAY = 5
# journal of the brightness and colour of the lamps (Home Assistant does not
# record them): bounded in days by the simulations, and in changes per lamp
LOOKS_KEY = f"{const.DOMAIN}.presence_looks"
LOOKS_SAVE_DELAY = 60
DEFAULT_LOOK_DAYS = 14
MAX_LOOK_DAYS = 60
LOOKS_PER_DAY = 100
# a change of the journal this close to a recorded state belongs to it
LOOK_MATCH = timedelta(seconds=5)
LOOKS_REFRESH = timedelta(hours=1)

EVENT_PRESENCE_CHANGE = f"{const.DOMAIN}_presence_change"
SIGNAL_REGISTER = f"{const.DOMAIN}_presence_register"
SIGNAL_REMOVE = f"{const.DOMAIN}_presence_remove"
SIGNAL_UPDATE = f"{const.DOMAIN}_presence_update"

# minimal delay (seconds) between two replayed events of the same entity
MIN_DELAY = 2
MAX_VISIBLE_NEXT_EVENTS = 10
ACTIVE_STATES = {"on", "open", "opening", "playing"}
EXPLICITLY_HANDLED_DOMAINS = {
    "light",
    "cover",
    "media_player",
    "input_select",
    "select",
}
# Attributes used to rebuild a state: rows that only differ by others are noise.
SIGNIFICANT_ATTRIBUTES = (
    "brightness",
    "color_mode",
    "color_temp",
    "color_temp_kelvin",
    "rgb_color",
    "hs_color",
    "xy_color",
    "current_position",
    "current_tilt_position",
)
COVER_MOVE_TIMEOUT = 180

ATTR_SIMULATION_ID = "simulation_id"
ATTR_ENTITIES = "entities"
ATTR_LABELS = "labels"
ATTR_DELTA = "delta"
ATTR_RANDOM = "random"
ATTR_INTERVAL = "interval"
ATTR_RESTORE = "restore_states"
ATTR_UNAVAILABLE_AS_OFF = "unavailable_as_off"
ATTR_BRIGHTNESS = "brightness"
ATTR_HISTORY_END = "history_end"
ATTR_USE_SNAPSHOT = "use_snapshot"
ATTR_MODES = "modes"
ATTR_KEEP_ON = "keep_on_entities"
ATTR_ILLUMINANCE_ENTITY = "illuminance_entity"
ATTR_ILLUMINANCE_THRESHOLD = "illuminance_threshold"
ATTR_VARIETY = "variety"
ATTR_SAME_DAY_TYPE = "same_day_type"
ATTR_PREFERRED_ENTITY_ID = "preferred_entity_id"
ATTR_LOOK_DAYS = "look_days"
LEGACY_DOMAIN = "presence_simulation"

DEFAULT_CONFIG: dict[str, Any] = {
    "name": "Presence simulation",
    ATTR_ENTITIES: [],
    ATTR_LABELS: [],
    ATTR_DELTA: 7,
    ATTR_RANDOM: 0,
    # only how soon a waiting task notices a stop: actions keep their exact time
    ATTR_INTERVAL: 60,
    ATTR_RESTORE: False,
    ATTR_UNAVAILABLE_AS_OFF: False,
    ATTR_BRIGHTNESS: 0,
    # alarm modes (armed_away, ...) in which the simulation runs automatically
    ATTR_MODES: [],
    # lamps that are left on when already on while it is dark
    ATTR_KEEP_ON: [],
    ATTR_ILLUMINANCE_ENTITY: "",
    ATTR_ILLUMINANCE_THRESHOLD: 50,
    # draw the replayed day at random instead of "the same weekday last week"
    ATTR_VARIETY: True,
    ATTR_SAME_DAY_TYPE: True,
    # days the brightness and colour of the lamps are kept for the replay
    ATTR_LOOK_DAYS: DEFAULT_LOOK_DAYS,
    "shutters": DEFAULT_SHUTTERS,
}
# alarm states that tell whether the alarm is armed (or not); anything else
# (arming, pending, triggered) is transient and does not change the simulation
ALARM_STABLE_STATES = {"disarmed", *const.ARM_MODES}
# settings that may be overridden for one run by the start service
OVERRIDABLE = (
    ATTR_ENTITIES,
    ATTR_LABELS,
    ATTR_DELTA,
    ATTR_RANDOM,
    ATTR_RESTORE,
    ATTR_UNAVAILABLE_AS_OFF,
    ATTR_BRIGHTNESS,
    ATTR_HISTORY_END,
    ATTR_USE_SNAPSHOT,
)


def _parse_history_end(value: Any) -> datetime | None:
    """Parse a history cutoff as an aware UTC datetime."""
    if not value:
        return None
    end = (
        value
        if isinstance(value, datetime)
        else datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    )
    if end.tzinfo is None:
        end = end.replace(tzinfo=dt_util.get_default_time_zone())
    return end.astimezone(UTC)


@dataclass(slots=True)
class HistoryState:
    """Minimal State-compatible object used while replaying."""

    state: str
    attributes: dict[str, Any]
    last_updated: datetime


def light_look(attributes) -> dict[str, Any]:
    """The brightness and colour of a lamp that is on, as turn_on parameters."""
    look: dict[str, Any] = {}
    if attributes.get("brightness") is not None:
        look["brightness"] = attributes["brightness"]
    mode = attributes.get("color_mode")
    if mode:
        key = "color_temp_kelvin" if mode == "color_temp" else f"{mode}_color"
        value = attributes.get(key)
        if value is not None:
            look[key] = list(value) if isinstance(value, (list, tuple)) else value
    return look


def look_attributes(look: dict | None) -> dict[str, Any]:
    """A look as state attributes: with the colour mode of its colour."""
    attributes = dict(look or {})
    for key in list(attributes):
        if key == "color_temp_kelvin":
            attributes["color_mode"] = "color_temp"
        elif key.endswith("_color"):
            attributes["color_mode"] = key.removesuffix("_color")
    return attributes


class LookJournal:
    """Brightness and colour of the simulated lamps over the last days.

    Home Assistant does not record them, so the history only says on or off:
    the journal gives the replayed lamps their colour back. Only a change is
    written, older ones are dropped after the days asked by the simulations, and
    a lamp never keeps more than LOOKS_PER_DAY changes per day kept.
    """

    def __init__(self, hass: HomeAssistant, is_busy) -> None:
        self._store = Store(hass, STORAGE_VERSION, LOOKS_KEY)
        # entity_id -> [[iso time, look], ...] oldest first
        self.looks: dict[str, list[list]] = {}
        # entity_id -> days to keep (lamps of no simulation are not followed)
        self.days: dict[str, int] = {}
        # lamps showing something else than their own colour (indicator lights)
        self._is_busy = is_busy

    async def async_load(self) -> None:
        data = await self._store.async_load()
        if isinstance(data, dict):
            self.looks = data.get("looks", {})

    async def async_delete(self) -> None:
        await self._store.async_remove()

    def _save(self) -> None:
        self._store.async_delay_save(lambda: {"looks": self.looks}, LOOKS_SAVE_DELAY)

    @callback
    def async_set_lamps(self, days: dict[str, int], now: datetime) -> None:
        """Follow these lamps, keeping their changes this many days."""
        self.days = days
        self.async_prune(now)

    @callback
    def async_prune(self, now: datetime) -> None:
        changed = False
        for entity_id in list(self.looks):
            days = self.days.get(entity_id)
            if not days:
                del self.looks[entity_id]
                changed = True
                continue
            rows = self.looks[entity_id]
            cutoff = now - timedelta(days=days)
            # the last change before the limit stays: it still applies after it
            old = sum(1 for row in rows if datetime.fromisoformat(row[0]) < cutoff)
            drop = max(old - 1, len(rows) - days * LOOKS_PER_DAY, 0)
            if drop:
                del rows[:drop]
                changed = True
        if changed:
            self._save()

    @callback
    def async_record(self, entity_id: str, state) -> None:
        """Write the look of a lamp that is on, when it changed."""
        days = self.days.get(entity_id)
        if not days or state is None or state.state != "on":
            return
        if self._is_busy(entity_id):
            return
        look = light_look(state.attributes)
        if not look:
            return
        rows = self.looks.setdefault(entity_id, [])
        if rows and rows[-1][1] == look:
            return
        rows.append([state.last_updated.isoformat(), look])
        if len(rows) > days * LOOKS_PER_DAY:
            del rows[: len(rows) - days * LOOKS_PER_DAY]
        self._save()

    def stats(self, entity_ids) -> dict[str, int]:
        """Number of changes kept for these lamps and their size on disk."""
        rows = {e: self.looks[e] for e in entity_ids if e in self.looks}
        return {
            "entries": sum(len(r) for r in rows.values()),
            "bytes": len(json.dumps(rows)) if rows else 0,
        }

    def enrich(self, history: dict, end: datetime | None = None) -> dict:
        """Give the lamps of a history their brightness and colour back.

        A recorded "on" takes the look the lamp had then, and the changes of
        look while it stayed on are added as states of their own.
        """
        result = {}
        for entity_id, states in history.items():
            rows = self.looks.get(entity_id)
            if not rows or not entity_id.startswith("light.") or not states:
                result[entity_id] = states
                continue
            changes = [(datetime.fromisoformat(t), look) for t, look in rows]
            result[entity_id] = _merge_looks(states, changes, end)
        return result


def _merge_looks(states: list, changes: list, end: datetime | None) -> list:
    def with_look(state, look, when=None):
        return HistoryState(
            "on",
            {**state.attributes, **look_attributes(look)},
            when or state.last_updated,
        )

    merged = []
    for state in states:
        look = None
        if state.state == "on" and not light_look(state.attributes):
            limit = state.last_updated + LOOK_MATCH
            look = next((lk for t, lk in reversed(changes) if t <= limit), None)
        merged.append(with_look(state, look) if look else state)
    first = states[0].last_updated
    added = []
    for when, look in changes:
        if when <= first or (end is not None and when > end):
            continue
        current = next((s for s in reversed(merged) if s.last_updated <= when), None)
        if (
            current is not None
            and current.state == "on"
            and when - current.last_updated > LOOK_MATCH
        ):
            added.append(with_look(current, look, when))
    if not added:
        return merged
    return sorted(merged + added, key=lambda s: s.last_updated)


def _filter_undefined(history: dict, drop_unavailable: bool) -> dict:
    """Remove unknown/undefined (and optionally unavailable) states."""
    drop = {"undefined", "unknown"}
    if drop_unavailable:
        drop.add("unavailable")
    result = {}
    for entity_id, states in history.items():
        kept = [s for s in states if s.state not in drop]
        if kept:
            result[entity_id] = kept
    return result


def _remove_redundant(history: dict) -> dict:
    """Drop consecutive states with same state and same significant attributes."""
    result = {}
    for entity_id, states in history.items():
        kept: list = []
        for state in states:
            if kept:
                prev = kept[-1]
                if state.state == prev.state and all(
                    state.attributes.get(a) == prev.attributes.get(a)
                    for a in SIGNIFICANT_ATTRIBUTES
                ):
                    continue
            kept.append(state)
        if kept:
            result[entity_id] = kept
    return result


def _fetch_history(hass, start, entity_ids, end):
    """Fetch recorder history (blocking, run it in the recorder executor)."""
    from homeassistant.components.recorder.history import get_significant_states

    return get_significant_states(
        hass=hass,
        start_time=start,
        end_time=end,
        entity_ids=entity_ids,
        include_start_time_state=True,
        significant_changes_only=False,
    )


class PresenceStore:
    """Persistent storage for presence simulation configuration."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.simulations: dict[str, dict] = {}

    async def async_load(self) -> None:
        data = await self._store.async_load()
        if isinstance(data, dict):
            self.simulations = data.get("simulations", {})

    @callback
    def async_schedule_save(self) -> None:
        self._store.async_delay_save(
            lambda: {"simulations": self.simulations}, SAVE_DELAY
        )

    async def async_delete(self) -> None:
        await self._store.async_remove()


class Snapshot:
    """A small persisted copy of the history of one simulation."""

    def __init__(self, hass: HomeAssistant, simulation_id: str) -> None:
        self._store = Store(hass, SNAPSHOT_VERSION, SNAPSHOT_KEY + simulation_id)

    async def async_load(self) -> dict | None:
        data = await self._store.async_load()
        if not isinstance(data, dict) or data.get("version") != SNAPSHOT_VERSION:
            return None
        return data

    async def async_save(self, history, start, end, entities) -> dict:
        events = {}
        for entity_id, states in history.items():
            rows = [
                {
                    "state": s.state,
                    "attributes": dict(s.attributes),
                    "last_updated": s.last_updated.isoformat(),
                }
                for s in states
                if getattr(s, "last_updated", None) is not None
            ]
            if rows:
                events[entity_id] = rows
        data = {
            "version": SNAPSHOT_VERSION,
            "captured_at": datetime.now(UTC).isoformat(),
            "history_start": start.isoformat(),
            "history_end": end.isoformat(),
            "entities": entities,
            "events": events,
            "event_count": sum(len(rows) for rows in events.values()),
        }
        await self._store.async_save(data)
        return data

    async def async_remove(self) -> None:
        await self._store.async_remove()

    @staticmethod
    def deserialize(data: dict) -> dict[str, list[HistoryState]]:
        history = {}
        for entity_id, rows in data.get("events", {}).items():
            restored = []
            for row in rows:
                try:
                    restored.append(
                        HistoryState(
                            str(row["state"]),
                            dict(row.get("attributes", {})),
                            datetime.fromisoformat(row["last_updated"]),
                        )
                    )
                except (KeyError, TypeError, ValueError):
                    continue
            if restored:
                history[entity_id] = restored
        return history


class EntityController:
    """Switches an entity to a historical state."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def _call(
        self, domain, service, data, entity_id, blocking=False, target=True
    ):
        kwargs = {"target": {"entity_id": entity_id}} if target else {}
        await self._hass.services.async_call(
            domain, service, data, blocking=blocking, context=Context(), **kwargs
        )

    async def update_entity(self, entity_id, state, unavailable_as_off, brightness):
        """Apply `state` on the entity, return event data (or None)."""
        domain = entity_id.split(".")[0]
        if domain == "light":
            return await self._light(entity_id, state, unavailable_as_off, brightness)
        if domain == "cover":
            return await self._cover(entity_id, state, unavailable_as_off)
        if domain == "media_player":
            return await self._media_player(entity_id, state, unavailable_as_off)
        if domain in ("input_select", "select"):
            return await self._select(entity_id, state, domain)
        return await self._generic(entity_id, state, unavailable_as_off)

    @staticmethod
    def _is_switchable(state, unavailable_as_off):
        return state.state in ("on", "off") or (
            state.state == "unavailable" and unavailable_as_off
        )

    async def _light(self, entity_id, state, unavailable_as_off, brightness):
        data: dict = {}
        attrs = state.attributes
        if state.state == "on" and brightness > 0:
            # the chosen brightness replaces the recorded one (HA refuses both)
            data["brightness_pct"] = brightness
        elif attrs.get("brightness") is not None:
            data["brightness"] = attrs["brightness"]
        color_mode = attrs.get("color_mode")
        if color_mode is not None:
            key = (
                "color_temp_kelvin"
                if color_mode == "color_temp"
                else f"{color_mode}_color"
            )
            if attrs.get(key) is not None:
                data[key] = attrs[key]
        if not self._is_switchable(state, unavailable_as_off):
            return None
        service = "turn_on" if state.state == "on" else "turn_off"
        await self._call("light", service, data, entity_id)
        return {
            "entity_id": entity_id,
            "service": f"light.{service}",
            "service_data": data,
        }

    async def _wait_for_cover_stop(self, entity_id):
        """Tilting while a cover travels stops it on many integrations."""
        await asyncio.sleep(2)
        waited = 2
        while waited < COVER_MOVE_TIMEOUT:
            current = self._hass.states.get(entity_id)
            if current is None or current.state not in ("opening", "closing"):
                return
            await asyncio.sleep(1)
            waited += 1

    async def _cover(self, entity_id, state, unavailable_as_off):
        attrs = state.attributes
        blocking = "current_tilt_position" in attrs
        if state.state == "closed" or (
            state.state == "unavailable" and unavailable_as_off
        ):
            await self._call("cover", "close_cover", {}, entity_id, blocking)
            return {
                "entity_id": entity_id,
                "service": "cover.close_cover",
                "service_data": {},
            }

        if state.state == "open":
            if "current_position" in attrs:
                data = {"position": attrs["current_position"]}
                await self._call(
                    "cover", "set_cover_position", data, entity_id, blocking
                )
                event = {
                    "entity_id": entity_id,
                    "service": "cover.set_cover_position",
                    "service_data": dict(data),
                }
                needs_tilt = (
                    "current_tilt_position" in attrs and attrs["current_position"] < 100
                )
            else:
                await self._call("cover", "open_cover", {}, entity_id, blocking)
                event = {
                    "entity_id": entity_id,
                    "service": "cover.open_cover",
                    "service_data": {},
                }
                needs_tilt = "current_tilt_position" in attrs
            if needs_tilt:
                await self._wait_for_cover_stop(entity_id)
                await self._call(
                    "cover",
                    "set_cover_tilt_position",
                    {"tilt_position": attrs["current_tilt_position"]},
                    entity_id,
                )
            return event

        if state.state in ("closed", "open") and "current_tilt_position" in attrs:
            data = {"tilt_position": attrs["current_tilt_position"]}
            await self._call("cover", "set_cover_tilt_position", data, entity_id)
            return {
                "entity_id": entity_id,
                "service": "cover.set_cover_tilt_position",
                "service_data": data,
            }
        return None

    async def _media_player(self, entity_id, state, unavailable_as_off):
        if state.state == "playing":
            await self._call("media_player", "media_play", {}, entity_id)
            return {
                "entity_id": entity_id,
                "service": "media_player.media_play",
                "service_data": {},
            }
        if state.state != "unavailable" or unavailable_as_off:
            await self._call("media_player", "media_stop", {}, entity_id)
            return {
                "entity_id": entity_id,
                "service": "media_player.media_stop",
                "service_data": {},
            }
        return None

    async def _select(self, entity_id, state, domain):
        if state.state in ("unavailable", "unknown", "undefined"):
            return None
        data = {"entity_id": entity_id, "option": state.state}
        await self._call(domain, "select_option", data, entity_id, target=False)
        return {
            "entity_id": entity_id,
            "service": f"{domain}.select_option",
            "service_data": data,
        }

    async def _generic(self, entity_id, state, unavailable_as_off):
        if not self._is_switchable(state, unavailable_as_off):
            return None
        service = "turn_on" if state.state == "on" else "turn_off"
        await self._call("homeassistant", service, {}, entity_id)
        return {
            "entity_id": entity_id,
            "service": f"homeassistant.{service}",
            "service_data": {},
        }


class PresenceSimulation:
    """Runtime state of one presence simulation."""

    def __init__(self, manager: PresenceManager, simulation_id: str, config: dict):
        self.manager = manager
        self.simulation_id = simulation_id
        self.config = config
        self.overrides: dict[str, Any] = {}
        self.running = False
        self.auto_started = False
        self.entity = None  # the switch entity, set by the switch platform
        self.run_id = 0
        self.starting = False
        self.next_events: list[tuple[datetime, str, str]] = []
        self.simulated_entities: list[str] = []
        self.attrs: dict[str, Any] = {}

    @property
    def scene_id(self) -> str:
        return f"{const.DOMAIN}_presence_{self.simulation_id}_restore"

    def get(self, key: str) -> Any:
        """Effective setting: service-call override first, then configuration."""
        if key in self.overrides:
            return self.overrides[key]
        return self.config.get(key, DEFAULT_CONFIG.get(key))

    def notify(self) -> None:
        if self.entity is not None and self.entity.hass is not None:
            self.entity.async_write_ha_state()

    def new_run(self) -> int:
        """Invalidate every replay task of this simulation."""
        self.run_id += 1
        return self.run_id

    def is_current(self, run_id: int) -> bool:
        return self.running and self.run_id == run_id

    def format_dt(self, value) -> str:
        try:
            return dt_util.as_local(value).isoformat()
        except (AttributeError, TypeError, ValueError):
            return str(value)

    def add_event(self, when, entity_id, state) -> None:
        self.next_events.append((when, entity_id, state))
        self.next_events.sort()
        self.notify()

    def remove_event(self, entity_id) -> None:
        self.next_events = [e for e in self.next_events if e[1] != entity_id]
        self.notify()

    def reset_runtime(self) -> None:
        self.next_events = []
        self.overrides = {}
        for key in (
            "simulation_start",
            "last_event",
            "history_start",
            "source_history_end",
        ):
            self.attrs.pop(key, None)


class PresenceManager:
    """Owns all presence simulations, their storage and their replay logic."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._unsub_alarm = None
        self.store = PresenceStore(hass)
        self.simulations: dict[str, PresenceSimulation] = {}
        self._controller = EntityController(hass)
        self._unsub_started = None
        self.looks = LookJournal(hass, self._lamp_is_busy)
        self.log = PresenceLog(hass)
        self._look_lamps: dict[str, list[str]] = {}
        self._unsub_looks: list = []

    def _lamp_is_busy(self, entity_id: str) -> bool:
        indicators = self.hass.data.get(const.DOMAIN, {}).get("indicators")
        return bool(indicators and indicators.is_showing(entity_id))

    @callback
    def _async_lamp_changed(self, event) -> None:
        entity_id = event.data.get("entity_id", "")
        if entity_id.startswith("light."):
            self.looks.async_record(entity_id, event.data.get("new_state"))

    async def async_refresh_looks(self, _now=None) -> None:
        """Lamps followed by the journal, and the days each one keeps."""
        days: dict[str, int] = {}
        self._look_lamps = {}
        for sim_id, sim in self.simulations.items():
            lamps = [e for e in await self._expand_all(sim) if e.startswith("light.")]
            self._look_lamps[sim_id] = lamps
            keep = min(MAX_LOOK_DAYS, max(1, int(sim.get(ATTR_LOOK_DAYS) or 1)))
            for entity_id in lamps:
                days[entity_id] = max(days.get(entity_id, 0), keep)
        self.looks.async_set_lamps(days, datetime.now(UTC))

    async def async_load(self) -> None:
        await self.store.async_load()
        await self.looks.async_load()
        await self.log.async_load()
        self._unsub_looks = [
            self.hass.bus.async_listen(EVENT_STATE_CHANGED, self._async_lamp_changed),
            async_track_time_interval(
                self.hass, self.async_refresh_looks, LOOKS_REFRESH
            ),
        ]
        for sim_id, config in self.store.simulations.items():
            self.simulations[sim_id] = PresenceSimulation(self, sim_id, config)
        self._unsub_alarm = self.hass.bus.async_listen(
            EVENT_STATE_CHANGED, self._async_alarm_event
        )
        if self.hass.state is not CoreState.running:
            self._unsub_started = self.hass.bus.async_listen_once(
                EVENT_HOMEASSISTANT_STARTED, self._async_on_started
            )
        else:
            await self.async_refresh_looks()

    # ------------------------------------------------------------------ config

    def async_get_all(self) -> dict[str, dict]:
        """Configuration + live status of every simulation (websocket API)."""
        result = {}
        for sim_id, sim in self.simulations.items():
            entity_id = sim.entity.entity_id if sim.entity else None
            result[sim_id] = {
                **DEFAULT_CONFIG,
                **sim.config,
                "shutters": shutter_config(sim.config.get("shutters")),
                ATTR_SIMULATION_ID: sim_id,
                "entity_id": entity_id,
                "look_journal": self.looks.stats(self._look_lamps.get(sim_id, [])),
            }
        return result

    @callback
    def async_update_config(self, simulation_id: str | None, data: dict) -> None:
        """Create, update or remove a simulation."""
        if const.ATTR_REMOVE in data:
            self.hass.async_create_task(self._async_remove(simulation_id))
            return
        if not simulation_id or simulation_id not in self.simulations:
            simulation_id = uuid.uuid4().hex
            config = {**DEFAULT_CONFIG, **data}
            self.store.simulations[simulation_id] = config
            sim = PresenceSimulation(self, simulation_id, config)
            self.simulations[simulation_id] = sim
            async_dispatcher_send(self.hass, SIGNAL_REGISTER, sim)
        else:
            sim = self.simulations[simulation_id]
            sim.config.update(data)
            sim.notify()
            if "name" in data and sim.entity is not None:
                sim.entity.async_update_name(data["name"])
        self.store.async_schedule_save()
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")
        self.hass.async_create_task(self.async_evaluate_modes())
        self.hass.async_create_task(self.async_refresh_looks())

    async def async_import_legacy(self) -> int:
        """Migrate presence_simulation config entries into Alarmo simulations.

        The legacy entries are removed afterwards, which frees their switch
        entity ids: the new switches reuse them so existing automations,
        scripts and dashboards keep working.
        """
        entity_reg = er.async_get(self.hass)
        imported = 0
        for entry in list(self.hass.config_entries.async_entries(LEGACY_DOMAIN)):
            conf = dict(entry.options or entry.data)
            name = conf.get("switch") or DEFAULT_CONFIG["name"]
            if any(s.config["name"] == name for s in self.simulations.values()):
                continue
            legacy_entity_id = next(
                (
                    e.entity_id
                    for e in er.async_entries_for_config_entry(
                        entity_reg, entry.entry_id
                    )
                    if e.domain == "switch"
                ),
                None,
            )
            raw_entities = conf.get("entities", [])
            if isinstance(raw_entities, str):
                raw_entities = raw_entities.split(",")
            config = {
                "name": name,
                ATTR_ENTITIES: [e.strip() for e in raw_entities if e.strip()],
                ATTR_LABELS: list(conf.get("labels", [])),
                ATTR_DELTA: int(conf.get("delta", DEFAULT_CONFIG[ATTR_DELTA])),
                ATTR_RANDOM: int(conf.get("random", 0)),
                ATTR_INTERVAL: int(conf.get("interval", DEFAULT_CONFIG[ATTR_INTERVAL])),
                ATTR_RESTORE: bool(conf.get("restore", False)),
                ATTR_UNAVAILABLE_AS_OFF: bool(conf.get("unavailable_as_off", False)),
                ATTR_BRIGHTNESS: int(conf.get("brightness", 0)),
            }
            if legacy_entity_id:
                config[ATTR_PREFERRED_ENTITY_ID] = legacy_entity_id
            # free the old switch entity id before creating the new one
            await self.hass.config_entries.async_remove(entry.entry_id)
            self.async_update_config(None, config)
            imported += 1
        return imported

    async def _async_remove(self, simulation_id: str | None) -> None:
        sim = self.simulations.get(simulation_id)
        if sim is None:
            return
        sim.running = False
        sim.new_run()
        self.simulations.pop(simulation_id, None)
        self.store.simulations.pop(simulation_id, None)
        async_dispatcher_send(self.hass, SIGNAL_REMOVE, sim)
        await Snapshot(self.hass, simulation_id).async_remove()
        self.store.async_schedule_save()
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

    async def async_unload(self) -> None:
        if self._unsub_alarm:
            self._unsub_alarm()
            self._unsub_alarm = None
        if self._unsub_started:
            self._unsub_started()
            self._unsub_started = None
        for unsub in self._unsub_looks:
            unsub()
        self._unsub_looks = []
        for sim in self.simulations.values():
            sim.running = False
            sim.new_run()

    async def async_delete(self) -> None:
        await self.async_unload()
        for sim_id in list(self.simulations):
            await Snapshot(self.hass, sim_id).async_remove()
        await self.store.async_delete()
        await self.looks.async_delete()
        await self.log.async_delete()

    # -------------------------------------------------------------- lifecycle

    async def _async_on_started(self, _event=None) -> None:
        self._unsub_started = None
        await self.async_refresh_looks()
        for sim in list(self.simulations.values()):
            await self.async_relaunch_if_running(sim)
        await self.async_evaluate_modes()

    def _alarm_entity_ids(self) -> set[str]:
        data = self.hass.data.get(const.DOMAIN, {})
        entities = list(data.get("areas", {}).values())
        if data.get("master"):
            entities.append(data["master"])
        return {e.entity_id for e in entities if e.entity_id}

    async def _async_alarm_event(self, event) -> None:
        entity_id = event.data.get("entity_id", "")
        if not entity_id.startswith("alarm_control_panel."):
            return
        if entity_id in self._alarm_entity_ids():
            await self.async_evaluate_modes()

    async def async_evaluate_modes(self) -> None:
        """Start/stop the simulations bound to alarm modes."""
        states = [
            s.state
            for s in (self.hass.states.get(e) for e in self._alarm_entity_ids())
            if s is not None
        ]
        if not states or any(st not in ALARM_STABLE_STATES for st in states):
            return  # unknown or transitioning: keep the current situation
        for sim in list(self.simulations.values()):
            modes = set(sim.config.get(ATTR_MODES) or [])
            if not modes:
                continue
            wanted = bool(modes & set(states))
            if wanted and not sim.running and not sim.starting:
                sim.auto_started = True
                await self.async_start(sim)
                sim.auto_started = sim.running
                sim.notify()
            elif not wanted and sim.running and sim.auto_started:
                await self.async_stop(sim, reason="mode")

    async def async_relaunch_if_running(self, sim: PresenceSimulation) -> None:
        """Resume a simulation that was running before a (re)start."""
        if not sim.running:
            return
        _LOGGER.debug("Relaunching presence simulation %s", sim.config["name"])
        sim.running = False
        await self.async_start(sim, after_ha_restart=True)

    def resolve(self, data: dict) -> PresenceSimulation | None:
        """Find the simulation targeted by a service call."""
        entity_id = data.get("switch_id") or data.get("entity_id")
        if isinstance(entity_id, list):
            entity_id = entity_id[0] if entity_id else None
        if entity_id:
            for sim in self.simulations.values():
                if sim.entity is not None and sim.entity.entity_id == entity_id:
                    return sim
            return None
        if len(self.simulations) == 1:
            return next(iter(self.simulations.values()))
        _LOGGER.error(
            "Several presence simulations exist: a switch_id must be provided"
        )
        return None

    async def async_start(
        self,
        sim: PresenceSimulation,
        overrides: dict | None = None,
        restart: bool = False,
        after_ha_restart: bool = False,
    ) -> None:
        """Start (or restart for a new cycle) a simulation."""
        if overrides and not restart and not sim.running:
            sim.overrides = {k: v for k, v in overrides.items() if k in OVERRIDABLE}
        if sim.starting:
            _LOGGER.warning(
                "Presence simulation %s is already starting", sim.config["name"]
            )
            return
        sim.starting = True
        try:
            await self._async_start_locked(sim, restart, after_ha_restart)
        finally:
            sim.starting = False

    async def _async_start_locked(self, sim, restart, after_ha_restart) -> None:
        if sim.running:
            _LOGGER.warning("Presence simulation already running. Doing nothing")
            return

        now = datetime.now(UTC)
        try:
            history_end = _parse_history_end(sim.get(ATTR_HISTORY_END))
        except (TypeError, ValueError) as err:
            _LOGGER.error("Invalid history_end value: %s", err)
            return

        delta = int(sim.get(ATTR_DELTA))
        snapshot = None
        if ATTR_USE_SNAPSHOT not in sim.overrides:
            # a valid saved history is preferred over the recorder
            saved = await Snapshot(self.hass, sim.simulation_id).async_load()
            if saved and saved.get("event_count"):
                sim.overrides[ATTR_USE_SNAPSHOT] = True
        if sim.get(ATTR_USE_SNAPSHOT):
            snapshot = await Snapshot(self.hass, sim.simulation_id).async_load()
            self._set_snapshot_attrs(sim, snapshot)
            if not snapshot or not snapshot.get("event_count"):
                await self._notify_user(
                    "No usable saved history. The presence simulation was not started."
                )
                sim.notify()
                return
            history_start = datetime.fromisoformat(snapshot["history_start"])
            history_end = datetime.fromisoformat(snapshot["history_end"])
            cycle_seconds = (history_end - history_start).total_seconds()
            cycle = max(0, int((now - history_end).total_seconds() // cycle_seconds))
            replay_offset = timedelta(seconds=cycle_seconds * (cycle + 1))
        elif history_end is None:
            history_start = now - timedelta(days=delta)
            replay_offset = timedelta(days=delta)
        else:
            history_start = history_end - timedelta(days=delta)
            cycle_seconds = timedelta(days=delta).total_seconds()
            cycle = max(0, int((now - history_end).total_seconds() // cycle_seconds))
            replay_offset = timedelta(days=delta * (cycle + 1))

        entities = await self._expand_all(sim)
        shutters = shutter_config(sim.config.get("shutters"))
        shutters_on = bool(shutters["enabled"] and shutters["entities"])
        if not entities and not shutters_on:
            _LOGGER.error(
                "No valid entity found for presence simulation %s", sim.config["name"]
            )
            return

        sim.simulated_entities = entities
        sim.attrs["history_start"] = sim.format_dt(history_start)
        sim.attrs["source_history_end"] = sim.format_dt(history_end or now)
        sim.running = True
        sim.notify()

        if not restart:
            if after_ha_restart:
                reason = "ha_restart"
            else:
                reason = "mode" if sim.auto_started else "manual"
            self.log.async_add(
                sim.simulation_id, sim.config["name"], KIND_START, reason=reason
            )
            sim.attrs["simulation_start"] = sim.format_dt(dt_util.now())
            # lamps and shutters have their own restore setting
            to_restore = []
            if sim.get(ATTR_RESTORE):
                to_restore += entities
            if shutters_on and shutters["restore"]:
                to_restore += shutters["entities"]
            if to_restore and not after_ha_restart:
                scene_entities = [
                    e
                    for e in dict.fromkeys(to_restore)
                    if sim.entity is None or e != sim.entity.entity_id
                ]
                if scene_entities:
                    try:
                        await self.hass.services.async_call(
                            "scene",
                            "create",
                            {
                                "scene_id": sim.scene_id,
                                "snapshot_entities": scene_entities,
                            },
                            blocking=True,
                        )
                    except Exception as err:
                        _LOGGER.error(
                            "Scene could not be created, continuing: %s",
                            err,
                        )

        if snapshot:
            history = Snapshot.deserialize(snapshot)
        elif entities:
            from homeassistant.components.recorder import get_instance

            history = await get_instance(self.hass).async_add_executor_job(
                _fetch_history, self.hass, history_start, entities, history_end
            )
        else:
            history = {}
        run_id = sim.new_run()
        self._dispatch(
            sim,
            history,
            replay_offset,
            history_end,
            run_id,
            (history_start, history_end or now),
        )
        if shutters_on:
            self.hass.async_create_task(ShutterRoutine(self, sim, run_id).run())
        else:
            sim.attrs.pop("shutters_next", None)
            sim.attrs.pop("shutters_heat_active", None)

    def _dispatch(
        self, sim, history, replay_offset, history_end, run_id, window=None
    ) -> None:
        history = _filter_undefined(history, not sim.get(ATTR_UNAVAILABLE_AS_OFF))
        history = _remove_redundant(self.looks.enrich(history, history_end))
        sim.attrs.pop("source_day", None)
        days = complete_days(*window) if window else []
        if sim.get(ATTR_VARIETY) and len(days) >= MIN_DAYS:
            # every day of the simulation replays a recorded day drawn at random
            picker = DayPicker(days, bool(sim.get(ATTR_SAME_DAY_TYPE)))
            for entity_id, states in history.items():
                self.hass.async_create_task(
                    self._simulate_entity_varied(sim, entity_id, states, picker, run_id)
                )
            return
        for entity_id, states in history.items():
            self.hass.async_create_task(
                self._simulate_entity(sim, entity_id, states, replay_offset, run_id)
            )
        self.hass.async_create_task(self._schedule_restart(sim, history_end, run_id))

    def _make_apply(self, sim, entity_id):
        """Return the coroutine that puts an entity in a recorded state."""
        unavailable_as_off = sim.get(ATTR_UNAVAILABLE_AS_OFF)
        brightness = int(sim.get(ATTR_BRIGHTNESS) or 0)
        keep_on = set(sim.config.get(ATTR_KEEP_ON) or [])

        async def apply(state, send_event):
            if (
                entity_id in keep_on
                and state.state in ("off", "unavailable")
                and (current := self.hass.states.get(entity_id)) is not None
                and current.state == "on"
                and self.is_dark(sim)
            ):
                _LOGGER.debug("%s is kept on, it is dark", entity_id)
                self.log.async_add(
                    sim.simulation_id,
                    sim.config["name"],
                    KIND_KEPT_ON,
                    entity_id=entity_id,
                )
                return
            state = self._with_known_look(entity_id, state)
            data = await self._controller.update_entity(
                entity_id, state, unavailable_as_off, brightness
            )
            if data:
                self.log.async_add(
                    sim.simulation_id,
                    sim.config["name"],
                    KIND_ACTION,
                    entity_id=data["entity_id"],
                    service=data["service"],
                    data=data["service_data"],
                )
                sim.attrs["last_event"] = {
                    "datetime": sim.format_dt(datetime.now(UTC)),
                    "entity_id": data["entity_id"],
                    "service": data["service"],
                }
                sim.notify()
                if send_event:
                    self.hass.bus.async_fire(
                        EVENT_PRESENCE_CHANGE,
                        {**data, "simulation": sim.config["name"]},
                    )

        return apply

    def _with_known_look(self, entity_id, state):
        """A lamp switched on without a colour gets its last known one.

        Home Assistant does not record the brightness and colour of lamps, so
        the history only says "on": a lamp would come on in the colour it last
        had, the one of the indicator lights if they used it. The indicators
        remember the colour each of their lamps had outside the indications.
        """
        if not entity_id.startswith("light.") or state.state != "on":
            return state
        if light_look(state.attributes):
            return state  # the history has the brightness or colour
        indicators = self.hass.data.get(const.DOMAIN, {}).get("indicators")
        look = indicators.look_attributes(entity_id) if indicators else {}
        if not look:
            return state
        return HistoryState(
            state.state, {**state.attributes, **look}, state.last_updated
        )

    async def _simulate_entity_varied(
        self, sim, entity_id, states, picker, run_id
    ) -> None:
        """Replay one entity, day after day, each day from a randomly chosen day."""
        random_val = int(sim.get(ATTR_RANDOM) or 0)
        interval = int(sim.config.get(ATTR_INTERVAL) or DEFAULT_CONFIG[ATTR_INTERVAL])
        apply = self._make_apply(sim, entity_id)
        by_day = group_by_day(states)
        today = dt_util.now().date()
        day = today
        applied = None

        while sim.is_current(run_id):
            source = picker.source_for(day)
            if day == today:
                sim.attrs["source_day"] = source.isoformat()
                sim.notify()
            midnight = local_midnight(day)
            # the state at the start of the recorded day comes first, a few
            # minutes after midnight, so nothing happens exactly at 00:00
            sequence = []
            carry = state_before_day(states, source)
            if carry is not None:
                sequence.append(
                    (
                        midnight + timedelta(seconds=random.uniform(60, 1200)),
                        carry,
                        True,
                    )
                )
            sequence += [
                (target_on_day(s.last_updated, day), s, False)
                for s in by_day.get(source, [])
            ]

            last_past = None
            prev_target = None
            for planned, state, is_carry in sequence:
                if not sim.is_current(run_id):
                    return
                target = planned
                if random_val > 0 and not is_carry:
                    target += timedelta(seconds=random.uniform(-random_val, random_val))
                if prev_target is not None:
                    target = max(target, prev_target + timedelta(seconds=MIN_DELAY))
                prev_target = target
                if is_carry and applied is not None and applied.state == state.state:
                    continue  # already in that state, nothing to do
                if target <= datetime.now(UTC):
                    last_past = state
                    continue
                if last_past is not None:
                    await apply(last_past, False)
                    applied, last_past = last_past, None
                sim.add_event(target, entity_id, state.state)
                while sim.is_current(run_id):
                    left = (target - datetime.now(UTC)).total_seconds()
                    if left <= 0:
                        break
                    await asyncio.sleep(min(left, interval))
                if not sim.is_current(run_id):
                    return
                await apply(state, not is_carry)
                applied = state
                sim.remove_event(entity_id)
            if last_past is not None and sim.is_current(run_id):
                await apply(last_past, False)
                applied = last_past

            # wait for the end of the day before drawing the next one
            next_start = local_midnight(day + timedelta(days=1)) - timedelta(minutes=15)
            while sim.is_current(run_id):
                left = (next_start - datetime.now(UTC)).total_seconds()
                if left <= 0:
                    break
                await asyncio.sleep(min(left, interval))
            day += timedelta(days=1)

    async def _simulate_entity(
        self, sim, entity_id, hist, replay_offset, run_id
    ) -> None:
        """Replay the history of one entity."""
        random_val = int(sim.get(ATTR_RANDOM) or 0)
        interval = int(sim.config.get(ATTR_INTERVAL) or DEFAULT_CONFIG[ATTR_INTERVAL])
        apply = self._make_apply(sim, entity_id)
        last_past = None
        prev_target = None

        for idx, state in enumerate(hist):
            if not sim.is_current(run_id):
                return
            target = state.last_updated + replay_offset
            if idx > 0 and random_val > 0:
                target += timedelta(seconds=random.uniform(-random_val, random_val))
            if prev_target is not None:
                # keep events ordered and spaced, whatever the random shifts
                target = max(target, prev_target + timedelta(seconds=MIN_DELAY))
            prev_target = target

            if target <= datetime.now(UTC):
                last_past = state
                continue
            if last_past is not None:
                await apply(last_past, False)
                last_past = None
            sim.add_event(target, entity_id, state.state)

            while sim.is_current(run_id):
                left = (target - datetime.now(UTC)).total_seconds()
                if left <= 0:
                    break
                await asyncio.sleep(min(left, interval))
            if not sim.is_current(run_id):
                return

            await apply(state, idx > 0)
            sim.remove_event(entity_id)

        if last_past is not None and sim.is_current(run_id):
            await apply(last_past, False)

    def is_dark(self, sim: PresenceSimulation) -> bool:
        """Evening/night: below the illuminance threshold, else sun below horizon."""
        entity_id = sim.config.get(ATTR_ILLUMINANCE_ENTITY)
        if entity_id:
            state = self.hass.states.get(entity_id)
            try:
                return float(state.state) < float(
                    sim.config.get(ATTR_ILLUMINANCE_THRESHOLD, 50)
                )
            except (AttributeError, TypeError, ValueError):
                pass  # unusable sensor: fall back on the sun
        sun = self.hass.states.get("sun.sun")
        return sun is not None and sun.state == "below_horizon"

    async def _schedule_restart(self, sim, history_end, run_id) -> None:
        """Once `delta` days are over, start the simulation over."""
        delta = int(sim.get(ATTR_DELTA))
        interval = int(sim.config.get(ATTR_INTERVAL) or DEFAULT_CONFIG[ATTR_INTERVAL])
        if history_end is None:
            restart_at = datetime.now(UTC) + timedelta(days=delta)
        else:
            cycle_seconds = timedelta(days=delta).total_seconds()
            cycle = max(
                0,
                int((datetime.now(UTC) - history_end).total_seconds() // cycle_seconds),
            )
            restart_at = history_end + timedelta(days=delta * (cycle + 1))
        while sim.is_current(run_id):
            left = (restart_at - datetime.now(UTC)).total_seconds()
            if left <= 0:
                break
            await asyncio.sleep(min(left, interval))
        if sim.is_current(run_id):
            await self.async_stop(sim, restart=True)
            await self.async_start(sim, restart=True)

    async def async_stop(
        self, sim: PresenceSimulation, restart: bool = False, reason: str = "manual"
    ) -> None:
        """Stop a simulation (or only close the current cycle when `restart`)."""
        was_running = sim.running
        if was_running and not restart:
            self.log.async_add(
                sim.simulation_id, sim.config["name"], KIND_STOP, reason=reason
            )
        if not restart:
            sim.auto_started = False
        sim.running = False
        sim.new_run()
        sim.next_events = []
        if not restart:
            shutters = shutter_config(sim.config.get("shutters"))
            restore = bool(sim.get(ATTR_RESTORE)) or bool(
                shutters["enabled"] and shutters["restore"]
            )
            sim.reset_runtime()
            scene = self.hass.states.get(f"scene.{sim.scene_id}")
            if was_running and scene is not None and restore:
                try:
                    await self.hass.services.async_call(
                        "scene",
                        "turn_on",
                        {"entity_id": scene.entity_id},
                        blocking=False,
                    )
                except Exception as err:
                    _LOGGER.error(
                        "Error restoring the scene after the simulation: %s", err
                    )
        elif not was_running:
            return
        sim.notify()

    async def async_toggle(
        self, sim: PresenceSimulation, overrides: dict | None = None
    ):
        if sim.running:
            await self.async_stop(sim)
        else:
            await self.async_start(sim, overrides)

    # --------------------------------------------------------------- snapshot

    async def async_capture_snapshot(
        self, sim: PresenceSimulation, delta=None, history_end=None
    ) -> None:
        """Store the recorder history of the last days locally."""
        from homeassistant.components.recorder import get_instance

        end = _parse_history_end(history_end) or datetime.now(UTC)
        delta = int(delta or sim.get(ATTR_DELTA))
        if delta < 1:
            _LOGGER.error("Snapshot delta must be at least one day")
            return
        entities = await self._expand_all(sim)
        if not entities:
            _LOGGER.error("Snapshot was not created: no valid entities")
            return
        start = end - timedelta(days=delta)
        history = await get_instance(self.hass).async_add_executor_job(
            _fetch_history, self.hass, start, entities, end
        )
        history = _remove_redundant(
            self.looks.enrich(
                _filter_undefined(history, not sim.get(ATTR_UNAVAILABLE_AS_OFF)), end
            )
        )
        snapshot = await Snapshot(self.hass, sim.simulation_id).async_save(
            history, start, end, entities
        )
        self._set_snapshot_attrs(sim, snapshot)
        sim.notify()
        if not snapshot["event_count"]:
            await self._notify_user("The saved history contains no usable events.")

    @staticmethod
    def _set_snapshot_attrs(sim, snapshot) -> None:
        if not snapshot:
            sim.attrs["snapshot_status"] = "missing"
            return
        sim.attrs["snapshot_status"] = "ready"
        sim.attrs["snapshot_captured_at"] = snapshot.get("captured_at")
        sim.attrs["snapshot_history_start"] = snapshot.get("history_start")
        sim.attrs["snapshot_history_end"] = snapshot.get("history_end")
        sim.attrs["snapshot_entity_count"] = len(snapshot.get("events", {}))
        sim.attrs["snapshot_event_count"] = snapshot.get("event_count", 0)

    async def async_load_snapshot_status(self, sim: PresenceSimulation) -> None:
        self._set_snapshot_attrs(
            sim, await Snapshot(self.hass, sim.simulation_id).async_load()
        )

    async def _notify_user(self, message: str) -> None:
        await self.hass.services.async_call(
            "persistent_notification",
            "create",
            {"title": "Alarmo - presence simulation", "message": message},
            blocking=False,
        )

    # --------------------------------------------------------- entity helpers

    def _is_controllable(self, entity_id: str) -> bool:
        domain = entity_id.split(".", 1)[0]
        if domain in EXPLICITLY_HANDLED_DOMAINS:
            return True
        services = self.hass.services
        return services.has_service(domain, "turn_on") and services.has_service(
            domain, "turn_off"
        )

    def _expand_entities(self, entities: list[str]) -> list[str]:
        """Expand groups (entities exposing `entity_id`) to their members."""
        result: list[str] = []
        for entity_id in entities:
            state = self.hass.states.get(entity_id)
            if state is None:
                _LOGGER.error("Entity %s does not exist, ignoring it", entity_id)
            elif "entity_id" in state.attributes:
                members = self._expand_entities(state.attributes["entity_id"])
                result.extend(m for m in members if self._is_controllable(m))
            else:
                result.append(entity_id)
        return result

    def _expand_labels(self, labels: list[str]) -> list[str]:
        label_reg = lr.async_get(self.hass)
        entity_reg = er.async_get(self.hass)
        result: list[str] = []
        for label_id in labels:
            if label_reg.async_get_label(label_id):
                members = [
                    e.entity_id
                    for e in er.async_entries_for_label(entity_reg, label_id)
                ]
                result.extend(m for m in members if self._is_controllable(m))
        return result

    async def _expand_all(self, sim: PresenceSimulation) -> list[str]:
        entities = self._expand_entities(
            list(sim.get(ATTR_ENTITIES) or [])
            + list(sim.config.get(ATTR_KEEP_ON) or [])
        )
        entities += self._expand_labels(list(sim.get(ATTR_LABELS) or []))
        own = sim.entity.entity_id if sim.entity else None
        shutters = shutter_config(sim.config.get("shutters"))
        driven = set(shutters["entities"]) if shutters["enabled"] else set()
        # never replay the simulation switch itself (would re-enter start), nor the
        # shutters that follow their own schedule
        return [e for e in dict.fromkeys(entities) if e != own and e not in driven]


def slug_entity_id(name: str) -> str:
    """Return a switch entity id derived from a simulation name."""
    return "switch." + slugify(name)
