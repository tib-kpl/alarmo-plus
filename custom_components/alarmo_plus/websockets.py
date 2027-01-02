"""WebSocket handler and registration for Alarmo configuration management."""

from http import HTTPStatus
from functools import wraps

import voluptuous as vol
import homeassistant.util.dt as dt_util
from homeassistant.core import callback
from homeassistant.const import (
    ATTR_CODE,
    ATTR_NAME,
    ATTR_STATE,
    ATTR_SERVICE,
    ATTR_ENTITY_ID,
    ATTR_CODE_FORMAT,
    CONF_SERVICE_DATA,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.components import websocket_api
from homeassistant.exceptions import HomeAssistantError
from homeassistant.components.http import HomeAssistantView
from homeassistant.components.mqtt import (
    DOMAIN as ATTR_MQTT,
)
from homeassistant.components.mqtt import (
    CONF_STATE_TOPIC,
    CONF_COMMAND_TOPIC,
)
from homeassistant.helpers.dispatcher import (
    async_dispatcher_send,
    async_dispatcher_connect,
)
from homeassistant.components.websocket_api import decorators, async_register_command
from homeassistant.components.alarm_control_panel import (
    ATTR_CODE_ARM_REQUIRED,
    CodeFormat,
)
from homeassistant.components.http.data_validator import RequestDataValidator

from . import const
from .mqtt import (
    CONF_EVENT_TOPIC,
)
from .legacy import async_import_alarmo, async_legacy_available
from .sirens import SIREN_DOMAINS
from .helpers import omit
from .sensors import (
    ATTR_GROUPS,
    ATTR_TIMEOUT,
    SENSOR_TYPES,
    ATTR_DELAY_ON,
    ATTR_ENTITIES,
    ATTR_GROUP_ID,
    ATTR_ALWAYS_ON,
    ATTR_ALLOW_OPEN,
    ATTR_AUTO_BYPASS,
    ATTR_ENTRY_DELAY,
    ATTR_EVENT_COUNT,
    ATTR_ARM_ON_CLOSE,
    ATTR_NEW_ENTITY_ID,
    ATTR_USE_EXIT_DELAY,
    ATTR_USE_ENTRY_DELAY,
    ATTR_AUTO_BYPASS_MODES,
    ATTR_TRIGGER_UNAVAILABLE,
)
from .activity import async_sensor_pulses
from .presence import (
    ATTR_DELTA,
    ATTR_MODES,
    ATTR_LABELS,
    ATTR_RANDOM,
    ATTR_KEEP_ON,
    ATTR_RESTORE,
    ATTR_INTERVAL,
    MAX_LOOK_DAYS,
    ATTR_LOOK_DAYS,
    ATTR_BRIGHTNESS,
    ATTR_SIMULATION_ID,
    ATTR_ILLUMINANCE_ENTITY,
    ATTR_UNAVAILABLE_AS_OFF,
    ATTR_PREFERRED_ENTITY_ID,
    ATTR_ILLUMINANCE_THRESHOLD,
)
from .presence import ATTR_ENTITIES as ATTR_PRESENCE_ENTITIES
from .indicators import STATES as INDICATOR_STATES
from .indicators import config_with_defaults
from .automations import prepare_notification
from .config_check import async_check_config
from .siren_drivers import LEVELS as SIREN_LEVELS
from .siren_drivers import DRIVERS as SIREN_DRIVERS
from .siren_drivers import WARNING_MODES as SIREN_WARNING_MODES
from .health_notifier import KINDS as HEALTH_KINDS
from .health_notifier import LEVELS as HEALTH_LEVELS


@callback
@decorators.websocket_command(
    {
        vol.Required("type"): "alarmo_plus_config_updated",
    }
)
@decorators.async_response
async def handle_subscribe_updates(hass, connection, msg):
    """Handle subscribe updates."""

    @callback
    def async_handle_event():
        """Forward events to websocket."""
        connection.send_message(
            {
                "id": msg["id"],
                "type": "event",
            }
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, "alarmo_plus_update_frontend", async_handle_event
    )
    connection.send_result(msg["id"])


TIME_OF_DAY = vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")
# the sensor pulses are read from the history for at most a week
PULSES_MAX_SPAN = 7 * 86400


def has_panel_access(hass, user) -> bool:
    """Administrators, and the non-admin users selected in the configuration."""
    if user is None:
        return False
    if user.is_admin:
        return True
    coordinator = hass.data.get(const.DOMAIN, {}).get("coordinator")
    if coordinator is None:
        return False
    return user.id in coordinator.store.async_get_config().get(
        const.ATTR_PANEL_USERS, []
    )


def _deny_view(view, request):
    """Return an error response when the user may not use the configuration API."""
    if has_panel_access(request.app["hass"], request["hass_user"]):
        return None
    return view.json_message("Access to Alarmo is not allowed", HTTPStatus.UNAUTHORIZED)


def require_panel_access(func):
    """Websocket decorator: only users allowed to use the panel."""

    @wraps(func)
    def wrapper(hass, connection, msg):
        if not has_panel_access(hass, connection.user):
            connection.send_error(
                msg["id"], websocket_api.ERR_UNAUTHORIZED, "Unauthorized"
            )
            return
        return func(hass, connection, msg)

    return wrapper


class AlarmoConfigView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/config"
    name = "api:alarmo_plus:config"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional(ATTR_CODE_ARM_REQUIRED): cv.boolean,
                vol.Optional(const.ATTR_CODE_DISARM_REQUIRED): cv.boolean,
                vol.Optional(
                    const.ATTR_IGNORE_BLOCKING_SENSORS_AFTER_TRIGGER
                ): cv.boolean,
                vol.Optional(const.ATTR_CODE_MODE_CHANGE_REQUIRED): cv.boolean,
                vol.Optional(ATTR_CODE_FORMAT): vol.In(
                    [CodeFormat.NUMBER, CodeFormat.TEXT]
                ),
                vol.Optional(const.ATTR_HEALTH_RHYTHM): cv.boolean,
                vol.Optional(const.ATTR_PUSH_WITHOUT_CODE): cv.boolean,
                vol.Optional(const.ATTR_PANEL_USERS): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.string]
                ),
                vol.Optional(const.ATTR_TRIGGER_TIME): cv.positive_int,
                vol.Optional(const.ATTR_DISARM_AFTER_TRIGGER): cv.boolean,
                vol.Optional(ATTR_MQTT): vol.Schema(
                    {
                        vol.Required(const.ATTR_ENABLED): cv.boolean,
                        vol.Required(CONF_STATE_TOPIC): cv.string,
                        vol.Optional(const.ATTR_STATE_PAYLOAD): vol.Schema(
                            {
                                vol.Optional(const.CONF_ALARM_DISARMED): cv.string,
                                vol.Optional(const.CONF_ALARM_ARMED_HOME): cv.string,
                                vol.Optional(const.CONF_ALARM_ARMED_AWAY): cv.string,
                                vol.Optional(const.CONF_ALARM_ARMED_NIGHT): cv.string,
                                vol.Optional(
                                    const.CONF_ALARM_ARMED_CUSTOM_BYPASS
                                ): cv.string,
                                vol.Optional(
                                    const.CONF_ALARM_ARMED_VACATION
                                ): cv.string,
                                vol.Optional(const.CONF_ALARM_PENDING): cv.string,
                                vol.Optional(const.CONF_ALARM_ARMING): cv.string,
                                vol.Optional(const.CONF_ALARM_TRIGGERED): cv.string,
                            }
                        ),
                        vol.Required(CONF_COMMAND_TOPIC): cv.string,
                        vol.Optional(const.ATTR_COMMAND_PAYLOAD): vol.Schema(
                            {
                                vol.Optional(const.COMMAND_ARM_AWAY): cv.string,
                                vol.Optional(const.COMMAND_ARM_HOME): cv.string,
                                vol.Optional(const.COMMAND_ARM_NIGHT): cv.string,
                                vol.Optional(
                                    const.COMMAND_ARM_CUSTOM_BYPASS
                                ): cv.string,
                                vol.Optional(const.COMMAND_ARM_VACATION): cv.string,
                                vol.Optional(const.COMMAND_DISARM): cv.string,
                            }
                        ),
                        vol.Required(const.ATTR_REQUIRE_CODE): cv.boolean,
                        vol.Required(CONF_EVENT_TOPIC): cv.string,
                    }
                ),
                vol.Optional(const.ATTR_MASTER): vol.Schema(
                    {
                        vol.Required(const.ATTR_ENABLED): cv.boolean,
                        vol.Optional(ATTR_NAME): cv.string,
                    }
                ),
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        if not request["hass_user"].is_admin:
            # granting access to the panel is reserved to administrators
            data.pop(const.ATTR_PANEL_USERS, None)
        await coordinator.async_update_config(data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


class AlarmoAreaView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/area"
    name = "api:alarmo_plus:area"

    mode_schema = vol.Schema(
        {
            vol.Required(const.ATTR_ENABLED): cv.boolean,
            vol.Required(const.ATTR_EXIT_TIME): vol.Any(cv.positive_int, None),
            vol.Required(const.ATTR_ENTRY_TIME): vol.Any(cv.positive_int, None),
            vol.Optional(const.ATTR_TRIGGER_TIME): vol.Any(cv.positive_int, None),
        }
    )

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional("area_id"): cv.string,
                vol.Optional(ATTR_NAME): cv.string,
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
                vol.Optional(const.ATTR_MODES): vol.Schema(
                    {
                        vol.Optional(const.CONF_ALARM_ARMED_AWAY): mode_schema,
                        vol.Optional(const.CONF_ALARM_ARMED_HOME): mode_schema,
                        vol.Optional(const.CONF_ALARM_ARMED_NIGHT): mode_schema,
                        vol.Optional(const.CONF_ALARM_ARMED_CUSTOM_BYPASS): mode_schema,
                        vol.Optional(const.CONF_ALARM_ARMED_VACATION): mode_schema,
                    }
                ),
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        if "area_id" in data:
            area = data["area_id"]
            del data["area_id"]
        else:
            area = None
        await coordinator.async_update_area_config(area, data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


class AlarmoSensorView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/sensors"
    name = "api:alarmo_plus:sensors"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Required(ATTR_ENTITY_ID): cv.entity_id,
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
                vol.Optional(const.ATTR_TYPE): vol.In(SENSOR_TYPES),
                vol.Optional(const.ATTR_MODES): vol.All(
                    cv.ensure_list, [vol.In(const.ARM_MODES)]
                ),
                vol.Optional(ATTR_USE_EXIT_DELAY): cv.boolean,
                vol.Optional(ATTR_USE_ENTRY_DELAY): cv.boolean,
                vol.Optional(ATTR_ARM_ON_CLOSE): cv.boolean,
                vol.Optional(ATTR_ALLOW_OPEN): cv.boolean,
                vol.Optional(ATTR_ALWAYS_ON): cv.boolean,
                vol.Optional(ATTR_TRIGGER_UNAVAILABLE): cv.boolean,
                vol.Optional(ATTR_AUTO_BYPASS): cv.boolean,
                vol.Optional(ATTR_AUTO_BYPASS_MODES): vol.All(
                    cv.ensure_list, [vol.In(const.ARM_MODES)]
                ),
                vol.Optional(const.ATTR_AREA): cv.string,
                vol.Optional(const.ATTR_ENABLED): cv.boolean,
                vol.Optional(ATTR_GROUPS): vol.Any(
                    vol.All(cv.ensure_list, [cv.string]), None
                ),
                vol.Optional(ATTR_ENTRY_DELAY): vol.Any(cv.positive_int, None),
                vol.Optional(const.ATTR_SILENT): cv.boolean,
                vol.Optional(ATTR_DELAY_ON): vol.Any(cv.positive_int, None),
                vol.Optional(ATTR_NEW_ENTITY_ID): cv.string,
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        entity = data[ATTR_ENTITY_ID]
        del data[ATTR_ENTITY_ID]
        coordinator.async_update_sensor_config(entity, data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


class AlarmoUserView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/users"
    name = "api:alarmo_plus:users"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional(const.ATTR_USER_ID): cv.string,
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
                vol.Optional(ATTR_NAME): cv.string,
                vol.Optional(const.ATTR_ENABLED): cv.boolean,
                vol.Optional(ATTR_CODE): cv.string,
                vol.Optional(const.ATTR_OLD_CODE): cv.string,
                vol.Optional(const.ATTR_CAN_ARM): cv.boolean,
                vol.Optional(const.ATTR_CAN_DISARM): cv.boolean,
                vol.Optional(const.ATTR_IS_OVERRIDE_CODE): cv.boolean,
                vol.Optional(const.ATTR_AREA_LIMIT): vol.All(
                    cv.ensure_list, [cv.string]
                ),
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        user_id = None
        if const.ATTR_USER_ID in data:
            user_id = data[const.ATTR_USER_ID]
            del data[const.ATTR_USER_ID]
        err = await coordinator.async_update_user_config(user_id, data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": not isinstance(err, str), "error": err})


class AlarmoAutomationView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/automations"
    name = "api:alarmo_plus:automations"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional(const.ATTR_AUTOMATION_ID): cv.string,
                vol.Optional(ATTR_NAME): cv.string,
                vol.Optional(const.ATTR_TYPE): cv.string,
                vol.Optional(const.ATTR_TRIGGERS): vol.All(
                    cv.ensure_list,
                    [
                        vol.Any(
                            vol.Schema(
                                {
                                    vol.Required(const.ATTR_EVENT): cv.string,
                                    vol.Optional(const.ATTR_AREA): vol.Any(
                                        int,
                                        cv.string,
                                    ),
                                    vol.Optional(const.ATTR_MODES): vol.All(
                                        cv.ensure_list, [vol.In(const.ARM_MODES)]
                                    ),
                                    vol.Optional(const.ATTR_SENSORS): vol.All(
                                        cv.ensure_list, [cv.entity_id]
                                    ),
                                    vol.Optional(const.ATTR_SILENT): vol.In(
                                        ["any", "normal", "silent"]
                                    ),
                                }
                            ),
                            vol.Schema(
                                {
                                    vol.Required(ATTR_ENTITY_ID): cv.string,
                                    vol.Required(ATTR_STATE): cv.string,
                                }
                            ),
                        )
                    ],
                ),
                vol.Optional(const.ATTR_ACTIONS): vol.All(
                    cv.ensure_list,
                    [
                        vol.Schema(
                            {
                                vol.Optional(ATTR_ENTITY_ID): cv.string,
                                vol.Required(ATTR_SERVICE): cv.string,
                                vol.Optional(CONF_SERVICE_DATA): dict,
                            }
                        )
                    ],
                ),
                vol.Optional(const.ATTR_ENABLED): cv.boolean,
                vol.Optional("critical"): vol.Any(None, cv.boolean),
                vol.Optional("buttons"): vol.Any(
                    None, [vol.In(const.NOTIFICATION_BUTTONS)]
                ),
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        automation_id = None
        if const.ATTR_AUTOMATION_ID in data:
            automation_id = data[const.ATTR_AUTOMATION_ID]
            del data[const.ATTR_AUTOMATION_ID]
        coordinator.async_update_automation_config(automation_id, data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


class AlarmoSensorGroupView(HomeAssistantView):
    """Login to Home Assistant cloud."""

    url = "/api/alarmo_plus/sensor_groups"
    name = "api:alarmo_plus:sensor_groups"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional(ATTR_GROUP_ID): cv.string,
                vol.Optional(ATTR_NAME): cv.string,
                vol.Optional(ATTR_ENTITIES): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.string]
                ),
                vol.Optional(ATTR_TIMEOUT): cv.positive_int,
                vol.Optional(ATTR_EVENT_COUNT): cv.positive_int,
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        coordinator = hass.data[const.DOMAIN]["coordinator"]
        group_id = None
        if ATTR_GROUP_ID in data:
            group_id = data[ATTR_GROUP_ID]
            del data[ATTR_GROUP_ID]
        coordinator.async_update_sensor_group_config(group_id, data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


class AlarmoPresenceView(HomeAssistantView):
    """Create, edit or remove presence simulations."""

    url = "/api/alarmo_plus/presence"
    name = "api:alarmo_plus:presence"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional(ATTR_SIMULATION_ID): cv.string,
                vol.Optional(ATTR_NAME): vol.All(cv.string, vol.Length(min=1)),
                vol.Optional(ATTR_PRESENCE_ENTITIES): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.entity_id]
                ),
                vol.Optional(ATTR_LABELS): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.string]
                ),
                vol.Optional(ATTR_PREFERRED_ENTITY_ID): cv.string,
                vol.Optional("variety"): cv.boolean,
                vol.Optional("same_day_type"): cv.boolean,
                vol.Optional("shutters"): vol.Schema(
                    {
                        vol.Optional("enabled"): cv.boolean,
                        vol.Optional("entities"): vol.All(
                            cv.ensure_list, vol.Unique(), [cv.entity_id]
                        ),
                        vol.Optional("open_mode"): vol.In(["sunrise", "time"]),
                        vol.Optional("open_offset"): vol.All(
                            vol.Coerce(int), vol.Range(-240, 240)
                        ),
                        vol.Optional("open_time"): cv.string,
                        vol.Optional("close_mode"): vol.In(["sunset", "time"]),
                        vol.Optional("close_offset"): vol.All(
                            vol.Coerce(int), vol.Range(-240, 240)
                        ),
                        vol.Optional("close_time"): cv.string,
                        vol.Optional("restore"): cv.boolean,
                        vol.Optional("random_minutes"): vol.All(
                            vol.Coerce(int), vol.Range(0, 120)
                        ),
                        vol.Optional("stagger_seconds"): vol.All(
                            vol.Coerce(int), vol.Range(0, 600)
                        ),
                        vol.Optional("open_position"): vol.All(
                            vol.Coerce(int), vol.Range(0, 100)
                        ),
                        vol.Optional("closed_position"): vol.All(
                            vol.Coerce(int), vol.Range(0, 100)
                        ),
                        vol.Optional("heat_enabled"): cv.boolean,
                        vol.Optional("heat_position"): vol.All(
                            vol.Coerce(int), vol.Range(0, 100)
                        ),
                        vol.Optional("lux_entity"): vol.Any(
                            cv.entity_id, vol.Equal("")
                        ),
                        vol.Optional("lux_threshold"): vol.Coerce(float),
                        vol.Optional("temp_entity"): vol.Any(
                            cv.entity_id, vol.Equal("")
                        ),
                        vol.Optional("temp_threshold"): vol.Coerce(float),
                        vol.Optional("weather_entity"): vol.Any(
                            cv.entity_id, vol.Equal("")
                        ),
                        vol.Optional("sun_elevation_min"): vol.All(
                            vol.Coerce(int), vol.Range(0, 80)
                        ),
                    }
                ),
                vol.Optional(ATTR_MODES): vol.All(
                    cv.ensure_list, vol.Unique(), [vol.In(const.ARM_MODES)]
                ),
                vol.Optional(ATTR_KEEP_ON): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.entity_id]
                ),
                vol.Optional(ATTR_ILLUMINANCE_ENTITY): vol.Any(
                    cv.entity_id, vol.Equal("")
                ),
                vol.Optional(ATTR_ILLUMINANCE_THRESHOLD): vol.All(
                    vol.Coerce(float), vol.Range(min=0)
                ),
                vol.Optional(ATTR_DELTA): vol.All(vol.Coerce(int), vol.Range(min=1)),
                vol.Optional(ATTR_LOOK_DAYS): vol.All(
                    vol.Coerce(int), vol.Range(1, MAX_LOOK_DAYS)
                ),
                vol.Optional(ATTR_RANDOM): vol.All(vol.Coerce(int), vol.Range(min=0)),
                vol.Optional(ATTR_INTERVAL): vol.All(vol.Coerce(int), vol.Range(min=1)),
                vol.Optional(ATTR_RESTORE): cv.boolean,
                vol.Optional(ATTR_UNAVAILABLE_AS_OFF): cv.boolean,
                vol.Optional(ATTR_BRIGHTNESS): vol.All(
                    vol.Coerce(int), vol.Range(0, 100)
                ),
                vol.Optional(const.ATTR_REMOVE): cv.boolean,
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        simulation_id = data.pop(ATTR_SIMULATION_ID, None)
        hass.data[const.DOMAIN]["presence"].async_update_config(simulation_id, data)
        return self.json({"success": True})


