import { afterEach, vi } from 'vitest';

// jsdom has no canvas drawing and no media queries.
export const media = { reduce: false, touch: false };
HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as any;
window.matchMedia = ((query: string) => ({
  matches: query.includes('reduced-motion') ? media.reduce : query.includes('hover: none') ? media.touch : false,
  media: query, addEventListener() {}, removeEventListener() {},
})) as any;

afterEach(() => { document.body.innerHTML = ''; media.reduce = false; media.touch = false; });
