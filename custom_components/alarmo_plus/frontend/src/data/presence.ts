import { Dictionary, HomeAssistant } from '../types';
import { navigate } from '../helpers';
import { fireEvent } from '../fire_event';

export interface AlarmoPresence {
  simulation_id?: string;
  name: string;
  entity_id?: string | null;
  entities: string[];
  labels: string[];
  delta: number;
  random: number;
  interval: number;
  restore_states: boolean;
  unavailable_as_off: boolean;
  brightness: number;
  modes: string[];
  keep_on_entities: string[];
  illuminance_entity: string;
  illuminance_threshold: number;
  variety: boolean;
  same_day_type: boolean;
  look_days: number;
  look_journal?: { entries: number; bytes: number };
  shutters?: Shutters;
}

export interface Shutters {
  enabled: boolean;
  entities: string[];
  open_mode: 'sunrise' | 'time';
  open_offset: number;
  open_time: string;
  close_mode: 'sunset' | 'time';
  close_offset: number;
  close_time: string;
  restore: boolean;
  random_minutes: number;
  stagger_seconds: number;
  open_position: number;
  closed_position: number;
  heat_enabled: boolean;
  heat_position: number;
  lux_entity: string;
  lux_threshold: number;
  temp_entity: string;
  temp_threshold: number;
  weather_entity: string;
  sun_elevation_min: number;
}

export const defaultShutters = (): Shutters => ({
  enabled: false,
  entities: [],
  open_mode: 'sunrise',
  open_offset: 15,
  open_time: '08:00',
  close_mode: 'sunset',
  close_offset: 15,
  close_time: '21:00',
  restore: false,
  random_minutes: 20,
  stagger_seconds: 30,
  open_position: 100,
  closed_position: 0,
  heat_enabled: false,
  heat_position: 30,
  lux_entity: '',
  lux_threshold: 30000,
  temp_entity: '',
  temp_threshold: 26,
  weather_entity: '',
  sun_elevation_min: 25,
});

export interface PresenceEvent {
  datetime: string;
  entity_id: string;
  state: string;
}

export const defaultPresence = (): AlarmoPresence => ({
  name: '',
  entities: [],
  labels: [],
  delta: 7,
  random: 0,
  interval: 30,
  restore_states: false,
  unavailable_as_off: false,
  brightness: 0,
  modes: [],
  keep_on_entities: [],
  illuminance_entity: '',
  illuminance_threshold: 50,
  variety: true,
  same_day_type: true,
  look_days: 14,
});

export const PRESENCE_MODES = ['armed_away', 'armed_home', 'armed_night', 'armed_custom_bypass', 'armed_vacation'];

// domains that the simulation knows how to drive
export const PRESENCE_DOMAINS = [
  'light',
  'switch',
  'cover',
  'media_player',
  'input_boolean',
  'input_select',
  'select',
  'fan',
  'group',
  'automation',
  'script',
];

export const fetchPresence = (hass: HomeAssistant): Promise<Dictionary<AlarmoPresence>> =>
  hass.callWS({ type: 'alarmo_plus/presence' });

export const savePresence = (hass: HomeAssistant, config: Partial<AlarmoPresence>): Promise<boolean> =>
  hass.callApi('POST', 'alarmo_plus/presence', config);

export const deletePresence = (hass: HomeAssistant, simulation_id: string): Promise<boolean> =>
  hass.callApi('POST', 'alarmo_plus/presence', { simulation_id, remove: true });

export const importPresence = (hass: HomeAssistant): Promise<{ success: boolean; imported: number }> =>
  hass.callApi('POST', 'alarmo_plus/presence_import', {});

// Open the editor as a new history entry, so that "back" returns to the list.
export const openPresenceEditor = (path: string) => {
  history.pushState({ alarmoFromList: true }, '', path);
  fireEvent(window, 'location-changed', { replace: false });
};

// Leave the editor: go back when it was opened from the list, else replace.
export const closePresenceEditor = (node: any, listPath: string) => {
  if (history.state?.alarmoFromList) history.back();
  else navigate(node, listPath, true);
};

export const fetchLegacyPresence = (hass: HomeAssistant): Promise<{ available: boolean }> =>
  hass.callWS({ type: 'alarmo_plus/legacy_presence' });
