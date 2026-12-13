// Underwater body, light rays, lake floor and its dressing.
import { WY, floorDepthAt, depthToY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';

export function waterColors(water, pal) {
  const mix = (c) => mixHex(c, pal.waterMix, pal.waterMixAmt);
  return {
    surface: multiplyLight(mix(water.colors.surface), 0.55 + pal.light * 0.55),
    mid: multiplyLight(mix(water.colors.mid), 0.5 + pal.light * 0.5),
    deep: multiplyLight(mix(water.colors.deep), 0.45 + pal.light * 0.5),
    floorTop: multiplyLight(water.colors.floorTop, 0.6 + pal.light * 0.55),
    floorBottom: multiplyLight(water.colors.floorBottom, 0.55 + pal.light * 0.5),
  };
}

export function paintUnderwaterBody(ctx, water, pal) {
  const c = waterColors(water, pal);
  const g = ctx.createLinearGradient(0, WY, 0, 664);
  g.addColorStop(0, c.surface);
  g.addColorStop(0.35, c.mid);
  g.addColorStop(1, c.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, WY, 960, 664 - WY);
  // Soft depth washes so the body is not one flat fill.
  const rng = createRandom(hashSeed('washes', water.id));
  for (let i = 0; i < 26; i++) {
    const x = rng.range(0, 960);
    const y = rng.range(WY + 30, 640);
    const r = rng.range(60, 190);
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const tone = rng.next() > 0.5 ? c.surface : c.deep;
    grad.addColorStop(0, rgba(tone, 0.16));
    grad.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function paintRays(ctx, water, pal, view) {
  if (pal.light < 0.5) return;
  const strength = clamp((pal.light - 0.5) * 1.6, 0, 0.5)
    * (view.weather === 'storm' ? 0.3 : view.weather === 'fog' ? 0.4 : 1);
  if (strength <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rng = createRandom(hashSeed('rays', water.id));
  for (let i = 0; i < 7; i++) {
    const x = rng.range(120, 900) + Math.sin(view.animTime * 0.3 + i * 2.1) * 9;
    const wTop = rng.range(16, 42);
    const slant = rng.range(50, 110);
    const grad = ctx.createLinearGradient(0, WY, 0, 600);
    grad.addColorStop(0, rgba(water.colors.ray, strength * 0.32));
    grad.addColorStop(1, rgba(water.colors.ray, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - wTop / 2, WY);
    ctx.lineTo(x + wTop / 2, WY);
    ctx.lineTo(x + slant + wTop, 610);
    ctx.lineTo(x + slant - wTop, 610);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function floorPath(ctx, water) {
  ctx.beginPath();
  ctx.moveTo(0, 664);
  for (let x = 0; x <= 960; x += 16) {
    ctx.lineTo(x, depthToY(floorDepthAt(water, x)));
  }
  ctx.lineTo(960, 664);
  ctx.closePath();
}

export function paintFloor(ctx, water, pal, view) {
  const c = waterColors(water, pal);
  const g = ctx.createLinearGradient(0, 300, 0, 664);
  g.addColorStop(0, c.floorTop);
  g.addColorStop(1, c.floorBottom);
  floorPath(ctx, water);
  ctx.fillStyle = g;
  ctx.fill();
  // Lit rim along the floor edge.
  ctx.beginPath();
  for (let x = 0; x <= 960; x += 16) {
    const y = depthToY(floorDepthAt(water, x));
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = rgba(mixHex(c.floorTop, '#FFF3C4', 0.35), 0.55);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Contour bands and patches so the slope is painted, not flat.
  ctx.save();
  floorPath(ctx, water);
  ctx.clip();
  const rng = createRandom(hashSeed('floor-bands', water.id));
  for (let i = 0; i < 34; i++) {
    const x = rng.range(0, 960);
    const y = depthToY(floorDepthAt(water, x)) + rng.range(6, 120);
    const r = rng.range(40, 150);
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const tone = rng.next() > 0.5 ? c.floorTop : c.floorBottom;
    grad.addColorStop(0, rgba(tone, 0.35));
    grad.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
  paintFloorDressing(ctx, water, pal, view);
}

function paintFloorDressing(ctx, water, pal, view) {
  const rng = createRandom(hashSeed('floor', water.id));
  const light = 0.45 + pal.light * 0.6;
  // Pebbles and stones.
  for (let i = 0; i < 90; i++) {
    const x = rng.range(8, 952);
    const y = depthToY(floorDepthAt(water, x)) + rng.range(3, 26);
    if (y > 660) continue;
    const r = rng.range(2, 8);
    ctx.fillStyle = rgba(multiplyLight('#8A8F7A', light), rng.range(0.35, 0.8));
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.5, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Weed tufts swaying.
  const sway = Math.sin(view.animTime * 0.9) * 3;
  for (let i = 0; i < 46; i++) {
    const x = rng.range(190, 950);
    const baseY = depthToY(floorDepthAt(water, x));
    const h = rng.range(18, 58);
    ctx.strokeStyle = rgba(multiplyLight(water.id === 'willow' ? '#3E7A4A' : '#2E6A6E', light), 0.8);
    ctx.lineWidth = rng.range(2, 3.6);
    ctx.lineCap = 'round';
    for (let b = 0; b < 4; b++) {
      const bx = x + rng.range(-7, 7);
      ctx.beginPath();
      ctx.moveTo(bx, baseY + 2);
      ctx.quadraticCurveTo(bx + sway * 0.5, baseY - h * 0.6, bx + sway + rng.range(-6, 6), baseY - h);
      ctx.stroke();
    }
  }
  if (water.id === 'willow') {
    // Sunken log in the Hollow.
    ctx.save();
    ctx.translate(742, depthToY(floorDepthAt(water, 742)) - 6);
    ctx.rotate(-0.06);
    ctx.fillStyle = multiplyLight('#5A4630', light);
    ctx.beginPath();
    ctx.ellipse(0, 0, 92, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = multiplyLight('#7A5F40', light);
    ctx.beginPath();
    ctx.ellipse(-84, 0, 13, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(multiplyLight('#4A3826', light), 0.7);
    ctx.lineWidth = 2;
    for (const r of [4, 8, 11]) {
      ctx.beginPath();
      ctx.ellipse(-84, 0, r, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // Old rowboat silhouette deep right.
    ctx.save();
    ctx.translate(884, depthToY(floorDepthAt(water, 884)) - 10);
    ctx.rotate(0.1);
    ctx.fillStyle = rgba(multiplyLight('#3A3428', light), 0.9);
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.quadraticCurveTo(0, 22, 58, -4);
    ctx.lineTo(44, -14);
    ctx.quadraticCurveTo(0, 2, -44, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Sunken sled and crates under the ice.
    ctx.save();
    ctx.translate(646, depthToY(floorDepthAt(water, 646)) - 8);
    ctx.strokeStyle = rgba(multiplyLight('#6B4A30', light), 0.9);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-52, 8); ctx.lineTo(52, 8);
    ctx.moveTo(-40, 8); ctx.lineTo(-34, -14);
    ctx.moveTo(38, 8); ctx.lineTo(32, -14);
    ctx.moveTo(-40, -14); ctx.lineTo(38, -14);
    ctx.stroke();
    ctx.restore();
  }
}
