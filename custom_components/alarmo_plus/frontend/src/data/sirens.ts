import { HomeAssistant } from '../types';

export const SIREN_DOMAINS = ['siren', 'switch', 'input_boolean'];

export interface SirensConfig {
  enabled: boolean;
  sirens: string[];
  areas: string[];
  max_minutes: number;
  volume: number | null;
  // live status
  active?: string[];
  reason?: 'alarm' | 'test' | null;
  last_event?: { action: string; reason: string; area: string | null; at: string } | null;
}

export const fetchSirens = (hass: HomeAssistant): Promise<SirensConfig> =>
  hass.callWS({ type: 'alarmo_plus/sirens' });

export const saveSirens = (hass: HomeAssistant, config: Partial<SirensConfig>): Promise<boolean> =>
  hass.callApi('POST', 'alarmo_plus/sirens', config);

export const sirensAction = (hass: HomeAssistant, action: 'test' | 'stop'): Promise<{ result: string }> =>
  hass.callWS({ type: 'alarmo_plus/sirens_action', action });
