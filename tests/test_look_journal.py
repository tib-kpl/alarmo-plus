"""Tests for the journal of the brightness and colour of the simulated lamps."""

from types import SimpleNamespace
from datetime import UTC, datetime, timedelta

from custom_components.alarmo_plus.presence import (
    LOOKS_PER_DAY,
    LookJournal,
    HistoryState,
    _remove_redundant,
)

T0 = datetime(2026, 12, 20, 18, 0, tzinfo=UTC)


class FakeStore:
    """Counts the delayed saves."""

    def __init__(self):
        """Nothing saved yet."""
        self.saves = 0

    def async_delay_save(self, data_func, delay):
        """Record a save."""
        self.saves += 1


def _journal(busy=()):
    journal = LookJournal.__new__(LookJournal)
    journal._store = FakeStore()
    journal.looks = {}
    journal.days = {"light.a": 14}
    journal._is_busy = lambda entity_id: entity_id in busy
    return journal


def _on(when, **attrs):
    return SimpleNamespace(state="on", attributes=attrs, last_updated=when)


def test_only_changes_of_followed_lamps_are_written():
    """Same look twice, off, unknown lamp or busy lamp: nothing written."""
    journal = _journal(busy={"light.busy"})
    journal.days["light.busy"] = 14
    warm = {"brightness": 80, "color_mode": "color_temp", "color_temp_kelvin": 2700}
    journal.async_record("light.a", _on(T0, **warm))
    journal.async_record("light.a", _on(T0 + timedelta(minutes=1), **warm))
    journal.async_record("light.a", SimpleNamespace(state="off", attributes={}))
    journal.async_record("light.other", _on(T0, **warm))
    journal.async_record("light.busy", _on(T0, **warm))
    assert journal.looks == {
        "light.a": [[T0.isoformat(), {"brightness": 80, "color_temp_kelvin": 2700}]]
    }
    assert journal._store.saves == 1


def test_a_lamp_keeps_at_most_a_number_of_changes_per_day():
    """However often it changes, the journal of a lamp stays bounded."""
    journal = _journal()
    journal.days["light.a"] = 1
    for i in range(LOOKS_PER_DAY + 30):
        journal.async_record("light.a", _on(T0 + timedelta(seconds=i), brightness=i))
    rows = journal.looks["light.a"]
    assert len(rows) == LOOKS_PER_DAY
    assert rows[-1][1] == {"brightness": LOOKS_PER_DAY + 29}


def test_old_changes_and_lamps_of_no_simulation_are_removed():
    """The last change before the limit stays: it still applies after it."""
    journal = _journal()
    journal.looks = {
        "light.a": [
            [(T0 - timedelta(days=20)).isoformat(), {"brightness": 1}],
            [(T0 - timedelta(days=16)).isoformat(), {"brightness": 2}],
            [(T0 - timedelta(days=2)).isoformat(), {"brightness": 3}],
        ],
        "light.gone": [[T0.isoformat(), {"brightness": 9}]],
    }
    journal.async_set_lamps({"light.a": 14}, T0)
    assert [row[1]["brightness"] for row in journal.looks["light.a"]] == [2, 3]
    assert "light.gone" not in journal.looks


def test_history_gets_the_colours_back():
    """A recorded 'on' takes its look, a change while on becomes a state."""
    journal = _journal()
    journal.looks = {
        "light.a": [
            [(T0 + timedelta(seconds=1)).isoformat(), {"rgb_color": [255, 200, 0]}],
            [(T0 + timedelta(minutes=30)).isoformat(), {"rgb_color": [0, 0, 255]}],
            # while off (recorded below): not replayed
            [(T0 + timedelta(hours=3)).isoformat(), {"rgb_color": [9, 9, 9]}],
        ]
    }
    history = {
        "light.a": [
            HistoryState("on", {"friendly_name": "lamp"}, T0),
            HistoryState("off", {"friendly_name": "lamp"}, T0 + timedelta(hours=2)),
        ],
        "switch.b": [HistoryState("on", {}, T0)],
    }
    result = journal.enrich(history)
    states = result["light.a"]
    assert [s.state for s in states] == ["on", "on", "off"]
    assert states[0].attributes["rgb_color"] == [255, 200, 0]
    assert states[0].attributes["color_mode"] == "rgb"
    assert states[1].last_updated == T0 + timedelta(minutes=30)
    assert states[1].attributes["rgb_color"] == [0, 0, 255]
    assert result["switch.b"] is history["switch.b"]


def test_enriching_twice_adds_nothing():
    """A saved history (snapshot) is enriched again when it is replayed."""
    journal = _journal()
    journal.looks = {
        "light.a": [
            [T0.isoformat(), {"brightness": 50}],
            [(T0 + timedelta(minutes=10)).isoformat(), {"brightness": 200}],
        ]
    }
    history = {"light.a": [HistoryState("on", {}, T0)]}
    once = _remove_redundant(journal.enrich(history))
    twice = _remove_redundant(journal.enrich(once))
    assert len(once["light.a"]) == 2
    assert [s.attributes for s in twice["light.a"]] == [
        s.attributes for s in once["light.a"]
    ]


def test_changes_after_the_end_of_the_history_are_left_out():
    """With a fixed history end, later changes do not belong to it."""
    journal = _journal()
    journal.looks = {
        "light.a": [[(T0 + timedelta(hours=1)).isoformat(), {"brightness": 10}]]
    }
    history = {"light.a": [HistoryState("on", {}, T0)]}
    result = journal.enrich(history, T0 + timedelta(minutes=30))
    assert len(result["light.a"]) == 1


def test_stats_of_a_simulation():
    """Number of changes and size for the lamps of a simulation."""
    journal = _journal()
    journal.looks = {"light.a": [[T0.isoformat(), {"brightness": 10}]]}
    stats = journal.stats(["light.a", "light.b"])
    assert stats["entries"] == 1
    assert stats["bytes"] > 0
    assert journal.stats([]) == {"entries": 0, "bytes": 0}
