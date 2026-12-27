import { css, html, type TemplateResult } from 'lit';
import './camera-tile';
import { t } from './i18n';
import { moreInfo } from './navigate';
import type { Tile } from './panels';
import type { Hass } from './types';

export const tileStyles = css`
  .panels { position: absolute; top: 16px; bottom: 16px; z-index: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 2px; }
  .panels.right { right: 16px; }
  .panels.left { left: 16px; top: 68px; bottom: 68px; }
  .tile { display: flex; align-items: center; gap: 10px; padding: 12px; min-height: 60px; text-align: left; }
  .tile ha-icon { color: #c4b5fd; }
  .tile b { display: block; font-size: 16px; font-weight: 600; line-height: 1.2; }
  .tile small { display: block; font-size: 12px; opacity: 0.8; }
  .list hdc-camera-tile { grid-column: 1 / -1; }
`;

/** What an entity is called and says, for a marker or a tile. */
export function describeEntity(hass: Hass, entity: string, name?: string): { label: string; value: string; icon: string } {
  const state = hass.states[entity];
  const isCamera = entity.startsWith('camera.');
  const label = name ?? state?.attributes.friendly_name ?? entity;
  const value = isCamera ? '' : state ? (hass.formatEntityState?.(state) ?? state.state) : t('no_data', hass.language);
  const icon = isCamera ? 'mdi:cctv' : (state?.attributes.icon ?? 'mdi:information-outline');
  return { label, value, icon };
}

/** One tile of a side panel. `live` is false while the tile is out of sight. */
export function renderTile(host: HTMLElement, hass: Hass, tile: Tile, live: boolean): TemplateResult {
  if (tile.kind === 'camera') {
    return html`<hdc-camera-tile .hass=${hass} .entity=${tile.entity} .name=${tile.name} .live=${live}></hdc-camera-tile>`;
  }
  const { label, value, icon } = describeEntity(hass, tile.entity, tile.name);
  return html`<button class="tile entity glass" aria-label=${`${label}: ${value}`} @click=${() => moreInfo(host, tile.entity)}>
    <ha-icon icon=${icon}></ha-icon><span><small>${label}</small><b>${value}</b></span></button>`;
}
