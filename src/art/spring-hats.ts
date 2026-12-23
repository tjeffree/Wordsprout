// The spring set of hats for Bumble: bunny ears, a propeller cap, a strawberry, a
// froggy hat, a dropped ice cream, a teapot, a bird's nest and a unicorn's horn and
// mane. Each is drawn at its seat on Bumble's head (see SEAT in outfits.ts): origin
// at the middle of the brim, up is -y, in Bumble's unit space.

import { PETALS, INK, STEM } from './palette';
import { TAU, lin, rad, twinkle, flower, leaf, ink, tube, dot, heart, note, type C } from './shapes';

/* ---- bunny ears: one up, one flopped over, with a twitch now and then */
const BUN = { light: '#ffffff', fill: '#fff6ef', dark: '#eadbe0', stroke: '#b79aa8', inner: '#ffb3cd', innerDark: '#ff94b8' };
export function bunnyEars(ctx: C, t: number, lw: number): void {
  // a quick double twitch every few seconds
  const p = (t + 2.2) % 4.6;
  const twitch = p < 0.5 ? Math.sin((p / 0.5) * TAU * 1.5) * (1 - p / 0.5) * 0.16 : 0;
  const sway = Math.sin(t * 1.8) * 0.03;
  const ear = (x: number, rot: number, pts: readonly number[], w: number) => {
    ctx.save();
    ctx.translate(x, 0.02);
    ctx.rotate(rot);
    const prof = (u: number) => w * (0.62 + 0.62 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.62) / 0.38), 2.4)));
    tube(ctx, pts, prof, 22);
    ink(ctx, lin(ctx, 'bunny-ear', -0.15, 0, 0.15, 0, [[0, BUN.light], [0.6, BUN.fill], [1, BUN.dark]]), BUN.stroke, lw * 1.1);
    tube(ctx, pts, (u) => (u < 0.14 || u > 0.9 ? 0 : prof(u) * 0.55 * Math.sqrt(Math.sin(Math.PI * ((u - 0.14) / 0.76)))), 22);
    ctx.fillStyle = lin(ctx, 'bunny-in', 0, 0, 0, -0.9, [[0, BUN.innerDark], [1, BUN.inner]]);
    ctx.fill();
    ctx.restore();
  };
  // the far ear flops over forwards, the near one stands up tall
  ear(0.2, 0.16 + sway, [0, 0, 0.04, -0.5, 0.12, -0.86, 0.6 + twitch * 0.3, -0.42 + twitch * 0.5], 0.135);
  ear(-0.17, -0.2 - sway + twitch, [0, 0, -0.03, -0.35, 0.02, -0.7, 0.03, -1.06], 0.15);
  // headband
  ctx.beginPath();
  ctx.moveTo(-0.47, 0.03);
  ctx.quadraticCurveTo(0, -0.13, 0.47, 0.03);
  ctx.strokeStyle = PETALS.pink.stroke;
  ctx.lineWidth = 0.1 + lw * 1.2;
  ctx.stroke();
  ctx.strokeStyle = PETALS.pink.fill;
  ctx.lineWidth = 0.1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  ctx.moveTo(-0.36, -0.03);
  ctx.quadraticCurveTo(-0.1, -0.1, 0.1, -0.085);
  ctx.stroke();
  // daisies where the ears meet the band
  leaf(ctx, 0.05, -0.03, 0.18, 0.5, lw);
  leaf(ctx, -0.08, -0.03, 0.17, 2.7, lw);
  flower(ctx, 0.0, -0.05, 0.17, 0.2 + sway, PETALS.white, 8, lw);
  flower(ctx, 0.3, 0.0, 0.11, 0.6, PETALS.butter, 5, lw, '#ff9a6a');
  flower(ctx, -0.32, 0.0, 0.11, 0.1, PETALS.lilac, 5, lw);
}

