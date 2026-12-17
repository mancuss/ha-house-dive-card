import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Router, type Route } from '../src/router';

const KEY = 'house-dive:/home';
let routers: Router[] = [];
let path = 0;

function make(start: 'last' | 'outside' = 'last') {
  const onChange = vi.fn<(r: Route) => void>();
  const router = new Router({ roomIds: ['living', 'master'], start, storageKey: KEY, onChange });
  routers.push(router);
  return { router, onChange };
}
const back = () => new Promise<void>((done) => {
  window.addEventListener('popstate', () => setTimeout(done), { once: true });
  history.back();
});
const living: Route = { level: 'room', room: 'living' };

beforeEach(() => {
  localStorage.clear();
  history.pushState(null, '', `/home${++path}`); // a fresh page for every test
});
afterEach(() => { routers.forEach((r) => r.disconnect()); routers = []; vi.restoreAllMocks(); });

describe('initial route', () => {
  it('starts outside without adding history', () => {
    const before = history.length;
    const { router } = make();
    router.connect();
    expect(router.route).toEqual({ level: 'outside' });
    expect(history.length).toBe(before);
    expect(location.hash).toBe('#outside');
  });

  it('returns to the remembered room with the levels above it behind Back', async () => {
    localStorage.setItem(KEY, '#living');
    const { router, onChange } = make();
    router.connect();
    expect(router.route).toEqual(living);
    await back();
    expect(router.route).toEqual({ level: 'inside' });
    await back();
    expect(router.route).toEqual({ level: 'outside' });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('prefers the address over the remembered view', () => {
    localStorage.setItem(KEY, '#living');
    history.replaceState(null, '', '#inside');
    const { router } = make();
    router.connect();
    expect(router.route).toEqual({ level: 'inside' });
  });

  it('ignores the remembered view with start: outside', () => {
    localStorage.setItem(KEY, '#living');
    const { router } = make('outside');
    router.connect();
    expect(router.route).toEqual({ level: 'outside' });
  });

  it.each(['#gone', '#%E0%A4%A'])('starts outside for the unknown address %s', (hash) => {
    localStorage.setItem(KEY, hash);
    const { router } = make();
    router.connect();
    expect(router.route).toEqual({ level: 'outside' });
  });

  it('works when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    const { router } = make();
    router.connect();
    router.go({ level: 'inside' });
    expect(router.route).toEqual({ level: 'inside' });
  });
});

describe('moving', () => {
  it('remembers where it went and reports it', () => {
    const { router, onChange } = make();
    router.connect();
    router.go({ level: 'inside' });
    router.go(living);
    expect(onChange.mock.calls.map(([r]) => r)).toEqual([{ level: 'inside' }, living]);
    expect(localStorage.getItem(KEY)).toBe('#living');
    expect(location.hash).toBe('#living');
  });

  it('switches rooms without growing history, and goes up to inside', async () => {
    const { router } = make();
    router.connect();
    router.go({ level: 'inside' });
    router.go(living);
    const length = history.length;
    router.go({ level: 'room', room: 'master' });
    expect(history.length).toBe(length);
    const popped = new Promise((done) => window.addEventListener('popstate', () => setTimeout(done), { once: true }));
    router.up();
    await popped;
    expect(router.route).toEqual({ level: 'inside' });
  });

  it('does nothing when asked to go up from outside', () => {
    const { router, onChange } = make();
    router.connect();
    router.up();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('goes up even when something else replaced the history entry', () => {
    const { router } = make();
    router.connect();
    router.go({ level: 'inside' });
    history.replaceState(null, '', '#inside');
    router.up();
    expect(router.route).toEqual({ level: 'outside' });
  });
});

describe('living inside Home Assistant', () => {
  it('does not grow history when the card is mounted again', () => {
    localStorage.setItem(KEY, '#living');
    const { router } = make();
    router.connect();
    const length = history.length;
    router.disconnect();
    router.connect();
    expect(router.route).toEqual(living);
    expect(history.length).toBe(length);
  });

  it('stays quiet when a dialog closes at the same address', () => {
    const { router, onChange } = make();
    router.connect();
    router.go({ level: 'inside' });
    onChange.mockClear();
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps its place when the same dashboard is opened from the sidebar', () => {
    const { router, onChange } = make();
    router.connect();
    router.go({ level: 'inside' });
    onChange.mockClear();
    history.pushState(null, '', location.pathname);
    window.dispatchEvent(new CustomEvent('location-changed'));
    expect(location.hash).toBe('#inside');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not touch the address of another page', () => {
    const { router } = make();
    router.connect();
    router.go({ level: 'inside' });
    history.pushState(null, '', '/other');
    window.dispatchEvent(new CustomEvent('location-changed'));
    expect(location.pathname + location.hash).toBe('/other');
    expect(localStorage.getItem(KEY)).toBe('#inside');
  });

  it('leaves address, history and memory alone when isolated', () => {
    const onChange = vi.fn();
    const router = new Router({ roomIds: ['living'], start: 'last', storageKey: KEY, onChange, isolated: true });
    const before = [history.length, location.href];
    router.connect();
    router.go({ level: 'inside' });
    router.go(living);
    router.up();
    expect(router.route).toEqual({ level: 'inside' });
    expect(onChange).toHaveBeenCalledTimes(3);
    expect([history.length, location.href]).toEqual(before);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('stops listening after disconnect', () => {
    const { router, onChange } = make();
    router.connect();
    router.disconnect();
    history.pushState(null, '', '#inside');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
