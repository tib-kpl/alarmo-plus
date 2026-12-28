import { localize } from '../../localize/localize';
import { SensorHealth } from '../data/websockets';

export const formatDuration = (seconds: number): string => {
  const units: [number, string][] = [
    [86400, 'd'],
    [3600, 'h'],
    [60, 'min'],
  ];
  for (const [size, label] of units) if (seconds >= size) return `${Math.round(seconds / size)} ${label}`;
  return `${Math.round(seconds)} s`;
};

/** Readable reason of a sensor health result, battery level included. */
export const healthReason = (item: Pick<SensorHealth, 'reason' | 'silent_for' | 'battery'>, language: string): string => {
  let text = '';
  if (item.reason == 'silent' && item.silent_for) {
    text = localize('panels.health.reasons.silent', language, '{time}', formatDuration(item.silent_for));
  } else if (item.reason) {
    const key = `panels.health.reasons.${item.reason}`;
    const translated = localize(key, language);
    text = translated && translated !== key ? translated : item.reason;
  }
  if (item.battery !== null && item.battery !== undefined) text = text ? `${text} (${Math.round(item.battery)}%)` : `${Math.round(item.battery)}%`;
  return text;
};

const RANK = { ok: 0, learning: 0, watch: 1, check: 2, failed: 3 };

/** One result per device (the worst of its sensors), named after the device. */
export const byDevice = (health: Record<string, SensorHealth>): SensorHealth[] => {
  const worst: Record<string, SensorHealth> = {};
  for (const item of Object.values(health)) {
    const key = item.device_id || item.entity_id;
    if (!worst[key] || RANK[item.status] > RANK[worst[key].status]) worst[key] = item;
  }
  return Object.values(worst).map(item => ({ ...item, name: item.device_name || item.name }));
};
