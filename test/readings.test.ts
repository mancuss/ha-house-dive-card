import { describe, expect, it } from 'vitest';
import { formatEnergy, formatPower, readEnergy } from '../src/readings';
import type { EnergyConfig, HassEntity } from '../src/types';
import { makeHass, NOW, st } from './helpers';

const p: [number, number] = [0, 0];
const full: EnergyConfig = {
  solar: { power: 's.solar', position: p },
  home: { power: 's.home', position: p },
  grid: { power: 's.grid', position: p, positive: 'import' },
  battery: { power: 's.batt', level: 's.level', position: p, positive: 'charge' },
  today: { production: 's.prod', consumption: 's.cons' },
  stale_minutes: 15,
};
const states = (over: Record<string, HassEntity> = {}) => ({
  's.solar': st(2400, 'W'), 's.home': st(660, 'W'), 's.grid': st(0, 'W'), 's.batt': st(1740, 'W'),
  's.level': st(77, '%'), 's.prod': st(1300, 'Wh'), 's.cons': st(5322, 'Wh'), ...over,
});
const read = (over: Record<string, HassEntity> = {}, cfg = full) => readEnergy(makeHass(states(over)), cfg, NOW);

describe('readEnergy', () => {
  it('converts units to W and Wh', () => {
    expect(read({ 's.solar': st(2.4, 'kW') }).solar).toBe(2400);
    expect(read({ 's.solar': st(0.0024, 'MW') }).solar).toBeCloseTo(2400);
    expect(read({ 's.prod': st(1.3, 'kWh') }).production).toBe(1300);
    expect(read({ 's.prod': st(0.0013, 'MWh') }).production).toBeCloseTo(1300);
    expect(read().solar).toBe(2400);
    expect(read().level).toBe(77);
  });

  it.each(['unavailable', 'unknown', ''])('treats %j as missing, not zero', (state) => {
    const r = read({ 's.grid': st(state, 'W') });
    expect(r.grid).toBe('missing');
    expect(r.flows).toBeNull();
    expect(r.solar).toBe(2400);
  });

  it('treats an absent entity as missing', () => {
    expect(read({}, { ...full, grid: { ...full.grid!, power: 's.nope' } }).grid).toBe('missing');
  });

  it('leaves out what is not configured', () => {
    const r = read({}, { home: full.home, solar: full.solar, stale_minutes: 15 });
    expect(r.battery).toBeNull();
    expect(r.production).toBeNull();
    expect(r.flows!.solarToHome).toBe(660);
    expect(r.flows!.solarToBattery).toBe(0);
  });

  it('normalises opposite signs', () => {
    const cfg: EnergyConfig = {
      ...full, grid: { ...full.grid!, positive: 'export' }, battery: { ...full.battery!, positive: 'discharge' },
    };
    const r = read({ 's.grid': st(500, 'W'), 's.batt': st(-300, 'W') }, cfg);
    expect(r.grid).toBe(-500);
    expect(r.battery).toBe(300);
  });

  it('is fresh when any power sensor updated recently', () => {
    expect(read({ 's.grid': st(0, 'W', 300), 's.home': st(660, 'W', 1) }).stale).toBe(false);
  });

  it('turns stale after the limit', () => {
    const aged = (m: number) => ({
      's.solar': st(1, 'W', m), 's.home': st(1, 'W', m), 's.grid': st(1, 'W', m), 's.batt': st(1, 'W', m),
    });
    expect(read(aged(16)).stale).toBe(true);
    expect(read(aged(14)).stale).toBe(false);
    expect(read(aged(16)).lastUpdate).toBe(NOW - 16 * 60_000);
  });

  it('ignores the time at which a sensor became unavailable', () => {
    const r = read({
      's.solar': st(1, 'W', 20), 's.home': st(1, 'W', 20), 's.grid': st('unavailable', 'W', 0), 's.batt': st(1, 'W', 20),
    });
    expect(r.lastUpdate).toBe(NOW - 20 * 60_000);
  });
});

it('formats power and energy', () => {
  expect(formatPower(2400, 'pl')).toBe('2,4 kW');
  expect(formatPower(660, 'en')).toBe('660 W');
  expect(formatPower(0.4, 'en')).toBe('0 W');
  expect(formatPower(999.6, 'en')).toBe('1 kW');
  expect(formatEnergy(5322, 'en')).toBe('5.3 kWh');
});
