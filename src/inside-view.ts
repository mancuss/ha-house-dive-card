import { css, html, LitElement, nothing, svg, type TemplateResult } from 'lit';
import type { Actions } from './actions';
import { t } from './i18n';
import { cssTransform, fitPicture, focusTransform, isNarrow, panelWidth, sidePanelWidth, type Box, type Size } from './layout';
import { panelTiles, type Tile } from './panels';
import { heatColor, roomDevices, roomIcon, roomSummary, type RoomDevices, type RoomSummary } from './room-devices';
import { PictureGuard } from './picture-guard';
import { shared } from './styles';
import { renderTile, tileStyles } from './tiles';
import type { Config, Hass, RoomConfig } from './types';

const HEAT_KEY = 'house-dive:heat';

interface RoomView { room: RoomConfig; devices: RoomDevices; summary: RoomSummary }

/** Level 2: the floor plan. Also the zoomed picture behind level 3. */
export class InsideView extends LitElement {
  static properties = {
    config: { attribute: false }, hass: { attribute: false }, actions: { attribute: false }, room: { attribute: false }, tick: { type: Number },
    size: { attribute: false }, active: { attribute: false }, aspect: { state: true }, heat: { state: true },
  };
  declare config: Config;
  declare hass: Hass;
  declare actions: Actions;
  /** The room to zoom on, or null for the whole plan. */
  declare room: string | null;
  declare tick: number;
  /** Measured by the card, because this view is hidden before the first dive. */
  declare size: Size;
  /** True while the floor plan itself is on screen: live cameras play. */
  declare active: boolean;
  declare aspect: number;
  declare heat: boolean;
  private readonly guard = new PictureGuard(this);

