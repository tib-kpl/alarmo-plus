"""Electric shutters during a presence simulation.

Opens the shutters in the morning and closes them in the evening (around sunrise
and sunset, or at fixed times), never at exactly the same time two days in a row
and never all at once, like a person would do it. On hot and bright days they
can also be lowered to a given position and raised again afterwards.
"""

from __future__ import annotations

import random
import asyncio
import logging
from datetime import UTC, datetime, timedelta

from homeassistant.core import Context
from homeassistant.util import dt as dt_util
from homeassistant.helpers.sun import get_astral_event_next

from . import const

_LOGGER = logging.getLogger(__name__)

DEFAULT_SHUTTERS = {
    "enabled": False,
    "entities": [],
    "open_mode": "sunrise",  # or "time"
    "open_offset": 15,  # minutes after sunrise
    "open_time": "08:00",
    "close_mode": "sunset",  # or "time"
    "close_offset": 15,  # minutes after sunset
    "close_time": "21:00",
    # put the shutters back where they were when the simulation stops
    "restore": False,
    "random_minutes": 20,  # +/- on every open/close time
    "stagger_seconds": 30,  # shutters follow each other within this delay
    "open_position": 100,
    "closed_position": 0,
    "heat_enabled": False,
    "heat_position": 30,
    "lux_entity": "",
    "lux_threshold": 30000,
    "temp_entity": "",
    "temp_threshold": 26,
    # without sensors: the weather entity (empty = the first one found, usually
    # the one of the home location) and the sun, whose position Home Assistant
    # computes from the location of the home
    "weather_entity": "",
    "sun_elevation_min": 25,
}
SUNNY_CONDITIONS = ("sunny", "partlycloudy", "windy")

HEAT_CHECK_SECONDS = 300
HEAT_CONFIRMATIONS_ON = 2  # consecutive checks before lowering
HEAT_CONFIRMATIONS_OFF = 3  # consecutive checks before raising again
POSITION_TOLERANCE = 3
MIN_STAGGER_GAP = 2


def shutter_config(config: dict | None) -> dict:
    """Configuration with the defaults filled in."""
    return {**DEFAULT_SHUTTERS, **(config or {})}


def _parse_time(value: str) -> tuple[int, int]:
    try:
        hour, minute = str(value).split(":")[:2]
        return int(hour) % 24, int(minute) % 60
    except (ValueError, AttributeError):
        return 8, 0


def next_fixed_time(hass, value: str, after: datetime) -> datetime:
    """Next local occurrence of HH:MM after `after` (UTC)."""
    hour, minute = _parse_time(value)
    local = dt_util.as_local(after)
    candidate = local.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if candidate <= local:
        candidate += timedelta(days=1)
    return candidate.astimezone(UTC)


