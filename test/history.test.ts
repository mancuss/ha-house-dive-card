import { describe, expect, it, vi } from 'vitest';
import '../src/chart';
import type { HistoryChart } from '../src/chart';
import { fetchHistory, sparkPath } from '../src/history';
import { $, makeHass, mount, NOW, settle, st } from './helpers';

const sec = (minAgo: number) => NOW / 1000 - minAgo * 60;
const answer = (items: any[]) => vi.fn(async () => ({ 's.a': items })) as any;

it('reads 24 hours and drops states that are not numbers', async () => {
  const callWS = answer([{ s: '1', lu: sec(60) }, { s: 'unavailable', lu: sec(50) }, { s: '3', lu: sec(40), lc: sec(45) }]);
  const points = await fetchHistory(makeHass({}, { callWS }), 's.a', NOW);
  expect(points).toEqual([[NOW - 60 * 60_000, 1], [NOW - 40 * 60_000, 3]]);
  expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
    type: 'history/history_during_period', entity_ids: ['s.a'], start_time: new Date(NOW - 86_400_000).toISOString(),
  }));
});

it('draws a line across the whole box', () => {
  const d = sparkPath([[0, 0], [50, 10], [100, 5]], 200, 40);
  expect(d).toMatch(/^M0(\.0)? 40/);
  expect(d).toContain('L200');
  expect(sparkPath([[0, 1]], 200, 40)).toBe('');
});

it('keeps long histories light', () => {
  const many = Array.from({ length: 8000 }, (_, i) => [i, Math.sin(i)] as [number, number]);
  expect(sparkPath(many, 200, 40).split('L').length).toBeLessThanOrEqual(201);
});

it('draws a flat line for a constant value', () => {
  expect(sparkPath([[0, 5], [10, 5]], 100, 40)).not.toContain('NaN');
});

describe('hdc-chart', () => {
  const entity = 's.a';
  const states = { 's.a': st(3, '°C'), 's.b': st(9, '°C') };

  it('draws the history', async () => {
    const el = await mount<HistoryChart>('hdc-chart', { hass: makeHass(states, { callWS: answer([{ s: '1', lu: sec(60) }, { s: '3', lu: sec(5) }]) }), entity });
    await settle(); await el.updateComplete;
    expect($(el, 'path.line').getAttribute('d')).toContain('L');
  });

  it.each([['an empty history', answer([])], ['a failed request', vi.fn(async () => { throw new Error('x'); })]])('says so for %s', async (_n, callWS) => {
    const el = await mount<HistoryChart>('hdc-chart', { hass: makeHass(states, { callWS: callWS as any }), entity });
    await settle(); await el.updateComplete;
    expect(el.shadowRoot!.textContent).toContain('no history');
  });

  it('never shows the history of the previous entity', async () => {
    const resolvers: Record<string, (v: any) => void> = {};
    const callWS = vi.fn((m: any) => new Promise((r) => { resolvers[m.entity_ids[0]] = r; })) as any;
    const el = await mount<HistoryChart>('hdc-chart', { hass: makeHass(states, { callWS }), entity });
    el.entity = 's.b';
    await el.updateComplete;
    resolvers['s.b']({ 's.b': [{ s: '7', lu: sec(9) }, { s: '8', lu: sec(1) }] });
    await settle();
    resolvers['s.a']({ 's.a': [{ s: '100', lu: sec(9) }, { s: '200', lu: sec(1) }] });
    await settle(); await el.updateComplete;
    expect(el.shadowRoot!.textContent).toContain('8');
    expect(el.shadowRoot!.textContent).not.toContain('200');
  });

  it('keeps "last 24 hours" true while it stays open', async () => {
    vi.useFakeTimers();
    try {
      const callWS = answer([{ s: '1', lu: sec(60) }, { s: '3', lu: sec(5) }]);
      const el = await mount<HistoryChart>('hdc-chart', { hass: makeHass(states, { callWS }), entity });
      await vi.advanceTimersByTimeAsync(5 * 60_000);
      expect(callWS).toHaveBeenCalledTimes(2);
      expect($(el, 'path.line')).not.toBeNull();
      el.remove();
      await vi.advanceTimersByTimeAsync(60 * 60_000);
      expect(callWS).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });

  it('does not ask again on every state update', async () => {
    const callWS = answer([]);
    const el = await mount<HistoryChart>('hdc-chart', { hass: makeHass(states, { callWS }), entity });
    el.hass = makeHass(states, { callWS });
    await el.updateComplete;
    expect(callWS).toHaveBeenCalledTimes(1);
  });
});
