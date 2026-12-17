import { css, html, nothing } from 'lit';
import { Control } from './base';

const MODES = { off: 'mode_off', auto: 'mode_auto', heat: 'mode_heat' } as const;
const SETTLE_MS = 600;

export class ClimateControl extends Control {
  static properties = { ...Control.properties, draft: { state: true } };
  /** A target chosen with +/- that has not been sent yet. */
  declare draft: number | null;
  private timer?: ReturnType<typeof setTimeout>;

  static styles = [...Control.styles, css`
    .target { font-size: 22px; font-weight: 600; min-width: 74px; text-align: center; }
    .modes { display: flex; gap: 8px; padding-bottom: 6px; }
    .mode { flex: 1; min-height: 44px; border-radius: 12px; background: rgba(124, 170, 255, 0.12); font-size: 14px; }
    .mode[aria-pressed='true'] { background: #ff9a4d; color: #1b0f04; font-weight: 600; }
  `];

  constructor() {
    super();
    this.draft = null;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.send();
  }

  private get target(): number | null {
    const real = this.state?.attributes.temperature;
    return this.draft ?? this.current('target', typeof real === 'number' ? real : null);
  }

  private step(direction: 1 | -1): void {
    const a = this.state!.attributes;
    const step = a.target_temp_step || 0.5;
    const next = Math.round((this.target! + direction * step) / step) * step;
    this.draft = Number(Math.min(a.max_temp ?? 30, Math.max(a.min_temp ?? 5, next)).toFixed(2));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.send(), SETTLE_MS);
  }

  private send(): void {
    clearTimeout(this.timer);
    const value = this.draft;
    if (value === null) return;
    this.draft = null;
    if (value === this.current('target', this.state?.attributes.temperature)) return;
    this.call('target', value, 'climate.set_temperature', { temperature: value }, (e) => e.attributes.temperature === value);
  }

  render() {
    const a = this.state?.attributes ?? {};
    const target = this.target;
    const mode = this.current('mode', this.state?.state);
    const modes = (Object.keys(MODES) as (keyof typeof MODES)[]).filter((m) => a.hvac_modes?.includes(m));
    const now = typeof a.current_temperature === 'number' ? `${this.number(a.current_temperature)}°` : '';
    const detail = [now, a.hvac_action === 'heating' ? this.text('heating') : ''].filter(Boolean).join(' · ');
    return html`<div class=${this.rowClass}>${this.heading(['target', 'mode'], detail)}
        ${this.available && target !== null ? html`
          <button class="round cooler" aria-label=${this.text('cooler')} @click=${() => this.step(-1)}><ha-icon icon="mdi:minus"></ha-icon></button>
          <span class="target" aria-live="polite" aria-label="${this.text('target')}: ${this.number(target, 2)}°">${this.number(target, 2)}°</span>
          <button class="round warmer" aria-label=${this.text('warmer')} @click=${() => this.step(1)}><ha-icon icon="mdi:plus"></ha-icon></button>` : nothing}
      </div>
      ${this.available && modes.length > 1 ? html`<div class="modes">${modes.map((m) => html`
        <button class="mode" data-mode=${m} aria-pressed=${m === mode ? 'true' : 'false'}
          @click=${() => this.call('mode', m, 'climate.set_hvac_mode', { hvac_mode: m }, (e) => e.state === m)}>${this.text(MODES[m])}</button>`)}</div>` : nothing}`;
  }
}

customElements.define('hdc-climate', ClimateControl);
