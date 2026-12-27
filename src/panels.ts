import type { Hass, PanelConfig } from './types';

export interface Tile { kind: 'camera' | 'entity'; entity: string; name?: string }

/** The visible cameras of a Home Assistant area, by their own area or their device's. */
export function areaCameras(hass: Hass, area: string): string[] {
  return Object.keys(hass.states)
    .filter((id) => {
      if (!id.startsWith('camera.')) return false;
      const entry = hass.entities[id];
      if (!entry || entry.hidden || entry.entity_category) return false;
      const device = entry.device_id ? hass.devices[entry.device_id] : undefined;
      return (entry.area_id ?? device?.area_id) === area;
    })
    .sort();
}

/** The tiles to draw, in the configured order. An entity appears once, where it is first named. */
export function panelTiles(hass: Hass, panels: PanelConfig[]): Tile[] {
  const seen = new Set<string>();
  const out: Tile[] = [];
  const add = (tile: Tile) => {
    if (seen.has(tile.entity)) return;
    seen.add(tile.entity);
    out.push(tile);
  };
  for (const p of panels) {
    if (p.type === 'area') {
      const found = areaCameras(hass, p.area);
      const deviceOf = (id: string) => hass.entities[id]?.device_id ?? undefined;
      for (const entity of found) {
        const id = deviceOf(entity);
        const device = id ? hass.devices[id] : undefined;
        // A device with one camera is known by its own name, not by the name of its video channel.
        const alone = id !== undefined && found.filter((other) => deviceOf(other) === id).length === 1;
        add({ kind: 'camera', entity, name: alone ? (device?.name_by_user ?? device?.name ?? undefined) : undefined });
      }
    }
    else add({ kind: p.type, entity: p.entity, name: p.name });
  }
  return out;
}
