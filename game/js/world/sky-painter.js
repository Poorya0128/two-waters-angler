// Sky gradient, seeded stars, two-layer painted clouds and 3-curtain Frostlight aurora (§3.6).
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba } from '../core/color-kit.js';
import { clamp } from '../core/math-kit.js';
import { WY } from '../data/waters.js';

const STAR_DATA = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'stars'));
  const arr = [];
  for (let i = 0; i < 140; i++) {
    arr.push({
      x: rng.range(0, 960),
      y: rng.range(2, WY - 40),
      r: rng.range(0.6, 1.6),
      cool: i % 5 === 0,
      baseA: rng.range(0.4, 1.0),
      speed: rng.range(0.5, 2.0),
      phase: rng.range(0, Math.PI * 2),
      sparkle: i < 8,
    });
  }
  return arr;
})();

const CLOUD_DATA = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'clouds'));
  const makeLayer = (count, yMin, yMax, scale, speed) => {
    const list = [];
    for (let i = 0; i < count; i++) {
      const puffs = [];
      const n = 5 + Math.floor(rng.next() * 5);
      for (let p = 0; p < n; p++) {
        const w = rng.range(40, 120) * scale;
        puffs.push({
          dx: (p - (n - 1) / 2) * rng.range(22, 34) * scale,
          dy: rng.range(-10, 6) * scale,
          rx: w * 0.5,
          ry: w * 0.55 * 0.5,
        });
      }
      list.push({
        baseX: rng.range(-100, 1060),
        y: rng.range(yMin, yMax),
        scale,
        speed,
        puffs,
      });
    }
    return list;
  };
  return {
    far: makeLayer(10, 40, 120, 0.6, 3),
    near: makeLayer(10, 80, 200, 1.0, 7),
  };
})();

export function paintSkyGradient(ctx, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, WY);
  g.addColorStop(0, pal.zenith);
  g.addColorStop(0.45, pal.upper);
  g.addColorStop(0.85, pal.horizon);
  g.addColorStop(1, pal.haze);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, WY + 2);
}

export function paintStars(ctx, pal, view) {
  if (pal.stars <= 0.01) return;
  const rm = view.reduceMotion ? 0.5 : 1;
  const cloudDim = view.weather === 'storm' ? 0.25 : view.weather === 'drizzle' ? 0.5 : 1;
  for (const s of STAR_DATA) {
    const tw = 0.6 + 0.4 * Math.sin(view.animTime * s.speed * rm + s.phase);
    const a = pal.stars * cloudDim * s.baseA * (view.reduceMotion ? 0.8 + 0.2 * tw : tw);
    if (a <= 0.02) continue;
    ctx.fillStyle = s.cool ? `rgba(207,224,255,${a.toFixed(3)})` : `rgba(255,248,231,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.sparkle) {
      ctx.strokeStyle = `rgba(255,248,231,${(a * 0.30).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - 3, s.y); ctx.lineTo(s.x + 3, s.y);
      ctx.moveTo(s.x, s.y - 3); ctx.lineTo(s.x, s.y + 3);
      ctx.stroke();
    }
  }
}

export function paintClouds(ctx, pal, view, layerName) {
  const counts = { clear: 3, breezy: 5, drizzle: 8, fog: 4, storm: 10, snow: 7 };
  let count = counts[view.weather] ?? 3;
  let alpha = view.weather === 'fog' ? 0.45 : 0.88;
  if (view.weather === 'snow' && view.aurora && view.water.id === 'frostlight') {
    count = 3;
    alpha = 0.50;
  }
  const windMult = view.weather === 'storm' ? 3 : view.weather === 'breezy' ? 2 : 1;
  const list = CLOUD_DATA[layerName].slice(0, count);

  for (const cl of list) {
    const x = ((cl.baseX + view.animTime * cl.speed * windMult) % 1200 + 1200) % 1200 - 120;
    const y = cl.y;
    ctx.save();
    ctx.globalAlpha *= alpha;

    const traceCloud = () => {
      ctx.beginPath();
      for (const p of cl.puffs) {
        ctx.moveTo(x + p.dx + p.rx, y + p.dy);
        ctx.ellipse(x + p.dx, y + p.dy, p.rx, p.ry, 0, 0, Math.PI * 2);
      }
    };

    // Lit base mass
    traceCloud();
    ctx.fillStyle = pal.cloudLit;
    ctx.fill();

    // Soft upper highlight wash clipped inside cloud (no internal wireframe strokes!)
    ctx.save();
    traceCloud();
    ctx.clip();
    const minY = y - 34 * cl.scale;
    const maxY = y + 32 * cl.scale;
    const sh = ctx.createLinearGradient(0, minY, 0, maxY);
    sh.addColorStop(0, rgba(pal.rim, 0.34));
    sh.addColorStop(0.22, rgba(pal.cloudLit, 0));
    sh.addColorStop(0.60, rgba(pal.cloudShade, 0.35));
    sh.addColorStop(1, rgba(pal.cloudShade, 0.78));
    ctx.fillStyle = sh;
    ctx.fillRect(x - 220 * cl.scale, minY, 440 * cl.scale, maxY - minY);
    ctx.restore();
    ctx.restore();
  }
}

export function auroraStrengthAt(minute, auroraFlag) {
  if (!auroraFlag) return 0;
  const m = minute >= 1170 ? minute : minute + 1440;
  if (m < 1230) return 0; // before 20:30
  if (m < 1260) return (m - 1230) / 30; // 20:30 -> 21:00
  if (m <= 1710) return 1; // 21:00 -> 04:30
  if (m <= 1740) return clamp((1740 - m) / 30, 0, 1); // 04:30 -> 05:00
  return 0;
}

export function paintAurora(ctx, view, strength) {
  if (strength <= 0.01) return;
  const t = view.animTime * (view.reduceMotion ? 0.5 : 1);
  const curtains = [
    { b: 150, col: '#5CFFB0', alpha: 0.35 },
    { b: 175, col: '#3FD6E0', alpha: 0.28 },
    { b: 200, col: '#9A7BFF', alpha: 0.22 },
  ];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 960, WY);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';

  for (let k = 0; k < curtains.length; k++) {
    const c = curtains[k];
    for (let x = 0; x < 960; x += 4) {
      const yb = c.b + 22 * Math.sin(0.006 * x + 1.7 * k + 0.05 * t)
        + 8 * Math.sin(0.017 * x - 0.11 * t);
      const h = 115 + 25 * Math.sin(0.009 * x + k);
      const top = yb - h;
      const ripple = 0.55 + 0.45 * Math.sin(0.011 * x + 0.07 * t + k);
      const peakA = c.alpha * strength * ripple;
      const g = ctx.createLinearGradient(0, yb, 0, top);
      g.addColorStop(0, rgba(c.col, 0));
      g.addColorStop(0.08, rgba(c.col, peakA));
      g.addColorStop(1, rgba(c.col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x, top, 4, h);
    }
  }
  ctx.restore();
}
