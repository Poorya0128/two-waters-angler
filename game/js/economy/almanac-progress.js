// Almanac stamps: FIRST, CLEAN and PERFECT for each of the 24 fish.
import { SPECIES } from '../data/species-roster.js';

export function emptyAlmanac() {
  return {};
}
export function stampsFor(almanac, speciesId) {
  const entry = almanac[speciesId];
  if (!entry) return { first: false, clean: false, perfect: false, count: 0, bestLb: 0 };
  return entry;
}
export function recordCatch(almanac, speciesId, weightLb, clean, perfect) {
  const prev = almanac[speciesId] || { first: false, clean: false, perfect: false, count: 0, bestLb: 0 };
  const next = { ...prev };
  const newStamps = [];
  if (!next.first) { next.first = true; newStamps.push('first'); }
  if (clean && !next.clean) { next.clean = true; newStamps.push('clean'); }
  if (perfect && !next.perfect) { next.perfect = true; newStamps.push('perfect'); }
  const prevBest = prev.bestLb;
  next.count += 1;
  next.bestLb = Math.max(prev.bestLb, weightLb);
  almanac[speciesId] = next;
  return { newStamps, prevBest, isNewSpecies: prev.count === 0, beatBest: weightLb > prevBest && prev.count > 0 };
}
export function almanacTotals(almanac) {
  let species = 0;
  let stamps = 0;
  for (const s of SPECIES) {
    const e = almanac[s.id];
    if (!e) continue;
    if (e.first) species++;
    stamps += (e.first ? 1 : 0) + (e.clean ? 1 : 0) + (e.perfect ? 1 : 0);
  }
  return { species, stamps, speciesTotal: SPECIES.length, stampsTotal: SPECIES.length * 3 };
}
