import { css, html, LitElement, nothing, svg, type TemplateResult } from 'lit';
import type { Actions } from './actions';
import { t } from './i18n';
import { cssTransform, fitPicture, focusTransform, isNarrow, panelWidth, type Box, type Size } from './layout';
import { heatColor, roomDevices, roomSummary, type RoomDevices, type RoomSummary } from './room-devices';
import { shared } from './styles';
import type { Config, Hass, RoomConfig } from './types';

const HEAT_KEY = 'house-dive:heat';

interface RoomView { room: RoomConfig; devices: RoomDevices; summary: RoomSummary }

/** Level 2: the floor plan. Also the zoomed picture behind level 3. */
export class InsideView extends LitElement {
  static properties = {
    config: { attribute: false }, hass: { attribute: false }, actions: { attribute: false }, room: { attribute: false }, tick: { type: Number },
    size: { state: true }, aspect: { state: true }, broken: { state: true }, heat: { state: true },
  };
  declare config: Config;
  declare hass: Hass;
  declare actions: Actions;
  /** The room to zoom on, or null for the whole plan. */
  declare room: string | null;
  declare tick: number;
  declare size: Size;
  declare aspect: number;
  declare broken: boolean;
  declare heat: boolean;
  private observer?: ResizeObserver;

  static styles = [shared, css`
    :host { display: block; position: absolute; inset: 0; overflow: hidden; }
    .stage { position: absolute; transform-origin: 0 0; transition: transform var(--hdc-room-zoom, 0.6s) cubic-bezier(0.4, 0, 0.2, 1); }
    .picture { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none;
      mask-image: linear-gradient(to right, transparent, #000 3%, #000 97%, transparent), linear-gradient(transparent, #000 3%, #000 97%, transparent);
      mask-composite: intersect; -webkit-mask-composite: source-in; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    polygon { transition: fill-opacity 0.4s; pointer-events: none; }
    .dim { fill: #030814; fill-opacity: 0.45; }
    .away { fill: #030814; fill-opacity: 0.6; }
    .glow { fill: #ffb45a; fill-opacity: 0.2; mix-blend-mode: screen; }
    .heat { fill-opacity: 0.42; }
    .room { fill: transparent; stroke: transparent; stroke-width: 2; vector-effect: non-scaling-stroke; pointer-events: all; cursor: pointer; outline: none; transition: stroke 0.2s; }
    .room:hover, .room:focus-visible { stroke: #8fc0ff; }
    .room.current { pointer-events: none; }
    .label { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: stretch; white-space: nowrap; }
    .open { text-align: left; padding: 6px 11px; min-height: 44px; font-size: 14px; font-weight: 500; }
    .open small { display: block; font-size: 13px; opacity: 0.85; font-weight: 400; }
    .flame { color: #ff9a4d; --mdc-icon-size: 16px; vertical-align: -3px; }
    .bulb { width: 44px; min-height: 44px; display: grid; place-items: center; border-left: 1px solid rgba(124, 170, 255, 0.2); color: #9fb2d6; }
    .bulb[aria-pressed='true'] { color: #ffc94a; filter: drop-shadow(0 0 6px rgba(255, 190, 80, 0.8)); }
    .tools { position: absolute; right: 24px; bottom: 20px; display: flex; gap: 12px; align-items: center; z-index: 1; }
    .heat-switch { display: flex; gap: 8px; align-items: center; padding: 0 16px; min-height: 44px; font-size: 14px; }
    .heat-switch[aria-pressed='true'] { border-color: #ff9a4d; }
    .scale { padding: 9px 14px; font-size: 13px; display: flex; gap: 8px; align-items: center; }
    .scale i { width: 110px; height: 8px; border-radius: 4px; }
    .list { position: absolute; left: 16px; right: 16px; bottom: 76px; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-content: start; }
    .list .item { display: flex; min-width: 0; }
    .list .open { flex: 1; min-width: 0; min-height: 56px; overflow: hidden; text-overflow: ellipsis; }
    .narrow .label .open { padding: 2px 7px; font-size: 12px; min-height: 26px; }
    .narrow .tools { right: 16px; bottom: 16px; }
    @media (prefers-reduced-motion: reduce) { .stage { transition: none; } }
  `];

