import type { Hass, HassEntity } from '../src/types';

export interface DemoSettings { solar: number; home: number; battery: number; grid: number; offline: boolean; fails: boolean; day: boolean }

const CAMERA = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#26344f"/><path d="M0 120L320 95V180H0z" fill="#3b4761"/><rect x="120" y="85" width="90" height="42" rx="8" fill="#9db0d0"/></svg>#')}`;

const entity = (state: string | number, attributes: Record<string, any> = {}): HassEntity =>
  ({ state: String(state), attributes, last_updated: new Date().toISOString() });
const temperature = (v: number) => entity(v, { device_class: 'temperature', unit_of_measurement: '°C' });
const humidity = (v: number) => entity(v, { device_class: 'humidity', unit_of_measurement: '%' });
const light = (name: string, on: boolean, brightness?: number) => entity(on ? 'on' : 'off', {
  friendly_name: name, supported_color_modes: [brightness ? 'brightness' : 'onoff'], ...(brightness ? { brightness } : {}),
});
const radiator = (name: string, now: number, target: number) => entity('heat', {
  friendly_name: name, temperature: target, current_temperature: now, hvac_action: target > now ? 'heating' : 'idle',
  hvac_modes: ['off', 'auto', 'heat'], min_temp: 5, max_temp: 30, target_temp_step: 0.5,
});

/** area → its entities. Everything here is invented. */
const HOUSE: Record<string, Record<string, HassEntity>> = {
  living: {
    'light.sofa': light('Sofa lamp', true, 180), 'light.ceiling': light('Ceiling', false, 120), 'switch.fireplace': entity('off', { friendly_name: 'Fireplace' }),
    'climate.living': radiator('Radiator', 21.4, 22),
    'media_player.tv': entity('playing', { friendly_name: 'Television', media_title: 'Evening film', volume_level: 0.3, supported_features: 1 | 4 | 128 | 256 | 16384 }),
    'cover.blind': entity('open', { friendly_name: 'Blind', current_position: 70, supported_features: 1 | 2 | 8 }),
    'sensor.living_temperature': temperature(21.4), 'sensor.living_humidity': humidity(46),
  },
  hall: { 'light.hall': light('Hall', false), 'sensor.hall_temperature': temperature(19.2) },
  bedroom: { 'light.bedside': light('Bedside lamp', false, 60), 'climate.bedroom': radiator('Radiator', 18.6, 18), 'sensor.bedroom_temperature': temperature(18.6), 'sensor.bedroom_humidity': humidity(52) },
  kitchen: { 'light.kitchen': light('Worktop', true), 'light.table': light('Table', false, 90), 'sensor.kitchen_temperature': temperature(22.8), 'sensor.kitchen_humidity': humidity(55), 'sensor.dishwasher': entity('Running', { friendly_name: 'Dishwasher' }) },
  bathroom: { 'light.bathroom': light('Mirror', false), 'climate.bathroom': radiator('Towel rail', 23.1, 24), 'sensor.bathroom_temperature': temperature(23.1), 'sensor.bathroom_humidity': humidity(67) },
  office: {},
};

export class FakeHass {
  hass: Hass;
  private latest!: DemoSettings;

  constructor(settings: DemoSettings, private readonly publish: (hass: Hass) => void) {
    const entities: Hass['entities'] = {};
    const devices: Hass['devices'] = {};
    const states: Hass['states'] = {
      'camera.parking': entity('idle', { friendly_name: 'Parking', entity_picture: CAMERA }),
    };
    for (const [area, list] of Object.entries(HOUSE)) {
      for (const [id, state] of Object.entries(list)) {
        states[id] = state;
        entities[id] = { entity_id: id, area_id: area, device_id: id };
        devices[id] = { id, name: state.attributes.friendly_name ?? id };
      }
    }
    this.hass = {
      states, entities, devices, language: new URLSearchParams(location.search).get('lang') ?? 'en',
      callWS: async (message) => this.history((message as { entity_ids: string[] }).entity_ids[0]) as any,
      callService: (domain, service, data, target) => this.service(domain, service, data ?? {}, target),
      formatEntityState: (e) => e.state.replaceAll('_', ' ').replace('partlycloudy', 'partly cloudy').replace(/^./, (c) => c.toUpperCase()),
    };
    this.apply(settings);
  }

  apply(s: DemoSettings): void {
    this.latest = s;
    const value = (v: number, unit: string) => entity(s.offline ? 'unavailable' : v, { unit_of_measurement: unit });
    this.set({
      'sensor.solar': value(s.solar, 'W'), 'sensor.home': value(s.home, 'W'), 'sensor.battery': value(s.battery, 'W'), 'sensor.grid': value(s.grid, 'W'),
      'sensor.battery_level': value(77, '%'), 'sensor.produced': value(14.2, 'kWh'), 'sensor.used': value(9.6, 'kWh'),
      'sun.sun': entity(s.day ? 'above_horizon' : 'below_horizon'),
      'weather.home': entity('partlycloudy', { temperature: 7, temperature_unit: '°C' }),
    });
  }

  private set(states: Hass['states']): void {
    this.hass = { ...this.hass, states: { ...this.hass.states, ...states } };
    this.publish(this.hass);
  }

  private async service(domain: string, service: string, data: Record<string, any>, target?: { entity_id: string | string[] }): Promise<void> {
    await new Promise((done) => setTimeout(done, 150));
    if (this.latest.fails) throw new Error('The demo was told to fail');
    const changed: Hass['states'] = {};
    for (const id of [target?.entity_id ?? []].flat()) {
      const old = this.hass.states[id];
      const a = { ...old.attributes };
      let state = old.state;
      if (service === 'turn_on') state = 'on';
      if (service === 'turn_off') state = 'off';
      if (data.brightness_pct) a.brightness = Math.round(data.brightness_pct * 2.55);
      if (service === 'set_temperature') a.temperature = data.temperature;
      if (service === 'set_hvac_mode') state = data.hvac_mode;
      if (domain === 'climate') a.hvac_action = state !== 'off' && a.temperature > a.current_temperature ? 'heating' : 'idle';
      if (service === 'media_play') state = 'playing';
      if (service === 'media_pause') state = 'paused';
      if (service === 'volume_set') a.volume_level = data.volume_level;
      if (service === 'open_cover') { state = 'open'; a.current_position = 100; }
      if (service === 'close_cover') { state = 'closed'; a.current_position = 0; }
      changed[id] = entity(state, a);
    }
    this.set(changed);
  }

  /** A smooth invented day around the current value. */
  private history(id: string) {
    const now = Date.now() / 1000;
    const current = Number(this.hass.states[id]?.state) || 0;
    const solar = id === 'sensor.solar';
    return { [id]: Array.from({ length: 97 }, (_, i) => {
      const day = Math.sin((i / 96) * Math.PI * 2 - Math.PI / 2);
      const v = solar ? Math.max(0, day) * 4200 : current * (1 + 0.06 * day + 0.015 * Math.sin(i * 1.7));
      return { s: String(v), lu: now - (96 - i) * 900 };
    }) };
  }
}
