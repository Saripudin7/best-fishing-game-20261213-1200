// species.js — the fish catalogue: where each species lives, when it bites,
// how it fights, what it is worth, and the colours it is painted with.

export const SPOTS = [
  { id: "pier", name: "Old Pier", depth: 0.45, blurb: "Shallow, kind water under the planks." },
  { id: "mouth", name: "River Mouth", depth: 0.68, blurb: "Brackish current; travellers pass here." },
  { id: "reef", name: "Reef Rocks", depth: 0.95, blurb: "Deep and snaggy. Big shapes below." },
];

export const TIMES = [
  { id: "morning", name: "Morning", sky: ["#f7c98b", "#f2e3c2", "#bcd9e8"], sun: [740, 120], sunColor: "#fff2c4", water: ["#3f7f96", "#1d4e63"], glow: 0.35 },
  { id: "midday", name: "Midday", sky: ["#7ec3e8", "#bfe6f2", "#e8f6ef"], sun: [560, 74], sunColor: "#fffbe8", water: ["#2f8fae", "#155e78"], glow: 0.15 },
  { id: "dusk", name: "Dusk", sky: ["#5a4a86", "#c65f6e", "#f2a65e"], sun: [700, 252], sunColor: "#ffb35e", water: ["#35617f", "#173d59"], glow: 0.8 },
  { id: "night", name: "Night", sky: ["#0d1830", "#1c2f52", "#2c4a6e"], sun: [760, 92], sunColor: "#eef3ff", water: ["#1d4560", "#0c2a44"], glow: 0.5 },
];

