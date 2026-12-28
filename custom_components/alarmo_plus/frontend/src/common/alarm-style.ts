// one colour and icon per alarm state, so that the modes can be told apart at a glance
export type AlarmStyle = { color: string; icon: string };

const STYLES: Record<string, AlarmStyle> = {
  disarmed: { color: '#43a047', icon: 'mdi:shield-off-outline' },
  armed_home: { color: '#00897b', icon: 'mdi:shield-home' },
  armed_away: { color: '#f9a825', icon: 'mdi:shield-lock' },
  armed_night: { color: '#5c6bc0', icon: 'mdi:shield-moon' },
  armed_vacation: { color: '#8e24aa', icon: 'mdi:shield-airplane' },
  armed_custom_bypass: { color: '#d81b60', icon: 'mdi:shield-star' },
  arming: { color: '#ef6c00', icon: 'mdi:shield-sync' },
  pending: { color: '#ef6c00', icon: 'mdi:shield-alert' },
  triggered: { color: '#d93025', icon: 'mdi:bell-ring' },
};

export const alarmStyle = (state: string): AlarmStyle =>
  STYLES[state] || { color: 'var(--secondary-text-color, #727272)', icon: 'mdi:shield' };

export const tint = (color: string, percent = 16) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;
