// one colour and icon per alarm state, so that the modes can be told apart at a glance
export type AlarmStyle = { color: string; icon: string };

const STYLES: Record<string, AlarmStyle> = {
  disarmed: { color: '#43a047', icon: 'mdi:shield-off-outline' },
  armed_home: { color: '#ff8c00', icon: 'mdi:shield-home' },
  armed_away: { color: '#e53935', icon: 'mdi:shield-lock' },
  armed_night: { color: '#5c6bc0', icon: 'mdi:shield-moon' },
  armed_vacation: { color: '#039be5', icon: 'mdi:shield-airplane' },
  armed_custom_bypass: { color: '#00897b', icon: 'mdi:shield-star' },
  arming: { color: '#fdd835', icon: 'mdi:shield-sync' },
  pending: { color: '#f9a825', icon: 'mdi:shield-alert' },
  triggered: { color: '#d500f9', icon: 'mdi:bell-ring' },
};

export const alarmStyle = (state: string): AlarmStyle =>
  STYLES[state] || { color: 'var(--secondary-text-color, #727272)', icon: 'mdi:shield' };

export const tint = (color: string, percent = 16) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;
