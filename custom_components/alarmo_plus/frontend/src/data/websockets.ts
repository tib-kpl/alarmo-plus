import {
  AlarmoConfig,
  AlarmoModeConfig,
  AlarmoSensor,
  Dictionary,
  AlarmoUser,
  EArmModes,
  AlarmoAutomation,
  AlarmoArea,
  SensorGroup,
  HomeAssistant,
} from '../types';

export const fetchConfig = (hass: HomeAssistant): Promise<AlarmoConfig> =>
  hass.callWS({
    type: 'alarmo_plus/config',
  });

export const fetchSensors = (hass: HomeAssistant): Promise<Dictionary<AlarmoSensor>> =>
  hass.callWS({
    type: 'alarmo_plus/sensors',
  });

export const fetchUsers = (hass: HomeAssistant): Promise<Dictionary<AlarmoUser>> =>
  hass.callWS({
    type: 'alarmo_plus/users',
  });

export const fetchAutomations = (hass: HomeAssistant): Promise<Dictionary<AlarmoAutomation>> =>
  hass.callWS({
    type: 'alarmo_plus/automations',
  });

export const fetchSensorGroups = (hass: HomeAssistant): Promise<Dictionary<SensorGroup>> =>
  hass.callWS({
    type: 'alarmo_plus/sensor_groups',
  });

export const saveConfig = (hass: HomeAssistant, config: Partial<AlarmoConfig>): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/config', config);
};

export const saveModeConfig = (
  hass: HomeAssistant,
  config: Partial<AlarmoModeConfig> & { mode: EArmModes }
): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/mode', config);
};

export const saveSensor = (
  hass: HomeAssistant,
  config: Partial<AlarmoSensor> & { entity_id: string }
): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/sensors', config);
};

export const deleteSensor = (hass: HomeAssistant, entity_id: string): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/sensors', {
    entity_id: entity_id,
    remove: true,
  });
};

type saveUserResult = { success: boolean, error?: string };
export const saveUser = (hass: HomeAssistant, config: Partial<AlarmoUser>): Promise<saveUserResult> => {
  return hass.callApi('POST', 'alarmo_plus/users', config);
};

export const deleteUser = (hass: HomeAssistant, user_id: string): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/users', {
    user_id: user_id,
    remove: true,
  });
};

export const saveAutomation = (hass: HomeAssistant, config: Partial<AlarmoAutomation>): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/automations', config);
};

export const deleteAutomation = (hass: HomeAssistant, automation_id: string): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/automations', {
    automation_id: automation_id,
    remove: true,
  });
};

export const fetchAreas = (hass: HomeAssistant): Promise<Dictionary<AlarmoArea>> =>
  hass.callWS({
    type: 'alarmo_plus/areas',
  });

export const saveArea = (hass: HomeAssistant, config: Partial<AlarmoArea>): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/area', config);
};

export const deleteArea = (hass: HomeAssistant, area_id: string): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/area', {
    area_id: area_id,
    remove: true,
  });
};

export const saveSensorGroup = (hass: HomeAssistant, config: Partial<SensorGroup>): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/sensor_groups', config);
};

export const deleteSensorGroup = (hass: HomeAssistant, group_id: string): Promise<boolean> => {
  return hass.callApi('POST', 'alarmo_plus/sensor_groups', {
    group_id: group_id,
    remove: true,
  });
};

export const fetchLegacyAlarmo = (hass: HomeAssistant): Promise<{ available: boolean }> =>
  hass.callWS({ type: 'alarmo_plus/legacy_alarmo' });

export interface ImportAlarmoResult {
  success: boolean;
  error?: string;
  areas?: number;
  sensors?: number;
  users?: number;
  automations?: number;
}

export const importAlarmo = (hass: HomeAssistant): Promise<ImportAlarmoResult> =>
  hass.callApi('POST', 'alarmo_plus/import_alarmo', { remove_old: true });

export interface SensorHealth {
  entity_id: string;
  name: string;
  device_id?: string | null;
  device_name?: string | null;
  status: 'ok' | 'learning' | 'watch' | 'check' | 'failed';
  reason: string;
  battery: number | null;
  source: string;
  silent_for?: number;
  typical_gap?: number | null;
  strip?: (number | null)[];
  strip_start?: number;
  strip_window?: number;
}

export interface ConfigFinding {
  level: 'error' | 'warning';
  kind: string;
  name?: string;
  entity_id?: string;
  service?: string;
}

export const fetchConfigCheck = (hass: HomeAssistant): Promise<ConfigFinding[]> =>
  hass.callWS({ type: 'alarmo_plus/config_check' });

export const fetchSensorHealth = (hass: HomeAssistant): Promise<Dictionary<SensorHealth>> =>
  hass.callWS({ type: 'alarmo_plus/sensor_health' });

export interface SensorActivity {
  start: number;
  window: number;
  sensors: Dictionary<{ strip: (number | null)[] }>;
}

export const fetchSensorActivity = (hass: HomeAssistant): Promise<SensorActivity> =>
  hass.callWS({ type: 'alarmo_plus/sensor_activity' });

export interface DeviceActivity {
  start: number;
  window: number;
  keypads: Dictionary<{ strip: (number | null)[] }>;
  sirens: Dictionary<{ strip: (number | null)[] }>;
}

export const fetchDeviceActivity = (hass: HomeAssistant): Promise<DeviceActivity> =>
  hass.callWS({ type: 'alarmo_plus/device_activity' });

export type HealthLevel = 'now' | 'daily' | 'off';
export const HEALTH_KINDS = ['failed', 'check', 'battery'] as const;

export interface HealthNotificationSettings {
  targets: string[];
  levels: Record<(typeof HEALTH_KINDS)[number], HealthLevel>;
  summary_time: string;
  quiet: { enabled: boolean; start: string; end: string };
  recovered: boolean;
  critical_alerts: boolean;
  repairs: boolean;
  weekly_summary: boolean;
  weekly_day: number;
  available_targets: { value: string; name: string; phone: boolean }[];
}

export const fetchHealthNotifications = (hass: HomeAssistant): Promise<HealthNotificationSettings> =>
  hass.callWS({ type: 'alarmo_plus/health_notifications' });

export const saveHealthNotifications = (hass: HomeAssistant, changes: Record<string, any>): Promise<void> =>
  hass.callWS({ type: 'alarmo_plus/health_notifications_set', ...changes });

export const sendHealthNotification = (hass: HomeAssistant, action: 'test' | 'summary' | 'simulate'): Promise<void> =>
  hass.callWS({ type: 'alarmo_plus/health_notifications_test', action });
