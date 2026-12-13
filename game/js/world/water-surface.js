// The water surface line, ripples, sparkle, rain rings and depth ticks.
import { WY } from '../data/waters.js';
import { rgba } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';
import { canvasFont } from '../core/font-loader.js';

export function surfaceOffsetAt(x, animTime, weather) {
  const amp = weather === 'storm' ? 3.2 : weather === 'breezy' ? 1.8 : 1.0;
  return Math.sin(x * 0.045 + animTime * 2.1) * amp * 0.55
    + Math.sin(x * 0.013 - animTime * 1.3) * amp * 0.45;
}

export function paintSurface(ctx, water, pal, view) {
  if (water.id === 'frostlight') return; // ice painter owns the surface
  const t = view.animTime;
  // Bright surface band.
  ctx.beginPath();
  ctx.moveTo(0, WY + surfaceOffsetAt(0, t, view.weather));
  for (let x = 8; x <= 960; x += 8) ctx.lineTo(x, WY + surfaceOffsetAt(x, t, view.weather));
  ctx.strokeStyle = rgba(pal.haze, 0.85);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, WY + 5 + surfaceOffsetAt(0, t + 0.4, view.weather));
  for (let x = 8; x <= 960; x += 8) ctx.lineTo(x, WY + 5 + surfaceOffsetAt(x, t + 0.4, view.weather));
  ctx.strokeStyle = rgba(pal.horizon, 0.35);
  ctx.lineWidth = 3;
  ctx.stroke();
  // Drifting ripple dashes below the surface.
  const rng = createRandom(hashSeed('ripples', water.id, Math.floor(t * 1.5)));
  ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = rng.range(6, 954);
    const y = WY + rng.range(8, 120);
    const w = rng.range(7, 26) * (1 - (y - WY) / 260);
    ctx.strokeStyle = rgba(pal.haze, rng.range(0.05, 0.22) * (0.4 + pal.light * 0.6));
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.stroke();
  }
  // Sparkle glints.
  if (pal.light > 0.55 && view.weather !== 'storm') {
    const srng = createRandom(hashSeed('sparkle', Math.floor(t * 3)));
    for (let i = 0; i < 34; i++) {
      const x = srng.range(150, 950);
      const y = WY + srng.range(1, 26);
      const a = srng.range(0.25, 0.85) * clamp(pal.light, 0, 1);
      ctx.fillStyle = `rgba(255,250,230,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, srng.range(2, 6), 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (view.weather === 'drizzle') paintRainRings(ctx, pal, t);
}

function paintRainRings(ctx, pal, t) {
  const rng = createRandom(hashSeed('rainrings', Math.floor(t * 2.4)));
  for (let i = 0; i < 26; i++) {
    const x = rng.range(10, 950);
    const phase = rng.next();
    const r = 2 + phase * 9;
    ctx.strokeStyle = rgba(pal.haze, 0.4 * (1 - phase));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, WY + 2, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function paintDepthTicks(ctx, pal) {
  ctx.save();
  ctx.font = canvasFont('condensed', 600, 13);
  ctx.textAlign = 'left';
  for (let d = 2; d <= 10; d += 2) {
    const y = WY + 34 * d;
    ctx.strokeStyle = 'rgba(255,244,220,0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(196, y);
    ctx.lineTo(952, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,244,220,0.5)';
    ctx.fillText(`${d} m`, 168, y + 4);
  }
  ctx.restore();
}

export function paintZoneLabels(ctx, water, pal) {
  ctx.save();
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textAlign = 'center';
  for (const zone of water.zones) {
    const cx = (zone.x0 + zone.x1) / 2;
    const label = zone.name.toUpperCase();
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(10,16,30,0.42)';
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, 634, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,90,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,220,0.92)';
    ctx.fillText(label, cx, 649);
  }
  ctx.restore();
}
