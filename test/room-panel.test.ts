import { describe, expect, it, vi } from 'vitest';
import { Actions } from '../src/actions';
import '../src/room-panel';
import type { RoomPanel } from '../src/room-panel';
import { normalizeConfig } from '../src/config';
import { $, $$, makeHass, mount, rawConfig, st } from './helpers';

const actions = { toggleLights: vi.fn(), pending: () => undefined } as any;

async function panel(room: string, lights: [string, string][] = [['light.a', 'on'], ['light.b', 'off']]) {
  const entities: any = {};
  const states: any = {};
  const put = (id: string, s: any) => { entities[id] = { entity_id: id, area_id: 'living' }; states[id] = s; };
  put('sensor.t', st(22, '°C', 0, { device_class: 'temperature' }));
  put('media_player.tv', st('off'));
  put('climate.x', st('heat', undefined, 0, { hvac_modes: [] }));
  for (const [id, s] of lights) put(id, st(s));
  return mount<RoomPanel>('hdc-room', { config: normalizeConfig(rawConfig), hass: makeHass(states, { entities }), actions, room } as any);
}

describe('room panel', () => {
  it('sends a temperature to the room it was chosen in, even when another room is opened at once', async () => {
    const trv = () => st('heat', undefined, 0, { temperature: 21, min_temp: 5, max_temp: 30, target_temp_step: 0.5 });
    const hass = makeHass({ 'climate.a': trv(), 'climate.b': trv() }, { entities: {
      'climate.a': { entity_id: 'climate.a', area_id: 'living' }, 'climate.b': { entity_id: 'climate.b', area_id: 'master' },
    } });
    const real = new Actions(() => hass, () => undefined);
    const el = await mount<RoomPanel>('hdc-room', { config: normalizeConfig(rawConfig), hass, actions: real, room: 'living' } as any);
    $($(el, 'hdc-climate'), '.warmer').click();
    el.room = 'master';
    await el.updateComplete;
    await new Promise((done) => setTimeout(done, 700));
    expect((hass.callService as any).mock.calls).toEqual([['climate', 'set_temperature', { temperature: 21.5 }, { entity_id: 'climate.a' }]]);
    real.dispose();
  });

  it('shows sections in order and leaves out empty ones', async () => {
    const el = await panel('living');
    expect($$(el, 'section[data-kind]').map((s) => s.dataset.kind)).toEqual(['lights', 'climate', 'media', 'sensors']);
    expect($(el, 'h2').textContent).toBe('Living room');
    expect($$(el, 'hdc-light')).toHaveLength(2);
  });

  it('explains an empty room', async () => {
    const el = await panel('hall');
    expect($(el, '.empty').textContent).toContain('area');
  });

  it('turns all lights off, when there are several and one is on', async () => {
    const el = await panel('living');
    $(el, '.all-off').click();
    expect(actions.toggleLights).toHaveBeenCalledWith(['light.a', 'light.b']);
    expect($(await panel('living', [['light.a', 'on']]), '.all-off')).toBeNull();
    expect($(await panel('living', [['light.a', 'off'], ['light.b', 'off']]), '.all-off')).toBeNull();
  });

  it('moves between rooms with tabs and arrow keys', async () => {
    const el = await panel('living');
    const heard = vi.fn();
    el.addEventListener('hdc-room', (e) => heard((e as CustomEvent).detail));
    const tabs = $$(el, '[role=tab]');
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    tabs[1].click();
    const press = (key: string) => tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    press('ArrowLeft');
    press('ArrowRight');
    expect(heard.mock.calls.flat()).toEqual(['master', 'hall', 'master']);
  });

  it('keeps arrow keys in a control to itself', async () => {
    const el = await panel('living');
    const heard = vi.fn();
    el.addEventListener('hdc-room', heard);
    $(el, 'hdc-light').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    expect(heard).not.toHaveBeenCalled();
  });
});