/* ---- propeller cap: the propeller really spins */
const PANELS = ['#ff6b6b', '#ffd45c', '#5fb8f5', '#7bd36b'] as const;
export function propellerCap(ctx: C, t: number, lw: number): void {
  const w = 0.46;
  const h = 0.52;
  const dome = () => {
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.bezierCurveTo(-w, -h * 0.78, -w * 0.55, -h, 0, -h);
    ctx.bezierCurveTo(w * 0.55, -h, w, -h * 0.78, w, 0);
    ctx.quadraticCurveTo(0, 0.13, -w, 0);
    ctx.closePath();
  };
  // little peak at the front, under the dome
  ctx.beginPath();
  ctx.moveTo(0.18, 0.04);
  ctx.quadraticCurveTo(0.62, -0.1, 0.78, 0.1);
  ctx.quadraticCurveTo(0.8, 0.2, 0.62, 0.17);
  ctx.quadraticCurveTo(0.4, 0.1, 0.16, 0.12);
  ctx.closePath();
  ink(ctx, lin(ctx, 'prop-peak', 0.2, -0.05, 0.6, 0.2, [[0, '#8fd0ff'], [1, '#3f97dc']]), '#2f6fa8', lw * 1.1);
  dome();
  ctx.save();
  ctx.clip();
  // coloured panels meeting at the button
  const seams = [-0.62, -0.27, 0.02, 0.3, 0.62];
  for (let i = 0; i < 4; i++) {
    const a = seams[i];
    const b = seams[i + 1];
    ctx.beginPath();
    ctx.moveTo(0, -h - 0.02);
    ctx.bezierCurveTo(a * 0.9, -h * 0.95, a, -h * 0.4, a, 0.16);
    ctx.lineTo(b, 0.16);
    ctx.bezierCurveTo(b, -h * 0.4, b * 0.9, -h * 0.95, 0, -h - 0.02);
    ctx.closePath();
    ctx.fillStyle = PANELS[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,110,0.35)';
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
  }
  ctx.fillStyle = lin(ctx, 'prop-shade', -w, -h, w, 0.1, [[0, 'rgba(255,255,255,0.45)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(60,40,110,0.24)']]);
  ctx.fillRect(-w, -h - 0.05, w * 2, h + 0.25);
  // stitched band
  ctx.strokeStyle = '#fff8ec';
  ctx.lineWidth = 0.075;
  ctx.beginPath();
  ctx.moveTo(-w - 0.05, -0.035);
  ctx.quadraticCurveTo(0, 0.095, w + 0.05, -0.035);
  ctx.stroke();
  ctx.restore();
  dome();
  ctx.strokeStyle = '#6a4f96';
  ctx.lineWidth = lw * 1.15;
  ctx.stroke();
  ctx.save();
  ctx.translate(-0.24, -0.33);
  ctx.rotate(-0.7);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.1, 0.04, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // post
  ctx.beginPath();
  ctx.roundRect(-0.03, -h - 0.17, 0.06, 0.2, 0.02);
  ink(ctx, '#ffd45c', '#b5791a', lw * 0.8);
  // spinning blades, seen nearly side-on: they stretch and shrink as they turn
  const py = -h - 0.19;
  const a = t * 7.85;
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, py, 0.46, 0.1, 0, 0, TAU);
  ctx.fill();
  const blade = (ang: number, col: string, edge: string) => {
    const c = Math.cos(ang);
    const len = 0.46 * Math.max(0.16, Math.abs(c)) * (c < 0 ? -1 : 1);
    const lift = Math.sin(ang) * 0.055;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.bezierCurveTo(len * 0.35, py - 0.12 + lift, len * 0.95, py - 0.13 + lift, len, py - 0.01 + lift);
    ctx.bezierCurveTo(len * 0.95, py + 0.09 + lift, len * 0.35, py + 0.05 + lift, 0, py);
    ctx.closePath();
    ink(ctx, col, edge, lw);
  };
  const front = Math.sin(a) > 0;
  if (front) { blade(a + Math.PI, '#ff8a8a', '#b83a4c'); blade(a, '#8fd0ff', '#2f6fa8'); }
  else { blade(a, '#8fd0ff', '#2f6fa8'); blade(a + Math.PI, '#ff8a8a', '#b83a4c'); }
  dot(ctx, 0, py, 0.06, '#ffe680', '#b5791a', lw * 0.9);
}

