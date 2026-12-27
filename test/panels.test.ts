import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/camera-tile';
import '../src/inside-view';
import '../src/outside-view';
import type { CameraTile } from '../src/camera-tile';
import type { OutsideView } from '../src/outside-view';
import { normalizeConfig } from '../src/config';
import { areaCameras, panelTiles } from '../src/panels';
import { trackedEntities } from '../src/room-devices';
import { $, $$, energyStates, makeHass, mount, rawConfig, st } from './helpers';

const cameras = {
  'camera.gate': st('idle', undefined, 0, { friendly_name: 'Gate', entity_picture: '/gate?token=1' }),
  'camera.yard': st('idle', undefined, 0, { friendly_name: 'Yard', entity_picture: '/yard?token=1' }),
  'camera.hall': st('idle', undefined, 0, { friendly_name: 'Hall', entity_picture: '/hall?token=1' }),
  'camera.yard_low': st('idle'),
  'sensor.gate': st('closed', undefined, 0, { friendly_name: 'Gate sensor' }),
};
const registry = {
  entities: {
    'camera.gate': { entity_id: 'camera.gate', device_id: 'd1' },
    'camera.yard': { entity_id: 'camera.yard', area_id: 'outside' },
    'camera.hall': { entity_id: 'camera.hall', area_id: 'hall' },
    'camera.yard_low': { entity_id: 'camera.yard_low', area_id: 'outside', hidden: true },
  },
  devices: { d1: { id: 'd1', area_id: 'outside', name: 'G5 Turret', name_by_user: 'Front gate' } },
};
const hass = (over = {}) => makeHass({ ...energyStates(), ...cameras, ...over }, registry);
const withPanels = (panels: unknown[], more: object = {}) => normalizeConfig({ ...rawConfig, outside: { ...rawConfig.outside, panels, ...more } });
const outside = (panels: unknown[], props: Partial<OutsideView> = {}, more: object = {}) =>
  mount<OutsideView>('hdc-outside', { config: withPanels(panels, more), hass: hass(), energy: null, ...props });

beforeEach(() => { document.body.replaceWith(document.createElement('body')); });

describe('panelTiles', () => {
  it('finds the visible cameras of an area, through the entity or its device', () => {
    expect(areaCameras(hass(), 'outside')).toEqual(['camera.gate', 'camera.yard']);
  });

  it('keeps the configured order and shows each entity once', () => {
    const { panels } = withPanels([{ camera: 'camera.yard', name: 'Back yard' }, { area: 'outside' }, { entity: 'sensor.gate' }]).outside;
    expect(panelTiles(hass(), panels)).toEqual([
      { kind: 'camera', entity: 'camera.yard', name: 'Back yard' },
      { kind: 'camera', entity: 'camera.gate', name: 'Front gate' },
      { kind: 'entity', entity: 'sensor.gate', name: undefined },
    ]);
  });

  it('names a camera after its device, unless the device has several', () => {
    const two = makeHass({ ...cameras, 'camera.gate_wide': st('idle') }, {
      ...registry, entities: { ...registry.entities, 'camera.gate_wide': { entity_id: 'camera.gate_wide', device_id: 'd1' } },
    });
    const names = panelTiles(two, [{ type: 'area', area: 'outside' }]).map((x) => [x.entity, x.name]);
    expect(names).toEqual([['camera.gate', undefined], ['camera.gate_wide', undefined], ['camera.yard', undefined]]);
  });

  it('is watched for changes', () => {
    const tracked = trackedEntities(hass(), withPanels([{ area: 'outside' }, { entity: 'sensor.gate' }]));
    expect([...tracked]).toEqual(expect.arrayContaining(['camera.gate', 'camera.yard', 'sensor.gate']));
  });
});

describe('outside view with panels', () => {
  it('shows every camera of the area as a picture, and other entities as tiles', async () => {
    const el = await outside([{ area: 'outside' }, { entity: 'sensor.gate' }]);
    expect($$(el, '.panels.right hdc-camera-tile').map((c) => (c as CameraTile).entity)).toEqual(['camera.gate', 'camera.yard']);
    expect($(el, '.panels .tile').textContent).toContain('Gate sensor');
    expect($(el, '.panels .tile').textContent).toContain('closed');
  });

  it('has no panel column without panels', async () => {
    expect($(await outside([]), '.panels')).toBeNull();
  });

  it('keeps the picture clear of the tiles', async () => {
    const size = { width: 1600, height: 800 };
    const plain = (await outside([], { size })).pictureBox;
    const right = (await outside([{ area: 'outside' }], { size })).pictureBox;
    const left = (await outside([{ area: 'outside' }], { size }, { panels_side: 'left' })).pictureBox;
    expect(plain.left + plain.width).toBeGreaterThan(1600 - 380);
    expect(right.left + right.width).toBeLessThanOrEqual(1600 - 380 - 32);
    expect(left.left).toBeGreaterThanOrEqual(380 + 32);
  });

  it('puts the tiles under the picture on a phone', async () => {
    const el = await outside([{ area: 'outside' }], { size: { width: 390, height: 800 } });
    expect($(el, '.panels')).toBeNull();
    expect($$(el, '.list hdc-camera-tile')).toHaveLength(2);
  });

  it('stops the cameras while another level is shown', async () => {
    const el = await outside([{ camera: 'camera.gate' }], { active: false });
    const tile = $<CameraTile>(el, 'hdc-camera-tile');
    await tile.updateComplete;
    expect($(tile, 'img')).toBeNull();
  });
});

