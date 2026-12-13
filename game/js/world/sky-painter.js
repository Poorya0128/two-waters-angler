// Sky gradient, stars, clouds and the aurora.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba, mixHex } from '../core/color-kit.js';
import { clamp } from '../core/math-kit.js';

export function paintSky(ctx, pal, view) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, pal.zenith);
  g.addColorStop(0.45, pal.upper);
  g.addColorStop(0.8, pal.horizon);
  g.addColorStop(1, pal.haze);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 300);
  if (pal.stars > 0.02) paintStars(ctx, pal, view);
  paintClouds(ctx, pal, view);
}

function paintStars(ctx, pal, view) {
  const rng = createRandom(hashSeed('stars', view.waterId));
  const cloudDim = view.weather === 'storm' ? 0.25 : view.weather === 'drizzle' ? 0.5 : 1;
  for (let i = 0; i < 220; i++) {
    const x = rng.range(0, 960);
    const y = rng.range(2, 250);
    const r = rng.range(0.6, 1.7);
    const tw = 0.7 + 0.3 * Math.sin(view.animTime * rng.range(0.6, 2) + rng.range(0, 6));
    const a = pal.stars * cloudDim * tw * clamp(1 - y / 280, 0.15, 1);
    ctx.fillStyle = `rgba(244,241,227,${(a * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.45) {
      ctx.strokeStyle = `rgba(244,241,227,${(a * 0.4).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4);
      ctx.stroke();
    }
  }
}

function paintClouds(ctx, pal, view) {
  const rng = createRandom(hashSeed('clouds', view.waterId));
  const count = view.weather === 'storm' ? 9 : view.weather === 'drizzle' ? 7
    : view.weather === 'snow' ? 6 : 5;
  const speed = view.weather === 'breezy' || view.weather === 'storm' ? 7 : 2.2;
  for (let i = 0; i < count; i++) {
    const baseX = rng.range(-80, 960);
    const y = rng.range(26, 150);
    const w = rng.range(130, 260);
    const drift = ((view.animTime * speed * (0.5 + y / 300) + baseX) % 1240) - 140;
    const puffs = 5 + Math.floor(rng.range(0, 3));
    ctx.save();
    ctx.globalAlpha = view.weather === 'fog' ? 0.2 : 0.62;
    for (let p = 0; p < puffs; p++) {
      const px = drift + (p / puffs) * w + rng.range(-14, 14);
      const py = y + rng.range(-9, 9) + Math.sin(p * 1.7) * 6;
      const pr = w * rng.range(0.16, 0.26);
      const grad = ctx.createRadialGradient(px, py - pr * 0.35, pr * 0.15, px, py, pr);
      grad.addColorStop(0, rgba(pal.cloudLit, 0.95));
      grad.addColorStop(0.65, rgba(mixHex(pal.cloudLit, pal.cloudShade, 0.55), 0.8));
      grad.addColorStop(1, rgba(pal.cloudShade, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 1.5, pr * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function paintAurora(ctx, view, strength) {
  if (strength <= 0.01) return;
  const t = view.animTime;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const bands = [
    { base: 96, amp: 26, color: 'rgba(64,255,170,', alpha: 0.34, len: 150 },
    { base: 128, amp: 34, color: 'rgba(90,220,255,', alpha: 0.22, len: 120 },
    { base: 70, amp: 18, color: 'rgba(180,120,255,', alpha: 0.16, len: 100 },
  ];
  for (const band of bands) {
    for (let x = -20; x <= 980; x += 7) {
      const wave = Math.sin(x * 0.008 + t * 0.24) * band.amp
        + Math.sin(x * 0.021 - t * 0.13) * band.amp * 0.4;
      const top = band.base + wave;
      const fade = clamp(1 - Math.abs(x - 480) / 560, 0.15, 1);
      const grad = ctx.createLinearGradient(0, top, 0, top + band.len);
      grad.addColorStop(0, `${band.color}${(band.alpha * strength * fade).toFixed(3)})`);
      grad.addColorStop(1, `${band.color}0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, top, 8, band.len);
    }
  }
  ctx.restore();
}
