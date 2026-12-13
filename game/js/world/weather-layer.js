// Weather in the air: rain, snow, fog banks, storm streaks and fireflies.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba } from '../core/color-kit.js';

export function paintWeather(ctx, pal, view) {
  const t = view.animTime;
  if (view.weather === 'drizzle' || view.weather === 'storm') {
    const storm = view.weather === 'storm';
    const count = storm ? 190 : 110;
    const slant = storm ? 130 : 42;
    const speed = storm ? 760 : 460;
    ctx.strokeStyle = `rgba(210,228,245,${storm ? 0.5 : 0.38})`;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    const rng = createRandom(hashSeed('rain', storm ? 'storm' : 'drizzle'));
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const seedX = rng.range(-100, 1060);
      const seedY = rng.range(0, 700);
      const y = (seedY + t * speed) % 700;
      const x = seedX + (y / 700) * slant * 0.4;
      ctx.moveTo(x, y);
      ctx.lineTo(x - slant * 0.045, y + (storm ? 26 : 17));
    }
    ctx.stroke();
  }
  if (view.weather === 'snow') {
    const rng = createRandom(hashSeed('snowflakes'));
    for (let i = 0; i < 170; i++) {
      const seedX = rng.range(0, 960);
      const seedY = rng.range(0, 680);
      const fall = rng.range(26, 62);
      const y = (seedY + t * fall) % 680;
      const x = seedX + Math.sin(t * rng.range(0.6, 1.4) + i) * 16;
      const r = rng.range(1.2, 3.4);
      ctx.fillStyle = `rgba(250,252,255,${rng.range(0.5, 0.95).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (view.weather === 'fog') {
    for (let i = 0; i < 6; i++) {
      const y = 190 + i * 34;
      const drift = Math.sin(t * 0.12 + i * 1.9) * 60;
      const grad = ctx.createRadialGradient(480 + drift, y, 30, 480 + drift, y, 520);
      const night = pal.light < 0.55;
      grad.addColorStop(0, night ? 'rgba(120,135,165,0.30)' : 'rgba(232,238,244,0.42)');
      grad.addColorStop(1, 'rgba(232,238,244,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - 46, 960, 92);
    }
  }
  if (view.weather === 'breezy') {
    const rng = createRandom(hashSeed('leaves', Math.floor(t * 0.5)));
    for (let i = 0; i < 14; i++) {
      const x = (rng.range(0, 1100) + t * 90) % 1100 - 70;
      const y = 150 + rng.range(0, 170) + Math.sin(t * 2 + i * 2) * 12;
      ctx.fillStyle = rgba(i % 2 ? '#8FBC62' : '#C9B26B', 0.8);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 2 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Fireflies on calm nights.
  if (pal.light < 0.5 && (view.weather === 'clear' || view.weather === 'breezy')) {
    const rng = createRandom(hashSeed('fireflies', view.waterId));
    for (let i = 0; i < 22; i++) {
      const baseX = rng.range(30, 700);
      const baseY = rng.range(190, 300);
      const x = baseX + Math.sin(t * rng.range(0.3, 0.8) + i * 2.4) * 26;
      const y = baseY + Math.cos(t * rng.range(0.4, 0.9) + i * 1.7) * 13;
      const pulse = Math.max(0, Math.sin(t * 1.6 + i * 2.9));
      if (pulse < 0.25) continue;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
      glow.addColorStop(0, `rgba(255,240,160,${(pulse * 0.85).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255,240,160,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 10, y - 10, 20, 20);
    }
  }
}
