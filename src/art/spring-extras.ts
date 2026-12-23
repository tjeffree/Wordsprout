// The spring set of extras for Bumble: a lollipop, star sunglasses, headphones, a
// watering can, a bunch of balloons, a ukulele, butterfly wings and a rocket pack.
// Drawn in Bumble's unit space (body ellipse rx 1, ry 0.92 at the origin, facing +x).

import { PETALS } from './palette';
import type { BeeMood } from './characters';
import { TAU, lin, rad, starPath, twinkle, flower, ink, tube, dot, note, heart, rim, type C } from './shapes';

const LEG = '#6f4789';
const EYES = [0.27, 0.8] as const;
const EYE_Y = -0.08;

/** One of Bumble's little arms, reaching from the body to whatever it's holding. */
function arm(ctx: C, x0: number, y0: number, x1: number, y1: number, bend: number, lw: number): void {
  ctx.strokeStyle = LEG;
  ctx.lineWidth = lw * 1.7;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2 + Math.abs(bend), x1, y1);
  ctx.stroke();
}

/* ---- swirly lollipop */
const SWIRL = ['#ff8fb8', '#ffd45c', '#8fe0b0', '#8fccff', '#c3a4ff', '#ffffff'] as const;
export function lollipop(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const a = mood === 'cheer' ? -0.5 + Math.sin(t * 7) * 0.16 : mood === 'sleepy' ? -0.12 : -0.42 + Math.sin(t * 2) * 0.05;
  const gx = mood === 'cheer' ? 0.46 : 0.3;
  const gy = 0.98;
  const len = 1.0;
  const cx = gx + Math.cos(a) * len;
  const cy = gy + Math.sin(a) * len;
  ctx.beginPath();
  ctx.moveTo(gx - Math.cos(a) * 0.14, gy - Math.sin(a) * 0.14);
  ctx.lineTo(cx, cy);
  ctx.strokeStyle = '#b9a3b8';
  ctx.lineWidth = 0.07 + lw * 1.2;
  ctx.stroke();
  ctx.strokeStyle = '#fffdf7';
  ctx.lineWidth = 0.07;
  ctx.stroke();
  const R = 0.36;
  ctx.save();
  ctx.translate(cx, cy);
  // a bow under the sweet
  ctx.save();
  ctx.rotate(a + Math.PI / 2);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, R + 0.05);
    ctx.bezierCurveTo(s * 0.1, R - 0.09, s * 0.27, R - 0.05, s * 0.23, R + 0.07);
    ctx.bezierCurveTo(s * 0.2, R + 0.17, s * 0.08, R + 0.13, 0, R + 0.05);
    ctx.closePath();
    ink(ctx, PETALS.mint.fill, PETALS.mint.stroke, lw * 0.9);
  }
  dot(ctx, 0, R + 0.05, 0.045, '#b6f2dd', PETALS.mint.stroke, lw * 0.8);
  ctx.restore();
  // swirl: curved wedges of colour turning slowly
  dot(ctx, 0, 0, R, '#ffffff');
  ctx.save();
  ctx.rotate(t * 0.5);
  const n = SWIRL.length * 2;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a0 - 0.95) * R * 0.62, Math.sin(a0 - 0.95) * R * 0.62, Math.cos(a0) * R, Math.sin(a0) * R);
    ctx.arc(0, 0, R, a0, a1);
    ctx.quadraticCurveTo(Math.cos(a1 - 0.95) * R * 0.62, Math.sin(a1 - 0.95) * R * 0.62, 0, 0);
    ctx.closePath();
    ctx.fillStyle = SWIRL[i % SWIRL.length];
    ctx.fill();
  }
  ctx.restore();
  dot(ctx, 0, 0, R, 'rgba(255,255,255,0)', '#b8508a', lw * 1.2);
  // glassy shine
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = lw * 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.76, 3.5, 4.4);
  ctx.stroke();
  dot(ctx, Math.cos(4.75) * R * 0.76, Math.sin(4.75) * R * 0.76, lw * 0.75, 'rgba(255,255,255,0.9)');
  ctx.restore();
  arm(ctx, 0.2, 0.84, gx + 0.05, gy, 0.02, lw);
  const tw = Math.max(0, Math.sin(t * 2.4));
  twinkle(ctx, cx + 0.3, cy - 0.3, 0.13 * tw, '#ffffff', tw);
}

