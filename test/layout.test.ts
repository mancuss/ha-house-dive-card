import { expect, it } from 'vitest';
import { boundingBox, fitPicture, focusTransform, zoomTransform } from '../src/layout';

it('fits the whole picture and centres it', () => {
  expect(fitPicture({ width: 1600, height: 900 }, 2)).toEqual({ left: 0, top: 50, width: 1600, height: 800 });
  expect(fitPicture({ width: 1600, height: 400 }, 2)).toEqual({ left: 400, top: 0, width: 800, height: 400 });
});

it('fills the width with the focused part', () => {
  const view = { width: 400, height: 400 };
  const b = fitPicture(view, 2, { left: 25, top: 40, width: 50, height: 20 });
  expect(b.width / view.width).toBeGreaterThan(1.6);
  expect(b.width / view.width).toBeLessThan(2);
  expect(b.left + b.width * 0.5).toBeCloseTo(200);
  expect(b.top + b.height * 0.5).toBeCloseTo(200);
});

it('keeps a tall focused part inside the view', () => {
  const b = fitPicture({ width: 400, height: 300 }, 1, { left: 40, top: 0, width: 20, height: 100 });
  expect(b.height).toBeLessThanOrEqual(300);
});

it('finds the bounding box of an outline', () => {
  expect(boundingBox([[20, 30], [70, 35], [60, 80]])).toEqual({ left: 20, top: 30, width: 50, height: 50 });
});

it('zooms on a room and centres it', () => {
  const picture = { left: 100, top: 50, width: 1000, height: 600 };
  const view = { width: 800, height: 700 };
  const f = focusTransform([[20, 20], [60, 20], [60, 50], [20, 50]], picture, view);
  expect(f.scale).toBeCloseTo(800 / (400 * 1.1));
  expect(picture.left + f.x + 400 * f.scale).toBeCloseTo(400);
  expect(picture.top + f.y + 210 * f.scale).toBeCloseTo(350);
});

it('limits the zoom', () => {
  const picture = { left: 0, top: 0, width: 1000, height: 600 };
  expect(focusTransform([[0, 0], [1, 0], [1, 1]], picture, { width: 800, height: 700 }).scale).toBe(5);
  expect(focusTransform([[0, 0], [100, 0], [100, 100]], picture, { width: 400, height: 300 }).scale).toBe(1);
});

it.each([
  [{ left: 0, top: 0, width: 1400, height: 800 }, { left: 200, top: 24, width: 1000, height: 740 }],
  [{ left: -90, top: 10, width: 600, height: 400 }, { left: 0, top: 64, width: 390, height: 290 }],
])('lands the outside anchors on the inside ones', (out, inn) => {
  const a: [[number, number], [number, number]] = [[28, 82], [66, 80]];
  const b: [[number, number], [number, number]] = [[2, 92], [98, 87]];
  // Matching pictures share an angle, so give the inside pair the same direction in pixels.
  const px = (p: number[], box: typeof out) => [box.left + (p[0] / 100) * box.width, box.top + (p[1] / 100) * box.height];
  const [o1, o2] = a.map((p) => px(p, out));
  const i1 = px(b[0], inn);
  const k = ((b[1][0] - b[0][0]) / 100) * inn.width / (o2[0] - o1[0]);
  b[1][1] = ((i1[1] + (o2[1] - o1[1]) * k - inn.top) / inn.height) * 100;
  const f = zoomTransform(a, b, out, inn);
  a.forEach((p, n) => {
    const [x, y] = px(p, out);
    const [tx, ty] = px(b[n], inn);
    expect(Math.abs(x * f.scale + f.x - tx)).toBeLessThan(0.5);
    expect(Math.abs(y * f.scale + f.y - ty)).toBeLessThan(0.5);
  });
});
