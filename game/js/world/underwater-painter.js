// Underwater body, slanted light shafts, caustics, lakebed, plants, motes, haze (§3.8, §3.9).
import { WY, floorDepthAt, depthToY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';
import { sunMoonAt } from './palette-clock.js';

const SHAFTS = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'light-shafts'));
  const arr = [];
  for (let i = 0; i < 6; i++) {
    arr.push({
      x: 110 + (i / 5) * 760 + rng.range(-28, 28),
      topW: rng.range(24, 60),
      botW: rng.range(70, 150),
      len: rng.range(260, 380),
      phase: i,
    });
  }
  return arr;
})();

const CAUSTICS = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'caustics'));
  const arr = [];
  for (let i = 0; i < 28; i++) {
    arr.push({
      x: rng.range(20, 920),
      y: WY + rng.range(4, 70),
      len: rng.range(30, 80),
      curve: rng.range(-5, 5),
      alpha: rng.range(0.05, 0.08),
    });
  }
  return arr;
})();

const MOTES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'motes'));
  const arr = [];
  for (let i = 0; i < 70; i++) {
    arr.push({
      x: rng.range(0, 960),
      y: rng.range(WY + 18, 645),
      r: rng.range(0.6, 1.6),
      alpha: rng.range(0.15, 0.35),
      speed: rng.range(2, 6),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

export function waterColors(water, pal) {
  const mix = (c) => mixHex(c, pal.waterMix, pal.waterMixAmt);
  const bright = 0.28 + 0.72 * pal.light;
  return {
    surface: multiplyLight(mix(water.colors.surface), bright),
    mid: multiplyLight(mix(water.colors.mid), bright),
    deep: multiplyLight(mix(water.colors.deep), bright),
    floorTop: multiplyLight(water.colors.floorTop, 0.35 + 0.65 * pal.light),
    floorBottom: multiplyLight(water.colors.floorBottom, 0.30 + 0.65 * pal.light),
    ray: water.colors.ray,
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

  // Soft depth washes so water feels painted rather than flat.
  const rng = createRandom(hashSeed('washes', water.id));
  for (let i = 0; i < 20; i++) {
    const x = rng.range(40, 920);
    const y = rng.range(WY + 40, 620);
    const r = rng.range(70, 180);
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const tone = rng.next() > 0.5 ? c.surface : c.deep;
    grad.addColorStop(0, rgba(tone, 0.14));
    grad.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function paintRays(ctx, water, pal, view) {
  const weatherMult = view.weather === 'storm' ? 0.25 : view.weather === 'fog' ? 0.45 : 1;
  const body = sunMoonAt(view.minute);
  const lightX = body.body === 'none' ? 480 : body.x;
  const isDawnDusk = (view.minute >= 300 && view.minute <= 450) || (view.minute >= 1050 && view.minute <= 1180);
  const isNight = pal.light < 0.50;
  let baseAlpha = isNight ? 0.04 : isDawnDusk ? 0.09 : 0.12;
  baseAlpha *= weatherMult;

  const rayCol = isDawnDusk ? mixHex(water.colors.ray, pal.glow, 0.30) : water.colors.ray;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, water.id === 'frostlight' ? 292 : WY, 960, 664 - WY);
  ctx.clip();
  ctx.globalCompositeOperation = 'screen';

  if (water.id === 'frostlight') {
    const a = 0.14 * weatherMult * (0.45 + 0.55 * pal.light);
    for (let i = 0; i < water.holes.length; i++) {
      const hole = water.holes[i];
      const animA = a * (0.7 + 0.3 * Math.sin(0.4 * view.animTime + 1.7 * i));
      const shift = (hole.x - lightX) * 0.15 * 2.2;
      const grad = ctx.createLinearGradient(0, 290, 0, 510);
      grad.addColorStop(0, rgba(rayCol, animA));
      grad.addColorStop(1, rgba(rayCol, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(hole.x - 18, 292);
      ctx.lineTo(hole.x + 18, 292);
      ctx.lineTo(hole.x + shift + 68, 510);
      ctx.lineTo(hole.x + shift - 68, 510);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    for (const s of SHAFTS) {
      const x0 = s.x + 10 * Math.sin(0.25 * view.animTime + s.phase);
      const a = baseAlpha * (0.7 + 0.3 * Math.sin(0.4 * view.animTime + 1.7 * s.phase));
      const shift = ((x0 - lightX) * 0.15 * s.len) / 100;
      const y1 = Math.min(664, WY + s.len);
      const grad = ctx.createLinearGradient(0, WY, 0, y1);
      grad.addColorStop(0, rgba(rayCol, a));
      grad.addColorStop(1, rgba(rayCol, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0 - s.topW * 0.5, WY);
      ctx.lineTo(x0 + s.topW * 0.5, WY);
      ctx.lineTo(x0 + shift + s.botW * 0.5, y1);
      ctx.lineTo(x0 + shift - s.botW * 0.5, y1);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function paintCaustics(ctx, water, pal, view) {
  if (water.id === 'frostlight' || pal.light < 0.42) return;
  const mult = (pal.light - 0.35) / 0.65;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 1;
  for (const c of CAUSTICS) {
    const x = ((c.x + view.animTime * 4) % 960 + 960) % 960;
    ctx.strokeStyle = rgba(water.colors.ray, c.alpha * mult);
    ctx.beginPath();
    ctx.moveTo(x, c.y);
    ctx.quadraticCurveTo(x + c.len * 0.5, c.y + c.curve, x + c.len, c.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function floorPath(ctx, water) {
  ctx.beginPath();
  ctx.moveTo(0, 664);
  for (let x = 0; x <= 960; x += 12) {
    ctx.lineTo(x, depthToY(floorDepthAt(water, x)));
  }
  ctx.lineTo(960, 664);
  ctx.closePath();
}

export function paintFloor(ctx, water, pal, view) {
  const c = waterColors(water, pal);
  const g = ctx.createLinearGradient(0, WY + 34, 0, 664);
  g.addColorStop(0, c.floorTop);
  g.addColorStop(1, c.floorBottom);
  floorPath(ctx, water);
  ctx.fillStyle = g;
  ctx.fill();

  // Lit rim along top contour (floorTop lightened 15% at 60%)
  ctx.beginPath();
  for (let x = 0; x <= 960; x += 12) {
    const y = depthToY(floorDepthAt(water, x));
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = rgba(mixHex(c.floorTop, '#FFF6DE', 0.15), 0.60);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Painterly slope strata & silt washes inside lakebed so left bank has organic form
  ctx.save();
  floorPath(ctx, water);
  ctx.clip();
  const strRng = createRandom(hashSeed('floor-strata', water.id));
  for (let band = 0; band < 4; band++) {
    const dy = 18 + band * 34;
    ctx.fillStyle = rgba(band % 2 === 0 ? c.floorBottom : mixHex(c.floorTop, c.floorBottom, 0.55), 0.26);
    ctx.beginPath();
    ctx.moveTo(0, 664);
    for (let x = 0; x <= 960; x += 24) {
      const y = depthToY(floorDepthAt(water, x)) + dy + Math.sin(x * 0.015 + band * 1.3) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(960, 664);
    ctx.closePath();
    ctx.fill();
  }
  const wrng = createRandom(hashSeed('floor-washes', water.id));
  for (let i = 0; i < 36; i++) {
    const x = wrng.range(0, 960);
    const y = depthToY(floorDepthAt(water, x)) + wrng.range(8, 160);
    const r = wrng.range(45, 140);
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const tone = wrng.next() > 0.45 ? c.floorTop : c.floorBottom;
    grad.addColorStop(0, rgba(tone, 0.32));
    grad.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // 40 seeded pebbles along floor line with top highlight
  const prng = createRandom(hashSeed('pebbles', water.id));
  for (let i = 0; i < 40; i++) {
    const x = prng.range(14, 948);
    const y = depthToY(floorDepthAt(water, x)) + prng.range(4, 24);
    if (y > 660) continue;
    const w = prng.range(3, 9);
    const shade = prng.range(-0.15, 0.15);
    const pCol = shade >= 0 ? mixHex(c.floorTop, '#D8D4C2', shade) : mixHex(c.floorTop, '#181E1A', -shade);
    ctx.fillStyle = rgba(pCol, 0.82);
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.6, w * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(mixHex(pCol, '#FFF6DE', 0.35), 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.55, w * 0.28, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintUnderwaterPlantsAndProps(ctx, water, pal, view) {
  const light = 0.35 + 0.65 * pal.light;
  const swayMult = (view.weather === 'storm' ? 3 : view.weather === 'breezy' ? 2 : 1)
    * (water.id === 'frostlight' ? 0.6 : 1);
  const t = view.animTime;

  if (water.id === 'willow') {
    // Lily stems down to floor (§3.9)
    const lrng = createRandom(hashSeed('willow-lilies'));
    ctx.strokeStyle = rgba(multiplyLight('#5E8F4A', light), 0.70);
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      const x = 285 + i * 22 + lrng.range(-5, 5);
      const fy = depthToY(floorDepthAt(water, x));
      ctx.beginPath();
      ctx.moveTo(x, WY + 2);
      ctx.quadraticCurveTo(x + Math.sin(t * 0.7 + i) * 5, (WY + fy) * 0.5, x, fy + 2);
      ctx.stroke();
    }

    // Underwater reed continuations (Reed Drop-off x 470..620)
    const rrng = createRandom(hashSeed('willow-reeds-v2'));
    ctx.strokeStyle = rgba(multiplyLight('#3E5A2E', light), 0.60);
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 30; i++) {
      const x = 472 + (i / 29) * 146 + rrng.range(-4, 4);
      const fy = depthToY(floorDepthAt(water, x));
      ctx.beginPath();
      ctx.moveTo(x, WY);
      ctx.lineTo(x + rrng.range(-3, 3), fy + 2);
      ctx.stroke();
    }

    // 8 eelgrass clumps across Lily Shallows & Reed Drop-off (§3.9)
    const erng = createRandom(hashSeed('eelgrass', 'willow'));
    for (let c = 0; c < 8; c++) {
      const cx = 275 + c * 46 + erng.range(-12, 12);
      const baseY = depthToY(floorDepthAt(water, cx));
      const blades = 5 + (c % 5);
      for (let b = 0; b < blades; b++) {
        const bx = cx + erng.range(-8, 8);
        const h = erng.range(40, 110);
        const sway = Math.sin(0.8 * t + c * 0.9 + b * 0.5) * 0.12 * swayMult * h;
        const g = ctx.createLinearGradient(0, baseY, 0, baseY - h);
        g.addColorStop(0, multiplyLight('#4F8F4A', light));
        g.addColorStop(1, multiplyLight('#7DBA5E', light));
        ctx.strokeStyle = g;
        ctx.lineWidth = erng.range(2.2, 3.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, baseY + 3);
        ctx.quadraticCurveTo(bx + sway * 0.4, baseY - h * 0.55, bx + sway, baseY - h);
        ctx.stroke();
      }
    }

    // Round stones with faded bases so they sit naturally into silt
    const srng = createRandom(hashSeed('stones', 'willow'));
    for (let i = 0; i < 9; i++) {
      const sx = srng.range(250, 910);
      const sy = depthToY(floorDepthAt(water, sx)) + 2;
      const rw = srng.range(12, 24);
      const rh = rw * 0.55;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(sx, sy, rw, rh, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, sy - rh, 0, sy);
      sg.addColorStop(0, multiplyLight('#3A4F52', light));
      sg.addColorStop(1, rgba(multiplyLight('#3A4F52', light), 0.15));
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = rgba(multiplyLight('#5C7A78', light), 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rw, rh, 0, Math.PI * 1.12, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    }

    // Sunken rowboat in Sunken Hollow (x 760..890, tilted 8°)
    const bx = 825;
    const by = depthToY(floorDepthAt(water, bx)) - 4;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.14);
    const hullCol = mixHex(multiplyLight('#2A3B36', light), water.colors.deep, 0.35);
    ctx.fillStyle = hullCol;
    ctx.beginPath();
    ctx.moveTo(-64, -6);
    ctx.quadraticCurveTo(0, 26, 64, -4);
    ctx.lineTo(52, -16);
    ctx.quadraticCurveTo(0, 4, -52, -14);
    ctx.closePath();
    ctx.fill();
    // 4 wooden rib lines
    ctx.strokeStyle = rgba(mixHex(hullCol, '#6B5A42', 0.45), 0.75);
    ctx.lineWidth = 2;
    for (const rx of [-32, -10, 12, 34]) {
      ctx.beginPath(); ctx.moveTo(rx, -10); ctx.lineTo(rx, 8); ctx.stroke();
    }
    // Moss patches #3F6B3A
    ctx.fillStyle = rgba(multiplyLight('#3F6B3A', light), 0.85);
    for (const [mx, my, mr] of [[-24, -4, 9], [16, -2, 11], [38, -7, 7]]) {
      ctx.beginPath(); ctx.ellipse(mx, my, mr, mr * 0.45, 0.1, 0, Math.PI * 2); ctx.fill();
    }
    // Six tiny cyan dots glowing at night (#7FF6FF)
    if (pal.light < 0.55) {
      for (let i = 0; i < 6; i++) {
        const dx = -38 + i * 16;
        const dy = -4 + Math.sin(i * 1.7) * 5;
        ctx.fillStyle = 'rgba(127,246,255,0.85)';
        ctx.beginPath(); ctx.arc(dx, dy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  } else {
    // Frostlight underwater: sparse dark weeds #2F4F4A, pale rocks, night glowing plankton
    const wrng = createRandom(hashSeed('weeds', 'frostlight'));
    for (let i = 0; i < 12; i++) {
      const wx = wrng.range(240, 920);
      const by = depthToY(floorDepthAt(water, wx));
      for (let b = 0; b < 4; b++) {
        const bx = wx + wrng.range(-6, 6);
        const h = wrng.range(24, 58);
        const sway = Math.sin(0.8 * t + i + b) * 0.12 * swayMult * h;
        ctx.strokeStyle = rgba(multiplyLight('#2F4F4A', light), 0.85);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bx, by + 2);
        ctx.quadraticCurveTo(bx + sway * 0.5, by - h * 0.5, bx + sway, by - h);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 8; i++) {
      const rx = wrng.range(250, 910);
      const ry = depthToY(floorDepthAt(water, rx)) + 2;
      const rw = wrng.range(10, 22);
      ctx.fillStyle = rgba(multiplyLight('#708498', light), 0.72);
      ctx.beginPath(); ctx.ellipse(rx, ry, rw, rw * 0.48, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
    if (pal.light < 0.55) {
      const prng = createRandom(hashSeed('plankton', 'frostlight'));
      for (let i = 0; i < 30; i++) {
        const px = prng.range(200, 940);
        const py = prng.range(310, Math.min(640, depthToY(floorDepthAt(water, px)) - 8));
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.3));
        ctx.fillStyle = `rgba(127,246,255,${(0.70 * pulse).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, 1.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

export function paintMotes(ctx, water, view) {
  const topY = water.id === 'frostlight' ? 298 : WY + 14;
  for (const m of MOTES) {
    const x = ((m.x + view.animTime * m.speed) % 960 + 960) % 960;
    const y = m.y + Math.sin(view.animTime * 0.9 + m.phase) * 4;
    if (y < topY) continue;
    const depthFade = clamp(1 - (y - topY) / 360, 0.25, 1);
    ctx.fillStyle = rgba(water.colors.ray, m.alpha * depthFade);
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintDepthHaze(ctx, water, pal) {
  const c = waterColors(water, pal);
  const g = ctx.createLinearGradient(0, WY + 60, 0, 664);
  g.addColorStop(0, rgba(c.deep, 0));
  g.addColorStop(1, rgba(c.deep, 0.55));
  ctx.fillStyle = g;
  ctx.fillRect(0, WY + 60, 960, 664 - (WY + 60));
}
