import { css, html, LitElement, nothing, type TemplateResult } from 'lit';
import { isAvailable, type Actions } from '../actions';
import { t, type TextKey } from '../i18n';
import { shared } from '../styles';
import type { Hass, HassEntity } from '../types';

/** Common ground of all device controls. */
export abstract class Control extends LitElement {
  static properties = { hass: { attribute: false }, entity: {}, actions: { attribute: false }, tick: { type: Number } };
  declare hass: Hass;
  declare entity: string;
  declare actions: Actions;
  /** Changes when a request starts, succeeds or fails. */
  declare tick: number;

  static styles = [shared, css`
    :host { display: block; }
    .row { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 0; }
    .name { flex: 1; min-width: 0; font-size: 15px; }
    .name > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name small { display: block; font-size: 12.5px; opacity: 0.75; }
    .unavailable { opacity: 0.45; }
    .unavailable button { cursor: not-allowed; }
    .error { color: #ff9d9d; opacity: 1 !important; }
    .value { font-size: 16px; font-weight: 600; white-space: nowrap; }
    .round { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(124, 170, 255, 0.12); flex: none; }
    .round:hover { background: rgba(124, 170, 255, 0.24); }
    .round:disabled { opacity: 0.35; cursor: default; }
    .toggle { width: 52px; height: 44px; flex: none; position: relative; }
    .toggle::before { content: ''; position: absolute; inset: 7px 0; border-radius: 15px; background: rgba(150, 175, 220, 0.28); transition: background 0.15s; }
    .toggle::after { content: ''; position: absolute; left: 4px; top: 11px; width: 22px; height: 22px; border-radius: 50%; background: #fff; transition: transform 0.15s; }
    .toggle[aria-checked='true']::before { background: #ffb84d; }
    .toggle[aria-checked='true']::after { transform: translateX(22px); }
  `];

  protected get state(): HassEntity | undefined { return this.hass.states[this.entity]; }
  protected get available(): boolean { return isAvailable(this.state); }
  protected get friendlyName(): string { return this.state?.attributes.friendly_name ?? this.entity; }

  protected supports(flag: number): boolean { return Boolean((this.state?.attributes.supported_features ?? 0) & flag); }
  protected text(key: TextKey): string { return t(key, this.hass.language); }
  protected number(n: number, digits = 1): string {
    return new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: digits }).format(n);
  }

  /** The requested value while waiting for Home Assistant, else the real one. */
  protected current<T>(key: string, real: T): T {
    const p = this.actions.pending(this.entity, key);
    return p && !p.error ? (p.value as T) : real;
  }

  protected call(key: string, value: unknown, service: string, data?: object, confirmed: ((e: HassEntity) => boolean) | null = null): void {
    if (!this.available) return;
    const [domain, name] = service.split('.');
    void this.actions.run(this.entity, key, value, { domain, service: name, data }, confirmed);
  }

  /** Name, with "unavailable", an error, or extra text below it. */
  protected heading(keys: string[], extra?: unknown): TemplateResult {
    const failed = keys.some((k) => this.actions.pending(this.entity, k)?.error);
    const below = !this.available
      ? html`<small>${this.text('unavailable')}</small>`
      : failed ? html`<small class="error" role="alert">${this.text('failed')}</small>` : extra ? html`<small>${extra}</small>` : nothing;
    return html`<div class="name"><span>${this.friendlyName}</span>${below}</div>`;
  }

  protected toggle(on: boolean, flip: () => void): TemplateResult {
    return html`<button class="toggle" role="switch" aria-checked=${on ? 'true' : 'false'} aria-label=${this.friendlyName}
      ?disabled=${!this.available} @click=${flip}></button>`;
  }

  protected get rowClass(): string { return this.available ? 'row' : 'row unavailable'; }
}
