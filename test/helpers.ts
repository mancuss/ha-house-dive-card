import { vi } from 'vitest';
import type { Hass, HassEntity } from '../src/types';

export const NOW = Date.parse('2026-06-01T12:00:00Z');

export function st(state: string | number, unit?: string, ageMin = 0, attributes: Record<string, any> = {}): HassEntity {
  return {
    state: String(state),
    attributes: { ...(unit ? { unit_of_measurement: unit } : {}), ...attributes },
    last_updated: new Date(NOW - ageMin * 60_000).toISOString(),
  };
}

export function makeHass(states: Record<string, HassEntity> = {}, extra: Partial<Hass> = {}): Hass {
  return {
    states, language: 'en', entities: {}, devices: {},
    callWS: vi.fn(async () => ({})) as any,
    callService: vi.fn(async () => undefined),
    ...extra,
  };
}

export async function mount<T extends HTMLElement>(tag: string, props: Partial<T>): Promise<T> {
  const el = document.createElement(tag) as T;
  Object.assign(el, props);
  document.body.append(el);
  await (el as any).updateComplete;
  return el;
}

export const $ = <T extends Element = HTMLElement>(el: Element, selector: string) => el.shadowRoot!.querySelector<T & HTMLElement>(selector)!;
export const $$ = (el: Element, selector: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
export const settle = () => new Promise((done) => setTimeout(done));

export const rawConfig = {
  type: 'custom:house-dive-card',
  title: 'My home',
  outside: {
    image: '/out.jpg',
    house: { outline: [[20, 30], [70, 30], [70, 80], [20, 80]] },
    weather: 'weather.home',
    energy: {
      solar: { power: 's.solar', position: [45, 30] },
      home: { power: 's.home', position: [45, 55] },
      grid: { power: 's.grid', position: [10, 70] },
      battery: { power: 's.batt', level: 's.level', position: [85, 45] },
      today: { production: 's.prod', consumption: 's.cons' },
      details_path: '/solar/home',
    },
    markers: [{ entity: 'camera.parking', position: [75, 85], name: 'Parking' }],
  },
  inside: {
    image: '/in.jpg',
    rooms: [
      { id: 'living', name: 'Living room', area: 'living', outline: [[0, 50], [40, 50], [40, 100], [0, 100]] },
      { id: 'master', name: 'Master bedroom', area: 'master', outline: [[0, 0], [40, 0], [40, 40], [0, 40]] },
      { id: 'hall', name: 'Hall', outline: [[50, 0], [60, 0], [60, 40], [50, 40]] },
    ],
  },
};

export const energyStates = (over: Record<string, HassEntity> = {}) => ({
  's.solar': st(2400, 'W'), 's.home': st(660, 'W'), 's.grid': st(0, 'W'), 's.batt': st(1740, 'W'),
  's.level': st(77, '%'), 's.prod': st(1300, 'Wh'), 's.cons': st(5322, 'Wh'),
  'sun.sun': st('below_horizon'),
  'weather.home': st('partlycloudy', undefined, 0, { temperature: 3, temperature_unit: '°C' }),
  'camera.parking': st('idle', undefined, 0, { entity_picture: '/pic?token=1' }),
  ...over,
});
