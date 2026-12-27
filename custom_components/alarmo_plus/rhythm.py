"""Learn how often the devices behind the Alarmo sensors report.

Same idea as the Pulse integration: every message of a device (any of its
entities) is a sign of life. The typical gap between two messages is learned
from the last reports and a device that stays silent much longer than usual is
flagged. Nothing is ever sent to the devices.
"""

import time
import logging
import statistics

from homeassistant.core import Event, HomeAssistant, callback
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


class RhythmTracker:
    """Remember when each device was last heard and how often it talks."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the tracker."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._last: dict[str, float] = {}
        self._gaps: dict[str, list[float]] = {}
        self._since: dict[str, float] = {}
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

    @callback
    def async_start(self) -> None:
        """Listen to the reports of the tracked entities."""
        self._started = time.time()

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
        for table in (self._last, self._gaps, self._since):
            for key in [k for k in table if k not in keys]:
                del table[key]

    @callback
    def _data(self) -> dict:
        return {"last": self._last, "gaps": self._gaps, "since": self._since}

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
        self._store.async_delay_save(self._data, SAVE_DELAY)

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
