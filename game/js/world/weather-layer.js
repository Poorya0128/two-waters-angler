// Weather visuals: rain, fog bands, storm lightning, willow leaves, snow (ABOVE water only!), fireflies & dragonflies (§3.9, §3.10).
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba } from '../core/color-kit.js';
import { WY } from '../data/waters.js';

const RAIN_DROPS = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'rain-drops'));
  const arr = [];
  for (let i = 0; i < 220; i++) {
    arr.push({
      x: rng.range(-60, 1020),
      y: rng.range(0, WY),
      len: rng.range(10, 18),
      stormLen: rng.range(16, 28),
    });
  }
  return arr;
})();

const SNOW_FLAKES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'snow-flakes'));
  const arr = [];
  for (let i = 0; i < 260; i++) {
    const r = rng.range(1.0, 3.0);
    arr.push({
      x: rng.range(0, 960),
      y: rng.range(0, WY),
      r,
      fall: 25 + r * 12,
      swayFreq: rng.range(0.7, 1.5),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

const LEAVES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'leaves'));
  const arr = [];
  for (let i = 0; i < 10; i++) {
    arr.push({
      x: rng.range(0, 960),
      y: rng.range(80, WY - 24),
      speed: rng.range(45, 78),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

const FIREFLIES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'fireflies'));
  const arr = [];
  for (let i = 0; i < 16; i++) {
    arr.push({
      x: rng.range(430, 935),
      y: rng.range(165, WY - 14),
      sx: rng.range(0.35, 0.85),
      sy: rng.range(0.45, 0.95),
      phase: rng.range(0, 6.28),
    });
  }
  return arr;
})();

export function paintFogBands(ctx, pal, view) {
  if (view.weather !== 'fog') return;
  const night = pal.light < 0.55;
  const col = night ? '#4A5670' : '#E6ECF2';
  const t = view.animTime;
  for (let i = 0; i < 3; i++) {
    const cx = ((480 + i * 260 + t * 6) % 1300) - 170;
    const cy = 200 + i * 32;
    const rx = 450;
    const ry = 48 + (i % 2) * 12;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    g.addColorStop(0, rgba(col, 0.35));
    g.addColorStop(1, rgba(col, 0));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function paintWeather(ctx, pal, view) {
  const t = view.animTime;
  const waterId = view.water.id;
  const airClipY = waterId === 'frostlight' ? 268 : WY + 2;

  if (waterId === 'willow' && (view.weather === 'drizzle' || view.weather === 'storm')) {
    const storm = view.weather === 'storm';
    const count = storm ? 220 : 90;
    const speed = storm ? 1100 : 700;
    const wind = (view.windSide || 1) * Math.tan((12 * Math.PI) / 180);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 960, airClipY);
    ctx.clip();
    ctx.strokeStyle = `rgba(220,230,242,${storm ? 0.45 : 0.35})`;
    ctx.lineWidth = storm ? 1.4 : 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const d = RAIN_DROPS[i];
      const len = storm ? d.stormLen : d.len;
      const y = (d.y + t * speed) % (airClipY + 24) - 16;
      const x = ((d.x + y * wind) % 1020 + 1020) % 1020 - 30;
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * wind, y + len);
    }
    ctx.stroke();
    ctx.restore();
  }

  if (waterId === 'frostlight' && (view.weather === 'snow' || view.weather === 'storm')) {
    const storm = view.weather === 'storm';
    const count = storm ? 260 : 160;
    const windDrift = storm ? 140 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 960, airClipY + 12);
    ctx.clip();
    for (let i = 0; i < count; i++) {
      const s = SNOW_FLAKES[i];
      const fall = s.fall * (storm ? 2.2 : 1);
      const y = (s.y + t * fall) % (airClipY + 14);
      const x = ((s.x + t * windDrift + Math.sin(t * s.swayFreq + s.phase) * 14) % 960 + 960) % 960;
      ctx.fillStyle = `rgba(244,249,255,${storm ? 0.85 : 0.78})`;
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (waterId === 'willow' && view.weather === 'breezy') {
    const dir = view.windSide || 1;
    for (const lf of LEAVES) {
      const x = ((lf.x + dir * t * lf.speed) % 1020 + 1020) % 1020 - 30;
      const y = lf.y + Math.sin(t * 2.1 + lf.phase) * 10;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 1.8 + lf.phase);
      ctx.fillStyle = rgba('#7DBA5E', 0.88);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Dragonflies at Willow by day, Fireflies at dusk & night (§3.9).
  if (waterId === 'willow') {
    if (pal.light >= 0.78 && view.weather !== 'storm') {
      for (let d = 0; d < 2; d++) {
        const dx = 480 + d * 130 + Math.sin(t * (1.2 + d * 0.4) + d * 2) * 42;
        const dy = 250 + Math.cos(t * (1.9 + d * 0.5)) * 10;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.strokeStyle = 'rgba(79,163,217,0.72)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-4.5, 0); ctx.lineTo(4.5, 0); ctx.stroke();
        ctx.fillStyle = 'rgba(235,248,255,0.24)';
        const flap = Math.sin(t * 24 + d) * 2.2;
        ctx.beginPath();
        ctx.ellipse(-0.8, -3 + flap * 0.3, 3.6, 1.3, -0.28, 0, Math.PI * 2);
        ctx.ellipse(0.8, -3 - flap * 0.3, 3.6, 1.3, 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (pal.light < 0.78 && view.weather !== 'storm') {
      for (const ff of FIREFLIES) {
        const x = ff.x + Math.sin(t * ff.sx + ff.phase) * 18;
        const y = ff.y + Math.cos(t * ff.sy + ff.phase) * 10;
        const blink = Math.max(0, Math.sin(t * 2.1 + ff.phase * 2));
        if (blink < 0.15) continue;
        const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 8);
        glow.addColorStop(0, `rgba(232,255,138,${(0.75 * blink).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(232,255,138,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(232,255,138,${(0.95 * blink).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}
