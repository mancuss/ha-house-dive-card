import { describe, expect, it } from 'vitest';
import { heatColor, roomDevices, roomSummary } from '../src/room-devices';
import type { Hass, RoomConfig } from '../src/types';
import { makeHass, st } from './helpers';

const room = (o: Partial<RoomConfig> = {}): RoomConfig => ({ id: 'r', name: 'R', area: 'a', outline: [], label: [0, 0], add: [], hide: [], ...o });

function house(): Hass {
  const ent = (entity_id: string, o: object = {}) => [entity_id, { entity_id, ...o }] as const;
  return makeHass({
    'light.one': st('on'), 'light.two': st('off'), 'light.gone': st('unavailable'), 'switch.fan': st('off'),
    'climate.trv': st('heat', undefined, 0, { hvac_action: 'heating', current_temperature: 20.5 }),
    'sensor.temp': st(22.5, '°C', 0, { device_class: 'temperature' }), 'sensor.hum': st(48, '%', 0, { device_class: 'humidity' }),
    'sensor.washer_status': st('running'), 'sensor.washer_left': st(12, 'min'), 'sensor.battery': st(80, '%'),
    'media_player.tv': st('off'), 'light.elsewhere': st('on'), 'light.hidden': st('on'), 'sensor.trv_temp': st(21, '°C', 0, { device_class: 'temperature' }),
  }, {
    entities: Object.fromEntries([
      ent('light.one', { area_id: 'a' }), ent('light.two', { device_id: 'relay' }), ent('light.gone', { area_id: 'a' }),
      ent('light.elsewhere', { area_id: 'b', device_id: 'relay' }), ent('light.hidden', { area_id: 'a', hidden: true }),
      ent('switch.fan', { area_id: 'a' }), ent('switch.child_lock', { area_id: 'a', entity_category: 'config' }),
      ent('climate.trv', { area_id: 'a' }), ent('sensor.temp', { area_id: 'a' }), ent('sensor.hum', { area_id: 'a' }),
      ent('sensor.battery', { area_id: 'a', entity_category: 'diagnostic' }),
      ent('sensor.washer_status', { device_id: 'washer' }), ent('sensor.washer_left', { device_id: 'washer' }),
      ent('media_player.tv', {}),
    ]),
    devices: {
      relay: { id: 'relay', area_id: 'a' },
      washer: { id: 'washer', area_id: 'a', name: 'LG washer', name_by_user: 'Washer' },
    },
  });
}

describe('roomDevices', () => {
  it('collects the area, with the entity area winning over the device area', () => {
    const d = roomDevices(house(), room());
    expect(d.lights).toEqual(['light.one', 'light.two', 'light.gone']);
    expect(d.switches).toEqual(['switch.fan']);
    expect(d.climate).toEqual(['climate.trv']);
    expect(d.temperature).toBe('sensor.temp');
    expect(d.humidity).toBe('sensor.hum');
  });

  it('shows one row per other device, under its own name', () => {
    expect(roomDevices(house(), room()).others).toEqual([{ name: 'Washer', entity: 'sensor.washer_status' }]);
  });

  it('adds first and in order, even hidden or unknown entities', () => {
    const d = roomDevices(house(), room({ add: ['light.nope', 'light.hidden', 'media_player.tv', 'light.two'] }));
    expect(d.lights).toEqual(['light.nope', 'light.hidden', 'light.two', 'light.one', 'light.gone']);
    expect(d.media).toEqual(['media_player.tv']);
  });

  it('hides', () => {
    const d = roomDevices(house(), room({ hide: ['light.one', 'sensor.temp'] }));
    expect(d.lights).not.toContain('light.one');
    expect(d.temperature).toBe('climate.trv');
  });

  it('is empty without area and additions', () => {
    const d = roomDevices(house(), room({ area: undefined }));
    expect(Object.values(d).flat().filter(Boolean)).toEqual([]);
  });
});

describe('roomSummary', () => {
  it('counts lights, reads sensors and sees heating', () => {
    const hass = house();
    expect(roomSummary(hass, roomDevices(hass, room()))).toEqual({
      lightsOn: 1, lightsTotal: 3, temperature: 22.5, humidity: 48, heating: true,
    });
  });

  it('gives null, not zero, for a sensor without a value', () => {
    const hass = house();
    hass.states['sensor.temp'] = st('unavailable', undefined, 0, { device_class: 'temperature' });
    expect(roomSummary(hass, roomDevices(hass, room())).temperature).toBeNull();
  });

  it('uses the thermostat when there is no thermometer', () => {
    const hass = house();
    expect(roomSummary(hass, roomDevices(hass, room({ hide: ['sensor.temp'] }))).temperature).toBe(20.5);
  });

  it('is not heating when the thermostat only waits', () => {
    const hass = house();
    hass.states['climate.trv'] = st('heat', undefined, 0, { hvac_action: 'idle' });
    expect(roomSummary(hass, roomDevices(hass, room())).heating).toBe(false);
  });
});

it('goes from cold to hot colours and stays in range', () => {
  expect(heatColor(16, [16, 26])).toContain('220');
  expect(heatColor(26, [16, 26])).toContain('10');
  expect(heatColor(-5, [16, 26])).toBe(heatColor(16, [16, 26]));
  expect(heatColor(40, [16, 26])).toBe(heatColor(26, [16, 26]));
});
