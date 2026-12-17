import { css, html, LitElement, svg } from 'lit';
import { fetchHistory, sparkPath, type Sample } from './history';
import { t } from './i18n';
import { shared } from './styles';
import type { Hass } from './types';

const W = 280;
const H = 64;
const RELOAD_MS = 5 * 60_000;

/** A 24-hour line chart of one entity. */
export class HistoryChart extends LitElement {
  static properties = { hass: { attribute: false }, entity: {}, samples: { state: true } };
  declare hass: Hass;
  declare entity: string;
  declare samples: Sample[] | null;
  private timer?: ReturnType<typeof setInterval>;

  static styles = [shared, css`
    :host { display: block; }
    svg { display: block; width: 100%; height: 64px; overflow: visible; }
    .line { fill: none; stroke: var(--chart-color, #8fc0ff); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .area { fill: var(--chart-color, #8fc0ff); opacity: 0.12; }
    .legend { display: flex; justify-content: space-between; font-size: 12px; opacity: 0.75; margin-top: 4px; }
    .empty { font-size: 13px; opacity: 0.7; padding: 12px 0; }
  `];

  constructor() {
    super();
    this.samples = null;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) void this.load(this.entity);
    this.timer = setInterval(() => { if (!document.hidden) void this.load(this.entity); }, RELOAD_MS);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has('entity') || !this.entity) return;
    this.samples = null;
    void this.load(this.entity);
  }

  private async load(entity: string): Promise<void> {
    let samples: Sample[] = [];
    try { samples = await fetchHistory(this.hass, entity, Date.now()); } catch { /* shown as "no history" */ }
    if (entity === this.entity) this.samples = samples;
  }

  render() {
    const lang = this.hass?.language ?? 'en';
    if (!this.samples) return html`<div class="empty">…</div>`;
    const path = sparkPath(this.samples, W, H);
    if (!path) return html`<div class="empty">${t('no_history', lang)}</div>`;
    const values = this.samples.map((s) => s[1]);
    const unit = this.hass.states[this.entity]?.attributes.unit_of_measurement ?? '';
    const num = (v: number) => `${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(v)} ${unit}`.trim();
    const low = num(values.reduce((a, b) => Math.min(a, b)));
    const high = num(values.reduce((a, b) => Math.max(a, b)));
    return html`
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t('last_24h', lang)}: ${low} – ${high}">
        ${svg`<path class="area" d="${path}L${W} ${H}L0 ${H}Z"></path><path class="line" d=${path}></path>`}
      </svg>
      <div class="legend"><span>${t('last_24h', lang)}</span><span>${low} – ${high}</span></div>`;
  }
}

customElements.define('hdc-chart', HistoryChart);