class AlarmoPresenceImportView(HomeAssistantView):
    """Migrate presence_simulation config entries into Alarmo."""

    url = "/api/alarmo_plus/presence_import"
    name = "api:alarmo_plus:presence_import"

    async def post(self, request):
        """Handle import request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        imported = await hass.data[const.DOMAIN]["presence"].async_import_legacy()
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True, "imported": imported})


class AlarmoImportView(HomeAssistantView):
    """Import the configuration of the original Alarmo integration."""

    url = "/api/alarmo_plus/import_alarmo"
    name = "api:alarmo_plus:import_alarmo"

    @RequestDataValidator(vol.Schema({vol.Optional("remove_old"): cv.boolean}))
    async def post(self, request, data):
        """Handle import request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        result = await async_import_alarmo(hass, data.get("remove_old", True))
        return self.json(result)


@require_panel_access
@decorators.async_response
async def websocket_get_legacy_alarmo(hass, connection, msg):
    """Tell whether an original Alarmo configuration can be imported."""
    connection.send_result(msg["id"], {"available": await async_legacy_available(hass)})


@require_panel_access
@callback
def websocket_get_legacy_presence(hass, connection, msg):
    """Tell whether presence_simulation entries are left to import."""
    connection.send_result(
        msg["id"],
        {"available": bool(hass.config_entries.async_entries("presence_simulation"))},
    )


