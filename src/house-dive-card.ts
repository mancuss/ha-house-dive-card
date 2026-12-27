import { css, html, LitElement, nothing } from 'lit';
import { Actions } from './actions';
import { normalizeConfig } from './config';
import { t } from './i18n';
import './inside-view';
import type { InsideView } from './inside-view';
import { cssTransform, inverse, isNarrow, panelWidth, zoomTransform, type Size } from './layout';
import './outside-view';
import type { OutsideView } from './outside-view';
import { readEnergy } from './readings';
import { trackedEntities } from './room-devices';
import './room-panel';
import { Router, type Route } from './router';
import { shared } from './styles';
import type { Config, Hass } from './types';

const DIVE_MS = 800;
const CLOCK_MS = 30_000;
const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)';

export class HouseDiveCard extends LitElement {
  static properties = {
    config: { state: true }, route: { state: true }, leaving: { state: true }, size: { state: true }, tick: { state: true }, now: { state: true },
  };
  declare config: Config | undefined;
  declare route: Route;
  /** The view that is still visible while it animates away. */
  declare leaving: 'outside' | 'inside' | null;
  declare size: Size;
  declare tick: number;
  declare now: number;
  private currentHass?: Hass;
  private inEditor = false;
  private tracked = new Set<string>();
  private router?: Router;
  private readonly actions = new Actions(() => this.currentHass!, () => { this.tick++; });
  private clock?: ReturnType<typeof setInterval>;
  private observer?: ResizeObserver;
  private animations: Animation[] = [];
  private transition = 0;

  static styles = [shared, css`
    :host { display: block; }
    .frame {
      position: relative; overflow: hidden; outline: none; height: calc(100vh - var(--header-height, 56px)); height: calc(100dvh - var(--header-height, 56px)); min-height: 420px;
      background: radial-gradient(ellipse at 50% 40%, #0b1836, #040913 70%);
    }
    hdc-outside, hdc-inside { transform-origin: 0 0; }
    [hidden] { display: none !important; }
    [inert] { pointer-events: none; }
    hdc-room { position: absolute; z-index: 2; right: 0; top: 0; bottom: 0; padding: 16px 20px 0 28px; background: linear-gradient(to right, transparent, rgba(4, 9, 19, 0.88) 28px); animation: rise 0.45s 0.15s both; }
    .narrow hdc-room { left: 0; top: 40%; width: auto !important; padding: 8px 12px 0; background: linear-gradient(transparent, #040913 24px); }
    .back { position: absolute; z-index: 3; left: 20px; top: 16px; min-height: 48px; padding: 0 18px 0 12px; display: flex; align-items: center; gap: 8px; font-size: 15px; border-radius: 24px; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px); } }
    @media (prefers-reduced-motion: reduce) { hdc-room { animation: none; } }
  `];

  constructor() {
    super();
    this.route = { level: 'outside' };
    this.leaving = null;
    this.size = { width: 1400, height: 800 };
    this.tick = 0;
    this.now = Date.now();
  }

  setConfig(raw: unknown): void {
    this.config = normalizeConfig(raw);
    if (this.currentHass) this.tracked = trackedEntities(this.currentHass, this.config);
    if (this.isConnected) this.startRouter();
  }

  /** Home Assistant sets this in edit mode, after it has already put the card on the page. */
  get preview(): boolean { return this.inEditor; }
  set preview(preview: boolean) {
    if (preview === this.inEditor) return;
    this.inEditor = preview;
    if (this.isConnected && this.config) this.startRouter();
  }

  get hass(): Hass { return this.currentHass!; }
  set hass(hass: Hass) {
    const old = this.currentHass;
    this.currentHass = hass;
    const structure = !old || old.entities !== hass.entities || old.devices !== hass.devices;
    if (structure && this.config) this.tracked = trackedEntities(hass, this.config);
    this.actions.hassChanged();
    if (structure || old.language !== hass.language || [...this.tracked].some((id) => old.states[id] !== hass.states[id])) this.requestUpdate();
  }

  getCardSize(): number { return 14; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }

