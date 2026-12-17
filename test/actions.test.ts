import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Actions } from '../src/actions';
import type { Hass } from '../src/types';
import { makeHass, st } from './helpers';

let hass: Hass;
let actions: Actions;
const onChange = vi.fn();
const on = (e: { state: string }) => e.state === 'on';
const turnOn = () => actions.run('light.a', 'state', 'on', { domain: 'light', service: 'turn_on' }, on);

beforeEach(() => {
  vi.useFakeTimers();
  onChange.mockClear();
  hass = makeHass({ 'light.a': st('off'), 'light.b': st('off'), 'light.gone': st('unavailable') });
  actions = new Actions(() => hass, onChange);
});
afterEach(() => { actions.dispose(); vi.useRealTimers(); });

describe('run', () => {
  it('shows the new state at once and calls the service', () => {
    void turnOn();
    expect(actions.pending('light.a', 'state')).toEqual({ value: 'on', error: false });
    expect(hass.callService).toHaveBeenCalledWith('light', 'turn_on', {}, { entity_id: 'light.a' });
    expect(onChange).toHaveBeenCalled();
  });

  it('forgets it once confirmed', () => {
    void turnOn();
    hass.states['light.a'] = st('on');
    actions.hassChanged();
    expect(actions.pending('light.a', 'state')).toBeUndefined();
    vi.advanceTimersByTime(10_000);
    expect(actions.pending('light.a', 'state')).toBeUndefined();
  });

  it('reverts with an error after 5 seconds, and the error goes away', () => {
    void turnOn();
    vi.advanceTimersByTime(4_900);
    expect(actions.pending('light.a', 'state')!.value).toBe('on');
    vi.advanceTimersByTime(200);
    expect(actions.pending('light.a', 'state')).toEqual({ value: undefined, error: true });
    vi.advanceTimersByTime(4_100);
    expect(actions.pending('light.a', 'state')).toBeUndefined();
  });

  it('reverts at once when Home Assistant refuses', async () => {
    hass.callService = vi.fn(async () => { throw new Error('no'); });
    await turnOn();
    expect(actions.pending('light.a', 'state')).toEqual({ value: undefined, error: true });
  });

  it('lets a newer request replace an older one', () => {
    void turnOn();
    vi.advanceTimersByTime(3_000);
    void actions.run('light.a', 'state', 'off', { domain: 'light', service: 'turn_off' }, (e) => e.state === 'blue');
    vi.advanceTimersByTime(3_000); // the first request would have timed out by now
    expect(actions.pending('light.a', 'state')).toEqual({ value: 'off', error: false });
  });

  it('does not call for an unavailable entity', async () => {
    await actions.run('light.gone', 'state', 'on', { domain: 'light', service: 'turn_on' }, on);
    expect(hass.callService).not.toHaveBeenCalled();
  });

  it('expects no confirmation when there is nothing to confirm', async () => {
    await actions.run('light.a', 'step', true, { domain: 'light', service: 'x' }, null);
    expect(actions.pending('light.a', 'step')).toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('is satisfied at once when the device already was in the requested state', async () => {
    const now = hass.states['light.a'].state;
    await actions.run('light.a', 'state', now, { domain: 'light', service: 'x' }, (e) => e.state === now);
    expect(actions.pending('light.a', 'state')).toBeUndefined();
  });

  it('leaves no timers after dispose', () => {
    void turnOn();
    actions.dispose();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('toggleLights', () => {
  it('turns all on when none is on, in one call', () => {
    void actions.toggleLights(['light.a', 'light.b', 'light.gone']);
    expect(hass.callService).toHaveBeenCalledTimes(1);
    expect(hass.callService).toHaveBeenCalledWith('light', 'turn_on', {}, { entity_id: ['light.a', 'light.b'] });
    expect(actions.pending('light.b', 'state')!.value).toBe('on');
  });

  it('turns all off when any is on', () => {
    hass.states['light.b'] = st('on');
    void actions.toggleLights(['light.a', 'light.b']);
    expect(hass.callService).toHaveBeenCalledWith('light', 'turn_off', {}, { entity_id: ['light.a', 'light.b'] });
  });

  it('does nothing when every light is unavailable', () => {
    void actions.toggleLights(['light.gone']);
    expect(hass.callService).not.toHaveBeenCalled();
  });
});