@require_panel_access
@callback
def websocket_get_config_check(hass, connection, msg):
    """Publish what is wrong with the configuration."""
    connection.send_result(msg["id"], async_check_config(hass))


@require_panel_access
@callback
def websocket_get_sensor_health(hass, connection, msg):
    """Publish the health (battery, communication) of the sensors."""
    connection.send_result(
        msg["id"], hass.data[const.DOMAIN]["health"].results_with_strip()
    )


@require_panel_access
@callback
def websocket_get_sensor_activity(hass, connection, msg):
    """Publish the detections of the sensors per window of the last days."""
    connection.send_result(
        msg["id"], hass.data[const.DOMAIN]["health"].activity.results()
    )


@require_panel_access
@callback
def websocket_get_device_activity(hass, connection, msg):
    """Publish the changes of the keypads and sirens per window of the last days."""
    connection.send_result(
        msg["id"], hass.data[const.DOMAIN]["health"].device_activity.results()
    )


@require_panel_access
@websocket_api.async_response
async def websocket_get_sensor_pulses(hass, connection, msg):
    """When each sensor was open and the states of the alarm, from the history."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    sensors = {
        entity_id: config["type"]
        for entity_id, config in coordinator.store.async_get_sensors().items()
        if config["enabled"]
    }
    data = hass.data[const.DOMAIN]
    entities = list(data.get("areas", {}).values())
    if data.get("master"):
        entities.append(data["master"])
    alarms = [e.entity_id for e in entities if getattr(e, "entity_id", None)]
    now = dt_util.utcnow().timestamp()
    end = min(msg.get("end") or now, now)
    start = max(msg.get("start") or end - 86400, end - PULSES_MAX_SPAN)
    try:
        result = await async_sensor_pulses(hass, sensors, alarms, start, end)
    except Exception as err:  # the history may not be readable
        connection.send_error(msg["id"], "history", str(err))
        return
    connection.send_result(msg["id"], result)


@require_panel_access
@callback
def websocket_get_health_notifications(hass, connection, msg):
    """Publish the notification settings of the sensor health."""
    notifier = hass.data[const.DOMAIN]["health_notifier"]
    connection.send_result(
        msg["id"],
        {**notifier.settings, "available_targets": notifier.available_targets()},
    )


@require_panel_access
@callback
def websocket_set_health_notifications(hass, connection, msg):
    """Change the notification settings of the sensor health."""
    changes = {k: v for k, v in msg.items() if k not in ("id", "type")}
    hass.data[const.DOMAIN]["health_notifier"].async_update_settings(changes)
    connection.send_result(msg["id"])


@require_panel_access
@websocket_api.async_response
async def websocket_test_health_notifications(hass, connection, msg):
    """Send a test message or the summary right away."""
    notifier = hass.data[const.DOMAIN]["health_notifier"]
    if msg["action"] == "summary":
        await notifier.async_send_summary(force=True)
    elif msg["action"] == "simulate":
        await notifier.async_simulate_problem()
    else:
        await notifier.async_send_test()
    connection.send_result(msg["id"])


class AlarmoIndicatorsView(HomeAssistantView):
    """Configuration of the indicator lights."""

    url = "/api/alarmo_plus/indicators"
    name = "api:alarmo_plus:indicators"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional("enabled"): cv.boolean,
                vol.Optional("lights"): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.entity_id]
                ),
                vol.Optional("duration"): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=120)
                ),
                vol.Optional("brightness"): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=100)
                ),
                vol.Optional("blink_interval"): vol.All(
                    vol.Coerce(float), vol.Range(min=0.2, max=30)
                ),
                vol.Optional("states"): {
                    vol.In(INDICATOR_STATES): {
                        vol.Optional("enabled"): cv.boolean,
                        vol.Optional("color"): vol.Match(r"^#[0-9a-fA-F]{6}$"),
                        vol.Optional("only_from"): vol.All(
                            cv.ensure_list, [vol.In(const.ARM_MODES)]
                        ),
                        vol.Optional("blinks"): vol.All(
                            vol.Coerce(int), vol.Range(min=0, max=30)
                        ),
                        vol.Optional("blink_color"): cv.boolean,
                        vol.Optional("blink_plain"): cv.boolean,
                        vol.Optional("lights"): vol.All(
                            cv.ensure_list, vol.Unique(), [cv.entity_id]
                        ),
                        vol.Optional("until_change"): cv.boolean,
                    }
                },
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        hass.data[const.DOMAIN]["indicators"].async_update_config(data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


@require_panel_access
@callback
def websocket_get_indicators(hass, connection, msg):
    """Publish the configuration of the indicator lights."""
    manager = hass.data[const.DOMAIN]["indicators"]
    connection.send_result(
        msg["id"],
        {**config_with_defaults(manager.config), "last_change": manager.last_change},
    )


class AlarmoSirensView(HomeAssistantView):
    """Configuration of the sirens."""

    url = "/api/alarmo_plus/sirens"
    name = "api:alarmo_plus:sirens"

    @RequestDataValidator(
        vol.Schema(
            {
                vol.Optional("enabled"): cv.boolean,
                vol.Optional("sirens"): vol.All(
                    cv.ensure_list,
                    vol.Unique(),
                    [vol.All(cv.entity_id, cv.entity_domain(SIREN_DOMAINS))],
                ),
                vol.Optional("areas"): vol.All(cv.ensure_list, vol.Unique(), [str]),
                vol.Optional("max_minutes"): vol.All(
                    vol.Coerce(int), vol.Range(min=0, max=60)
                ),
                vol.Optional("volume"): vol.Any(
                    None, vol.All(vol.Coerce(int), vol.Range(min=1, max=100))
                ),
            }
        )
    )
    async def post(self, request, data):
        """Handle config update request."""
        if denied := _deny_view(self, request):
            return denied
        hass = request.app["hass"]
        hass.data[const.DOMAIN]["sirens"].async_update_config(data)
        async_dispatcher_send(hass, "alarmo_plus_update_frontend")
        return self.json({"success": True})


@require_panel_access
@callback
def websocket_get_sirens(hass, connection, msg):
    """Publish the configuration and the status of the sirens."""
    connection.send_result(msg["id"], hass.data[const.DOMAIN]["sirens"].as_dict())


@require_panel_access
@websocket_api.async_response
async def websocket_sirens_action(hass, connection, msg):
    """Test the sirens for a few seconds, or silence them."""
    manager = hass.data[const.DOMAIN]["sirens"]
    action = msg["action"]
    if action == "test":
        result = await manager.async_test()
    elif action.startswith("test_"):
        what = action.removeprefix("test_")
        result = await manager.async_test_siren(msg.get("siren_id") or "", what)
    else:
        result = "stopped" if await manager.async_silence("manual") else "not_active"
    connection.send_result(msg["id"], {"result": result})


@websocket_api.require_admin
@websocket_api.async_response
async def websocket_test_notification(hass, connection, msg):
    """Send a notification as a trigger would: critical, buttons and all.

    The message comes already filled with examples by the panel. The result
    lists the targets that refused it, with the reason.
    """
    config = {
        const.ATTR_TYPE: const.ATTR_NOTIFICATION,
        "triggers": msg.get("triggers") or [],
        "critical": msg.get("critical"),
        "buttons": msg.get("buttons"),
    }
    errors = []
    for action in msg["actions"]:
        target = action.get(ATTR_ENTITY_ID) or action[ATTR_SERVICE]
        try:
            domain, service = action[ATTR_SERVICE].split(".", 1)
            service_data = dict(action.get(CONF_SERVICE_DATA) or {})
            if action.get(ATTR_ENTITY_ID):
                service_data[ATTR_ENTITY_ID] = action[ATTR_ENTITY_ID]
            service_data = prepare_notification(
                config, domain, service, service_data, hass.config.language
            )
            await hass.services.async_call(
                domain,
                service,
                service_data,
                blocking=True,
                context=connection.context(msg),
            )
        except (HomeAssistantError, vol.Invalid, ValueError) as err:
            errors.append({"target": target, "error": str(err)})
    connection.send_result(msg["id"], {"errors": errors})


@websocket_api.require_admin
@callback
def websocket_save_siren(hass, connection, msg):
    """Add or change a siren; the result is its id."""
    siren = {k: v for k, v in msg.items() if k not in ("id", "type")}
    if "siren_id" in siren:
        siren["id"] = siren.pop("siren_id")
    siren_id = hass.data[const.DOMAIN]["sirens"].async_save_siren(siren)
    async_dispatcher_send(hass, "alarmo_plus_update_frontend")
    connection.send_result(msg["id"], {"id": siren_id})


@websocket_api.require_admin
@callback
def websocket_remove_siren(hass, connection, msg):
    """Forget a siren."""
    hass.data[const.DOMAIN]["sirens"].async_remove_siren(msg["siren_id"])
    async_dispatcher_send(hass, "alarmo_plus_update_frontend")
    connection.send_result(msg["id"])


@require_panel_access
@callback
def websocket_get_keypads(hass, connection, msg):
    """Publish the keypads, what happened last on each and the keypads found."""
    connection.send_result(msg["id"], hass.data[const.DOMAIN]["keypads"].as_dict())


@websocket_api.require_admin
@callback
def websocket_save_keypad(hass, connection, msg):
    """Add or change a keypad; the result is its id."""
    keypad = {k: v for k, v in msg.items() if k not in ("id", "type")}
    if "keypad_id" in keypad:
        keypad["id"] = keypad.pop("keypad_id")
    keypad_id = hass.data[const.DOMAIN]["keypads"].async_save_keypad(keypad)
    connection.send_result(msg["id"], {"id": keypad_id})


@websocket_api.require_admin
@callback
def websocket_remove_keypad(hass, connection, msg):
    """Forget a keypad."""
    hass.data[const.DOMAIN]["keypads"].async_remove_keypad(msg["keypad_id"])
    connection.send_result(msg["id"])


@require_panel_access
@websocket_api.async_response
async def websocket_keypads_action(hass, connection, msg):
    """Show the state of the alarm, or one display, on a keypad (to test it)."""
    result = await hass.data[const.DOMAIN]["keypads"].async_test(
        msg["id_keypad"], msg.get("display")
    )
    connection.send_result(msg["id"], {"result": result})


@require_panel_access
@callback
def websocket_get_presence(hass, connection, msg):
    """Publish presence simulation data."""
    presence = hass.data[const.DOMAIN]["presence"]
    connection.send_result(msg["id"], presence.async_get_all())


@callback
def websocket_get_presence_log(hass, connection, msg):
    """What the presence simulations did (default: the last run)."""
    presence = hass.data[const.DOMAIN]["presence"]
    connection.send_result(
        msg["id"], presence.log.query(msg.get("start"), msg.get("end"))
    )


@callback
def websocket_get_config(hass, connection, msg):
    """Publish config data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    config = coordinator.store.async_get_config()
    connection.send_result(msg["id"], config)


