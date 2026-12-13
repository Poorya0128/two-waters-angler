// Splashes, bubbles, sparkles and coin flights.
export function createParticles() {
  const items = [];
  function add(item) {
    items.push(item);
    if (items.length > 420) items.splice(0, items.length - 420);
  }
  return {
    splash(x, y, strength = 1) {
      for (let i = 0; i < 22 * strength; i++) {
        add({
          kind: 'drop', x, y,
          vx: (Math.random() - 0.5) * 150 * strength,
          vy: -Math.random() * 170 * strength - 40,
          life: 0, maxLife: 0.55 + Math.random() * 0.3,
          r: 1.4 + Math.random() * 2.4,
        });
      }
      add({ kind: 'ring', x, y: y + 2, life: 0, maxLife: 0.8, r: 6 });
    },
    bubbles(x, y, count = 8) {
      for (let i = 0; i < count; i++) {
        add({
          kind: 'bubble', x: x + (Math.random() - 0.5) * 26, y: y + Math.random() * 14,
          vx: (Math.random() - 0.5) * 12, vy: -26 - Math.random() * 30,
          life: 0, maxLife: 1.4 + Math.random(), r: 1.4 + Math.random() * 2.6,
        });
      }
    },
    sparkles(x, y, count = 16, color = '#FFE7A3') {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = 26 + Math.random() * 70;
        add({
          kind: 'spark', x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 26,
          life: 0, maxLife: 0.7 + Math.random() * 0.5, r: 1.6 + Math.random() * 2.2, color,
        });
      }
    },
    coinFlight(fromX, fromY, toX, toY, count = 9) {
      for (let i = 0; i < count; i++) {
        add({
          kind: 'coin', x: fromX, y: fromY, tx: toX, ty: toY,
          life: -i * 0.055, maxLife: 0.85, r: 6,
          arc: 60 + Math.random() * 60,
        });
      }
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i--) {
        const p = items[i];
        p.life += dt;
        if (p.life > p.maxLife) { items.splice(i, 1); continue; }
        if (p.life < 0) continue;
        if (p.kind === 'drop' || p.kind === 'spark') {
          p.vy += 520 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else if (p.kind === 'bubble') {
          p.x += p.vx * dt + Math.sin(p.life * 7) * 0.5;
          p.y += p.vy * dt;
        } else if (p.kind === 'ring') {
          p.r += dt * 56;
        }
      }
    },
    draw(ctx) {
      for (const p of items) {
        if (p.life < 0) continue;
        const t = p.life / p.maxLife;
        if (p.kind === 'drop') {
          ctx.fillStyle = `rgba(230,246,252,${(0.9 * (1 - t)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'bubble') {
          ctx.strokeStyle = `rgba(220,244,255,${(0.65 * (1 - t)).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.stroke();
        } else if (p.kind === 'ring') {
          ctx.strokeStyle = `rgba(255,250,238,${(0.55 * (1 - t)).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.7, p.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (p.kind === 'spark') {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 1 - t;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - t * 0.5), 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        } else if (p.kind === 'coin') {
          const k = t;
          const x = p.x + (p.tx - p.x) * k;
          const y = p.y + (p.ty - p.y) * k - Math.sin(k * Math.PI) * p.arc;
          ctx.fillStyle = '#F5C542';
          ctx.strokeStyle = '#9C6B12';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(x, y, p.r * Math.abs(Math.cos(k * 9)) + 1.5, p.r, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      }
    },
    clear() { items.length = 0; },
  };
}
