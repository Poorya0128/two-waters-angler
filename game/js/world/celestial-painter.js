// Sun, moon and their reflections on the water.
import { sunMoonAt } from './palette-clock.js';
import { rgba } from '../core/color-kit.js';
import { clamp } from '../core/math-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

export function paintCelestial(ctx, pal, view) {
  const body = sunMoonAt(view.minute);
  const dim = view.weather === 'storm' ? 0.25 : view.weather === 'fog' ? 0.4
    : view.weather === 'drizzle' ? 0.55 : 1;
  if (body.body === 'sun') {
    const halo = ctx.createRadialGradient(body.x, body.y, 4, body.x, body.y, 130);
    halo.addColorStop(0, rgba(pal.glow, 0.75 * dim));
    halo.addColorStop(0.35, rgba(pal.glow, 0.28 * dim));
    halo.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(body.x - 140, body.y - 140, 280, 280);
    ctx.fillStyle = rgba(pal.core, 0.98 * dim + 0.02);
    ctx.beginPath();
    ctx.arc(body.x, body.y, 21, 0, Math.PI * 2);
    ctx.fill();
  } else if (pal.stars > 0.05) {
    const halo = ctx.createRadialGradient(body.x, body.y, 4, body.x, body.y, 90);
    halo.addColorStop(0, `rgba(169,196,255,${0.4 * dim})`);
    halo.addColorStop(1, 'rgba(169,196,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(body.x - 100, body.y - 100, 200, 200);
    ctx.fillStyle = `rgba(244,241,227,${0.95 * dim})`;
    ctx.beginPath();
    ctx.arc(body.x, body.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,198,220,0.5)';
    for (const [dx, dy, r] of [[-6, -3, 3.4], [5, 4, 2.6], [2, -8, 2]]) {
      ctx.beginPath();
      ctx.arc(body.x + dx, body.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return body;
}

export function paintReflection(ctx, pal, view, body) {
  if (view.waterId === 'frostlight') return;
  const dim = view.weather === 'storm' ? 0.3 : view.weather === 'fog' ? 0.35 : 1;
  const rng = createRandom(hashSeed('glints', Math.floor(view.animTime * 2)));
  const color = body.body === 'sun' ? pal.glow : '#A9C4FF';
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 46; i++) {
    const depthT = rng.next();
    const y = 284 + depthT * 190;
    const spread = 14 + depthT * 95;
    const x = body.x + rng.range(-spread, spread);
    const w = rng.range(8, 30) * (1 - depthT * 0.4);
    const a = (1 - depthT) * 0.34 * dim * rng.range(0.4, 1);
    ctx.fillStyle = rgba(color.startsWith('#') ? color : '#A9C4FF', a);
    ctx.beginPath();
    ctx.ellipse(x, y, w, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
