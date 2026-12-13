// Ottilie's daily orders: exact §2.14 target weight, reward and rod-reach filtering.
import { speciesOfWater, medianWeight } from '../data/species-roster.js';
import { waterById, xToDist } from '../data/waters.js';
import { tackleById } from '../data/tackle-catalog.js';
import { hashSeed, createRandom } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';
import { RARITY_MULT } from './catch-valuation.js';

export function orderTarget(species) {
  const min = species.weightMin;
  const max = species.weightMax;
  const span = max - min;
  const step = max < 1 ? 0.05 : max < 3 ? 0.1 : 0.5;
  const roundDown = (v) => Number((Math.floor(v / step + 1e-9) * step).toFixed(2));
  const raw = roundDown(min + 0.70 * span);
  const clamped = clamp(raw, min + 0.50 * span, max - 0.10 * span);
  return roundDown(clamped);
}

export function orderReward(species) {
  const m = medianWeight(species);
  const rMult = RARITY_MULT[species.rarity] ?? 1.0;
  const raw = 2.5 * m * species.coinPerLb * 1.15 * rMult;
  return Math.max(20, Math.round(raw / 10) * 10);
}

export function orderBonus(species) {
  return orderReward(species);
}

export function isSpeciesReachable(species, rodReach = 22) {
  const water = waterById(species.waterId);
  if (!water || !water.playable) return false;
  if (water.holes && water.holes.length) {
    return water.holes.some((h) => species.zones.includes(h.zoneId) && h.distM <= rodReach);
  }
  return water.zones.some((z) => species.zones.includes(z.id) && xToDist(z.x0) <= rodReach);
}

export function drawOrders(saveOrCtx, rng, playableSpecies = null) {
  const unlockedWaters = saveOrCtx.unlockedWaters || ['willow'];
  const rodId = saveOrCtx.equipped?.rod || 'willow-switch';
  const rod = tackleById(rodId);
  const rodReach = rod ? rod.reach : 22;

  let pool = [];
  if (Array.isArray(playableSpecies)) {
    pool = playableSpecies.filter((s) => (
      s.rarity !== 'legendary' &&
      unlockedWaters.includes(s.waterId) &&
      isSpeciesReachable(s, rodReach)
    ));
  } else {
    for (const waterId of unlockedWaters) {
      for (const s of speciesOfWater(waterId)) {
        if (s.rarity !== 'legendary' && isSpeciesReachable(s, rodReach)) {
          pool.push(s);
        }
      }
    }
  }

  const orders = [];
  const used = new Set();
  const candidates = [...pool];
  while (orders.length < 2 && candidates.length > 0) {
    const idx = Math.floor(rng.next() * candidates.length);
    const species = candidates.splice(idx, 1)[0];
    if (used.has(species.id)) continue;
    used.add(species.id);
    const targetLb = orderTarget(species);
    const reward = orderReward(species);
    orders.push({
      speciesId: species.id,
      targetLb,
      reward,
      bonus: reward,
      filled: false,
      filledBy: null,
    });
  }
  return orders;
}

export function makeOrders(day, seed, unlockedWaters, ownedOrEquipped = [], rodId = null) {
  const rng = createRandom(hashSeed(seed, 'orders', day));
  let resolvedRodId = rodId;
  if (!resolvedRodId && ownedOrEquipped && typeof ownedOrEquipped === 'object' && !Array.isArray(ownedOrEquipped)) {
    resolvedRodId = ownedOrEquipped.rod;
  }
  return drawOrders({ unlockedWaters, equipped: { rod: resolvedRodId || 'willow-switch' } }, rng);
}

export function checkOrder(orders, speciesId, weightLb, catchId = null) {
  for (const order of orders) {
    if (!order.filled && order.speciesId === speciesId && weightLb >= order.targetLb) {
      order.filled = true;
      if (catchId) order.filledBy = catchId;
      return order;
    }
  }
  return null;
}