/* ---- star sunglasses */
export function starShades(ctx: C, t: number, lw: number): void {
  const cy = EYE_Y - 0.01;
  const r = 0.33;
  // arm back to the side of the head, and the bridge
  const arms = () => {
    ctx.beginPath();
    ctx.moveTo(EYES[0] - r * 0.72, cy - 0.08);
    ctx.quadraticCurveTo(-0.08, cy - 0.14, -0.24, cy - 0.06);
    ctx.moveTo(EYES[0] + r * 0.5, cy - 0.1);
    ctx.quadraticCurveTo(0.535, cy - 0.17, EYES[1] - r * 0.5, cy - 0.1);
  };
  arms();
  ctx.strokeStyle = '#a86a10';
  ctx.lineWidth = lw * 2.4;
  ctx.stroke();
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = lw * 1.2;
  ctx.stroke();
  EYES.forEach((ex, i) => {
    const star = () => {
      ctx.beginPath();
      starPath(ctx, ex, cy, r, i ? 0.1 : -0.1, 0.62);
    };
    star();
    // a see-through sunset, so Bumble's eyes still show
    ctx.fillStyle = lin(ctx, 'shade', 0, cy - r, 0, cy + r * 0.8, [[0, 'rgba(150,90,235,0.62)'], [0.5, 'rgba(255,95,170,0.5)'], [1, 'rgba(255,190,90,0.5)']]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    // a gleam sliding across both lenses together
    const gx = ((t * 0.55) % 2.6) - 0.5;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(gx, cy + 0.4);
    ctx.lineTo(gx + 0.22, cy - 0.4);
    ctx.lineTo(gx + 0.32, cy - 0.4);
    ctx.lineTo(gx + 0.1, cy + 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    star();
    ctx.strokeStyle = '#a86a10';
    ctx.lineWidth = lw * 2.8;
    ctx.stroke();
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = lw * 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = lw * 1.1;
    ctx.beginPath();
    ctx.moveTo(ex - r * 0.4, cy - r * 0.16);
    ctx.lineTo(ex - r * 0.18, cy - r * 0.3);
    ctx.stroke();
  });
  const tw = Math.max(0, Math.sin(t * 2.1 + 0.4));
  twinkle(ctx, EYES[1] + 0.26, cy - 0.28, 0.14 * tw, '#fffbe0', tw);
}

/* ---- headphones, with notes floating off */
const NOTE_COLS = ['#8a5fd0', '#e0558f', '#3f97dc'] as const;
function floatingNotes(ctx: C, t: number, lw: number, x: number, y: number, mood: BeeMood): void {
  const speed = mood === 'sleepy' ? 0.2 : mood === 'cheer' ? 0.6 : 0.36;
  for (let k = 0; k < 3; k++) {
    const p = (t * speed + k / 3) % 1;
    ctx.save();
    ctx.globalAlpha *= Math.sin(p * Math.PI);
    note(ctx, x - p * 0.42 + Math.sin(p * 6 + k * 2) * 0.08, y - p * 0.62, 0.13 + 0.03 * (k % 2), NOTE_COLS[k], lw);
    ctx.restore();
  }
}
export function headphones(ctx: C, t: number, lw: number, mood: BeeMood): void {
  // band up over the top of the head
  const near = () => {
    ctx.beginPath();
    ctx.moveTo(-0.2, -0.16);
    ctx.bezierCurveTo(-0.32, -0.75, 0.02, -1.12, 0.42, -1.03);
  };
  const far = () => {
    ctx.beginPath();
    ctx.moveTo(0.42, -1.03);
    ctx.bezierCurveTo(0.8, -0.95, 1.03, -0.58, 1.05, -0.12);
  };
  // the far side goes down behind the head, with the other ear cup just peeping out
  ctx.save();
  ctx.beginPath();
  ctx.rect(-2, -2, 4.5, 4);
  ctx.ellipse(0, 0, 1.03, 0.95, 0, 0, TAU);
  ctx.clip('evenodd');
  ctx.beginPath();
  ctx.ellipse(1.03, -0.02, 0.13, 0.25, 0, 0, TAU);
  ink(ctx, '#ffb3d1', '#c2548a', lw * 1.1);
  far();
  ctx.strokeStyle = '#5c4cb4';
  ctx.lineWidth = 0.13 + lw * 1.2;
  ctx.stroke();
  ctx.restore();
  near();
  ctx.strokeStyle = '#5c4cb4';
  ctx.lineWidth = 0.13 + lw * 1.2;
  ctx.stroke();
  ctx.strokeStyle = '#9b86ee';
  ctx.lineWidth = 0.13;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-2, -2, 4.5, 4);
  ctx.ellipse(0, 0, 1.03, 0.95, 0, 0, TAU);
  ctx.clip('evenodd');
  far();
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 0.03;
  ctx.beginPath();
  ctx.moveTo(-0.22, -0.45);
  ctx.bezierCurveTo(-0.18, -0.82, 0.1, -1.08, 0.4, -1.04);
  ctx.stroke();
  // the ear cup thumps gently to the beat
  const beat = 1 + 0.05 * Math.max(0, Math.sin(t * (mood === 'cheer' ? 12 : 6)));
  ctx.save();
  ctx.translate(-0.17, 0.02);
  ctx.scale(beat, beat);
  ctx.beginPath();
  ctx.ellipse(0.03, 0, 0.235, 0.29, 0, 0, TAU);
  ink(ctx, '#ffb3d1', '#c2548a', lw * 1.1);
  ctx.beginPath();
  ctx.ellipse(-0.03, 0, 0.215, 0.27, 0, 0, TAU);
  ink(ctx, rad(ctx, 'cup', -0.1, -0.1, 0.02, -0.03, 0, 0.28, [[0, '#cfc2ff'], [0.55, '#9b86ee'], [1, '#6f5bd0']]), '#5c4cb4', lw * 1.1);
  ctx.beginPath();
  heart(ctx, -0.03, 0.0, 0.1);
  ink(ctx, '#ffe680', '#b5791a', lw * 0.8);
  ctx.beginPath();
  ctx.ellipse(-0.13, -0.15, 0.035, 0.06, 0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();
  ctx.restore();
  floatingNotes(ctx, t, lw, -1.02, -0.5, mood);
}

/* ---- watering can, always sprinkling a little */
export function wateringCan(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const tip = (mood === 'cheer' ? 0.42 : mood === 'sleepy' ? 0.12 : 0.27) + Math.sin(t * 1.8) * 0.05;
  const cx = 0.97;
  const cy = 0.88;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tip);
  // where the rose (the sprinkly end) is, for the drops
  const rx = 0.63;
  const ry = -0.18;
  // handle
  ctx.beginPath();
  ctx.moveTo(-0.2, -0.17);
  ctx.bezierCurveTo(-0.52, -0.3, -0.52, 0.18, -0.2, 0.13);
  ctx.strokeStyle = '#2f8a80';
  ctx.lineWidth = 0.055 + lw * 1.2;
  ctx.stroke();
  ctx.strokeStyle = '#8fe8d8';
  ctx.lineWidth = 0.055;
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(0.17, 0.12);
  ctx.quadraticCurveTo(0.42, 0.06, rx - 0.07, ry - 0.02);
  ctx.lineTo(rx + 0.01, ry + 0.06);
  ctx.quadraticCurveTo(0.5, 0.2, 0.17, 0.2);
  ctx.closePath();
  ink(ctx, '#5fd0c0', '#2f8a80', lw);
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(-0.75);
  ctx.beginPath();
  ctx.moveTo(-0.05, -0.05);
  ctx.lineTo(0.05, -0.14);
  ctx.lineTo(0.05, 0.14);
  ctx.lineTo(-0.05, 0.05);
  ctx.closePath();
  ink(ctx, PETALS.butter.fill, '#b5791a', lw * 0.9);
  ctx.beginPath();
  ctx.ellipse(0.06, 0, 0.045, 0.14, 0, 0, TAU);
  ink(ctx, '#fff0b0', '#b5791a', lw * 0.8);
  ctx.restore();
  // can
  ctx.beginPath();
  ctx.moveTo(-0.21, -0.2);
  ctx.lineTo(-0.24, 0.22);
  ctx.quadraticCurveTo(0, 0.31, 0.24, 0.22);
  ctx.lineTo(0.21, -0.2);
  ctx.closePath();
  ink(ctx, lin(ctx, 'can', -0.24, 0, 0.24, 0, [[0, '#b8f5ea'], [0.4, '#74dccc'], [1, '#3fae9f']]), '#2f8a80', lw * 1.1);
  ctx.beginPath();
  ctx.ellipse(0, -0.2, 0.21, 0.06, 0, 0, TAU);
  ink(ctx, '#7cc4ff', '#2f8a80', lw);
  flower(ctx, 0, 0.04, 0.13, 0.3, PETALS.pink, 5, lw * 0.9);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = lw * 1.1;
  ctx.beginPath();
  ctx.moveTo(-0.16, -0.08);
  ctx.lineTo(-0.175, 0.13);
  ctx.stroke();
  ctx.restore();
  // drops arcing out of the rose and falling (drawn upright, so they always fall down)
  const wx = cx + Math.cos(tip) * (rx + 0.06) - Math.sin(tip) * (ry - 0.03);
  const wy = cy + Math.sin(tip) * (rx + 0.06) + Math.cos(tip) * (ry - 0.03);
  const n = mood === 'sleepy' ? 2 : 6;
  for (let k = 0; k < n; k++) {
    const p = (t * 1.1 + k / n) % 1;
    const x = wx + p * (0.1 + 0.06 * (k % 3)) + (k % 3) * 0.045 - 0.03;
    const y = wy + p * p * 0.62 - p * 0.05 + 0.03;
    const s = 0.045 * (1 - p * 0.25);
    ctx.save();
    ctx.globalAlpha *= Math.min(1, (1 - p) * 2.4);
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.8);
    ctx.bezierCurveTo(x + s * 0.4, y - s * 0.8, x + s, y - s * 0.3, x + s, y + s * 0.2);
    ctx.arc(x, y + s * 0.2, s, 0, Math.PI);
    ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.4, y - s * 0.8, x, y - s * 1.8);
    ctx.closePath();
    ink(ctx, '#9fdcff', '#4f93c9', lw * 0.6);
    ctx.restore();
  }
  arm(ctx, 0.42, 0.8, 0.72, 0.83, 0.03, lw);
}