@callback
def websocket_get_areas(hass, connection, msg):
    """Publish area data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    areas = coordinator.store.async_get_areas()
    connection.send_result(msg["id"], areas)


@require_panel_access
@callback
def websocket_get_sensors(hass, connection, msg):
    """Publish sensor data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    sensors = coordinator.store.async_get_sensors()
    for entity_id in sensors.keys():
        groups = coordinator.async_get_groups_for_sensor(entity_id)
        sensors[entity_id][ATTR_GROUPS] = groups
    connection.send_result(msg["id"], sensors)


@require_panel_access
@callback
def websocket_get_users(hass, connection, msg):
    """Publish user data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    users = {
        user_id: omit(user, [ATTR_CODE])
        for user_id, user in coordinator.store.async_get_users().items()
    }
    connection.send_result(msg["id"], users)


@require_panel_access
@callback
def websocket_get_automations(hass, connection, msg):
    """Publish automations data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    automations = coordinator.store.async_get_automations()
    connection.send_result(msg["id"], automations)


@callback
def websocket_get_alarm_entities(hass, connection, msg):
    """Publish alarm entity data."""
    result = [
        {"entity_id": entity.entity_id, "area_id": area_id}
        for (area_id, entity) in hass.data[const.DOMAIN]["areas"].items()
    ]
    if hass.data[const.DOMAIN]["master"]:
        result.append(
            {"entity_id": hass.data[const.DOMAIN]["master"].entity_id, "area_id": 0}
        )
    connection.send_result(msg["id"], result)


