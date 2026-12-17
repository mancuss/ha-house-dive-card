export type Route = { level: 'outside' } | { level: 'inside' } | { level: 'room'; room: string };

export interface RouterOptions {
  roomIds: string[];
  start: 'last' | 'outside';
  storageKey: string;
  /** Keep the level to itself: no address, history or memory (editor preview). */
  isolated?: boolean;
  onChange(route: Route): void;
}

const OUTSIDE: Route = { level: 'outside' };
const INSIDE: Route = { level: 'inside' };

const depthOf = (r: Route) => (r.level === 'outside' ? 0 : r.level === 'inside' ? 1 : 2);
const hashOf = (r: Route) => `#${encodeURIComponent(r.level === 'room' ? r.room : r.level)}`;
const same = (a: Route, b: Route) => hashOf(a) === hashOf(b);

/**
 * Keeps the current level in the address, the browser history and this device's memory.
 * Every entry it writes has the level above it right behind, so Back always goes up.
 */
export class Router {
  private current: Route = OUTSIDE;
  private path = '';

  constructor(private readonly options: RouterOptions) {}

  get route(): Route { return this.current; }

  connect(): void {
    if (this.options.isolated) return;
    this.path = location.pathname;
    const fromAddress = this.parse(location.hash);
    this.current = fromAddress ?? this.remembered() ?? OUTSIDE;
    if (!fromAddress || history.state?.hdc !== depthOf(fromAddress)) this.seed();
    this.remember();
    window.addEventListener('popstate', this.onAddress);
    window.addEventListener('location-changed', this.onAddress);
  }

  disconnect(): void {
    window.removeEventListener('popstate', this.onAddress);
    window.removeEventListener('location-changed', this.onAddress);
  }

  /** One level deeper adds a history entry; moving within a level replaces it. */
  go(route: Route): void {
    if (same(route, this.current)) return;
    if (this.options.isolated) return this.set(route);
    const deeper = depthOf(route) > depthOf(this.current);
    if (deeper && depthOf(route) - depthOf(this.current) > 1) this.write(INSIDE, true);
    this.write(route, deeper);
    this.set(route);
  }

  up(): void {
    const depth = depthOf(this.current);
    if (depth === 0) return;
    const parent = depth === 2 ? INSIDE : OUTSIDE;
    if (this.options.isolated) return this.set(parent);
    if (history.state?.hdc === depth) {
      history.back();
      return;
    }
    this.write(parent, false);
    this.set(parent);
  }

  private readonly onAddress = () => {
    if (location.pathname !== this.path) return; // Home Assistant moved to another page
    const route = this.parse(location.hash);
    if (!route) this.write(this.current, false);
    else if (!same(route, this.current)) this.set(route);
  };

  private set(route: Route): void {
    this.current = route;
    if (!this.options.isolated) this.remember();
    this.options.onChange(route);
  }

  private seed(): void {
    const depth = depthOf(this.current);
    this.write(OUTSIDE, false);
    if (depth > 0) this.write(INSIDE, true);
    if (depth > 1) this.write(this.current, true);
  }

  private write(route: Route, push: boolean): void {
    const url = `${this.path}${location.search}${hashOf(route)}`;
    const state = { ...history.state, hdc: depthOf(route) };
    if (push) history.pushState(state, '', url);
    else history.replaceState(state, '', url);
  }

  private parse(hash: string | null): Route | null {
    if (!hash) return null;
    let id: string;
    try { id = decodeURIComponent(hash.replace(/^#/, '')); } catch { return null; }
    if (id === 'outside') return OUTSIDE;
    if (id === 'inside') return INSIDE;
    return this.options.roomIds.includes(id) ? { level: 'room', room: id } : null;
  }

  private remembered(): Route | null {
    if (this.options.start !== 'last') return null;
    try { return this.parse(localStorage.getItem(this.options.storageKey)); } catch { return null; }
  }

  private remember(): void {
    try { localStorage.setItem(this.options.storageKey, hashOf(this.current)); } catch { /* storage may be blocked */ }
  }
}
