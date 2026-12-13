// Aim, the triangle power meter and the cast flight.
import { clamp } from '../core/math-kit.js';
import { tackleById } from '../data/tackle-catalog.js';

export function powerAt(chargeTime, rodId) {
  const rod = tackleById(rodId);
  const period = rod && rod.slowMeter ? 1.4 : 1.2;
  const phase = (chargeTime % (period * 2)) / period;
  return phase <= 1 ? phase : 2 - phase;
}

export function castDistance(power, rodId) {
  const rod = tackleById(rodId);
  const reach = rod ? rod.reach : 22;
  return 4 + power * (reach - 4);
}

export function castQuality(power, rodId) {
  const rod = tackleById(rodId);
  const mark = rod ? rod.mark : 0.14;
  const centre = 1 - mark / 2;
  const off = Math.abs(power - centre);
  if (off <= mark / 2) return 'perfect';
  if (off <= mark) return 'good';
  return 'plain';
}

export function createCastFlight(from, to, quality) {
  return {
    from, to, quality, t: 0,
    duration: 0.85 + Math.abs(to.x - from.x) / 700,
    pos: { ...from },
    done: false,
    update(dt) {
      this.t += dt;
      const k = clamp(this.t / this.duration, 0, 1);
      const arc = Math.sin(k * Math.PI) * (90 + Math.abs(to.x - from.x) * 0.16);
      this.pos = {
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k - arc,
      };
      if (k >= 1) this.done = true;
      return this.pos;
    },
  };
}
