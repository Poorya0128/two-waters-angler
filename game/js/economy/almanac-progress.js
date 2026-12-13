// Almanac stamps: FIRST, TROPHY and HOUR for each of the 24 fish (§2.14).
import { SPECIES, speciesById } from '../data/species-roster.js';
import { periodAt } from '../core/game-clock.js';
import { sizeClassOf } from './catch-valuation.js';

const PERIOD_INDEX = { dawn: 0, day: 1, dusk: 2, night: 3 };

export function emptyAlmanac() {
  return {};
}

export function stampsFor(almanac, speciesId) {
  const entry = almanac[speciesId];
  if (!entry) {
    return {
      first: false, trophy: false, hour: false,
      count: 0, bestLb: 0, bestWeightLb: 0, bestClass: null,
    };
  }
  return {
    first: Boolean(entry.first),
    trophy: Boolean(entry.trophy),
    hour: Boolean(entry.hour),
    count: entry.count || 0,
    bestLb: entry.bestLb || 0,
    bestWeightLb: entry.bestLb || 0,
    bestClass: entry.bestClass || null,
  };
}

export function isBestPeriodFor(species, minute) {
  const period = periodAt(minute);
  const idx = PERIOD_INDEX[period] ?? 0;
  const maxH = Math.max(...species.hours);
  return maxH > 0 && species.hours[idx] === maxH;
}

export function recordCatch(almanac, speciesId, weightLb, minuteOrOpts = null) {
  const species = speciesById(speciesId);
  const opts = typeof minuteOrOpts === 'object' && minuteOrOpts !== null
    ? minuteOrOpts
    : { minute: typeof minuteOrOpts === 'number' ? minuteOrOpts : null };
  const minute = opts.minute ?? null;
  const sizeClass = opts.sizeClass || (species ? sizeClassOf(weightLb, species) : 'M');

  const prev = almanac[speciesId] || {
    first: false, trophy: false, hour: false, count: 0, bestLb: 0, bestClass: null,
  };
  const next = {
    first: Boolean(prev.first),
    trophy: Boolean(prev.trophy),
    hour: Boolean(prev.hour),
    count: prev.count || 0,
    bestLb: prev.bestLb || 0,
    bestClass: prev.bestClass || null,
  };
  const newStamps = [];
  if (!next.first) {
    next.first = true;
    newStamps.push('first');
  }
  if ((sizeClass === 'TROPHY' || sizeClass === 'LEGEND') && !next.trophy) {
    next.trophy = true;
    newStamps.push('trophy');
  }
  if (species && minute !== null && isBestPeriodFor(species, minute) && !next.hour) {
    next.hour = true;
    newStamps.push('hour');
  }
  const prevBest = prev.count > 0 ? prev.bestLb : null;
  next.count += 1;
  if (weightLb >= next.bestLb) {
    next.bestLb = weightLb;
    next.bestClass = sizeClass;
  }
  almanac[speciesId] = next;
  return {
    newStamps,
    prevBest,
    prevBestLb: prevBest,
    isNewSpecies: prev.count === 0,
    beatBest: prev.count > 0 && weightLb > prev.bestLb,
  };
}

export function almanacTotals(almanac) {
  let species = 0;
  let stamps = 0;
  for (const s of SPECIES) {
    const e = almanac[s.id];
    if (!e) continue;
    if (e.first) species++;
    stamps += (e.first ? 1 : 0) + (e.trophy ? 1 : 0) + (e.hour ? 1 : 0);
  }
  return { species, stamps, speciesTotal: SPECIES.length, stampsTotal: SPECIES.length * 3 };
}