  static getStubConfig() {
    return {
      title: 'My home',
      outside: { image: '/local/house-outside.jpg', house: { outline: [[25, 30], [75, 30], [75, 80], [25, 80]] } },
    };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.now = Date.now();
    this.clock = setInterval(() => { this.now = Date.now(); }, CLOCK_MS);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = this;
        if (width && height && (width !== this.size.width || height !== this.size.height)) this.size = { width, height };
      });
      this.observer.observe(this);
    }
    if (this.config) this.startRouter();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.clock);
    this.observer?.disconnect();
    this.router?.disconnect();
    this.actions.dispose();
    this.endTransition();
  }

  private startRouter(): void {
    this.router?.disconnect();
    this.router = new Router({
      roomIds: this.config!.inside?.rooms.map((r) => r.id) ?? [],
      start: this.config!.start,
      storageKey: `house-dive:${location.pathname}`,
      isolated: this.preview,
      initial: this.route,
      onChange: (route) => void this.move(route),
    });
    this.router.connect();
    this.endTransition();
    this.route = this.router.route;
    if (this.route.level !== 'outside' && !this.config!.inside) this.router.up();
  }

  private endTransition(): void {
    this.transition++;
    this.animations.forEach((a) => a.cancel());
    this.animations = [];
    this.leaving = null;
  }

  private async move(route: Route): Promise<void> {
    const from = this.route;
    this.endTransition();
    this.route = route;
    const changesPicture = (from.level === 'outside') !== (route.level === 'outside');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animated = changesPicture && !still && typeof this.animate === 'function';
    if (animated) this.leaving = from.level === 'outside' ? 'outside' : 'inside';
    const id = this.transition;
    await this.updateComplete;
    if (from.level !== route.level) this.renderRoot.querySelector<HTMLElement>('.frame')?.focus({ preventScroll: true });
    if (!animated || id !== this.transition) return;
    const outside = this.renderRoot.querySelector<OutsideView>('hdc-outside')!;
    const inside = this.renderRoot.querySelector<InsideView>('hdc-inside')!;
    await inside.updateComplete;
    if (id !== this.transition) return;
    this.animations = this.dive(outside, inside, route.level !== 'outside');
    await Promise.allSettled(this.animations.map((a) => a.finished));
    if (id === this.transition) this.endTransition();
  }

  /** Both pictures move together, so the house stays in one place while one fades into the other. */
  private dive(outside: OutsideView, inside: InsideView, inwards: boolean): Animation[] {
    const { type, anchors } = this.config!.transition;
    const zoom = type === 'zoom' && anchors ? zoomTransform(anchors.outside, anchors.inside, outside.pictureBox, inside.pictureBox) : null;
    const rest = 'translate(0px, 0px) scale(1)';
    const options: KeyframeAnimationOptions = { duration: DIVE_MS, easing: EASE, direction: inwards ? 'normal' : 'reverse', fill: 'both' };
    const out: Keyframe[] = [{ opacity: 1, transform: rest }, { opacity: 1, offset: 0.35 }, { opacity: 0, transform: zoom ? cssTransform(zoom) : rest }];
    const inn: Keyframe[] = [{ opacity: 0, transform: zoom ? cssTransform(inverse(zoom)) : rest }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.85 }, { opacity: 1, transform: rest }];
    return [outside.animate(out, options), inside.animate(inn, options)];
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key !== 'Escape' || this.route.level === 'outside') return;
    e.stopPropagation();
    this.router!.up();
  }

  render() {
    const { config, currentHass: hass, route, leaving } = this;
    if (!config || !hass) return nothing;
    const energy = config.outside.energy ? readEnergy(hass, config.outside.energy, this.now) : null;
    const outside = route.level === 'outside';
    const room = route.level === 'room' ? route.room : null;
    return html`
      <div class="frame ${isNarrow(this.size) ? 'narrow' : ''}" tabindex="-1" @keydown=${this.onKey}
        @hdc-enter=${() => config.inside && this.router!.go({ level: 'inside' })}
        @hdc-room=${(e: CustomEvent<string>) => this.router!.go({ level: 'room', room: e.detail })}>
        ${config.inside ? html`<hdc-inside ?inert=${outside} ?hidden=${outside && leaving !== 'inside'}
          .config=${config} .hass=${hass} .actions=${this.actions} .tick=${this.tick} .room=${room} .size=${this.size} .active=${route.level === 'inside'}></hdc-inside>` : nothing}
        <hdc-outside ?inert=${!outside} ?hidden=${!outside && leaving !== 'outside'} .config=${config} .hass=${hass} .energy=${energy} .size=${this.size} .active=${outside}></hdc-outside>
        ${room ? html`<hdc-room style="width:${panelWidth(this.size)}px" .config=${config} .hass=${hass} .actions=${this.actions} .tick=${this.tick} .room=${room}></hdc-room>` : nothing}
        ${outside ? nothing : html`<button class="back glass" @click=${() => this.router!.up()}><ha-icon icon="mdi:arrow-left"></ha-icon>${t('back', hass.language)}</button>`}
      </div>`;
  }
}

if (!customElements.get('house-dive-card')) customElements.define('house-dive-card', HouseDiveCard);

const cards = ((window as any).customCards ??= []) as { type: string }[];
if (!cards.some((c) => c.type === 'house-dive-card')) {
  cards.push({
    type: 'house-dive-card', name: 'House Dive Card', preview: false,
    description: 'Dive from the outside of your house into its rooms',
    documentationURL: 'https://github.com/mancuss/ha-house-dive-card',
  } as any);
}