  constructor() {
    super();
    this.room = null;
    this.size = { width: 1400, height: 800 };
    this.aspect = 4 / 3;
    this.broken = false;
    this.heat = false;
    try { this.heat = localStorage.getItem(HEAT_KEY) === 'on'; } catch { /* storage may be blocked */ }
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver(() => this.resized(this.clientWidth, this.clientHeight));
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  resized(width: number, height: number): void {
    if (width && height && (width !== this.size.width || height !== this.size.height)) this.size = { width, height };
  }

  private get narrow(): boolean { return isNarrow(this.size); }

  private get planHeight(): number {
    return this.narrow ? Math.min(this.size.width / this.aspect + 72, this.size.height * 0.55) : this.size.height;
  }

  get pictureBox(): Box {
    if (this.narrow) {
      const box = fitPicture({ width: this.size.width, height: this.planHeight - 64 }, this.aspect);
      return { ...box, top: box.top + 64 };
    }
    const air = 24;
    const box = fitPicture({ width: this.size.width, height: this.size.height - 2 * air }, this.aspect);
    return { ...box, top: box.top + air };
  }

  /** The part of the card the zoomed room fills; the panel takes the rest. */
  private get roomArea(): Size {
    return this.narrow
      ? { width: this.size.width, height: this.size.height * 0.4 }
      : { width: this.size.width - panelWidth(this.size), height: this.size.height };
  }

  render() {
    const inside = this.config.inside;
    if (!inside) return nothing;
    const box = this.pictureBox;
    const views = inside.rooms.map((room): RoomView => {
      const devices = roomDevices(this.hass, room);
      return { room, devices, summary: roomSummary(this.hass, devices) };
    });
    const target = inside.rooms.find((r) => r.id === this.room);
    const transform = target ? `transform:${cssTransform(focusTransform(target.outline, box, this.roomArea))}` : '';
    return html`<div class=${this.narrow ? 'narrow' : ''}>
      <div class="stage" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;${transform}">
        ${this.broken ? nothing : html`<img class="picture" alt="" draggable="false" src=${inside.image} @load=${this.onLoad} @error=${() => { this.broken = true; }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">${views.map((v) => this.shapes(v))}</svg>
          ${target ? nothing : views.map((v) => this.label(v))}`}
      </div>
      ${!target && (this.broken || this.narrow) ? this.list(views) : nothing}
      ${target ? nothing : this.tools()}
    </div>`;
  }

  private onLoad(e: Event): void {
    const img = e.target as HTMLImageElement;
    if (img.naturalWidth && img.naturalHeight) this.aspect = img.naturalWidth / img.naturalHeight;
  }

  private shapes({ room, summary }: RoomView): TemplateResult {
    const points = room.outline.map((p) => p.join(',')).join(' ');
    const { id } = room;
    const lit = summary.lightsOn > 0;
    const tint = this.heat && !this.room && summary.temperature !== null ? heatColor(summary.temperature, this.config.inside!.heat_range) : null;
    const away = this.room !== null && this.room !== id;
    return svg`
      ${away ? svg`<polygon class="away" data-room=${id} points=${points}></polygon>`
        : lit ? svg`<polygon class="glow" data-room=${id} points=${points}></polygon>`
        : svg`<polygon class="dim" data-room=${id} points=${points}></polygon>`}
      ${tint ? svg`<polygon class="heat" data-room=${id} points=${points} style="fill:${tint}"></polygon>` : nothing}
      <polygon class=${this.room === id ? 'room current' : 'room'} data-room=${id} points=${points} role="button" tabindex=${this.room ? -1 : 0} aria-label=${room.name}
        @click=${() => this.open(id)} @keydown=${(e: KeyboardEvent) => this.onKey(e, id)}></polygon>` as TemplateResult;
  }

  private values(s: RoomSummary, short: boolean): string {
    const n = (v: number, digits: number) => new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: digits }).format(v);
    const parts = [];
    if (s.temperature !== null) parts.push(`${n(s.temperature, 1)}°`);
    if (s.humidity !== null && !short) parts.push(`${n(s.humidity, 0)}%`);
    return parts.join('  ');
  }

  private flame(s: RoomSummary) {
    return s.heating ? html`<ha-icon class="flame" icon="mdi:fire" title=${t('heating', this.hass.language)}></ha-icon>` : nothing;
  }

  private bulb({ room, devices, summary }: RoomView) {
    if (!summary.lightsTotal) return nothing;
    const requested = this.actions.pending(devices.lights[0], 'state');
    const on = requested && !requested.error ? requested.value === 'on' : summary.lightsOn > 0;
    return html`<button class="bulb" aria-pressed=${on ? 'true' : 'false'} aria-label="${room.name}: ${t('lights_toggle', this.hass.language)}"
      @click=${(e: Event) => { e.stopPropagation(); void this.actions.toggleLights(devices.lights); }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
  }

  private label(v: RoomView): TemplateResult | typeof nothing {
    const { room, summary } = v;
    const values = this.values(summary, this.narrow);
    // Twelve names do not fit on a phone: there the picture shows temperatures and the list below has the names.
    if (this.narrow && !values) return nothing;
    return html`<div class="label glass" data-room=${room.id} style="left:${room.label[0]}%;top:${room.label[1]}%">
      <button class="open" aria-label=${[room.name, values].filter(Boolean).join(': ')} @click=${() => this.open(room.id)}>
        ${this.narrow ? values : html`${room.name}${this.flame(summary)}${values ? html`<small>${values}</small>` : nothing}`}</button>
      ${this.narrow ? nothing : this.bulb(v)}</div>`;
  }

  private list(views: RoomView[]): TemplateResult {
    return html`<div class="list" style="top:${this.broken ? 76 : this.planHeight + 12}px">${views.map((v) => html`
      <div class="item glass"><button class="open" @click=${() => this.open(v.room.id)}>${v.room.name}${this.flame(v.summary)}
        <small>${this.values(v.summary, false) || '–'}</small></button>${this.bulb(v)}</div>`)}</div>`;
  }

  private tools(): TemplateResult {
    const [cold, hot] = this.config.inside!.heat_range;
    const stops = [0, 0.25, 0.5, 0.75, 1].map((k) => heatColor(cold + (hot - cold) * k, [cold, hot])).join(',');
    return html`<div class="tools">
      ${this.heat ? html`<div class="scale glass">${cold}°<i style="background:linear-gradient(to right,${stops})"></i>${hot}°</div>` : nothing}
      <button class="heat-switch glass" aria-pressed=${this.heat ? 'true' : 'false'} @click=${this.toggleHeat}><ha-icon icon="mdi:thermometer"></ha-icon>${t('heat_map', this.hass.language)}</button>
    </div>`;
  }

  private toggleHeat(): void {
    this.heat = !this.heat;
    try { localStorage.setItem(HEAT_KEY, this.heat ? 'on' : 'off'); } catch { /* storage may be blocked */ }
  }

  private open(id: string): void {
    this.dispatchEvent(new CustomEvent('hdc-room', { detail: id, bubbles: true, composed: true }));
  }

  private onKey(e: KeyboardEvent, id: string): void {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    this.open(id);
  }
}

customElements.define('hdc-inside', InsideView);
