// Quiet background fish that drift through the water so it feels alive.
import { drawFish } from './fish-painter.js';
import { speciesOfWater } from '../data/species-roster.js';
import { floorDepthAt, depthToY } from '../data/waters.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

export function createAmbientSchool(water, seed) {
  const rng = createRandom(hashSeed(seed, 'school', water.id));
  const species = speciesOfWater(water.id).filter((s) => s.rarity !== 'legendary');
  const fish = [];
  for (let i = 0; i < 9; i++) {
    fish.push({
      species: species[Math.floor(rng.next() * species.length)],
      x: rng.range(240, 920),
      depthT: rng.range(0.25, 0.8),
      dir: rng.next() > 0.5 ? 1 : -1,
      speed: rng.range(7, 17),
      phase: rng.range(0, 6.28),
      lengthPx: rng.range(30, 58),
    });
  }
  return {
    update(dt, animTime) {
      for (const f of fish) {
        f.x += f.dir * f.speed * dt;
        if (f.x > 950) { f.x = 950; f.dir = -1; }
        if (f.x < 215) { f.x = 215; f.dir = 1; }
      }
    },
    draw(ctx, pal, animTime) {
      for (const f of fish) {
        const floorY = depthToY(floorDepthAt(water, f.x));
        const y = 300 + (floorY - 330) * f.depthT + Math.sin(animTime * 0.7 + f.phase) * 6;
        drawFish(ctx, f.species, {
          x: f.x, y, lengthPx: f.lengthPx, facing: f.dir,
          bend: animTime * 3.2 + f.phase,
          light: 0.55 + pal.light * 0.4, alpha: 0.5, rim: pal.rim,
        });
      }
    },
  };
}
