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
