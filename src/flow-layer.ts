import type { Flows } from './energy-flow';
import type { Box } from './layout';
import { COLORS } from './styles';
import type { Point } from './types';

export type NodeName = 'solar' | 'home' | 'grid' | 'battery';
export type Positions = Record<NodeName, Point | undefined>;

const ENDS: Record<keyof Flows, [NodeName, NodeName]> = {
  solarToHome: ['solar', 'home'], solarToBattery: ['solar', 'battery'], solarToGrid: ['solar', 'grid'],
  batteryToHome: ['battery', 'home'], batteryToGrid: ['battery', 'grid'],
  gridToHome: ['grid', 'home'], gridToBattery: ['grid', 'battery'],
};
const MIN_WATTS = 50;
const FULL_WATTS = 8000;

export function flowStyle(watts: number): { seconds: number; sparks: number } | null {
  if (watts < MIN_WATTS) return null;
  const k = Math.sqrt(Math.min(watts, FULL_WATTS) / FULL_WATTS);
  return { seconds: 6 - 4.5 * k, sparks: 2 + Math.round(8 * k) };
}

/** A point on a gentle arc from a to b, bowed upwards. */
export function curvePoint(a: Point, b: Point, t: number): Point {
  const bow = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.18;
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bow];
  const at = (i: 0 | 1) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * mid[i] + t ** 2 * b[i];
  return [at(0), at(1)];
}

interface Line { key: keyof Flows; from: Point; to: Point; color: string; seconds: number; sparks: number }

/** Draws moving sparks along the energy flows. Rests whenever nobody can see them. */
export class FlowLayer {
  private lines: Line[] = [];
  private readonly phase: Partial<Record<keyof Flows, number>> = {};
  private box: Box = { left: 0, top: 0, width: 0, height: 0 };
  private started = false;
  private onScreen = true;
  private frame = 0;
  private last = 0;
  private observer?: IntersectionObserver;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  get running(): boolean { return this.frame !== 0; }

  update(flows: Flows | null, positions: Positions, box: Box): void {
    this.lines = [];
    for (const key of Object.keys(ENDS) as (keyof Flows)[]) {
      const [a, b] = ENDS[key];
      const style = flowStyle(flows?.[key] ?? 0);
      const from = positions[a];
      const to = positions[b];
      if (style && from && to) this.lines.push({ key, from, to, color: COLORS[a], ...style });
    }
    if (box.width !== this.box.width || box.height !== this.box.height) {
      const ratio = window.devicePixelRatio || 1;
      this.canvas.width = Math.round(box.width * ratio);
      this.canvas.height = Math.round(box.height * ratio);
    }
    this.box = box;
    this.refresh();
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    document.addEventListener('visibilitychange', this.refresh);
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((entries) => {
        this.onScreen = entries[entries.length - 1].isIntersecting;
        this.refresh();
      });
      this.observer.observe(this.canvas);
    }
    this.refresh();
  }

  stop(): void {
    this.started = false;
    document.removeEventListener('visibilitychange', this.refresh);
    this.observer?.disconnect();
    this.refresh();
  }

  private readonly refresh = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = this.started && this.onScreen && !document.hidden && this.lines.length > 0 && !still;
    if (run && !this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    } else if (!run) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (this.started) this.draw(still);
    }
  };

  private readonly tick = (now: number) => {
    const seconds = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    // Advancing a phase keeps the sparks smooth when the power, and so the speed, changes.
    for (const l of this.lines) this.phase[l.key] = ((this.phase[l.key] ?? 0) + seconds / l.seconds) % 1;
    this.draw(false);
    this.frame = requestAnimationFrame(this.tick);
  };

  private draw(still: boolean): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, this.box.width, this.box.height);
    for (const line of this.lines) {
      const px = (t: number): Point => {
        const p = curvePoint(line.from, line.to, t);
        return [(p[0] / 100) * this.box.width, (p[1] / 100) * this.box.height];
      };
      ctx.strokeStyle = line.color;
      ctx.fillStyle = line.color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(...px(0));
      for (let i = 1; i <= 24; i++) ctx.lineTo(...px(i / 24));
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (still) {
        this.arrow(ctx, px(0.48), px(0.54));
        continue;
      }
      ctx.shadowColor = line.color;
      ctx.shadowBlur = 12;
      for (let i = 0; i < line.sparks; i++) {
        const t = ((this.phase[line.key] ?? 0) + i / line.sparks) % 1;
        const fade = Math.min(1, t * 8, (1 - t) * 8); // appear and vanish softly at the ends
        ctx.globalAlpha = Math.max(fade, 0);
        ctx.beginPath();
        ctx.arc(...px(t), 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
  }

  private arrow(ctx: CanvasRenderingContext2D, from: Point, to: Point): void {
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    ctx.save();
    ctx.translate(to[0], to[1]);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
