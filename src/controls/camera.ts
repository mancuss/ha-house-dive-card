import { css, html } from 'lit';
import { freshPicture } from '../camera-tile';
import { moreInfo } from '../navigate';
import { Control } from './base';

const REFRESH_MS = 10_000;

export class CameraControl extends Control {
  static properties = { ...Control.properties, shot: { state: true } };
  declare shot: number;
  private timer?: ReturnType<typeof setInterval>;

  static styles = [...Control.styles, css`
    button { display: block; width: 100%; border-radius: 12px; overflow: hidden; position: relative; background: #0b1428; min-height: 120px; }
    img { display: block; width: 100%; }
    .caption { position: absolute; left: 12px; bottom: 8px; text-shadow: 0 1px 4px #000; font-size: 14px; }
  `];

  constructor() {
    super();
    this.shot = 0;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.timer = setInterval(() => { if (!document.hidden) this.shot++; }, REFRESH_MS);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  render() {
    const picture = this.available ? this.state!.attributes.entity_picture : undefined;
    if (!picture) return html`<div class="row unavailable">${this.heading([], this.text('unavailable'))}</div>`;
    const src = freshPicture(picture, this.shot);
    return html`<button aria-label=${this.friendlyName} @click=${() => moreInfo(this, this.entity)}>
      <img alt="" src=${src}><span class="caption">${this.friendlyName}</span></button>`;
  }
}

customElements.define('hdc-camera', CameraControl);
