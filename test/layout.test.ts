import { expect, it } from 'vitest';
import { boundingBox, fitPicture, focusTransform } from '../src/layout';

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
