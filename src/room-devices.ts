import type { Config, Hass, RoomConfig } from './types';
import { panelTiles } from './panels';

export interface RoomDevices {
  lights: string[];
  switches: string[];
  climate: string[];
  media: string[];
  covers: string[];
  cameras: string[];
  temperature: string | null;
  humidity: string | null;
  others: { name: string; entity: string }[];
}

export interface RoomSummary {
  lightsOn: number;
  lightsTotal: number;
  temperature: number | null;
  humidity: number | null;
  heating: boolean;
}

const LISTS: Record<string, 'lights' | 'switches' | 'climate' | 'media' | 'covers' | 'cameras'> = {
  light: 'lights', switch: 'switches', climate: 'climate', media_player: 'media', cover: 'covers', camera: 'cameras',
};
/** Kinds of entities that say something about a device on their own. */
const OTHER_DOMAINS = ['sensor', 'binary_sensor', 'vacuum', 'fan', 'lock', 'humidifier', 'valve', 'lawn_mower', 'water_heater', 'siren'];

function areaEntities(hass: Hass, area: string | undefined): string[] {
  if (!area) return [];
  return Object.values(hass.entities).filter((e) => {
    const own = e.area_id ?? (e.device_id ? hass.devices[e.device_id]?.area_id : null);
    return own === area && !e.hidden && !e.entity_category;
  }).map((e) => e.entity_id);
}

const ROOM_ICONS: [RegExp, string][] = [
  [/bed|sypial/i, 'mdi:bed'], [/office|study|biur|gabinet/i, 'mdi:desk'], [/bath|shower|toilet|wc|łazien|lazien/i, 'mdi:shower'],
  [/kitchen|dining|kuchni|jadal/i, 'mdi:silverware-fork-knife'], [/living|lounge|salon/i, 'mdi:sofa'], [/garage|garaż|garaz/i, 'mdi:garage'],
  [/hall|corridor|foyer|entr|korytarz|hol|wiatro/i, 'mdi:walk'],
];

/** The room's own icon, or one guessed from its name. */
export function roomIcon(room: RoomConfig): string {
  return room.icon ?? ROOM_ICONS.find(([words]) => words.test(`${room.id} ${room.name}`))?.[1] ?? 'mdi:door';
}

/** Every entity whose changes can alter what the card shows. */
export function trackedEntities(hass: Hass, config: Config): Set<string> {
  const { weather, energy, markers, panels } = config.outside;
  const ids = [
    'sun.sun', weather, energy?.solar?.power, energy?.home.power, energy?.grid?.power, energy?.battery?.power, energy?.battery?.level,
    energy?.today?.production, energy?.today?.consumption, ...markers.map((m) => m.entity), ...panelTiles(hass, [...panels, ...(config.inside?.panels ?? [])]).map((p) => p.entity),
    ...(config.inside?.rooms ?? []).flatMap((r) => [...r.add, ...areaEntities(hass, r.area)]),
  ];
  return new Set(ids.filter((id): id is string => Boolean(id)));
}

/** Everything shown in a room: what was added by hand first, then its Home Assistant area. */
export function roomDevices(hass: Hass, room: RoomConfig): RoomDevices {
  const out: RoomDevices = {
    lights: [], switches: [], climate: [], media: [], covers: [], cameras: [], temperature: null, humidity: null, others: [],
  };
  const ids = [...new Set([...room.add, ...areaEntities(hass, room.area)])].filter((id) => !room.hide.includes(id));

  const shownDevices = new Set<string>();
  const deviceOf = (id: string) => hass.entities[id]?.device_id ?? null;
  const rest: string[] = [];
  for (const id of ids) {
    const domain = id.split('.')[0];
    const deviceClass = hass.states[id]?.attributes.device_class;
    if (LISTS[domain]) out[LISTS[domain]].push(id);
    else if (domain === 'sensor' && deviceClass === 'temperature') out.temperature ??= id;
    else if (domain === 'sensor' && deviceClass === 'humidity') out.humidity ??= id;
    else {
      rest.push(id);
      continue;
    }
    const device = deviceOf(id);
    if (device) shownDevices.add(device);
  }
  for (const id of rest) {
    const added = room.add.includes(id);
    const deviceId = deviceOf(id);
    if (!added && (!OTHER_DOMAINS.includes(id.split('.')[0]) || !deviceId || shownDevices.has(deviceId))) continue;
    const device = deviceId ? hass.devices[deviceId] : undefined;
    const ownName = hass.states[id]?.attributes.friendly_name;
    out.others.push({ name: (added ? ownName : undefined) ?? device?.name_by_user ?? device?.name ?? ownName ?? id, entity: id });
    if (deviceId) shownDevices.add(deviceId);
  }
  out.temperature ??= out.climate[0] ?? null;
  return out;
}

export function roomSummary(hass: Hass, d: RoomDevices): RoomSummary {
  const value = (id: string | null): number | null => {
    const e = id ? hass.states[id] : undefined;
    if (!e) return null;
    const raw = id!.startsWith('climate.') ? e.attributes.current_temperature : e.state;
    const n = raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  return {
    lightsOn: d.lights.filter((id) => hass.states[id]?.state === 'on').length,
    lightsTotal: d.lights.length,
    temperature: value(d.temperature),
    humidity: value(d.humidity),
    heating: d.climate.some((id) => hass.states[id]?.attributes.hvac_action === 'heating'),
  };
}

export function heatColor(temperature: number, [cold, hot]: [number, number]): string {
  const k = Math.min(1, Math.max(0, (temperature - cold) / (hot - cold || 1)));
  return `hsl(${Math.round(220 - 210 * k)} 85% 52%)`;
}
