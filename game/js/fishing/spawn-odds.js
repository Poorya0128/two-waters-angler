// Who can bite here, and how likely each fish is (§2.13). Pure and testable.
import { speciesOfWater } from '../data/species-roster.js';
import { tackleById } from '../data/tackle-catalog.js';
import { periodAt } from '../core/game-clock.js';
import { clamp } from '../core/math-kit.js';

const PERIOD_INDEX = { dawn: 0, day: 1, dusk: 2, night: 3 };
const RARITY_BASE = { common: 10, uncommon: 4, rare: 1.2, legendary: 0.35 };
const HOUR_WEIGHT = [0, 0.5, 1.0, 1.8];
const NO_BITE_WEIGHT = 12;

export function depthFactor(species, depthM, floorM) {
  if (species.depth === 'bottom') {
    const lo = Math.max(0, floorM - 0.6);
    if (depthM >= lo && depthM <= floorM) return 1;
    const gap = depthM < lo ? lo - depthM : depthM - floorM;
    return Math.exp(-(gap * gap) / 1.5);
  }
  const [lo, hi] = species.depth;
  if (depthM >= lo && depthM <= hi) return 1;
  const gap = depthM < lo ? lo - depthM : depthM - hi;
  return Math.exp(-(gap * gap) / 1.5);
}

export function lureFactor(species, lureId) {
  if (species.bestLures.includes(lureId)) return 3.0;
  const lure = tackleById(lureId);
  if (lure && lure.also && lure.also.includes(species.archetype)) return 1.0;
  return 0.25;
}

function largestRemainderPercents(shares) {
  if (!shares.length) return [];
  const floored = shares.map((s) => Math.floor(s));
  let missing = 100 - floored.reduce((n, v) => n + v, 0);
  const remainders = shares.map((s, i) => ({ i, rem: s - floored[i] }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (let k = 0; k < missing && k < remainders.length; k++) {
    floored[remainders[k].i] += 1;
  }
  return floored;
}

export function spawnOdds(input) {
  const {
    waterId, zoneId, depthM, floorM, minute, weather, lureId, lineId,
    aurora = false, legendBitten = [],
  } = input;
  const period = periodAt(minute);
  const pIdx = PERIOD_INDEX[period];
  const line = tackleById(lineId);
  const stealth = line ? line.stealth : 0.80;

  const nonLegend = [];
  let legendEntry = null;

  for (const species of speciesOfWater(waterId)) {
    if (!species.zones.includes(zoneId)) continue;
    const hScore = species.hours[pIdx] ?? 0;
    const hw = HOUR_WEIGHT[hScore] ?? 0;
    if (hw <= 0) continue;
    if (species.auroraOnly && !aurora) continue;

    let w = RARITY_BASE[species.rarity] ?? 1;
    w *= depthFactor(species, depthM, floorM);
    w *= hw;
    const likesWeather = species.weathers.includes(weather);
    w *= likesWeather ? 1.6 : weather === 'storm' ? 0.7 : 1.0;
    w *= lureFactor(species, lureId);
    if (species.wary) w *= stealth;
    if (species.auroraOnly && aurora) w *= 3.0;
    if (species.auroraBoost && aurora) w *= 2.0;

    if (species.rarity === 'legendary') {
      if (!likesWeather) w *= 0.1;
      if (legendBitten.includes(waterId)) w = 0;
      if (w > 0) legendEntry = { species, score: w };
    } else if (w > 0) {
      nonLegend.push({ species, score: w });
    }
  }

  const N = nonLegend.reduce((sum, r) => sum + r.score, 0);
  const rows = [...nonLegend];
  let legendStirs = false;
  if (legendEntry) {
    legendEntry.score = N > 0 ? Math.min(legendEntry.score, 0.04 * N) : 0;
    if (legendEntry.score > 0) {
      legendStirs = true;
      rows.push(legendEntry);
    }
  }

  rows.sort((a, b) => b.score - a.score);
  const total = rows.reduce((sum, r) => sum + r.score, 0);
  const denom = total > 0 ? total + NO_BITE_WEIGHT : NO_BITE_WEIGHT;
  const rawFishShares = total > 0 ? rows.map((r) => (r.score / total) * 100) : [];
  const intShares = largestRemainderPercents(rawFishShares);

  rows.forEach((row, i) => {
    row.weight = row.score;
    row.share = total > 0 ? row.score / total : 0;
    row.sharePct = intShares[i] ?? 0;
    row.rollPct = (row.score / denom) * 100;
    row.pct = row.rollPct;
  });

  const quiet = total > 0 ? NO_BITE_WEIGHT / denom : 1;
  const quietPct = quiet * 100;
  return {
    rows,
    total,
    quiet,
    quietPct,
    quietDisplayPct: Math.round(quietPct),
    legendStirs,
    period,
  };
}

export function topOdds(odds) {
  return odds.rows.filter((r) => r.species.rarity !== 'legendary').slice(0, 4);
}

export function computeOdds(input) {
  return spawnOdds(input);
}

export function nextBiteDelay(totalWeight, rng) {
  if (!totalWeight || totalWeight <= 0) return null;
  const mean = 3 + (14 * 20) / (totalWeight + 20);
  return clamp(rng.exponential(mean), 2.5, 30);
}

export function pickFromOdds(odds, rng) {
  if (!odds || odds.total <= 0) return null;
  const denom = odds.total + NO_BITE_WEIGHT;
  const roll = rng.next() * denom;
  if (roll >= odds.total) return null;
  let acc = 0;
  for (const row of odds.rows) {
    acc += row.score;
    if (roll < acc) return row.species;
  }
  return odds.rows[0] ? odds.rows[0].species : null;
}

export function rollWeight(species, rng) {
  const f = Math.pow(rng.next(), 1.7);
  const raw = species.weightMin + f * (species.weightMax - species.weightMin);
  return raw < 1 ? Math.round(raw * 100) / 100 : Math.round(raw * 10) / 10;
}

export function bestBitePeriods(waterId, zoneId) {
  const totals = [0, 0, 0, 0];
  for (const species of speciesOfWater(waterId)) {
    if (zoneId && !species.zones.includes(zoneId)) continue;
    species.hours.forEach((h, i) => { totals[i] += HOUR_WEIGHT[h] ?? 0; });
  }
  const max = Math.max(1e-6, ...totals);
  return totals.map((t) => t / max);
}
