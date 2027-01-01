"""Learn how often the devices behind the Alarmo sensors report.

Same idea as the Pulse integration: every message of a device (any of its
entities) is a sign of life. The typical gap between two messages is learned
from the last reports and a device that stays silent much longer than usual is
flagged. Nothing is ever sent to the devices.
"""

import time
import logging
import statistics
from datetime import timedelta
from itertools import pairwise

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.const import EVENT_STATE_CHANGED, EVENT_STATE_REPORTED
from homeassistant.helpers.storage import Store

from . import const

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.rhythm"
STORAGE_VERSION = 1
SAVE_DELAY = 120

MAX_GAPS = 40
MIN_GAPS = 6  # reports needed to know a rhythm (the 7th report gives the 6th gap)
MIN_GAP_SECONDS = 10  # entities of one device report together: one message
HOUR = 3600
DAY = 24 * HOUR

# (factor of the typical gap, minimum silence in seconds) for watch/check/failed
WITH_RHYTHM = {
    "watch": (2.5, 45 * 60),
    "check": (4, 2 * HOUR),
    "failed": (8, 6 * HOUR),
}
# devices that only report when something happens have no rhythm
WITHOUT_RHYTHM = {"watch": 2 * DAY, "check": 7 * DAY}
# a rhythm slower than this is no rhythm: the device only reports on events
MAX_RHYTHM_GAP = 12 * HOUR

# heartbeat strip: reports counted per window of a few hours over the last days
STRIP_DAYS = 7
BUCKET_HOURS = 2
BUCKET_SECONDS = BUCKET_HOURS * HOUR
STRIP_BUCKETS = STRIP_DAYS * 24 // BUCKET_HOURS