/* ---- strawberry hat */
const BERRY = { light: '#ff8c98', fill: '#fb4b63', dark: '#d42c50', stroke: '#a81f40', seed: '#ffe28a' };
export function strawberryHat(ctx: C, t: number, lw: number): void {
  const berry = () => {
    ctx.beginPath();
    ctx.moveTo(-0.5, -0.02);
    ctx.bezierCurveTo(-0.6, -0.42, -0.36, -0.72, 0, -0.72);
    ctx.bezierCurveTo(0.36, -0.72, 0.6, -0.42, 0.5, -0.02);
    ctx.bezierCurveTo(0.36, 0.13, -0.36, 0.13, -0.5, -0.02);
    ctx.closePath();
  };
  berry();
  ctx.fillStyle = rad(ctx, 'berry', -0.18, -0.44, 0.04, 0, -0.3, 0.62, [[0, BERRY.light], [0.4, BERRY.fill], [1, BERRY.dark]]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // seeds, each in a little dimple, squeezed towards the edges so the berry looks round
  for (let row = 0; row < 4; row++) {
    const y = -0.04 - row * 0.145;
    const n = 5 - (row % 2);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      const x = Math.sin(u * 1.25) * (0.52 - row * 0.035);
      const yy = y + (1 - u * u) * 0.055;
      const sx = 0.4 + 0.6 * Math.cos(u * 1.25);
      ctx.fillStyle = 'rgba(140,10,50,0.4)';
      ctx.beginPath();
      ctx.ellipse(x, yy - 0.012, 0.034 * sx, 0.047, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = BERRY.seed;
      ctx.beginPath();
      ctx.ellipse(x, yy, 0.025 * sx, 0.036, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  berry();
  ctx.strokeStyle = BERRY.stroke;
  ctx.lineWidth = lw * 1.15;
  ctx.stroke();
  ctx.save();
  ctx.translate(-0.33, -0.4);
  ctx.rotate(0.55);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.045, 0.12, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // curly stalk, then the leafy star on top draping down
  const s = Math.sin(t * 2) * 0.03;
  tube(ctx, [0, -0.68, 0.0, -0.86, 0.06 + s, -0.94, 0.17 + s * 2, -0.95], () => 0.035, 10);
  ink(ctx, STEM.fill, STEM.stroke, lw);
  for (const [a, l] of [[-0.35, 0.36], [3.5, 0.36], [0.35, 0.4], [2.8, 0.4], [1.57, 0.3]] as const) {
    ctx.save();
    ctx.translate(0, -0.7);
    ctx.rotate(a + s * (a > 1.6 ? -1 : 1));
    ctx.beginPath();
    ctx.moveTo(-0.02, -0.06);
    ctx.bezierCurveTo(l * 0.35, -0.15, l * 0.8, -0.1, l, 0.02);
    ctx.bezierCurveTo(l * 0.7, 0.1, l * 0.3, 0.11, -0.02, 0.06);
    ctx.closePath();
    ink(ctx, lin(ctx, 'berry-leaf' + l, 0, 0, l, 0, [[0, '#5fae48'], [1, '#a2dd78']]), '#3b7a31', lw);
    ctx.restore();
  }
  // a strawberry flower tucked at the side
  flower(ctx, 0.36, -0.1, 0.15, 0.3 + s, PETALS.white, 5, lw);
}

/* ---- froggy hat, with eyes that blink */
const FROG = { light: '#b9ec8a', fill: '#84d160', dark: '#5bb04a', stroke: '#3f8436' };
export function frogHat(ctx: C, t: number, lw: number): void {
  const p = (t + 0.9) % 3.1;
  const blink = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) : 0;
  const hood = () => {
    ctx.beginPath();
    ctx.moveTo(-0.52, 0.03);
    ctx.bezierCurveTo(-0.6, -0.42, -0.34, -0.54, 0, -0.54);
    ctx.bezierCurveTo(0.34, -0.54, 0.6, -0.42, 0.52, 0.03);
    ctx.quadraticCurveTo(0, 0.17, -0.52, 0.03);
    ctx.closePath();
  };
  for (const x of [-0.27, 0.27]) {
    ctx.beginPath();
    ctx.arc(x, -0.53, 0.2, 0, TAU);
    ink(ctx, rad(ctx, 'frog-bump' + x, x - 0.06, -0.62, 0.02, x, -0.53, 0.22, [[0, FROG.light], [0.6, FROG.fill], [1, FROG.dark]]), FROG.stroke, lw * 1.15);
  }
  hood();
  ink(ctx, rad(ctx, 'frog-hood', -0.15, -0.36, 0.05, 0, -0.2, 0.62, [[0, FROG.light], [0.5, FROG.fill], [1, FROG.dark]]), FROG.stroke, lw * 1.15);
  // hide the hood's line where the eye bumps join it
  ctx.fillStyle = FROG.fill;
  for (const x of [-0.27, 0.27]) {
    ctx.beginPath();
    ctx.ellipse(x * 0.98, -0.44, 0.135, 0.1, 0, 0, TAU);
    ctx.fill();
  }
  // eyes
  for (const x of [-0.27, 0.27]) {
    ctx.beginPath();
    ctx.arc(x, -0.55, 0.125, 0, TAU);
    ink(ctx, blink > 0.55 ? FROG.fill : '#ffffff', FROG.stroke, lw * 0.8);
    if (blink > 0.55) {
      ctx.beginPath();
      ctx.arc(x, -0.6, 0.09, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 1.2;
      ctx.stroke();
    } else {
      dot(ctx, x + 0.02, -0.54, 0.075, INK);
      dot(ctx, x - 0.008, -0.57, 0.027, '#ffffff');
    }
  }
  // blushing cheeks, nostrils and a big smile
  ctx.fillStyle = 'rgba(255,130,160,0.65)';
  for (const x of [-0.35, 0.35]) {
    ctx.beginPath();
    ctx.ellipse(x, -0.2, 0.085, 0.05, 0, 0, TAU);
    ctx.fill();
  }
  dot(ctx, -0.045, -0.31, 0.015, FROG.stroke);
  dot(ctx, 0.045, -0.31, 0.015, FROG.stroke);
  ctx.beginPath();
  ctx.moveTo(-0.25, -0.235);
  ctx.quadraticCurveTo(0, -0.09, 0.25, -0.235);
  ctx.strokeStyle = '#2f6a2b';
  ctx.lineWidth = lw * 1.3;
  ctx.stroke();
  // cream trim round the bottom
  ctx.beginPath();
  ctx.moveTo(-0.5, 0.02);
  ctx.quadraticCurveTo(0, 0.155, 0.5, 0.02);
  ctx.strokeStyle = FROG.stroke;
  ctx.lineWidth = 0.075 + lw;
  ctx.stroke();
  ctx.strokeStyle = '#fff3c9';
  ctx.lineWidth = 0.075;
  ctx.stroke();
}

/* ---- a dropped ice cream, cone pointing up and a drip on the move */
const ICE = { light: '#ffd9ea', fill: '#ff9fca', dark: '#f07fb2', stroke: '#c2548a' };
const SPRINKLES = ['#fff3a8', '#8fd0ff', '#ffffff', '#b99cff', '#7ee0c3', '#ff6b6b'] as const;
/** [x, y, turn] */
const SPRINKLE_AT = [[-0.32, -0.2, 0.5], [-0.12, -0.1, -0.6], [0.1, -0.22, 0.9], [0.3, -0.12, -0.3], [-0.05, -0.33, 0.2], [0.34, -0.31, 1.2], [-0.34, -0.03, 1.5], [0.13, -0.03, 0.3], [-0.22, -0.36, -0.9]] as const;
export function iceCreamHat(ctx: C, t: number, lw: number): void {
  const cone = () => {
    ctx.beginPath();
    ctx.moveTo(-0.3, -0.36);
    ctx.lineTo(-0.045, -1.13);
    ctx.quadraticCurveTo(0, -1.2, 0.045, -1.13);
    ctx.lineTo(0.3, -0.36);
    ctx.quadraticCurveTo(0, -0.26, -0.3, -0.36);
    ctx.closePath();
  };
  ctx.save();
  ctx.rotate(-0.07 + Math.sin(t * 1.7) * 0.02);
  cone();
  ctx.fillStyle = lin(ctx, 'cone', -0.3, 0, 0.3, 0, [[0, '#ffdf9e'], [0.45, '#f2b868'], [1, '#d08d40']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(160,95,35,0.55)';
  ctx.lineWidth = lw * 0.75;
  ctx.beginPath();
  for (let i = -3; i < 9; i++) {
    ctx.moveTo(-0.4, -0.2 - i * 0.14);
    ctx.lineTo(0.4, -0.52 - i * 0.14);
    ctx.moveTo(0.4, -0.2 - i * 0.14);
    ctx.lineTo(-0.4, -0.52 - i * 0.14);
  }
  ctx.stroke();
  ctx.restore();
  cone();
  ctx.strokeStyle = '#a5682c';
  ctx.lineWidth = lw * 1.15;
  ctx.stroke();
  ctx.restore();
  // scoop, squashed over the head with drips running down
  const d = 0.5 + 0.5 * Math.sin(t * 0.9);
  const drips = [0.11, 0.05, 0.13 + d * 0.09, 0.06, 0.1];
  const w = 1.04 / drips.length;
  ctx.beginPath();
  ctx.moveTo(-0.52, -0.04);
  ctx.bezierCurveTo(-0.58, -0.4, -0.3, -0.5, 0, -0.5);
  ctx.bezierCurveTo(0.3, -0.5, 0.58, -0.4, 0.52, -0.04);
  drips.forEach((len, i) => {
    const x = 0.52 - i * w;
    ctx.bezierCurveTo(x + 0.01, 0.04 + len, x - w * 0.84, 0.04 + len, x - w * 0.84, 0.01);
    if (i < drips.length - 1) ctx.quadraticCurveTo(x - w * 0.92, -0.05, x - w, 0);
  });
  ctx.lineTo(-0.52, -0.04);
  ctx.closePath();
  ink(ctx, rad(ctx, 'scoop', -0.18, -0.34, 0.04, 0, -0.18, 0.62, [[0, ICE.light], [0.5, ICE.fill], [1, ICE.dark]]), ICE.stroke, lw * 1.15);
  // sprinkles
  SPRINKLE_AT.forEach(([x, y, r], i) => {
    ctx.strokeStyle = 'rgba(150,50,105,0.5)';
    ctx.lineWidth = 0.062;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(r) * 0.034, y - Math.sin(r) * 0.034);
    ctx.lineTo(x + Math.cos(r) * 0.034, y + Math.sin(r) * 0.034);
    ctx.stroke();
    ctx.strokeStyle = SPRINKLES[i % SPRINKLES.length];
    ctx.lineWidth = 0.04;
    ctx.stroke();
  });
  ctx.save();
  ctx.translate(-0.42, -0.24);
  ctx.rotate(0.35);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.032, 0.09, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ---- teapot, puffing little hearts of steam */
const TEA = { light: '#ffffff', fill: '#dff1ff', dark: '#a9cdf0', stroke: '#5585b8' };
export function teapotHat(ctx: C, t: number, lw: number): void {
  // steam: hearts drifting up from the spout
  for (let k = 0; k < 3; k++) {
    const p = (t * 0.33 + k / 3 + 0.12) % 1;
    const x = 0.76 + Math.sin(p * 5 + k * 2) * 0.07 + p * 0.06;
    const y = -0.6 - p * 0.55;
    ctx.save();
    ctx.globalAlpha *= Math.sin(p * Math.PI) * 0.95;
    ctx.beginPath();
    heart(ctx, x, y, 0.07 + p * 0.075);
    ink(ctx, '#ffffff', '#ff9ec7', lw * 0.8);
    ctx.restore();
  }
  // handle
  ctx.beginPath();
  ctx.moveTo(-0.36, -0.5);
  ctx.bezierCurveTo(-0.82, -0.62, -0.8, -0.08, -0.36, -0.14);
  ctx.strokeStyle = TEA.stroke;
  ctx.lineWidth = 0.09 + lw * 1.3;
  ctx.stroke();
  ctx.strokeStyle = PETALS.pink.fill;
  ctx.lineWidth = 0.09;
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(0.34, -0.12);
  ctx.bezierCurveTo(0.58, -0.12, 0.5, -0.46, 0.66, -0.55);
  ctx.lineTo(0.82, -0.5);
  ctx.bezierCurveTo(0.72, -0.4, 0.74, -0.02, 0.32, 0.0);
  ctx.closePath();
  ink(ctx, lin(ctx, 'tea-spout', 0.4, -0.5, 0.75, 0, [[0, TEA.fill], [1, TEA.dark]]), TEA.stroke, lw * 1.1);
  ctx.beginPath();
  ctx.ellipse(0.74, -0.53, 0.09, 0.035, 0.3, 0, TAU);
  ink(ctx, PETALS.pink.fill, TEA.stroke, lw * 0.8);
  // foot and round body
  ctx.beginPath();
  ctx.ellipse(0, 0.03, 0.3, 0.075, 0, 0, TAU);
  ink(ctx, PETALS.pink.fill, TEA.stroke, lw);
  ctx.beginPath();
  ctx.moveTo(-0.2, 0.02);
  ctx.bezierCurveTo(-0.56, -0.02, -0.56, -0.58, -0.22, -0.62);
  ctx.lineTo(0.22, -0.62);
  ctx.bezierCurveTo(0.56, -0.58, 0.56, -0.02, 0.2, 0.02);
  ctx.closePath();
  ink(ctx, rad(ctx, 'tea-body', -0.16, -0.42, 0.04, 0, -0.28, 0.5, [[0, TEA.light], [0.5, TEA.fill], [1, TEA.dark]]), TEA.stroke, lw * 1.15);
  // painted roses
  leaf(ctx, 0.1, -0.24, 0.2, 0.35, lw * 0.8);
  leaf(ctx, -0.14, -0.26, 0.19, 2.6, lw * 0.8);
  flower(ctx, -0.02, -0.27, 0.17, 0.2, PETALS.pink, 5, lw * 0.9);
  flower(ctx, 0.26, -0.36, 0.09, 0.5, PETALS.butter, 5, lw * 0.8, '#ff9a6a');
  flower(ctx, -0.28, -0.4, 0.09, 0.1, PETALS.lilac, 5, lw * 0.8);
  // shine
  ctx.beginPath();
  ctx.arc(-0.02, -0.29, 0.36, 3.3, 3.95);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = lw * 1.3;
  ctx.stroke();
  // lid, rattling now and then as it boils
  const p = (t + 1.0) % 2.8;
  const rattle = p < 0.7 ? Math.abs(Math.sin((p / 0.7) * Math.PI * 3)) * (1 - p / 0.7) : 0;
  ctx.save();
  ctx.translate(0, -0.62 - rattle * 0.05);
  ctx.rotate(Math.sin(p * 27) * rattle * 0.09);
  ctx.beginPath();
  ctx.moveTo(-0.27, 0.01);
  ctx.bezierCurveTo(-0.24, -0.2, 0.24, -0.2, 0.27, 0.01);
  ctx.quadraticCurveTo(0, 0.07, -0.27, 0.01);
  ctx.closePath();
  ink(ctx, lin(ctx, 'tea-lid', -0.27, 0, 0.27, 0, [[0, '#ffd2e6'], [0.5, PETALS.pink.fill], [1, '#ee7fb0']]), TEA.stroke, lw * 1.1);
  dot(ctx, 0, -0.2, 0.075, PETALS.butter.fill, '#b5791a', lw);
  dot(ctx, -0.025, -0.225, 0.02, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

/* ---- a bird's nest with eggs and a peeping chick */
const NEST = ['#c9975a', '#a8763f', '#dcb277', '#8f6233'] as const;
const NEST_STROKE = '#6b4524';
export function nestHat(ctx: C, t: number, lw: number): void {
  // inside of the nest
  ctx.beginPath();
  ctx.ellipse(0, -0.24, 0.5, 0.14, 0, 0, TAU);
  ink(ctx, '#7a5230', NEST_STROKE, lw * 1.1);
  // chick: bobs up and down, and tweets now and then
  const p = (t + 1.9) % 4.2;
  const tweet = p < 0.9 ? Math.abs(Math.sin((p / 0.9) * Math.PI * 3)) : 0;
  const up = Math.sin(t * 2.1) * 0.025 - tweet * 0.03;
  ctx.save();
  ctx.translate(0.05, -0.42 + up);
  ctx.beginPath();
  ctx.arc(0, 0, 0.25, 0, TAU);
  ink(ctx, rad(ctx, 'nest-chick', -0.08, -0.09, 0.02, 0, 0, 0.26, [[0, '#fff6b0'], [0.6, '#ffe05c'], [1, '#f5b93a']]), '#c58a1f', lw * 1.1);
  // tufty hair
  ctx.beginPath();
  ctx.moveTo(-0.05, -0.23);
  ctx.quadraticCurveTo(-0.11, -0.33, -0.04, -0.36);
  ctx.moveTo(0.0, -0.24);
  ctx.quadraticCurveTo(0.0, -0.36, 0.07, -0.38);
  ctx.strokeStyle = '#c58a1f';
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();
  const shut = (t + 0.4) % 3.3 < 0.13;
  for (const x of [-0.075, 0.13]) {
    if (shut) {
      ctx.beginPath();
      ctx.arc(x, -0.05, 0.035, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    } else {
      dot(ctx, x, -0.03, 0.04, INK);
      dot(ctx, x - 0.012, -0.045, 0.014, '#ffffff');
    }
  }
  ctx.fillStyle = 'rgba(255,130,150,0.6)';
  for (const x of [-0.14, 0.195]) {
    ctx.beginPath();
    ctx.ellipse(x, 0.05, 0.043, 0.028, 0, 0, TAU);
    ctx.fill();
  }
  // beak
  ctx.beginPath();
  ctx.moveTo(-0.03, 0.03);
  ctx.quadraticCurveTo(0.03, -0.03, 0.09, 0.03);
  ctx.quadraticCurveTo(0.03, 0.07 + tweet * 0.09, -0.03, 0.03);
  ctx.closePath();
  ink(ctx, '#ff9a3c', '#b8601a', lw * 0.8);
  ctx.restore();
  // a music note when it tweets
  if (tweet > 0) {
    const q = p / 0.9;
    ctx.save();
    ctx.globalAlpha *= Math.sin(q * Math.PI);
    note(ctx, 0.46 + q * 0.12, -0.62 - q * 0.25, 0.13, '#8a5fd0', lw);
    ctx.restore();
  }
  // eggs either side
  for (const [x, rot, col] of [[-0.29, -0.25, '#a8e0f0'], [0.36, 0.3, '#c8ecd8']] as const) {
    ctx.save();
    ctx.translate(x, -0.27);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.115, 0.15, 0, 0, TAU);
    ink(ctx, col, '#5a93a8', lw);
    dot(ctx, 0.03, -0.05, 0.015, '#6aa5b5');
    dot(ctx, 0.05, 0.02, 0.012, '#6aa5b5');
    dot(ctx, -0.02, -0.01, 0.012, '#6aa5b5');
    dot(ctx, -0.045, -0.07, 0.024, 'rgba(255,255,255,0.85)');
    ctx.restore();
  }
  // the woven front
  ctx.beginPath();
  ctx.moveTo(-0.55, -0.25);
  ctx.bezierCurveTo(-0.52, 0.06, -0.3, 0.1, 0, 0.1);
  ctx.bezierCurveTo(0.3, 0.1, 0.52, 0.06, 0.55, -0.25);
  ctx.quadraticCurveTo(0, -0.05, -0.55, -0.25);
  ctx.closePath();
  ink(ctx, lin(ctx, 'nest', -0.5, -0.2, 0.5, 0.1, [[0, '#cf9f62'], [0.5, '#b58248'], [1, '#8f6233']]), NEST_STROKE, lw * 1.2);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = -0.55 + ((i * 0.618) % 1) * 1.1;
    const y = -0.2 + ((i * 0.381) % 1) * 0.29 + (1 - (x / 0.55) ** 2) * 0.05;
    const r = (((i * 7) % 5) - 2) * 0.17;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(r) * 0.17, y - Math.sin(r) * 0.17);
    ctx.quadraticCurveTo(x, y + 0.035, x + Math.cos(r) * 0.17, y + Math.sin(r) * 0.17);
    ctx.strokeStyle = 'rgba(107,69,36,0.35)';
    ctx.lineWidth = 0.042;
    ctx.stroke();
    ctx.strokeStyle = NEST[i % NEST.length];
    ctx.lineWidth = 0.027;
    ctx.stroke();
  }
  ctx.restore();
  // stray twigs poking out, a leaf and a blossom
  ctx.lineWidth = lw * 1.2;
  ctx.strokeStyle = NEST_STROKE;
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of [[-0.5, -0.17, -0.68, -0.28], [-0.45, -0.06, -0.64, -0.06], [0.5, -0.17, 0.68, -0.24], [0.43, -0.03, 0.62, 0.03]] as const) {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
  }
  ctx.stroke();
  leaf(ctx, -0.36, 0.0, 0.2, 2.5, lw);
  flower(ctx, -0.3, -0.03, 0.11, 0.3, PETALS.pink, 5, lw);
}

/* ---- unicorn: a pearly spiral horn, soft ears and a flowing rainbow mane */
const MANE = [
  ['#ff8fb8', '#c94f82'], ['#ffb877', '#cc7630'], ['#ffe27a', '#c99a22'], ['#8fe0b0', '#3f9a72'], ['#8fccff', '#4487c0'], ['#c3a4ff', '#7d5cc4'],
] as const;
export function unicorn(ctx: C, t: number, lw: number): void {
  // mane: locks sweeping back over the head, rippling one after another
  for (let i = MANE.length - 1; i >= 0; i--) {
    const [fill, edge] = MANE[i];
    const f = (k: number) => Math.sin(t * 2.6 - i * 0.55 - k) * 0.05 * k;
    const y = -0.2 + i * 0.075;
    const len = 0.98 - i * 0.045;
    tube(ctx, [0.08, -0.12 + i * 0.012, -0.3, -0.42 + i * 0.09 + f(0.6), -len * 0.72, y + 0.02 + f(1.3), -len, y + 0.42 + f(2)],
      (u) => 0.115 * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.78)) ** 0.8 * (1 - 0.55 * u ** 3), 40);
    ink(ctx, fill, edge, lw);
    tube(ctx, [0.0, -0.16 + i * 0.012, -0.3, -0.45 + i * 0.09 + f(0.6), -len * 0.7, y - 0.01 + f(1.3), -len * 0.93, y + 0.28 + f(1.9)],
      (u) => 0.016 * Math.sin(Math.PI * u), 14);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fill();
  }
  // ears
  for (const [x, r] of [[-0.24, -0.35], [0.36, 0.5]] as const) {
    ctx.save();
    ctx.translate(x, -0.04);
    ctx.rotate(r + Math.sin(t * 1.7 + x) * 0.04);
    ctx.beginPath();
    ctx.moveTo(-0.12, 0.02);
    ctx.bezierCurveTo(-0.14, -0.2, -0.05, -0.32, 0.01, -0.38);
    ctx.bezierCurveTo(0.08, -0.3, 0.15, -0.18, 0.12, 0.02);
    ctx.closePath();
    ink(ctx, '#fffaf6', '#b79ac0', lw * 1.1);
    ctx.beginPath();
    ctx.moveTo(-0.055, -0.02);
    ctx.bezierCurveTo(-0.07, -0.16, -0.02, -0.24, 0.01, -0.28);
    ctx.bezierCurveTo(0.05, -0.22, 0.08, -0.14, 0.06, -0.02);
    ctx.closePath();
    ctx.fillStyle = '#ffb8d6';
    ctx.fill();
    ctx.restore();
  }
  // horn
  const horn = () => {
    ctx.beginPath();
    ctx.moveTo(-0.125, -0.02);
    ctx.lineTo(-0.018, -1.0);
    ctx.quadraticCurveTo(0, -1.05, 0.018, -1.0);
    ctx.lineTo(0.125, -0.02);
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(0.09, -0.02);
  ctx.rotate(0.1);
  horn();
  ctx.fillStyle = lin(ctx, 'uni-horn', -0.12, 0, 0.12, 0, [[0, '#fff9d8'], [0.35, '#ffe58a'], [0.7, '#ffc4dc'], [1, '#c9a4f0']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // the spiral groove
  ctx.lineCap = 'butt';
  for (let k = 0; k < 7; k++) {
    const y = -0.03 - k * 0.145;
    ctx.beginPath();
    ctx.moveTo(-0.16, y + 0.02);
    ctx.quadraticCurveTo(0.02, y + 0.03, 0.16, y - 0.1);
    ctx.strokeStyle = 'rgba(170,110,40,0.75)';
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.16, y - 0.015);
    ctx.quadraticCurveTo(0.02, y - 0.005, 0.16, y - 0.135);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
  }
  ctx.lineCap = 'round';
  // a gleam travelling up the horn
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, -((t * 0.55) % 2), 0.2, 0.07, -0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
  horn();
  ctx.strokeStyle = '#b5791a';
  ctx.lineWidth = lw * 1.15;
  ctx.stroke();
  const tw = 0.5 + 0.5 * Math.sin(t * 3.6);
  twinkle(ctx, 0.0, -1.06, 0.1 + 0.07 * tw, '#fff3a8', 0.5 + 0.5 * tw);
  ctx.restore();
  // roses round the base of the horn
  leaf(ctx, 0.24, -0.02, 0.19, 0.25, lw);
  leaf(ctx, -0.1, -0.0, 0.19, 2.8, lw);
  flower(ctx, -0.07, -0.0, 0.14, 0.4, PETALS.lilac, 5, lw);
  flower(ctx, 0.27, 0.0, 0.14, 0.1, PETALS.pink, 5, lw);
  flower(ctx, 0.1, 0.02, 0.17, Math.sin(t * 1.3) * 0.06, PETALS.white, 8, lw);
  const tw2 = Math.max(0, Math.sin(t * 2.3 + 1.4));
  twinkle(ctx, -0.55, -0.4, 0.11 * tw2, '#ffffff', tw2);
}
