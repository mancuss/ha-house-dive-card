import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { t } from './i18n';
import { moreInfo } from './navigate';
import { shared } from './styles';
import type { Hass } from './types';

const SNAPSHOT_MS = 10_000;

/** A still picture's address that the browser will fetch again for every `shot`. */
export const freshPicture = (url: string, shot: number): string =>
  url.startsWith('data:') ? url : `${url}${url.includes('?') ? '&' : '?'}_shot=${shot}`;
const RETRY_MS = 5_000;

/** A camera picture that plays by itself. Click opens Home Assistant's camera window. */
export class CameraTile extends LitElement {
  static properties = {
    hass: { attribute: false }, entity: {}, name: {}, live: { type: Boolean }, shot: { state: true }, src: { state: true }, failed: { state: true },
  };
  declare hass: Hass;
  declare entity: string;
  declare name: string | undefined;
  /** Off while the tile is out of sight, so the stream is closed. */
  declare live: boolean;
  declare shot: number;
  /** Kept while it plays: the camera's token changes every few minutes, and following it would restart the stream. */
  declare src: string | undefined;
  /** The picture did not load; tried again shortly. */
  declare failed: boolean;
  private timer?: ReturnType<typeof setInterval>;
  private retry?: ReturnType<typeof setTimeout>;

  static styles = [shared, css`
    :host { display: block; }
    .tile { display: block; width: 100%; position: relative; overflow: hidden; background: #0b1428; aspect-ratio: 16 / 9; text-align: left; }
    img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .caption { position: absolute; left: 12px; right: 12px; bottom: 8px; display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 600; text-shadow: 0 1px 4px #000; }
    .live { font-weight: 400; opacity: 0.85; }
    .live::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: #f87171; }
    .off { display: flex; align-items: center; justify-content: center; gap: 8px; opacity: 0.7; font-size: 14px; }
  `];

  constructor() {
    super();
    this.live = true;
    this.shot = 0;
    this.failed = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.timer = setInterval(() => { if (!document.hidden && this.live && !this.stream) this.shot++; }, SNAPSHOT_MS);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
    clearTimeout(this.retry);
    this.src = undefined;
  }

  private get state() { return this.hass?.states[this.entity]; }

  private get label(): string { return this.name ?? this.state?.attributes.friendly_name ?? this.entity; }

  /** Home Assistant's moving picture for this camera, when it offers one. */
  private get stream(): string | undefined {
    const token = this.state?.attributes.access_token;
    return token ? `/api/camera_proxy_stream/${this.entity}?token=${token}` : undefined;
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has('entity') || !this.live) this.src = undefined;
    if (this.live && !this.src && !this.failed) this.src = this.stream;
  }

  private onError(): void {
    this.src = undefined;
    this.failed = true;
    clearTimeout(this.retry);
    this.retry = setTimeout(() => { this.failed = false; }, RETRY_MS);
  }

  render() {
    const state = this.state;
    const label = this.label;
    const lang = this.hass.language;
    if (!state || state.state === 'unavailable') {
      return html`<div class="tile glass off"><ha-icon icon="mdi:cctv-off"></ha-icon>${label}: ${t('unavailable', lang)}</div>`;
    }
    const picture: string | undefined = state.attributes.entity_picture;
    const src = this.live && !this.failed ? (this.src ?? (picture ? freshPicture(picture, this.shot) : undefined)) : undefined;
    return html`<button class="tile glass" aria-label=${label} @click=${() => moreInfo(this, this.entity)}>
      ${src ? html`<img alt="" src=${src} @error=${this.onError}>` : nothing}
      <span class="caption"><span>${label}</span>${src && src === this.src ? html`<span class="live">${t('live', lang)}</span>` : nothing}</span>
    </button>`;
  }
}

customElements.define('hdc-camera-tile', CameraTile);