@require_panel_access
@callback
def websocket_get_sensor_groups(hass, connection, msg):
    """Publish sensor_group data."""
    coordinator = hass.data[const.DOMAIN]["coordinator"]
    groups = coordinator.store.async_get_sensor_groups()
    connection.send_result(msg["id"], groups)


@callback
def websocket_get_countdown(hass, connection, msg):
    """Publish countdown time for alarm entity."""
    entity_id = msg["entity_id"]
    item = next(
        (
            entity
            for entity in hass.data[const.DOMAIN]["areas"].values()
            if entity.entity_id == entity_id
        ),
        None,
    )
    if (
        hass.data[const.DOMAIN]["master"]
        and not item
        and hass.data[const.DOMAIN]["master"].entity_id == entity_id
    ):
        item = hass.data[const.DOMAIN]["master"]

    data = {
        "delay": item.delay if item else 0,
        "remaining": round((item.expiration - dt_util.utcnow()).total_seconds(), 2)
        if item and item.expiration
        else 0,
    }
    connection.send_result(msg["id"], data)


def _alarm_entity(hass, entity_id):
    """Return the area or master entity with this entity_id."""
    data = hass.data[const.DOMAIN]
    for entity in [*data["areas"].values(), data["master"]]:
        if entity and entity.entity_id == entity_id:
            return entity
    return None


