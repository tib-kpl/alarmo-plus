"""Compatibility with, and migration from, the original Alarmo integration."""

import json
import logging
from copy import deepcopy
from pathlib import Path

from homeassistant.core import HomeAssistant, SupportsResponse, callback
from homeassistant.util.yaml import load_yaml_dict
from homeassistant.helpers.service import async_set_service_schema
from homeassistant.helpers.storage import Store

from . import const
from .store import STORAGE_VERSION_MAJOR, STORAGE_VERSION_MINOR, MigratableStore

_LOGGER = logging.getLogger(__name__)

LEGACY_DOMAIN = "alarmo"
LEGACY_STORAGE_KEY = "alarmo.storage"
BACKUP_STORAGE_KEY = f"{const.DOMAIN}.import_backup"
LEGACY_SERVICES = (
    const.SERVICE_ARM,
    const.SERVICE_DISARM,
    const.SERVICE_SKIP_DELAY,
    const.SERVICE_ENABLE_USER,
    const.SERVICE_DISABLE_USER,
)


@callback
def async_register_legacy_services(hass: HomeAssistant) -> list[str]:
    """Keep `alarmo.arm`, `alarmo.disarm`... working by forwarding them.

    Existing automations and scripts call the services of the original domain.
    The aliases are only created while the original integration does not provide
    them itself.
    """

    def _forwarder(name: str):
        async def _forward(call):
            return await hass.services.async_call(
                const.DOMAIN,
                name,
                dict(call.data),
                blocking=True,
                context=call.context,
                return_response=call.return_response,
            )

        return _forward

    registered = []
    for name in LEGACY_SERVICES:
        if not hass.services.has_service(LEGACY_DOMAIN, name):
            hass.services.async_register(
                LEGACY_DOMAIN,
                name,
                _forwarder(name),
                supports_response=SupportsResponse.OPTIONAL
                if name == const.SERVICE_ARM
                else SupportsResponse.NONE,
            )
            registered.append(name)
    return registered


async def async_describe_legacy_services(hass: HomeAssistant, names: list[str]) -> None:
    """Give the aliases the description of the service they forward to.

    Without one, Home Assistant looks for the services.yaml of an "alarmo"
    integration that is no longer installed and logs an error each time it
    lists the services (the frontend does so when it loads).
    """
    if not names:
        return
    folder = Path(__file__).parent

    def _load() -> tuple[dict, dict]:
        services = load_yaml_dict(str(folder / "services.yaml"))
        strings = json.loads((folder / "translations" / "en.json").read_text())
        return services, strings.get("services", {})

    services, strings = await hass.async_add_executor_job(_load)
    for name in names:
        text = strings.get(name, {})
        fields = deepcopy((services.get(name) or {}).get("fields") or {})
        for key, field in fields.items():
            field.update(text.get("fields", {}).get(key, {}))
        async_set_service_schema(
            hass,
            LEGACY_DOMAIN,
            name,
            {
                "name": f"{text.get('name', name)} (Alarmo Plus)",
                "description": (
                    f"{text.get('description', '')} "
                    f"Alias of {const.DOMAIN}.{name}, for existing automations."
                ).strip(),
                "fields": fields,
            },
        )


async def _async_load_legacy_data(hass: HomeAssistant) -> dict | None:
    store = MigratableStore(
        hass,
        STORAGE_VERSION_MAJOR,
        LEGACY_STORAGE_KEY,
        minor_version=STORAGE_VERSION_MINOR,
    )
    data = await store.async_load()
    return data if isinstance(data, dict) and data.get("areas") else None


async def async_legacy_available(hass: HomeAssistant) -> bool:
    """Whether there is an original Alarmo configuration left to import.

    Once an import was done (a backup exists) and the original entry is gone,
    a leftover `alarmo.storage` file does not count anymore.
    """
    if hass.config_entries.async_entries(LEGACY_DOMAIN):
        return True
    if await Store(hass, 1, BACKUP_STORAGE_KEY).async_load() is not None:
        return False
    return await _async_load_legacy_data(hass) is not None


async def async_import_alarmo(hass: HomeAssistant, remove_old: bool = True) -> dict:
    """Copy the original Alarmo configuration into Alarmo Plus.

    The original entry is removed afterwards (so that its entity ids can be
    reused) and a copy of the imported data is kept in
    `.storage/alarmo_plus.import_backup`.
    """
    data = await _async_load_legacy_data(hass)
    if data is None:
        return {"success": False, "error": "No Alarmo configuration found."}

    await Store(hass, 1, BACKUP_STORAGE_KEY).async_save(data)

    coordinator = hass.data[const.DOMAIN]["coordinator"]
    await coordinator.store.async_import(data)

    removed = 0
    if remove_old:
        for entry in hass.config_entries.async_entries(LEGACY_DOMAIN):
            await hass.config_entries.async_remove(entry.entry_id)
            removed += 1

    if remove_old:
        # the data now lives in Alarmo Plus (and in the backup): drop the leftover
        await MigratableStore(
            hass,
            STORAGE_VERSION_MAJOR,
            LEGACY_STORAGE_KEY,
            minor_version=STORAGE_VERSION_MINOR,
        ).async_remove()

    # reload so that the entities are rebuilt from the imported areas
    hass.async_create_task(hass.config_entries.async_reload(coordinator.entry.entry_id))
    return {
        "success": True,
        "areas": len(data.get("areas", [])),
        "sensors": len(data.get("sensors", [])),
        "users": len(data.get("users", [])),
        "automations": len(data.get("automations", [])),
        "removed": removed,
    }
