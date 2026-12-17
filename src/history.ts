import type { Hass } from './types';

const DAY = 86_400_000;
export type Sample = [time: number, value: number];

export async function fetchHistory(hass: Hass, entity: string, now: number): Promise<Sample[]> {
  const result = await hass.callWS<Record<string, { s: string; lu?: number; lc?: number }[]>>({
    type: 'history/history_during_period',
    start_time: new Date(now - DAY).toISOString(),
    entity_ids: [entity],
    minimal_response: true,
    no_attributes: true,
    significant_changes_only: false,
  });
  return (result[entity] ?? [])
    .map((i): Sample => [(i.lu ?? i.lc ?? NaN) * 1000, i.s === '' ? NaN : Number(i.s)])
    .filter(([time, value]) => Number.isFinite(time) && Number.isFinite(value));
}

/** SVG path for a small line chart. Samples are averaged to at most one point per pixel. */
export function sparkPath(samples: Sample[], width: number, height: number): string {
  if (samples.length < 2) return '';
  const start = samples[0][0];
  const span = samples[samples.length - 1][0] - start || 1;
  const columns = new Map<number, { sum: number; count: number }>();
  for (const [time, value] of samples) {
    const x = Math.round(((time - start) / span) * width);
    const c = columns.get(x) ?? { sum: 0, count: 0 };
    c.sum += value;
    c.count++;
    columns.set(x, c);
  }
  const points = [...columns].map(([x, c]): [number, number] => [x, c.sum / c.count]);
  const values = points.map((p) => p[1]);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const y = (v: number) => (range ? height - ((v - min) / range) * height : height / 2);
  return points.map(([x, v], i) => `${i ? 'L' : 'M'}${x} ${Number(y(v).toFixed(1))}`).join('');
}
