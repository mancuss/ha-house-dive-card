import { describe, expect, it } from 'vitest';
import { normalizeConfig } from '../src/config';

const room = { id: 'living', name: 'Living', outline: [[0, 0], [9, 0], [9, 9]] };
const min = {
  type: 'custom:house-dive-card',
  outside: { image: '/x.jpg', house: { outline: [[0, 0], [10, 0], [10, 10]] } },
  inside: { image: '/in.jpg', rooms: [room] },
};
const node = (power: string) => ({ power, position: [1, 2] });

describe('normalizeConfig', () => {
  it('fills defaults', () => {
    const c = normalizeConfig(min);
    expect(c.start).toBe('last');
    expect(c.outside.markers).toEqual([]);
    expect(c.outside.image_day).toBeNull();
    expect(c.transition.type).toBe('fade');
    expect(c.inside!.heat_range).toEqual([16, 26]);
    expect(c.inside!.rooms[0]).toMatchObject({ add: [], hide: [], label: [6, 3] });
  });

  it('defaults to zoom when anchors are given', () => {
    const anchors = { outside: [[0, 0], [1, 1]], inside: [[0, 0], [2, 2]] };
    expect(normalizeConfig({ ...min, transition: { anchors } }).transition.type).toBe('zoom');
    expect(normalizeConfig({ ...min, transition: { anchors, type: 'fade' } }).transition.type).toBe('fade');
  });

  it('defaults signs and staleness', () => {
    const energy = { home: node('sensor.h'), grid: node('sensor.g'), battery: node('sensor.b') };
    const c = normalizeConfig({ ...min, outside: { ...min.outside, energy } });
    expect(c.outside.energy).toMatchObject({
      stale_minutes: 15, grid: { positive: 'import' }, battery: { positive: 'charge' },
    });
  });

  it.each([
    [{ ...min, outside: { ...min.outside, image: undefined } }, 'outside.image'],
    [{ ...min, outside: { ...min.outside, house: { outline: [[0, 0], [1, 1]] } } }, 'outside.house.outline'],
    [{ ...min, outside: { ...min.outside, energy: { solar: node('sensor.s') } } }, 'outside.energy.home'],
    [{ ...min, outside: { ...min.outside, energy: { home: { power: 'sensor.h' } } } }, 'outside.energy.home.position'],
    [{ ...min, outside: { ...min.outside, markers: [{ position: [1, 1] }] } }, 'outside.markers[0].entity'],
    [{ ...min, inside: { ...min.inside, image: '' } }, 'inside.image'],
    [{ ...min, inside: { ...min.inside, rooms: [room, room] } }, 'inside.rooms[1].id'],
    [{ ...min, inside: { ...min.inside, rooms: [{ ...room, id: 'inside' }] } }, 'inside.rooms[0].id'],
    [{ ...min, transition: { type: 'zoom' } }, 'transition.anchors'],
    [{ ...min, start: 'first' }, 'start'],
    [null, 'config'],
  ])('names the bad field %#', (raw, path) => {
    expect(() => normalizeConfig(raw)).toThrow(path);
  });

  it('works without inside', () => {
    expect(normalizeConfig({ ...min, inside: undefined }).inside).toBeUndefined();
  });

  it('does not mutate its input', () => {
    const r = structuredClone(min);
    normalizeConfig(r);
    expect(r).toEqual(min);
  });

  it('accepts frozen input, as Home Assistant passes it', () => {
    const freeze = (o: any): any => { Object.values(o).forEach((v) => v && typeof v === 'object' && freeze(v)); return Object.freeze(o); };
    expect(() => normalizeConfig(freeze(structuredClone(min)))).not.toThrow();
  });
});
