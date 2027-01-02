import { HomeAssistant } from '../types';

export const SIREN_DOMAINS = ['siren', 'switch', 'input_boolean'];

export type SirenTest = 'siren' | 'green' | 'logo' | 'squawk';
export type LogoMode = 'off' | 'on' | 'night';

/** One siren: a generic one (an entity) or a device of a known model. */
export interface SirenItem {
  id?: string;
  name: string;
  model: string;
  enabled: boolean;
  entity_id: string;
  device_id: string;
  volume: number | null;
  max_minutes?: number | null;
  // Ring Alarm Outdoor Siren
  test_volume?: number;
  logo?: LogoMode;
  logo_brightness?: number;
  green_transitions?: string[];
  green_states?: string[];
  green_flashes?: number;
  area?: string | null;
  // generic siren: one of the tones it offers (None: its own)
  tone?: string | number | null;
  // Zigbee warning device (ZHA, Zigbee2MQTT)
  warning_mode?: string;
  strobe?: boolean;
  strobe_level?: string;
  squawk_transitions?: string[];
  squawk_level?: string;
  squawk_strobe?: boolean;
}

/** A value a Zigbee siren takes: one of its choices, or within its range. */
export interface ZigbeeSetting {
  property: string;
  values?: (string | number)[];
  min?: number;
  max?: number;
  unit?: string;
}

/** What a Zigbee siren can do, as Zigbee2MQTT (or ZHA) describes it. */
export interface ZigbeeCaps {
  kind: 'warning' | 'switch' | null;
  // warning (IAS WD)
  modes?: string[];
  levels?: string[];
  strobe?: boolean;
  strobe_level?: boolean;
  squawk?: boolean;
  // switch (Tuya, Sonoff...)
  sound?: ZigbeeSetting;
  volume?: ZigbeeSetting;
  duration?: ZigbeeSetting;
}

/** Sound levels of a Zigbee warning device. */
export const ZIGBEE_LEVELS = ['low', 'medium', 'high', 'very_high'];

/** Kinds of sound of a Zigbee warning device. */
export const WARNING_MODES = ['burglar', 'fire', 'emergency', 'police_panic', 'fire_panic', 'emergency_panic'];

/** SirenEntityFeature.TONES */
export const FEATURE_TONES = 4;

export interface SirenModelInfo {
  model: string;
  uses_entity: boolean;
  defaults: Partial<SirenItem>;
  tests: SirenTest[];
}

export interface SirensConfig {
  enabled: boolean;
  sirens: SirenItem[];
  areas: string[];
  max_minutes: number;
  volume: number | null;
  // live status
  active?: string[];
  reason?: 'alarm' | 'test' | null;
  last_event?: { action: string; reason: string; area: string | null; at: string } | null;
  models?: SirenModelInfo[];
  available?: { device_id: string; name: string; model: string; caps?: ZigbeeCaps }[];
  night?: boolean;
}

/** The settled states between which a change can flash the green light. */
export const SETTLED_STATES = ['disarmed', 'armed_home', 'armed_away', 'armed_night'];

/** "from>to": every change between two settled states, and the end of an alarm. */
export const GREEN_TRANSITIONS = [
  ...SETTLED_STATES.reduce(
    (all: string[], from) => all.concat(SETTLED_STATES.filter(to => to != from).map(to => `${from}>${to}`)),
    []
  ),
  'triggered>disarmed',
];

/** The states of the alarm the green light can show. */
export const GREEN_STATES = ['arming', 'armed_away', 'armed_home', 'armed_night', 'disarmed', 'pending', 'triggered'];

export const fetchSirens = (hass: HomeAssistant): Promise<SirensConfig> =>
  hass.callWS({ type: 'alarmo_plus/sirens' });

export const saveSirens = (hass: HomeAssistant, config: Partial<SirensConfig>): Promise<boolean> =>
  hass.callApi('POST', 'alarmo_plus/sirens', config);

export const sirensAction = (hass: HomeAssistant, action: 'test' | 'stop'): Promise<{ result: string }> =>
  hass.callWS({ type: 'alarmo_plus/sirens_action', action });

export const saveSiren = (hass: HomeAssistant, siren: SirenItem): Promise<{ id: string }> => {
  const { id, ...rest } = siren;
  return hass.callWS({ type: 'alarmo_plus/sirens_save', ...rest, ...(id ? { siren_id: id } : {}) });
};

export const removeSiren = (hass: HomeAssistant, id: string): Promise<void> =>
  hass.callWS({ type: 'alarmo_plus/sirens_remove', siren_id: id });

export const testSiren = (hass: HomeAssistant, id: string, what: SirenTest): Promise<{ result: string }> =>
  hass.callWS({ type: 'alarmo_plus/sirens_action', action: `test_${what}`, siren_id: id });
