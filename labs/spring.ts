// A live showcase of the spring treasures: a garden scene on top, then every new hat,
// extra, friend, puff and flower, big and animated beside its real wardrobe-size
// thumbnail. Click a hat, extra, friend or puff to try it on in the garden.
// Add ?mood=cheer (or happy, sleepy, oops) or ?facing=-1 to hold a pose while checking the art.

import { drawBee, drawPuff, type BeeMood, type PuffStyle } from '../src/art/characters';
import type { HatId, ExtraId } from '../src/art/outfits';
import { drawFriend, type FriendId } from '../src/art/friends';
import { drawFlower, flowerSizeScale, FLOWER_NAMES, FLOWER_RARITY, TIER_NAMES, type FlowerKind } from '../src/art/flowers';
import { ITEMS, howToUnlock, type Item, type Slot } from '../src/engine/unlocks';

const NEW_FLOWERS: readonly FlowerKind[] = [
  'primrose', 'daffodil', 'foxglove', 'hibiscus', 'cherryblossom', 'birdofparadise', 'passionflower', 'fuchsia',
  'candyfloss', 'crystalbloom', 'bubblebell', 'galaxybloom',
];
type Ctx = CanvasRenderingContext2D;
type Draw = (g: Ctx, w: number, h: number, t: number) => void;
const live: { c: HTMLCanvasElement; draw: Draw; seen: boolean }[] = [];
const dpr = Math.min(2, window.devicePixelRatio || 1);
const query = new URLSearchParams(location.search);
const heldMood = query.get('mood') as BeeMood | null;
const heldFacing = query.get('facing');

const spring = (slot: Slot): Item[] => ITEMS.filter((i) => i.slot === slot && i.id !== 'none' && (slot === 'friend' || i.flowers > 2600));
const HATS = spring('hat'), EXTRAS = spring('extra'), FRIENDS = spring('friend'), PUFFS = spring('puff');

// What Bumble has on in the garden. Until something is picked, it changes by itself.
const worn = { hat: 'bunny' as HatId, extra: 'butterflywings' as ExtraId, friend: 'dragon' as FriendId, puff: null as PuffStyle | null };
let picked = false;
const LOOKS: readonly (readonly [HatId, ExtraId, FriendId])[] = [
  ['bunny', 'butterflywings', 'kitten'], ['propeller', 'rocketpack', 'dragon'], ['strawberry', 'wateringcan', 'ladybird'], ['frog', 'ukulele', 'snail'],
  ['icecream', 'starshades', 'babybee'], ['teapot', 'lollipop', 'hedgehog'], ['nest', 'headphones', 'robin'], ['unicorn', 'balloons', 'firefly'],
];

/** Draws once at a fixed size, exactly as the game makes its thumbnails. */
function still(w: number, h: number, draw: Draw): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.className = 'thumb';
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  draw(g, w, h, 0.4);
  return c;
}

const cards: { el: HTMLElement; item: Item }[] = [];
function card(title: string, sub: string, big: Draw, thumb: HTMLCanvasElement, item?: Item): HTMLElement {
  const el = document.createElement(item ? 'button' : 'div');
  el.className = 'card';
  const b = document.createElement('canvas');
  b.className = 'big';
  live.push({ c: b, draw: big, seen: false });
  const row = document.createElement('div');
  row.className = 'row';
  const txt = document.createElement('div');
  const name = document.createElement('b');
  name.textContent = title;
  const small = document.createElement('small');
  small.textContent = sub;
  txt.append(name, small);
  row.append(thumb, txt);
  el.append(b, row);
  if (item) {
    el.setAttribute('aria-pressed', 'false');
    el.addEventListener('click', () => {
      if (!picked) { worn.hat = 'none'; worn.extra = 'none'; worn.friend = 'none'; picked = true; }
      const cur = worn as Record<Slot, string | null>;
      cur[item.slot] = cur[item.slot] === item.id ? (item.slot === 'puff' ? null : 'none') : item.id;
      showWorn();
    });
    cards.push({ el, item });
  }
  return el;
}
function showWorn(): void {
  const cur = worn as Record<Slot, string | null>;
  const on = ITEMS.filter((i) => i.id !== 'none' && cur[i.slot] === i.id);
  for (const { el, item } of cards) el.setAttribute('aria-pressed', String(picked && cur[item.slot] === item.id));
  document.getElementById('wearing')!.textContent = !picked ? 'Click any hat, extra, friend or puff below to try it on up here.'
    : on.length ? `In the garden now: ${on.map((i) => i.name).join(', ')}. Click one again to take it off.` : 'Bumble has nothing on. Click something below to try it.';
}

function section(title: string, note: string, els: HTMLElement[], cls = ''): void {
  const s = document.createElement('section');
  s.className = cls;
  const h = document.createElement('h2');
  h.textContent = `${title} (${els.length})`;
  const p = document.createElement('p');
  p.textContent = note;
  const grid = document.createElement('div');
  grid.className = 'grid';
  grid.append(...els);
  s.append(h, p, grid);
  document.getElementById('root')!.append(s);
}

