// What a fish is worth, and the size badge it earns.
export function sizeBadge(weightLb, species) {
  const t = (weightLb - species.weightMin) / (species.weightMax - species.weightMin);
  if (species.rarity === 'legendary') return 'LEGEND';
  if (t >= 0.82) return 'TROPHY';
  if (t >= 0.58) return 'L';
  if (t >= 0.3) return 'M';
  return 'S';
}

export function fishValue(weightLb, species, opts = {}) {
  let value = weightLb * species.coinPerLb;
  if (opts.clean) value *= 1.15;
  if (opts.perfect) value *= 1.2;
  return Math.round(value);
}

export function formatWeight(weightLb) {
  return `${weightLb.toFixed(weightLb < 1 ? 2 : 1)} lb`;
}
export function formatLength(weightLb, species) {
  const t = (weightLb - species.weightMin) / (species.weightMax - species.weightMin);
  const cm = Math.round(14 + t * 52 + species.weightMax * 0.6);
  return `${cm} cm`;
}
