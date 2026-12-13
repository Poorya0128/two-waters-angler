// How deep the bait fishes: lure default, player adjustment, floor clamp (§2.8).
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function clampDepthInfo(depthM, lureId, floorM) {
  const lure = tackleById(lureId);
  if (lure && lure.surface) {
    return { depthM: 0.2, tooShallow: false, minD: 0.2, maxD: 0.2 };
  }
  if (lure && lure.bottom) {
    const d = Math.max(0.2, Number((floorM - 0.05).toFixed(2)));
    return { depthM: d, tooShallow: false, minD: d, maxD: d };
  }
  const lureMin = lure ? lure.minDepth : 0.2;
  const maxD = Math.max(0.2, Number((floorM - 0.2).toFixed(2)));
  const minD = Math.min(lureMin, maxD);
  const clamped = clamp(depthM, minD, maxD);
  return {
    depthM: Number(clamped.toFixed(2)),
    tooShallow: floorM - 0.2 < lureMin,
    minD,
    maxD,
  };
}

export function clampDepth(depthM, lureId, floorM) {
  return clampDepthInfo(depthM, lureId, floorM).depthM;
}

export function defaultDepth(lureId, floorM) {
  const lure = tackleById(lureId);
  const raw = lure ? lure.defaultDepth : 1.5;
  return clampDepth(raw, lureId, floorM);
}