  static styles = [shared, tileStyles, css`
    :host { display: block; position: absolute; inset: 0; overflow: hidden; }
    .ambient { position: absolute; inset: 0; pointer-events: none; background:
      radial-gradient(ellipse at 12% 40%, rgba(46, 78, 200, 0.34), transparent 55%),
      radial-gradient(ellipse at 92% 55%, rgba(124, 58, 170, 0.26), transparent 50%),
      radial-gradient(ellipse at 50% 108%, rgba(200, 118, 30, 0.3), transparent 55%); }
    .stage { position: absolute; transform-origin: 0 0; transition: transform var(--hdc-room-zoom, 0.6s) cubic-bezier(0.4, 0, 0.2, 1); }
    .picture { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none;
      mask-image: linear-gradient(to right, transparent, #000 3%, #000 97%, transparent), linear-gradient(transparent, #000 3%, #000 97%, transparent);
      mask-composite: intersect; -webkit-mask-composite: source-in; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    polygon { transition: fill-opacity 0.4s; pointer-events: none; }
    .dim { fill: #030814; fill-opacity: 0.56; }
    .away { fill: #030814; fill-opacity: 0.6; }
    .glow { fill: #ffd21a; fill-opacity: 0.62; mix-blend-mode: overlay; filter: url(#hdc-soft); }
    .glow.shine { fill: #ffc400; fill-opacity: 0.2; mix-blend-mode: screen; }
    .heat { fill-opacity: 0.42; }
    .room { fill: transparent; stroke: transparent; stroke-width: 2; vector-effect: non-scaling-stroke; pointer-events: all; cursor: pointer; outline: none; transition: stroke 0.2s; }
    .room:hover, .room:focus-visible { stroke: #8fc0ff; }
    .room.current { pointer-events: none; }
    .label { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: stretch; white-space: nowrap; }
    .open { text-align: left; padding: 6px 11px; min-height: 44px; font-size: 14px; font-weight: 500; }
    .open .name { display: flex; align-items: center; gap: 7px; }
    .open .name ha-icon { --mdc-icon-size: 17px; opacity: 0.9; }
    .open .readings { display: flex; align-items: center; gap: 4px; color: #ffd98a; opacity: 1; font-weight: 600; margin-top: 2px; }
    .open .readings ha-icon { --mdc-icon-size: 14px; color: #7cc0ff; }
    .open .readings span + ha-icon, .open .readings span + span { margin-left: 6px; }
    .lit { border-color: rgba(255, 205, 80, 0.55); box-shadow: 0 0 18px rgba(255, 196, 0, 0.28), 0 6px 24px rgba(0, 0, 0, 0.35); }
    .open small { display: block; font-size: 13px; opacity: 0.85; font-weight: 400; }
    .open .error { color: #ff9d9d; opacity: 1; }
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
    this.heat = false;
    this.active = true;
    try { this.heat = localStorage.getItem(HEAT_KEY) === 'on'; } catch { /* storage may be blocked */ }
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
    const side = this.sideSpace;
    const box = fitPicture({ width: this.size.width - side, height: this.size.height - 2 * air }, this.aspect);
    return { ...box, top: box.top + air, left: box.left + (side && this.config.inside!.panels_side === 'left' ? side : 0) };
  }

  private get tiles(): Tile[] { return panelTiles(this.hass, this.config.inside?.panels ?? []); }

  /** Room kept free beside the plan for the tiles. It stays while a room is open, so the plan does not jump. */
  private get sideSpace(): number { return !this.narrow && this.tiles.length ? sidePanelWidth(this.size) + 32 : 0; }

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
    const broken = this.guard.failed(inside.image);
    const views = inside.rooms.map((room): RoomView => {
      const devices = roomDevices(this.hass, room);
      return { room, devices, summary: roomSummary(this.hass, devices) };
    });
    const target = inside.rooms.find((r) => r.id === this.room);
    const transform = target ? `transform:${cssTransform(focusTransform(target.outline, box, this.roomArea))}` : '';
    const tiles = this.tiles;
    const live = this.active && !target;
    return html`<div class=${this.narrow ? 'narrow' : ''}>
      <div class="ambient"></div>
      <div class="stage" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;${transform}">
        ${broken ? nothing : html`<img class="picture" alt="" draggable="false" src=${inside.image} @load=${this.onLoad} @error=${() => this.guard.fail(inside.image)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs><filter id="hdc-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.9"></feGaussianBlur></filter></defs>
            ${views.map((v) => this.shapes(v))}</svg>
          ${target ? nothing : views.map((v) => this.label(v))}`}
      </div>
      ${!target && !this.narrow && tiles.length
        ? html`<div class="panels ${inside.panels_side}" style="width:${sidePanelWidth(this.size)}px">${tiles.map((x) => renderTile(this, this.hass, x, live))}</div>` : nothing}
      ${!target && (broken || this.narrow) ? this.list(views, broken, tiles, live) : nothing}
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
        : lit ? svg`<polygon class="glow" data-room=${id} points=${points}></polygon><polygon class="glow shine" points=${points}></polygon>`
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

  /** Humidity and temperature under the room's name. */
  private readings(s: RoomSummary) {
    if (s.temperature === null && s.humidity === null) return nothing;
    const n = (v: number, digits: number) => new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: digits }).format(v);
    return html`<small class="readings">${s.humidity !== null ? html`<ha-icon icon="mdi:water-outline"></ha-icon><span>${n(s.humidity, 0)}%</span>` : nothing}
      ${s.temperature !== null ? html`<span>${n(s.temperature, 1)}°</span>` : nothing}</small>`;
  }

  private flame(s: RoomSummary) {
    return s.heating ? html`<ha-icon class="flame" icon="mdi:fire" title=${t('heating', this.hass.language)}></ha-icon>` : nothing;
  }

  private error({ devices }: RoomView) {
    return devices.lights.some((id) => this.actions.pending(id, 'state')?.error)
      ? html`<small class="error" role="alert">${t('failed', this.hass.language)}</small>` : nothing;
  }

  private bulb({ room, devices, summary }: RoomView) {
    if (!summary.lightsTotal) return nothing;
    const requested = devices.lights.map((id) => this.actions.pending(id, 'state')).find((p) => p && !p.error);
    const on = requested ? requested.value === 'on' : summary.lightsOn > 0;
    return html`<button class="bulb" aria-pressed=${on ? 'true' : 'false'} aria-label="${room.name}: ${t('lights_toggle', this.hass.language)}"
      @click=${(e: Event) => { e.stopPropagation(); void this.actions.toggleLights(devices.lights); }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
  }

  private label(v: RoomView): TemplateResult | typeof nothing {
    const { room, summary } = v;
    const values = this.values(summary, this.narrow);
    // Twelve names do not fit on a phone: there the picture shows temperatures and the list below has the names.
    if (this.narrow && !values) return nothing;
    return html`<div class="label glass ${summary.lightsOn > 0 ? 'lit' : ''}" data-room=${room.id} style="left:${room.label[0]}%;top:${room.label[1]}%">
      <button class="open" aria-label=${[room.name, values].filter(Boolean).join(': ')} @click=${() => this.open(room.id)}>
        ${this.narrow ? values : html`<span class="name"><ha-icon icon=${roomIcon(room)}></ha-icon>${room.name}${this.flame(summary)}</span>${this.readings(summary)}${this.error(v)}`}</button>
      ${this.narrow ? nothing : this.bulb(v)}</div>`;
  }

  private list(views: RoomView[], broken: boolean, tiles: Tile[], live: boolean): TemplateResult {
    return html`<div class="list" style="top:${broken ? 76 : this.planHeight + 12}px">${tiles.map((x) => renderTile(this, this.hass, x, live))}${views.map((v) => html`
      <div class="item glass"><button class="open" @click=${() => this.open(v.room.id)}>${v.room.name}${this.flame(v.summary)}
        <small>${this.values(v.summary, false) || '–'}</small>${this.error(v)}</button>${this.bulb(v)}</div>`)}</div>`;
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
