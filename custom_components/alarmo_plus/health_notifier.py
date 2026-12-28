"""Notifications about the health of the Alarmo sensors.

Same choices as the Pulse integration: for each kind of problem (a sensor that
does not respond, one that needs a look, a low battery) one can choose to be
told right away, in a daily summary or not at all. Quiet hours hold the
messages back, a sensor that comes back can be announced, and a sensor that does
not respond also shows up in Settings > Repairs of Home Assistant.
"""

from __future__ import annotations

import logging
from copy import deepcopy
from typing import Any
from datetime import timedelta

from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)

from . import const
from .health import (
    STATUS_RANK,
    STATUS_FAILED,
    PROBLEM_STATUSES,
    SIGNAL_HEALTH_CHANGED,
    SIGNAL_HEALTH_UPDATED,
    describe,
)

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{const.DOMAIN}.health_notifications"
STORAGE_VERSION = 1
SAVE_DELAY = 5

TICK = timedelta(minutes=1)
SUMMARY_WINDOW = 120  # minutes in which a missed summary is still sent
MAX_LINES = 4
PHONE_PREFIX = "mobile_app_"
ISSUE_PREFIX = "sensor_failed_"
SIMULATION_ID = ISSUE_PREFIX + "simulation"
SIMULATION_SECONDS = 120
TAG_PREFIX = f"{const.DOMAIN}-health"

LEVEL_NOW = "now"
LEVEL_DAILY = "daily"
LEVEL_OFF = "off"
LEVELS = (LEVEL_NOW, LEVEL_DAILY, LEVEL_OFF)
KINDS = ("failed", "check", "battery")

DEFAULT_SETTINGS: dict[str, Any] = {
    # notify services / entities; empty = every phone with the Companion app
    "targets": [],
    "levels": {"failed": LEVEL_NOW, "check": LEVEL_DAILY, "battery": LEVEL_DAILY},
    "summary_time": "18:00",
    "quiet": {"enabled": True, "start": "22:00", "end": "07:30"},
    "recovered": True,
    "critical_alerts": False,
    "repairs": True,
    "weekly_summary": False,
    "weekly_day": 6,  # 0 = Monday
}

TEXTS = {
    "en": {
        "failed": "{name} isn't responding",
        "check": "{name} needs a look",
        "battery": "Battery low: {name}",
        "recovered": "{name} is back",
        "recovered_message": "Everything is back to normal.",
        "summary_none": "No sensor needs attention",
        "summary_none_message": "Everything is in order.",
        "summary_one": "1 sensor needs attention",
        "summary_many": "{count} sensors need attention",
        "more": "+{count} more",
        "weekly": "Weekly overview of the sensors",
        "weekly_ok": "All {total} sensors are in order.",
        "weekly_problems": "{ok} of {total} sensors are in order.",
        "simulation": "Test sensor",
        "test": "Alarmo test notification",
        "test_message": "The notifications of the sensor health work.",
    },
    "fr": {
        "failed": "{name} ne répond plus",
        "check": "{name} est à vérifier",
        "battery": "Batterie faible : {name}",
        "recovered": "{name} fonctionne à nouveau",
        "recovered_message": "Tout est revenu à la normale.",
        "summary_none": "Aucun capteur ne demande d'attention",
        "summary_none_message": "Tout est en ordre.",
        "summary_one": "1 capteur demande votre attention",
        "summary_many": "{count} capteurs demandent votre attention",
        "more": "+{count} autres",
        "weekly": "Bilan hebdomadaire des capteurs",
        "weekly_ok": "Les {total} capteurs sont en ordre.",
        "weekly_problems": "{ok} capteurs sur {total} sont en ordre.",
        "simulation": "Capteur de test",
        "test": "Notification de test d'Alarmo",
        "test_message": "Les notifications de santé des capteurs fonctionnent.",
    },
}


def settings_with_defaults(data: dict | None) -> dict:
    """Stored settings completed with the default values."""
    merged = deepcopy(DEFAULT_SETTINGS)
    for key, value in (data or {}).items():
        if key in ("levels", "quiet") and isinstance(value, dict):
            merged[key].update(value)
        elif key in merged:
            merged[key] = value
    return merged