class ShutterRoutine:
    """Runs the shutter schedule of one presence simulation run."""

    def __init__(self, manager, sim, run_id: int) -> None:
        """Initialize the routine."""
        self.hass = manager.hass
        self._manager = manager
        self._sim = sim
        self._run_id = run_id
        self._cfg = shutter_config(sim.config.get("shutters"))
        self._plan: dict[str, datetime] = {}
        self._day = True
        self._heat_active = False
        self._hot_count = 0
        self._cool_count = 0

    # ------------------------------------------------------------ planning

    def _base_time(self, kind: str, after: datetime) -> datetime:
        cfg = self._cfg
        if cfg[f"{kind}_mode"] == "time":
            return next_fixed_time(self.hass, cfg[f"{kind}_time"], after)
        event = "sunrise" if kind == "open" else "sunset"
        offset = timedelta(minutes=int(cfg[f"{kind}_offset"]))
        found = get_astral_event_next(self.hass, event, after, offset=offset)
        return found or after + timedelta(days=1)

    def _planned(self, kind: str, after: datetime) -> datetime:
        """A time with a random shift, so that it is never the same two days."""
        base = self._base_time(kind, after)
        spread = int(self._cfg["random_minutes"])
        shifted = base + timedelta(minutes=random.uniform(-spread, spread))
        if shifted <= after + timedelta(seconds=30):
            shifted = after + timedelta(seconds=30 + random.uniform(0, 120))
        return shifted

    def _replan(self, kind: str, after: datetime | None = None) -> None:
        self._plan[kind] = self._planned(kind, after or dt_util.utcnow())

    # --------------------------------------------------------------- moving

    def _current(self) -> bool:
        return self._sim.is_current(self._run_id)

    def _covers(self) -> list[str]:
        return [c for c in self._cfg["entities"] if c.startswith("cover.")]

    async def _move_all(self, position: int, reason: str) -> None:
        """Move every shutter, one after the other with a random delay."""
        covers = self._covers()
        random.shuffle(covers)
        stagger = max(int(self._cfg["stagger_seconds"]), 0)
        delay = 0.0
        tasks = []
        for cover in covers:
            tasks.append(self._move_later(cover, position, reason, delay))
            delay += random.uniform(MIN_STAGGER_GAP, max(stagger, MIN_STAGGER_GAP))
            if stagger == 0:
                delay = 0.0
        if tasks:
            await asyncio.gather(*tasks)

    async def _move_later(self, cover: str, position: int, reason: str, delay: float):
        if delay:
            await asyncio.sleep(delay)
        if not self._current():
            return
        state = self.hass.states.get(cover)
        if state is None or state.state in ("unavailable", "unknown"):
            return
        has_position = "current_position" in state.attributes
        if has_position:
            current = state.attributes.get("current_position")
            if (
                current is not None
                and abs(int(current) - position) <= POSITION_TOLERANCE
            ):
                return
            service, data = "set_cover_position", {"position": position}
        elif reason == "heat":
            return  # partial positions need a shutter that reports its position
        elif position >= 50:
            if state.state in ("open", "opening"):
                return
            service, data = "open_cover", {}
        else:
            if state.state in ("closed", "closing"):
                return
            service, data = "close_cover", {}
        await self.hass.services.async_call(
            "cover",
            service,
            data,
            blocking=False,
            target={"entity_id": cover},
            context=Context(),
        )
        event = {
            "entity_id": cover,
            "service": f"cover.{service}",
            "service_data": data,
            "simulation": self._sim.config["name"],
            "reason": reason,
        }
        log = getattr(self._manager, "log", None)
        if log is not None:
            log.async_add(
                self._sim.simulation_id,
                self._sim.config["name"],
                "action",
                entity_id=cover,
                service=f"cover.{service}",
                data=dict(data),
                reason=reason,
            )
        self._sim.attrs["last_event"] = {
            "datetime": self._sim.format_dt(datetime.now(UTC)),
            "entity_id": cover,
            "service": f"cover.{service}",
        }
        self._sim.notify()
        self.hass.bus.async_fire(f"{const.DOMAIN}_presence_change", event)

    # ----------------------------------------------------------------- heat

    def _number(self, entity_id: str) -> float | None:
        state = self.hass.states.get(entity_id) if entity_id else None
        try:
            return float(state.state)
        except (AttributeError, TypeError, ValueError):
            return None

    def _weather_state(self):
        """The weather entity to use: the chosen one, else the first available."""
        cfg = self._cfg
        if cfg["weather_entity"]:
            state = self.hass.states.get(cfg["weather_entity"])
            return (
                state
                if state and state.state not in ("unavailable", "unknown")
                else None
            )
        try:
            candidates = sorted(self.hass.states.async_entity_ids("weather"))
        except AttributeError:
            return None
        for entity_id in candidates:
            state = self.hass.states.get(entity_id)
            if state and state.state not in ("unavailable", "unknown"):
                return state
        return None

    @staticmethod
    def _weather_temperature(state) -> float | None:
        try:
            value = float(state.attributes.get("temperature"))
        except (AttributeError, TypeError, ValueError):
            return None
        if state.attributes.get("temperature_unit") in ("°F", "F"):
            value = (value - 32) * 5 / 9
        return value

    def heat_status(self) -> dict | None:
        """What is measured, and where it comes from.

        The temperature is always required, so that the shutters are never
        lowered on a cold sunny day: it comes from the temperature sensor, or else
        from the weather. Brightness comes from the light sensor, or else from the
        sun (its height is computed by Home Assistant for the location of the home;
        0 ignores it) together with a sunny weather.
        Returns None when no temperature can be known.
        """
        cfg = self._cfg
        weather = self._weather_state()
        sources = []

        if cfg["temp_entity"]:
            value = self._number(cfg["temp_entity"])
            sources.append("temp_sensor")
        elif weather is not None:
            value = self._weather_temperature(weather)
            sources.append("weather")
        else:
            return None  # no temperature at all: never lower blindly
        hot = value is not None and value >= float(cfg["temp_threshold"])

        if cfg["lux_entity"]:
            lux = self._number(cfg["lux_entity"])
            bright = lux is not None and lux >= float(cfg["lux_threshold"])
            sources.append("lux_sensor")
        else:
            sun = self.hass.states.get("sun.sun")
            try:
                elevation = float(sun.attributes.get("elevation"))
            except (AttributeError, TypeError, ValueError):
                elevation = None
            minimum = float(cfg["sun_elevation_min"])
            high_enough = minimum <= 0 or (
                elevation is not None and elevation >= minimum
            )
            sunny = weather is None or weather.state in SUNNY_CONDITIONS
            bright = high_enough and sunny
            sources.append("sun")
        return {
            "bright": bright,
            "hot": hot,
            "temperature": value,
            "sources": sources,
            "weather": weather.entity_id if weather else None,
        }

    def hot_and_bright(self) -> bool | None:
        """True when it is bright and hot; None when nothing can be measured."""
        status = self.heat_status()
        if status is None:
            return None
        self._sim.attrs["shutters_heat_check"] = {
            "bright": status["bright"],
            "hot": status["hot"],
            "temperature": status["temperature"],
            "weather": status["weather"],
        }
        return status["bright"] and status["hot"]

    async def _heat_check(self) -> None:
        if not self._cfg["heat_enabled"] or not self._day:
            return
        hot = self.hot_and_bright()
        if hot is None:
            return
        if hot:
            self._hot_count += 1
            self._cool_count = 0
            if not self._heat_active and self._hot_count >= HEAT_CONFIRMATIONS_ON:
                self._heat_active = True
                self._publish()
                await self._move_all(int(self._cfg["heat_position"]), "heat")
        else:
            self._cool_count += 1
            self._hot_count = 0
            if self._heat_active and self._cool_count >= HEAT_CONFIRMATIONS_OFF:
                self._heat_active = False
                self._publish()
                await self._move_all(int(self._cfg["open_position"]), "heat_end")

    # ------------------------------------------------------------- the loop

    def _publish(self) -> None:
        if self._plan:
            kind, when = min(self._plan.items(), key=lambda item: item[1])
            self._sim.attrs["shutters_next"] = {
                "action": kind,
                "datetime": self._sim.format_dt(when),
            }
        self._sim.attrs["shutters_heat_active"] = self._heat_active
        self._sim.notify()

    async def run(self) -> None:
        """Follow the schedule until the simulation is stopped or restarted."""
        try:
            self._replan("open")
            self._replan("close")
            # the next event tells whether it is day (close is next) or night
            self._day = self._plan["close"] < self._plan["open"]
            self._publish()
            await self._move_all(
                int(
                    self._cfg["open_position"]
                    if self._day
                    else self._cfg["closed_position"]
                ),
                "open" if self._day else "close",
            )
            last_heat = 0.0
            while self._current():
                kind, when = min(self._plan.items(), key=lambda item: item[1])
                left = (when - dt_util.utcnow()).total_seconds()
                if left > 0:
                    await asyncio.sleep(min(left, 30))
                    if (
                        asyncio.get_running_loop().time() - last_heat
                        >= HEAT_CHECK_SECONDS
                    ):
                        last_heat = asyncio.get_running_loop().time()
                        if self._current():
                            await self._heat_check()
                    continue
                if not self._current():
                    return
                if kind == "open":
                    self._day = True
                    self._heat_active = False
                    self._hot_count = self._cool_count = 0
                    position = int(self._cfg["open_position"])
                else:
                    self._day = False
                    self._heat_active = False
                    position = int(self._cfg["closed_position"])
                # the next one is tomorrow's, whatever the random shift of today's
                self._replan(kind, dt_util.utcnow() + timedelta(hours=6))
                self._publish()
                await self._move_all(position, kind)
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Shutter routine of %s failed", self._sim.config["name"])
