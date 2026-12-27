import { css, html, LitElement, nothing, svg, type TemplateResult } from 'lit';
import './camera-tile';
import './details-panel';
import type { DetailsKind, DetailsPanel } from './details-panel';
import { FlowLayer, type NodeName } from './flow-layer';
import { t } from './i18n';
import { boundingBox, fitPicture, isNarrow, sidePanelWidth, type Box, type Size } from './layout';
import { moreInfo } from './navigate';
import { panelTiles, type Tile } from './panels';
import { PictureGuard } from './picture-guard';
import { formatEnergy, formatPower, type EnergyState, type Reading } from './readings';
import { COLORS, shared } from './styles';
import type { Config, Hass, Point } from './types';

const WEATHER_ICON: Record<string, string> = {
  'clear-night': 'weather-night', cloudy: 'weather-cloudy', fog: 'weather-fog', hail: 'weather-hail', lightning: 'weather-lightning',
  'lightning-rainy': 'weather-lightning-rainy', partlycloudy: 'weather-partly-cloudy', pouring: 'weather-pouring', rainy: 'weather-rainy',
  snowy: 'weather-snowy', 'snowy-rainy': 'weather-snowy-rainy', sunny: 'weather-sunny', windy: 'weather-windy', 'windy-variant': 'weather-windy-variant',
};
const NODE_ICON: Record<NodeName, string> = {
  solar: 'mdi:solar-power-variant', battery: 'mdi:home-battery', grid: 'mdi:transmission-tower', home: 'mdi:home',
};

interface NodeText { main: string; sub?: string }

/** Level 1: the house from outside with live energy. */
export class OutsideView extends LitElement {
  static properties = {
    config: { attribute: false }, hass: { attribute: false }, energy: { attribute: false },
    size: { attribute: false }, active: { attribute: false }, aspect: { state: true },
  };
  declare config: Config;
  declare hass: Hass;
  declare energy: EnergyState | null;
  /** Measured by the card, because this view may be hidden. */
  declare size: Size;
  /** False while another level is shown: live cameras stop. */
  declare active: boolean;
  declare aspect: number;
  private layer?: FlowLayer;
  private readonly guard = new PictureGuard(this);

  static styles = [shared, css`
    :host { display: block; position: absolute; inset: 0; overflow: hidden; }
    .view { position: absolute; inset: 0; }
    .stage { position: absolute; transform-origin: 0 0; }
    .picture {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; user-select: none;
      mask-image: linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(transparent, #000 7%, #000 93%, transparent);
      mask-composite: intersect; -webkit-mask-composite: source-in;
    }
    canvas, svg.outline { position: absolute; inset: 0; width: 100%; height: 100%; }
    canvas { pointer-events: none; }
    .house { fill: transparent; stroke: transparent; stroke-width: 2; vector-effect: non-scaling-stroke; transition: fill 0.2s, stroke 0.2s; outline: none; }
    .house.way-in { cursor: pointer; }
    .house.way-in:hover, .house.way-in:focus-visible { fill: rgba(96, 165, 250, 0.13); stroke: #8fc0ff; filter: drop-shadow(0 0 8px #60a5fa); }
    .marker { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 8px; padding: 7px 12px; min-height: 44px; white-space: nowrap; text-align: left; }
    .marker ha-icon, .item ha-icon { color: var(--node); }
    .marker b, .item b { display: block; font-size: 16px; font-weight: 600; line-height: 1.2; }
    .marker small, .item small { display: block; font-size: 12px; opacity: 0.8; }
    .marker .hint { color: #8fc0ff; display: none; }
    .touch .marker .hint, .marker:hover .hint, .marker:focus-visible .hint, svg.outline:hover ~ .home .hint, svg.outline:focus-within ~ .home .hint { display: block; }
    .stale .marker:not(.entity), .stale .item:not(.entity), .stale .summary { filter: grayscale(1); opacity: 0.65; }
    .top { position: absolute; left: 24px; top: 20px; display: flex; align-items: center; gap: 18px; pointer-events: none; z-index: 1; }
    h1 { margin: 0; font-size: 24px; font-weight: 600; }
    .weather { display: flex; align-items: center; gap: 8px; font-size: 17px; }
    .weather ha-icon { --mdc-icon-size: 26px; color: #ffc94a; }
    .bottom { position: absolute; left: 24px; bottom: 20px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; z-index: 1; }
    .summary, .stale-note, .picture-error { padding: 9px 14px; font-size: 14px; }
    .stale-note { color: #ffd38a; }
    .picture-error { position: absolute; left: 50%; top: 12%; transform: translateX(-50%); }
    .list { position: absolute; left: 16px; right: 16px; bottom: 68px; overflow-y: auto; align-content: start; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .item { display: flex; align-items: center; gap: 10px; padding: 12px; min-height: 60px; text-align: left; }
    .panels { position: absolute; top: 16px; bottom: 16px; z-index: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 2px; }
    .panels.right { right: 16px; }
    .panels.left { left: 16px; top: 68px; bottom: 68px; }
    .list hdc-camera-tile { grid-column: 1 / -1; }
    .narrow .marker { padding: 0; width: 44px; min-width: 44px; justify-content: center; border-radius: 50%; }
    .narrow .marker span { display: none; }
    .narrow .marker.home { width: auto; border-radius: 14px; padding: 4px 12px; }
    .narrow .marker.home span { display: block; }
    .narrow .top { left: 16px; top: 14px; right: 16px; justify-content: space-between; }
    .narrow .bottom { left: 16px; right: 16px; bottom: 14px; }
  `];

