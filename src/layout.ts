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