describe('camera tile', () => {
  const tile = (attributes: object, props: Partial<CameraTile> = {}) =>
    mount<CameraTile>('hdc-camera-tile', { hass: makeHass({ 'camera.gate': st('idle', undefined, 0, { friendly_name: 'Gate', ...attributes }) }), entity: 'camera.gate', ...props });

  it('plays the stream and keeps it when the token changes', async () => {
    const el = await tile({ access_token: 'one', entity_picture: '/gate' });
    expect($(el, 'img').getAttribute('src')).toBe('/api/camera_proxy_stream/camera.gate?token=one');
    expect($(el, '.live')).not.toBeNull();
    el.hass = makeHass({ 'camera.gate': st('idle', undefined, 0, { access_token: 'two' }) });
    await el.updateComplete;
    expect($(el, 'img').getAttribute('src')).toContain('token=one');
  });

  it('reconnects with the current token after the stream breaks', async () => {
    vi.useFakeTimers();
    const el = await tile({ access_token: 'one' });
    el.hass = makeHass({ 'camera.gate': st('idle', undefined, 0, { access_token: 'two' }) });
    $(el, 'img').dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect($(el, 'img')).toBeNull();
    vi.advanceTimersByTime(5_000);
    await el.updateComplete;
    expect($(el, 'img').getAttribute('src')).toContain('token=two');
    vi.useRealTimers();
  });

  it('falls back to still pictures', async () => {
    const el = await tile({ entity_picture: '/gate?token=1' });
    expect($(el, 'img').getAttribute('src')).toBe('/gate?token=1&_shot=0');
    expect($(el, '.live')).toBeNull();
  });

  it('opens the camera in Home Assistant, under its given name', async () => {
    const el = await tile({ access_token: 'one' }, { name: 'Front gate' });
    const info = vi.fn();
    document.body.addEventListener('hass-more-info', (e) => info((e as CustomEvent).detail));
    $(el, 'button').click();
    expect(info).toHaveBeenCalledWith({ entityId: 'camera.gate' });
    expect($(el, 'button').getAttribute('aria-label')).toBe('Front gate');
  });

  it('says when the camera is unavailable', async () => {
    const el = await mount<CameraTile>('hdc-camera-tile', { hass: makeHass({ 'camera.gate': st('unavailable') }), entity: 'camera.gate' });
    expect($(el, 'button')).toBeNull();
    expect($(el, '.off').textContent).toContain('unavailable');
  });
});

describe('inside view with panels', () => {
  const inside = (panels: unknown[], props: object = {}) => {
    const config = normalizeConfig({ ...rawConfig, inside: { ...rawConfig.inside, panels } });
    return mount<any>('hdc-inside', { config, hass: hass(), actions: { pending: () => undefined }, ...props });
  };

  it('shows the tiles beside the plan and keeps the plan clear of them', async () => {
    const size = { width: 1600, height: 800 };
    const el = await inside([{ area: 'outside' }], { size });
    expect($$(el, '.panels.right hdc-camera-tile')).toHaveLength(2);
    expect(el.pictureBox.left + el.pictureBox.width).toBeLessThanOrEqual(1600 - 380 - 32);
    expect($(await inside([], { size }), '.panels')).toBeNull();
  });

  it('hides them in a room without moving the plan', async () => {
    const size = { width: 1600, height: 800 };
    const el = await inside([{ area: 'outside' }], { size });
    const before = el.pictureBox;
    el.room = 'living';
    await el.updateComplete;
    expect($(el, '.panels')).toBeNull();
    expect(el.pictureBox).toEqual(before);
  });

  it('stops the cameras while the plan is not on screen', async () => {
    const el = await inside([{ camera: 'camera.gate' }], { active: false });
    const tile = $<CameraTile>(el, 'hdc-camera-tile');
    await tile.updateComplete;
    expect($(tile, 'img')).toBeNull();
  });
});
