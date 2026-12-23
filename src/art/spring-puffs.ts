// The spring set of puffs (what carries the words): the pictures that are drawn once
// and cached. drawPuff in characters.ts puts them together and moves them about.
// Everything is centred on (0, 0) and fits within 1.25 r.

import { INK } from './palette';
import { drawCuteFace, mixHex, rgba, type Ctx, type Duo } from './puff-face';

const TAU = Math.PI * 2;

/** The usual outline width at radius r. */
const line = (r: number) => Math.max(1.4, r * 0.05);

function gleam(g: Ctx, x: number, y: number, rx: number, ry: number, rot: number, a = 0.85): void {
  g.fillStyle = `rgba(255,255,255,${a})`;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, TAU);
  g.fill();
}

/* ------------------------------------------------------------------ */
/* Surprise egg: a painted shell whose top lifts so a chick can peep   */
/* ------------------------------------------------------------------ */

interface EggPaint { shell: Duo; a: string; b: string; pattern: 0 | 1 | 2 }
export const EGGS: readonly EggPaint[] = [
  { shell: ['#ffb3d1', '#cf5f92'], a: '#ffffff', b: '#ffe27a', pattern: 0 },
  { shell: ['#9fdcff', '#4f93c9'], a: '#fff6c9', b: '#ff9ec7', pattern: 1 },
  { shell: ['#c9b0ff', '#7d62c9'], a: '#ffffff', b: '#8fe8c8', pattern: 2 },
  { shell: ['#a5ebcb', '#3fa487'], a: '#ffffff', b: '#ff9a8a', pattern: 1 },
  { shell: ['#ffdc7a', '#c99a22'], a: '#ffffff', b: '#ff8fb0', pattern: 0 },
  { shell: ['#ffb99a', '#cc6f4a'], a: '#fff6c9', b: '#8fc8ff', pattern: 2 },
];
export const EGG_CRACK = -0.12;
function eggPath(g: Ctx, r: number): void {
  g.beginPath();
  g.moveTo(0, -r * 0.98);
  g.bezierCurveTo(r * 0.44, -r * 0.98, r * 0.78, -r * 0.28, r * 0.78, r * 0.2);
  g.bezierCurveTo(r * 0.78, r * 0.66, r * 0.42, r * 0.92, 0, r * 0.92);
  g.bezierCurveTo(-r * 0.42, r * 0.92, -r * 0.78, r * 0.66, -r * 0.78, r * 0.2);
  g.bezierCurveTo(-r * 0.78, -r * 0.28, -r * 0.44, -r * 0.98, 0, -r * 0.98);
  g.closePath();
}
/** The zigzag where the shell comes apart, continuing the current path from left to right. */
function crack(g: Ctx, r: number, first: boolean): void {
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const x = -r * 0.84 + (i / n) * r * 1.68;
    const y = r * (EGG_CRACK + (i % 2 ? -0.09 : 0.07));
    if (i === 0 && first) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
}
export function renderEgg(g: Ctx, r: number, e: EggPaint, top: boolean): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const [fill, edge] = e.shell;
  g.save();
  g.beginPath();
  crack(g, r, true);
  g.lineTo(r * 1.2, top ? -r * 1.2 : r * 1.2);
  g.lineTo(-r * 1.2, top ? -r * 1.2 : r * 1.2);
  g.closePath();
  g.clip();
  g.save();
  eggPath(g, r);
  g.fillStyle = fill;
  g.fill();
  g.clip();
  // painted bands, curving round the egg
  const band = (y: number, h: number, col: string) => {
    g.strokeStyle = col;
    g.lineWidth = h * r;
    g.beginPath();
    g.moveTo(-r, y * r - r * 0.06);
    g.quadraticCurveTo(0, y * r + r * 0.1, r, y * r - r * 0.06);
    g.stroke();
  };
  const dots = (y: number, n: number, s: number, col: string) => {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      g.beginPath();
      g.ellipse(Math.sin(u * 1.35) * r * 0.76, y * r + (1 - u * u) * r * 0.08, s * r * (0.45 + 0.55 * Math.cos(u * 1.35)), s * r, 0, 0, TAU);
      g.fill();
    }
  };
  if (e.pattern === 0) {
    band(0.34, 0.3, e.b);
    dots(0.3, 6, 0.07, e.a);
    band(0.15, 0.045, e.a);
    band(0.53, 0.045, e.a);
    dots(0.7, 5, 0.055, e.a);
    dots(-0.42, 5, 0.06, e.a);
    band(-0.62, 0.09, e.b);
  } else if (e.pattern === 1) {
    for (const [x, y, s] of [[-0.42, 0.22, 0.13], [0.06, 0.38, 0.15], [0.5, 0.2, 0.12], [-0.28, 0.66, 0.11], [0.36, 0.68, 0.11], [-0.22, -0.42, 0.11], [0.24, -0.5, 0.12]]) {
      g.fillStyle = e.a;
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU - 1.2 + x;
        const px = x * r + Math.cos(a) * s * r * 0.62, py = y * r + Math.sin(a) * s * r * 0.62;
        g.moveTo(px + s * r * 0.5, py);
        g.arc(px, py, s * r * 0.5, 0, TAU);
      }
      g.fill();
      g.fillStyle = e.b;
      g.beginPath();
      g.arc(x * r, y * r, s * r * 0.42, 0, TAU);
      g.fill();
    }
  } else {
    band(0.3, 0.2, e.a);
    band(0.62, 0.12, e.b);
    g.strokeStyle = e.b;
    g.lineWidth = r * 0.055;
    g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = (i / 12) * 2 - 1;
      const y = 0.3 + (1 - u * u) * 0.08 - 0.04 + (i % 2 ? -0.05 : 0.05);
      if (i) g.lineTo(u * r * 0.8, y * r); else g.moveTo(u * r * 0.8, y * r);
    }
    g.stroke();
    band(-0.42, 0.1, e.a);
    dots(-0.66, 3, 0.055, e.b);
  }
  // round shading
  const sh = g.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.05, 0, r * 0.05, r * 1.0);
  sh.addColorStop(0, 'rgba(255,255,255,0.45)');
  sh.addColorStop(0.45, 'rgba(255,255,255,0)');
  sh.addColorStop(1, rgba(edge, 0.42));
  g.fillStyle = sh;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  eggPath(g, r);
  g.strokeStyle = edge;
  g.lineWidth = line(r);
  g.stroke();
  g.restore();
  // the zigzag edge
  g.save();
  eggPath(g, r);
  g.clip();
  g.beginPath();
  crack(g, r, true);
  g.strokeStyle = edge;
  g.lineWidth = Math.max(1.1, r * 0.035);
  g.stroke();
  g.restore();
  if (top) {
    g.save();
    g.translate(-r * 0.3, -r * 0.52);
    g.rotate(0.55);
    gleam(g, 0, 0, r * 0.07, r * 0.17, 0);
    g.restore();
  }
}
export function renderChick(g: Ctx, r: number, worried: boolean): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // three tufts, then a fluffy round head
  g.strokeStyle = '#c58a1f';
  g.lineWidth = Math.max(1.2, r * 0.045);
  g.beginPath();
  g.moveTo(-r * 0.04, -r * 0.5); g.quadraticCurveTo(-r * 0.14, -r * 0.62, -r * 0.08, -r * 0.7);
  g.moveTo(0, -r * 0.5); g.quadraticCurveTo(r * 0.02, -r * 0.66, r * 0.1, -r * 0.72);
  g.stroke();
  const body = g.createRadialGradient(-r * 0.18, -r * 0.24, r * 0.04, 0, 0, r * 0.58);
  body.addColorStop(0, '#fffbd0');
  body.addColorStop(0.55, '#ffe466');
  body.addColorStop(1, '#f7bf3a');
  g.fillStyle = body;
  g.beginPath();
  g.arc(0, 0, r * 0.52, 0, TAU);
  g.fill();
  g.strokeStyle = '#c58a1f';
  g.lineWidth = line(r) * 0.9;
  g.stroke();
  drawCuteFace(g, r, 0, -r * 0.14, r * 0.19, 0.95, worried ? 'o' : 'none');
  if (worried) return;
  g.fillStyle = '#ff9a3c';
  g.strokeStyle = '#b8601a';
  g.lineWidth = Math.max(1, r * 0.03);
  g.beginPath();
  g.moveTo(-r * 0.09, -r * 0.05);
  g.quadraticCurveTo(0, -r * 0.14, r * 0.09, -r * 0.05);
  g.quadraticCurveTo(0, r * 0.06, -r * 0.09, -r * 0.05);
  g.closePath();
  g.fill();
  g.stroke();
}