/* ---- a bunch of balloons tied to Bumble's back */
/** [x, y, size, colour, outline, bob phase], back to front. */
const BUNCH = [
  [-1.0, -1.62, 0.3, '#ffd45c', '#c99a22', 0.8],
  [-1.72, -1.02, 0.29, '#8fd0ff', '#4487c0', 2.1],
  [-1.42, -1.42, 0.33, '#ff8fa6', '#c4525a', 0],
] as const;
export function balloonBunch(ctx: C, t: number, lw: number): void {
  const [ax, ay] = rim(-2.55, 0.94);
  const at = (b: (typeof BUNCH)[number]) => [b[0] + Math.sin(t * 1.3 + b[5]) * 0.055, b[1] + Math.sin(t * 1.9 + b[5]) * 0.045] as const;
  ctx.strokeStyle = 'rgba(122,96,140,0.9)';
  ctx.lineWidth = lw * 0.8;
  ctx.beginPath();
  for (const b of BUNCH) {
    const [x, y] = at(b);
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + x) / 2 + 0.1, (ay + y) / 2 + 0.15, x, y + b[2] * 1.1);
  }
  ctx.stroke();
  for (const b of BUNCH) {
    const [x, y] = at(b);
    const [, , s, fill, edge] = b;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18 + Math.sin(t * 1.3 + b[5]) * 0.08);
    ctx.scale(s, s);
    const l = lw / s;
    ctx.beginPath();
    ctx.moveTo(-0.1, 1.17);
    ctx.lineTo(0, 1.0);
    ctx.lineTo(0.1, 1.17);
    ctx.closePath();
    ink(ctx, fill, edge, l * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(0.6, -1, 0.94, -0.55, 0.9, -0.08);
    ctx.bezierCurveTo(0.86, 0.45, 0.42, 0.95, 0, 1.03);
    ctx.bezierCurveTo(-0.42, 0.95, -0.86, 0.45, -0.9, -0.08);
    ctx.bezierCurveTo(-0.94, -0.55, -0.6, -1, 0, -1);
    ctx.closePath();
    ink(ctx, fill, edge, l * 1.1);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = rad(ctx, 'bunch', -0.3, -0.42, 0.05, 0, 0, 1.1, [[0, 'rgba(255,255,255,0.6)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(90,40,110,0.25)']]);
    ctx.fillRect(-1, -1, 2, 2.1);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(-0.42, -0.42, 0.11, 0.25, 0.55, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.restore();
  }
}
/** The ribbon knot that holds the balloons, on top of Bumble's back. */
export function balloonKnot(ctx: C, lw: number): void {
  const [x, y] = rim(-2.55, 0.94);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + s * 0.06, y - 0.16, x + s * 0.24, y - 0.12, x + s * 0.2, y);
    ctx.bezierCurveTo(x + s * 0.18, y + 0.1, x + s * 0.06, y + 0.08, x, y);
    ctx.closePath();
    ink(ctx, PETALS.pink.fill, PETALS.pink.stroke, lw * 0.9);
  }
  dot(ctx, x, y, 0.05, '#ffd0e4', PETALS.pink.stroke, lw * 0.9);
}