  constructor() {
    super();
    this.energy = null;
    this.size = { width: 1400, height: 800 };
    this.aspect = 16 / 9;
    this.active = true;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.layer) this.layer.start();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.layer?.stop();
  }

  private get narrow(): boolean { return isNarrow(this.size); }

  private get pictureHeight(): number { return this.narrow ? Math.round(this.size.height * 0.56) : this.size.height; }

  private get tiles(): Tile[] { return panelTiles(this.hass, this.config.outside.panels); }

  /** Room kept free beside the picture for the tiles. */
  private get sideSpace(): number { return !this.narrow && this.tiles.length ? sidePanelWidth(this.size) + 32 : 0; }

  get pictureBox(): Box {
    const side = this.sideSpace;
    const view = { width: this.size.width - side, height: this.pictureHeight };
    const box = fitPicture(view, this.aspect, this.narrow ? boundingBox(this.config.outside.house.outline) : undefined);
    return side && this.config.outside.panels_side === 'left' ? { ...box, left: box.left + side } : box;
  }

  private get locale(): string { return this.hass.language; }

  private text(node: NodeName): NodeText {
    const e = this.energy;
    const power = (r: Reading | undefined) => (typeof r === 'number' ? formatPower(Math.abs(r), this.locale) : t('no_data', this.locale));
    if (node !== 'battery' || !e || e.level === null) return { main: power(e?.[node]) };
    const level = typeof e.level === 'number' ? `${Math.round(e.level)}%` : t('no_data', this.locale);
    const sign = typeof e.battery === 'number' && Math.abs(e.battery) >= 1 ? (e.battery > 0 ? '+' : '−') : '';
    return { main: level, sub: sign + power(e.battery) };
  }

  private label(node: NodeName): string {
    const { main, sub } = this.text(node);
    return [t(node, this.locale), [main, sub].filter(Boolean).join(', ')].join(': ');
  }

  protected updated(): void {
    const canvas = this.renderRoot.querySelector('canvas');
    if (!canvas) return;
    if (!this.layer) {
      this.layer = new FlowLayer(canvas);
      this.layer.start();
    }
    const e = this.config.outside.energy;
    this.layer.update(this.energy?.stale ? null : (this.energy?.flows ?? null), {
      solar: e?.solar?.position, home: e?.home.position, grid: e?.grid?.position, battery: e?.battery?.position,
    }, this.pictureBox);
  }

  render() {
    const { outside, title } = this.config;
    const box = this.pictureBox;
    const energy = outside.energy;
    const tiles = this.tiles;
    const classes = ['view', this.narrow && 'narrow', this.energy?.stale && 'stale', window.matchMedia('(hover: none)').matches && 'touch'];
    return html`<div class=${classes.filter(Boolean).join(' ')}>
      <div class="top">${title ? html`<h1>${title}</h1>` : nothing}${this.weather()}</div>
      <div class="stage" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px">
        ${this.picture()}
        <canvas></canvas>
        ${this.outline(outside.house.outline)}
        ${energy ? (['solar', 'battery', 'grid', 'home'] as NodeName[]).map((n) => (energy[n] ? this.marker(n, energy[n]!.position) : nothing)) : this.enterButton()}
        ${outside.markers.map((m) => this.entityMarker(m.entity, m.position, m.name))}
      </div>
      ${!this.narrow && tiles.length
        ? html`<div class="panels ${outside.panels_side}" style="width:${sidePanelWidth(this.size)}px">${tiles.map((x) => this.tile(x))}</div>` : nothing}
      ${this.narrow && (energy || outside.markers.length || tiles.length) ? this.list(tiles) : nothing}
      <div class="bottom">${this.summary()}${this.staleNote()}</div>
      <hdc-details .config=${this.config} .hass=${this.hass} .energy=${this.energy}></hdc-details>
    </div>`;
  }

  private picture(): TemplateResult {
    const { image, image_day } = this.config.outside;
    const day = this.hass.states['sun.sun']?.state === 'above_horizon';
    const src = day && image_day ? image_day : image;
    const filter = day && !image_day ? 'brightness(1.15)' : '';
    if (this.guard.failed(src)) return html`<div class="picture-error glass">${t('picture_error', this.locale)}</div>`;
    return html`<img class="picture" alt="" draggable="false" src=${src} style=${filter ? `filter: ${filter}` : ''}
      @load=${this.onLoad} @error=${() => this.guard.fail(src)}>`;
  }

  private onLoad(e: Event): void {
    const img = e.target as HTMLImageElement;
    if (img.naturalWidth && img.naturalHeight) this.aspect = img.naturalWidth / img.naturalHeight;
  }

  private outline(points: Point[]): TemplateResult {
    const d = points.map((p) => p.join(',')).join(' ');
    const open = Boolean(this.config.inside);
    return html`<svg class="outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden=${open ? 'false' : 'true'}>
      ${open
        ? svg`<polygon class="house way-in" points=${d} role="button" tabindex="0" aria-label=${t('enter_house', this.locale)}
            @click=${this.enter} @keydown=${this.onHouseKey}></polygon>`
        : svg`<polygon class="house" points=${d}></polygon>`}
    </svg>`;
  }

  private marker(node: NodeName, [x, y]: Point): TemplateResult {
    const { main, sub } = this.text(node);
    const style = `left:${x}%;top:${y}%;--node:${COLORS[node]}`;
    const canEnter = node === 'home' && this.config.inside;
    const body = html`<ha-icon icon=${NODE_ICON[node]}></ha-icon><span><b>${main}</b>${sub ? html`<small>${sub}</small>` : nothing}
      ${canEnter ? html`<small class="hint">${t('enter', this.locale)}</small>` : nothing}</span>`;
    if (node === 'home' && !canEnter) return html`<div class="marker glass home" style=${style}>${body}</div>`;
    const label = canEnter ? `${this.label(node)}. ${t('enter_house', this.locale)}` : this.label(node);
    return html`<button class="marker glass ${node}" style=${style} aria-label=${label}
      @click=${(e: Event) => (node === 'home' ? this.enter() : this.details(node, e))}>${body}</button>`;
  }

  private enterButton(): TemplateResult | typeof nothing {
    if (!this.config.inside) return nothing;
    const b = boundingBox(this.config.outside.house.outline);
    return html`<button class="marker glass home" style="left:${b.left + b.width / 2}%;top:${b.top + b.height / 2}%;--node:${COLORS.home}"
      aria-label=${t('enter_house', this.locale)} @click=${this.enter}><ha-icon icon="mdi:home"></ha-icon><span><b>${t('enter', this.locale)}</b></span></button>`;
  }

  private describe(entity: string, name?: string): { label: string; value: string; icon: string } {
    const state = this.hass.states[entity];
    const isCamera = entity.startsWith('camera.');
    const label = name ?? state?.attributes.friendly_name ?? entity;
    const value = isCamera ? '' : state ? (this.hass.formatEntityState?.(state) ?? state.state) : t('no_data', this.locale);
    const icon = isCamera ? 'mdi:cctv' : (state?.attributes.icon ?? 'mdi:information-outline');
    return { label, value, icon };
  }

  private entityMarker(entity: string, [x, y]: Point, name?: string): TemplateResult {
    const { label, value, icon } = this.describe(entity, name);
    return html`<button class="marker glass entity" style="left:${x}%;top:${y}%;--node:#c4b5fd" aria-label=${value ? `${label}: ${value}` : label}
      @click=${() => moreInfo(this, entity)}><ha-icon icon=${icon}></ha-icon><span><b>${label}</b>${value ? html`<small>${value}</small>` : nothing}</span></button>`;
  }

  private tile(tile: Tile): TemplateResult {
    if (tile.kind === 'camera') {
      return html`<hdc-camera-tile .hass=${this.hass} .entity=${tile.entity} .name=${tile.name} .live=${this.active}></hdc-camera-tile>`;
    }
    const { label, value, icon } = this.describe(tile.entity, tile.name);
    return html`<button class="item entity glass" style="--node:#c4b5fd" aria-label=${`${label}: ${value}`} @click=${() => moreInfo(this, tile.entity)}>
      <ha-icon icon=${icon}></ha-icon><span><small>${label}</small><b>${value}</b></span></button>`;
  }

  private list(tiles: Tile[]): TemplateResult {
    const { energy, markers } = this.config.outside;
    const nodes = (['solar', 'battery', 'grid', 'home'] as NodeName[]).filter((n) => energy?.[n]);
    return html`<div class="list" style="top:${this.pictureHeight + 12}px">${tiles.map((x) => this.tile(x))}${nodes.map((n) => {
      const { main, sub } = this.text(n);
      const body = html`<ha-icon icon=${NODE_ICON[n]}></ha-icon><span><small>${t(n, this.locale)}</small><b>${main}</b>${sub ? html`<small>${sub}</small>` : nothing}</span>`;
      const style = `--node:${COLORS[n]}`;
      return n === 'home'
        ? html`<div class="item glass" style=${style}>${body}</div>`
        : html`<button class="item glass" style=${style} aria-label=${this.label(n)} @click=${(e: Event) => this.details(n, e)}>${body}</button>`;
    })}${markers.map((m) => {
      const { label, value, icon } = this.describe(m.entity, m.name);
      return html`<button class="item entity glass" style="--node:#c4b5fd" aria-label=${value ? `${label}: ${value}` : label} @click=${() => moreInfo(this, m.entity)}>
        <ha-icon icon=${icon}></ha-icon><span>${value ? html`<small>${label}</small><b>${value}</b>` : html`<b>${label}</b>`}</span></button>`;
    })}</div>`;
  }

  private weather() {
    const id = this.config.outside.weather;
    const w = id ? this.hass.states[id] : undefined;
    if (!w || !Number.isFinite(w.attributes.temperature)) return nothing;
    const icon = `mdi:${WEATHER_ICON[w.state] ?? 'weather-cloudy'}`;
    return html`<div class="weather"><ha-icon icon=${icon}></ha-icon><span>${new Intl.NumberFormat(this.locale).format(w.attributes.temperature)}${w.attributes.temperature_unit ?? '°'}</span>
      ${this.hass.formatEntityState ? html`<span>${this.hass.formatEntityState(w)}</span>` : nothing}</div>`;
  }

  private summary() {
    const e = this.energy;
    if (!e || (e.production === null && e.consumption === null)) return nothing;
    const part = (key: 'produced' | 'used', r: Reading) =>
      r === null ? [] : [`${t(key, this.locale)} ${typeof r === 'number' ? formatEnergy(r, this.locale) : t('no_data', this.locale)}`];
    return html`<div class="summary glass">${t('today', this.locale)}: ${[...part('produced', e.production), ...part('used', e.consumption)].join(' · ')}</div>`;
  }

  private staleNote() {
    if (!this.energy?.stale || !this.energy.lastUpdate) return nothing;
    const last = new Date(this.energy.lastUpdate);
    const today = last.toDateString() === new Date().toDateString();
    const time = last.toLocaleTimeString(this.locale, { hour: '2-digit', minute: '2-digit' });
    return html`<div class="stale-note glass">${t('last_reading', this.locale)}: ${today ? time : `${last.toLocaleDateString(this.locale)} ${time}`}</div>`;
  }

  private details(kind: DetailsKind | NodeName, e: Event): void {
    this.dispatchEvent(new CustomEvent('hdc-details', { detail: kind, bubbles: true, composed: true }));
    this.renderRoot.querySelector<DetailsPanel>('hdc-details')!.open(kind as DetailsKind, e.currentTarget as HTMLElement);
  }

  private enter(): void {
    this.dispatchEvent(new CustomEvent('hdc-enter', { bubbles: true, composed: true }));
  }

  private onHouseKey(e: KeyboardEvent): void {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    this.enter();
  }
}

customElements.define('hdc-outside', OutsideView);
