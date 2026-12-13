// Deterministic particle pool: splashes, rings, bubbles, sparkles, coin flights, hearts (§3.11).
import { createRandom, hashSeed } from '../core/seeded-random.js';

export function createParticles(seed = 20261213) {
  const rng = createRandom(hashSeed(seed, 'fx-particles'));
  const items = [];
  function add(item) {
    items.push(item);
    if (items.length > 600) items.splice(0, items.length - 600);
  }
  return {
    splash(x, y, strength = 1) {
      const count = Math.round(14 * strength);
      for (let i = 0; i < count; i++) {
        add({
          kind: 'drop', x, y,
          vx: rng.range(-120, 120) * Math.min(1.5, strength),
          vy: rng.range(-320, -160) * Math.min(1.4, 0.75 + strength * 0.35),
          life: 0, maxLife: rng.range(0.5, 0.9),
          r: rng.range(1.5, 3.5),
        });
      }
      add({ kind: 'ring', x, y: y + 2, life: 0, maxLife: 1.2, r: 4 });
    },
    ring(x, y) {
      add({ kind: 'ring', x, y, life: 0, maxLife: 1.2, r: 4 });
    },
    bubbles(x, y, count = 6) {
      for (let i = 0; i < count; i++) {
        add({
          kind: 'bubble',
          x: x + rng.range(-12, 12),
          y: y + rng.range(-4, 10),
          vx: rng.range(-6, 6),
          vy: -rng.range(20, 40),
          life: 0, maxLife: rng.range(1.2, 2.2),
          r: rng.range(1.5, 3.6),
          phase: rng.range(0, 6.28),
        });
      }
    },
    sparkles(x, y, count = 14, color = '#FFE7A3') {
      for (let i = 0; i < count; i++) {
        const a = rng.range(0, Math.PI * 2);
        const speed = rng.range(22, 68);
        add({
          kind: 'spark', x, y,
          vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 22,
          life: 0, maxLife: 0.6,
          r: rng.range(2.2, 4.2), color,
        });
      }
    },
    heart(x, y) {
      add({
        kind: 'heart', x, y,
        vx: rng.range(-6, 6), vy: -24,
        life: 0, maxLife: 1.0, r: 6,
      });
    },
    coinFlight(fromX, fromY, toX, toY, count = 8) {
      for (let i = 0; i < count; i++) {
        add({
          kind: 'coin', x: fromX, y: fromY, tx: toX, ty: toY,
          life: -i * 0.04, maxLife: 0.70, r: 7,
          arc: 55 + (i % 3) * 18,
        });
      }
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i--) {
        const p = items[i];
        p.life += dt;
        if (p.life > p.maxLife) { items.splice(i, 1); continue; }
        if (p.life < 0) continue;
        if (p.kind === 'drop') {
          p.vy += 900 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else if (p.kind === 'spark') {
          p.vy += 120 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else if (p.kind === 'bubble') {
          p.x += (p.vx + Math.sin(p.life * 5 + p.phase) * 10) * dt;
          p.y += p.vy * dt;
        } else if (p.kind === 'heart') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else if (p.kind === 'ring') {
          p.r = 4 + (p.life / p.maxLife) * 36;
        }
      }
    },
    draw(ctx, reduceMotion = false) {
      for (let i = 0; i < items.length; i++) {
        if (reduceMotion && (i % 2 === 1)) continue;
        const p = items[i];
        if (p.life < 0) continue;
        const t = p.life / p.maxLife;
        if (p.kind === 'drop') {
          ctx.fillStyle = `rgba(234,246,255,${(0.9 * (1 - t)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'bubble') {
          ctx.strokeStyle = `rgba(232,246,255,${(0.60 * (1 - t)).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = `rgba(255,255,255,${(0.75 * (1 - t)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, Math.max(0.6, p.r * 0.25), 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'ring') {
          ctx.strokeStyle = `rgba(244,249,255,${(0.60 * (1 - t)).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (p.kind === 'spark') {
          const sz = p.r * Math.sin(t * Math.PI);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 1 - t;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - sz * 1.6);
          ctx.lineTo(p.x + sz * 0.5, p.y - sz * 0.5);
          ctx.lineTo(p.x + sz * 1.6, p.y);
          ctx.lineTo(p.x + sz * 0.5, p.y + sz * 0.5);
          ctx.lineTo(p.x, p.y + sz * 1.6);
          ctx.lineTo(p.x - sz * 0.5, p.y + sz * 0.5);
          ctx.lineTo(p.x - sz * 1.6, p.y);
          ctx.lineTo(p.x - sz * 0.5, p.y - sz * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (p.kind === 'heart') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = 1 - t;
          ctx.fillStyle = '#E0475B';
          ctx.beginPath();
          ctx.moveTo(0, 3);
          ctx.bezierCurveTo(-6, -2, -5, -7, 0, -3);
          ctx.bezierCurveTo(5, -7, 6, -2, 0, 3);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'coin') {
          const x = p.x + (p.tx - p.x) * t;
          const y = p.y + (p.ty - p.y) * t - Math.sin(t * Math.PI) * p.arc;
          const rx = Math.max(1.5, p.r * Math.abs(Math.cos(t * 9)));
          ctx.fillStyle = '#F5C542';
          ctx.strokeStyle = '#9C6B12';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(x, y, rx, p.r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFE7A3';
          ctx.beginPath(); ctx.ellipse(x - rx * 0.25, y - 2, rx * 0.4, p.r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    clear() { items.length = 0; },
  };
}
