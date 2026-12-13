// Schedules the approach, the taps and the take for one cast.
import { BITE_HANDS } from '../data/bite-hands.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { tackleById } from '../data/tackle-catalog.js';

export function takeWindow(species, floatId, weather, reelId) {
  const hand = BITE_HANDS[species.handId];
  const floatItem = tackleById(floatId);
  let window = hand.baseWindow * species.windowFactor;
  window += floatItem ? floatItem.windowBonus : 0;
  window += WEATHERS[weather].windowDelta;
  const reel = tackleById(reelId);
  if (reel && reel.windowBonusHands && reel.windowBonusHands.includes(species.handId)) {
    window += 0.2;
  }
  return Math.max(0.22, window);
}

export function planBite(species, rng, weather) {
  if (!species) {
    return { species: null, quiet: true, approachAt: Infinity, taps: [], takeAt: Infinity };
  }
  const approachAt = 1.6 + rng.exponential(3.4);
  const tapCount = species.handId === 'rattle' ? rng.int(2, 4)
    : species.handId === 'snatch' ? rng.int(0, 1)
    : rng.int(1, 3);
  const taps = [];
  let t = approachAt + rng.range(0.5, 1.4);
  for (let i = 0; i < tapCount; i++) {
    taps.push(t);
    t += rng.range(0.7, 1.8) * (species.handId === 'rattle' ? 0.55 : 1);
  }
  const takeAt = t + rng.range(0.4, 1.2);
  return { species, quiet: false, approachAt, taps, takeAt, handId: species.handId };
}

export function handMotion(handId, phase) {
  // phase 0..1 through the take; returns float offset in px and sideways drift.
  switch (handId) {
    case 'knock':
      return { dy: Math.sin(phase * Math.PI) * 9, dx: 0 };
    case 'lift':
      return { dy: -Math.sin(Math.min(1, phase * 1.15) * Math.PI * 0.5) * 11, dx: 0, flat: phase };
    case 'slide':
      return { dy: phase * 5, dx: phase * 34 };
    case 'sink':
      return { dy: phase * phase * 26, dx: 0 };
    case 'snatch':
      return { dy: Math.min(1, phase * 3) * 15, dx: phase * 12 };
    case 'rattle':
      return { dy: Math.sin(phase * Math.PI * 6) * 4.5 + phase * 7, dx: Math.sin(phase * Math.PI * 4) * 3 };
    default:
      return { dy: 0, dx: 0 };
  }
}

export function tapMotion(handId, phase) {
  const strength = handId === 'knock' ? 5 : handId === 'rattle' ? 3.4
    : handId === 'lift' ? -3.4 : handId === 'slide' ? 1.6 : 3;
  return {
    dy: Math.sin(phase * Math.PI) * strength,
    dx: handId === 'slide' ? Math.sin(phase * Math.PI) * 5 : 0,
  };
}
