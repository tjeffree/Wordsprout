// Soft round faces and colour mixing for the puffs, drawn on their cached pictures.

import { INK } from './palette';

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** [fill, outline] colour pairs. */
export type Duo = readonly [string, string];

const TAU = Math.PI * 2;

/** A '#rrggbb' colour with some alpha. */
export function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Mixes two '#rrggbb' colours. */
export function mixHex(a: string, b: string, t: number): string {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * t);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

/** How a cute face's mouth looks: a smile, a happy open mouth, a little worried 'o' (with raised brows), or none (a beak goes there). */
export type Mouth = 'smile' | 'open' | 'o' | 'none';
/** A soft round face: shiny eyes, rosy cheeks and a mouth. */
export function drawCuteFace(g: Ctx, r: number, cx: number, cy: number, spread: number, scale: number, mouth: Mouth, cheek = 'rgba(255,143,166,0.55)'): void {
  const s = r * scale;
  g.fillStyle = cheek;
  g.beginPath();
  g.ellipse(cx - spread * 1.75, cy + s * 0.2, s * 0.13, s * 0.08, 0, 0, TAU);
  g.ellipse(cx + spread * 1.75, cy + s * 0.2, s * 0.13, s * 0.08, 0, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(cx - spread, cy, s * 0.09, s * 0.115, 0, 0, TAU);
  g.ellipse(cx + spread, cy, s * 0.09, s * 0.115, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  for (const ex of [cx - spread, cx + spread]) {
    g.moveTo(ex - s * 0.025 + s * 0.04, cy - s * 0.04);
    g.arc(ex - s * 0.025, cy - s * 0.04, s * 0.04, 0, TAU);
    g.moveTo(ex + s * 0.035 + s * 0.018, cy + s * 0.045);
    g.arc(ex + s * 0.035, cy + s * 0.045, s * 0.018, 0, TAU);
  }
  g.fill();
  if (mouth === 'none') return;
  const my = cy + s * 0.13;
  if (mouth === 'o') {
    // worried, not scared: brows lifted in the middle and a small round mouth
    g.strokeStyle = INK;
    g.lineCap = 'round';
    g.lineWidth = Math.max(1, s * 0.035);
    g.beginPath();
    for (const side of [-1, 1]) {
      const ex = cx + side * spread;
      g.moveTo(ex + side * s * 0.1, cy - s * 0.17);
      g.quadraticCurveTo(ex, cy - s * 0.22, ex - side * s * 0.07, cy - s * 0.25);
    }
    g.stroke();
    g.fillStyle = '#7a3b5a';
    g.beginPath();
    g.ellipse(cx, my + s * 0.03, s * 0.05, s * 0.06, 0, 0, TAU);
    g.fill();
    return;
  }
  if (mouth === 'open') {
    g.fillStyle = '#7a3b5a';
    g.beginPath();
    g.moveTo(cx - s * 0.11, my);
    g.quadraticCurveTo(cx, my + s * 0.02, cx + s * 0.11, my);
    g.quadraticCurveTo(cx + s * 0.1, my + s * 0.16, cx, my + s * 0.16);
    g.quadraticCurveTo(cx - s * 0.1, my + s * 0.16, cx - s * 0.11, my);
    g.fill();
    g.fillStyle = '#ff8fa6';
    g.beginPath();
    g.ellipse(cx, my + s * 0.12, s * 0.055, s * 0.035, 0, 0, TAU);
    g.fill();
  } else {
    g.strokeStyle = INK;
    g.lineWidth = Math.max(1.1, s * 0.04);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, my - s * 0.04, s * 0.09, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
  }
}
