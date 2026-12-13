// Who can bite here, and how likely each fish is. Pure and testable.
import { speciesOfWater } from '../data/species-roster.js';
import { tackleById } from '../data/tackle-catalog.js';
import { periodAt } from '../core/game-clock.js';
import { clamp } from '../core/math-kit.js';

const PERIOD_INDEX = { dawn: 0, day: 1, dusk: 2, night: 3 };
const RARITY_FACTOR = { common: 1, uncommon: 0.45, rare: 0.3, legendary: 0.16 };

export function depthFactor(species, depthM, floorM) {
  if (species.depth === 'bottom') {
    return depthM >= floorM - 1.2 ? 1 : depthM >= floorM - 3 ? 0.45 : 0.12;
  }
  const [lo, hi] = species.depth;
  if (depthM >= lo && depthM <= hi) return 1;
  const outside = depthM < lo ? lo - depthM : depthM - hi;
  return clamp(1 - outside / 2.6, 0.08, 1);
}

export function lureFactor(species, lureId) {
  if (species.bestLures.includes(lureId)) return 1.9;
  const lure = tackleById(lureId);
  if (lure && lure.also && lure.also.includes(species.archetype)) return 0.95;
  return 0.3;
}

export function computeOdds(input) {
  const {
    waterId, zoneId, depthM, floorM, minute, weather, lureId, lineId,
    aurora = false, legendBitten = [],
  } = input;
  const period = periodAt(minute);
  const line = tackleById(lineId);
  const rows = [];
  for (const species of speciesOfWater(waterId)) {
    if (!species.zones.includes(zoneId)) continue;
    const hour = species.hours[PERIOD_INDEX[period]];
    if (hour === 0) continue;
    if (species.auroraOnly && !aurora) continue;
    let score = hour * hour;
    score *= depthFactor(species, depthM, floorM);
    score *= lureFactor(species, lureId);
    score *= RARITY_FACTOR[species.rarity];
    if (species.weathers.includes(weather)) score *= 1.55;
    if (species.wary) score *= line ? line.stealth : 0.85;
    if (species.auroraBoost && aurora) score *= 2.2;
    if (species.rarity === 'legendary' && legendBitten.includes(species.id)) score *= 0.25;
    if (score > 0.004) rows.push({ species, score });
  }
  rows.sort((a, b) => b.score - a.score);
  const total = rows.reduce((n, r) => n + r.score, 0);
  // Cap the legendary at 4 percent of the whole cast.
  const legend = rows.find((r) => r.species.rarity === 'legendary');
  let quiet = 12;
  if (legend && total > 0) {
    // Solve legend / ((others + legend) * 1.136) = 0.04 exactly.
    const others = total - legend.score;
    const capped = (0.04 * 1.136 * others) / (1 - 0.04 * 1.136);
    if (legend.score > capped) legend.score = capped;
  }
  const newTotal = rows.reduce((n, r) => n + r.score, 0);
  const quietS = quietScore(newTotal);
  const denom = newTotal + quietS;
  for (const row of rows) {
    row.pct = denom > 0 ? (row.score / denom) * 100 : 0;
  }
  quiet = denom > 0 ? (quietS / denom) * 100 : 100;
  return { rows, quietPct: quiet, period };
}

function quietScore(total) {
  // Tuned so the worked example lands near 12 percent quiet.
  return total * 0.136;
}

export function pickFromOdds(odds, rng) {
  const roll = rng.next() * 100;
  let acc = 0;
  for (const row of odds.rows) {
    acc += row.pct;
    if (roll < acc) return row.species;
  }
  return null;
}

export function rollWeight(species, rng) {
  const t = Math.pow(rng.next(), 1.35);
  return species.weightMin + t * (species.weightMax - species.weightMin);
}

export function bestBitePeriods(waterId, zoneId) {
  const totals = [0, 0, 0, 0];
  for (const species of speciesOfWater(waterId)) {
    if (zoneId && !species.zones.includes(zoneId)) continue;
    species.hours.forEach((h, i) => { totals[i] += h * h; });
  }
  const max = Math.max(...totals);
  return totals.map((t) => t / max);
}
