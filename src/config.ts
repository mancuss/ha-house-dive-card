import type { Config, EnergyConfig, MarkerConfig, PanelConfig, Point, RoomConfig } from './types';

const RESERVED_IDS = ['outside', 'inside'];

function fail(path: string, expected: string): never {
  throw new Error(`house-dive-card: ${path}: ${expected}`);
}

function obj(v: unknown, path: string): Record<string, any> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : fail(path, 'a section is required');
}

function str(v: unknown, path: string): string {
  return typeof v === 'string' && v ? v : fail(path, 'text is required');
}

function optStr(v: unknown, path: string): string | undefined {
  return v === undefined || v === null ? undefined : str(v, path);
}

function list(v: unknown, path: string): any[] {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : fail(path, 'a list is required');
}

function oneOf<T extends string>(v: unknown, allowed: T[], fallback: T, path: string): T {
  if (v === undefined || v === null) return fallback;
  return allowed.includes(v as T) ? (v as T) : fail(path, `use one of ${allowed.join(', ')}`);
}

function num(v: unknown, path: string): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fail(path, 'a number is required');
}

function point(v: unknown, path: string): Point {
  if (!Array.isArray(v) || v.length !== 2) fail(path, 'two numbers [x, y] in percent are required');
  return [num(v[0], path), num(v[1], path)];
}

function outline(v: unknown, path: string): Point[] {
  if (!Array.isArray(v) || v.length < 3) fail(path, 'at least 3 points are required');
  return v.map((p, i) => point(p, `${path}[${i}]`));
}

function pair(v: unknown, path: string): [Point, Point] {
  if (!Array.isArray(v) || v.length !== 2) fail(path, 'exactly 2 points are required');
  return [point(v[0], `${path}[0]`), point(v[1], `${path}[1]`)];
}

function energy(v: unknown, path: string): EnergyConfig {
  const e = obj(v, path);
  const node = (key: string) => {
    const n = obj(e[key], `${path}.${key}`);
    return { power: str(n.power, `${path}.${key}.power`), position: point(n.position, `${path}.${key}.position`) };
  };
  const out: EnergyConfig = {
    home: node('home'),
    stale_minutes: e.stale_minutes === undefined ? 15 : num(e.stale_minutes, `${path}.stale_minutes`),
    details_path: optStr(e.details_path, `${path}.details_path`),
  };
  if (e.solar) out.solar = node('solar');
  if (e.grid) {
    out.grid = { ...node('grid'), positive: oneOf(e.grid.positive, ['import', 'export'], 'import', `${path}.grid.positive`) };
  }
  if (e.battery) {
    out.battery = {
      ...node('battery'),
      level: optStr(e.battery.level, `${path}.battery.level`),
      positive: oneOf(e.battery.positive, ['charge', 'discharge'], 'charge', `${path}.battery.positive`),
    };
  }
  if (e.today) {
    const t = obj(e.today, `${path}.today`);
    out.today = {
      production: optStr(t.production, `${path}.today.production`),
      consumption: optStr(t.consumption, `${path}.today.consumption`),
    };
  }
  return out;
}

function panels(v: unknown, path: string): PanelConfig[] {
  return list(v, path).map((raw, i): PanelConfig => {
    const p = `${path}[${i}]`;
    const item = obj(raw, p);
    const kinds = (['camera', 'entity', 'area'] as const).filter((k) => item[k] !== undefined && item[k] !== null);
    if (kinds.length !== 1) fail(p, 'give exactly one of camera, entity or area');
    const kind = kinds[0];
    const id = str(item[kind], `${p}.${kind}`);
    if (kind === 'area') return { type: 'area', area: id };
    if (kind === 'camera' && !id.startsWith('camera.')) fail(`${p}.camera`, 'a camera entity is required');
    return { type: kind, entity: id, name: optStr(item.name, `${p}.name`) };
  });
}

function rooms(v: unknown, path: string): RoomConfig[] {
  const seen = new Set<string>(RESERVED_IDS);
  return list(v, path).map((raw, i) => {
    const p = `${path}[${i}]`;
    const r = obj(raw, p);
    const id = str(r.id, `${p}.id`);
    if (seen.has(id)) fail(`${p}.id`, `"${id}" is already used or reserved`);
    seen.add(id);
    const points = outline(r.outline, `${p}.outline`);
    const mean = (axis: 0 | 1) => points.reduce((sum, q) => sum + q[axis], 0) / points.length;
    return {
      id,
      name: str(r.name, `${p}.name`),
      area: optStr(r.area, `${p}.area`),
      icon: optStr(r.icon, `${p}.icon`),
      outline: points,
      label: r.label ? point(r.label, `${p}.label`) : [mean(0), mean(1)],
      add: list(r.add, `${p}.add`).map((e, j) => str(e, `${p}.add[${j}]`)),
      hide: list(r.hide, `${p}.hide`).map((e, j) => str(e, `${p}.hide[${j}]`)),
    };
  });
}

/** Checks the YAML and fills in defaults. Throws an error that names the wrong field. */
export function normalizeConfig(raw: unknown): Config {
  const c = obj(raw, 'config');
  const out = obj(c.outside, 'outside');
  const tr = c.transition ? obj(c.transition, 'transition') : {};
  const anchors = tr.anchors
    ? {
        outside: pair(tr.anchors.outside, 'transition.anchors.outside'),
        inside: pair(tr.anchors.inside, 'transition.anchors.inside'),
      }
    : undefined;
  const type = oneOf(tr.type, ['zoom', 'fade'], anchors ? 'zoom' : 'fade', 'transition.type');
  if (type === 'zoom' && !anchors) fail('transition.anchors', 'zoom needs two matching points on each picture');

  const config: Config = {
    type: str(c.type, 'type'),
    title: optStr(c.title, 'title') ?? '',
    start: oneOf(c.start, ['last', 'outside'], 'last', 'start'),
    outside: {
      image: str(out.image, 'outside.image'),
      image_day: optStr(out.image_day, 'outside.image_day') ?? null,
      house: { outline: outline(obj(out.house, 'outside.house').outline, 'outside.house.outline') },
      weather: optStr(out.weather, 'outside.weather'),
      energy: out.energy ? energy(out.energy, 'outside.energy') : undefined,
      markers: list(out.markers, 'outside.markers').map((m, i): MarkerConfig => {
        const p = `outside.markers[${i}]`;
        return {
          entity: str(obj(m, p).entity, `${p}.entity`),
          position: point(m.position, `${p}.position`),
          name: optStr(m.name, `${p}.name`),
        };
      }),
      panels: panels(out.panels, 'outside.panels'),
      panels_side: oneOf(out.panels_side, ['left', 'right'], 'right', 'outside.panels_side'),
    },
    transition: { type, anchors },
  };
  if (c.inside) {
    const inside = obj(c.inside, 'inside');
    config.inside = {
      image: str(inside.image, 'inside.image'),
      heat_range: inside.heat_range ? point(inside.heat_range, 'inside.heat_range') : [16, 26],
      rooms: rooms(inside.rooms, 'inside.rooms'),
      panels: panels(inside.panels, 'inside.panels'),
      panels_side: oneOf(inside.panels_side, ['left', 'right'], 'right', 'inside.panels_side'),
    };
  }
  return config;
}
