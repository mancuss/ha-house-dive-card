import { css, html, nothing } from 'lit';
import { Control } from './base';
import './slider';

const PAUSE = 1;
const VOLUME_SET = 4;
const TURN_ON = 128;
const TURN_OFF = 256;
const VOLUME_STEP = 1024;
const PLAY = 16384;

export class MediaControl extends Control {
  static styles = [...Control.styles, css`.volume { display: flex; align-items: center; gap: 12px; } .volume hdc-slider { flex: 1; }`];

  render() {
    const a = this.state?.attributes ?? {};
    const real = this.state?.state ?? 'off';
    const on = this.current('power', real !== 'off' && real !== 'standby');
    const playing = this.current('play', real === 'playing');
    const title = [a.media_title, a.media_artist].filter(Boolean).join(' · ') || a.source || (this.state && this.hass.formatEntityState?.(this.state));
    const live = this.available && on;
    const button = (cls: string, icon: string, label: string, run: () => void) =>
      html`<button class="round ${cls}" aria-label="${this.friendlyName}: ${label}" @click=${run}><ha-icon icon=${icon}></ha-icon></button>`;
    const canPower = this.available && this.supports(on ? TURN_OFF : TURN_ON);
    const volume = Math.round(this.current('volume', (a.volume_level ?? 0) * 100));
    return html`<div class=${this.rowClass}>${this.heading(['power', 'play', 'volume', 'step'], title)}
        ${live && this.supports(playing ? PAUSE : PLAY)
          ? button('play', playing ? 'mdi:pause' : 'mdi:play', this.text(playing ? 'pause' : 'play'), () => this.call(
              'play', !playing, playing ? 'media_player.media_pause' : 'media_player.media_play', undefined, (e) => (e.state === 'playing') === !playing))
          : nothing}
        ${canPower
          ? button('power', 'mdi:power', this.text('power'), () => this.call(
              'power', !on, on ? 'media_player.turn_off' : 'media_player.turn_on', undefined, (e) => ['off', 'standby', 'unavailable'].includes(e.state) === on))
          : nothing}
      </div>
      ${!live ? nothing : this.supports(VOLUME_SET)
        ? html`<div class="volume"><ha-icon icon="mdi:volume-high"></ha-icon><hdc-slider .value=${volume} .label="${this.friendlyName}: ${this.text('volume')}"
            @hdc-slide=${(e: CustomEvent<number>) => this.call('volume', e.detail, 'media_player.volume_set', { volume_level: e.detail / 100 },
              (s) => Math.abs((s.attributes.volume_level ?? 0) * 100 - e.detail) <= 2)}></hdc-slider></div>`
        : this.supports(VOLUME_STEP)
          ? html`<div class="volume"><ha-icon icon="mdi:volume-high"></ha-icon>
              ${button('quieter', 'mdi:minus', this.text('volume_down'), () => this.call('step', 'down', 'media_player.volume_down'))}
              ${button('louder', 'mdi:plus', this.text('volume_up'), () => this.call('step', 'up', 'media_player.volume_up'))}</div>`
          : nothing}`;
  }
}

customElements.define('hdc-media', MediaControl);
