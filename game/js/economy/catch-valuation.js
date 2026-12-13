// Weight, size class, length and coin value of a landed catch (§2.14).
import { ARCHETYPES } from '../fish/fish-archetypes.js';
import { clamp } from '../core/math-kit.js';

export const SIZE_MULT = {
  S: 1.00,
  M: 1.15,
  L: 1.35,
  TROPHY: 1.80,
  LEGEND: 1.60,
};

export const RARITY_MULT = {
  common: 1.0,
  uncommon: 1.2,
  rare: 1.6,
  legendary: 2.0,
};

export function rollWeight(species, rng) {
  const f = Math.pow(rng.next(), 1.7);
  const raw = species.weightMin + f * (species.weightMax - species.weightMin);
  return raw < 1 ? Math.round(raw * 100) / 100 : Math.round(raw * 10) / 10;
}

export function sizeClassOf(weightLb, species) {
  if (species.rarity === 'legendary') return 'LEGEND';
  const span = Math.max(0.01, species.weightMax - species.weightMin);
  const f = clamp((weightLb - species.weightMin) / span, 0, 1);
  if (f >= 0.92) return 'TROPHY';
  if (f >= 0.70) return 'L';
  if (f >= 0.35) return 'M';
  return 'S';
}

export function sizeBadge(weightLb, species) {
  return sizeClassOf(weightLb, species);
}

export function lengthCm(weightLb, species) {
  const k = ARCHETYPES[species.archetype]?.k ?? 22;
  return Math.max(1, Math.round(k * Math.cbrt(Math.max(0.01, weightLb))));
}

export function catchValue(species, weightLb, clean = false, perfect = false) {
  const cls = sizeClassOf(weightLb, species);
  const sizeMult = SIZE_MULT[cls] ?? 1;
  const rarityMult = RARITY_MULT[species.rarity] ?? 1;
  const bonusMult = (clean ? 1.10 : 1) * (perfect ? 1.20 : 1);
  return Math.max(1, Math.round(weightLb * species.coinPerLb * sizeMult * rarityMult * bonusMult));
}

export function fishValue(weightLb, species, opts = {}) {
  return catchValue(species, weightLb, Boolean(opts.clean), Boolean(opts.perfect));
}

export function formatWeight(weightLb) {
  return `${Number(weightLb).toFixed(weightLb < 1 ? 2 : 1)} lb`;
}

export function formatLength(weightLb, species) {
  return `${lengthCm(weightLb, species)} cm`;
}
