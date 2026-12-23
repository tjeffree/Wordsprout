// Bumble's little friends: tiny flying companions that tag along behind Bumble.
// Each is drawn in its own unit space (body about 1 unit from the middle to the edge,
// facing +x), small and simple enough to read at about a third of Bumble's size.

import { INK } from './palette';
import type { BeeMood } from './characters';
import { TAU, lin, rad, ink, tube, dot, heart, note, twinkle, leaf, type C } from './shapes';

export type FriendId = 'none' | 'ladybird' | 'babybee' | 'snail' | 'robin' | 'hedgehog' | 'firefly' | 'kitten' | 'dragon';
export const FRIENDS: readonly FriendId[] = ['none', 'ladybird', 'babybee', 'snail', 'robin', 'hedgehog', 'firefly', 'kitten', 'dragon'];

export interface FriendOpts {
  kind: FriendId;
  x: number;
  y: number;
  /** About how wide and tall the friend is, in pixels. */
  size: number;
  time: number;
  mood?: BeeMood;
  facing?: 1 | -1;
  tilt?: number;
}

export function drawFriend(ctx: C, o: FriendOpts): void {
  if (o.kind === 'none') return;
  const R = o.size / 2;
  const t = o.time;
  const mood = o.mood ?? 'idle';
  const lw = Math.max(0.07, 1.3 / R);
  ctx.save();
  ctx.translate(o.x, o.y + Math.sin(t * 2.9 + 1) * R * 0.08);
  if (o.tilt) ctx.rotate(o.tilt);
  ctx.scale((o.facing ?? 1) * R, R);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  switch (o.kind) {
    case 'ladybird': ladybird(ctx, t, lw, mood); break;
    case 'babybee': babyBee(ctx, t, lw, mood); break;
    case 'snail': snail(ctx, t, lw, mood); break;
    case 'robin': robin(ctx, t, lw, mood); break;
    case 'hedgehog': hedgehog(ctx, t, lw, mood); break;
    case 'firefly': firefly(ctx, t, lw, mood); break;
    case 'kitten': kitten(ctx, t, lw, mood); break;
    case 'dragon': dragon(ctx, t, lw, mood); break;
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Big shiny eyes (curved and happy when Bumble's happy), rosy cheeks, and a smile. */
function face(ctx: C, t: number, lw: number, mood: BeeMood, cx: number, cy: number, gap: number, s: number, smile = true, ph = 0): void {
  const bp = (t + ph) % 3.9;
  const shut = mood === 'sleepy' || bp < 0.14;
  const glad = mood === 'happy' || mood === 'cheer';
  ctx.fillStyle = 'rgba(255,120,150,0.55)';
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + d * (gap + s * 0.75), cy + s * 1.15, s * 0.62, s * 0.4, 0, 0, TAU);
    ctx.fill();
  }
  for (const d of [-1, 1]) {
    const ex = cx + d * gap;
    if (glad || shut) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 1.3;
      ctx.beginPath();
      if (glad) ctx.arc(ex, cy + s * 0.35, s * 0.72, Math.PI * 1.1, Math.PI * 1.9);
      else ctx.arc(ex, cy - s * 0.2, s * 0.72, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      continue;
    }
    ctx.beginPath();
    ctx.ellipse(ex, cy, s * 0.8, s, 0, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
    dot(ctx, ex - s * 0.22, cy - s * 0.36, s * 0.33, '#ffffff');
    dot(ctx, ex + s * 0.27, cy + s * 0.36, s * 0.15, '#ffffff');
  }
  if (!smile) return;
  const my = cy + s * 1.15;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.95;
  ctx.beginPath();
  if (mood === 'oops') {
    ctx.ellipse(cx, my + s * 0.25, s * 0.25, s * 0.32, 0, 0, TAU);
    ctx.fillStyle = '#b8435f';
    ctx.fill();
    ctx.stroke();
  } else if (glad) {
    ctx.moveTo(cx - s * 0.5, my);
    ctx.quadraticCurveTo(cx, my + s * 0.12, cx + s * 0.5, my);
    ctx.quadraticCurveTo(cx + s * 0.35, my + s * 0.85, cx, my + s * 0.85);
    ctx.quadraticCurveTo(cx - s * 0.35, my + s * 0.85, cx - s * 0.5, my);
    ctx.closePath();
    ctx.fillStyle = '#c94a68';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.moveTo(cx - s * 0.42, my);
    ctx.quadraticCurveTo(cx, my + s * 0.55, cx + s * 0.42, my);
    ctx.stroke();
  }
}

/** A small worried 'o' of a mouth. */
function oh(ctx: C, x: number, y: number, lw: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, 0.045, 0.055, 0, 0, TAU);
  ink(ctx, '#b8435f', INK, lw * 0.8);
}

/** See-through insect wings, buzzing at the shoulder (x, y). */
function buzzWings(ctx: C, t: number, lw: number, x: number, y: number, len: number, mood: BeeMood): void {
  const flap = mood === 'sleepy' ? Math.sin(t * 9) * 0.3 : Math.sin(t * 47);
  for (const [base, k] of [[-1.0, 0.86], [-0.45, 1]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(base + flap * 0.26 * k);
    ctx.beginPath();
    ctx.ellipse(0, -len * k * 0.5, len * 0.31, len * k * 0.52, 0, 0, TAU);
    ink(ctx, 'rgba(226,240,255,0.78)', 'rgba(110,145,205,0.9)', lw * 0.8);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    ctx.moveTo(-len * 0.1, -len * k * 0.3);
    ctx.quadraticCurveTo(-len * 0.15, -len * k * 0.6, -len * 0.05, -len * k * 0.82);
    ctx.stroke();
    ctx.restore();
  }
}

/** A curly feeler with a bobble. */
function feeler(ctx: C, lw: number, x0: number, y0: number, x1: number, y1: number, line: string, tip: string): void {
  ctx.strokeStyle = line;
  ctx.lineWidth = lw * 1.1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.1, y1, x1, y1);
  ctx.stroke();
  dot(ctx, x1, y1, 0.09, tip, line, lw * 0.8);
}

/* ------------------------------------------------------------------ */
/* The friends                                                         */
/* ------------------------------------------------------------------ */

function ladybird(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const line = '#8a1f3a';
  buzzWings(ctx, t, lw, -0.3, -0.55, 0.85, mood);
  // legs
  ctx.strokeStyle = '#4a3560';
  ctx.lineWidth = lw * 1.4;
  ctx.beginPath();
  for (const [i, x] of [-0.55, -0.2, 0.15].entries()) {
    const k = Math.sin(t * 5 + i) * 0.04;
    ctx.moveTo(x, 0.5);
    ctx.lineTo(x - 0.06 + k, 0.78);
  }
  ctx.stroke();
  // head
  const wob = Math.sin(t * 2.4) * 0.04;
  feeler(ctx, lw, 0.45, -0.5, 0.42 + wob, -1.02, '#4a3560', '#ffb347');
  feeler(ctx, lw, 0.72, -0.45, 0.98 - wob, -0.88, '#4a3560', '#ffb347');
  ctx.beginPath();
  ctx.ellipse(0.52, 0.0, 0.5, 0.52, 0, 0, TAU);
  ink(ctx, rad(ctx, 'lb-head', 0.4, -0.2, 0.05, 0.52, 0, 0.55, [[0, '#ffe9cf'], [1, '#f7c99a']]), '#a8683a', lw);
  face(ctx, t, lw, mood, 0.62, -0.02, 0.2, 0.135, true, 0.7);
  // spotty shell, covering the back of the head like a hood
  const shell = () => {
    ctx.beginPath();
    ctx.moveTo(0.42, -0.62);
    ctx.bezierCurveTo(0.05, -1.0, -0.98, -0.78, -0.98, 0.12);
    ctx.bezierCurveTo(-0.98, 0.5, -0.7, 0.62, -0.3, 0.62);
    ctx.lineTo(0.22, 0.6);
    ctx.bezierCurveTo(0.06, 0.2, 0.1, -0.28, 0.42, -0.62);
    ctx.closePath();
  };
  shell();
  ctx.fillStyle = rad(ctx, 'lb-shell', -0.4, -0.4, 0.05, -0.3, 0, 0.95, [[0, '#ff9a8a'], [0.4, '#ff5548'], [1, '#d62a42']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (const [x, y, r] of [[-0.18, -0.42, 0.15], [-0.62, -0.18, 0.17], [-0.2, 0.12, 0.16], [-0.62, 0.36, 0.13], [0.2, -0.66, 0.12]]) dot(ctx, x, y, r, '#4a2a4e');
  ctx.restore();
  shell();
  ctx.strokeStyle = line;
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-0.5, -0.5, 0.15, 0.07, -0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();
}

function babyBee(ctx: C, t: number, lw: number, mood: BeeMood): void {
  buzzWings(ctx, t, lw, -0.35, -0.5, 0.8, mood);
  const wob = Math.sin(t * 2.6) * 0.04;
  feeler(ctx, lw, 0.1, -0.66, 0.02 + wob, -1.05, '#6f4789', '#ffb347');
  feeler(ctx, lw, 0.42, -0.62, 0.68 - wob, -0.98, '#6f4789', '#ffb347');
  // tiny stinger, then a round body with one stripe
  ctx.beginPath();
  ctx.moveTo(-0.78, 0.08);
  ctx.lineTo(-1.02, 0.18);
  ctx.lineTo(-0.76, 0.3);
  ctx.closePath();
  ctx.fillStyle = '#6f4789';
  ctx.fill();
  const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, 0.84, 0.76, 0, 0, TAU); };
  body();
  ctx.fillStyle = rad(ctx, 'bb-body', -0.25, -0.35, 0.05, 0, 0, 0.95, [[0, '#fffbd0'], [0.5, '#ffe37a'], [1, '#f7bf4a']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#9a6ab8';
  ctx.lineWidth = 0.24;
  ctx.beginPath();
  ctx.moveTo(-0.5, -0.9);
  ctx.quadraticCurveTo(-0.28, 0, -0.5, 0.9);
  ctx.stroke();
  ctx.restore();
  body();
  ctx.strokeStyle = '#c58a1f';
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  // one curl of baby hair
  ctx.beginPath();
  ctx.moveTo(0.24, -0.7);
  ctx.bezierCurveTo(0.2, -0.98, 0.5, -0.98, 0.44, -0.8);
  ctx.bezierCurveTo(0.42, -0.72, 0.3, -0.76, 0.35, -0.84);
  ctx.strokeStyle = '#c58a1f';
  ctx.stroke();
  face(ctx, t, lw, mood, 0.36, -0.1, 0.25, 0.165, false, 1.9);
  // a dummy, wiggling as it's sucked
  const suck = Math.sin(t * 6) * (mood === 'sleepy' ? 0.02 : 0.035);
  ctx.save();
  ctx.translate(0.37, 0.24);
  ctx.scale(1 + suck, 1 - suck);
  ctx.beginPath();
  ctx.arc(0, 0.13, 0.1, 0, TAU);
  ctx.strokeStyle = '#4487c0';
  ctx.lineWidth = lw * 1.7;
  ctx.stroke();
  ctx.strokeStyle = '#b8e2ff';
  ctx.lineWidth = lw * 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.2, 0.125, 0, 0, TAU);
  ink(ctx, '#8fd0ff', '#4487c0', lw);
  dot(ctx, 0, 0, 0.055, '#ffffff', '#4487c0', lw * 0.7);
  ctx.restore();
}

function snail(ctx: C, t: number, lw: number, mood: BeeMood): void {
  // riding on a little cloud
  const line = '#b08a4a';
  const stretch = Math.sin(t * 1.6) * 0.03;
  // body and neck
  tube(ctx, [-0.95, 0.42, -0.2, 0.46, 0.5, 0.5, 0.58 + stretch, -0.18], (u) => (0.07 + 0.15 * Math.sin(Math.PI * Math.min(0.62, u * 0.8))) * Math.sqrt(1 - Math.max(0, 1 - u / 0.12) ** 2), 32);
  ink(ctx, lin(ctx, 'sn-body', 0, -0.3, 0, 0.6, [[0, '#ffefc0'], [1, '#f0c878']]), line, lw);
  // eyes on stalks sit above the head
  const hx = 0.62 + stretch;
  for (const [x, d] of [[hx - 0.12, -0.1], [hx + 0.16, 0.12]] as const) {
    const w = Math.sin(t * 2.2 + x * 4) * 0.03;
    ctx.beginPath();
    ctx.moveTo(x, -0.3);
    ctx.quadraticCurveTo(x, -0.55, x + d + w, -0.78);
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.09 + lw;
    ctx.stroke();
    ctx.strokeStyle = '#ffefc0';
    ctx.lineWidth = 0.09;
    ctx.stroke();
  }
  dot(ctx, hx, -0.14, 0.31, '#ffefc0', line, lw);
  const glad = mood === 'happy' || mood === 'cheer';
  const shut = mood === 'sleepy' || (t + 0.5) % 3.7 < 0.14;
  for (const [x, d] of [[hx - 0.12, -0.1], [hx + 0.16, 0.12]] as const) {
    const ex = x + d + Math.sin(t * 2.2 + x * 4) * 0.03;
    dot(ctx, ex, -0.82, 0.135, '#ffffff', line, lw * 0.9);
    if (glad || shut) {
      ctx.beginPath();
      if (glad) ctx.arc(ex, -0.77, 0.075, Math.PI * 1.1, Math.PI * 1.9);
      else ctx.arc(ex, -0.85, 0.075, Math.PI * 0.1, Math.PI * 0.9);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    } else {
      dot(ctx, ex + 0.02, -0.81, 0.08, INK);
      dot(ctx, ex - 0.01, -0.845, 0.03, '#ffffff');
    }
  }
  ctx.fillStyle = 'rgba(255,120,150,0.6)';
  for (const x of [hx - 0.16, hx + 0.2]) { ctx.beginPath(); ctx.ellipse(x, -0.08, 0.075, 0.05, 0, 0, TAU); ctx.fill(); }
  if (mood === 'oops') oh(ctx, hx + 0.03, -0.03, lw);
  else {
    ctx.beginPath();
    ctx.arc(hx + 0.03, -0.14, 0.1, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  // swirly shell
  dot(ctx, -0.26, -0.1, 0.56, '#ff9ec7');
  ctx.beginPath();
  ctx.arc(-0.26, -0.1, 0.56, 0, TAU);
  ink(ctx, rad(ctx, 'sn-shell', -0.42, -0.3, 0.03, -0.26, -0.1, 0.6, [[0, '#ffd8ea'], [0.45, '#ff9ec7'], [1, '#c98bf0']]), '#a8508f', lw * 1.1);
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const a = u * TAU * 2.1 + 0.6;
    // starts on the rim itself, so the two lines join up
    const r = 0.555 * (1 - u) ** 1.12 + 0.02;
    const x = -0.26 + Math.cos(a) * r;
    const y = -0.1 + Math.sin(a) * r;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.strokeStyle = '#a8508f';
  ctx.lineWidth = lw * 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-0.52, -0.42, 0.11, 0.055, -0.7, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  // cloud
  const bumps = [[-0.8, 0.68, 0.22], [-0.42, 0.62, 0.27], [0.05, 0.64, 0.29], [0.5, 0.63, 0.26], [0.86, 0.7, 0.2], [0.25, 0.8, 0.22], [-0.3, 0.8, 0.24]];
  ctx.beginPath();
  for (const [x, y, r] of bumps) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  ctx.strokeStyle = '#8aa6d4';
  ctx.lineWidth = lw * 2;
  ctx.stroke();
  ctx.fillStyle = lin(ctx, 'sn-cloud', 0, 0.35, 0, 1.05, [[0, '#ffffff'], [1, '#d6e6fb']]);
  ctx.fill();
}

function robin(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const line = '#6b4a30';
  const flap = Math.sin(t * (mood === 'sleepy' ? 5 : mood === 'cheer' ? 24 : 15));
  // tail
  ctx.beginPath();
  ctx.moveTo(-0.6, 0.12);
  ctx.lineTo(-1.12, -0.1);
  ctx.quadraticCurveTo(-1.2, 0.08, -1.08, 0.2);
  ctx.quadraticCurveTo(-1.1, 0.32, -0.94, 0.36);
  ctx.lineTo(-0.5, 0.4);
  ctx.closePath();
  ink(ctx, '#9a6e4a', line, lw);
  // far wing
  const wing = (k: number) => {
    ctx.save();
    ctx.translate(-0.18, -0.12);
    ctx.rotate(-0.42 - flap * 0.5 * k);
    ctx.scale(1, k);
    ctx.beginPath();
    // three rounded feathers along the trailing edge
    ctx.moveTo(0.2, 0.02);
    ctx.bezierCurveTo(0.12, -0.48, -0.3, -0.84, -0.7, -0.86);
    ctx.bezierCurveTo(-0.92, -0.86, -0.96, -0.64, -0.76, -0.56);
    ctx.bezierCurveTo(-0.92, -0.46, -0.84, -0.26, -0.64, -0.28);
    ctx.bezierCurveTo(-0.7, -0.08, -0.52, 0.02, -0.36, -0.04);
    ctx.bezierCurveTo(-0.24, 0.16, 0.08, 0.2, 0.2, 0.02);
    ctx.closePath();
    ink(ctx, lin(ctx, 'rb-wing', 0, 0, -0.6, -0.8, [[0, '#a87a54'], [1, '#7d5638']]), line, lw);
    ctx.strokeStyle = 'rgba(70,40,20,0.45)';
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    ctx.moveTo(-0.08, -0.22); ctx.quadraticCurveTo(-0.36, -0.5, -0.7, -0.58);
    ctx.moveTo(-0.08, -0.08); ctx.quadraticCurveTo(-0.32, -0.24, -0.6, -0.3);
    ctx.stroke();
    ctx.restore();
  };
  wing(0.85);
  // feet
  ctx.strokeStyle = '#8a5a2a';
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (const x of [-0.08, 0.2]) { ctx.moveTo(x, 0.66); ctx.lineTo(x - 0.06, 0.9); ctx.moveTo(x - 0.06, 0.9); ctx.lineTo(x + 0.05, 0.93); ctx.moveTo(x - 0.06, 0.9); ctx.lineTo(x - 0.16, 0.92); }
  ctx.stroke();
  // round body, white tummy and the red breast that carries on up round the face
  const body = () => { ctx.beginPath(); ctx.ellipse(0.08, 0.0, 0.76, 0.72, 0, 0, TAU); };
  body();
  ctx.fillStyle = rad(ctx, 'rb-body', -0.1, -0.35, 0.05, 0.08, 0, 0.85, [[0, '#c49a70'], [0.6, '#a87a54'], [1, '#865c3c']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(0.32, 0.62, 0.62, 0.42, -0.25, 0, TAU);
  ctx.fillStyle = '#fff6ea';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0.56, 0.02, 0.56, 0.52, 0.1, 0, TAU);
  ctx.fillStyle = rad(ctx, 'rb-red', 0.5, -0.2, 0.05, 0.56, 0.05, 0.6, [[0, '#ff9a5c'], [0.6, '#fb6a3a'], [1, '#e04a2c']]);
  ctx.fill();
  ctx.restore();
  body();
  ctx.strokeStyle = line;
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  // a little tuft
  ctx.beginPath();
  ctx.moveTo(0.02, -0.7);
  ctx.quadraticCurveTo(-0.06, -0.88, -0.02, -0.94);
  ctx.moveTo(0.1, -0.71);
  ctx.quadraticCurveTo(0.1, -0.88, 0.18, -0.92);
  ctx.stroke();
  wing(1);
  face(ctx, t, lw, mood, 0.44, -0.2, 0.23, 0.13, false, 2.6);
  // beak, singing when Bumble's happy
  const sing = mood === 'cheer' || mood === 'happy' ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
  ctx.beginPath();
  ctx.moveTo(0.33, -0.05);
  ctx.quadraticCurveTo(0.46, -0.17, 0.6, -0.03);
  ctx.quadraticCurveTo(0.47, 0.1 + sing * 0.12, 0.33, -0.05);
  ctx.closePath();
  ink(ctx, '#ffc24a', '#a86a1a', lw * 0.8);
  if (sing) note(ctx, 1.0 + Math.sin(t * 3) * 0.05, -0.75 + Math.sin(t * 4) * 0.08, 0.2, '#8a5fd0', lw);
}

function hedgehog(ctx: C, t: number, lw: number, mood: BeeMood): void {
  // floats along under a red balloon
  const sw = Math.sin(t * 1.5) * 0.08;
  ctx.beginPath();
  ctx.moveTo(-0.1, -0.05);
  ctx.quadraticCurveTo(-0.2 + sw, -0.4, -0.15 + sw, -0.62);
  ctx.strokeStyle = 'rgba(122,96,140,0.95)';
  ctx.lineWidth = lw * 0.8;
  ctx.stroke();
  ctx.save();
  ctx.translate(-0.15 + sw, -1.12);
  ctx.rotate(sw);
  ctx.beginPath();
  ctx.moveTo(-0.08, 0.57); ctx.lineTo(0, 0.46); ctx.lineTo(0.08, 0.57); ctx.closePath();
  ink(ctx, '#ff6b6b', '#b0364a', lw * 0.8);
  ctx.beginPath();
  ctx.moveTo(0, -0.48);
  ctx.bezierCurveTo(0.56, -0.48, 0.5, 0.28, 0, 0.48);
  ctx.bezierCurveTo(-0.5, 0.28, -0.56, -0.48, 0, -0.48);
  ink(ctx, rad(ctx, 'hh-balloon', -0.13, -0.2, 0.02, 0, 0, 0.55, [[0, '#ffc0c0'], [0.4, '#ff6b6b'], [1, '#d8405a']]), '#b0364a', lw);
  ctx.beginPath();
  ctx.ellipse(-0.19, -0.2, 0.05, 0.12, 0.5, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  ctx.restore();
  // dangling feet
  for (const [i, x] of [-0.35, 0.2].entries()) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 2.6 + i * 2) * 0.05, 0.84, 0.15, 0.1, 0, 0, TAU);
    ink(ctx, '#f0c79a', '#8a5a3a', lw * 0.9);
  }
  // prickles: a zigzag coat
  ctx.beginPath();
  const n = 12;
  for (let i = 0; i <= n * 2; i++) {
    const a = 1.3 + (i / (n * 2)) * 3.42;
    const r = i % 2 ? 0.98 : 0.77;
    const x = -0.12 + Math.cos(a) * r * 0.86;
    const y = 0.28 + Math.sin(a) * r * 0.68;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
  ink(ctx, rad(ctx, 'hh-coat', -0.3, 0, 0.05, -0.12, 0.28, 0.9, [[0, '#b58a68'], [0.6, '#8f6446'], [1, '#6d4830']]), '#553522', lw);
  ctx.strokeStyle = '#d9b594';
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  for (const [x, y, a] of [[-0.5, 0.2, 3.3], [-0.3, -0.02, 3.9], [-0.55, 0.45, 2.9], [-0.12, 0.08, 4.0], [-0.25, 0.3, 3.4], [-0.3, 0.55, 2.7]]) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.12);
  }
  ctx.stroke();
  // face with a pointy, twitchy nose
  const sn = Math.sin(t * 7) * 0.012;
  ctx.beginPath();
  ctx.moveTo(0.02, 0.0);
  ctx.bezierCurveTo(0.35, -0.2, 0.62, 0.0, 0.72, 0.2);
  ctx.quadraticCurveTo(0.86, 0.26, 0.96, 0.3 + sn);
  ctx.quadraticCurveTo(0.98, 0.42 + sn, 0.82, 0.46);
  ctx.bezierCurveTo(0.6, 0.86, 0.1, 0.9, -0.06, 0.62);
  ctx.quadraticCurveTo(-0.16, 0.3, 0.02, 0.0);
  ctx.closePath();
  ink(ctx, rad(ctx, 'hh-face', 0.3, 0.15, 0.05, 0.35, 0.35, 0.6, [[0, '#ffeacb'], [1, '#f0c79a']]), '#8a5a3a', lw);
  dot(ctx, 0.94, 0.33 + sn, 0.095, '#4a3040');
  dot(ctx, 0.915, 0.3 + sn, 0.03, 'rgba(255,255,255,0.85)');
  // ear
  dot(ctx, 0.06, 0.02, 0.13, '#f0c79a', '#8a5a3a', lw * 0.9);
  dot(ctx, 0.065, 0.03, 0.06, '#ffb0b8');
  face(ctx, t, lw, mood, 0.44, 0.26, 0.19, 0.115, false, 3.1);
  if (mood === 'oops') oh(ctx, 0.64, 0.54, lw);
  else {
    ctx.beginPath();
    ctx.arc(0.62, 0.45, 0.13, 0.1 * Math.PI, 0.7 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.95;
    ctx.stroke();
  }
}

function firefly(ctx: C, t: number, lw: number, mood: BeeMood): void {
  // the lamp breathes slowly; brighter when Bumble cheers
  const glow = (mood === 'sleepy' ? 0.35 : 0.65) + 0.35 * Math.sin(t * (mood === 'cheer' ? 5 : 2));
  ctx.save();
  ctx.globalAlpha *= 0.35 + 0.6 * glow;
  ctx.fillStyle = rad(ctx, 'ff-glow', -0.45, 0.32, 0.1, -0.45, 0.32, 1.35, [[0, 'rgba(255,244,140,0.95)'], [0.4, 'rgba(255,232,110,0.45)'], [1, 'rgba(255,232,110,0)']]);
  ctx.beginPath();
  ctx.arc(-0.45, 0.32, 1.35, 0, TAU);
  ctx.fill();
  ctx.restore();
  buzzWings(ctx, t, lw, -0.1, -0.35, 0.92, mood);
  const wob = Math.sin(t * 2.3) * 0.05;
  feeler(ctx, lw, 0.28, -0.62, 0.18 + wob, -1.05, '#3a3a78', '#ffe066');
  feeler(ctx, lw, 0.58, -0.56, 0.86 - wob, -0.92, '#3a3a78', '#ffe066');
  // glowing lamp of a tail, with soft bands
  ctx.save();
  ctx.translate(-0.45, 0.32);
  ctx.rotate(-0.5);
  const tail = () => { ctx.beginPath(); ctx.ellipse(0, 0, 0.56, 0.42, 0, 0, TAU); };
  tail();
  ctx.fillStyle = rad(ctx, 'ff-lamp', -0.1, -0.05, 0.03, 0, 0, 0.56, [[0, '#ffffff'], [0.4, '#fff48a'], [1, '#ffc83a']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,130,20,0.55)';
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (const x of [-0.24, 0.0, 0.24]) { ctx.moveTo(x, -0.5); ctx.quadraticCurveTo(x - 0.13, 0, x, 0.5); }
  ctx.stroke();
  ctx.restore();
  tail();
  ctx.strokeStyle = '#c08a1a';
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  ctx.restore();
  // body and big round head in midnight blue
  ctx.beginPath();
  ctx.ellipse(0.02, 0.08, 0.42, 0.4, -0.4, 0, TAU);
  ink(ctx, '#5a62b8', '#3a3a78', lw * 1.1);
  ctx.beginPath();
  ctx.arc(0.36, -0.16, 0.55, 0, TAU);
  ink(ctx, rad(ctx, 'ff-head', 0.2, -0.4, 0.04, 0.36, -0.16, 0.6, [[0, '#b0baff'], [0.5, '#7f8ae6'], [1, '#5a62b8']]), '#3a3a78', lw * 1.1);
  ctx.beginPath();
  ctx.ellipse(0.46, -0.1, 0.38, 0.35, 0, 0, TAU);
  ctx.fillStyle = '#ffe9d2';
  ctx.fill();
  face(ctx, t, lw, mood, 0.48, -0.14, 0.18, 0.125, true, 1.2);
  ctx.beginPath();
  ctx.ellipse(0.12, -0.5, 0.12, 0.055, -0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
  for (let k = 0; k < 3; k++) {
    const p = (t * 0.45 + k / 3) % 1;
    twinkle(ctx, -0.7 - p * 0.55, 0.45 + Math.sin(k * 2.4 + t) * 0.28 + p * 0.1, 0.18 * (1 - p * 0.5), '#ffe066', Math.sin(p * Math.PI) * (0.4 + 0.6 * glow));
  }
}

function kitten(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const line = '#a8623a';
  // butterfly wings
  const flap = 0.82 + 0.18 * Math.sin(t * (mood === 'cheer' ? 14 : mood === 'sleepy' ? 2 : 7));
  for (const [x, a, k] of [[-0.12, 0.35, 0.8], [-0.2, -0.25, 1]] as const) {
    ctx.save();
    ctx.translate(x, 0.05);
    ctx.rotate(a);
    ctx.scale(flap * k, k);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-0.15, -0.75, -0.75, -1.1, -0.98, -0.78);
    ctx.bezierCurveTo(-1.12, -0.45, -0.85, -0.2, -0.66, -0.12);
    ctx.bezierCurveTo(-0.98, 0.0, -0.92, 0.45, -0.62, 0.42);
    ctx.bezierCurveTo(-0.35, 0.4, -0.1, 0.25, 0, 0);
    ctx.closePath();
    ink(ctx, rad(ctx, 'kt-wing', -0.1, 0, 0.05, -0.4, -0.2, 0.95, [[0, '#fff3c0'], [0.45, '#b8e8ff'], [1, '#b99cff']]), '#6f5bd0', lw);
    dot(ctx, -0.68, -0.62, 0.12, 'rgba(255,255,255,0.8)');
    dot(ctx, -0.6, 0.16, 0.08, 'rgba(255,255,255,0.8)');
    ctx.restore();
  }
  // swishing tail
  const s = Math.sin(t * 2.4) * 0.16;
  tube(ctx, [-0.35, 0.62, -0.8, 0.78, -1.0 + s * 0.5, 0.55, -0.92 + s, 0.16], (u) => 0.095 * (1 - u * 0.25) * Math.sqrt(1 - Math.max(0, (u - 0.85) / 0.15) ** 2), 44);
  ink(ctx, '#ffbb80', line, lw);
  // little body and paws
  ctx.beginPath();
  ctx.ellipse(-0.08, 0.6, 0.46, 0.33, 0, 0, TAU);
  ink(ctx, '#ffbb80', line, lw * 1.05);
  ctx.beginPath();
  ctx.ellipse(0.1, 0.7, 0.24, 0.17, 0, 0, TAU);
  ctx.fillStyle = '#fff3e4';
  ctx.fill();
  for (const [i, x] of [-0.28, 0.02, 0.27].entries()) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 3 + i * 2) * 0.03, 0.9, 0.12, 0.09, 0, 0, TAU);
    ink(ctx, '#fff3e4', line, lw * 0.9);
  }
  // ears
  for (const [x, r] of [[-0.18, -0.35], [0.52, 0.35]] as const) {
    ctx.save();
    ctx.translate(x, -0.55);
    ctx.rotate(r);
    ctx.beginPath();
    ctx.moveTo(-0.24, 0.2);
    ctx.quadraticCurveTo(-0.13, -0.28, 0, -0.38);
    ctx.quadraticCurveTo(0.13, -0.28, 0.24, 0.2);
    ctx.closePath();
    ink(ctx, '#ffbb80', line, lw * 1.05);
    ctx.beginPath();
    ctx.moveTo(-0.12, 0.14);
    ctx.quadraticCurveTo(-0.07, -0.13, 0, -0.2);
    ctx.quadraticCurveTo(0.07, -0.13, 0.12, 0.14);
    ctx.closePath();
    ctx.fillStyle = '#ff9fb4';
    ctx.fill();
    ctx.restore();
  }
  // big round head with ginger stripes and a white muzzle
  const head = () => { ctx.beginPath(); ctx.ellipse(0.17, -0.12, 0.66, 0.55, 0, 0, TAU); };
  head();
  ctx.fillStyle = rad(ctx, 'kt-head', 0, -0.4, 0.05, 0.17, -0.12, 0.7, [[0, '#ffdcb0'], [0.6, '#ffc088'], [1, '#f59f5c']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#e8854a';
  ctx.lineWidth = 0.1;
  ctx.beginPath();
  for (const x of [0.03, 0.2, 0.37]) { ctx.moveTo(x, -0.75); ctx.lineTo(x + (0.2 - x) * 0.15, x === 0.2 ? -0.42 : -0.48); }
  ctx.moveTo(-0.6, -0.1); ctx.lineTo(-0.34, -0.06);
  ctx.moveTo(-0.6, 0.1); ctx.lineTo(-0.34, 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.28, 0.2, 0.3, 0.2, 0, 0, TAU);
  ctx.fillStyle = '#fff6ea';
  ctx.fill();
  ctx.restore();
  head();
  ctx.strokeStyle = line;
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  face(ctx, t, lw, mood, 0.28, -0.12, 0.27, 0.14, false, 0.2);
  // nose, w-shaped mouth and whiskers
  ctx.beginPath();
  ctx.moveTo(0.21, 0.08); ctx.lineTo(0.35, 0.08); ctx.lineTo(0.28, 0.16); ctx.closePath();
  ink(ctx, '#ff7f9e', '#c2486a', lw * 0.6);
  if (mood === 'oops') oh(ctx, 0.28, 0.27, lw);
  else {
    ctx.beginPath();
    ctx.moveTo(0.14, 0.2);
    ctx.quadraticCurveTo(0.21, 0.3, 0.28, 0.18);
    ctx.quadraticCurveTo(0.35, 0.3, 0.42, 0.2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,75,50,0.75)';
  ctx.lineWidth = lw * 0.6;
  ctx.beginPath();
  for (const y of [0.12, 0.22]) {
    ctx.moveTo(0.62, y); ctx.lineTo(0.95, y - 0.05 + (y - 0.12));
    ctx.moveTo(-0.1, y); ctx.lineTo(-0.42, y - 0.02 + (y - 0.12));
  }
  ctx.stroke();
}

function dragon(ctx: C, t: number, lw: number, mood: BeeMood): void {
  const line = '#2f7a6a';
  const skin = '#7fe0b8';
  // tail with a heart-shaped tip
  const s = Math.sin(t * 2.2) * 0.1;
  tube(ctx, [-0.3, 0.55, -0.75, 0.85, -1.08, 0.72 + s, -1.05, 0.28 + s], (u) => 0.19 * (1 - u) + 0.035, 16);
  ink(ctx, skin, line, lw);
  ctx.save();
  ctx.translate(-1.05, 0.2 + s);
  ctx.rotate(Math.PI);
  ctx.beginPath();
  heart(ctx, 0, 0, 0.16);
  ink(ctx, '#ff8fb0', '#b8406a', lw * 0.9);
  ctx.restore();
  // bat-like wings
  const flap = Math.sin(t * (mood === 'cheer' ? 16 : mood === 'sleepy' ? 4 : 9));
  for (const [x, k] of [[0.08, 0.85], [-0.12, 1]] as const) {
    ctx.save();
    ctx.translate(x, 0.12);
    ctx.rotate(-0.12 - flap * 0.3);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(0.08, 0.08);
    ctx.quadraticCurveTo(-0.15, -0.62, -0.42, -0.95);
    ctx.quadraticCurveTo(-0.72, -0.85, -1.05, -0.5);
    ctx.quadraticCurveTo(-0.8, -0.48, -0.76, -0.22);
    ctx.quadraticCurveTo(-0.52, -0.28, -0.42, -0.02);
    ctx.quadraticCurveTo(-0.18, -0.12, 0.08, 0.08);
    ctx.closePath();
    ink(ctx, lin(ctx, 'dr-wing', 0, 0, -0.7, -0.8, [[0, '#ffd9a0'], [1, '#ff9f7a']]), '#b8583a', lw);
    ctx.strokeStyle = 'rgba(184,88,58,0.7)';
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.moveTo(-0.42, -0.95); ctx.quadraticCurveTo(-0.5, -0.5, -0.42, -0.04);
    ctx.moveTo(-0.42, -0.95); ctx.quadraticCurveTo(-0.72, -0.6, -0.76, -0.24);
    ctx.stroke();
    ctx.restore();
  }
  // body, cream tummy and feet
  ctx.beginPath();
  ctx.ellipse(0.02, 0.5, 0.45, 0.42, 0, 0, TAU);
  ink(ctx, rad(ctx, 'dr-body', -0.1, 0.3, 0.05, 0.02, 0.5, 0.5, [[0, '#b0f2d4'], [0.6, skin], [1, '#52bf98']]), line, lw * 1.05);
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(0.2, 0.58, 0.27, 0.34, 0, 0, TAU);
  ctx.fillStyle = '#fff3c9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,150,70,0.6)';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  for (const y of [0.45, 0.6, 0.75]) { ctx.moveTo(-0.05, y); ctx.quadraticCurveTo(0.2, y + 0.05, 0.45, y); }
  ctx.stroke();
  ctx.restore();
  for (const [i, x] of [-0.18, 0.24].entries()) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 2.8 + i * 2) * 0.03, 0.92, 0.15, 0.09, 0, 0, TAU);
    ink(ctx, skin, line, lw * 0.9);
  }
  // spikes down the back of the head
  for (const [x, y, r] of [[-0.42, -0.22, -1.25], [-0.32, -0.5, -0.85], [-0.08, -0.7, -0.35]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.beginPath();
    ctx.moveTo(-0.13, 0.06); ctx.quadraticCurveTo(-0.02, -0.08, 0, -0.25); ctx.quadraticCurveTo(0.04, -0.08, 0.13, 0.06); ctx.closePath();
    ink(ctx, '#ff9f7a', '#b8583a', lw * 0.9);
    ctx.restore();
  }
  // horns
  for (const [x, r] of [[0.1, -0.2], [0.5, 0.25]] as const) {
    ctx.save();
    ctx.translate(x, -0.62);
    ctx.rotate(r);
    ctx.beginPath();
    ctx.moveTo(-0.09, 0.08); ctx.quadraticCurveTo(-0.09, -0.18, 0.02, -0.32); ctx.quadraticCurveTo(0.1, -0.16, 0.09, 0.08); ctx.closePath();
    ink(ctx, '#fff3c9', '#b08a4a', lw * 0.9);
    ctx.restore();
  }
  // big head with a soft round snout
  ctx.beginPath();
  ctx.moveTo(0.2, -0.72);
  ctx.bezierCurveTo(0.62, -0.72, 0.76, -0.45, 0.76, -0.22);
  ctx.bezierCurveTo(1.0, -0.18, 1.0, 0.24, 0.7, 0.26);
  ctx.bezierCurveTo(0.45, 0.34, 0.0, 0.34, -0.2, 0.16);
  ctx.bezierCurveTo(-0.52, -0.12, -0.32, -0.72, 0.2, -0.72);
  ctx.closePath();
  ink(ctx, rad(ctx, 'dr-head', 0.0, -0.45, 0.05, 0.25, -0.15, 0.75, [[0, '#c4f8e0'], [0.5, skin], [1, '#52bf98']]), line, lw * 1.1);
  face(ctx, t, lw, mood, 0.32, -0.26, 0.25, 0.145, false, 2.2);
  dot(ctx, 0.72, -0.03, 0.028, line);
  dot(ctx, 0.86, -0.02, 0.028, line);
  if (mood === 'oops') oh(ctx, 0.66, 0.12, lw);
  else {
    ctx.beginPath();
    ctx.moveTo(0.46, 0.08);
    ctx.quadraticCurveTo(0.62, 0.2, 0.77, 0.1);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  // it breathes hearts, not fire
  const n = mood === 'cheer' ? 3 : 1;
  for (let k = 0; k < n; k++) {
    const p = (t * 0.5 + k / 3) % 1;
    if (mood === 'sleepy' || p > 0.8) continue;
    const q = p / 0.8;
    ctx.save();
    ctx.globalAlpha *= Math.sin(q * Math.PI);
    ctx.beginPath();
    heart(ctx, 1.05 + q * 0.32, 0.0 - q * 0.35 + Math.sin(k * 2 + t * 3) * 0.05, 0.08 + q * 0.09);
    ink(ctx, '#ff7fa8', '#c2486a', lw * 0.8);
    ctx.restore();
  }
  leaf(ctx, 0.3, -0.7, 0.24, -1.1 + Math.sin(t * 2) * 0.08, lw);
  leaf(ctx, 0.3, -0.7, 0.2, -2.1 - Math.sin(t * 2) * 0.08, lw);
}
