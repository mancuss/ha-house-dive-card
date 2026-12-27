import type { Point } from './types';

export interface Box { left: number; top: number; width: number; height: number }
export interface Size { width: number; height: number }

const FOCUS_MARGIN = 1.16; // 8 % of air on each side

export function boundingBox(points: Point[]): Box {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
}

/** Places a picture in the view: whole and centred, or scaled so that `focus` (in percent) fills it. */
export function fitPicture(view: Size, aspect: number, focus?: Box): Box {
  if (!focus) {
    const width = Math.min(view.width, view.height * aspect);
    const height = width / aspect;
    return { left: (view.width - width) / 2, top: (view.height - height) / 2, width, height };
  }
  const widthForFocus = view.width / ((focus.width / 100) * FOCUS_MARGIN);
  const heightForFocus = view.height / (focus.height / 100);
  const width = Math.min(widthForFocus, heightForFocus * aspect);
  const height = width / aspect;
  return {
    left: view.width / 2 - ((focus.left + focus.width / 2) / 100) * width,
    top: view.height / 2 - ((focus.top + focus.height / 2) / 100) * height,
    width,
    height,
  };
}

export interface Transform { scale: number; x: number; y: number }

export const cssTransform = (f: Transform): string => `translate(${f.x}px, ${f.y}px) scale(${f.scale})`;

const ROOM_MARGIN = 1.1;

/** Moves the picture (transform-origin 0 0) so that an outline fills the middle of the view. */
export function focusTransform(outline: Point[], picture: Box, view: Size): Transform {
  const b = boundingBox(outline);
  const px = { left: (b.left / 100) * picture.width, top: (b.top / 100) * picture.height, width: (b.width / 100) * picture.width, height: (b.height / 100) * picture.height };
  const fit = Math.min(view.width / (px.width * ROOM_MARGIN), view.height / (px.height * ROOM_MARGIN));
  const scale = Math.min(5, Math.max(1, fit));
  return {
    scale,
    x: view.width / 2 - picture.left - (px.left + px.width / 2) * scale,
    y: view.height / 2 - picture.top - (px.top + px.height / 2) * scale,
  };
}

/** Moves the outside picture (transform-origin: the view's corner) so that its two anchor points land on the inside ones. */
export function zoomTransform(out: [Point, Point], inn: [Point, Point], outBox: Box, inBox: Box): Transform {
  const px = (p: Point, b: Box): Point => [b.left + (p[0] / 100) * b.width, b.top + (p[1] / 100) * b.height];
  const [o1, o2] = out.map((p) => px(p, outBox));
  const [i1, i2] = inn.map((p) => px(p, inBox));
  const scale = Math.hypot(i2[0] - i1[0], i2[1] - i1[1]) / (Math.hypot(o2[0] - o1[0], o2[1] - o1[1]) || 1);
  return {
    scale,
    x: (i1[0] + i2[0]) / 2 - ((o1[0] + o2[0]) / 2) * scale,
    y: (i1[1] + i2[1]) / 2 - ((o1[1] + o2[1]) / 2) * scale,
  };
}

export const inverse = (f: Transform): Transform => ({ scale: 1 / f.scale, x: -f.x / f.scale, y: -f.y / f.scale });

/** Phones held upright get the picture above and the controls below. */
export const isNarrow = (s: Size): boolean => s.width < 700 && s.height > s.width;

/** Width of the room controls next to the zoomed picture. */
export const panelWidth = (s: Size): number => Math.max(s.width * 0.38, 360);

/** Width of the tiles beside the outside picture. */
export const sidePanelWidth = (s: Size): number => Math.round(Math.min(380, Math.max(260, s.width * 0.24)));
