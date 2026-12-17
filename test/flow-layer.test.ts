import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { curvePoint, FlowLayer, flowStyle } from '../src/flow-layer';
import { computeFlows } from '../src/energy-flow';
import { media } from './setup';

const box = { left: 0, top: 0, width: 100, height: 100 };
const positions = { solar: [10, 10], home: [50, 50], grid: [10, 90], battery: [90, 50] } as any;
const busy = computeFlows({ solar: 2400, home: 660, grid: 0, battery: 1740 });
const idle = computeFlows({ solar: 10, home: 10, grid: 0, battery: 0 });

it('shows more power as faster and denser', () => {
  expect(flowStyle(49)).toBeNull();
  expect(flowStyle(50)).not.toBeNull();
  expect(flowStyle(8000)).toEqual({ seconds: 1.5, sparks: 10 });
  expect(flowStyle(20000)).toEqual(flowStyle(8000));
});

it('runs from one end of the curve to the other', () => {
  expect(curvePoint([0, 0], [10, 20], 0)).toEqual([0, 0]);
  expect(curvePoint([0, 0], [10, 20], 1)).toEqual([10, 20]);
  expect(curvePoint([0, 50], [100, 50], 0.5)[1]).toBeLessThan(50);
});

describe('FlowLayer', () => {
  let observe: (onScreen: boolean) => void = () => {};
  let layer: FlowLayer;
  beforeEach(() => {
    (globalThis as any).IntersectionObserver = class {
      constructor(cb: any) { observe = (isIntersecting) => cb([{ isIntersecting }]); }
      observe() {} disconnect() {}
    };
    layer = new FlowLayer(document.createElement('canvas'));
    layer.update(busy, positions, box);
  });
  afterEach(() => { layer.stop(); delete (globalThis as any).IntersectionObserver; vi.restoreAllMocks(); });

  it('runs only between start and stop', () => {
    expect(layer.running).toBe(false);
    layer.start();
    expect(layer.running).toBe(true);
    layer.stop();
    expect(layer.running).toBe(false);
  });

  it('rests while nothing flows', () => {
    layer.start();
    layer.update(idle, positions, box);
    expect(layer.running).toBe(false);
    layer.update(null, positions, box);
    expect(layer.running).toBe(false);
    layer.update(busy, positions, box);
    expect(layer.running).toBe(true);
  });

  it('rests while off screen or in a hidden tab', () => {
    layer.start();
    observe(false);
    expect(layer.running).toBe(false);
    observe(true);
    expect(layer.running).toBe(true);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(layer.running).toBe(false);
  });

  it('draws still arrows with reduced motion', () => {
    media.reduce = true;
    const ctx = new Proxy({}, { get: (_t, k) => (k === 'arrows' ? 0 : vi.fn()), set: () => true });
    const canvas = document.createElement('canvas');
    const getContext = vi.fn(() => ctx);
    canvas.getContext = getContext as any;
    const still = new FlowLayer(canvas);
    still.update(busy, positions, box);
    still.start();
    expect(still.running).toBe(false);
    expect(getContext).toHaveBeenCalled();
    still.stop();
  });
});
