import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/controls';
import { Actions } from '../src/actions';
import type { Hass, HassEntity } from '../src/types';
import { $, $$, makeHass, mount, st } from './helpers';

let hass: Hass;
let el: any;
const calls = () => (hass.callService as any).mock.calls.map(([d, s, data]: any[]) => [`${d}.${s}`, data]);

async function control(tag: string, entity: string, state: HassEntity) {
  hass = makeHass({ [entity]: state });
  const actions = new Actions(() => hass, () => el?.requestUpdate());
  el = await mount<any>(tag, { hass, entity, actions });
  return el;
}
const update = async (state: HassEntity) => {
  hass = { ...hass, states: { [el.entity]: state } };
  el.hass = hass;
  el.actions.hassChanged();
  await el.updateComplete;
};

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { el?.actions?.dispose(); el = undefined; vi.useRealTimers(); });

describe('light', () => {
  const dimmable = { supported_color_modes: ['brightness'], brightness: 128, friendly_name: 'Sofa' };

  it('turns on and off', async () => {
    await control('hdc-light', 'light.a', st('off'));
    $(el, '.toggle').click();
    expect(calls()).toEqual([['light.turn_on', {}]]);
    await el.updateComplete;
    expect($(el, '.toggle').getAttribute('aria-checked')).toBe('true');
    await update(st('on'));
    $(el, '.toggle').click();
    expect(calls()).toEqual([['light.turn_on', {}], ['light.turn_off', {}]]);
  });

  it('dims only lights that can', async () => {
    expect($(await control('hdc-light', 'light.a', st('on', undefined, 0, { supported_color_modes: ['onoff'] })), 'hdc-slider')).toBeNull();
    await control('hdc-light', 'light.a', st('on', undefined, 0, dimmable));
    $(el, 'hdc-slider').dispatchEvent(new CustomEvent('hdc-slide', { detail: 80 }));
    expect(calls()).toEqual([['light.turn_on', { brightness_pct: 80 }]]);
  });

  it('says when it did not work and shows the real state again', async () => {
    await control('hdc-light', 'light.a', st('off'));
    $(el, '.toggle').click();
    vi.advanceTimersByTime(5_100);
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain("Didn't work");
    expect($(el, '.toggle').getAttribute('aria-checked')).toBe('false');
  });
});

it.each([
  ['hdc-light', 'light.a'], ['hdc-switch', 'switch.a'], ['hdc-climate', 'climate.a'], ['hdc-media', 'media_player.a'], ['hdc-cover', 'cover.a'],
])('%s is greyed out and silent while unavailable', async (tag, entity) => {
  await control(tag, entity, st('unavailable', undefined, 0, { supported_features: 0xffff }));
  expect($(el, '.row').classList.contains('unavailable')).toBe(true);
  for (const b of $$(el, 'button')) b.click();
  vi.advanceTimersByTime(2_000);
  expect(hass.callService).not.toHaveBeenCalled();
  expect(el.shadowRoot.textContent).toContain('unavailable');
});

it('shows an entity that does not exist as unavailable', async () => {
  await control('hdc-light', 'light.a', st('on'));
  el.entity = 'light.gone';
  await el.updateComplete;
  expect(el.shadowRoot.textContent).toContain('unavailable');
  expect(el.shadowRoot.textContent).toContain('light.gone');
});

it('switch uses its own service', async () => {
  await control('hdc-switch', 'switch.a', st('on'));
  $(el, '.toggle').click();
  expect(calls()).toEqual([['switch.turn_off', {}]]);
});

describe('climate', () => {
  const trv = (o: object = {}) => st('auto', undefined, 0, {
    temperature: 21, current_temperature: 20.4, target_temp_step: 0.5, min_temp: 5, max_temp: 22, hvac_modes: ['off', 'auto', 'heat', 'dry'], ...o,
  });

  it('sends one call after several quick presses', async () => {
    await control('hdc-climate', 'climate.a', trv());
    $(el, '.warmer').click(); await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('21.5');
    $(el, '.warmer').click(); await el.updateComplete;
    $(el, '.warmer').click(); await el.updateComplete; // already at the maximum
    expect(calls()).toEqual([]);
    vi.advanceTimersByTime(650);
    expect(calls()).toEqual([['climate.set_temperature', { temperature: 22 }]]);
  });

  it('sends the last value when the room is left at once', async () => {
    await control('hdc-climate', 'climate.a', trv());
    $(el, '.cooler').click();
    el.remove();
    expect(calls()).toEqual([['climate.set_temperature', { temperature: 20.5 }]]);
  });

  it('sends a change of mind before the first change is confirmed', async () => {
    await control('hdc-climate', 'climate.a', trv());
    $(el, '.warmer').click();
    vi.advanceTimersByTime(650);
    await el.updateComplete;
    $(el, '.cooler').click();
    vi.advanceTimersByTime(650);
    expect(calls().map(([, d]: any) => d.temperature)).toEqual([21.5, 21]);
  });

  it('offers only known modes', async () => {
    await control('hdc-climate', 'climate.a', trv());
    expect($$(el, '.mode').map((b) => b.dataset.mode)).toEqual(['off', 'auto', 'heat']);
    $(el, '.mode[data-mode=heat]').click();
    expect(calls()).toEqual([['climate.set_hvac_mode', { hvac_mode: 'heat' }]]);
  });

  it('has no target buttons without a target', async () => {
    await control('hdc-climate', 'climate.a', trv({ temperature: null }));
    expect($(el, '.warmer')).toBeNull();
    expect(el.shadowRoot.textContent).toContain('20.4');
  });
});

