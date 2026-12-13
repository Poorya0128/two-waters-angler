// Schedules the approach, the taps and the take for one cast (§2.9).
import { BITE_HANDS } from '../data/bite-hands.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function takeWindow(species, floatId, weather, reelId) {
  const hand = BITE_HANDS[species.handId];
  const floatItem = tackleById(floatId);
  let win = hand.baseWindow * species.windowFactor;
  win += floatItem ? floatItem.windowBonus : 0;
  win += WEATHERS[weather] ? WEATHERS[weather].windowDelta : 0;
  const reel = tackleById(reelId);
  if (reel && reel.windowBonusHands && reel.windowBonusHands.includes(species.handId)) {
    win += 0.2;
  }
  return clamp(win, 0.25, 1.8);
}

export function planBite(species, rng, weather, totalWeight = 40) {
  if (!species || totalWeight <= 0) {
    return { species: null, quiet: true, approachAt: Infinity, taps: [], takeAt: Infinity };
  }
  const meanWait = 3 + (14 * 20) / (totalWeight + 20);
  const wait = clamp(rng.exponential(meanWait), 2.5, 30);
  const approachAt = Math.max(0.8, wait - rng.range(1.5, 2.5));
  const tapCount = species.handId === 'rattle' ? rng.int(4, 6)
    : species.handId === 'snatch' ? 0
    : species.handId === 'knock' ? 2
    : species.handId === 'sink' ? rng.int(1, 2)
    : 1;
  const taps = [];
  let t = approachAt + rng.range(0.6, 1.4);
  for (let i = 0; i < tapCount; i++) {
    taps.push(t);
    t += species.handId === 'rattle' ? rng.range(0.10, 0.16) : rng.range(0.55, 0.95);
  }
  const takeAt = t + (species.handId === 'snatch' ? rng.range(0.25, 0.55) : rng.range(0.35, 0.85));
  return { species, quiet: false, approachAt, taps, takeAt, handId: species.handId, weather };
}

export function handMotion(handId, phase) {
  switch (handId) {
    case 'knock':
      return { dy: Math.min(1, phase / 0.25) * 22, dx: 0 };
    case 'lift':
      return { dy: -8 * phase, dx: 0, flat: phase };
    case 'slide':
      return { dy: 6, dx: phase * 55 };
    case 'sink':
      return { dy: phase * 18, dx: 0 };
    case 'snatch':
      return { dy: Math.min(1, phase * 4) * 26, dx: phase * 10 };
    case 'rattle':
      return { dy: 9 * Math.min(1, phase * 2) + Math.sin(phase * Math.PI * 5) * 2, dx: 0 };
    default:
      return { dy: 0, dx: 0 };
  }
}

export function tapMotion(handId, phase) {
  const fastDown = phase < 0.4 ? phase / 0.4 : 1 - (phase - 0.4) / 0.6;
  const amp = handId === 'lift' || handId === 'slide' ? 3.5 : handId === 'rattle' ? 2.2 : 3.2;
  return {
    dy: fastDown * amp,
    dx: handId === 'slide' ? fastDown * 3 : 0,
  };
}
