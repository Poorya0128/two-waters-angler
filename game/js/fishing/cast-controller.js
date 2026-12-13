// Aim, triangle power meter, cast quality, drift and flight parabola (§2.7).
import { clamp } from '../core/math-kit.js';
import { tackleById } from '../data/tackle-catalog.js';

export function powerAt(chargeTime, rodId) {
  const rod = tackleById(rodId);
  const period = rod && rod.slowMeter ? 1.4 : 1.2;
  const phase = (chargeTime % (period * 2)) / period;
  return phase <= 1 ? phase : 2 - phase;
}

export function neededPower(aimDist, rodId) {
  const rod = tackleById(rodId);
  const reach = rod ? rod.reach : 22;
  return clamp(aimDist / reach, 0, 1);
}

export function castQuality(power, rodId, aimDist = null) {
  const rod = tackleById(rodId);
  const mark = rod ? rod.mark : 0.14;
  const centre = aimDist !== null && aimDist !== undefined
    ? neededPower(aimDist, rodId)
    : 1 - mark / 2;
  const off = Math.abs(power - centre);
  if (off <= mark / 2) return 'perfect';
  if (off <= mark) return 'good';
  return 'plain';
}

export function castDistance(power, rodId, aimDist = null, weather = 'clear', windSide = 1, rng = null) {
  const rod = tackleById(rodId);
  const reach = rod ? rod.reach : 22;
  const quality = aimDist !== null ? castQuality(power, rodId, aimDist) : 'plain';
  let dist = quality === 'perfect' && aimDist !== null ? aimDist : power * reach;
  if (weather === 'breezy') {
    const drift = rng ? rng.range(0.5, 1.5) : 1.0;
    dist += (windSide || 1) * drift;
  } else if (weather === 'storm') {
    const drift = rng ? rng.range(1.0, 3.0) : 2.0;
    dist += (windSide || 1) * drift;
  }
  return clamp(dist, 7, reach);
}

export function createCastFlight(from, to, quality, distM = 14) {
  const dist = Math.max(7, distM);
  const duration = 0.45 + 0.012 * dist;
  const apex = 60 + 2.2 * dist;
  return {
    from, to, quality, t: 0,
    duration,
    pos: { ...from },
    done: false,
    update(dt) {
      this.t += dt;
      const k = clamp(this.t / this.duration, 0, 1);
      const arc = Math.sin(k * Math.PI) * apex;
      this.pos = {
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k - arc,
      };
      if (k >= 1) this.done = true;
      return this.pos;
    },
  };
}