@websocket_api.require_admin
@websocket_api.async_response
async def websocket_alarm_command(hass, connection, msg):
    """Arm or disarm from the panel: an administrator needs no code."""
    entity = _alarm_entity(hass, msg["entity_id"])
    if not entity:
        connection.send_error(msg["id"], "not_found", "Unknown alarm entity")
        return
    # no code is checked, so say who did it: the Home Assistant user
    user = connection.user.name if connection.user else None
    if msg["command"] == "disarm":
        await entity.async_alarm_disarm(None, skip_code=True, changed_by=user)
    else:
        await entity.async_handle_arm_request(
            msg["command"], skip_code=True, changed_by=user
        )
    connection.send_result(msg["id"])


@callback
def websocket_get_ready_to_arm_modes(hass, connection, msg):
    """Publish ready_to_arm_modes for alarm entity."""
    entity_id = msg["entity_id"]
    item = next(
        (
            entity
            for entity in hass.data[const.DOMAIN]["areas"].values()
            if entity.entity_id == entity_id
        ),
        None,
    )
    if (
        hass.data[const.DOMAIN]["master"]
        and not item
        and hass.data[const.DOMAIN]["master"].entity_id == entity_id
    ):
        item = hass.data[const.DOMAIN]["master"]

    data = {"modes": item._ready_to_arm_modes if item else None}
    connection.send_result(msg["id"], data)


