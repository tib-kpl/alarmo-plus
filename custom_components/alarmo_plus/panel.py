"""Panel registration for Alarmo integration."""

import os
import logging

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig

from .const import (
    DOMAIN,
    VERSION,
    PANEL_URL,
    PANEL_ICON,
    PANEL_NAME,
    PANEL_TITLE,
    PANEL_FOLDER,
    PANEL_FILENAME,
    CUSTOM_COMPONENTS,
    INTEGRATION_FOLDER,
)

_LOGGER = logging.getLogger(__name__)

STATIC_FLAG = f"{DOMAIN}_static_registered"


async def async_register_panel(hass):
    """Register the panel."""
    root_dir = os.path.join(hass.config.path(CUSTOM_COMPONENTS), INTEGRATION_FOLDER)
    panel_dir = os.path.join(root_dir, PANEL_FOLDER)
    view_url = os.path.join(panel_dir, PANEL_FILENAME)

    try:
        cache_bust = int(os.path.getmtime(view_url))
    except OSError:
        cache_bust = 0

    if not hass.data.get(STATIC_FLAG):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(PANEL_URL, view_url, cache_headers=False)]
        )
        hass.data[STATIC_FLAG] = True

    coordinator = hass.data.get(DOMAIN, {}).get("coordinator")
    panel_users = (
        coordinator.store.async_get_config().get("panel_users", [])
        if coordinator
        else []
    )

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_NAME,
        frontend_url_path=DOMAIN,
        module_url=f"{PANEL_URL}?v={VERSION}&m={cache_bust}",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        # the API enforces who may really use it; the sidebar entry is only shown
        # to everybody when non-admin users were granted access
        require_admin=not panel_users,
        config={},
        config_panel_domain=DOMAIN,
    )


def async_unregister_panel(hass):
    """Unregister the panel."""
    frontend.async_remove_panel(hass, DOMAIN)
    _LOGGER.debug("Removing panel")