/* ---- ukulele */
export function ukulele(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const strum = mood === 'sleepy' ? Math.sin(t * 1.5) * 0.3 : Math.sin(t * (mood === 'cheer' ? 14 : 7));
  floatingNotes(ctx, t, lw, 1.32, 0.42, mood);
  ctx.save();
  ctx.translate(0.24, 0.8);
  ctx.rotate(0.17 + Math.sin(t * 2.4) * 0.03);
  ctx.scale(0.93, 0.93);
  // neck and head, off to the left
  ctx.beginPath();
  ctx.roundRect(-1.0, -0.055, 0.85, 0.11, 0.02);
  ink(ctx, '#9a5f34', '#5e351a', lw);
  ctx.beginPath();
  ctx.moveTo(-0.98, -0.07);
  ctx.lineTo(-1.22, -0.11);
  ctx.quadraticCurveTo(-1.27, 0, -1.22, 0.11);
  ctx.lineTo(-0.98, 0.07);
  ctx.closePath();
  ink(ctx, '#7a4524', '#5e351a', lw);
  for (const x of [-1.17, -1.06]) for (const s of [-1, 1]) dot(ctx, x, s * 0.13, 0.028, '#fff3d6', '#5e351a', lw * 0.6);
  // body: two rounded bouts
  ctx.beginPath();
  ctx.moveTo(-0.24, 0);
  ctx.bezierCurveTo(-0.26, -0.24, 0.02, -0.25, 0.1, -0.15);
  ctx.bezierCurveTo(0.2, -0.32, 0.55, -0.27, 0.55, 0);
  ctx.bezierCurveTo(0.55, 0.27, 0.2, 0.32, 0.1, 0.15);
  ctx.bezierCurveTo(0.02, 0.25, -0.26, 0.24, -0.24, 0);
  ctx.closePath();
  ink(ctx, rad(ctx, 'uke', 0.05, -0.12, 0.02, 0.15, 0, 0.45, [[0, '#ffd9a0'], [0.5, '#f2a65a'], [1, '#cf7430']]), '#7a3f18', lw * 1.15);
  dot(ctx, 0.08, 0, 0.085, '#5e351a', '#ffe9c4', lw * 0.8);
  ctx.beginPath();
  ctx.roundRect(0.33, -0.09, 0.055, 0.18, 0.015);
  ctx.fillStyle = '#5e351a';
  ctx.fill();
  // strings, shivering as they're strummed
  ctx.strokeStyle = 'rgba(255,253,240,0.95)';
  ctx.lineWidth = lw * 0.4;
  ctx.beginPath();
  for (const y of [-0.03, 0, 0.03]) {
    ctx.moveTo(-1.0, y);
    ctx.quadraticCurveTo(0.05, y + Math.sin(t * 40 + y * 90) * 0.012, 0.36, y);
  }
  ctx.stroke();
  flower(ctx, 0.43, 0.13, 0.075, 0.2, PETALS.white, 5, lw * 0.7);
  ctx.restore();
  // arms: one on the neck, one strumming
  arm(ctx, -0.32, 0.78, -0.42, 0.69, -0.03, lw);
  arm(ctx, 0.52, 0.72, 0.36, 0.82 + strum * 0.07, 0.07, lw);
}

