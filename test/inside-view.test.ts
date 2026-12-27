import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/inside-view';
import type { InsideView } from '../src/inside-view';
import { normalizeConfig } from '../src/config';
import { $, $$, makeHass, mount, rawConfig, st } from './helpers';

const actions = { toggleLights: vi.fn(), pending: () => undefined } as any;
const roomHeard = vi.fn();

async function view(props: object = {}) {
  const hass = makeHass({
    'light.sofa': st('on'), 'sensor.t': st(22.7, '°C', 0, { device_class: 'temperature' }), 'sensor.h': st(49, '%', 0, { device_class: 'humidity' }),
    'climate.m': st('heat', undefined, 0, { hvac_action: 'heating' }),
  }, {
    entities: {
      'light.sofa': { entity_id: 'light.sofa', area_id: 'living' }, 'sensor.t': { entity_id: 'sensor.t', area_id: 'living' },
      'sensor.h': { entity_id: 'sensor.h', area_id: 'living' }, 'climate.m': { entity_id: 'climate.m', area_id: 'master' },
    },
  });
  const el = await mount<InsideView>('hdc-inside', { config: normalizeConfig(rawConfig), hass, actions, room: null, ...props } as any);
  el.addEventListener('hdc-room', (e) => roomHeard((e as CustomEvent).detail));
  return el;
}

beforeEach(() => { localStorage.clear(); roomHeard.mockClear(); actions.toggleLights.mockClear(); });

describe('floor plan', () => {
  it('labels rooms with what they measure', async () => {
    const el = await view();
    const living = $(el, '.label[data-room=living]');
    expect(living.textContent).toContain('Living room');
    expect(living.textContent).toContain('22.7°');
    expect(living.textContent).toContain('49%');
    const hall = $(el, '.label[data-room=hall]');
    expect(hall.textContent!.trim()).toBe('Hall');
    expect(hall.querySelector('.bulb')).toBeNull();
    expect($(el, '.label[data-room=master] .flame')).not.toBeNull();
    expect(living.querySelector('.flame')).toBeNull();
  });

  it('switches the lights without entering the room', async () => {
    const el = await view();
    $(el, '.label[data-room=living] .bulb').click();
    expect(actions.toggleLights).toHaveBeenCalledWith(['light.sofa']);
    expect(roomHeard).not.toHaveBeenCalled();
  });

  it('says when switching the lights did not work', async () => {
    const el = await view({ actions: { ...actions, pending: (id: string) => (id === 'light.sofa' ? { value: undefined, error: true } : undefined) } });
    expect($(el, '.label[data-room=living] [role=alert]').textContent).toContain("Didn't work");
    expect($(el, '.label[data-room=hall] [role=alert]')).toBeNull();
  });

  it('opens a room once from its outline, by mouse and keyboard, and from its label', async () => {
    const el = await view();
    const outline = $<SVGElement>(el, 'polygon.room[data-room=master]');
    outline.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    outline.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    $(el, '.label[data-room=master] .open').click();
    expect(roomHeard.mock.calls).toEqual([['master'], ['master'], ['master']]);
  });

  it('lights up rooms with a light on and dims the others', async () => {
    const el = await view();
    expect($(el, 'polygon.glow[data-room=living]')).not.toBeNull();
    expect($(el, 'polygon.glow[data-room=hall]')).toBeNull();
    expect($(el, 'polygon.dim[data-room=hall]')).not.toBeNull();
    expect($(el, 'polygon.dim[data-room=living]')).toBeNull();
  });

  it('tints measured rooms on request and remembers the choice', async () => {
    const el = await view();
    expect($(el, 'polygon.heat')).toBeNull();
    $(el, '.heat-switch').click();
    await el.updateComplete;
    expect($$(el, 'polygon.heat').map((p) => p.dataset.room)).toEqual(['living']);
    expect($(await view(), 'polygon.heat')).not.toBeNull();
  });

  it('offers a room list when the picture fails', async () => {
    const el = await view();
    $(el, 'img.picture').dispatchEvent(new Event('error'));
    await el.updateComplete;
    const items = $$(el, '.list .open');
    expect(items).toHaveLength(3);
    items[0].click();
    expect(roomHeard).toHaveBeenCalledWith('living');
  });

  it('lists the rooms below the picture on a phone', async () => {
    const el = await view();
    el.size = { width: 390, height: 800 };
    await el.updateComplete;
    expect($$(el, '.list .open')).toHaveLength(3);
    expect($(el, '.label[data-room=living]').textContent).not.toContain('49%');
  });
});

describe('zoomed on a room', () => {
  it('zooms, darkens the rest and hides the labels', async () => {
    const el = await view({ room: 'living' });
    expect($(el, '.stage').style.transform).toContain('scale(');
    expect($(el, '.label')).toBeNull();
    expect($(el, 'polygon.away[data-room=master]')).not.toBeNull();
    expect($(el, 'polygon.away[data-room=living]')).toBeNull();
    el.room = null;
    await el.updateComplete;
    expect($(el, '.stage').style.transform).toBe('');
  });
});

describe('a picture that failed', () => {
  const images: any[] = [];
  beforeEach(() => {
    images.length = 0;
    vi.useFakeTimers();
    vi.stubGlobal('Image', class { onload?: () => void; src = ''; constructor() { images.push(this); } });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('comes back when it can be loaded again', async () => {
    const el = await view();
    $(el, 'img.picture').dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect($(el, 'img.picture')).toBeNull();
    vi.advanceTimersByTime(30_000);
    expect(images[0].src).toContain('/in.jpg');
    images[0].onload();
    await el.updateComplete;
    expect($(el, 'img.picture')).not.toBeNull();
    el.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('is replaced by a corrected one', async () => {
    const el = await view();
    $(el, 'img.picture').dispatchEvent(new Event('error'));
    await el.updateComplete;
    const raw = structuredClone(rawConfig);
    raw.inside.image = '/new.jpg';
    el.config = normalizeConfig(raw);
    await el.updateComplete;
    expect($(el, 'img.picture').getAttribute('src')).toBe('/new.jpg');
    el.remove();
  });
});

describe('room labels', () => {
  it('guesses an icon from the name and prefers the configured one', async () => {
    const { roomIcon } = await import('../src/room-devices');
    const room = { id: 'x', name: 'Master bedroom', outline: [], label: [0, 0], add: [], hide: [] } as any;
    expect(roomIcon(room)).toBe('mdi:bed');
    expect(roomIcon({ ...room, name: 'Kitchen + dining' })).toBe('mdi:silverware-fork-knife');
    expect(roomIcon({ ...room, name: 'Attic' })).toBe('mdi:door');
    expect(roomIcon({ ...room, icon: 'mdi:star' })).toBe('mdi:star');
  });
});
