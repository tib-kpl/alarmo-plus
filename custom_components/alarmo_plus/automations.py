"""Automations."""

import re
import copy
import asyncio
import logging

from homeassistant.core import (
    HomeAssistant,
    callback,
)
from homeassistant.const import (
    CONF_TYPE,
    ATTR_SERVICE,
    ATTR_ENTITY_ID,
    CONF_SERVICE_DATA,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.template import Template, is_template_string
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.translation import async_get_translations
from homeassistant.components.binary_sensor.device_condition import (
    ENTITY_CONDITIONS,
)

from . import const
from .health import describe
from .helpers import (
    friendly_name_for_entity_id,
)
from .sensors import (
    STATE_OPEN,
    STATE_CLOSED,
    STATE_UNAVAILABLE,
)
from .alarm_control_panel import AlarmoBaseEntity

_LOGGER = logging.getLogger(__name__)

EVENT_ARM_FAILURE = "arm_failure"
EVENT_SENSOR_PROBLEM = "sensor_problem"
EVENT_SENSOR_OK = "sensor_ok"


def validate_area(trigger, area_id, hass):
    """Validate area for trigger."""
    if const.ATTR_AREA not in trigger:
        return False
    elif trigger[const.ATTR_AREA]:
        return trigger[const.ATTR_AREA] == area_id
    elif area_id and hass.data[const.DOMAIN].get("master"):
        return False
    elif len(hass.data[const.DOMAIN]["areas"]) == 1:
        return True
    else:
        return area_id is None


def validate_modes(trigger, mode):
    """Validate modes for trigger."""
    if const.ATTR_MODES not in trigger:
        return False
    elif not trigger[const.ATTR_MODES]:
        return True
    else:
        return mode in trigger[const.ATTR_MODES]


def validate_trigger(trigger, to_state, from_state=None):
    """Validate trigger condition."""
    if const.ATTR_EVENT not in trigger:
        return False
    elif trigger[const.ATTR_EVENT] == "untriggered" and from_state == "triggered":
        return True
    elif trigger[const.ATTR_EVENT] == to_state:
        return True
    else:
        return False


def is_critical(config: dict) -> bool:
    """Whether a notification sounds even in Do Not Disturb.

    Unless chosen, that is the case for a notification about a trigger.
    """
    if config.get(const.ATTR_TYPE) != const.ATTR_NOTIFICATION:
        return False
    critical = config.get("critical")
    if critical is not None:
        return bool(critical)
    return any(
        trigger.get(const.ATTR_EVENT) == "triggered"
        for trigger in config.get("triggers") or []
    )


def is_mobile_app_notify(domain: str, service: str) -> bool:
    """Whether a service sends a push notification to the Companion app."""
    return domain == "notify" and service.startswith("mobile_app_")


def with_critical(service_data: dict) -> dict:
    """Add what makes the Companion app notification critical (iOS and Android).

    What the user already set in the data of the notification is kept.
    """
    data = dict(service_data.get("data") or {})
    push = dict(data.get("push") or {})
    push.setdefault("interruption-level", "critical")
    sound = dict(push.get("sound") or {})
    sound.setdefault("name", "default")
    sound.setdefault("critical", 1)
    sound.setdefault("volume", 1.0)
    push["sound"] = sound
    data["push"] = push
    data.setdefault("ttl", 0)
    data.setdefault("priority", "high")
    data.setdefault("channel", "alarm_stream")
    return {**service_data, "data": data}


def without_critical(service_data: dict) -> dict:
    """Take away what makes a Companion app notification critical.

    The box of the notification decides: unchecked, a critical sound or level
    written in its data is left out too (iOS), and so is the alarm channel
    (Android).
    """
    data = service_data.get("data")
    if not isinstance(data, dict):
        return service_data
    data = dict(data)
    push = data.get("push")
    if isinstance(push, dict):
        push = dict(push)
        if push.get("interruption-level") == "critical":
            del push["interruption-level"]
        sound = push.get("sound")
        if isinstance(sound, dict):
            sound = {k: v for k, v in sound.items() if k not in ("critical", "volume")}
            push["sound"] = sound.get("name", "default") if len(sound) <= 1 else sound
        if push:
            data["push"] = push
        else:
            del data["push"]
    if data.get("channel") == "alarm_stream":
        del data["channel"]
    if data:
        return {**service_data, "data": data}
    return {k: v for k, v in service_data.items() if k != "data"}


def with_buttons(service_data: dict, buttons: list | None, language: str) -> dict:
    """Add the chosen buttons under a Companion app notification.

    Buttons the user wrote in the data of the notification are kept as they are.
    """
    if not buttons:
        return service_data
    data = dict(service_data.get("data") or {})
    if data.get("actions"):
        return service_data
    lang = language.split("-", maxsplit=1)[0]
    data["actions"] = [
        {
            "action": name,
            "title": const.NOTIFICATION_BUTTONS[name].get(
                lang, const.NOTIFICATION_BUTTONS[name]["en"]
            ),
        }
        for name in buttons
        if name in const.NOTIFICATION_BUTTONS
    ]
    return {**service_data, "data": data}


def without_empty(service_data: dict) -> dict:
    """Leave out the keys left empty (None), at the top and in its data.

    A `data:` written without anything under it is None: Home Assistant refuses
    the whole call for it.
    """
    output = {key: value for key, value in service_data.items() if value is not None}
    if isinstance(output.get("data"), dict):
        output["data"] = {
            key: value for key, value in output["data"].items() if value is not None
        }
    return output


def prepare_notification(
    config: dict, domain: str, service: str, service_data: dict, language: str
) -> dict:
    """The data of a notification call: what is empty left out, critical, buttons.

    The test of a notification goes through it too, so that it is the same.
    """
    service_data = without_empty(service_data)
    if (domain, service) == ("notify", "send_message"):
        # a notify entity takes a message and a title only: the data written
        # for the phones of the same notification would make it refuse all
        return {
            key: value
            for key, value in service_data.items()
            if key in ("message", "title", "entity_id")
        }
    if is_mobile_app_notify(domain, service) and (
        config.get(const.ATTR_TYPE) == const.ATTR_NOTIFICATION
    ):
        if is_critical(config):
            service_data = with_critical(service_data)
        else:
            service_data = without_critical(service_data)
        service_data = with_buttons(service_data, config.get("buttons"), language)
    return service_data


def validate_sensors(trigger, open_sensors):
    """Check the optional sensor filter of a trigger."""
    wanted = trigger.get(const.ATTR_SENSORS) or []
    if not wanted:
        return True
    return any(sensor in (open_sensors or {}) for sensor in wanted)


def validate_silent(trigger, silent):
    """Check the optional silent/normal filter of a trigger."""
    mode = trigger.get(const.ATTR_SILENT) or "any"
    if mode == "silent":
        return bool(silent)
    if mode == "normal":
        return not silent
    return True


SENSOR_EVENTS = ("triggered", "pending", EVENT_ARM_FAILURE)
PROBLEM_STATUSES = ("check", "failed")
HEALTH_EVENTS = (EVENT_SENSOR_PROBLEM, EVENT_SENSOR_OK)
SILENT_EVENTS = ("triggered", "pending")


def validate_health_area(trigger, sensor_area):
    """A health trigger without area (or for all areas) matches every sensor."""
    area = trigger.get(const.ATTR_AREA)
    return not area or str(area) == str(sensor_area)


class AutomationHandler:
    """Handle automations."""

    def __init__(self, hass: HomeAssistant):  # noqa: PLR0915
        """Initialize automation handler."""
        self.hass = hass
        self._config = None
        self._subscriptions = []
        self._sensorTranslationCache = {}
        self._alarmTranslationCache = {}
        self._sensorTranslationLang = None
        self._alarmTranslationLang = None
        self._health_context = {}

        def async_update_config():
            """Automation config updated, reload the configuration."""
            self._config = self.hass.data[const.DOMAIN][
                "coordinator"
            ].store.async_get_automations()

        self._subscriptions.append(
            async_dispatcher_connect(
                hass, "alarmo_plus_automations_updated", async_update_config
            )
        )
        async_update_config()

        @callback
        async def async_alarm_state_changed(
            area_id: str, old_state: str, new_state: str
        ):
            if not old_state:
                # ignore automations at startup/restoring
                return

            if area_id:
                alarm_entity = self.hass.data[const.DOMAIN]["areas"][area_id]
            else:
                alarm_entity = self.hass.data[const.DOMAIN]["master"]

            if not alarm_entity:
                return

            _LOGGER.debug(
                "state of %s is updated from %s to %s",
                alarm_entity.entity_id,
                old_state,
                new_state,
            )

            if new_state in const.ARM_MODES:
                # we don't distinguish between armed modes for automations
                #   they are handled separately
                new_state = "armed"

            for automation_id, config in self._config.items():
                if not config[const.ATTR_ENABLED]:
                    continue
                for trigger in config[const.ATTR_TRIGGERS]:
                    if (
                        validate_area(trigger, area_id, self.hass)
                        and validate_modes(trigger, alarm_entity._arm_mode)
                        and validate_trigger(trigger, new_state, old_state)
                        and (
                            trigger.get(const.ATTR_EVENT) not in SENSOR_EVENTS
                            or validate_sensors(trigger, alarm_entity.open_sensors)
                        )
                        and (
                            trigger.get(const.ATTR_EVENT) not in SILENT_EVENTS
                            or validate_silent(trigger, alarm_entity.silent)
                        )
                    ):
                        await self.async_execute_automation(automation_id, alarm_entity)

        self._subscriptions.append(
            async_dispatcher_connect(
                self.hass, "alarmo_plus_state_updated", async_alarm_state_changed
            )
        )

        @callback
        async def async_handle_event(event: str, area_id: str, args: dict = {}):
            if event != const.EVENT_FAILED_TO_ARM:
                return
            if area_id:
                alarm_entity = self.hass.data[const.DOMAIN]["areas"][area_id]
            else:
                alarm_entity = self.hass.data[const.DOMAIN]["master"]

            _LOGGER.debug(
                "%s has failed to arm",
                alarm_entity.entity_id,
            )

            for automation_id, config in self._config.items():
                if not config[const.ATTR_ENABLED]:
                    continue
                for trigger in config[const.ATTR_TRIGGERS]:
                    if (
                        validate_area(trigger, area_id, self.hass)
                        and validate_modes(trigger, alarm_entity._arm_mode)
                        and validate_trigger(trigger, EVENT_ARM_FAILURE)
                        and validate_sensors(trigger, args.get("open_sensors"))
                    ):
                        await self.async_execute_automation(automation_id, alarm_entity)

        self._subscriptions.append(
            async_dispatcher_connect(self.hass, "alarmo_plus_event", async_handle_event)
        )

        @callback
        async def async_handle_health(entity_id: str, previous: str, result: dict):
            was_problem = previous in PROBLEM_STATUSES
            is_problem = result["status"] in PROBLEM_STATUSES
            if was_problem == is_problem:
                return
            event = EVENT_SENSOR_PROBLEM if is_problem else EVENT_SENSOR_OK
            sensor = (
                self.hass.data[const.DOMAIN]["coordinator"]
                .store.async_get_sensors()
                .get(entity_id)
            )
            if not sensor:
                return
            area_id = sensor["area"]
            alarm_entity = self.hass.data[const.DOMAIN]["areas"].get(area_id)
            if alarm_entity is None:
                return
            self._health_context = {**result, "event": event}
            for automation_id, config in self._config.items():
                if not config[const.ATTR_ENABLED]:
                    continue
                for trigger in config[const.ATTR_TRIGGERS]:
                    if (
                        trigger.get(const.ATTR_EVENT) == event
                        and validate_health_area(trigger, area_id)
                        and validate_sensors(trigger, {entity_id: result["status"]})
                    ):
                        await self.async_execute_automation(automation_id, alarm_entity)

        self._subscriptions.append(
            async_dispatcher_connect(
                self.hass, "alarmo_plus_sensor_health", async_handle_health
            )
        )

    def __del__(self):
        """Prepare for removal."""
        while len(self._subscriptions):
            self._subscriptions.pop()()

    async def async_execute_automation(
        self, automation_id: str, alarm_entity: AlarmoBaseEntity
    ):
        """Execute the specified automation."""
        # automation is a dict of AutomationEntry
        _LOGGER.debug(
            "Executing automation %s",
            automation_id,
        )

        config = self._config[automation_id]
        actions = config[const.ATTR_ACTIONS]
        calls = []
        errors: list[str] = []
        for action in actions:
            try:
                service_data = copy.copy(action[CONF_SERVICE_DATA])

                if action.get(ATTR_ENTITY_ID):
                    service_data[ATTR_ENTITY_ID] = action[ATTR_ENTITY_ID]

                if self._config[automation_id][CONF_TYPE] == const.ATTR_NOTIFICATION:
                    # recursively process all service_data (supports deep nesting)
                    service_data = await self._process_service_data(
                        service_data,
                        alarm_entity,
                    )

                domain, service = action[ATTR_SERVICE].split(".")

                service_data = prepare_notification(
                    config, domain, service, service_data, self.hass.config.language
                )

                calls.append(
                    self.hass.services.async_call(
                        domain,
                        service,
                        service_data,
                        blocking=True,
                        context={},
                    )
                )
            except HomeAssistantError as e:
                _LOGGER.error(
                    "Execution of action %s failed, reason: %s",
                    automation_id,
                    e,
                )
                errors.append(str(e))

        # the calls run in the background, as before; their outcome goes to the
        # logbook of the area, so that one can check a notification went out
        self.hass.async_create_task(
            self._async_report_run(automation_id, config, alarm_entity, calls, errors)
        )

    async def _async_report_run(
        self, automation_id, config, alarm_entity, calls, errors
    ):
        """Wait for the calls of a run and log whether they succeeded."""
        results = await asyncio.gather(*calls, return_exceptions=True)
        for result in results:
            if isinstance(result, Exception):
                _LOGGER.error(
                    "Execution of action %s failed, reason: %s",
                    automation_id,
                    result,
                )
                errors.append(str(result) or type(result).__name__)
        kind = (
            "notification" if config[CONF_TYPE] == const.ATTR_NOTIFICATION else "action"
        )
        name = config.get("name") or automation_id
        if errors:
            message = f"{kind} failed: {name} (reason: {errors[0]})"
        else:
            message = f"{kind} {'sent' if kind == 'notification' else 'done'}: {name}"
        self.hass.bus.async_fire(
            f"{const.DOMAIN}_activity",
            {
                "name": getattr(alarm_entity, "name", None) or const.NAME,
                "entity_id": alarm_entity.entity_id,
                "message": message,
            },
        )

    async def _process_service_data(
        self, obj, alarm_entity, depth: int = 0, max_depth: int = 10
    ):
        """Recursively process service_data replacing wildcards and templates safely."""
        if depth > max_depth:
            return obj

        # Handle strings
        if isinstance(obj, str):
            return await self.replace_wildcards_in_string(obj, alarm_entity)

        # Handle dictionaries
        if isinstance(obj, dict):
            processed = {}
            for k, v in obj.items():
                processed[k] = await self._process_service_data(
                    v,
                    alarm_entity,
                    depth + 1,
                    max_depth,
                )
            return processed

        # Handle lists
        if isinstance(obj, list):
            return [
                await self._process_service_data(
                    item,
                    alarm_entity,
                    depth + 1,
                    max_depth,
                )
                for item in obj
            ]
        # Other types (int, float, bool, None, etc.)
        return obj

    def get_automations_by_area(self, area_id: str):
        """Get automations for specified area."""
        result = []
        for automation_id, config in self._config.items():
            if any(
                el[const.ATTR_AREA] == area_id for el in config[const.ATTR_TRIGGERS]
            ):
                result.append(automation_id)

        return result

    async def replace_wildcards_in_string(  # noqa: PLR0912
        self, input: str, alarm_entity: AlarmoBaseEntity
    ):
        """Look for wildcards in string and replace them with content."""
        # process wildcard '{{open_sensors}}'
        res = re.search(r"{{open_sensors(\|lang=([^}]+))?(\|format=short)?}}", input)
        if res:
            lang = res.group(2) if res.group(2) else "en"
            names_only = True if res.group(3) else False

            open_sensors = ""
            if alarm_entity.open_sensors:
                parts = []
                for entity_id, status in alarm_entity.open_sensors.items():
                    if names_only:
                        parts.append(friendly_name_for_entity_id(entity_id, self.hass))
                    else:
                        parts.append(
                            await self.async_get_open_sensor_string(
                                entity_id, status, lang
                            )
                        )
                open_sensors = ", ".join(parts)
            input = input.replace(res.group(0), open_sensors)

        # process wildcard '{{bypassed_sensors}}'
        if "{{bypassed_sensors}}" in input:
            bypassed_sensors = ""
            if alarm_entity.bypassed_sensors and len(alarm_entity.bypassed_sensors):
                parts = []
                for entity_id in alarm_entity.bypassed_sensors:
                    name = friendly_name_for_entity_id(entity_id, self.hass)
                    parts.append(name)
                bypassed_sensors = ", ".join(parts)
            input = input.replace("{{bypassed_sensors}}", bypassed_sensors)

        # process wildcard '{{arm_mode}}'
        res = re.search(r"{{arm_mode(\|lang=([^}]+))?}}", input)
        if res:
            lang = res.group(2) if res.group(2) else "en"
            arm_mode = await self.async_get_arm_mode_string(alarm_entity.arm_mode, lang)

            input = input.replace(res.group(0), arm_mode)

        # wildcards of the sensor health events
        if "{{sensor_" in input or "{{problem_sensors}}" in input:
            ctx = self._health_context or {}
            language = self.hass.config.language
            input = input.replace("{{sensor_name}}", str(ctx.get("name", "")))
            input = input.replace("{{sensor_status}}", str(ctx.get("status", "")))
            input = input.replace(
                "{{sensor_reason}}", describe(ctx, language) if ctx else ""
            )
            health = self.hass.data[const.DOMAIN].get("health")
            problems = (
                ", ".join(
                    f"{r['name']} ({describe(r, language)})" for r in health.problems
                )
                if health
                else ""
            )
            input = input.replace("{{problem_sensors}}", problems)

        # process wildcard '{{changed_by}}'
        if "{{changed_by}}" in input:
            changed_by = alarm_entity.changed_by if alarm_entity.changed_by else ""
            input = input.replace("{{changed_by}}", changed_by)

        # process wildcard '{{delay}}'
        if "{{delay}}" in input:
            delay = str(alarm_entity.delay) if alarm_entity.delay else ""
            input = input.replace("{{delay}}", delay)

        # process HA templates
        if is_template_string(input):
            input = Template(input, self.hass).async_render()
            _LOGGER.debug("Processed HA template, result:(%s) %s", type(input), input)

        return input

    async def async_get_open_sensor_string(
        self, entity_id: str, state: str, language: str
    ):
        """Get translation for sensor states."""
        if self._sensorTranslationCache and self._sensorTranslationLang == language:
            translations = self._sensorTranslationCache
        else:
            translations = await async_get_translations(
                self.hass, language, "device_automation", ["binary_sensor"]
            )

            self._sensorTranslationCache = translations
            self._sensorTranslationLang = language

        entity = self.hass.states.get(entity_id)

        device_type = (
            entity.attributes["device_class"]
            if entity and "device_class" in entity.attributes
            else None
        )

        if state == STATE_OPEN:
            translation_key = (
                f"component.binary_sensor.device_automation.condition_type.{ENTITY_CONDITIONS[device_type][0]['type']}"
                if device_type in ENTITY_CONDITIONS
                else None
            )
            if translation_key and translation_key in translations:
                string = translations[translation_key]
            else:
                string = "{entity_name} is open"
        elif state == STATE_CLOSED:
            translation_key = (
                f"component.binary_sensor.device_automation.condition_type.{ENTITY_CONDITIONS[device_type][1]['type']}"
                if device_type in ENTITY_CONDITIONS
                else None
            )
            if translation_key and translation_key in translations:
                string = translations[translation_key]
            else:
                string = "{entity_name} is closed"

        elif state == STATE_UNAVAILABLE:
            string = "{entity_name} is unavailable"

        else:
            string = "{entity_name} is unknown"

        name = friendly_name_for_entity_id(entity_id, self.hass)
        string = string.replace("{entity_name}", name)

        return string

    async def async_get_arm_mode_string(self, arm_mode: str, language: str):
        """Get translation for alarm arm mode."""
        if self._alarmTranslationCache and self._alarmTranslationLang == language:
            translations = self._alarmTranslationCache
        else:
            translations = await async_get_translations(
                self.hass, language, "entity_component", ["alarm_control_panel"]
            )

            self._alarmTranslationCache = translations
            self._alarmTranslationLang = language

        translation_key = (
            f"component.alarm_control_panel.entity_component._.state.{arm_mode}"
            if arm_mode
            else None
        )

        if translation_key and translation_key in translations:
            return translations[translation_key]
        elif arm_mode:
            return " ".join(w.capitalize() for w in arm_mode.split("_"))
        else:
            return ""
