"""Tests for the shutter routine of the presence simulation."""

from types import SimpleNamespace
from datetime import UTC, datetime, timedelta

from custom_components.alarmo_plus.shutters import (
    ShutterRoutine,
    shutter_config,
    next_fixed_time,
)


def _routine(config=None, states=None):
    routine = ShutterRoutine.__new__(ShutterRoutine)
    routine.hass = SimpleNamespace(
        states=SimpleNamespace(get=(states or {}).get),
    )
    routine._cfg = shutter_config(config)
    routine._plan = {}
    routine._day = True
    routine._heat_active = False
    routine._hot_count = 0
    routine._cool_count = 0
    routine._published = 0
    routine._publish = lambda: setattr(routine, "_published", routine._published + 1)
    return routine


def _state(value):
    return SimpleNamespace(state=str(value), attributes={})


def test_defaults_are_filled_in():
    """A partial configuration gets the default values."""
    cfg = shutter_config({"enabled": True})
    assert cfg["enabled"] and cfg["open_mode"] == "sunrise"
    assert cfg["random_minutes"] == 20


def test_fixed_time_is_in_the_future():
    """The next fixed time is never in the past and is at most a day away."""
    now = datetime.now(UTC)
    nxt = next_fixed_time(None, "08:00", now)
    assert now < nxt <= now + timedelta(days=1, minutes=1)


def test_planned_time_is_randomised():
    """Planned times differ from run to run and stay in the random window."""
    routine = _routine(
        {"open_mode": "time", "open_time": "08:00", "random_minutes": 20}
    )
    now = datetime.now(UTC)
    base = routine._base_time("open", now)
    times = {routine._planned("open", now) for _ in range(30)}
    assert len(times) > 20
    for planned in times:
        assert abs((planned - base).total_seconds()) <= 20 * 60 + 150


async def test_shutters_do_not_move_at_the_same_time():
    """Every shutter gets its own delay, increasing within a run."""
    routine = _routine(
        {"entities": [f"cover.s{i}" for i in range(5)], "stagger_seconds": 30}
    )
    delays = []

    async def fake_move(cover, position, reason, delay):
        delays.append(delay)

    routine._move_later = fake_move
    await routine._move_all(0, "close")
    assert len(delays) == 5
    assert delays == sorted(delays)
    assert len(set(delays)) == 5
    assert delays[0] >= 0


def test_hot_and_bright_needs_all_configured_sensors():
    """Both the light and the temperature condition must hold when configured."""
    states = {"sensor.lux": _state(50000), "sensor.temp": _state(28)}
    cfg = {
        "lux_entity": "sensor.lux",
        "lux_threshold": 30000,
        "temp_entity": "sensor.temp",
        "temp_threshold": 26,
    }
    assert _routine(cfg, states).hot_and_bright() is True
    states["sensor.temp"] = _state(20)
    assert _routine(cfg, states).hot_and_bright() is False
    assert _routine({}, states).hot_and_bright() is None


async def test_heat_lowers_then_raises_with_hysteresis():
    """The shutters are lowered after two hot checks, raised after three cool ones."""
    states = {"sensor.lux": _state(60000)}
    routine = _routine(
        {
            "heat_enabled": True,
            "heat_position": 30,
            "open_position": 100,
            "lux_entity": "sensor.lux",
        },
        states,
    )
    moves = []

    async def fake_move_all(position, reason):
        moves.append((position, reason))

    routine._move_all = fake_move_all

    await routine._heat_check()
    assert moves == []  # one check is not enough
    await routine._heat_check()
    assert moves == [(30, "heat")]
    states["sensor.lux"] = _state(1000)
    await routine._heat_check()
    await routine._heat_check()
    assert len(moves) == 1
    await routine._heat_check()
    assert moves[-1] == (100, "heat_end")


async def test_no_heat_action_at_night():
    """Nothing happens when the shutters are closed for the night."""
    routine = _routine(
        {"heat_enabled": True, "lux_entity": "sensor.lux"},
        {"sensor.lux": _state(90000)},
    )
    routine._day = False
    moves = []

    async def fake_move_all(position, reason):
        moves.append(position)

    routine._move_all = fake_move_all
    await routine._heat_check()
    await routine._heat_check()
    assert moves == []


def test_shutters_do_not_restore_by_default():
    """Restoring the lamps does not move the shutters back unless asked."""
    assert shutter_config({"enabled": True})["restore"] is False
    assert shutter_config({"restore": True})["restore"] is True
