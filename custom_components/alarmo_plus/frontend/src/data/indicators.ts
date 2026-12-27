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

export interface IndicatorsConfig {
  enabled: boolean;
  lights: string[];
  duration: number;
  brightness: number;
  blink_interval: number;
  states: Record<string, { enabled: boolean; color: string; blinks: number }>;
  last_change?: { state: string; result: string; at: string } | null;
}

export const fetchIndicators = (hass: HomeAssistant): Promise<IndicatorsConfig> =>
  hass.callWS({ type: 'alarmo_plus/indicators' });

export const saveIndicators = (
  hass: HomeAssistant,
  config: Partial<IndicatorsConfig> | { states: Record<string, { enabled?: boolean; color?: string; blinks?: number }> }
): Promise<boolean> => hass.callApi('POST', 'alarmo_plus/indicators', config);
