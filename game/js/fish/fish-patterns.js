// Markings clipped inside a fish body: bars, spots, scales, stars and sheen.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba, mixHex } from '../core/color-kit.js';

export function paintPattern(ctx, speciesId, look, L, D) {
  const rng = createRandom(hashSeed('pattern', speciesId));
  const accent = look.accent;
  if (look.pattern === 'bars') {
    ctx.fillStyle = rgba(accent, 0.55);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x = -L * 0.32 + (i / n) * L * 0.72;
      const w = L * rng.range(0.035, 0.055);
      ctx.beginPath();
      ctx.moveTo(x, -D * 0.55);
      ctx.quadraticCurveTo(x + w * 0.7, 0, x + w * 0.2, D * 0.55);
      ctx.lineTo(x + w * 1.2, D * 0.55);
      ctx.quadraticCurveTo(x + w * 1.7, 0, x + w, -D * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  } else if (look.pattern === 'spots-light' || look.pattern === 'speckle') {
    ctx.fillStyle = rgba(accent, look.pattern === 'speckle' ? 0.5 : 0.75);
    const n = look.pattern === 'speckle' ? 46 : 34;
    for (let i = 0; i < n; i++) {
      const x = rng.range(-L * 0.44, L * 0.4);
      const y = rng.range(-D * 0.42, D * 0.3);
      ctx.beginPath();
      ctx.ellipse(x, y, rng.range(1.6, 3.6) * (L / 90), rng.range(1.2, 2.4) * (L / 90), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (look.pattern === 'scales') {
    ctx.strokeStyle = rgba(accent, 0.4);
    ctx.lineWidth = Math.max(1, L / 70);
    const rows = 5;
    const cols = 9;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -L * 0.38 + (c / cols) * L * 0.8 + (r % 2) * L * 0.04;
        const y = -D * 0.36 + (r / rows) * D * 0.72;
        ctx.beginPath();
        ctx.arc(x, y, L * 0.045, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (look.pattern === 'stripe') {
    const g = ctx.createLinearGradient(0, -D * 0.14, 0, D * 0.14);
    g.addColorStop(0, rgba(accent, 0));
    g.addColorStop(0.5, rgba(accent, 0.65));
    g.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-L * 0.5, -D * 0.14, L, D * 0.28);
  } else if (look.pattern === 'mottle') {
    for (let i = 0; i < 26; i++) {
      const x = rng.range(-L * 0.45, L * 0.42);
      const y = rng.range(-D * 0.4, D * 0.4);
      const r = rng.range(L * 0.03, L * 0.09);
      const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, rgba(accent, 0.4));
      grad.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  } else if (look.pattern === 'patch') {
    ctx.fillStyle = rgba(accent, 0.85);
    for (let i = 0; i < 4; i++) {
      const x = rng.range(-L * 0.36, L * 0.36);
      const y = rng.range(-D * 0.3, D * 0.25);
      ctx.beginPath();
      ctx.ellipse(x, y, rng.range(L * 0.06, L * 0.12), rng.range(D * 0.16, D * 0.3), rng.range(-0.5, 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (look.pattern === 'stars') {
    for (let i = 0; i < 30; i++) {
      const x = rng.range(-L * 0.45, L * 0.42);
      const y = rng.range(-D * 0.42, D * 0.38);
      const r = rng.range(1, 2.4) * (L / 90);
      ctx.fillStyle = rgba(accent, rng.range(0.55, 1));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (look.pattern === 'sheen') {
    const g = ctx.createLinearGradient(-L * 0.5, -D * 0.5, L * 0.5, D * 0.5);
    g.addColorStop(0, rgba('#7FE0C3', 0));
    g.addColorStop(0.35, rgba('#7FE0C3', 0.4));
    g.addColorStop(0.6, rgba('#B48CFF', 0.35));
    g.addColorStop(1, rgba('#7FE0C3', 0));
    ctx.fillStyle = g;
    ctx.fillRect(-L * 0.5, -D * 0.55, L, D * 1.1);
  }
  // Lateral line on every fish.
  ctx.strokeStyle = rgba(mixHex(look.back, '#101018', 0.3), 0.45);
  ctx.lineWidth = Math.max(1, L / 80);
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(0, D * 0.06, L * 0.34, -D * 0.02);
  ctx.stroke();
}
