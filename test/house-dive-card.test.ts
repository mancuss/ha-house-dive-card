import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/house-dive-card';
import type { HouseDiveCard } from '../src/house-dive-card';
import type { Hass } from '../src/types';
import { $, energyStates, makeHass, NOW, rawConfig, st } from './helpers';

let page = 0;
let el: HouseDiveCard;

function card(raw: any = rawConfig, hass: Hass = makeHass(energyStates(), {
  entities: { 'light.sofa': { entity_id: 'light.sofa', area_id: 'living' } },
})): HouseDiveCard {
  el = document.createElement('house-dive-card') as HouseDiveCard;
  el.setConfig(raw);
  el.hass = hass;
  document.body.append(el);
  return el;
}
const shown = () => ['hdc-outside', 'hdc-inside', 'hdc-room'].filter((t) => {
  const e = $(el, t);
  return e && !e.hasAttribute('inert') && !e.hidden;
});
const fire = (from: string, type: string, detail?: unknown) =>
  $(el, from).dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
const popped = async (run: () => void) => {
  const done = new Promise((r) => window.addEventListener('popstate', () => setTimeout(r), { once: true }));
  run();
  await done;
  await el.updateComplete;
};

beforeEach(() => { localStorage.clear(); history.pushState(null, '', `/dash${++page}`); });
afterEach(() => { el?.remove(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('levels', () => {
  it('dives to a room and comes back up', async () => {
    card();
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-outside']);
    expect($(el, '.back')).toBeNull();
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-inside']);
    fire('hdc-inside', 'hdc-room', 'living');
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-inside', 'hdc-room']);
    expect(($(el, 'hdc-inside') as any).room).toBe('living');
    await popped(() => $(el, '.back').click());
    expect(shown()).toEqual(['hdc-inside']);
    expect(($(el, 'hdc-inside') as any).room).toBeNull();
    await popped(() => history.back());
    expect(shown()).toEqual(['hdc-outside']);
  });

  it('goes up with Escape', async () => {
    card();
    await el.updateComplete;
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    await popped(() => $(el, '.frame').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(shown()).toEqual(['hdc-outside']);
  });

  it('has one level without an inside', async () => {
    card({ ...rawConfig, inside: undefined });
    await el.updateComplete;
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-outside']);
    expect($(el, 'hdc-inside')).toBeNull();
  });

  it('opens at the remembered room', async () => {
    localStorage.setItem(`house-dive:${location.pathname}`, '#living');
    card();
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-inside', 'hdc-room']);
  });

  it('ends on the last level asked for during a transition', async () => {
    const finish: (() => void)[] = [];
    (HTMLElement.prototype as any).animate = vi.fn(() => {
      let done!: () => void;
      const finished = new Promise<void>((r) => { done = r; });
      finish.push(done);
      return { finished, cancel: vi.fn() };
    });
    try {
      card();
      await el.updateComplete;
      fire('hdc-outside', 'hdc-enter');
      await el.updateComplete;
      await popped(() => history.back());
      finish.forEach((f) => f());
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      expect(shown()).toEqual(['hdc-outside']);
    } finally { delete (HTMLElement.prototype as any).animate; }
  });

  it('survives Home Assistant switching edit mode on and off', async () => {
    card();
    await el.updateComplete;
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    fire('hdc-inside', 'hdc-room', 'living');
    await el.updateComplete;
    const length = history.length;
    // Home Assistant drops the hash, moves the card, and only then sets preview.
    const toggle = async (preview: boolean) => {
      history.replaceState(history.state, '', location.pathname + (preview ? '?edit=1' : ''));
      const holder = document.createElement('div');
      document.body.append(holder);
      holder.append(el);
      await Promise.resolve();
      el.preview = preview;
      await el.updateComplete;
    };
    await toggle(true);
    expect(shown()).toEqual(['hdc-inside', 'hdc-room']);
    const address = location.href;
    fire('hdc-inside', 'hdc-room', 'master');
    await el.updateComplete;
    expect(location.href).toBe(address);
    await toggle(false);
    expect(history.length).toBe(length);
    expect(location.hash).toBe('#living');
    expect(($(el, 'hdc-room') as any).room).toBe('living');
    await popped(() => history.back());
    expect(shown()).toEqual(['hdc-inside']);
  });

  it('gives both pictures the real size before the first dive', async () => {
    card();
    el.size = { width: 390, height: 788 };
    await el.updateComplete;
    expect(($(el, 'hdc-inside') as any).size).toEqual({ width: 390, height: 788 });
    expect(($(el, 'hdc-outside') as any).size).toEqual({ width: 390, height: 788 });
  });

  it('never touches the address in the editor preview', async () => {
    el = document.createElement('house-dive-card') as HouseDiveCard;
    el.preview = true;
    el.setConfig(rawConfig);
    el.hass = makeHass(energyStates());
    document.body.append(el);
    await el.updateComplete;
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-inside']);
    expect(location.hash).toBe('');
  });
});

describe('updates', () => {
  it('turns values stale by the clock alone', async () => {
    vi.useFakeTimers({ now: NOW });
    card();
    await el.updateComplete;
    expect(($(el, 'hdc-outside') as any).energy.stale).toBe(false);
    vi.advanceTimersByTime(16 * 60_000);
    await el.updateComplete;
    expect(($(el, 'hdc-outside') as any).energy.stale).toBe(true);
  });

  it('ignores entities it does not show', async () => {
    const hass = makeHass({ ...energyStates(), 'sensor.noise': st(1), 'light.sofa': st('off') }, {
      entities: { 'light.sofa': { entity_id: 'light.sofa', area_id: 'living' } },
    });
    card(rawConfig, hass);
    await el.updateComplete;
    const render = vi.spyOn(el as any, 'render');
    el.hass = { ...hass, states: { ...hass.states, 'sensor.noise': st(2) } };
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();
    el.hass = { ...hass, states: { ...hass.states, 'light.sofa': st('on') } };
    await el.updateComplete;
    expect(render).toHaveBeenCalled();
    el.hass = { ...hass, states: { ...hass.states, 's.solar': st(9, 'W') } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(2);
  });

  it('cleans up when removed', async () => {
    vi.useFakeTimers({ now: NOW });
    card();
    await el.updateComplete;
    vi.advanceTimersByTime(100); // jsdom's own storage event
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    el.remove();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Home Assistant', () => {
  it('registers itself and reports its size', () => {
    expect((window as any).customCards).toContainEqual(expect.objectContaining({ type: 'house-dive-card' }));
    expect(card().getCardSize()).toBe(14);
  });

  it('refuses a wrong configuration with the field name', () => {
    expect(() => (document.createElement('house-dive-card') as HouseDiveCard).setConfig({ type: 'x' })).toThrow('outside');
  });

  it('takes a new configuration while shown', async () => {
    card();
    await el.updateComplete;
    el.setConfig({ ...rawConfig, title: 'Other' });
    await el.updateComplete;
    expect(($(el, 'hdc-outside') as any).config.title).toBe('Other');
    fire('hdc-outside', 'hdc-enter');
    await el.updateComplete;
    expect(shown()).toEqual(['hdc-inside']);
  });
});
