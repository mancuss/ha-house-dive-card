import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/outside-view';
import type { OutsideView } from '../src/outside-view';
import { normalizeConfig } from '../src/config';
import { readEnergy } from '../src/readings';
import type { HassEntity } from '../src/types';
import { $, $$, energyStates, makeHass, mount, NOW, rawConfig } from './helpers';
import { media } from './setup';

async function view(opts: { over?: Record<string, HassEntity>; raw?: any; lang?: string; now?: number } = {}) {
  const config = normalizeConfig(opts.raw ?? rawConfig);
  const hass = makeHass(energyStates(opts.over), { language: opts.lang ?? 'en' });
  const energy = config.outside.energy ? readEnergy(hass, config.outside.energy, opts.now ?? NOW) : null;
  return mount<OutsideView>('hdc-outside', { config, hass, energy });
}
const heard = (_el: HTMLElement, type: string) => { const f = vi.fn(); document.body.addEventListener(type, (e) => f((e as CustomEvent).detail)); return f; };
const unavailable = { state: 'unavailable', attributes: {}, last_updated: new Date(NOW).toISOString() };
const withOutside = (o: object) => ({ ...rawConfig, outside: { ...rawConfig.outside, ...o } });

beforeEach(() => { document.body.replaceWith(document.createElement('body')); });

describe('markers', () => {
  it('shows live values', async () => {
    const el = await view();
    expect($(el, '.marker.solar').textContent).toContain('2.4 kW');
    expect($(el, '.marker.battery').textContent).toContain('77%');
    expect($(el, '.marker.battery').textContent).toContain('1.7 kW');
    expect($(el, '.marker.grid').textContent).toContain('0 W');
    expect($(el, '.marker.home').textContent).toContain('660 W');
  });

  it('draws only configured nodes', async () => {
    const { solar: _s, battery: _b, ...energy } = rawConfig.outside.energy;
    const el = await view({ raw: withOutside({ energy }) });
    expect($(el, '.marker.solar')).toBeNull();
    expect($(el, '.marker.battery')).toBeNull();
    expect($(el, '.marker.grid')).not.toBeNull();
  });

  it.each([['en', 'no data'], ['pl', 'brak danych']])('says so in %s when a value is missing', async (lang, text) => {
    const el = await view({ over: { 's.grid': unavailable }, lang });
    expect($(el, '.marker.grid').textContent).toContain(text);
    expect($(el, '.marker.grid').textContent).not.toContain('0 W');
  });

  it('marks old values and gives their time', async () => {
    const el = await view({ now: NOW + 16 * 60_000 });
    expect($(el, '.view').classList.contains('stale')).toBe(true);
    const time = new Date(NOW).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
    expect($(el, '.stale-note').textContent).toContain(time);
  });

  it('has no summary without daily sensors', async () => {
    const { today: _t, ...energy } = rawConfig.outside.energy;
    expect($(await view({ raw: withOutside({ energy }) }), '.summary')).toBeNull();
    expect($(await view(), '.summary').textContent).toContain('1.3 kWh');
  });

  it('shows the weather', async () => {
    expect($(await view(), '.weather').textContent).toContain('3°C');
  });
});

describe('interaction', () => {
  it('enters through the outline, by click and by keyboard, and through the home marker', async () => {
    const el = await view();
    const enter = heard(el, 'hdc-enter');
    const house = $<SVGElement>(el, '.house');
    house.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    house.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    house.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true }));
    $(el, '.marker.home').click();
    expect(enter).toHaveBeenCalledTimes(3);
  });

  it('is not enterable without an inside', async () => {
    const el = await view({ raw: { ...rawConfig, inside: undefined } });
    const enter = heard(el, 'hdc-enter');
    $<SVGElement>(el, '.house').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(enter).not.toHaveBeenCalled();
    expect($(el, '.house').getAttribute('role')).toBeNull();
    expect($(el, '.marker.home').tagName).not.toBe('BUTTON');
  });

  it.each(['solar', 'battery', 'grid'])('asks for %s details', async (kind) => {
    const el = await view();
    const details = heard(el, 'hdc-details');
    $(el, `.marker.${kind}`).click();
    expect(details).toHaveBeenCalledWith(kind);
  });

  it('opens the camera in Home Assistant', async () => {
    const el = await view();
    const info = heard(el, 'hass-more-info');
    $(el, '.marker.entity').click();
    expect(info).toHaveBeenCalledWith({ entityId: 'camera.parking' });
  });

  it('names every control with its value', async () => {
    const el = await view();
    const controls = $$(el, 'button, [role=button]');
    expect(controls.length).toBeGreaterThanOrEqual(6);
    for (const c of controls) expect(c.getAttribute('aria-label')).toBeTruthy();
    expect($(el, '.marker.solar').getAttribute('aria-label')).toContain('2.4 kW');
    expect($(el, '.house').getAttribute('tabindex')).toBe('0');
  });

  it('always shows the way in on touch screens', async () => {
    media.touch = true;
    expect($(await view(), '.view').classList.contains('touch')).toBe(true);
  });
});

describe('picture', () => {
  it('keeps working when the picture fails to load', async () => {
    const el = await view();
    $(el, 'img.picture').dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect($(el, '.picture-error')).not.toBeNull();
    const enter = heard(el, 'hdc-enter');
    $(el, '.marker.home').click();
    expect(enter).toHaveBeenCalled();
  });

  it('follows the sun with two pictures', async () => {
    const raw = withOutside({ image_day: '/day.jpg' });
    const up = { 'sun.sun': { ...unavailable, state: 'above_horizon' } };
    expect($(await view({ raw, over: up }), 'img.picture').getAttribute('src')).toBe('/day.jpg');
    expect($(await view({ raw }), 'img.picture').getAttribute('src')).toBe('/out.jpg');
  });

  it('brightens the only picture by day', async () => {
    const el = await view({ over: { 'sun.sun': { ...unavailable, state: 'above_horizon' } } });
    expect($(el, 'img.picture').style.filter).toBe('brightness(1.15)');
    expect($(await view(), 'img.picture').style.filter).toBe('');
  });

  it('lists cameras on a phone too, because their marker may be off screen', async () => {
    const el = await view();
    el.size = { width: 390, height: 800 };
    await el.updateComplete;
    const info = vi.fn();
    el.addEventListener('hass-more-info', (e: any) => info(e.detail));
    const item = $$(el, '.list .item').find((i) => i.textContent!.includes('Parking'))!;
    item.click();
    expect(info).toHaveBeenCalledWith({ entityId: 'camera.parking' });
  });

  it('lists the values below the picture on a phone', async () => {
    const el = await view();
    el.size = { width: 390, height: 800 };
    await el.updateComplete;
    expect($(el, '.list')).not.toBeNull();
    expect(el.pictureBox.width).toBeGreaterThan(390);
    el.size = { width: 1400, height: 800 };
    await el.updateComplete;
    expect($(el, '.list')).toBeNull();
  });
});
