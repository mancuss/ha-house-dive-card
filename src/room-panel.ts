import { css, html, LitElement, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { Actions } from './actions';
import './controls';
import { t, type TextKey } from './i18n';
import { roomDevices } from './room-devices';
import { shared } from './styles';
import type { Config, Hass, RoomConfig } from './types';

interface Row { id: string; body: TemplateResult }

/** Level 3: everything that can be controlled in one room. */
export class RoomPanel extends LitElement {
  static properties = { config: { attribute: false }, hass: { attribute: false }, actions: { attribute: false }, room: {}, tick: { type: Number } };
  declare config: Config;
  declare hass: Hass;
  declare actions: Actions;
  declare room: string;
  declare tick: number;

  static styles = [shared, css`
    :host { display: flex; flex-direction: column; min-height: 0; }
    nav { display: flex; gap: 8px; overflow-x: auto; padding: 4px 4px 12px; scrollbar-width: none; flex: none; }
    nav button { flex: none; padding: 0 14px; min-height: 44px; border-radius: 22px; font-size: 14px; background: rgba(124, 170, 255, 0.1); }
    nav button[aria-selected='true'] { background: #3b6fd8; font-weight: 600; }
    .body { overflow-y: auto; flex: 1; min-height: 0; padding: 2px 4px 20px; }
    h2 { margin: 4px 0 12px; font-size: 26px; font-weight: 600; }
    section { padding: 10px 16px; margin-bottom: 12px; }
    h3 { margin: 4px 0; font-size: 13px; font-weight: 600; opacity: 0.7; display: flex; justify-content: space-between; align-items: center; min-height: 28px; }
    .all-off { font-size: 13px; color: #ffcf8a; min-height: 44px; padding: 0 4px; margin: -8px 0; }
    .empty { font-size: 15px; line-height: 1.5; padding: 16px; }
    section > * + * { border-top: 1px solid rgba(124, 170, 255, 0.12); }
    section > h3 + * { border-top: 0; }
  `];

  protected updated(changed: Map<string, unknown>): void {
    if (!changed.has('room')) return;
    this.renderRoot.querySelector('.body')!.scrollTop = 0;
    this.renderRoot.querySelector('[aria-selected=true]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }

  private get rooms(): RoomConfig[] { return this.config.inside!.rooms; }

  private go(id: string): void {
    this.dispatchEvent(new CustomEvent('hdc-room', { detail: id, bubbles: true, composed: true }));
  }

  private onTabKey(e: KeyboardEvent): void {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = this.rooms.findIndex((r) => r.id === this.room);
    this.go(this.rooms[(at + step + this.rooms.length) % this.rooms.length].id);
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('[aria-selected=true]')?.focus());
  }

  render() {
    const room = this.rooms.find((r) => r.id === this.room);
    if (!room) return nothing;
    const lang = this.hass.language;
    const d = roomDevices(this.hass, room);
    const anyOn = d.lights.some((id) => this.hass.states[id]?.state === 'on');
    // Keyed: a control must never be reused for another entity, it may still have a change to send.
    const rows = (ids: string[], row: (id: string) => TemplateResult): Row[] => ids.map((id) => ({ id, body: row(id) }));
    const section = (kind: TextKey, list: Row[], action: unknown = nothing) => (list.length
      ? html`<section class="glass" data-kind=${kind}><h3>${t(kind, lang)}${action}</h3>${repeat(list, (r) => r.id, (r) => r.body)}</section>` : nothing);
    const { hass, actions, tick } = this;
    const measured = [d.temperature, d.humidity].filter((id) => id && !id.startsWith('climate.'));
    const empty = !measured.length && [d.lights, d.switches, d.climate, d.media, d.covers, d.cameras, d.others].every((l) => !l.length);
    const allOff = d.lights.length > 1 && anyOn
      ? html`<button class="all-off" @click=${() => this.actions.toggleLights(d.lights)}>${t('all_off', lang)}</button>` : nothing;
    return html`
      <nav role="tablist" aria-label=${t('rooms', lang)} @keydown=${this.onTabKey}>${this.rooms.map((r) => html`
        <button role="tab" aria-selected=${r.id === room.id ? 'true' : 'false'} tabindex=${r.id === room.id ? 0 : -1} @click=${() => this.go(r.id)}>${r.name}</button>`)}</nav>
      <div class="body" role="tabpanel" aria-label=${room.name}>
        <h2>${room.name}</h2>
        ${empty ? html`<div class="empty glass">${t('empty_room', lang)}</div>` : nothing}
        ${section('lights', [
          ...rows(d.lights, (id) => html`<hdc-light .hass=${hass} .actions=${actions} .tick=${tick} .entity=${id}></hdc-light>`),
          ...rows(d.switches, (id) => html`<hdc-switch .hass=${hass} .actions=${actions} .tick=${tick} .entity=${id}></hdc-switch>`),
        ], allOff)}
        ${section('climate', rows(d.climate, (id) => html`<hdc-climate .hass=${hass} .actions=${actions} .tick=${tick} .entity=${id}></hdc-climate>`))}
        ${section('media', rows(d.media, (id) => html`<hdc-media .hass=${hass} .actions=${actions} .tick=${tick} .entity=${id}></hdc-media>`))}
        ${section('covers', rows(d.covers, (id) => html`<hdc-cover .hass=${hass} .actions=${actions} .tick=${tick} .entity=${id}></hdc-cover>`))}
        ${section('cameras', rows(d.cameras, (id) => html`<hdc-camera .hass=${hass} .actions=${actions} .entity=${id}></hdc-camera>`))}
        ${section('sensors', rows(measured as string[], (id) => html`<hdc-sensor .hass=${hass} .actions=${actions} .entity=${id}
          .name=${t(id === d.humidity ? 'humidity' : 'temperature', lang)} .color=${id === d.humidity ? '#60a5fa' : '#ffb84d'}></hdc-sensor>`))}
        ${section('others', d.others.map((o) => ({ id: o.entity, body: html`<hdc-other .hass=${hass} .actions=${actions} .entity=${o.entity} .name=${o.name}></hdc-other>` })))}
      </div>`;
  }
}

customElements.define('hdc-room', RoomPanel);
