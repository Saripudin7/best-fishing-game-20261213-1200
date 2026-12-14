// gear.js — the tackle shop: rods, line and bait that change how a cast
// flies, how much tension the line survives, and what comes to look.

export const GEAR = [
  { id: "rod2", slot: "rod", tier: 1, name: "Bamboo Rod Mk II", price: 60,
    desc: "Longer, springier. Casts reach 25% farther into deep water." },
  { id: "rod3", slot: "rod", tier: 2, name: "Carbon Dusk Rod", price: 180,
    desc: "Feather-light and far-reaching. +55% cast reach, softer hook-set." },
  { id: "line2", slot: "line", tier: 1, name: "Braided Line", price: 50,
    desc: "Holds 40% more tension before it snaps on a surge." },
  { id: "line3", slot: "line", tier: 2, name: "Silk-Core Line", price: 150,
    desc: "Nearly unbreakable: +90% tension, and slack forgives longer." },
  { id: "bait2", slot: "bait", tier: 1, name: "Shrimp Paste Bait", price: 45,
    desc: "Smells wonderful (to fish). Rare species visit far more often." },
  { id: "bait3", slot: "bait", tier: 2, name: "Glow Worm Bait", price: 140,
    desc: "Shines in deep and dark water. Legends notice it." },
  { id: "reel2", slot: "reel", tier: 1, name: "Smooth Reel", price: 70,
    desc: "Reels 30% faster and tires the fish sooner." },
  { id: "basket2", slot: "basket", tier: 1, name: "Big Woven Basket", price: 40,
    desc: "Four extra casts every day before the light goes." },
];

export function gearStats(owned) {
  const tier = (slot) => GEAR.reduce(
    (best, g) => (g.slot === slot && owned.has(g.id) ? Math.max(best, g.tier) : best), 0);
  const rod = tier("rod"), line = tier("line"), bait = tier("bait");
  return {
    rodTier: rod,
    lineTier: line,
    baitTier: bait,
    castReach: [1, 1.25, 1.55][rod],
    tensionLimit: [1, 1.4, 1.9][line],
    slackGrace: [1, 1.15, 1.45][line],
    reelSpeed: owned.has("reel2") ? 1.3 : 1,
    castsPerDay: owned.has("basket2") ? 16 : 12,
  };
}

export function gearName(owned, slot, fallback) {
  let name = fallback, best = -1;
  for (const g of GEAR) {
    if (g.slot === slot && owned.has(g.id) && g.tier > best) { best = g.tier; name = g.name; }
  }
  return name;
}
