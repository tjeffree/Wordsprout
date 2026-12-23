import { describe, it, expect } from 'vitest';
import { ITEMS, itemsFor, progressOf, isUnlocked, unlockedIds, nextUnlock, howToUnlock, key, type Progress } from '../../src/engine/unlocks';
import { HATS, EXTRAS } from '../../src/art/outfits';
import { PUFF_STYLES } from '../../src/art/characters';
import { FRIENDS } from '../../src/art/friends';
import { FLOWER_KINDS, FLOWER_RARITY } from '../../src/art/flowers';

const ZERO: Progress = {
  flowers: 0, maxLevel: 1, pbs: 0, bestStreak: 0, spelled: 0, kinds: 0, legendary: 0, mythic: 0,
  bees: 0, firstTime: 0, golden: 0, perfect: 0, letters: 0, days: 0, bestRun: 0, games: 0, rare: 0,
};

describe('Bumble’s Wardrobe unlocks', () => {
  it('has one item for every hat, extra, puff style and friend there is art for', () => {
    expect(itemsFor('hat').map((i) => i.id)).toEqual([...HATS]);
    expect(itemsFor('extra').map((i) => i.id)).toEqual([...EXTRAS]);
    expect(itemsFor('puff').map((i) => i.id)).toEqual([...PUFF_STYLES]);
    expect(itemsFor('friend').map((i) => i.id)).toEqual([...FRIENDS]);
    expect(new Set(ITEMS.map(key)).size).toBe(ITEMS.length);
  });

  it('starts with plain Bumble and the dandelion puff', () => {
    expect([...unlockedIds(ZERO)].sort()).toEqual(['extra:none', 'friend:none', 'hat:none', 'puff:dandelion']);
  });

  it('unlocks everything just by growing flowers, whatever else happens', () => {
    const most = Math.max(...ITEMS.map((i) => i.flowers));
    expect(most).toBeLessThanOrEqual(4500);
    for (const i of ITEMS) expect(isUnlocked(i, { ...ZERO, flowers: most })).toBe(true);
  });

  it('orders each slot from soonest to latest', () => {
    for (const slot of ['hat', 'extra', 'puff', 'friend'] as const) {
      const f = itemsFor(slot).map((i) => i.flowers);
      expect(f).toEqual([...f].sort((a, b) => a - b));
    }
  });

  it('lets another goal unlock an item sooner', () => {
    const crown = ITEMS.find((i) => i.id === 'crown')!;
    expect(isUnlocked(crown, { ...ZERO, flowers: 50 })).toBe(false);
    expect(isUnlocked(crown, { ...ZERO, flowers: 50, mythic: 1 })).toBe(true);
    const cap = ITEMS.find((i) => i.id === 'graduation')!;
    expect(isUnlocked(cap, { ...ZERO, spelled: 30 })).toBe(true);
    expect(howToUnlock(cap)).toBe('Grow 250 flowers, or spell 30 words in the Spelling Bee');
  });

  it('has new treasures for a gardener who has everything from the first set', () => {
    const firstSet = { ...ZERO, flowers: 1000, maxLevel: 24, pbs: 9, bestStreak: 50, spelled: 200, kinds: 26, legendary: 5, mythic: 2 };
    const locked = ITEMS.filter((i) => !isUnlocked(i, firstSet));
    for (const slot of ['hat', 'extra', 'puff'] as const) expect(locked.filter((i) => i.slot === slot).length).toBeGreaterThanOrEqual(5);
    // Every one of them can also be won through the Spelling Bee, the stats or the flower collection.
    for (const i of locked) expect(i.alt).toBeDefined();
    expect(nextUnlock(firstSet)).toMatchObject({ item: { id: 'snowflake' }, more: 50 });
    const snow = ITEMS.find((i) => i.id === 'snowflake')!;
    expect(isUnlocked(snow, { ...firstSet, bees: 1 })).toBe(true);
    expect(howToUnlock(snow)).toBe('Grow 1050 flowers, or finish a Spelling Bee');
    expect(howToUnlock(ITEMS.find((i) => i.id === 'wand')!)).toBe('Grow 2400 flowers, or discover 37 kinds of flower');
    expect(howToUnlock(ITEMS.find((i) => i.id === 'backpack')!)).toBe('Grow 2000 flowers, or type 10,000 letters');
  });

  it('has a spring set for a gardener who has all of the winter one', () => {
    // Everything there was before the spring set, won by flowers alone.
    const winterDone = { ...ZERO, flowers: 2600 };
    const locked = ITEMS.filter((i) => !isUnlocked(i, winterDone));
    expect(locked.filter((i) => i.slot === 'hat')).toHaveLength(8);
    expect(locked.filter((i) => i.slot === 'extra')).toHaveLength(8);
    expect(locked.filter((i) => i.slot === 'puff')).toHaveLength(7);
    for (const i of locked) expect(i.alt).toBeDefined();
    expect(nextUnlock(winterDone)).toMatchObject({ item: { id: 'egg' }, more: 50 });
    expect(howToUnlock(ITEMS.find((i) => i.id === 'doughnut')!)).toBe('Grow 2800 flowers, or play 50 games');
    expect(howToUnlock(ITEMS.find((i) => i.id === 'wateringcan')!)).toBe('Grow 3200 flowers, or grow 100 rare flowers');
    expect(howToUnlock(ITEMS.find((i) => i.id === 'dragon')!)).toBe('Grow 4200 flowers, or discover every kind of flower');
  });

  it('gives everyone a first friend early on', () => {
    expect(isUnlocked(itemsFor('friend')[1], { ...ZERO, flowers: 150 })).toBe(true);
  });

  it('never locks a treasure again because new flowers were added', () => {
    // A gardener who had found all 37 kinds there were in the winter (10 Legendary or Mythic, 3 of them Mythic).
    const winner = { ...ZERO, flowers: 900, kinds: 37, legendary: 10, mythic: 3 };
    for (const id of ['wand', 'ghost', 'astronaut', 'toadstool']) expect(isUnlocked(ITEMS.find((i) => i.id === id)!, winner), id).toBe(true);
  });

  it('only asks for flowers that exist', () => {
    const tiers = FLOWER_KINDS.map((k) => FLOWER_RARITY[k]);
    const most = { kinds: tiers.length, legendary: tiers.filter((t) => t >= 3).length, mythic: tiers.filter((t) => t >= 4).length };
    for (const i of ITEMS) for (const s of ['kinds', 'legendary', 'mythic'] as const) if (i.alt?.stat === s) expect(i.alt.n, i.id).toBeLessThanOrEqual(most[s]);
  });

  it('points at the nearest locked item', () => {
    expect(nextUnlock(ZERO)).toMatchObject({ item: { id: 'flowercrown' }, more: 20 });
    expect(nextUnlock({ ...ZERO, flowers: 25 })).toMatchObject({ item: { id: 'bowtie' }, more: 10 });
    expect(nextUnlock({ ...ZERO, flowers: 5000 })).toBeNull();
  });

  it('reads a gardener’s progress', () => {
    const pr = progressOf({ totalFlowers: 42, discovered: ['daisy', 'rose', 'starbloom', 'rainbowbloom'], skill: { level: 9 }, maxLevel: 12, pbs: 2 });
    expect(pr).toEqual({ ...ZERO, flowers: 42, maxLevel: 12, pbs: 2, kinds: 4, legendary: 2, mythic: 1 });
    // Stats-based goals read the gardener's stats.
    expect(progressOf({ totalFlowers: 0, discovered: [], skill: { level: 1 }, stats: { bees: 2, firstTime: 30, golden: 4, days: 9, bestRun: 3, games: 12, rare: 6 } }))
      .toMatchObject({ games: 12, rare: 6, bees: 2, firstTime: 30, golden: 4, days: 9, bestRun: 3, perfect: 0, letters: 0 });
    // A gardener from before the wardrobe has no maxLevel yet: their current level counts.
    expect(progressOf({ totalFlowers: 0, discovered: [], skill: { level: 7 } }).maxLevel).toBe(7);
  });
});