describe('media', () => {
  it('shows only what the player can do', async () => {
    await control('hdc-media', 'media_player.a', st('playing', undefined, 0, { supported_features: 1 | 4, volume_level: 0.3, media_title: 'Song' }));
    expect(el.shadowRoot.textContent).toContain('Song');
    expect($(el, '.play')).not.toBeNull();
    expect($(el, '.power')).toBeNull();
    $(el, '.play').click();
    $(el, 'hdc-slider').dispatchEvent(new CustomEvent('hdc-slide', { detail: 45 }));
    expect(calls()).toEqual([['media_player.media_pause', {}], ['media_player.volume_set', { volume_level: 0.45 }]]);
  });

  it('turns off, and shows no playback while off', async () => {
    await control('hdc-media', 'media_player.a', st('on', undefined, 0, { supported_features: 256 | 1024 | 16384 }));
    $(el, '.power').click();
    $(el, '.louder').click();
    expect(calls()).toEqual([['media_player.turn_off', {}], ['media_player.volume_up', {}]]);
    await update(st('off', undefined, 0, { supported_features: 256 | 1024 | 16384 }));
    expect($(el, '.power')).toBeNull(); // cannot turn on
    expect($(el, '.play')).toBeNull();
    expect($(el, '.louder')).toBeNull();
  });
});

it('cover offers its supported moves', async () => {
  await control('hdc-cover', 'cover.a', st('open', undefined, 0, { supported_features: 1 | 2, current_position: 60 }));
  expect(el.shadowRoot.textContent).toContain('60%');
  expect($(el, '.stop')).toBeNull();
  $(el, '.close').click();
  expect(calls()).toEqual([['cover.close_cover', {}]]);
});

describe('camera', () => {
  it('refreshes while shown and stops afterwards', async () => {
    await control('hdc-camera', 'camera.a', st('idle', undefined, 0, { entity_picture: '/p?token=1' }));
    const first = $(el, 'img').getAttribute('src');
    expect(first).toContain('/p?token=1');
    vi.advanceTimersByTime(10_000);
    await el.updateComplete;
    expect($(el, 'img').getAttribute('src')).not.toBe(first);
    el.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('opens the full view in Home Assistant', async () => {
    await control('hdc-camera', 'camera.a', st('idle', undefined, 0, { entity_picture: '/p?token=1' }));
    const info = vi.fn();
    el.addEventListener('hass-more-info', (e: CustomEvent) => info(e.detail));
    $(el, 'button').click();
    expect(info).toHaveBeenCalledWith({ entityId: 'camera.a' });
  });
});

it('other shows the state as Home Assistant words it', async () => {
  await control('hdc-other', 'sensor.w', st('power_off'));
  el.name = 'Washer';
  el.hass = { ...hass, formatEntityState: () => 'Off' };
  await el.updateComplete;
  expect(el.shadowRoot.textContent).toMatch(/Washer\s*Off/);
});

describe('slider', () => {
  const input = () => $<HTMLInputElement>(el, 'input');
  const type = (kind: string, value: string) => { input().value = value; input().dispatchEvent(new Event(kind, { bubbles: true })); };

  it('speaks only on release and does not jump while dragged', async () => {
    el = await mount<any>('hdc-slider', { value: 30, min: 0, max: 100, label: 'Brightness' });
    const slide = vi.fn();
    el.addEventListener('hdc-slide', (e: CustomEvent) => slide(e.detail));
    type('input', '50');
    el.value = 31; // Home Assistant reports something in the middle of the drag
    await el.updateComplete;
    expect(input().value).toBe('50');
    expect(slide).not.toHaveBeenCalled();
    type('change', '60');
    expect(slide).toHaveBeenCalledExactlyOnceWith(60);
    el.value = 60;
    await el.updateComplete;
    el.value = 20;
    await el.updateComplete;
    expect(input().value).toBe('20');
  });

  it('lets go when a drag ends where it began', async () => {
    el = await mount<any>('hdc-slider', { value: 30, min: 0, max: 100, label: 'x' });
    type('input', '30');
    input().dispatchEvent(new Event('pointerup', { bubbles: true }));
    vi.advanceTimersByTime(100);
    el.value = 80;
    await el.updateComplete;
    expect(input().value).toBe('80');
  });
});
