export type Route = { level: 'outside' } | { level: 'inside' } | { level: 'room'; room: string };

export interface RouterOptions {
  roomIds: string[];
  start: 'last' | 'outside';
  storageKey: string;
  /** Keep the level to itself: no address, history or memory (editor preview). */
  isolated?: boolean;
  /** Where an isolated router starts. */
  initial?: Route;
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
  private search = '';
  /** A new history entry was added and has not been dealt with. */
  private pushed = false;

  constructor(private readonly options: RouterOptions) {}

  get route(): Route { return this.current; }

  connect(): void {
    if (this.options.isolated) {
      this.current = this.parse(hashOf(this.options.initial ?? OUTSIDE)) ?? OUTSIDE;
      return;
    }
    this.path = location.pathname;
    this.search = location.search;
    this.pushed = false;
    const fromAddress = this.parse(location.hash);
    const stored = this.stored();
    const kept = !location.hash && stored && history.state?.hdc === depthOf(stored) ? stored : null;
    this.current = fromAddress ?? kept ?? (this.options.start === 'last' ? stored : null) ?? OUTSIDE;
    if (kept) this.write(kept, false); // Home Assistant dropped only the address, our history is still there
    else if (!fromAddress || history.state?.hdc !== depthOf(fromAddress)) this.seed();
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

  private readonly onAddress = (e: Event) => {
    if (e.type === 'popstate') this.pushed = false;
    else if (!(e as CustomEvent).detail?.replace) this.pushed = true;
    // Another page, or the dashboard's bare address, which Home Assistant then replaces with ours.
    if (location.pathname !== this.path) return;
    const route = this.parse(location.hash);
    const duplicate = this.pushed && !location.hash && location.search === this.search && history.state?.hdc === undefined;
    this.pushed = false;
    this.search = location.search;
    if (duplicate) history.back(); // this dashboard was chosen in the sidebar again
    else if (!route) this.write(this.current, false);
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

  private stored(): Route | null {
    try { return this.parse(localStorage.getItem(this.options.storageKey)); } catch { return null; }
  }

  private remember(): void {
    try { localStorage.setItem(this.options.storageKey, hashOf(this.current)); } catch { /* storage may be blocked */ }
  }
}