/* ------------------------------------------------------------------ */
/* Doughnut                                                            */
/* ------------------------------------------------------------------ */

interface Icing { icing: Duo; sprinkles: readonly string[] }
export const DOUGHNUTS: readonly Icing[] = [
  { icing: ['#ff9ecb', '#cf5a94'], sprinkles: ['#ffffff', '#ffe27a', '#8fd0ff', '#b8f0d0'] },
  { icing: ['#9a6243', '#5f3822'], sprinkles: ['#ffe27a', '#ff9ec7', '#8fd0ff', '#ffffff'] },
  { icing: ['#96e6cb', '#3fa487'], sprinkles: ['#ffffff', '#ff8fb0', '#ffe27a', '#a487ea'] },
  { icing: ['#ffe07a', '#c99a22'], sprinkles: ['#ff7a8a', '#ffffff', '#6fb8f5', '#a487ea'] },
  { icing: ['#bca2ff', '#7d62c9'], sprinkles: ['#ffffff', '#ffe27a', '#ff9ec7', '#8fe8c8'] },
];
export function renderDoughnut(g: Ctx, r: number, d: Icing, worried: boolean): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const [fill, edge] = d.icing;
  const hole = r * 0.2;
  const hy = -r * 0.14;
  const ring = (path: () => void) => {
    g.beginPath();
    path();
    g.moveTo(hole, hy);
    g.arc(0, hy, hole, 0, TAU, true);
  };
  // dough
  ring(() => g.arc(0, 0, r * 0.95, 0, TAU));
  const dg = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.3, 0, 0, r * 0.95);
  dg.addColorStop(0, '#ffdca2');
  dg.addColorStop(0.75, '#efb468');
  dg.addColorStop(1, '#cc8640');
  g.fillStyle = dg;
  g.fill('evenodd');
  g.strokeStyle = '#a5652a';
  g.lineWidth = line(r);
  g.stroke();
  // wavy icing
  const icing = () => {
    const n = 9;
    for (let i = 0; i <= n * 8; i++) {
      const a = (i / (n * 8)) * TAU;
      const rr = r * (0.8 + 0.045 * Math.sin(a * n + 0.6) + 0.02 * Math.sin(a * 4));
      if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath();
  };
  ring(icing);
  const ig = g.createRadialGradient(-r * 0.3, -r * 0.36, r * 0.05, 0, 0, r * 0.88);
  ig.addColorStop(0, mixHex(fill, '#ffffff', 0.55));
  ig.addColorStop(0.5, fill);
  ig.addColorStop(1, mixHex(fill, edge, 0.35));
  g.fillStyle = ig;
  g.fill('evenodd');
  g.strokeStyle = edge;
  g.lineWidth = Math.max(1.1, r * 0.035);
  g.stroke();
  // sprinkles, everywhere but the face
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + 0.4;
    const rr = r * (0.34 + 0.4 * ((i * 0.618) % 1));
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (y > r * 0.14 && Math.abs(x) < r * 0.52) continue;
    if (Math.hypot(x, y - hy) < hole + r * 0.09) continue;
    const rot = i * 1.7;
    const dx = Math.cos(rot) * r * 0.045, dy = Math.sin(rot) * r * 0.045;
    g.strokeStyle = rgba(edge, 0.55);
    g.lineWidth = Math.max(2, r * 0.075);
    g.beginPath(); g.moveTo(x - dx, y - dy + r * 0.012); g.lineTo(x + dx, y + dy + r * 0.012); g.stroke();
    g.strokeStyle = d.sprinkles[i % d.sprinkles.length];
    g.lineWidth = Math.max(1.4, r * 0.052);
    g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke();
  }
  // glossy highlight along the top left
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.lineWidth = r * 0.07;
  g.beginPath();
  g.arc(0, 0, r * 0.66, 3.55, 4.15);
  g.stroke();
  const dark = fill === '#9a6243';
  if (dark) {
    // a cream patch, so the face shows up on chocolate
    g.fillStyle = 'rgba(255,226,190,0.92)';
    g.beginPath();
    g.ellipse(0, r * 0.4, r * 0.46, r * 0.24, 0, 0, TAU);
    g.fill();
  }
  drawCuteFace(g, r, 0, r * 0.33, r * 0.2, 0.88, worried ? 'o' : 'open');
}

