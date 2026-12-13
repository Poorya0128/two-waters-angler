// The 24 species: where they live, when they bite, and how they fight.
const W = { C: 'clear', B: 'breezy', D: 'drizzle', F: 'fog', S: 'storm', N: 'snow' };
const RARITY = { c: 'common', u: 'uncommon', r: 'rare', L: 'legendary' };

// id, name, water, archetype, zones, depth, hours, weather, best lures, rarity,
// weight lb, coin/lb, hand, window factor, line class, stamina, run chance, run speed, notes
const ROWS = [
  ['pebble-perch', 'Pebble Perch', 'willow', 'perch', ['lily', 'reeds'], [0.5, 3], '2310', 'C', ['worm', 'grub'], 'c', [0.3, 1.8], 14, 'knock', 1.0, 3, 5, 0.25, 1.6, ''],
  ['lilypad-sunfish', 'Lilypad Sunfish', 'willow', 'disc', ['lily'], [0.2, 1.5], '1310', 'C', ['worm', 'cricket'], 'c', [0.2, 1.1], 16, 'rattle', 1.0, 2, 4, 0.15, 1.2, ''],
  ['silver-rudd', 'Silver Rudd', 'willow', 'minnow', ['lily'], [0.2, 1.2], '1320', 'CB', ['cricket', 'bread'], 'c', [0.2, 1.3], 12, 'snatch', 1.0, 2, 4, 0.30, 1.8, ''],
  ['dusk-bream', 'Dusk Bream', 'willow', 'carp', ['reeds'], [2, 5], '1031', 'D', ['corn', 'bread'], 'c', [0.6, 4], 15, 'lift', 1.1, 5, 7, 0.20, 1.4, ''],
  ['moss-tench', 'Moss Tench', 'willow', 'carp', ['lily', 'reeds'], [1, 3], '3112', 'FD', ['worm', 'corn'], 'u', [1, 6], 20, 'lift', 1.1, 7, 10, 0.25, 1.6, ''],
  ['reedline-pike', 'Reedline Pike', 'willow', 'pike', ['reeds'], [1, 4], '1230', 'BF', ['spoon', 'plug'], 'u', [2, 14], 24, 'slide', 0.9, 10, 9, 0.55, 3.2, 'leaps'],
  ['marsh-bass', 'Marsh Bass', 'willow', 'percoid', ['reeds'], [0.2, 3], '2130', 'B', ['cricket', 'plug'], 'u', [1, 7], 21, 'snatch', 1.0, 7, 8, 0.45, 2.6, 'leaps'],
  ['copper-carp', 'Copper Carp', 'willow', 'carp', ['reeds', 'hollow'], [2, 7], '2131', 'D', ['corn', 'gold'], 'u', [2, 12], 22, 'lift', 1.0, 10, 14, 0.40, 2.4, ''],
  ['whiskered-mudcat', 'Whiskered Mudcat', 'willow', 'catfish', ['hollow'], 'bottom', '0113', 'DS', ['worm', 'shrimp'], 'u', [3, 16], 18, 'sink', 1.2, 12, 14, 0.30, 1.8, ''],
  ['willow-eel', 'Willow Eel', 'willow', 'eel', ['lily', 'hollow'], 'bottom', '0013', 'SD', ['worm'], 'u', [1, 6], 26, 'sink', 1.0, 6, 10, 0.35, 2.0, ''],
  ['ghost-koi', 'Ghost Koi', 'willow', 'carp', ['lily'], [0.5, 2], '3100', 'CF', ['gold', 'bread'], 'r', [3, 11], 40, 'lift', 1.0, 10, 12, 0.30, 2.0, 'wary'],
  ['old-gilt-jaw', 'Old Gilt-Jaw', 'willow', 'carp', ['hollow'], [7, 10], '1031', 'DS', ['gold'], 'L', [18, 34], 30, 'lift', 1.2, 20, 30, 0.50, 2.8, 'legendary'],
  ['ice-smelt', 'Ice Smelt', 'frostlight', 'minnow', ['shelf'], [0.5, 2.5], '2103', 'N', ['grub', 'glow'], 'c', [0.05, 0.3], 40, 'rattle', 0.9, 2, 2, 0.20, 1.2, ''],
  ['frost-perch', 'Frost Perch', 'frostlight', 'perch', ['shelf'], [1, 3], '1310', '', ['grub', 'worm'], 'c', [0.3, 1.5], 18, 'knock', 1.0, 3, 5, 0.25, 1.6, ''],
  ['glass-cisco', 'Glass Cisco', 'frostlight', 'minnow', ['shelf', 'ledge'], [1, 4], '3110', 'C', ['grub', 'glow'], 'c', [0.3, 1.5], 20, 'snatch', 1.0, 3, 5, 0.30, 2.0, ''],
  ['frost-char', 'Frost Char', 'frostlight', 'salmonid', ['ledge'], [2, 6], '1023', 'N', ['glow', 'grub'], 'c', [1, 6], 22, 'knock', 1.0, 6, 8, 0.35, 2.2, ''],
  ['deepwater-sculpin', 'Deepwater Sculpin', 'frostlight', 'sculpin', ['deep'], 'bottom', '1111', '', ['grub', 'worm'], 'c', [0.1, 0.5], 30, 'rattle', 0.9, 2, 3, 0.10, 1.0, ''],
  ['ice-pike', 'Ice Pike', 'frostlight', 'pike', ['ledge'], [1.5, 5], '3120', 'F', ['plug', 'spoon'], 'u', [3, 15], 22, 'slide', 0.9, 10, 10, 0.50, 3.0, ''],
  ['aurora-whitefish', 'Aurora Whitefish', 'frostlight', 'salmonid', ['ledge'], [3, 6], '0013', 'N', ['glow'], 'u', [1, 5], 26, 'lift', 1.0, 6, 8, 0.25, 1.8, 'aurora-boost'],
  ['ribbon-burbot', 'Ribbon Burbot', 'frostlight', 'eel', ['deep'], 'bottom', '0013', 'NS', ['worm', 'glow'], 'u', [2, 10], 20, 'sink', 1.1, 8, 10, 0.30, 1.8, ''],
  ['glacier-laker', 'Glacier Lake Trout', 'frostlight', 'salmonid', ['deep'], [5, 10], '1220', 'C', ['spoon', 'plug'], 'u', [4, 20], 18, 'slide', 1.0, 14, 14, 0.45, 2.6, ''],
  ['starlit-grayling', 'Starlit Grayling', 'frostlight', 'grayling', ['shelf'], [0.5, 2], '0003', 'N', ['glow'], 'r', [1, 4], 40, 'knock', 1.0, 4, 7, 0.35, 2.2, 'aurora-only'],
  ['midnight-muskie', 'Midnight Muskie', 'frostlight', 'pike', ['deep'], [3, 8], '0023', 'SN', ['plug'], 'r', [10, 40], 22, 'slide', 0.9, 20, 18, 0.60, 3.4, ''],
  ['aurora-lanternjaw', 'Aurora Lanternjaw', 'frostlight', 'angler', ['deep'], [8, 10.5], '0003', 'NC', ['glow'], 'L', [12, 30], 50, 'sink', 1.1, 20, 30, 0.35, 2.0, 'legendary aurora-only'],
];

export const SPECIES = ROWS.map((r) => ({
  id: r[0], name: r[1], waterId: r[2], archetype: r[3], zones: r[4],
  depth: r[5], hours: r[6].split('').map(Number),
  weathers: r[7].split('').filter(Boolean).map((c) => W[c]),
  bestLures: r[8], rarity: RARITY[r[9]],
  weightMin: r[10][0], weightMax: r[10][1], coinPerLb: r[11],
  handId: r[12], windowFactor: r[13], lineClass: r[14],
  stamina: r[15], runChance: r[16], runSpeed: r[17],
  leaps: r[18].includes('leaps'),
  wary: r[18].includes('wary'),
  auroraOnly: r[18].includes('aurora-only'),
  auroraBoost: r[18].includes('aurora-boost'),
}));

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}
export function speciesOfWater(waterId) {
  return SPECIES.filter((s) => s.waterId === waterId);
}
export function medianWeight(species) {
  return species.weightMin + 0.3078 * (species.weightMax - species.weightMin);
}
export function bestPeriodIndex(species) {
  let best = 0;
  for (let i = 1; i < 4; i++) {
    if (species.hours[i] > species.hours[best]) best = i;
  }
  return best;
}
