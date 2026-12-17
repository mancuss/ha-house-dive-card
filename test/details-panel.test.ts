import { describe, expect, it, vi } from 'vitest';
import '../src/details-panel';
import type { DetailsPanel } from '../src/details-panel';
import { normalizeConfig } from '../src/config';
import { readEnergy } from '../src/readings';
import { $, energyStates, makeHass, mount, NOW, rawConfig } from './helpers';

async function panel(kind: 'solar' | 'battery' | 'grid', over = {}) {
  const config = normalizeConfig(rawConfig);
  const hass = makeHass(energyStates(over));
  const el = await mount<DetailsPanel>('hdc-details', { config, hass, energy: readEnergy(hass, config.outside.energy!, NOW) });
  el.open(kind);
  await el.updateComplete;
  return el;
}

describe('details panel', () => {
  it('is empty until opened', async () => {
    const config = normalizeConfig(rawConfig);
    const el = await mount<DetailsPanel>('hdc-details', { config, hass: makeHass(), energy: null });
    expect($(el, '.panel')).toBeNull();
  });

  it('shows level and power of the battery', async () => {
    const text = $(await panel('battery'), '.panel').textContent!;
    expect(text).toContain('77%');
    expect(text).toContain('1.7 kW');
    expect(text.toLowerCase()).toContain('charging');
  });

  it('says which way the grid flows', async () => {
    const grid = (w: number) => ({ 's.grid': { state: String(w), attributes: { unit_of_measurement: 'W' }, last_updated: new Date(NOW).toISOString() } });
    expect($(await panel('grid', grid(500)), '.panel').textContent!.toLowerCase()).toContain('import');
    const out = $(await panel('grid', grid(-500)), '.panel').textContent!;
    expect(out.toLowerCase()).toContain('export');
    expect(out).toContain('500 W');
    expect(out).not.toContain('-500');
  });

  it('leads to the full dashboard', async () => {
    const el = await panel('solar');
    const changed = vi.fn();
    window.addEventListener('location-changed', changed, { once: true });
    $(el, 'a.more').click();
    expect(location.pathname).toBe('/solar/home');
    expect(changed).toHaveBeenCalled();
  });

  it('closes with the button and with Escape, and gives focus back', async () => {
    const opener = document.createElement('button');
    for (const close of [
      (el: DetailsPanel) => $(el, 'button.close').click(),
      (el: DetailsPanel) => $(el, '.panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true })),
    ]) {
      const el = await panel('solar');
      document.body.append(opener);
      el.open('solar', opener);
      await el.updateComplete;
      const outer = vi.fn();
      document.body.addEventListener('keydown', outer, { once: true });
      close(el);
      await el.updateComplete;
      expect($(el, '.panel')).toBeNull();
      expect(document.activeElement).toBe(opener);
      expect(outer).not.toHaveBeenCalled();
      document.body.removeEventListener('keydown', outer);
    }
  });
});
