// Sun, moon, water reflection band, and seeded glitter path (§3.6, §3.7).
import { sunMoonAt } from './palette-clock.js';
import { rgba, mixHex } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { WY } from '../data/waters.js';

const GLITTER_KEY = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'glitter-key'));
  const arr = [];
  for (let i = 0; i < 18; i++) {
    const dy = rng.range(3, 38);
    arr.push({
      dy,
      dxFrac: rng.range(-1, 1),
      len: rng.range(10, 60),
      thick: rng.range(1.5, 2.5),
      alpha: rng.range(0.5, 0.8),
      phase: i,
    });
  }
  return arr;
})();

const GLITTER_HAZE = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'glitter-haze'));
  const arr = [];
  for (let i = 0; i < 20; i++) {
    arr.push({
      x: rng.range(20, 940),
      dy: rng.range(4, 38),
      len: rng.range(12, 42),
      alpha: rng.range(0.15, 0.25),
      speed: rng.range(-8, 8),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

export function paintCelestial(ctx, pal, view) {
  const body = sunMoonAt(view.minute);
  if (body.body === 'none' || body.alpha <= 0.01) return body;

  const dim = view.weather === 'storm' ? 0.25 : view.weather === 'fog' ? 0.40
    : view.weather === 'drizzle' ? 0.55 : 1;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 960, WY);
  ctx.clip();

  if (body.body === 'sun') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rOuter = body.radius * 7;
    const halo = ctx.createRadialGradient(body.x, body.y, 2, body.x, body.y, rOuter);
    halo.addColorStop(0, rgba(pal.glow, 0.55 * dim));
    halo.addColorStop(0.4, rgba(pal.glow, 0.16 * dim));
    halo.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(body.x, body.y, rOuter, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Disc with soft 2 px rim
    ctx.fillStyle = rgba(pal.core, 0.98 * dim + 0.02);
    ctx.beginPath();
    ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
    ctx.fill();

    const rInner = body.radius * 1.6;
    const inner = ctx.createRadialGradient(body.x, body.y, body.radius * 0.4, body.x, body.y, rInner);
    inner.addColorStop(0, rgba(pal.core, 0.50 * dim));
    inner.addColorStop(1, rgba(pal.core, 0));
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(body.x, body.y, rInner, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const a = body.alpha * dim;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rGlow = 5 * 18;
    const halo = ctx.createRadialGradient(body.x, body.y, 2, body.x, body.y, rGlow);
    halo.addColorStop(0, rgba(pal.glow, 0.40 * a));
    halo.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(body.x, body.y, rGlow, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = rgba(pal.core, 0.96 * a);
    ctx.beginPath();
    ctx.arc(body.x, body.y, 18, 0, Math.PI * 2);
    ctx.fill();

    // Two subtle craters
    ctx.fillStyle = rgba(mixHex(pal.core, '#1E2438', 0.12), 0.55 * a);
    for (const [dx, dy, r] of [[-5, -3, 3.6], [5, 4, 2.8]]) {
      ctx.beginPath();
      ctx.arc(body.x + dx, body.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  return body;
}

export function paintReflectionBand(ctx, water, pal) {
  if (water.id === 'frostlight') return;
  const topCol = mixHex(water.colors.surface, pal.horizon, 0.35);
  const g = ctx.createLinearGradient(0, WY, 0, WY + 40);
  g.addColorStop(0, rgba(topCol, 0.85));
  g.addColorStop(1, rgba(water.colors.surface, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, WY, 960, 40);
}

export function paintGlitterPath(ctx, pal, view, body) {
  if (view.water.id === 'frostlight') return;
  const dim = view.weather === 'storm' ? 0.25 : view.weather === 'fog' ? 0.35 : 1;
  const isNight = body.body === 'moon' || pal.light < 0.55;
  const lightX = body.body === 'none' ? 480 : body.x;
  const t = view.animTime;

  ctx.save();
  ctx.lineCap = 'round';
  for (const d of GLITTER_KEY) {
    const spread = 30 + (40 * d.dy) / 40;
    const x = lightX + d.dxFrac * spread;
    const y = WY + d.dy;
    const pulse = 0.5 + 0.5 * Math.sin(3 * t + d.phase);
    const a = d.alpha * (isNight ? 0.6 : 1.0) * dim * pulse;
    ctx.strokeStyle = rgba(pal.core, a);
    ctx.lineWidth = d.thick;
    ctx.beginPath();
    ctx.moveTo(x - d.len * 0.5, y);
    ctx.lineTo(x + d.len * 0.5, y);
    ctx.stroke();
  }
  for (const h of GLITTER_HAZE) {
    const x = ((h.x + Math.sin(t * 0.6 + h.phase) * 18) % 940 + 940) % 940 + 10;
    const y = WY + h.dy;
    ctx.strokeStyle = rgba(pal.haze, h.alpha * dim);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - h.len * 0.5, y);
    ctx.lineTo(x + h.len * 0.5, y);
    ctx.stroke();
  }
  ctx.restore();
}
