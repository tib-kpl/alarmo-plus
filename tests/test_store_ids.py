"""Entries created within the same second must keep their own id."""

from __future__ import annotations

from unittest.mock import patch

import pytest

from custom_components.alarmo_plus.store import AlarmoStorage


@pytest.mark.parametrize(
    ("create", "table", "data"),
    [
        ("async_create_area", "areas", {"name": "Maison"}),
        ("async_create_user", "users", {"name": "Marie"}),
        ("async_create_automation", "automations", {"name": "Notification"}),
        ("async_create_sensor_group", "sensor_groups", {"name": "Groupe"}),
    ],
)
async def test_same_second_creations_get_distinct_ids(
    hass, create: str, table: str, data: dict
) -> None:
    """Three entries created in one second are all kept."""
    store = AlarmoStorage(hass)
    with (
        patch("custom_components.alarmo_plus.store.time.time", return_value=1000.5),
        patch.object(store, "async_schedule_save"),
    ):
        for _ in range(3):
            getattr(store, create)(dict(data))
    assert sorted(getattr(store, table)) == ["1000", "1001", "1002"]
