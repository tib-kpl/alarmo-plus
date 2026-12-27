"""Choose which recorded day is replayed on a given day of the simulation.

Replaying "the same day a week ago" makes every Thursday look exactly like the
previous Thursday, forever. Instead, each simulated day is drawn at random from
the recorded days: a working day looks like another working day and a weekend
day like another weekend day, but not necessarily the same weekday, and the
same recorded day is not used twice in a row.
"""

from __future__ import annotations

import random
from datetime import UTC, date, datetime, timedelta

from homeassistant.util import dt as dt_util

MIN_DAYS = 3
RECENT_MEMORY = 3


def local_date(moment: datetime) -> date:
    """Calendar day of a moment in the local time zone."""
    return dt_util.as_local(moment).date()


def complete_days(start: datetime, end: datetime) -> list[date]:
    """Days of a history window that are recorded from midnight to midnight."""
    first = local_date(start) + timedelta(days=1)
    last = local_date(end) - timedelta(days=1)
    days = []
    day = first
    while day <= last:
        days.append(day)
        day += timedelta(days=1)
    return days


def local_midnight(day: date) -> datetime:
    """Start of a local day, as a UTC moment."""
    start = dt_util.start_of_local_day(day)
    return start.astimezone(UTC)


def target_on_day(moment: datetime, day: date) -> datetime:
    """The same local time of the day as `moment`, on another day (UTC)."""
    local = dt_util.as_local(moment)
    shifted = local.replace(year=day.year, month=day.month, day=day.day)
    return shifted.astimezone(UTC)


def group_by_day(states: list) -> dict[date, list]:
    """Recorded states of one entity, grouped by local day."""
    grouped: dict[date, list] = {}
    for state in states:
        grouped.setdefault(local_date(state.last_updated), []).append(state)
    return grouped


def state_before_day(states: list, day: date):
    """The state an entity had at the start of a recorded day."""
    previous = None
    for state in states:
        if local_date(state.last_updated) >= day:
            break
        previous = state
    return previous


class DayPicker:
    """Draws, once per simulated day, the recorded day that is replayed."""

    def __init__(self, days: list[date], same_day_type: bool = True) -> None:
        """Initialize with the recorded days to choose from."""
        self.days = days
        self.same_day_type = same_day_type
        self._plan: dict[date, date] = {}
        self._recent: list[date] = []

    @staticmethod
    def _weekend(day: date) -> bool:
        return day.weekday() >= 5

    def source_for(self, day: date) -> date:
        """The recorded day to replay on `day` (always the same for a given day)."""
        if day in self._plan:
            return self._plan[day]
        candidates = self.days
        if self.same_day_type:
            same = [d for d in self.days if self._weekend(d) == self._weekend(day)]
            candidates = same or self.days
        # not one of the days that were just used, when there is a choice
        memory = self._recent[-min(RECENT_MEMORY, max(len(candidates) - 1, 0)) :]
        fresh = [d for d in candidates if d not in memory] or candidates
        choice = random.choice(fresh)
        self._recent.append(choice)
        del self._recent[:-RECENT_MEMORY]
        self._plan[day] = choice
        # forget old plans
        for old in [d for d in self._plan if d < day - timedelta(days=3)]:
            del self._plan[old]
        return choice
