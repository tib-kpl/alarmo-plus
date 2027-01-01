"""Count the detections of the Alarmo sensors (motion seen, door opened...).

A detection is a sensor going from closed (off, closed, locked) to open (on,
open, unlocked). They are counted per window of a few hours over the last days,
like the heartbeat strip of the sensor health, to show how active each sensor
is. The past days are read once from the history of Home Assistant.
"""

import time
import logging
from datetime import timedelta

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.const import STATE_OPEN, STATE_CLOSED, EVENT_STATE_CHANGED
from homeassistant.helpers.storage import Store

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