/* ---- big butterfly wings, opening and closing behind Bumble */
export function butterflyWings(ctx: C, t: number, lw: number, mood: BeeMood = 'idle'): void {
  const flap = Math.sin(t * (mood === 'cheer' ? 9 : mood === 'sleepy' ? 1.3 : 3.2));
  const open = 0.88 + 0.12 * flap;
  ctx.save();
  ctx.translate(-0.3, -0.42);
  ctx.rotate(-0.06 * flap);
  ctx.scale(open, 1);
  const wing = (upper: boolean) => {
    ctx.beginPath();
    if (upper) {
      ctx.moveTo(0.05, 0.05);
      ctx.bezierCurveTo(-0.1, -0.7, -0.55, -1.45, -1.15, -1.4);
      ctx.bezierCurveTo(-1.62, -1.36, -1.66, -0.75, -1.4, -0.35);
      ctx.bezierCurveTo(-1.2, -0.02, -0.6, 0.22, 0.05, 0.05);
    } else {
      ctx.moveTo(0.05, 0.05);
      ctx.bezierCurveTo(-0.5, -0.05, -1.25, -0.1, -1.38, 0.35);
      ctx.bezierCurveTo(-1.46, 0.72, -1.2, 0.86, -1.08, 1.12);
      ctx.bezierCurveTo(-0.98, 1.32, -0.72, 1.25, -0.6, 1.0);
      ctx.bezierCurveTo(-0.45, 0.72, -0.1, 0.5, 0.05, 0.05);
    }
    ctx.closePath();
  };
  for (const upper of [false, true]) {
    wing(upper);
    ctx.fillStyle = upper
      ? rad(ctx, 'bw-up', 0, 0, 0.1, -0.35, -0.35, 1.45, [[0, '#fff0b8'], [0.3, '#ffb0d6'], [0.62, '#c78bff'], [1, '#6f8dff']])
      : rad(ctx, 'bw-lo', 0, 0, 0.1, -0.35, 0.3, 1.2, [[0, '#fff0b8'], [0.35, '#ffc27a'], [0.7, '#ff8fc0'], [1, '#c072f0']]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    // dark velvety border, scalloped by pale spots
    ctx.strokeStyle = '#5a3f9e';
    ctx.lineWidth = 0.24;
    wing(upper);
    ctx.stroke();
    // veins fanning out from the shoulder
    ctx.strokeStyle = 'rgba(90,63,158,0.6)';
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    for (const [x, y] of upper ? [[-0.72, -1.3], [-1.2, -1.15], [-1.4, -0.7], [-1.15, -0.2]] : [[-1.25, 0.2], [-1.2, 0.62], [-0.85, 1.05]]) {
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(x * 0.45, y * 0.35, x, y);
    }
    ctx.stroke();
    ctx.restore();
    // pale spots round the border
    for (const [x, y, r] of upper
      ? [[-1.0, -1.33, 0.045], [-1.24, -1.28, 0.055], [-1.43, -1.1, 0.055], [-1.5, -0.86, 0.05], [-1.46, -0.61, 0.045]]
      : [[-1.31, 0.33, 0.045], [-1.31, 0.55, 0.05], [-1.16, 0.79, 0.045], [-1.0, 1.05, 0.05], [-0.81, 1.12, 0.045]]) dot(ctx, x, y, r, '#fff6d8');
    // an eye spot
    if (upper) {
      dot(ctx, -0.98, -0.82, 0.19, '#ffe27a', '#5a3f9e', lw * 0.8);
      dot(ctx, -0.98, -0.82, 0.115, '#5f9dff');
      dot(ctx, -1.02, -0.87, 0.04, '#ffffff');
    } else {
      dot(ctx, -0.84, 0.48, 0.14, '#ffe27a', '#5a3f9e', lw * 0.8);
      dot(ctx, -0.84, 0.48, 0.08, '#ff6f9e');
      dot(ctx, -0.87, 0.45, 0.028, '#ffffff');
    }
    wing(upper);
    ctx.strokeStyle = '#432c80';
    ctx.lineWidth = lw * 1.1;
    ctx.stroke();
  }
  ctx.restore();
  // a dusting of sparkles falling off
  for (let k = 0; k < 4; k++) {
    const p = (t * 0.4 + k / 4) % 1;
    twinkle(ctx, -0.95 - 0.28 * (k % 3) + Math.sin(t + k) * 0.05, -0.75 + k * 0.32 + p * 0.5, 0.1 * (1 - p * 0.5), k % 2 ? '#fff3a8' : '#ffd0f0', Math.sin(p * Math.PI));
  }
}

/* ---- rocket pack */
export function rocketPack(ctx: C, t: number, lw: number, mood: BeeMood = 'idle'): void {
  // strap over the shoulder
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(-0.98, -0.58);
  ctx.quadraticCurveTo(-0.86, -0.95, -0.56, -0.8);
  ctx.strokeStyle = '#3f5aa0';
  ctx.lineWidth = 0.085 + lw * 1.1;
  ctx.stroke();
  ctx.strokeStyle = '#7f9ff0';
  ctx.lineWidth = 0.085;
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.save();
  ctx.translate(-1.2, -0.3 + Math.sin(t * 23) * 0.008);
  ctx.rotate(0.3);
  const power = mood === 'cheer' ? 1.45 : mood === 'sleepy' ? 0.4 : 1;
  // puffs of smoke
  for (let k = 0; k < 4; k++) {
    const p = (t * 1.1 + k / 4) % 1;
    ctx.save();
    ctx.globalAlpha *= (1 - p) * 0.75 * Math.min(1, power);
    dot(ctx, Math.sin(k * 2.3) * 0.1 * p - p * 0.12, 0.85 + p * 0.55, 0.07 + p * 0.1, '#ffffff', 'rgba(150,170,210,0.6)', lw * 0.6);
    ctx.restore();
  }
  // flame
  const fl = power * (0.9 + 0.1 * Math.sin(t * 31) + 0.08 * Math.sin(t * 19));
  for (const [w, len, col] of [[0.17, 0.62, '#ff7a2a'], [0.115, 0.43, '#ffd23f'], [0.06, 0.25, '#fffbe0']] as const) {
    const l = len * fl;
    ctx.beginPath();
    ctx.moveTo(-w, 0.56);
    ctx.bezierCurveTo(-w * 1.25, 0.56 + l * 0.45, -w * 0.25, 0.56 + l * 0.7, Math.sin(t * 17) * 0.03, 0.56 + l);
    ctx.bezierCurveTo(w * 0.25, 0.56 + l * 0.7, w * 1.25, 0.56 + l * 0.45, w, 0.56);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    if (w > 0.15) { ctx.strokeStyle = '#d8501a'; ctx.lineWidth = lw * 0.9; ctx.stroke(); }
  }
  // fins
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 0.22, 0.05);
    ctx.quadraticCurveTo(s * 0.5, 0.18, s * 0.46, 0.62);
    ctx.quadraticCurveTo(s * 0.36, 0.44, s * 0.2, 0.44);
    ctx.closePath();
    ink(ctx, '#ff6b6b', '#b0364a', lw * 1.1);
  }
  // nozzle
  ctx.beginPath();
  ctx.moveTo(-0.14, 0.42);
  ctx.lineTo(-0.2, 0.58);
  ctx.quadraticCurveTo(0, 0.63, 0.2, 0.58);
  ctx.lineTo(0.14, 0.42);
  ctx.closePath();
  ink(ctx, '#9aa6c8', '#4d5a85', lw);
  // body
  const hull = () => {
    ctx.beginPath();
    ctx.moveTo(0, -0.84);
    ctx.bezierCurveTo(0.24, -0.66, 0.33, -0.34, 0.29, 0.05);
    ctx.quadraticCurveTo(0.27, 0.3, 0.18, 0.46);
    ctx.lineTo(-0.18, 0.46);
    ctx.quadraticCurveTo(-0.27, 0.3, -0.29, 0.05);
    ctx.bezierCurveTo(-0.33, -0.34, -0.24, -0.66, 0, -0.84);
    ctx.closePath();
  };
  hull();
  ctx.fillStyle = lin(ctx, 'rocket', -0.3, 0, 0.3, 0, [[0, '#ffffff'], [0.5, '#eef3ff'], [1, '#b7c6e8']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // red nose cone and a band
  ctx.beginPath();
  ctx.moveTo(-0.4, -0.9);
  ctx.lineTo(0.4, -0.9);
  ctx.lineTo(0.4, -0.48);
  ctx.quadraticCurveTo(0, -0.39, -0.4, -0.48);
  ctx.closePath();
  ink(ctx, lin(ctx, 'rocket-nose', -0.2, 0, 0.25, 0, [[0, '#ff9a9a'], [0.5, '#ff6b6b'], [1, '#d2445a']]), '#b0364a', lw * 0.9);
  ctx.beginPath();
  ctx.moveTo(-0.4, 0.2);
  ctx.quadraticCurveTo(0, 0.29, 0.4, 0.2);
  ctx.strokeStyle = '#ffd45c';
  ctx.lineWidth = 0.09;
  ctx.stroke();
  ctx.restore();
  hull();
  ctx.strokeStyle = '#4d5a85';
  ctx.lineWidth = lw * 1.2;
  ctx.stroke();
  // porthole
  dot(ctx, 0, -0.12, 0.155, '#ffd45c', '#b5791a', lw * 0.9);
  dot(ctx, 0, -0.12, 0.105, '#7cc4ff', '#2f6fa8', lw * 0.8);
  ctx.beginPath();
  ctx.arc(0, -0.12, 0.065, 3.4, 4.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = lw * 0.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.12, -0.6);
  ctx.quadraticCurveTo(-0.07, -0.67, -0.03, -0.7);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();
  ctx.restore();
}
/** The rocket pack's front strap, down the yellow gap between Bumble's stripes. */
export function rocketStraps(ctx: C, lw: number): void {
  const strap = () => tube(ctx, [-0.58, -0.76, -0.38, -0.27, -0.36, 0.25, -0.56, 0.74], () => 0.043, 14);
  strap();
  ink(ctx, '#7f9ff0', '#3f5aa0', lw * 0.8);
  // star buckle
  ctx.beginPath();
  starPath(ctx, -0.41, -0.02, 0.13, 0.1, 0.52);
  ink(ctx, '#ffe066', '#b5791a', lw * 0.9);
}
