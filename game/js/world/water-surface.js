// Open-water surface wave line, ripples, and calm horizontal dashes (§3.7).
import { WY } from '../data/waters.js';
import { rgba } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

const RIPPLE_DASHES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'surface-dashes'));
  const arr = [];
  for (let i = 0; i < 42; i++) {
    const dy = rng.range(6, 105);
    arr.push({
      x: rng.range(20, 940),
      dy,
      w: rng.range(8, 26) * (1 - dy / 190),
      alpha: rng.range(0.06, 0.20),
      speed: rng.range(3, 9) * (i % 2 ? 1 : -1),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

const RAIN_RINGS = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'rain-rings'));
  const arr = [];
  for (let i = 0; i < 18; i++) {
    arr.push({
      x: rng.range(30, 940),
      offset: rng.next(),
      dy: rng.range(1, 5),
    });
  }
  return arr;
})();

export function surfaceOffsetAt(x, animTime, weather) {
  const wave = weather === 'storm' ? 2.2 : weather === 'breezy' ? 1.5 : 1.0;
  const a1 = 1.6 * wave;
  const a2 = 0.9 * wave;
  return a1 * Math.sin(0.021 * x + 1.3 * animTime) + a2 * Math.sin(0.053 * x - 0.9 * animTime);
}

export function paintSurface(ctx, water, pal, view) {
  if (water.id === 'frostlight') return;
  const t = view.animTime;

  // Bright surface line (rim colour 70% alpha, 2 px) + darker crest below (water deep 25%).
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, WY + surfaceOffsetAt(0, t, view.weather));
  for (let x = 8; x <= 960; x += 8) ctx.lineTo(x, WY + surfaceOffsetAt(x, t, view.weather));
  ctx.strokeStyle = rgba(pal.rim, 0.70);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, WY + 1.5 + surfaceOffsetAt(0, t, view.weather));
  for (let x = 8; x <= 960; x += 8) ctx.lineTo(x, WY + 1.5 + surfaceOffsetAt(x, t, view.weather));
  ctx.strokeStyle = rgba(water.colors.deep, 0.25);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Gentle horizontal surface dashes fading with distance/depth.
  for (const d of RIPPLE_DASHES) {
    const x = ((d.x + Math.sin(t * 0.4 + d.phase) * 14) % 940 + 940) % 940 + 10;
    const y = WY + d.dy;
    const a = d.alpha * (0.45 + 0.55 * pal.light);
    ctx.strokeStyle = rgba(pal.haze, a);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - d.w * 0.5, y);
    ctx.lineTo(x + d.w * 0.5, y);
    ctx.stroke();
  }

  // Rain drop ripple rings on drizzle/storm.
  if (view.weather === 'drizzle' || view.weather === 'storm') {
    const count = view.weather === 'storm' ? 18 : 8;
    const rate = view.weather === 'storm' ? 1.4 : 0.9;
    for (let i = 0; i < count; i++) {
      const rr = RAIN_RINGS[i];
      const p = (t * rate + rr.offset) % 1;
      const rx = 4 + p * 34;
      const ry = rx * 0.28;
      const y = WY + rr.dy + surfaceOffsetAt(rr.x, t, view.weather) * 0.5;
      ctx.strokeStyle = `rgba(244,249,255,${(0.55 * (1 - p)).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rr.x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
