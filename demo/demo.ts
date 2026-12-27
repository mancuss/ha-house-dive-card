import * as mdi from '@mdi/js';
import '../src/house-dive-card';
import type { HouseDiveCard } from '../src/house-dive-card';
import { FakeHass, type DemoSettings } from './fake-hass';
import geometry from './geometry.json';

// Home Assistant provides <ha-icon>; the demo draws the same icons itself.
customElements.define('ha-icon', class extends HTMLElement {
  static observedAttributes = ['icon'];
  attributeChangedCallback(_: string, __: string, icon: string) {
    const name = icon.replace(/(^|[:-])(\w)/g, (_m, _s, c: string) => c.toUpperCase()).replace('Mdi', 'mdi');
    const path = (mdi as Record<string, string>)[name];
    if (!path) console.error(`Unknown icon: ${icon}`);
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    root.innerHTML = `<svg viewBox="0 0 24 24" style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);fill:currentColor;display:block"><path d="${path}"/></svg>`;
  }
});

const form = document.querySelector('form')!;
const settings = (): DemoSettings => {
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  return {
    solar: field('solar').valueAsNumber, home: field('home').valueAsNumber, battery: field('battery').valueAsNumber, grid: field('grid').valueAsNumber,
    offline: field('offline').checked, fails: field('fails').checked, day: field('day').checked,
  };
};

const card = document.createElement('house-dive-card') as HouseDiveCard;
card.setConfig({
  type: 'custom:house-dive-card',
  title: 'My home',
  outside: {
    image: 'outside.svg',
    house: { outline: geometry.house },
    weather: 'weather.home',
    energy: {
      solar: { power: 'sensor.solar', position: geometry.solar },
      home: { power: 'sensor.home', position: geometry.home },
      battery: { power: 'sensor.battery', level: 'sensor.battery_level', position: geometry.battery },
      grid: { power: 'sensor.grid', position: geometry.grid },
      today: { production: 'sensor.produced', consumption: 'sensor.used' },
    },
    markers: [{ entity: 'camera.parking', position: geometry.parking, name: 'Parking' }],
    panels: [{ camera: 'camera.parking', name: 'Parking' }, { entity: 'sensor.dishwasher' }],
  },
  inside: { image: 'inside.svg', rooms: geometry.rooms.map((r) => ({ ...r, area: r.id })), panels: [{ camera: 'camera.parking', name: 'Parking' }] },
  transition: { type: 'zoom', anchors: geometry.anchors },
});
const fake = new FakeHass(settings(), (hass) => { card.hass = hass; });
form.addEventListener('input', () => fake.apply(settings()));
document.querySelector('main')!.append(card);
