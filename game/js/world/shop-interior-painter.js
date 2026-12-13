// Inside The Bent Hook: shelves, counter, lanterns and the window light.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba, multiplyLight } from '../core/color-kit.js';
import { drawOttilie } from '../characters/ottilie-otter.js';
import { drawBiscuit } from '../characters/biscuit-cat.js';

export function paintShopInterior(ctx, minute, animTime, weather) {
  const night = minute >= 1200 || minute < 360;
  const wall = ctx.createLinearGradient(0, 0, 0, 800);
  wall.addColorStop(0, night ? '#3A2E3E' : '#6E5540');
  wall.addColorStop(0.7, night ? '#2E2432' : '#5A4634');
  wall.addColorStop(1, '#241C26');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 800);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 640); ctx.stroke();
  }
  // Window with the weather outside.
  ctx.save();
  ctx.translate(56, 64);
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  if (night) { sky.addColorStop(0, '#0E1733'); sky.addColorStop(1, '#24345F'); }
  else if (minute >= 1020) { sky.addColorStop(0, '#7A4B8C'); sky.addColorStop(1, '#F08A6A'); }
  else { sky.addColorStop(0, '#63ABE8'); sky.addColorStop(1, '#BFE6F7'); }
  ctx.fillStyle = sky;
  ctx.beginPath(); ctx.roundRect(0, 0, 250, 220, 10); ctx.fill();
  ctx.fillStyle = night ? '#F4F1E3' : '#FFF3C4';
  ctx.beginPath(); ctx.arc(night ? 190 : 66, 52, night ? 17 : 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = night ? '#1E3A3A' : '#4E7A52';
  ctx.beginPath();
  ctx.moveTo(0, 220); ctx.quadraticCurveTo(80, 150, 150, 186);
  ctx.quadraticCurveTo(210, 210, 250, 190); ctx.lineTo(250, 220);
  ctx.closePath(); ctx.fill();
  if (weather === 'drizzle' || weather === 'storm' || weather === 'snow') {
    ctx.strokeStyle = weather === 'snow' ? 'rgba(255,255,255,0.8)' : 'rgba(210,228,245,0.6)';
    ctx.lineWidth = 1.6;
    const rng = createRandom(hashSeed('shop-window', Math.floor(animTime * 2)));
    for (let i = 0; i < 40; i++) {
      const x = rng.range(4, 246);
      const y = rng.range(4, 216);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#4A3626';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(0, 0, 250, 220, 10); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(125, 0); ctx.lineTo(125, 220);
  ctx.moveTo(0, 110); ctx.lineTo(250, 110);
  ctx.stroke();
  ctx.restore();
  // Shelves with jars, boxes and rods.
  const rng = createRandom(hashSeed('shop-shelves'));
  for (const shelfY of [330, 420]) {
    ctx.fillStyle = '#4A3626';
    ctx.fillRect(36, shelfY, 420, 12);
    ctx.fillStyle = '#5E4630';
    ctx.fillRect(36, shelfY, 420, 4);
    let x = 52;
    while (x < 420) {
      const kind = rng.next();
      if (kind < 0.45) {
        const h = rng.range(34, 58);
        const w = rng.range(24, 38);
        ctx.fillStyle = rgba(['#2FB5A8', '#E0A030', '#C8452C', '#7EC8F2', '#8A5CC9'][Math.floor(rng.next() * 5)], 0.9);
        ctx.beginPath(); ctx.roundRect(x, shelfY - h, w, h, 5); ctx.fill();
        ctx.fillStyle = 'rgba(251,245,232,0.85)';
        ctx.fillRect(x + 4, shelfY - h + 10, w - 8, 14);
        x += w + rng.range(8, 20);
      } else if (kind < 0.75) {
        const h = rng.range(26, 44);
        ctx.fillStyle = '#8A6A4C';
        ctx.fillRect(x, shelfY - h, 44, h);
        ctx.strokeStyle = '#6B4E34';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, shelfY - h, 44, h);
        x += 56;
      } else {
        ctx.fillStyle = '#B8C4CE';
        ctx.beginPath(); ctx.ellipse(x + 14, shelfY - 16, 15, 17, 0, 0, Math.PI * 2); ctx.fill();
        x += 42;
      }
    }
  }
  // Rods leaning in the corner.
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = ['#B98B5A', '#C9B26B', '#2E3440', '#3B3F7A'][i];
    ctx.lineWidth = 4.5 - i * 0.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(452 + i * 13, 636);
    ctx.quadraticCurveTo(428 + i * 12, 420, 398 + i * 16, 226);
    ctx.stroke();
  }
  // Counter.
  const counter = ctx.createLinearGradient(0, 600, 0, 800);
  counter.addColorStop(0, '#7A5A3E');
  counter.addColorStop(1, '#4A3626');
  ctx.fillStyle = counter;
  ctx.fillRect(0, 624, 500, 176);
  ctx.fillStyle = '#9A7350';
  ctx.fillRect(0, 612, 512, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 30; x < 500; x += 58) {
    ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, 800); ctx.stroke();
  }
  // Ottilie behind the counter, Biscuit asleep on it.
  drawOttilie(ctx, 258, 648, { animTime, scale: 1.55, light: night ? 0.92 : 1.05 });
  drawBiscuit(ctx, 96, 614, { animTime, mood: 'sleep', light: night ? 0.92 : 1.05 });
  // Hanging lanterns.
  for (const lx of [120, 380]) {
    const sway = Math.sin(animTime * 1.2 + lx) * 4;
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + sway, 64); ctx.stroke();
    const glow = ctx.createRadialGradient(lx + sway, 84, 3, lx + sway, 84, 92);
    glow.addColorStop(0, `rgba(255,196,107,${night ? 0.55 : 0.3})`);
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx + sway - 96, -12, 192, 192);
    ctx.fillStyle = '#FFC46B';
    ctx.beginPath(); ctx.roundRect(lx + sway - 11, 64, 22, 30, 5); ctx.fill();
    ctx.strokeStyle = '#3A2C1E';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#3A2C1E';
    ctx.beginPath();
    ctx.moveTo(lx + sway - 14, 64); ctx.lineTo(lx + sway, 52); ctx.lineTo(lx + sway + 14, 64);
    ctx.closePath(); ctx.fill();
  }
  // Sign.
  ctx.save();
  ctx.translate(348, 96);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#4A3626';
  ctx.beginPath(); ctx.roundRect(-86, -30, 172, 60, 8); ctx.fill();
  ctx.strokeStyle = '#C9A45A';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#FFE7A3';
  ctx.font = '400 25px "WW Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Bent Hook', 0, 2);
  ctx.font = '800 13px "WW Condensed", sans-serif';
  ctx.fillStyle = '#BFB49B';
  ctx.fillText('TACKLE · BAIT · ORDERS', 0, 21);
  ctx.restore();
}