/* ------------------------------------------------------------------ */
/* Paper lantern                                                       */
/* ------------------------------------------------------------------ */

export const LANTERNS: readonly Duo[] = [
  ['#ff7a6b', '#b8364a'], ['#ffb84a', '#b8701a'], ['#ff94c0', '#b84a80'], ['#a98cf5', '#6446b8'], ['#63cdb8', '#267a70'],
];
export function renderLantern(g: Ctx, r: number, col: Duo): void {
  const [fill, edge] = col;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const rx = r * 0.88, ry = r * 0.7;
  const cap = (y: number, w: number, h: number) => {
    const cg = g.createLinearGradient(-w, 0, w, 0);
    cg.addColorStop(0, '#c9971f');
    cg.addColorStop(0.35, '#fff1a8');
    cg.addColorStop(1, '#c08a2a');
    g.fillStyle = cg;
    g.strokeStyle = '#8f631a';
    g.lineWidth = Math.max(1.1, r * 0.035);
    g.beginPath();
    g.roundRect(-w, y - h / 2, w * 2, h, r * 0.04);
    g.fill();
    g.stroke();
  };
  // hanging loop
  g.strokeStyle = '#8f631a';
  g.lineWidth = Math.max(1.4, r * 0.045);
  g.beginPath();
  g.arc(0, -r * 0.88, r * 0.11, Math.PI * 0.9, Math.PI * 2.1);
  g.stroke();
  // paper, lit from inside
  g.beginPath();
  g.ellipse(0, 0, rx, ry, 0, 0, TAU);
  const lg = g.createRadialGradient(0, r * 0.1, r * 0.05, 0, 0, r * 0.95);
  lg.addColorStop(0, '#fff8c4');
  lg.addColorStop(0.35, mixHex(fill, '#fff2a0', 0.6));
  lg.addColorStop(0.75, fill);
  lg.addColorStop(1, mixHex(fill, edge, 0.5));
  g.fillStyle = lg;
  g.fill();
  g.save();
  g.clip();
  // bamboo ribs
  g.strokeStyle = rgba(edge, 0.5);
  g.lineWidth = Math.max(0.9, r * 0.024);
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    const y = (i / 4) * ry;
    const w = rx * Math.sqrt(1 - (y / ry) ** 2);
    g.moveTo(-w, y);
    g.quadraticCurveTo(0, y + ry * 0.12, w, y);
  }
  g.stroke();
  // a painted blossom sprig
  g.strokeStyle = rgba(edge, 0.85);
  g.lineWidth = Math.max(1.2, r * 0.04);
  g.beginPath();
  g.moveTo(-r * 0.62, r * 0.36);
  g.quadraticCurveTo(-r * 0.1, r * 0.3, r * 0.5, -r * 0.26);
  g.stroke();
  for (const [x, y, s] of [[-0.34, 0.24, 0.17], [0.08, 0.1, 0.2], [0.44, -0.2, 0.15], [-0.06, -0.24, 0.1]]) {
    g.fillStyle = '#ffffff';
    g.strokeStyle = rgba(edge, 0.7);
    g.lineWidth = Math.max(0.8, r * 0.018);
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + x * 3;
      const px = x * r + Math.cos(a) * s * r * 0.55, py = y * r + Math.sin(a) * s * r * 0.55;
      g.moveTo(px + s * r * 0.46, py);
      g.arc(px, py, s * r * 0.46, 0, TAU);
    }
    g.stroke();
    g.fill();
    g.fillStyle = '#ffcf4a';
    g.beginPath();
    g.arc(x * r, y * r, s * r * 0.32, 0, TAU);
    g.fill();
  }
  g.restore();
  g.beginPath();
  g.ellipse(0, 0, rx, ry, 0, 0, TAU);
  g.strokeStyle = edge;
  g.lineWidth = line(r);
  g.stroke();
  cap(-r * 0.7, r * 0.34, r * 0.15);
  cap(r * 0.7, r * 0.34, r * 0.15);
  g.save();
  g.translate(-r * 0.52, -r * 0.34);
  g.rotate(0.75);
  gleam(g, 0, 0, r * 0.06, r * 0.18, 0, 0.75);
  g.restore();
}
export function renderLanternGlow(g: Ctx, r: number): void {
  const gl = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.24);
  gl.addColorStop(0, 'rgba(255,236,150,0.85)');
  gl.addColorStop(0.55, 'rgba(255,220,120,0.45)');
  gl.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = gl;
  g.beginPath();
  g.arc(0, 0, r * 1.24, 0, TAU);
  g.fill();
}