// shape: body plan used by fish-art.js. fight: 0 gentle .. 1 furious.
// spots/times: weights; 0 means it never shows there/then.
export const SPECIES = [
  { id: "minnow", name: "Glass Minnow", shape: "slim", rarity: "common", minKg: 0.1, maxKg: 0.4, coinsPerKg: 14, fight: 0.12,
    body: "#cfe3e8", belly: "#f4fbfd", fin: "#9fc4cf", pattern: "stripe", accent: "#6fa8ba",
    spots: [5, 4, 1], times: [4, 5, 3, 1], flavour: "Nearly see-through; the pier cats adore it." },
  { id: "perch", name: "Amber Perch", shape: "perch", rarity: "common", minKg: 0.4, maxKg: 1.6, coinsPerKg: 18, fight: 0.3,
    body: "#d99a3d", belly: "#f6ddae", fin: "#a96a24", pattern: "bars", accent: "#7c4a12",
    spots: [5, 3, 1], times: [4, 4, 4, 1], flavour: "Golden sides, honest pull, good supper." },
  { id: "mackerel", name: "Silver Mackerel", shape: "slim", rarity: "common", minKg: 0.5, maxKg: 1.8, coinsPerKg: 20, fight: 0.42,
    body: "#7fa6b8", belly: "#eef6f8", fin: "#4d7387", pattern: "zigzag", accent: "#2e5468",
    spots: [2, 5, 3], times: [5, 4, 3, 1], flavour: "Runs in bright schools through the current." },
  { id: "snapper", name: "Ember Snapper", shape: "perch", rarity: "uncommon", minKg: 0.9, maxKg: 3.4, coinsPerKg: 30, fight: 0.55,
    body: "#c74b3a", belly: "#f2c4a0", fin: "#8f2f22", pattern: "scale", accent: "#ff9a5e",
    spots: [1, 3, 5], times: [2, 3, 5, 2], flavour: "Glows like a coal when the light goes." },
  { id: "grouper", name: "Coral Grouper", shape: "bulky", rarity: "uncommon", minKg: 1.6, maxKg: 5.5, coinsPerKg: 32, fight: 0.62,
    body: "#8a5a44", belly: "#d9b48f", fin: "#5f3a2a", pattern: "spots", accent: "#e8c98f",
    spots: [0, 1, 5], times: [2, 4, 3, 2], flavour: "Lives in one hole and defends it like rent." },
  { id: "catfish", name: "Night Catfish", shape: "catfish", rarity: "uncommon", minKg: 1.2, maxKg: 4.6, coinsPerKg: 28, fight: 0.58,
    body: "#4a5568", belly: "#aebdd0", fin: "#2f3a4a", pattern: "plain", accent: "#d8e2ee",
    spots: [3, 5, 1], times: [0, 0, 3, 6], flavour: "Whiskers first, questions later. Only after dark." },
  { id: "puffer", name: "Pearl Puffer", shape: "puffer", rarity: "uncommon", minKg: 0.6, maxKg: 2.0, coinsPerKg: 36, fight: 0.35,
    body: "#e8d9a8", belly: "#fdf6dd", fin: "#c2a55e", pattern: "dots", accent: "#8a6d2e",
    spots: [3, 2, 4], times: [3, 5, 2, 1], flavour: "Inflates with outrage at being caught." },
  { id: "eel", name: "Moon Eel", shape: "eel", rarity: "rare", minKg: 0.8, maxKg: 3.0, coinsPerKg: 55, fight: 0.7,
    body: "#5e7f9e", belly: "#cfdce8", fin: "#3d5a76", pattern: "band", accent: "#eef4ff",
    spots: [1, 4, 3], times: [0, 0, 2, 6], flavour: "A ribbon of moonlight that ties knots in line." },
  { id: "ray", name: "Velvet Ray", shape: "ray", rarity: "rare", minKg: 2.5, maxKg: 8.0, coinsPerKg: 48, fight: 0.74,
    body: "#6a5a8c", belly: "#d9d2ea", fin: "#4a3d68", pattern: "stars", accent: "#f2e6ff",
    spots: [0, 2, 5], times: [1, 2, 4, 4], flavour: "Flies slowly under the reef, unbothered." },
  { id: "koi", name: "Lantern Koi", shape: "koi", rarity: "rare", minKg: 1.0, maxKg: 3.6, coinsPerKg: 70, fight: 0.5,
    body: "#f2ede2", belly: "#ffffff", fin: "#e08a3c", pattern: "patches", accent: "#d94f30",
    spots: [4, 3, 0], times: [3, 2, 5, 2], flavour: "Carries its own sunset in orange patches." },
  { id: "sturgeon", name: "Old Sturgeon", shape: "sturgeon", rarity: "legendary", minKg: 6.0, maxKg: 16.0, coinsPerKg: 90, fight: 0.92,
    body: "#5c6658", belly: "#c9cfc0", fin: "#3c443a", pattern: "plates", accent: "#e8e2c8",
    spots: [0, 3, 4], times: [2, 1, 3, 4], flavour: "Older than the pier. The whole village knows its name." },
  { id: "lantern", name: "Abyss Lanternfish", shape: "lantern", rarity: "legendary", minKg: 0.5, maxKg: 1.8, coinsPerKg: 140, fight: 0.66,
    body: "#24304f", belly: "#54648c", fin: "#141d33", pattern: "glow", accent: "#ffe98a",
    spots: [0, 0, 6], times: [0, 0, 1, 6], flavour: "Its lamp only lights in true dark, over deep reef." },
];

export const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, legendary: 3 };

// Weighted pick honouring spot, time of day, bait quality and cast distance.
// Deeper/farther casts and better bait tilt the table toward rare fish.
export function pickSpecies(rng, spotIndex, timeIndex, baitTier, castReach) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = s.spots[spotIndex] * s.times[timeIndex];
    if (w <= 0) return 0;
    const rareBoost = 1 + baitTier * 0.55 + castReach * 0.5;
    if (s.rarity === "rare") w *= rareBoost;
    if (s.rarity === "legendary") w *= rareBoost * rareBoost * 0.55;
    if (s.rarity === "common") w /= 1 + baitTier * 0.25;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few are whoppers
  return species.minKg + t * (species.maxKg - species.minKg);
}

export function fishValue(species, kg) {
  return Math.max(2, Math.round(kg * species.coinsPerKg));
}