def kind_of(result: dict) -> str:
    """Kind of problem a health result stands for."""
    if result.get("reason") == "battery_low":
        return "battery"
    return "failed" if result["status"] == STATUS_FAILED else "check"


def _minutes(value: str) -> int:
    hours, minutes = value.split(":")[:2]
    return int(hours) * 60 + int(minutes)


def in_quiet_hours(quiet: dict, now) -> bool:
    """Whether the quiet hours are on at this time (a window may span midnight)."""
    if not quiet.get("enabled"):
        return False
    start, end = _minutes(quiet["start"]), _minutes(quiet["end"])
    if start == end:
        return False
    current = now.hour * 60 + now.minute
    if start < end:
        return start <= current < end
    return current >= start or current < end


class HealthNotifier:
    """Tells when a sensor needs attention."""

    def __init__(self, hass: HomeAssistant, monitor) -> None:
        """Initialize the notifier."""
        self.hass = hass
        self.monitor = monitor
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.settings: dict = deepcopy(DEFAULT_SETTINGS)
        self._summary_day: str | None = None
        self._weekly_day: str | None = None
        # highest status already announced for a sensor
        self._announced: dict[str, int] = {}
        # messages held back by the quiet hours (the newest per key)
        self._held: dict[str, dict] = {}
        self._issues: set[str] = set()
        self._simulation_end = None
        self._unsubs: list = []

    async def async_load(self) -> None:
        """Load the settings."""
        data = await self._store.async_load() or {}
        self.settings = settings_with_defaults(data.get("settings"))
        self._summary_day = data.get("summary_day")
        self._weekly_day = data.get("weekly_day")

    @callback
    def _save(self) -> None:
        self._store.async_delay_save(
            lambda: {
                "settings": self.settings,
                "summary_day": self._summary_day,
                "weekly_day": self._weekly_day,
            },
            SAVE_DELAY,
        )

    @callback
    def async_update_settings(self, changes: dict) -> None:
        """Change (part of) the settings."""
        merged = deepcopy(self.settings)
        for key, value in changes.items():
            if key in ("levels", "quiet"):
                merged[key].update(value)
            else:
                merged[key] = value
        self.settings = merged
        self._save()
        self._sync_issues()
        async_dispatcher_send(self.hass, "alarmo_plus_update_frontend")

    @callback
    def async_start(self) -> None:
        """Start following the health of the sensors."""
        # what is wrong at startup was announced before the restart
        for result in self.monitor.devices:
            entity_id = result["entity_id"]
            if (
                result["status"] in PROBLEM_STATUSES
                and self.settings["levels"][kind_of(result)] == LEVEL_NOW
            ):
                self._announced[entity_id] = STATUS_RANK[result["status"]]
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, SIGNAL_HEALTH_CHANGED, self._async_changed
            )
        )
        self._unsubs.append(
            async_dispatcher_connect(
                self.hass, SIGNAL_HEALTH_UPDATED, self._sync_issues
            )
        )
        self._unsubs.append(
            async_track_time_interval(self.hass, self._async_tick, TICK)
        )
        self._sync_issues()

    @callback
    def async_stop(self) -> None:
        """Stop and remove the repairs."""
        while self._unsubs:
            self._unsubs.pop()()
        for entity_id in list(self._issues):
            ir.async_delete_issue(self.hass, const.DOMAIN, ISSUE_PREFIX + entity_id)
        self._issues.clear()
        self._end_simulation()

    # ----------------------------------------------------------------- texts

    @property
    def _language(self) -> str:
        return (self.hass.config.language or "en").split("-", maxsplit=1)[0]

    def _text(self, key: str, **values) -> str:
        texts = TEXTS.get(self._language, TEXTS["en"])
        return texts.get(key, TEXTS["en"][key]).format(**values)

    def _line(self, result: dict) -> str:
        reason = describe(result, self._language)
        return f"{result['name']}: {reason}" if reason else result["name"]

    # --------------------------------------------------------------- repairs

    @callback
    def _sync_issues(self) -> None:
        """Keep one repair per sensor that does not respond."""
        wanted = {}
        if self.settings["repairs"]:
            wanted = {
                r["entity_id"]: r
                for r in self.monitor.devices
                if r["status"] == STATUS_FAILED
            }
        for entity_id, result in wanted.items():
            ir.async_create_issue(
                self.hass,
                const.DOMAIN,
                ISSUE_PREFIX + entity_id,
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="sensor_failed",
                translation_placeholders={
                    "name": result["name"],
                    "reason": describe(result, self._language) or "-",
                },
            )
        for entity_id in self._issues - wanted.keys():
            ir.async_delete_issue(self.hass, const.DOMAIN, ISSUE_PREFIX + entity_id)
        self._issues = set(wanted)

    # ---------------------------------------------------------------- events

    async def _async_changed(self, entity_id: str, _before: str, result: dict) -> None:
        """A sensor changed status."""
        if result["status"] in PROBLEM_STATUSES:
            level = self.settings["levels"][kind_of(result)]
            rank = STATUS_RANK[result["status"]]
            if level != LEVEL_NOW or rank <= self._announced.get(entity_id, 0):
                return
            title = self._text(kind_of(result), name=result["name"])
            await self._deliver(
                entity_id,
                title,
                self._line(result),
                entity_id=entity_id,
                rank=rank,
                critical=bool(
                    self.settings["critical_alerts"]
                    and result["status"] == STATUS_FAILED
                ),
            )
            return
        self._held.pop(entity_id, None)
        if self._announced.pop(entity_id, None) and self.settings["recovered"]:
            await self._deliver(
                entity_id,
                self._text("recovered", name=result["name"]),
                self._text("recovered_message"),
                problem=False,
            )

    async def _async_tick(self, _now=None) -> None:
        self.monitor.rhythm.mark_alive()
        now = dt_util.now()
        if self._held and not in_quiet_hours(self.settings["quiet"], now):
            held, self._held = self._held, {}
            for message in held.values():
                await self._send(**message)
        current = now.hour * 60 + now.minute
        late = current - _minutes(self.settings["summary_time"])
        if not 0 <= late < SUMMARY_WINDOW:
            return
        today = now.date().isoformat()
        if self._summary_day != today:
            self._summary_day = today
            self._save()
            await self.async_send_summary()
        if (
            self.settings["weekly_summary"]
            and now.weekday() == self.settings["weekly_day"]
            and self._weekly_day != today
        ):
            self._weekly_day = today
            self._save()
            await self._async_send_weekly()

    # -------------------------------------------------------------- messages

    async def async_send_summary(self, force: bool = False) -> bool:
        """Send the summary of the problems that are waiting for it."""
        items = [
            r
            for r in self.monitor.problems
            if self.settings["levels"][kind_of(r)] == LEVEL_DAILY
        ]
        if not items and not force:
            return False
        if not items:
            await self._deliver(
                "summary",
                self._text("summary_none"),
                self._text("summary_none_message"),
            )
            return True
        lines = [self._line(r) for r in items[:MAX_LINES]]
        if len(items) > MAX_LINES:
            lines.append(self._text("more", count=len(items) - MAX_LINES))
        title = (
            self._text("summary_one")
            if len(items) == 1
            else self._text("summary_many", count=len(items))
        )
        await self._deliver("summary", title, "\n".join(lines))
        return True

    async def _async_send_weekly(self) -> None:
        results = self.monitor.devices
        problems = self.monitor.problems
        total = len(results)
        if not total:
            return
        lines = [
            self._text("weekly_ok", total=total)
            if not problems
            else self._text("weekly_problems", ok=total - len(problems), total=total)
        ]
        lines += [self._line(r) for r in problems[:MAX_LINES]]
        await self._deliver("weekly", self._text("weekly"), "\n".join(lines))

    async def async_simulate_problem(self) -> None:
        """Pretend a sensor does not respond: a repair and the failed message.

        Sent right away (quiet hours or not) to see what a real problem looks
        like; the repair goes away by itself after a couple of minutes.
        """
        result = {
            "name": self._text("simulation"),
            "status": STATUS_FAILED,
            "reason": "unavailable",
            "battery": None,
        }
        ir.async_create_issue(
            self.hass,
            const.DOMAIN,
            SIMULATION_ID,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="sensor_failed",
            translation_placeholders={
                "name": result["name"],
                "reason": describe(result, self._language),
            },
        )
        if self._simulation_end is not None:
            self._simulation_end()
        self._simulation_end = async_call_later(
            self.hass, SIMULATION_SECONDS, lambda _now: self._end_simulation()
        )
        await self._send(
            title=self._text("failed", name=result["name"]),
            message=self._line(result),
            tag=f"{TAG_PREFIX}-simulation",
            problem=True,
            critical=bool(self.settings["critical_alerts"]),
        )

    @callback
    def _end_simulation(self) -> None:
        if self._simulation_end is not None:
            self._simulation_end()
            self._simulation_end = None
        ir.async_delete_issue(self.hass, const.DOMAIN, SIMULATION_ID)

    async def async_send_test(self) -> None:
        """Send a test message right away, quiet hours or not."""
        await self._send(
            title=self._text("test"),
            message=self._text("test_message"),
            tag=f"{TAG_PREFIX}-test",
        )

    async def _deliver(
        self,
        key: str,
        title: str,
        message: str,
        *,
        entity_id: str | None = None,
        rank: int | None = None,
        problem: bool = True,
        critical: bool = False,
    ) -> None:
        """Send a message, or hold it back during the quiet hours."""
        entry = {
            "title": title,
            "message": message,
            "tag": f"{TAG_PREFIX}-{key}",
            "problem": problem,
            "critical": critical,
            "entity_id": entity_id,
            "rank": rank,
        }
        if not critical and in_quiet_hours(self.settings["quiet"], dt_util.now()):
            self._held[key] = entry
            return
        await self._send(**entry)

    # -------------------------------------------------------------- delivery

    def targets(self) -> list[str]:
        """The notify services (and entities) that receive the messages."""
        chosen = self.settings["targets"]
        if chosen:
            return list(chosen)
        return [
            name
            for name in self.hass.services.async_services_for_domain("notify")
            if name.startswith(PHONE_PREFIX)
        ]

    async def _send(
        self,
        title: str,
        message: str,
        tag: str,
        problem: bool = False,
        critical: bool = False,
        entity_id: str | None = None,
        rank: int | None = None,
    ) -> None:
        if entity_id and rank:
            self._announced[entity_id] = max(rank, self._announced.get(entity_id, 0))
        panel = f"/{const.DOMAIN}"
        for target in self.targets():
            try:
                if target.startswith("notify."):
                    await self.hass.services.async_call(
                        "notify",
                        "send_message",
                        {"entity_id": target, "title": title, "message": message},
                        blocking=True,
                    )
                    continue
                data: dict[str, Any] = {"title": title, "message": message}
                if target.startswith(PHONE_PREFIX):
                    data["data"] = self._phone_data(tag, panel, problem, critical)
                await self.hass.services.async_call(
                    "notify", target, data, blocking=True
                )
            except Exception as err:
                _LOGGER.warning("Could not notify %s: %s", target, err)

    @staticmethod
    def _phone_data(tag: str, url: str, problem: bool, critical: bool) -> dict:
        data: dict[str, Any] = {
            "group": TAG_PREFIX,
            "tag": tag,
            "url": url,
            "clickAction": url,
            "push": {"interruption-level": "time-sensitive" if problem else "active"},
        }
        if problem:
            data.update({"ttl": 0, "priority": "high"})
        if critical:
            data["push"]["sound"] = {"name": "default", "critical": 1, "volume": 1.0}
            data["channel"] = "alarm_stream"
        return data

    def available_targets(self) -> list[dict]:
        """Services and entities that can receive the messages."""
        found = [
            {"value": name, "name": name, "phone": name.startswith(PHONE_PREFIX)}
            for name in self.hass.services.async_services_for_domain("notify")
            if name not in ("send_message", "notify")
        ]
        for state in self.hass.states.async_all("notify"):
            found.append(
                {
                    "value": state.entity_id,
                    "name": state.attributes.get("friendly_name") or state.entity_id,
                    "phone": False,
                }
            )
        return sorted(found, key=lambda e: (not e["phone"], e["name"]))
