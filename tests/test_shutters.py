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
    states = states or {}
    routine.hass = SimpleNamespace(
        states=SimpleNamespace(
            get=states.get,
            async_entity_ids=lambda domain: [
                e for e in states if e.startswith(f"{domain}.")
            ],
        ),
    )
    routine._sim = SimpleNamespace(attrs={})
    routine._cfg = shutter_config(config)
    routine._plan = {}
    routine._day = True
    routine._heat_active = False
    routine._hot_count = 0
    routine._cool_count = 0
    routine._published = 0
    routine._publish = lambda: setattr(routine, "_published", routine._published + 1)
    return routine


def _state(value, **attrs):
    return SimpleNamespace(state=str(value), attributes=attrs)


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
    states = {"sensor.lux": _state(60000), "sensor.temp": _state(30)}
    routine = _routine(
        {
            "heat_enabled": True,
            "heat_position": 30,
            "open_position": 100,
            "lux_entity": "sensor.lux",
            "temp_entity": "sensor.temp",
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


def _weather(entity_id, condition, temperature, unit="°C"):
    state = _state(condition, temperature=temperature, temperature_unit=unit)
    state.entity_id = entity_id
    return state


SUN_HIGH = _state("above_horizon", elevation=55)


def test_without_sensors_the_sun_and_the_weather_decide():
    """Sunny, hot and the sun high enough: lower the shutters."""
    states = {
        "sun.sun": SUN_HIGH,
        "weather.home": _weather("weather.home", "sunny", 30),
    }
    assert _routine({}, states).hot_and_bright() is True


def test_clouds_a_low_sun_or_a_mild_day_do_not_lower_the_shutters():
    """Any of cloudy, low sun or mild temperature keeps the shutters up."""
    low = _state("above_horizon", elevation=10)
    cases = [
        {"sun.sun": SUN_HIGH, "weather.home": _weather("weather.home", "cloudy", 30)},
        {"sun.sun": low, "weather.home": _weather("weather.home", "sunny", 30)},
        {"sun.sun": SUN_HIGH, "weather.home": _weather("weather.home", "sunny", 18)},
    ]
    for states in cases:
        assert _routine({}, states).hot_and_bright() is False


def test_fahrenheit_is_converted():
    """A weather entity in Fahrenheit is compared in degrees Celsius."""
    states = {
        "sun.sun": SUN_HIGH,
        "weather.home": _weather("weather.home", "sunny", 86, "°F"),  # 30 °C
    }
    assert _routine({}, states).hot_and_bright() is True


def test_a_sensor_takes_priority_over_the_weather():
    """With a temperature sensor, the weather temperature is not used."""
    states = {
        "sun.sun": SUN_HIGH,
        "weather.home": _weather("weather.home", "sunny", 35),
        "sensor.temp": _state(15),
    }
    cfg = {"temp_entity": "sensor.temp", "temp_threshold": 26}
    assert _routine(cfg, states).hot_and_bright() is False


def test_nothing_to_measure_means_nothing_happens():
    """No sensor, no weather entity, no sun: no decision."""
    assert _routine({}, {}).hot_and_bright() is None


def test_the_chosen_weather_entity_is_used():
    """A weather entity chosen in the settings wins over the first one found."""
    states = {
        "sun.sun": SUN_HIGH,
        "weather.a": _weather("weather.a", "sunny", 15),
        "weather.b": _weather("weather.b", "sunny", 31),
    }
    assert _routine({"weather_entity": "weather.b"}, states).hot_and_bright() is True
    assert _routine({}, states).hot_and_bright() is False  # weather.a comes first


def test_a_bright_cold_day_never_lowers_the_shutters():
    """Winter sun: bright but cold, with a light sensor only, nothing happens."""
    cold = {
        "sensor.lux": _state(80000),
        "sun.sun": SUN_HIGH,
        "weather.home": _weather("weather.home", "sunny", 4),
    }
    assert _routine({"lux_entity": "sensor.lux"}, cold).hot_and_bright() is False
    assert _routine({}, cold).hot_and_bright() is False


def test_no_temperature_at_all_means_no_decision():
    """A light sensor alone cannot tell if it is hot: do not lower blindly."""
    states = {"sensor.lux": _state(80000)}
    assert _routine({"lux_entity": "sensor.lux"}, states).hot_and_bright() is None


def test_a_zero_sun_height_ignores_the_sun():
    """With 0 as minimum sun height only the weather and the temperature count."""
    states = {
        "sun.sun": _state("above_horizon", elevation=5),
        "weather.home": _weather("weather.home", "sunny", 30),
    }
    assert _routine({}, states).hot_and_bright() is False
    assert _routine({"sun_elevation_min": 0}, states).hot_and_bright() is True
