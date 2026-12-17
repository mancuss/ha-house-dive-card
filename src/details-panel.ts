import { css, html, LitElement, nothing } from 'lit';
import './chart';
import { t } from './i18n';
import { navigate } from './navigate';
import { formatEnergy, formatPower, type EnergyState, type Reading } from './readings';
import { COLORS, shared } from './styles';
import type { Config, Hass } from './types';

export type DetailsKind = 'solar' | 'battery' | 'grid';

/** Values and a 24-hour chart for one energy node. */
export class DetailsPanel extends LitElement {
  static properties = { config: { attribute: false }, hass: { attribute: false }, energy: { attribute: false }, kind: { state: true } };
  declare config: Config;
  declare hass: Hass;
  declare energy: EnergyState | null;
  declare kind: DetailsKind | null;
  private opener?: HTMLElement;

  static styles = [shared, css`
    .panel { position: absolute; right: 24px; bottom: 24px; width: min(340px, calc(100% - 32px)); padding: 16px 18px; z-index: 5; background: rgba(9, 18, 40, 0.9); }
    header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: 17px; }
    .close { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; }
    .row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 15px; }
    .row b { font-weight: 600; }
    hdc-chart { margin: 10px 0 6px; }
    a.more { color: #8fc0ff; font-size: 14px; text-decoration: none; display: inline-block; padding: 8px 0; }
    @media (max-width: 700px) { .panel { left: 16px; right: 16px; bottom: 16px; width: auto; } }
  `];

  constructor() {
    super();
    this.kind = null;
    this.energy = null;
  }

  open(kind: DetailsKind, opener?: HTMLElement): void {
    this.kind = kind;
    this.opener = opener;
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.close')?.focus());
  }

  close(): void {
    if (!this.kind) return;
    this.kind = null;
    this.opener?.focus();
    this.opener = undefined;
  }

  private rows(kind: DetailsKind, lang: string): [string, string][] {
    const e = this.energy;
    const show = (r: Reading | undefined, format: (n: number) => string) =>
      typeof r === 'number' ? format(r) : t('no_data', lang);
    const power = (r: Reading | undefined) => show(r, (n) => formatPower(Math.abs(n), lang));
    const direction = (r: Reading | undefined, plus: string, minus: string) =>
      typeof r !== 'number' || Math.abs(r) < 1 ? t('power', lang) : r > 0 ? plus : minus;
    const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const rows: [string, string][] = [];
    if (kind === 'solar') {
      rows.push([t('power', lang), power(e?.solar)]);
      if (e && e.production !== null) rows.push([t('today', lang), show(e.production, (n) => formatEnergy(n, lang))]);
    } else if (kind === 'battery') {
      if (e && e.level !== null) rows.push([t('battery', lang), show(e.level, (n) => `${Math.round(n)}%`)]);
      rows.push([capital(direction(e?.battery, t('charging', lang), t('discharging', lang))), power(e?.battery)]);
    } else {
      rows.push([capital(direction(e?.grid, t('importing', lang), t('exporting', lang))), power(e?.grid)]);
    }
    return rows;
  }

  render() {
    const kind = this.kind;
    const cfg = this.config?.outside.energy;
    if (!kind || !cfg) return nothing;
    const lang = this.hass.language;
    const entity = kind === 'battery' ? (cfg.battery?.level ?? cfg.battery?.power) : cfg[kind]?.power;
    return html`
      <section class="panel glass" role="dialog" aria-label=${t(kind, lang)} @keydown=${this.onKey}>
        <header><span>${t(kind, lang)}</span>
          <button class="close" aria-label=${t('close', lang)} @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button></header>
        ${this.rows(kind, lang).map(([name, value]) => html`<div class="row"><span>${name}</span><b>${value}</b></div>`)}
        ${entity ? html`<hdc-chart style="--chart-color:${COLORS[kind]}" .hass=${this.hass} .entity=${entity}></hdc-chart>` : nothing}
        ${cfg.details_path ? html`<a class="more" href=${cfg.details_path} @click=${this.onMore}>${t('more', lang)} →</a>` : nothing}
      </section>`;
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.close();
  }

  private onMore(e: MouseEvent): void {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    navigate(this.config.outside.energy!.details_path!);
  }
}

customElements.define('hdc-details', DetailsPanel);
