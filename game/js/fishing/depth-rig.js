// How deep the bait fishes: lure default, player adjustment, floor clamp.
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function defaultDepth(lureId, floorM) {
  const lure = tackleById(lureId);
  if (!lure) return 1.5;
  if (lure.bottom) return Math.max(0.3, floorM - 0.2);
  if (lure.surface) return 0.2;
  return clamp(lure.defaultDepth, lure.minDepth, Math.max(lure.minDepth, floorM - 0.15));
}

export function clampDepth(depthM, lureId, floorM) {
  const lure = tackleById(lureId);
  const min = lure ? lure.minDepth : 0.2;
  return clamp(depthM, min, Math.max(min, floorM - 0.15));
}
