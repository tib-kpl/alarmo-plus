"""Count the detections of the Alarmo sensors (motion seen, door opened...).

A detection is a sensor going from closed (off, closed, locked) to open (on,
open, unlocked). They are counted per window of a few hours over the last days,
like the heartbeat strip of the sensor health, to show how active each sensor
is. The past days are read once from the history of Home Assistant.
"""

import time
import logging
from datetime import timedelta
from itertools import pairwise

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.const import STATE_OPEN, STATE_CLOSED, EVENT_STATE_CHANGED
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from . import const
from .rhythm import STRIP_DAYS, STRIP_BUCKETS, BUCKET_SECONDS, RhythmTracker
from .sensors import parse_sensor_state

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.activity"
STORAGE_VERSION = 1
SAVE_DELAY = 120


def count_detections(states: list[str], previous: str | None = None) -> list[int]:
    """Indexes of the states (raw state strings) that are a detection."""
    result = []
    for index, raw in enumerate(states):
        state = _parse(raw)
        if state == STATE_OPEN and previous == STATE_CLOSED:
            result.append(index)
        if state in (STATE_OPEN, STATE_CLOSED):
            previous = state
    return result


def _parse(raw: str | None) -> str:
    return parse_sensor_state(_RawState(raw) if raw is not None else None)


class _RawState:
    """Just enough of a State for parse_sensor_state."""

    def __init__(self, state: str) -> None:
        self.state = state


