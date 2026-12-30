"""Tests for the journal of what the presence simulations did."""

from types import SimpleNamespace
from unittest.mock import patch

from custom_components.alarmo_plus.presence import HistoryState, PresenceManager
from custom_components.alarmo_plus.presence_log import (
    DAY,
    MAX_DAYS,
    MAX_EVENTS,
    PresenceLog,
)


class FakeStore:
    """Counts the delayed saves."""

    def __init__(self):
        """Nothing saved yet."""
        self.saves = 0

    def async_delay_save(self, data_func, delay):
        """Record a save."""
        self.saves += 1


def _log():
    log = PresenceLog.__new__(PresenceLog)
    log._store = FakeStore()
    log.events = []
    return log


def _at(log, when, *args, **kwargs):
    with patch(
        "custom_components.alarmo_plus.presence_log.time.time", return_value=when
    ):
        log.async_add(*args, **kwargs)


T0 = 1_800_000_000.0


def test_runs_with_their_actions():
    """A run goes from a start to a stop; a restart of HA resumes it."""
    log = _log()
    _at(log, T0, "s1", "Maison", "start", reason="mode")
    _at(
        log,
        T0 + 60,
        "s1",
        "Maison",
        "action",
        entity_id="light.a",
        service="light.turn_on",
        data={},
    )
    _at(log, T0 + 100, "s1", "Maison", "start", reason="ha_restart")
    _at(
        log,
        T0 + 200,
        "s1",
        "Maison",
        "action",
        entity_id="light.a",
        service="light.turn_off",
        data={},
    )
    _at(log, T0 + 300, "s1", "Maison", "stop", reason="mode")
    _at(log, T0 + 400, "s1", "Maison", "start", reason="manual")
    runs = log.runs()
    assert len(runs) == 2
    assert runs[0]["start"] == T0
    assert runs[0]["end"] == T0 + 300
    assert runs[0]["actions"] == 2
    assert runs[0]["stop_reason"] == "mode"
    assert runs[1]["end"] is None
    assert runs[1]["reason"] == "manual"


def test_query_defaults_to_the_last_run_with_the_state_before():
    """The last action of each entity before the window comes along."""
    log = _log()
    _at(log, T0, "s1", "Maison", "start", reason="manual")
    _at(
        log,
        T0 + 10,
        "s1",
        "Maison",
        "action",
        entity_id="light.a",
        service="light.turn_on",
        data={"rgb_color": [1, 2, 3]},
    )
    _at(log, T0 + 20, "s1", "Maison", "stop", reason="manual")
    _at(log, T0 + 100, "s1", "Maison", "start", reason="manual")
    _at(
        log,
        T0 + 110,
        "s1",
        "Maison",
        "action",
        entity_id="light.b",
        service="light.turn_on",
        data={},
    )
    with patch(
        "custom_components.alarmo_plus.presence_log.time.time", return_value=T0 + 200
    ):
        result = log.query()
    assert result["start"] == T0 + 100
    assert result["end"] == T0 + 200  # still running: until now
    assert [e["kind"] for e in result["events"]] == ["start", "action"]
    assert result["before"][0]["entity_id"] == "light.a"
    assert len(result["runs"]) == 2


def test_journal_is_bounded_in_days_and_events():
    """Old events and events over the maximum are dropped."""
    log = _log()
    _at(log, T0, "s1", "Maison", "start", reason="manual")
    for i in range(MAX_EVENTS + 10):
        _at(
            log,
            T0 + MAX_DAYS * DAY + 1 + i,
            "s1",
            "Maison",
            "action",
            entity_id="light.a",
            service="light.turn_on",
            data={},
        )
    assert len(log.events) == MAX_EVENTS
    assert all(e["kind"] == "action" for e in log.events)


async def test_actions_of_a_simulation_are_written():
    """What the simulation does, and a lamp it leaves on, go to the journal."""

    class Controller:
        async def update_entity(self, entity_id, state, unavailable_as_off, brightness):
            return {
                "entity_id": entity_id,
                "service": f"light.turn_{state.state}",
                "service_data": {"brightness": 10} if state.state == "on" else {},
            }

    states = {"light.a": SimpleNamespace(state="on", attributes={})}
    manager = PresenceManager.__new__(PresenceManager)
    manager.hass = SimpleNamespace(
        states=SimpleNamespace(get=states.get),
        data={},
        bus=SimpleNamespace(async_fire=lambda *a, **k: None),
    )
    manager._controller = Controller()
    manager.log = _log()
    manager.is_dark = lambda sim: True
    sim = SimpleNamespace(
        simulation_id="s1",
        config={"name": "Maison", "keep_on_entities": ["light.a"]},
        get=lambda key: None,
        attrs={},
        notify=lambda: None,
        format_dt=lambda dt: dt.isoformat(),
    )
    apply = manager._make_apply(sim, "light.a")
    lit = HistoryState("on", {"brightness": 10, "color_mode": "brightness"}, None)
    await apply(lit, True)
    await apply(HistoryState("off", {}, None), True)  # dark and on: left on
    kinds = [(e["kind"], e.get("service")) for e in manager.log.events]
    assert kinds == [("action", "light.turn_on"), ("kept_on", None)]
    assert manager.log.events[0]["data"] == {"brightness": 10}
