// Ambient fish school: swims slowly inside each species' depth band without clipping edges (§3.15).
import { drawFish, fishBounds, fishLengthPx, medianWeightOf } from './fish-painter.js';
import { speciesOfWater } from '../data/species-roster.js';
import { WY, floorDepthAt, depthToY } from '../data/waters.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';

export function createAmbientSchool(water, seed) {
  const rng = createRandom(hashSeed(seed, 'school', water.id));
  const speciesPool = speciesOfWater(water.id).filter((s) => s.rarity !== 'legendary');
  const fish = [];
  for (let i = 0; i < 8; i++) {
    const sp = speciesPool[Math.floor(rng.next() * speciesPool.length)];
    const zone = water.zones[Math.floor(rng.next() * water.zones.length)];
    const med = medianWeightOf(sp);
    const lengthPx = fishLengthPx(med * rng.range(0.75, 1.15), sp);
    const x0 = Math.max(220, zone.x0 - 40);
    const x1 = Math.min(920, zone.x1 + 40);
    const dRange = sp.depth === 'bottom' ? [3.5, 9.0] : sp.depth;
    fish.push({
      species: sp,
      x: rng.range(x0, Math.max(x0 + 40, x1)),
      depthM: rng.range(dRange[0], dRange[1]),
      xMin: Math.max(200, x0 - 40),
      xMax: Math.min(930, x1 + 40),
      dir: rng.next() > 0.5 ? 1 : -1,
      turnT: 0,
      speed: rng.range(10, 24),
      phase: rng.range(0, 6.28),
      lengthPx,
    });
  }
  return {
    update(dt) {
      for (const f of fish) {
        if (f.turnT > 0) {
          f.turnT = Math.max(0, f.turnT - dt);
          continue;
        }
        f.x += f.dir * f.speed * dt;
        if (f.x >= f.xMax) {
          f.x = f.xMax;
          f.dir = -1;
          f.turnT = 0.28;
        } else if (f.x <= f.xMin) {
          f.x = f.xMin;
          f.dir = 1;
          f.turnT = 0.28;
        }
      }
    },
    draw(ctx, pal, animTime) {
      const topLimit = water.id === 'frostlight' ? 298 : WY + 8;
      for (const f of fish) {
        const b = fishBounds(f.species, f.lengthPx);
        const padX = Math.max(Math.abs(b.minX), Math.abs(b.maxX)) + 8;
        const x = clamp(f.x, padX, 952 - padX);
        const floorY = depthToY(floorDepthAt(water, x));
        const rawY = depthToY(f.depthM) + Math.sin(animTime * 0.7 + f.phase) * 5;
        const minY = topLimit - b.minY;
        const maxY = floorY - b.maxY - 2;
        if (maxY < minY) continue;
        const y = clamp(rawY, minY, maxY);
        const turnSquash = f.turnT > 0 ? 0.55 + 0.45 * Math.abs((f.turnT / 0.28) * 2 - 1) : 1;
        ctx.save();
        if (turnSquash < 0.99) {
          ctx.translate(x, y);
          ctx.scale(turnSquash, 1);
          drawFish(ctx, f.species, {
            x: 0, y: 0, lengthPx: f.lengthPx, facing: f.dir,
            bend: animTime * 3.0 + f.phase,
            light: 0.58 + pal.light * 0.40, alpha: 0.62, rim: pal.rim,
          });
        } else {
          drawFish(ctx, f.species, {
            x, y, lengthPx: f.lengthPx, facing: f.dir,
            bend: animTime * 3.0 + f.phase,
            light: 0.58 + pal.light * 0.40, alpha: 0.62, rim: pal.rim,
          });
        }
        ctx.restore();
      }
    },
  };
}
