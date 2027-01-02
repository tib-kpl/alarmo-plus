import { html } from 'lit';

import '../components/alarmo-activity-strip';
import { localize } from '../../localize/localize';
import { DeviceActivity } from '../data/websockets';
import { HomeAssistant } from '../types';

/** The changes of a keypad or siren over the last days, as in the list of sensors. */
export const deviceActivityStrip = (
  hass: HomeAssistant,
  activity: DeviceActivity | undefined,
  kind: 'keypads' | 'sirens',
  id: string,
  enabled: boolean
) => {
  const item = activity?.[kind]?.[id];
  if (!item) return html``;
  const t = (key: string) => localize(`common.device_activity.${key}`, hass.language);
  return html`<alarmo-activity-strip
    .strip=${item.strip}
    .start=${activity!.start}
    .window=${activity!.window}
    .lang=${hass.language}
    .texts=${{
      label: t('label'),
      total: t('total'),
      count: t('count'),
      none: t('none'),
      nothing_yet: t('nothing_yet'),
      no_data: t('no_data'),
    }}
    ?disabled=${!enabled}
  ></alarmo-activity-strip>`;
};

/** How often the charts are read again while the list is shown. */
export const ACTIVITY_REFRESH = 5 * 60 * 1000;