/* ------------------------------------------------------------------ */
/* Jellyfish: the bell (its tentacles are drawn live, so they can wave) */
/* ------------------------------------------------------------------ */

export const JELLIES: readonly Duo[] = [
  ['#ff9ed0', '#c2548e'], ['#a9a0ff', '#6456c8'], ['#7fd8f5', '#3a86b8'], ['#ffb98a', '#c46a3a'], ['#9be8c0', '#3f9a72'],
];
export function renderJelly(g: Ctx, r: number, col: Duo, worried: boolean): void {
  const [fill, edge] = col;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const bell = () => {
    g.beginPath();
    g.moveTo(-r * 0.86, r * 0.16);
    g.bezierCurveTo(-r * 0.92, -r * 0.56, -r * 0.52, -r * 0.98, 0, -r * 0.98);
    g.bezierCurveTo(r * 0.52, -r * 0.98, r * 0.92, -r * 0.56, r * 0.86, r * 0.16);
    // frilly hem
    const n = 6;
    const w = (r * 1.72) / n;
    for (let i = 0; i < n; i++) {
      const x = r * 0.86 - i * w;
      g.bezierCurveTo(x - w * 0.08, r * 0.36, x - w * 0.92, r * 0.36, x - w, r * 0.16);
    }
    g.closePath();
  };
  bell();
  const bg = g.createRadialGradient(-r * 0.22, -r * 0.5, r * 0.05, 0, -r * 0.3, r * 1.0);
  bg.addColorStop(0, rgba(mixHex(fill, '#ffffff', 0.7), 0.95));
  bg.addColorStop(0.5, rgba(fill, 0.93));
  bg.addColorStop(1, rgba(mixHex(fill, edge, 0.35), 0.95));
  g.fillStyle = bg;
  g.fill();
  g.save();
  g.clip();
  // paler frill and soft spots on the crown
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = r * 0.07;
  g.beginPath();
  g.moveTo(-r * 0.9, r * 0.08);
  g.quadraticCurveTo(0, r * 0.2, r * 0.9, r * 0.08);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.4)';
  for (const [x, y, s] of [[0.32, -0.66, 0.1], [0.56, -0.4, 0.07], [0.08, -0.8, 0.06], [-0.6, -0.22, 0.06]]) {
    g.beginPath();
    g.ellipse(x * r, y * r, s * r, s * r * 0.8, 0.5, 0, TAU);
    g.fill();
  }
  g.restore();
  bell();
  g.strokeStyle = edge;
  g.lineWidth = line(r);
  g.stroke();
  g.save();
  g.translate(-r * 0.46, -r * 0.6);
  g.rotate(0.7);
  gleam(g, 0, 0, r * 0.075, r * 0.2, 0);
  g.restore();
  drawCuteFace(g, r, 0, -r * 0.26, r * 0.25, 1.02, worried ? 'o' : 'smile', 'rgba(255,120,150,0.6)');
}

