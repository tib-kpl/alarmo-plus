"""Journal of what the presence simulations did, shown on the home page.

The history of Home Assistant mixes the simulation with what people and
automations did, and has no colours: the simulations write their own journal.
It keeps the starts and stops of the simulations and every action they took,
bounded in days and in number of events, written to disk at most once a minute.
"""

from __future__ import annotations

import time
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from . import const

STORAGE_KEY = f"{const.DOMAIN}.presence_log"
STORAGE_VERSION = 1
SAVE_DELAY = 60
MAX_DAYS = 14
MAX_EVENTS = 5000
DAY = 86400
# without a run to show, the default window
DEFAULT_WINDOW = DAY

KIND_START = "start"
KIND_STOP = "stop"
KIND_ACTION = "action"
KIND_KEPT_ON = "kept_on"


class PresenceLog:
    """Starts, stops and actions of the presence simulations."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the journal."""
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.events: list[dict[str, Any]] = []

    async def async_load(self) -> None:
        """Load the journal."""
        data = await self._store.async_load()
        if isinstance(data, dict):
            self.events = [e for e in data.get("events", []) if isinstance(e, dict)]
        self._prune(time.time())

    async def async_delete(self) -> None:
        """Remove the journal."""
        await self._store.async_remove()

    @callback
    def async_add(self, sim_id: str, name: str, kind: str, **data: Any) -> None:
        """Write an event of a simulation."""
        now = time.time()
        self.events.append(
            {"t": round(now, 1), "sim": sim_id, "name": name, "kind": kind, **data}
        )
        self._prune(now)
        self._store.async_delay_save(lambda: {"events": self.events}, SAVE_DELAY)

    def _prune(self, now: float) -> None:
        oldest = now - MAX_DAYS * DAY
        drop = 0
        while drop < len(self.events) and self.events[drop]["t"] < oldest:
            drop += 1
        drop = max(drop, len(self.events) - MAX_EVENTS)
        if drop:
            del self.events[:drop]

    def runs(self) -> list[dict[str, Any]]:
        """The runs of the simulations, oldest first.

        A start after a restart of Home Assistant resumes the open run of its
        simulation instead of opening a new one.
        """
        runs: list[dict[str, Any]] = []
        open_runs: dict[str, dict[str, Any]] = {}
        for event in self.events:
            sim = event["sim"]
            if event["kind"] == KIND_START:
                if sim in open_runs and event.get("reason") == "ha_restart":
                    continue
                run = {
                    "sim": sim,
                    "name": event.get("name"),
                    "start": event["t"],
                    "end": None,
                    "reason": event.get("reason"),
                    "actions": 0,
                }
                runs.append(run)
                open_runs[sim] = run
            elif event["kind"] == KIND_STOP and sim in open_runs:
                run = open_runs.pop(sim)
                run["end"] = event["t"]
                run["stop_reason"] = event.get("reason")
            elif event["kind"] == KIND_ACTION and sim in open_runs:
                open_runs[sim]["actions"] += 1
        return runs

    def query(self, start: float | None = None, end: float | None = None) -> dict:
        """The runs, and the events between start and end (default: last run).

        For each entity, the last action before the window comes along, so that
        what was already on when the window starts is shown.
        """
        now = time.time()
        runs = self.runs()
        if start is None:
            if runs:
                last = runs[-1]
                start, end = last["start"], last["end"]
            else:
                start = now - DEFAULT_WINDOW
        end = end or now
        before: dict[str, dict] = {}
        events = []
        for event in self.events:
            if event["t"] < start:
                if event["kind"] == KIND_ACTION:
                    before[event["entity_id"]] = event
            elif event["t"] <= end:
                events.append(event)
        return {
            "start": start,
            "end": end,
            "now": now,
            "runs": runs,
            "before": list(before.values()),
            "events": events,
        }
