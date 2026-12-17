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