/* ------------------------------------------------------------------ */
/* Hot-air balloon with a teddy aboard                                 */
/* ------------------------------------------------------------------ */

export const HOT_AIRS: readonly (readonly string[])[] = [
  ['#ff7a7a', '#ffd45c', '#7ee0c3', '#8fd0ff', '#b99cff'],
  ['#ff9ec7', '#fff6e6', '#ff9ec7', '#fff6e6', '#ff9ec7'],
  ['#6fb8f5', '#ffe27a', '#6fb8f5', '#ffe27a', '#6fb8f5'],
  ['#8fe0b0', '#fff6e6', '#ffb36b', '#fff6e6', '#8fe0b0'],
];
/** Where the basket's flame sits, and where the envelope's mouth is. */
export const HOT_MOUTH = 0.2;
export function renderHotAir(g: Ctx, r: number, cols: readonly string[]): void {
  const edge = '#8a5a86';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const top = -r * 1.08;
  const my = r * 0.4;
  const env = (k: number) => {
    // the edge of the envelope squeezed to fraction k of its width (k = 1: the outline)
    g.moveTo(0, top);
    g.bezierCurveTo(k * r * 0.62, top, k * r * 0.86, -r * 0.62, k * r * 0.8, -r * 0.28);
    g.bezierCurveTo(k * r * 0.74, r * 0.06, k * r * 0.3, r * 0.22, k * r * 0.17, my);
  };
  // ropes
  g.strokeStyle = '#8a6a4a';
  g.lineWidth = Math.max(1, r * 0.028);
  g.beginPath();
  for (const s of [-1, 1]) { g.moveTo(s * r * 0.15, r * HOT_MOUTH); g.lineTo(s * r * 0.29, r * 0.66); }
  g.stroke();
  // teddy, peeping over the basket: a bit larger than life, so it shows up small
  g.save();
  g.translate(0, r * 1.06);
  g.scale(1.3, 1.3);
  g.translate(0, -r * 1.06);
  const ty = r * 0.62;
  for (const s of [-1, 1]) {
    g.fillStyle = '#c98f5a';
    g.strokeStyle = '#7a4a26';
    g.lineWidth = Math.max(0.9, r * 0.026);
    g.beginPath(); g.arc(s * r * 0.115, ty - r * 0.115, r * 0.06, 0, TAU); g.fill(); g.stroke();
  }
  g.beginPath(); g.arc(0, ty, r * 0.155, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#f5dcb8';
  g.beginPath(); g.ellipse(0, ty + r * 0.045, r * 0.08, r * 0.06, 0, 0, TAU); g.fill();
  g.fillStyle = INK;
  for (const [x, y, s] of [[-0.06, -0.02, 0.022], [0.06, -0.02, 0.022], [0, 0.025, 0.024]]) { g.beginPath(); g.arc(x * r, ty + y * r, Math.max(0.8, s * r), 0, TAU); g.fill(); }
  // wicker basket
  const basket = () => {
    g.beginPath();
    g.moveTo(-r * 0.27, r * 0.72); g.lineTo(r * 0.27, r * 0.72); g.lineTo(r * 0.21, r * 1.04);
    g.quadraticCurveTo(0, r * 1.08, -r * 0.21, r * 1.04); g.closePath();
  };
  basket();
  g.fillStyle = '#d29a58';
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(122,74,38,0.6)';
  g.lineWidth = Math.max(0.8, r * 0.02);
  g.beginPath();
  for (const y of [0.83, 0.93]) { g.moveTo(-r * 0.3, y * r); g.lineTo(r * 0.3, y * r); }
  for (const x of [-0.15, -0.05, 0.05, 0.15]) { g.moveTo(x * r, r * 0.72); g.lineTo(x * r * 0.85, r * 1.08); }
  g.stroke();
  g.restore();
  basket();
  g.strokeStyle = '#7a4a26';
  g.lineWidth = Math.max(1.1, r * 0.034);
  g.stroke();
  g.strokeStyle = '#7a4a26';
  g.lineWidth = r * 0.085;
  g.beginPath(); g.moveTo(-r * 0.27, r * 0.72); g.lineTo(r * 0.27, r * 0.72); g.stroke();
  g.strokeStyle = '#f0c080';
  g.lineWidth = r * 0.04;
  g.stroke();
  g.restore();
  g.save();
  g.translate(0, -r * 0.1756);
  g.scale(0.93, 0.93);
  // envelope: gores from the outside in, so the middle one sits on top
  const ks = [1, 0.6, 0.2];
  ks.forEach((k, i) => {
    for (const s of [-1, 1]) {
      g.beginPath();
      env(s * k);
      g.lineTo(0, my);
      g.closePath();
      g.fillStyle = cols[s < 0 ? i : cols.length - 1 - i];
      g.fill();
    }
    if (i) {
      g.beginPath(); env(-k); env(k);
      g.strokeStyle = 'rgba(138,90,134,0.55)';
      g.lineWidth = Math.max(0.8, r * 0.022);
      g.stroke();
    }
  });
  const outline = () => {
    g.beginPath();
    env(-1);
    g.lineTo(r * 0.17, my);
    g.bezierCurveTo(r * 0.3, r * 0.22, r * 0.74, r * 0.06, r * 0.8, -r * 0.28);
    g.bezierCurveTo(r * 0.86, -r * 0.62, r * 0.62, top, 0, top);
    g.closePath();
  };
  g.save();
  outline();
  g.clip();
  const sh = g.createRadialGradient(-r * 0.3, -r * 0.7, r * 0.05, 0, -r * 0.4, r * 0.95);
  sh.addColorStop(0, 'rgba(255,255,255,0.55)');
  sh.addColorStop(0.45, 'rgba(255,255,255,0)');
  sh.addColorStop(1, 'rgba(90,40,110,0.28)');
  g.fillStyle = sh;
  g.fillRect(-r, -r * 1.2, r * 2, r * 1.7);
  // a swag of bunting round the middle
  g.strokeStyle = '#fffdf6';
  g.lineWidth = Math.max(1.2, r * 0.05);
  g.beginPath();
  for (let i = 0; i < 5; i++) {
    const x0 = -r * 0.85 + i * r * 0.34;
    g.moveTo(x0, -r * 0.24);
    g.quadraticCurveTo(x0 + r * 0.17, -r * 0.06, x0 + r * 0.34, -r * 0.24);
  }
  g.stroke();
  g.restore();
  outline();
  g.strokeStyle = edge;
  g.lineWidth = line(r);
  g.stroke();
  g.save();
  g.translate(-r * 0.46, -r * 0.68);
  g.rotate(0.65);
  gleam(g, 0, 0, r * 0.07, r * 0.19, 0);
  g.restore();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Sleepy moon in a nightcap                                           */
/* ------------------------------------------------------------------ */

export function renderMoon(g: Ctx, r: number, worried: boolean): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const R = r * 0.93;
  const crescent = () => {
    g.beginPath();
    g.arc(0, r * 0.04, R, -1.02, 1.02, true);
    g.quadraticCurveTo(-r * 0.14, r * 0.46, -r * 0.14, r * 0.04);
    g.quadraticCurveTo(-r * 0.14, -r * 0.4, R * Math.cos(1.02), r * 0.04 - R * Math.sin(1.02));
    g.closePath();
  };
  crescent();
  const mg = g.createRadialGradient(-r * 0.55, -r * 0.25, r * 0.05, -r * 0.3, 0, r * 1.05);
  mg.addColorStop(0, '#fffde0');
  mg.addColorStop(0.5, '#ffea94');
  mg.addColorStop(1, '#f5c04e');
  g.fillStyle = mg;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(224,164,60,0.35)';
  for (const [x, y, s] of [[-0.6, 0.52, 0.09], [-0.3, 0.72, 0.06], [-0.78, -0.14, 0.05], [0.1, 0.76, 0.045]]) { g.beginPath(); g.arc(x * r, y * r, s * r, 0, TAU); g.fill(); }
  g.restore();
  crescent();
  g.strokeStyle = '#c58a1f';
  g.lineWidth = line(r);
  g.stroke();
  // face on the thick of the crescent
  const cx = -r * 0.47, cy = r * 0.08;
  if (worried) drawCuteFace(g, r, cx, cy, r * 0.17, 0.92, 'o');
  else {
    g.fillStyle = 'rgba(255,130,150,0.55)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * r * 0.27, cy + r * 0.17, r * 0.1, r * 0.06, 0, 0, TAU); g.fill(); }
    g.strokeStyle = INK;
    g.lineWidth = Math.max(1.4, r * 0.05);
    g.beginPath();
    for (const s of [-1, 1]) {
      const ex = cx + s * r * 0.17;
      g.moveTo(ex + r * 0.1 * Math.cos(0.12 * Math.PI), cy + r * 0.1 * Math.sin(0.12 * Math.PI));
      g.arc(ex, cy, r * 0.1, 0.12 * Math.PI, 0.88 * Math.PI);
    }
    g.stroke();
    g.lineWidth = Math.max(1.2, r * 0.04);
    g.beginPath();
    g.arc(cx, cy + r * 0.15, r * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  // stripy nightcap pulled over the top, flopping to the side
  const cap = () => {
    g.beginPath();
    g.moveTo(-r * 0.84, -r * 0.4);
    g.bezierCurveTo(-r * 0.74, -r * 0.96, -r * 0.22, -r * 1.22, r * 0.22, -r * 1.06);
    g.bezierCurveTo(r * 0.62, -r * 0.92, r * 0.84, -r * 0.6, r * 0.86, -r * 0.24);
    g.bezierCurveTo(r * 0.62, -r * 0.56, r * 0.3, -r * 0.68, r * 0.02, -r * 0.55);
    g.quadraticCurveTo(-r * 0.4, -r * 0.64, -r * 0.84, -r * 0.4);
    g.closePath();
  };
  cap();
  g.fillStyle = '#7f9df2';
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = '#dce6ff';
  g.lineWidth = r * 0.12;
  g.beginPath();
  for (const [x, a] of [[-0.42, -0.55], [-0.06, -0.15], [0.3, 0.35], [0.62, 0.85]]) {
    g.moveTo(x * r + Math.sin(a) * r * 0.7, -r * 0.85 - Math.cos(a) * r * 0.6);
    g.lineTo(x * r - Math.sin(a) * r * 0.7, -r * 0.85 + Math.cos(a) * r * 0.6);
  }
  g.stroke();
  const cs = g.createLinearGradient(0, -r * 1.15, 0, -r * 0.35);
  cs.addColorStop(0, 'rgba(255,255,255,0.25)');
  cs.addColorStop(1, 'rgba(50,50,140,0.28)');
  g.fillStyle = cs;
  g.fillRect(-r, -r * 1.25, r * 2, r * 1.1);
  g.restore();
  cap();
  g.strokeStyle = '#4a5fb8';
  g.lineWidth = line(r);
  g.stroke();
  // fluffy brim
  g.strokeStyle = '#4a5fb8';
  g.lineWidth = r * 0.17 + line(r);
  g.beginPath();
  g.moveTo(-r * 0.82, -r * 0.4);
  g.quadraticCurveTo(-r * 0.4, -r * 0.66, r * 0.08, -r * 0.55);
  g.stroke();
  g.strokeStyle = '#ffffff';
  g.lineWidth = r * 0.17;
  g.stroke();
}
/** The nightcap's pom-pom, which swings on its own. */
export const MOON_POM: readonly [number, number] = [0.86, -0.24];

/* ------------------------------------------------------------------ */
/* Little planet: the ring's back, the ball, and the ring's front       */
/* ------------------------------------------------------------------ */

interface World { ball: Duo; band: string; ring: Duo; moon: Duo }
export const WORLDS: readonly World[] = [
  { ball: ['#ffb878', '#b8632a'], band: '#ffd9a8', ring: ['#ffe9b0', '#b88a3a'], moon: ['#d8dcf0', '#7d86b0'] },
  { ball: ['#8fb4ff', '#4560b8'], band: '#c0d8ff', ring: ['#ffc4e0', '#b85a8c'], moon: ['#fff0b0', '#b8923a'] },
  { ball: ['#ff9cc4', '#b84a80'], band: '#ffc8e0', ring: ['#c4b0ff', '#6f56b8'], moon: ['#b8f0e0', '#3f9a82'] },
  { ball: ['#8fe0b8', '#368a66'], band: '#c4f5d8', ring: ['#ffe27a', '#b8902a'], moon: ['#ffc8b0', '#b8664a'] },
  { ball: ['#b8a0ff', '#6446b8'], band: '#d8c8ff', ring: ['#a0e8ff', '#3a86a8'], moon: ['#ffe27a', '#b8902a'] },
];
export const RING_TILT = -0.32;
export function renderRing(g: Ctx, r: number, w: World, front: boolean): void {
  g.lineCap = 'butt';
  g.save();
  g.rotate(RING_TILT);
  const arc = (k: number) => {
    g.beginPath();
    if (front) g.ellipse(0, 0, r * 1.02 * k, r * 0.27 * k, 0, 0, Math.PI);
    else g.ellipse(0, 0, r * 1.02 * k, r * 0.27 * k, 0, Math.PI, TAU);
  };
  const [fill, edge] = w.ring;
  arc(1);
  g.strokeStyle = edge;
  g.lineWidth = r * 0.17 + Math.max(2, r * 0.07);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = r * 0.17;
  g.stroke();
  arc(1.0);
  g.strokeStyle = rgba(edge, 0.45);
  g.lineWidth = Math.max(0.8, r * 0.022);
  g.stroke();
  arc(1.045);
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.lineWidth = Math.max(0.9, r * 0.03);
  g.stroke();
  g.restore();
}
export function renderPlanet(g: Ctx, r: number, w: World, worried: boolean): void {
  const [fill, edge] = w.ball;
  const R = r * 0.74;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.arc(0, 0, R, 0, TAU);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  g.save();
  g.rotate(RING_TILT);
  g.strokeStyle = w.band;
  for (const [y, h] of [[-0.62, 0.12], [-0.3, 0.09], [0.52, 0.14]]) {
    g.lineWidth = h * r;
    g.beginPath();
    g.moveTo(-R * 1.1, y * R);
    g.quadraticCurveTo(0, y * R + R * 0.26, R * 1.1, y * R);
    g.stroke();
  }
  g.restore();
  const sh = g.createRadialGradient(-R * 0.35, -R * 0.42, R * 0.05, 0, 0, R * 1.05);
  sh.addColorStop(0, 'rgba(255,255,255,0.6)');
  sh.addColorStop(0.45, 'rgba(255,255,255,0)');
  sh.addColorStop(1, rgba(edge, 0.55));
  g.fillStyle = sh;
  g.fillRect(-R, -R, R * 2, R * 2);
  g.restore();
  g.beginPath();
  g.arc(0, 0, R, 0, TAU);
  g.strokeStyle = edge;
  g.lineWidth = line(r);
  g.stroke();
  g.save();
  g.translate(-R * 0.46, -R * 0.52);
  g.rotate(0.75);
  gleam(g, 0, 0, r * 0.06, r * 0.14, 0);
  g.restore();
  drawCuteFace(g, r, r * 0.02, -r * 0.16, r * 0.2, 0.92, worried ? 'o' : 'smile');
}