class RhythmTracker:
    """Remember when each device was last heard and how often it talks."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the tracker."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._last: dict[str, float] = {}
        self._gaps: dict[str, list[float]] = {}
        self._since: dict[str, float] = {}
        # reports per window (window number -> count) and the windows in which
        # Home Assistant was running, to tell silence from downtime
        self._buckets: dict[str, dict[str, int]] = {}
        self._alive: set[int] = set()
        # devices whose past days were read from the history of Home Assistant
        # (each one once, also those added to the alarm later)
        self._backfilled: set[str] = set()
        self._backfilling = False
        self._entity_keys: dict[str, str] = {}
        self._started = time.time()
        self._unsubs: list = []

    async def async_load(self) -> None:
        """Load what was learned before."""
        data = await self._store.async_load()
        if isinstance(data, dict):
            self._last = data.get("last", {})
            self._gaps = data.get("gaps", {})
            self._since = data.get("since", {})
            self._buckets = data.get("buckets", {})
            self._alive = set(data.get("alive", []))
            self._backfilled = set(data.get("backfilled_keys", []))

    @callback
    def async_start(self) -> None:
        """Listen to the reports of the tracked entities."""
        self._started = time.time()
        self.mark_alive()

        @callback
        def _only_tracked(event_data) -> bool:
            return event_data.get("entity_id") in self._entity_keys

        for event_type in (EVENT_STATE_CHANGED, EVENT_STATE_REPORTED):
            self._unsubs.append(
                self.hass.bus.async_listen(
                    event_type, self._async_report, event_filter=_only_tracked
                )
            )

    @callback
    def async_stop(self) -> None:
        """Stop listening and save."""
        while self._unsubs:
            self._unsubs.pop()()
        self._store.async_delay_save(self._data, 0)

    @callback
    def async_set_tracked(self, entity_keys: dict[str, str]) -> None:
        """Set which entity belongs to which device key, and forget the others."""
        self._entity_keys = entity_keys
        keys = set(entity_keys.values())
        now = time.time()
        for key in keys:
            self._since.setdefault(key, now)
        for table in (self._last, self._gaps, self._since, self._buckets):
            for key in [k for k in table if k not in keys]:
                del table[key]
        self._backfilled &= keys

    @callback
    def _data(self) -> dict:
        return {
            "last": self._last,
            "gaps": self._gaps,
            "since": self._since,
            "buckets": self._buckets,
            "alive": sorted(self._alive),
            "backfilled_keys": sorted(self._backfilled),
        }

    @callback
    def mark_alive(self) -> None:
        """Note that Home Assistant is running during the current window."""
        now_bucket = int(time.time() // BUCKET_SECONDS)
        oldest = now_bucket - STRIP_BUCKETS
        self._alive = {b for b in self._alive if b > oldest}
        if now_bucket not in self._alive:
            self._alive.add(now_bucket)
            self._store.async_delay_save(self._data, SAVE_DELAY)

    def was_alive(self, bucket: int) -> bool:
        """Whether Home Assistant was running during the window."""
        return bucket in self._alive

    @callback
    def _async_report(self, event: Event) -> None:
        key = self._entity_keys.get(event.data.get("entity_id"))
        new_state = event.data.get("new_state")
        if key is None or new_state is None:
            return
        if new_state.state in ("unavailable", "unknown"):
            return  # that is not a sign of life
        now = time.time()
        last = self._last.get(key)
        if last is not None:
            gap = now - last
            if gap < MIN_GAP_SECONDS:
                return  # same message, reported by another entity of the device
            gaps = self._gaps.setdefault(key, [])
            gaps.append(round(gap))
            del gaps[:-MAX_GAPS]
        self._last[key] = now
        self._count(key, now)
        self._store.async_delay_save(self._data, SAVE_DELAY)

    def _count(self, key: str, now: float) -> None:
        buckets = self._buckets.setdefault(key, {})
        bucket = int(now // BUCKET_SECONDS)
        buckets[str(bucket)] = buckets.get(str(bucket), 0) + 1
        oldest = bucket - STRIP_BUCKETS
        for name in [b for b in buckets if int(b) <= oldest]:
            del buckets[name]

    @staticmethod
    def strip_start(now: float | None = None) -> float:
        """Start time of the first window of the strip."""
        current = int((now or time.time()) // BUCKET_SECONDS)
        return (current - STRIP_BUCKETS + 1) * BUCKET_SECONDS

    def strip(self, key: str, now: float | None = None) -> list[int | None]:
        """Reports per window over the last days, oldest first.

        None marks a window without data: before the device was followed, or
        while Home Assistant was not running (so it is not mistaken for silence).
        """
        now = now or time.time()
        current = int(now // BUCKET_SECONDS)
        first = int(self._since.get(key, now) // BUCKET_SECONDS)
        counts = self._buckets.get(key, {})
        result: list[int | None] = []
        for bucket in range(current - STRIP_BUCKETS + 1, current + 1):
            count = counts.get(str(bucket), 0)
            if count:
                result.append(count)
            elif bucket < first or (bucket not in self._alive and bucket != current):
                result.append(None)
            else:
                result.append(0)
        return result

    @property
    def needs_backfill(self) -> bool:
        """Some followed device has not had its past days read yet."""
        return not self._backfilling and bool(
            set(self._entity_keys.values()) - self._backfilled
        )

    async def async_backfill(self) -> bool:
        """Learn the past days from the history (recorder) of Home Assistant.

        Done once per device, also for a device added to the alarm later: the
        heartbeat chart and the typical gap are then known right away instead of
        after days of listening. Returns whether it changed anything.
        """
        todo = set(self._entity_keys.values()) - self._backfilled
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
            entity_keys = {e: k for e, k in self._entity_keys.items() if k in todo}
            states = await get_instance(self.hass).async_add_executor_job(
                lambda: history.get_significant_states(
                    self.hass,
                    start,
                    end,
                    list(entity_keys),
                    include_start_time_state=False,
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

        reports: dict[str, list[float]] = {}
        for entity_id, entity_states in states.items():
            key = entity_keys.get(entity_id)
            if key is None:
                continue
            reports.setdefault(key, []).extend(
                state.last_updated.timestamp()
                for state in entity_states
                if state.state not in ("unavailable", "unknown")
            )
        self._merge_history(reports, start.timestamp())
        self._backfilled |= todo
        self._store.async_delay_save(self._data, SAVE_DELAY)
        return True

    @callback
    def _merge_history(self, reports: dict[str, list[float]], start: float) -> None:
        """Add the reports found in the history to what is known.

        Only those from before the device was followed live: the later ones were
        counted as they came.
        """
        for key, stamps in reports.items():
            followed = self._since.get(key, self._started)
            kept: list[float] = []
            for stamp in sorted(stamps):
                # entities of one device report together: one message
                if not kept or stamp - kept[-1] >= MIN_GAP_SECONDS:
                    kept.append(stamp)
            if not kept:
                continue
            self._since[key] = min(self._since.get(key, start), start)
            buckets = self._buckets.setdefault(key, {})
            for stamp in kept:
                bucket = int(stamp // BUCKET_SECONDS)
                self._alive.add(bucket)  # something was recorded: HA was running
                if stamp < followed:
                    buckets[str(bucket)] = buckets.get(str(bucket), 0) + 1
            if len(self._gaps.get(key, [])) < MIN_GAPS:
                gaps = [round(b - a) for a, b in pairwise(kept)]
                self._gaps[key] = gaps[-MAX_GAPS:]
            if kept[-1] > self._last.get(key, 0):
                self._last[key] = kept[-1]

    def last_seen(self, key: str) -> float | None:
        """Timestamp of the last report of the device."""
        return self._last.get(key)

    def typical_gap(self, key: str) -> float | None:
        """Typical time between two reports, when a rhythm is known."""
        gaps = self._gaps.get(key, [])
        if len(gaps) < MIN_GAPS:
            return None
        typical = statistics.median(gaps)
        return typical if typical <= MAX_RHYTHM_GAP else None

    def evaluate(self, key: str) -> dict | None:
        """Return a result when the device has been silent for too long."""
        now = time.time()
        # the time Home Assistant itself was down is not the device's fault
        since = max(self._last.get(key) or self._since.get(key, now), self._started)
        silent_for = now - since
        typical = self.typical_gap(key)

        status = None
        if typical is not None:
            for name, (factor, minimum) in WITH_RHYTHM.items():
                if silent_for >= max(factor * typical, minimum):
                    status = name
        else:
            for name, limit in WITHOUT_RHYTHM.items():
                if silent_for >= limit:
                    status = name
        if status is None:
            return None
        return {
            "status": status,
            "reason": "silent",
            "source": "rhythm",
            "silent_for": round(silent_for),
            "typical_gap": round(typical) if typical is not None else None,
        }
