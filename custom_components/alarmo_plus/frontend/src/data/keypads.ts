import { HomeAssistant } from '../types';

export type KeypadOption = 'force_arm' | 'panic_trigger';

export interface KeypadConfig {
  id?: string;
  name: string;
  device_id: string;
  model: string;
  area: string | null;
  enabled: boolean;
  force_arm: boolean;
  panic_trigger: boolean;
}

export interface KeypadEvent {
  key: string;
  result: string;
  sensors: string[];
  at: string;
}

export interface KeypadModelInfo {
  model: string;
  options: KeypadOption[];
  trigger_key: string | null;
}

export interface KeypadsData {
  keypads: KeypadConfig[];
  last_event: Record<string, KeypadEvent>;
  models: KeypadModelInfo[];
  available: { device_id: string; name: string; model: string }[];
}

export const KEYPAD_DISPLAYS = [
  'disarmed',
  'armed_home',
  'armed_night',
  'armed_away',
  'arming',
  'pending',
  'triggered',
  'bypass',
  'invalid_code',
] as const;

export const DEFAULT_KEYPAD: KeypadConfig = {
  name: '',
  device_id: '',
  model: 'ring_v2',
  area: null,
  enabled: true,
  force_arm: true,
  panic_trigger: false,
};

export const fetchKeypads = (hass: HomeAssistant): Promise<KeypadsData> =>
  hass.callWS({ type: 'alarmo_plus/keypads' });

export const saveKeypad = (hass: HomeAssistant, keypad: KeypadConfig): Promise<{ id: string }> => {
  const { id, ...rest } = keypad;
  return hass.callWS({ type: 'alarmo_plus/keypads_save', ...rest, ...(id ? { keypad_id: id } : {}) });
};

export const removeKeypad = (hass: HomeAssistant, id: string): Promise<void> =>
  hass.callWS({ type: 'alarmo_plus/keypads_remove', keypad_id: id });

export const testKeypad = (hass: HomeAssistant, id: string, display?: string): Promise<{ result: string }> =>
  hass.callWS({ type: 'alarmo_plus/keypads_action', id_keypad: id, ...(display ? { display } : {}) });