async def async_register_websockets(hass):
    """Register websocket handlers."""
    hass.http.register_view(AlarmoConfigView)
    hass.http.register_view(AlarmoSensorView)
    hass.http.register_view(AlarmoUserView)
    hass.http.register_view(AlarmoAutomationView)
    hass.http.register_view(AlarmoAreaView)
    hass.http.register_view(AlarmoSensorGroupView)
    hass.http.register_view(AlarmoPresenceView)
    hass.http.register_view(AlarmoPresenceImportView)
    hass.http.register_view(AlarmoImportView)
    hass.http.register_view(AlarmoIndicatorsView)
    hass.http.register_view(AlarmoSirensView)

    async_register_command(hass, handle_subscribe_updates)

    async_register_command(
        hass,
        "alarmo_plus/alarm_command",
        websocket_alarm_command,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/alarm_command",
                vol.Required("entity_id"): cv.entity_id,
                vol.Required("command"): vol.In(["disarm", *const.ARM_MODES]),
            }
        ),
    )

    async_register_command(
        hass,
        "alarmo_plus/config",
        websocket_get_config,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/config"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/areas",
        websocket_get_areas,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/areas"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sensors",
        websocket_get_sensors,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/sensors"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/users",
        websocket_get_users,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/users"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/automations",
        websocket_get_automations,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/automations"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/entities",
        websocket_get_alarm_entities,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/entities"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sensor_groups",
        websocket_get_sensor_groups,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/sensor_groups"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/countdown",
        websocket_get_countdown,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/countdown",
                vol.Required("entity_id"): cv.entity_id,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/ready_to_arm_modes",
        websocket_get_ready_to_arm_modes,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/ready_to_arm_modes",
                vol.Required("entity_id"): cv.entity_id,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/presence",
        websocket_get_presence,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/presence"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/presence_log",
        websocket_get_presence_log,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/presence_log",
                vol.Optional("start"): vol.Coerce(float),
                vol.Optional("end"): vol.Coerce(float),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/legacy_alarmo",
        websocket_get_legacy_alarmo,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/legacy_alarmo"}
        ),
    )
    # the Alarmo Lovelace card still talks to the original command names
    for legacy_type, handler in (
        ("alarmo/countdown", websocket_get_countdown),
        ("alarmo/ready_to_arm_modes", websocket_get_ready_to_arm_modes),
    ):
        if legacy_type not in hass.data.get(websocket_api.DOMAIN, {}):
            async_register_command(
                hass,
                legacy_type,
                handler,
                websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
                    {
                        vol.Required("type"): legacy_type,
                        vol.Required("entity_id"): cv.entity_id,
                    }
                ),
            )
    async_register_command(
        hass,
        "alarmo_plus/config_check",
        websocket_get_config_check,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/config_check"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sensor_health",
        websocket_get_sensor_health,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/sensor_health"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sensor_activity",
        websocket_get_sensor_activity,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/sensor_activity"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/device_activity",
        websocket_get_device_activity,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/device_activity"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sensor_pulses",
        websocket_get_sensor_pulses,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/sensor_pulses",
                vol.Optional("start"): vol.Coerce(float),
                vol.Optional("end"): vol.Coerce(float),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/health_notifications",
        websocket_get_health_notifications,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/health_notifications"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/health_notifications_set",
        websocket_set_health_notifications,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/health_notifications_set",
                vol.Optional("targets"): vol.All(
                    cv.ensure_list, vol.Unique(), [cv.string]
                ),
                vol.Optional("levels"): {vol.In(HEALTH_KINDS): vol.In(HEALTH_LEVELS)},
                vol.Optional("summary_time"): TIME_OF_DAY,
                vol.Optional("quiet"): {
                    vol.Optional("enabled"): cv.boolean,
                    vol.Optional("start"): TIME_OF_DAY,
                    vol.Optional("end"): TIME_OF_DAY,
                },
                vol.Optional("recovered"): cv.boolean,
                vol.Optional("critical_alerts"): cv.boolean,
                vol.Optional("repairs"): cv.boolean,
                vol.Optional("weekly_summary"): cv.boolean,
                vol.Optional("weekly_day"): vol.All(
                    vol.Coerce(int), vol.Range(min=0, max=6)
                ),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/health_notifications_test",
        websocket_test_health_notifications,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/health_notifications_test",
                vol.Required("action"): vol.In(["test", "summary", "simulate"]),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/indicators",
        websocket_get_indicators,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/indicators"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sirens",
        websocket_get_sirens,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/sirens"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sirens_action",
        websocket_sirens_action,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/sirens_action",
                vol.Required("action"): vol.In(
                    [
                        "test",
                        "stop",
                        "test_siren",
                        "test_green",
                        "test_logo",
                        "test_squawk",
                    ]
                ),
                vol.Optional("siren_id"): cv.string,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/notification_test",
        websocket_test_notification,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/notification_test",
                vol.Required("actions"): [
                    vol.Schema(
                        {
                            vol.Optional(ATTR_ENTITY_ID): vol.Any(None, cv.string),
                            vol.Required(ATTR_SERVICE): cv.string,
                            vol.Optional(CONF_SERVICE_DATA): vol.Any(None, dict),
                        }
                    )
                ],
                vol.Optional("triggers"): list,
                vol.Optional("critical"): vol.Any(None, cv.boolean),
                vol.Optional("buttons"): vol.Any(
                    None, [vol.In(const.NOTIFICATION_BUTTONS)]
                ),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sirens_save",
        websocket_save_siren,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/sirens_save",
                vol.Optional("siren_id"): cv.string,
                vol.Optional("name"): cv.string,
                vol.Optional("model"): vol.In(list(SIREN_DRIVERS)),
                vol.Optional("enabled"): cv.boolean,
                vol.Optional("entity_id"): vol.Any(
                    "", vol.All(cv.entity_id, cv.entity_domain(SIREN_DOMAINS))
                ),
                vol.Optional("device_id"): cv.string,
                vol.Optional("volume"): vol.Any(
                    None, vol.All(vol.Coerce(int), vol.Range(min=1, max=100))
                ),
                vol.Optional("max_minutes"): vol.Any(
                    None, vol.All(vol.Coerce(int), vol.Range(min=0, max=60))
                ),
                vol.Optional("test_volume"): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=100)
                ),
                vol.Optional("logo"): vol.In(["off", "on", "night"]),
                vol.Optional("logo_brightness"): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=100)
                ),
                vol.Optional("green_states"): vol.All(
                    cv.ensure_list,
                    [
                        vol.In(
                            [
                                "disarmed",
                                "arming",
                                "pending",
                                *const.ARM_MODES,
                                "triggered",
                            ]
                        )
                    ],
                ),
                vol.Optional("green_transitions"): vol.All(
                    cv.ensure_list, [vol.Match(r"^[a-z_]+>[a-z_]+$")]
                ),
                vol.Optional("green_flashes"): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=20)
                ),
                vol.Optional("area"): vol.Any(cv.string, None),
                # generic siren: a tone it offers (a key of available_tones)
                vol.Optional("tone"): vol.Any(None, int, cv.string),
                # Zigbee warning device
                vol.Optional("warning_mode"): vol.In(SIREN_WARNING_MODES),
                vol.Optional("strobe"): cv.boolean,
                vol.Optional("strobe_level"): vol.In(SIREN_LEVELS),
                vol.Optional("squawk_transitions"): vol.All(
                    cv.ensure_list, [vol.Match(r"^[a-z_]+>[a-z_]+$")]
                ),
                vol.Optional("squawk_level"): vol.In(SIREN_LEVELS),
                vol.Optional("squawk_strobe"): cv.boolean,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/sirens_remove",
        websocket_remove_siren,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/sirens_remove",
                vol.Required("siren_id"): cv.string,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/keypads",
        websocket_get_keypads,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/keypads"}
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/keypads_save",
        websocket_save_keypad,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/keypads_save",
                vol.Optional("keypad_id"): cv.string,
                vol.Optional("name"): cv.string,
                vol.Required("device_id"): cv.string,
                vol.Optional("model"): cv.string,
                vol.Optional("area"): vol.Any(cv.string, None),
                vol.Optional("enabled"): cv.boolean,
                vol.Optional("force_arm"): cv.boolean,
                vol.Optional("panic_trigger"): cv.boolean,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/keypads_remove",
        websocket_remove_keypad,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/keypads_remove",
                vol.Required("keypad_id"): cv.string,
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/keypads_action",
        websocket_keypads_action,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {
                vol.Required("type"): "alarmo_plus/keypads_action",
                vol.Required("id_keypad"): cv.string,
                vol.Optional("display"): vol.In(
                    [
                        "disarmed",
                        "armed_home",
                        "armed_night",
                        "armed_away",
                        "arming",
                        "pending",
                        "triggered",
                        "bypass",
                        "invalid_code",
                    ]
                ),
            }
        ),
    )
    async_register_command(
        hass,
        "alarmo_plus/legacy_presence",
        websocket_get_legacy_presence,
        websocket_api.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {vol.Required("type"): "alarmo_plus/legacy_presence"}
        ),
    )
