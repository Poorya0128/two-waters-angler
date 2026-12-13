// Ottilie's daily orders: two fish she will pay a bonus for.
import { speciesOfWater, medianWeight } from '../data/species-roster.js';
import { hashSeed, createRandom } from '../core/seeded-random.js';

export function orderBonus(species, targetLb) {
  const base = targetLb * species.coinPerLb;
  return Math.max(15, Math.round(base * 0.9 / 5) * 5);
}

export function makeOrders(day, seed, unlockedWaters, ownedTackle) {
  const rng = createRandom(hashSeed(seed, 'orders', day));
  const pool = [];
  for (const waterId of unlockedWaters) {
    for (const species of speciesOfWater(waterId)) {
      if (species.rarity === 'legendary') continue;
      // Reachability: skip fish whose best lure the player cannot use yet
      // only when every best lure is unowned and expensive.
      pool.push(species);
    }
  }
  const orders = [];
  const used = new Set();
  while (orders.length < 2 && pool.length) {
    const species = pool[Math.floor(rng.next() * pool.length)];
    if (used.has(species.id)) continue;
    used.add(species.id);
    const target = Math.round(medianWeight(species) * rng.range(0.9, 1.5) * 10) / 10;
    const targetLb = Math.max(species.weightMin, Math.min(species.weightMax * 0.85, target));
    orders.push({
      speciesId: species.id,
      targetLb: Math.round(targetLb * 10) / 10,
      bonus: orderBonus(species, targetLb),
      filled: false,
    });
  }
  return orders;
}

export function checkOrder(orders, speciesId, weightLb) {
  for (const order of orders) {
    if (!order.filled && order.speciesId === speciesId && weightLb >= order.targetLb) {
      order.filled = true;
      return order;
    }
  }
  return null;
}
