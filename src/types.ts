export type Point = [number, number]; // percent of the picture

export interface PowerNode { power: string; position: Point }

export interface EnergyConfig {
  solar?: PowerNode;
  home: PowerNode;
  grid?: PowerNode & { positive: 'import' | 'export' };
  battery?: PowerNode & { level?: string; positive: 'charge' | 'discharge' };
  today?: { production?: string; consumption?: string };
  stale_minutes: number;
  details_path?: string;
}

export interface MarkerConfig { entity: string; position: Point; name?: string }

/** A tile beside the outside picture: one camera, one entity, or every camera of an area. */
export type PanelConfig =
  | { type: 'camera' | 'entity'; entity: string; name?: string }
  | { type: 'area'; area: string };

export interface RoomConfig {
  id: string;
  name: string;
  area?: string;
  outline: Point[];
  label: Point;
  add: string[];
  hide: string[];
  icon?: string;
}

export interface Config {
  type: string;
  title: string;
  start: 'last' | 'outside';
  outside: {
    image: string;
    image_day: string | null;
    house: { outline: Point[] };
    weather?: string;
    energy?: EnergyConfig;
    markers: MarkerConfig[];
    panels: PanelConfig[];
    panels_side: 'left' | 'right';
  };
  inside?: { image: string; heat_range: [number, number]; rooms: RoomConfig[]; panels: PanelConfig[]; panels_side: 'left' | 'right' };
  transition: { type: 'zoom' | 'fade'; anchors?: { outside: [Point, Point]; inside: [Point, Point] } };
}

export interface HassEntity { state: string; attributes: Record<string, any>; last_updated: string }

export interface Hass {
  states: Record<string, HassEntity>;
  language: string;
  entities: Record<string, {
    entity_id: string; area_id?: string | null; device_id?: string | null;
    hidden?: boolean; entity_category?: string | null; name?: string | null;
  }>;
  devices: Record<string, { id: string; area_id?: string | null; name?: string | null; name_by_user?: string | null }>;
  callWS<T>(message: object): Promise<T>;
  callService(domain: string, service: string, data?: object, target?: { entity_id: string | string[] }): Promise<unknown>;
  formatEntityState?(entity: HassEntity): string;
}
