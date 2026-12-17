import { computeFlows, type Flows } from './energy-flow';
import type { EnergyConfig, Hass } from './types';

/** A number, 'missing' when configured but without a value, null when not configured. */
export type Reading = number | 'missing' | null;

export interface EnergyState {
  solar: Reading; home: Reading; grid: Reading; battery: Reading; level: Reading;
  production: Reading; consumption: Reading;
  flows: Flows | null;
  lastUpdate: number | null;
  stale: boolean;
}

const UNIT_FACTOR: Record<string, number> = { kW: 1e3, MW: 1e6, GW: 1e9, kWh: 1e3, MWh: 1e6, GWh: 1e9, mW: 1e-3 };

export function readNumber(hass: Hass, entityId: string | undefined): Reading {
  if (!entityId) return null;
  const entity = hass.states[entityId];
  if (!entity || entity.state.trim() === '') return 'missing';
  const value = Number(entity.state);
  if (!Number.isFinite(value)) return 'missing';
  return value * (UNIT_FACTOR[entity.attributes.unit_of_measurement] ?? 1);
}

const flip = (r: Reading, yes: boolean): Reading => (yes && typeof r === 'number' && r !== 0 ? -r : r);

export function readEnergy(hass: Hass, cfg: EnergyConfig, now: number): EnergyState {
  const solar = readNumber(hass, cfg.solar?.power);
  const home = readNumber(hass, cfg.home.power);
  const grid = flip(readNumber(hass, cfg.grid?.power), cfg.grid?.positive === 'export');
  const battery = flip(readNumber(hass, cfg.battery?.power), cfg.battery?.positive === 'discharge');

  const powers = [solar, home, grid, battery];
  const flows = powers.includes('missing')
    ? null
    : computeFlows({
        solar: (solar as number) ?? 0, home: (home as number) ?? 0,
        grid: (grid as number) ?? 0, battery: (battery as number) ?? 0,
      });

  const ids = [cfg.solar?.power, cfg.home.power, cfg.grid?.power, cfg.battery?.power];
  const times = ids
    .filter((id): id is string => typeof readNumber(hass, id) === 'number')
    .map((id) => Date.parse(hass.states[id].last_updated));
  const lastUpdate = times.length ? Math.max(...times) : null;

  return {
    solar, home, grid, battery, flows, lastUpdate,
    level: readNumber(hass, cfg.battery?.level),
    production: readNumber(hass, cfg.today?.production),
    consumption: readNumber(hass, cfg.today?.consumption),
    stale: lastUpdate !== null && now - lastUpdate > cfg.stale_minutes * 60_000,
  };
}

const format = (n: number, digits: number, lang: string) =>
  new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(n);

export function formatPower(watts: number, lang: string): string {
  const w = Math.round(watts);
  return Math.abs(w) < 1000 ? `${format(w, 0, lang)} W` : `${format(watts / 1000, 1, lang)} kW`;
}

export function formatEnergy(wattHours: number, lang: string): string {
  return `${format(wattHours / 1000, 1, lang)} kWh`;
}
