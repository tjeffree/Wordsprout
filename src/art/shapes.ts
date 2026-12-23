// Small shapes and cached gradients shared by Bumble's outfits and little friends,
// all in unit space.

export type C = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* Cached unit-space gradients                                         */
/* ------------------------------------------------------------------ */

type Stops = readonly (readonly [number, string])[];
const grads = new Map<string, CanvasGradient>();
export function lin(ctx: C, key: string, x0: number, y0: number, x1: number, y1: number, stops: Stops): CanvasGradient {
  let g = grads.get(key);
  if (!g) {
    g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [o, c] of stops) g.addColorStop(o, c);
    grads.set(key, g);
  }
  return g;
}
export function rad(ctx: C, key: string, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, stops: Stops): CanvasGradient {
  let g = grads.get(key);
  if (!g) {
    g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
    for (const [o, c] of stops) g.addColorStop(o, c);
    grads.set(key, g);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* Small shared shapes                                                 */
/* ------------------------------------------------------------------ */

export function starPath(ctx: C, x: number, y: number, r: number, rot: number, inner = 0.45): void {
  ctx.moveTo(x + Math.cos(rot - Math.PI / 2) * r, y + Math.sin(rot - Math.PI / 2) * r);
  for (let i = 1; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

/** A four-point twinkle (like drawSparkle), with a white heart. */
export function twinkle(ctx: C, x: number, y: number, r: number, color: string, alpha: number): void {
  if (r <= 0.001 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const k = r * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y);
  ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y);
  ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.22, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export interface Col { readonly fill: string; readonly stroke: string }
export const FLOWER_CENTRE = '#ffd45c';
const FLOWER_CENTRE_STROKE = '#c99a22';

/**
 * A little flower: petals as one path, stroked thick then filled so only the
 * silhouette is outlined (cheap and clean at small sizes).
 */
export function flower(ctx: C, x: number, y: number, s: number, rot: number, col: Col, petals: number, lw: number, centre = FLOWER_CENTRE): void {
  ctx.beginPath();
  for (let i = 0; i < petals; i++) {
    const a = rot + (i / petals) * TAU;
    const px = x + Math.cos(a) * s * 0.55;
    const py = y + Math.sin(a) * s * 0.55;
    ctx.moveTo(px + Math.cos(a) * s * 0.48, py + Math.sin(a) * s * 0.48);
    ctx.ellipse(px, py, s * 0.48, s * (petals > 5 ? 0.26 : 0.36), a, 0, TAU);
  }
  ctx.strokeStyle = col.stroke;
  ctx.lineWidth = lw * 1.6;
  ctx.stroke();
  ctx.fillStyle = col.fill;
  ctx.fill();
  ctx.fillStyle = centre;
  ctx.strokeStyle = FLOWER_CENTRE_STROKE;
  ctx.lineWidth = lw * 0.6;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.3, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(x - s * 0.09, y - s * 0.1, s * 0.09, 0, TAU);
  ctx.fill();
}

export const LEAF_COL = { fill: '#86cf63', stroke: '#4a8a37' };
export function leaf(ctx: C, x: number, y: number, len: number, rot: number, lw: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
  ctx.fillStyle = LEAF_COL.fill;
  ctx.strokeStyle = LEAF_COL.stroke;
  ctx.lineWidth = lw * 0.9;
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = lw * 0.6;
  ctx.beginPath();
  ctx.moveTo(len * 0.15, 0);
  ctx.lineTo(len * 0.75, 0);
  ctx.stroke();
  ctx.restore();
}

/** Point on Bumble's body rim (scaled by k) at angle a. */
export const rim = (a: number, k: number) => [Math.cos(a) * k, Math.sin(a) * 0.92 * k] as const;

/** Fills, then outlines, the current path. */
export function ink(ctx: C, fill: string | CanvasGradient, stroke: string, width: number): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** A round dot, outlined if it has a stroke colour. */
export function dot(ctx: C, x: number, y: number, r: number, fill: string, stroke?: string, width = 0): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

/** Adds a heart to the current path, about `s` from its middle to its edge. */
export function heart(ctx: C, x: number, y: number, s: number): void {
  ctx.moveTo(x, y + s);
  ctx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.25, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.8, y - s * 1.25, x + s * 1.5, y - s * 0.1, x, y + s);
  ctx.closePath();
}

/** A little musical quaver. */
export function note(ctx: C, x: number, y: number, s: number, col: string, lw: number): void {
  ctx.save();
  ctx.translate(x, y);
  // When Bumble faces left everything is mirrored; a backwards note looks wrong, so turn it back.
  const m = ctx.getTransform();
  if (m && m.a * m.d - m.b * m.c < 0) ctx.scale(-1, 1);
  ctx.rotate(0.12);
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = lw * 1.2;
  ctx.beginPath();
  ctx.moveTo(s * 0.32, s * 0.6);
  ctx.lineTo(s * 0.32, -s * 0.8);
  ctx.quadraticCurveTo(s * 0.45, -s * 0.35, s * 0.95, -s * 0.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, s * 0.62, s * 0.42, s * 0.31, -0.35, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * The outline of a tapering strip along a cubic curve (x0, y0, ... x3, y3), as the
 * current path: ears, locks of hair, stalks and tails. `half` gives half its width
 * at each fraction along.
 */
export function tube(ctx: C, p: readonly number[], half: (u: number) => number, n: number): void {
  const right: number[] = [];
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const m = 1 - u;
    const x = m * m * m * p[0] + 3 * m * m * u * p[2] + 3 * m * u * u * p[4] + u * u * u * p[6];
    const y = m * m * m * p[1] + 3 * m * m * u * p[3] + 3 * m * u * u * p[5] + u * u * u * p[7];
    const dx = m * m * (p[2] - p[0]) + 2 * m * u * (p[4] - p[2]) + u * u * (p[6] - p[4]);
    const dy = m * m * (p[3] - p[1]) + 2 * m * u * (p[5] - p[3]) + u * u * (p[7] - p[5]);
    const l = Math.hypot(dx, dy) || 1;
    const h = half(u);
    const nx = (-dy / l) * h;
    const ny = (dx / l) * h;
    if (i === 0) ctx.moveTo(x + nx, y + ny);
    else ctx.lineTo(x + nx, y + ny);
    right.push(x - nx, y - ny);
  }
  for (let i = right.length - 2; i >= 0; i -= 2) ctx.lineTo(right[i], right[i + 1]);
  ctx.closePath();
}