const MOODS: readonly BeeMood[] = ['idle', 'cheer', 'happy'];
const moodAt = (t: number) => heldMood ?? MOODS[Math.floor(t / 3.2) % MOODS.length];
const facingAt = (t: number): 1 | -1 => (heldFacing ? (heldFacing === '-1' ? -1 : 1) : Math.floor(t / 8) % 2 ? -1 : 1);

function beeBig(hat: HatId, extra: ExtraId): Draw {
  return (g, w, h, t) => {
    const size = Math.min(w * 0.47, h * 0.5);
    drawBee(g, { x: w / 2, y: h * 0.64 + Math.sin(t * 1.6) * 3, size, time: t, mood: moodAt(t), facing: facingAt(t), tilt: Math.cos(t * 0.8) * 0.06, hat, extra });
  };
}
// The real thumbnails, as in src/main.ts.
const beeThumb = (hat: HatId, extra: ExtraId) => still(96, 78, (g, w, h, t) => {
  const size = Math.min(w * 0.56, h * 0.6);
  drawBee(g, { x: w / 2 + size * 0.1, y: h * 0.62, size, time: t, mood: 'idle', facing: 1, hat, extra });
});

function wordTag(g: Ctx, word: string, x: number, y: number, px: number): void {
  g.font = `600 ${px}px Fredoka, ui-rounded, 'Segoe UI', system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const tw = g.measureText(word).width + px * 1.1, th = px * 1.65;
  g.fillStyle = 'rgba(255,250,240,0.96)';
  g.beginPath(); g.roundRect(x - tw / 2, y, tw, th, th / 2); g.fill();
  g.strokeStyle = 'rgba(185,156,210,0.7)'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#3d2c4e'; g.fillText(word, x, y + th / 2 + 1);
}

section('🎩 Hats', 'Big picture first, then exactly how it looks in the wardrobe.', HATS.map((i) => card(i.name, howToUnlock(i), beeBig(i.id as HatId, 'none'), beeThumb(i.id as HatId, 'none'), i)));
section('🎀 Extras', 'Several of these do something when Bumble cheers.', EXTRAS.map((i) => card(i.name, howToUnlock(i), beeBig('none', i.id as ExtraId), beeThumb('none', i.id as ExtraId), i)));
section('🐞 Friends', 'A brand-new wardrobe tab: a little friend flies along behind Bumble in every game.', FRIENDS.map((i) => {
  const kind = i.id as FriendId;
  const big: Draw = (g, w, h, t) => {
    const f = facingAt(t);
    drawFriend(g, { kind, x: w / 2, y: h * 0.52 + Math.sin(t * 2.1) * 5, size: h * 0.62, time: t, mood: moodAt(t), facing: f, tilt: Math.cos(t * 1.1) * 0.06 });
  };
  const thumb = still(96, 78, (g, w, h, t) => drawFriend(g, { kind, x: w / 2, y: h * 0.54, size: h * 0.66, time: t }));
  return card(i.name, howToUnlock(i), big, thumb, i);
}));
section('🌬️ Puffs', 'These carry the words. Each comes in several colours; the last of the three is about to drift away.', PUFFS.map((i) => {
  const style = i.id as PuffStyle;
  const big: Draw = (g, w, h, t) => {
    const r = Math.min(h * 0.19, w * 0.135);
    ([[0.19, 0, 3, 'sun'], [0.5, 0, 10, 'puddle'], [0.81, Math.min(1, (t % 6) / 5), 29, 'kite']] as const).forEach(([fx, urgency, seed, word]) => {
      const x = w * fx, y = h * 0.42 + Math.sin(t * 1.3 + seed) * 5;
      drawPuff(g, { x, y, radius: r, time: t, seed, style, urgency });
      wordTag(g, word, x, y + r * 1.1, 14);
    });
  };
  const thumb = still(96, 78, (g, w, h, t) => drawPuff(g, { x: w / 2, y: h * 0.44, radius: Math.min(w, h) * 0.3, time: t, seed: 5, style }));
  return card(i.name, howToUnlock(i), big, thumb, i);
}));
section('🌸 Flowers', 'Left: growing from a seed, over and over. Right: fully grown.', NEW_FLOWERS.map((kind) => {
  const k = 1 / flowerSizeScale(kind);
  const big: Draw = (g, w, h, t) => {
    drawFlower(g, { kind, x: w * 0.24, y: h - 16, size: h * 0.56 * k, growth: Math.min(1, (t % 6) / 3), time: t, seed: 3 });
    drawFlower(g, { kind, x: w * 0.66, y: h - 16, size: h * 0.8 * k, growth: 1, time: t, seed: 7 });
  };
  const thumb = still(56, 66, (g, w, h) => drawFlower(g, { kind, x: w / 2, y: h - 4, size: h * 0.86 * k, growth: 1, time: 0, seed: 3 }));
  return card(FLOWER_NAMES[kind], TIER_NAMES[FLOWER_RARITY[kind]], big, thumb);
}), 'flowers');

document.getElementById('intro')!.textContent =
  `${HATS.length + EXTRAS.length + FRIENDS.length + PUFFS.length + NEW_FLOWERS.length} new things to find: ${HATS.length} hats, ${EXTRAS.length} extras, ${PUFFS.length} puffs, ${NEW_FLOWERS.length} flowers, and ${FRIENDS.length} little friends who fly along with Bumble.`;

// ---- the garden
const HERO_WORDS = ['daisy', 'robin', 'garden'];
const hero: Draw = (g, w, h, t) => {
  if (!picked) { const l = LOOKS[Math.floor(t / 5) % LOOKS.length]; worn.hat = l[0]; worn.extra = l[1]; worn.friend = l[2]; }
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#8fd0ff'); sky.addColorStop(0.6, '#d8f2ff'); sky.addColorStop(1, '#fff3d8');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s, v] of [[0.1, 0.16, 1, 5], [0.55, 0.1, 0.8, 7], [0.85, 0.24, 1.1, 4]]) {
    const x = ((cx * w + t * v) % (w + 240)) - 120, y = cy * h, r = h * 0.055 * s;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.arc(x + r * 1.2, y - r * 0.5, r * 1.25, 0, 7); g.arc(x + r * 2.5, y, r, 0, 7); g.rect(x, y, r * 2.5, r); g.fill();
  }
  const hill = (base: number, amp: number, k: number, ph: number, col: string) => {
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h * base + Math.sin((x / w) * k + ph) * h * amp);
    g.lineTo(w, h); g.closePath(); g.fillStyle = col; g.fill();
  };
  hill(0.76, 0.05, 5, 0.6, '#c3e59a');
  hill(0.84, 0.035, 7, 2.4, '#a8d672');
  hill(0.92, 0.015, 9, 1, '#86c25a');
  // every other new flower on a narrow screen, so they don't crowd
  const kinds = w < 640 ? NEW_FLOWERS.filter((_, i) => i % 2) : NEW_FLOWERS;
  kinds.forEach((kind, i) => {
    const x = w * ((i + 0.5) / kinds.length);
    drawFlower(g, { kind, x, y: h * (0.955 + (i % 2) * 0.025), size: Math.min(h * 0.3, (w / kinds.length) * 1.45), growth: 1, time: t, seed: 7 + i, sway: 0.4 });
  });
  const r = Math.min(h * 0.075, w * 0.06);
  HERO_WORDS.forEach((word, i) => {
    const style = worn.puff ?? (PUFFS[(Math.floor(t / 5) * 3 + i) % PUFFS.length].id as PuffStyle);
    const x = w * (0.62 + i * 0.145) + Math.sin(t * 0.5 + i * 2) * 8, y = h * [0.25, 0.4, 0.18][i] + Math.sin(t * 1.1 + i) * 7;
    drawPuff(g, { x, y, radius: r, time: t, seed: 4 + i * 5, style, urgency: 0 });
    wordTag(g, word, x, y + r * 1.12, Math.max(12, r * 0.42));
  });
  const size = Math.min(h * 0.2, w * 0.14);
  const bx = w * 0.32 + Math.sin(t * 0.55) * w * 0.04, by = h * 0.4 + Math.sin(t * 1.3) * h * 0.025;
  const mood: BeeMood = heldMood ?? (t % 5 > 3.4 ? 'cheer' : 'idle');
  if (worn.friend !== 'none') drawFriend(g, { kind: worn.friend, x: bx - size * 1.6 + Math.sin(t * 1.1) * 4, y: by + size * 0.35 + Math.sin(t * 1.9 + 1) * 6, size: size * 0.62, time: t, mood, facing: 1, tilt: Math.cos(t) * 0.06 });
  drawBee(g, { x: bx, y: by, size, time: t, mood, facing: 1, tilt: Math.cos(t * 0.9) * 0.05, hat: worn.hat, extra: worn.extra });
};
live.push({ c: document.getElementById('hero') as HTMLCanvasElement, draw: hero, seen: true });
showWorn();

// Only the pictures on screen are drawn, so the page stays smooth.
const watcher = new IntersectionObserver((es) => { for (const e of es) { const l = live.find((x) => x.c === e.target); if (l) l.seen = e.isIntersecting; } }, { rootMargin: '80px' });
for (const l of live) watcher.observe(l.c);

function frame(now: number): void {
  const t = now / 1000;
  for (const { c, draw, seen } of live) {
    if (!seen) continue;
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    draw(g, w, h, t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