class ActivityTracker:
    """Count the detections of each sensor per window of the strip."""

    def __init__(self, hass: HomeAssistant, rhythm: RhythmTracker) -> None:
        """Initialize the tracker (the rhythm knows when Home Assistant ran)."""
        self.hass = hass
        self.rhythm = rhythm
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._buckets: dict[str, dict[str, int]] = {}
        self._since: dict[str, float] = {}
        self._backfilled: set[str] = set()
        self._backfilling = False
        self._tracked: set[str] = set()
        self._started = time.time()
        self._unsubs: list = []

    async def async_load(self) -> None:
        """Load the counts of before."""
        data = await self._store.async_load()
        if isinstance(data, dict):
            self._buckets = data.get("buckets", {})
            self._since = data.get("since", {})
            self._backfilled = set(data.get("backfilled", []))

    @callback
    def _data(self) -> dict:
        return {
            "buckets": self._buckets,
            "since": self._since,
            "backfilled": sorted(self._backfilled),
        }

    @callback
    def async_start(self) -> None:
        """Listen to the state changes of the sensors."""
        self._started = time.time()

        @callback
        def _only_tracked(event_data) -> bool:
            return event_data.get("entity_id") in self._tracked

        self._unsubs.append(
            self.hass.bus.async_listen(
                EVENT_STATE_CHANGED, self._async_changed, event_filter=_only_tracked
            )
        )

    @callback
    def async_stop(self) -> None:
        """Stop listening and save."""
        while self._unsubs:
            self._unsubs.pop()()
        self._store.async_delay_save(self._data, 0)

    @callback
    def async_set_tracked(self, entity_ids) -> None:
        """Set which sensors are counted, and forget the others."""
        self._tracked = set(entity_ids)
        now = time.time()
        for entity_id in self._tracked:
            self._since.setdefault(entity_id, now)
        for table in (self._buckets, self._since):
            for key in [k for k in table if k not in self._tracked]:
                del table[key]
        self._backfilled &= self._tracked

    @callback
    def _async_changed(self, event: Event) -> None:
        old_state = event.data.get("old_state")
        new_state = event.data.get("new_state")
        if old_state is None or new_state is None:
            return
        if parse_sensor_state(old_state) != STATE_CLOSED:
            return
        if parse_sensor_state(new_state) != STATE_OPEN:
            return
        self._count(event.data["entity_id"], time.time())
        self._store.async_delay_save(self._data, SAVE_DELAY)

    def _count(self, entity_id: str, stamp: float) -> None:
        buckets = self._buckets.setdefault(entity_id, {})
        bucket = int(stamp // BUCKET_SECONDS)
        buckets[str(bucket)] = buckets.get(str(bucket), 0) + 1
        oldest = int(time.time() // BUCKET_SECONDS) - STRIP_BUCKETS
        for name in [b for b in buckets if int(b) <= oldest]:
            del buckets[name]

    def strip(self, entity_id: str, now: float | None = None) -> list[int | None]:
        """Detections per window over the last days, oldest first.

        None marks a window without data: before the sensor was followed, or
        while Home Assistant was not running.
        """
        now = now or time.time()
        current = int(now // BUCKET_SECONDS)
        first = int(self._since.get(entity_id, now) // BUCKET_SECONDS)
        counts = self._buckets.get(entity_id, {})
        result: list[int | None] = []
        for bucket in range(current - STRIP_BUCKETS + 1, current + 1):
            count = counts.get(str(bucket), 0)
            if count:
                result.append(count)
            elif bucket < first or (
                not self.rhythm.was_alive(bucket) and bucket != current
            ):
                result.append(None)
            else:
                result.append(0)
        return result

    def results(self) -> dict:
        """The strip of every sensor followed, with its window."""
        return {
            "start": RhythmTracker.strip_start(),
            "window": BUCKET_SECONDS,
            "sensors": {
                entity_id: {"strip": self.strip(entity_id)}
                for entity_id in sorted(self._tracked)
            },
        }

    @property
    def needs_backfill(self) -> bool:
        """Some sensor has not had its past days read yet."""
        return not self._backfilling and bool(self._tracked - self._backfilled)

    async def async_backfill(self) -> bool:
        """Count the detections of the past days from the history, once per sensor."""
        todo = self._tracked - self._backfilled
        if self._backfilling or not todo:
            return False
        if "recorder" not in self.hass.config.components:
            return False
        self._backfilling = True
        try:
            from homeassistant.components.recorder import (  # noqa: PLC0415
                history,
                get_instance,
            )

            end = dt_util.utcnow()
            start = end - timedelta(days=STRIP_DAYS)
            states = await get_instance(self.hass).async_add_executor_job(
                lambda: history.get_significant_states(
                    self.hass,
                    start,
                    end,
                    list(todo),
                    include_start_time_state=True,
                    significant_changes_only=False,
                    minimal_response=False,
                    no_attributes=True,
                )
            )
        except Exception as err:
            _LOGGER.debug("Could not read the history: %s", err)
            self._backfilled |= todo  # not tried again and again
            return False
        finally:
            self._backfilling = False

        history_states = {
            entity_id: [(s.state, s.last_changed.timestamp()) for s in entity_states]
            for entity_id, entity_states in states.items()
            if entity_id in todo
        }
        self._merge_history(history_states, start.timestamp())
        self._backfilled |= todo
        self._store.async_delay_save(self._data, SAVE_DELAY)
        return True

    @callback
    def _merge_history(
        self, history_states: dict[str, list[tuple[str, float]]], start: float
    ) -> None:
        """Add the detections found in the history, before the live counting."""
        for entity_id, items in history_states.items():
            followed = self._since.get(entity_id, self._started)
            ordered = sorted(items, key=lambda item: item[1])
            for index in count_detections([state for state, _ in ordered]):
                stamp = ordered[index][1]
                if start <= stamp < followed:
                    self._count(entity_id, stamp)
            if ordered:
                self._since[entity_id] = min(self._since.get(entity_id, start), start)


# the events a device sends besides its states (a key pressed on a keypad...)
DEVICE_EVENTS = ("zwave_js_notification", "zwave_js_value_notification", "zha_event")
# entities of one device that change together: one change of the device
DEVICE_GAP_SECONDS = 2
# entities that are no activity of the device (firmware, settings, readings)
SKIPPED_DOMAINS = ("update", "button", "image")
NO_CHANGE = ("unavailable", "unknown")


def device_entities(
    registry, device_id: str | None, entity_id: str | None
) -> list[str]:
    """The entities whose changes are the activity of a device.

    Those of its own (not settings nor diagnostics, not readings like the
    battery or the signal), plus the chosen entity.
    """
    result = []
    if device_id:
        for entry in er.async_entries_for_device(registry, device_id):
            if entry.disabled_by or entry.entity_category is not None:
                continue
            if entry.domain in SKIPPED_DOMAINS:
                continue
            if (entry.capabilities or {}).get("state_class"):
                continue  # a reading (temperature, battery...), not something done
            result.append(entry.entity_id)
    if entity_id and entity_id not in result:
        result.append(entity_id)
    return sorted(result)


def is_change(old: str | None, new: str | None) -> bool:
    """A state change that is something the device did."""
    return (
        old is not None
        and new is not None
        and old != new
        and (old not in NO_CHANGE and new not in NO_CHANGE)
    )


class DeviceActivityTracker:
    """Count the changes of the keypads and sirens per window of the strip.

    A change is a state of one of its entities that changes, or an event it
    sends (a key pressed). Changes of several entities at once count as one.
    """

    def __init__(self, hass: HomeAssistant, rhythm: RhythmTracker) -> None:
        """Initialize the tracker (the rhythm knows when Home Assistant ran)."""
        self.hass = hass
        self.rhythm = rhythm
        self._store = Store(hass, STORAGE_VERSION, f"{const.DOMAIN}.device_activity")
        self._buckets: dict[str, dict[str, int]] = {}
        self._since: dict[str, float] = {}
        self._last: dict[str, float] = {}
        self._backfilled: set[str] = set()
        self._backfilling = False
        # item ("keypad:<id>", "siren:<id>") -> device key, entity -> device key
        self._items: dict[str, str] = {}
        self._entity_keys: dict[str, str] = {}
        self._device_keys: dict[str, str] = {}
        self._started = time.time()
        self._unsubs: list = []

    async def async_load(self) -> None:
        """Load the counts of before."""
        data = await self._store.async_load()
        if isinstance(data, dict):
            self._buckets = data.get("buckets", {})
            self._since = data.get("since", {})
            self._backfilled = set(data.get("backfilled", []))

    @callback
    def _data(self) -> dict:
        return {
            "buckets": self._buckets,
            "since": self._since,
            "backfilled": sorted(self._backfilled),
        }

    @callback
    def async_start(self) -> None:
        """Follow the keypads and sirens, and listen to their changes."""
        self._started = time.time()

        @callback
        def _entity_followed(event_data) -> bool:
            return event_data.get("entity_id") in self._entity_keys

        @callback
        def _device_followed(event_data) -> bool:
            return event_data.get("device_id") in self._device_keys

        self._unsubs.append(
            self.hass.bus.async_listen(
                EVENT_STATE_CHANGED, self._async_changed, event_filter=_entity_followed
            )
        )
        for event_type in DEVICE_EVENTS:
            self._unsubs.append(
                self.hass.bus.async_listen(
                    event_type, self._async_device_event, event_filter=_device_followed
                )
            )
        # a keypad or siren added, changed or removed
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, "alarmo_plus_update_frontend", self.async_refresh
            )
        )
        self.async_refresh()

    @callback
    def async_stop(self) -> None:
        """Stop listening and save."""
        while self._unsubs:
            self._unsubs.pop()()
        self._store.async_delay_save(self._data, 0)

    @callback
    def async_refresh(self) -> None:
        """Read again which keypads and sirens there are."""
        data = self.hass.data.get(const.DOMAIN, {})
        registry = er.async_get(self.hass)
        items: dict[str, tuple[str | None, str | None]] = {}
        keypads = data.get("keypads")
        for keypad in getattr(keypads, "keypads", []) or []:
            items[f"keypad:{keypad['id']}"] = (keypad.get("device_id") or None, None)
        sirens = data.get("sirens")
        for siren in (getattr(sirens, "config", None) or {}).get("sirens", []):
            device_id = siren.get("device_id") or None
            entity_id = siren.get("entity_id") or None
            if not device_id and entity_id:
                entry = registry.async_get(entity_id)
                device_id = entry.device_id if entry else None
            items[f"siren:{siren['id']}"] = (device_id, entity_id)
        self.async_set_tracked(
            {
                item: (device_id, device_entities(registry, device_id, entity_id))
                for item, (device_id, entity_id) in items.items()
            }
        )
        if self.needs_backfill:
            self.hass.async_create_task(self.async_backfill())

    @callback
    def async_set_tracked(self, items: dict[str, tuple[str | None, list[str]]]) -> None:
        """Set the devices followed: item -> (device id, its entities)."""
        self._items = {}
        self._entity_keys = {}
        self._device_keys = {}
        for item, (device_id, entities) in items.items():
            key = device_id or (entities[0] if entities else None)
            if key is None:
                continue
            self._items[item] = key
            if device_id:
                self._device_keys[device_id] = key
            for entity_id in entities:
                self._entity_keys[entity_id] = key
        keys = set(self._items.values())
        now = time.time()
        for key in keys:
            self._since.setdefault(key, now)
        for table in (self._buckets, self._since, self._last):
            for key in [k for k in table if k not in keys]:
                del table[key]
        self._backfilled &= keys

    @callback
    def _async_changed(self, event: Event) -> None:
        old_state = event.data.get("old_state")
        new_state = event.data.get("new_state")
        if not is_change(
            old_state.state if old_state else None,
            new_state.state if new_state else None,
        ):
            return
        self._async_count(self._entity_keys.get(event.data["entity_id"]))

    @callback
    def _async_device_event(self, event: Event) -> None:
        self._async_count(self._device_keys.get(event.data.get("device_id")))

    @callback
    def _async_count(self, key: str | None) -> None:
        if key is None:
            return
        now = time.time()
        if now - self._last.get(key, 0) < DEVICE_GAP_SECONDS:
            return  # the same change, seen on another entity
        self._last[key] = now
        self._count(key, now)
        self._store.async_delay_save(self._data, SAVE_DELAY)

    def _count(self, key: str, stamp: float) -> None:
        buckets = self._buckets.setdefault(key, {})
        bucket = int(stamp // BUCKET_SECONDS)
        buckets[str(bucket)] = buckets.get(str(bucket), 0) + 1
        oldest = int(time.time() // BUCKET_SECONDS) - STRIP_BUCKETS
        for name in [b for b in buckets if int(b) <= oldest]:
            del buckets[name]

    def strip(self, key: str, now: float | None = None) -> list[int | None]:
        """Changes per window over the last days, oldest first (None: no data)."""
        now = now or time.time()
        current = int(now // BUCKET_SECONDS)
        first = int(self._since.get(key, now) // BUCKET_SECONDS)
        counts = self._buckets.get(key, {})
        result: list[int | None] = []
        for bucket in range(current - STRIP_BUCKETS + 1, current + 1):
            count = counts.get(str(bucket), 0)
            if count:
                result.append(count)
            elif bucket < first or (
                not self.rhythm.was_alive(bucket) and bucket != current
            ):
                result.append(None)
            else:
                result.append(0)
        return result

    def results(self) -> dict:
        """The strip of every keypad and siren, with its window."""
        result: dict = {
            "start": RhythmTracker.strip_start(),
            "window": BUCKET_SECONDS,
            "keypads": {},
            "sirens": {},
        }
        for item, key in self._items.items():
            kind, item_id = item.split(":", 1)
            result[f"{kind}s"][item_id] = {"strip": self.strip(key)}
        return result

    @property
    def needs_backfill(self) -> bool:
        """Some device has not had its past days read yet."""
        return not self._backfilling and bool(
            set(self._items.values()) - self._backfilled
        )

    async def async_backfill(self) -> bool:
        """Count the changes of the past days from the history, once per device."""
        todo = set(self._items.values()) - self._backfilled
        if self._backfilling or not todo:
            return False
        if "recorder" not in self.hass.config.components:
            return False
        entity_keys = {e: k for e, k in self._entity_keys.items() if k in todo}
        self._backfilling = True
        try:
            from homeassistant.components.recorder import (  # noqa: PLC0415
                history,
                get_instance,
            )

            end = dt_util.utcnow()
            start = end - timedelta(days=STRIP_DAYS)
            states = (
                await get_instance(self.hass).async_add_executor_job(
                    lambda: history.get_significant_states(
                        self.hass,
                        start,
                        end,
                        list(entity_keys),
                        include_start_time_state=True,
                        significant_changes_only=False,
                        minimal_response=False,
                        no_attributes=True,
                    )
                )
                if entity_keys
                else {}
            )
        except Exception as err:
            _LOGGER.debug("Could not read the history: %s", err)
            self._backfilled |= todo  # not tried again and again
            return False
        finally:
            self._backfilling = False

        changes: dict[str, list[float]] = {}
        for entity_id, entity_states in states.items():
            key = entity_keys.get(entity_id)
            if key is None:
                continue
            changes.setdefault(key, [])  # known from here on, even if quiet
            ordered = sorted(entity_states, key=lambda s: s.last_changed.timestamp())
            for before, after in pairwise(ordered):
                if is_change(before.state, after.state):
                    changes.setdefault(key, []).append(after.last_changed.timestamp())
        self._merge_history(changes, start.timestamp())
        self._backfilled |= todo
        self._store.async_delay_save(self._data, SAVE_DELAY)
        return True

    @callback
    def _merge_history(self, changes: dict[str, list[float]], start: float) -> None:
        """Add the changes found in the history, before the live counting."""
        for key, stamps in changes.items():
            followed = self._since.get(key, self._started)
            last = 0.0
            for stamp in sorted(stamps):
                if stamp - last < DEVICE_GAP_SECONDS:
                    continue
                last = stamp
                if start <= stamp < followed:
                    self._count(key, stamp)
            self._since[key] = min(self._since.get(key, start), start)


MAX_PULSES = 1500
# pulses closer than this part of the period are merged (about a pixel)
MERGE_PARTS = 4000
ALARM_SKIPPED = ("unavailable", "unknown")


def open_periods(
    items: list[tuple[str, float]], start: float, end: float
) -> list[list]:
    """Periods a sensor was open, as [from, to (None: still open), detections].

    items are (raw state, last changed) oldest first, the first one being the
    state at the start. Periods closer than a pixel or so are merged (the count
    says how many detections they hold), so a busy sensor stays light to draw.
    """
    periods: list[list] = []
    opened: float | None = None
    for raw, stamp in items:
        state = _parse(raw)
        if state == STATE_OPEN and opened is None:
            opened = max(stamp, start)
        elif state != STATE_OPEN and opened is not None:
            periods.append([opened, max(opened, stamp), 1])
            opened = None
    if opened is not None:
        periods.append([opened, None, 1])
    # a sensor already open at the start: not a detection of this period
    if periods and periods[0][0] <= start:
        periods[0][2] = 0
    gap = (end - start) / MERGE_PARTS
    merged: list[list] = []
    for period in periods:
        last = merged[-1] if merged else None
        if last and last[1] is not None and period[0] - last[1] < gap:
            last[1] = period[1]
            last[2] += period[2]
        else:
            merged.append(period)
    while len(merged) > MAX_PULSES:
        # still too many: merge harder, closest first
        gap *= 2
        merged = _merge(merged, gap)
    return merged


def _merge(periods: list[list], gap: float) -> list[list]:
    merged: list[list] = []
    for period in periods:
        last = merged[-1] if merged else None
        if last and last[1] is not None and period[0] - last[1] < gap:
            merged[-1] = [last[0], period[1], last[2] + period[2]]
        else:
            merged.append(list(period))
    return merged


def state_periods(items: list[tuple[str, float]], start: float) -> list[list]:
    """Periods of each state of an alarm, as [from, to (None: now), state]."""
    periods: list[list] = []
    for raw, stamp in items:
        if raw in ALARM_SKIPPED:
            if periods and periods[-1][1] is None:
                periods[-1][1] = max(periods[-1][0], stamp)
            continue
        if periods and periods[-1][1] is None:
            if periods[-1][2] == raw:
                continue
            periods[-1][1] = max(periods[-1][0], stamp)
        periods.append([max(stamp, start), None, raw])
    return periods


async def async_sensor_pulses(
    hass: HomeAssistant,
    sensors: dict[str, str],
    alarms: list[str],
    start: float,
    end: float,
) -> dict:
    """When each sensor was open and the alarm states, read from the history.

    sensors maps the entity of each sensor to its type.
    """
    result: dict = {"start": start, "end": end, "sensors": {}, "alarms": {}}
    ids = list(sensors) + alarms
    if not ids or "recorder" not in hass.config.components:
        return result
    from homeassistant.components.recorder import (  # noqa: PLC0415
        history,
        get_instance,
    )

    start_dt = dt_util.utc_from_timestamp(start)
    end_dt = dt_util.utc_from_timestamp(end)
    states = await get_instance(hass).async_add_executor_job(
        lambda: history.get_significant_states(
            hass,
            start_dt,
            end_dt,
            ids,
            include_start_time_state=True,
            significant_changes_only=False,
            minimal_response=False,
            no_attributes=True,
        )
    )
    for entity_id in ids:
        items = [
            (s.state, s.last_changed.timestamp()) for s in states.get(entity_id, [])
        ]
        items.sort(key=lambda item: item[1])
        if entity_id in sensors:
            result["sensors"][entity_id] = {
                "type": sensors[entity_id],
                "pulses": open_periods(items, start, end),
            }
        else:
            result["alarms"][entity_id] = state_periods(items, start)
    return result
