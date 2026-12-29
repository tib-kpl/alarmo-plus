import { HomeAssistant } from '../types';

export const INDICATOR_STATES = [
  'disarmed',
  'armed_home',
  'armed_away',
  'armed_night',
  'armed_custom_bypass',
  'armed_vacation',
  'arming',
  'pending',
  'triggered',
];

export const INDICATOR_ARM_MODES = INDICATOR_STATES.filter(e => e.startsWith('armed_'));

// short-lived states: they can stay shown until the alarm changes again
export const INDICATOR_UNTIL_CHANGE_STATES = ['arming', 'pending', 'triggered'];

export interface IndicatorStateConfig {
  enabled: boolean;
  color: string;
  blinks: number;
  only_from: string[];
  blink_color: boolean;
  blink_plain: boolean;
  lights: string[];
  until_change: boolean;
}

export interface IndicatorsConfig {
  enabled: boolean;
  lights: string[];
  duration: number;
  brightness: number;
  blink_interval: number;
  states: Record<string, IndicatorStateConfig>;
  last_change?: { state: string; result: string; at: string } | null;
}

export const fetchIndicators = (hass: HomeAssistant): Promise<IndicatorsConfig> =>
  hass.callWS({ type: 'alarmo_plus/indicators' });

export const saveIndicators = (
  hass: HomeAssistant,
  config: Partial<IndicatorsConfig> | { states: Record<string, Partial<IndicatorStateConfig>> }
): Promise<boolean> => hass.callApi('POST', 'alarmo_plus/indicators', config);
