// Inside The Bent Hook: planks, live round window, trophy plaque, shelves, rod rack, counter, Ottilie & lantern (§3.17).
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { canvasFont } from '../core/font-loader.js';
import { drawOttilie } from '../characters/ottilie-otter.js';
import { portraitCanvas } from '../fish/fish-portraits.js';
import { paletteAt } from './palette-clock.js';
import { paintSkyGradient } from './sky-painter.js';
import { paintWillowFar, paintWillowMid } from './landscape-willow.js';
import { paintFrostFar, paintFrostMid } from './landscape-frostlight.js';
import { waterById } from '../data/waters.js';

const SHOP_KNOTS = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'shop-knots'));
  const arr = [];
  for (let i = 0; i < 18; i++) {
    arr.push({ x: 18 + Math.floor(rng.range(0, 14)) * 36, y: rng.range(40, 540), ry: rng.range(5, 11) });
  }
  return arr;
})();

const DUST_MOTES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'shop-dust'));
  const arr = [];
  for (let i = 0; i < 20; i++) {
    arr.push({
      x: rng.range(60, 460),
      y: rng.range(40, 420),
      r: rng.range(1.0, 2.2),
      phase: rng.range(0, 6.28),
      speed: rng.range(0.4, 1.1),
    });
  }
  return arr;
})();

let windowCache = { key: '', canvas: null };

function getWindowScene(waterId, minute, weather, animTime, renderWindow) {
  const min5 = Math.floor(minute / 5) * 5;
  const key = `${waterId}|${weather}|${min5}`;
  if (windowCache.key === key && windowCache.canvas) return windowCache.canvas;
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 170;
  const octx = c.getContext('2d');
  octx.scale(240 / 960, 170 / 664);
  if (renderWindow) {
    renderWindow(octx, waterId, minute, weather, animTime);
  } else {
    const water = waterById(waterId);
    const pal = paletteAt(minute, waterId, weather);
    const view = { water, minute, weather, aurora: false, animTime, photo: true, reduceMotion: true };
    paintSkyGradient(octx, pal);
    if (waterId === 'willow') { paintWillowFar(octx, pal, view); paintWillowMid(octx, pal, view); }
    else { paintFrostFar(octx, pal, view); paintFrostMid(octx, pal, view); }
    octx.fillStyle = water.colors.surface;
    octx.fillRect(0, 280, 960, 384);
  }
  windowCache = { key, canvas: c };
  return c;
}

export function paintShopInterior(ctx, minute, animTime, weather, opts = {}) {
  const waterId = opts.waterId || 'willow';
  const nodProgress = opts.nodProgress || 0;

  // 1. Back wall: 36 px vertical planks alternating #6E4A33 and #694630, 2 px joints #4E3424.
  for (let x = 0; x < 1280; x += 36) {
    ctx.fillStyle = ((x / 36) % 2 === 0) ? '#6E4A33' : '#694630';
    ctx.fillRect(x, 0, 34, 800);
    ctx.fillStyle = '#4E3424';
    ctx.fillRect(x + 34, 0, 2, 800);
  }
  // Subtle wood grain & plank joints.
  ctx.strokeStyle = 'rgba(54,32,20,0.22)';
  ctx.lineWidth = 1.1;
  for (const k of SHOP_KNOTS) {
    ctx.beginPath(); ctx.moveTo(k.x - 1, k.y - k.ry * 2.2); ctx.quadraticCurveTo(k.x + 2, k.y, k.x - 1, k.y + k.ry * 2.2); ctx.stroke();
  }

  // 2. Round window at (130, 112), r = 72, showing live water & weather.
  const wx = 130;
  const wy = 112;
  const wr = 72;
  ctx.save();
  ctx.beginPath();
  ctx.arc(wx, wy, wr, 0, Math.PI * 2);
  ctx.clip();
  const winCanvas = getWindowScene(waterId, minute, weather, animTime, opts.renderWindow);
  ctx.drawImage(winCanvas, wx - wr - 16, wy - wr - 4, 240, 170);
  if (weather === 'drizzle' || weather === 'storm') {
    ctx.strokeStyle = 'rgba(220,235,250,0.65)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
      const rx = wx - 64 + ((i * 29 + animTime * 140) % 136);
      const ry = wy - 64 + ((i * 37 + animTime * 280) % 136);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 11); ctx.stroke();
    }
  }
  ctx.restore();
  // Window frame (10 px ring #8A5A3C + highlight + 6 px crossing muntins).
  ctx.strokeStyle = '#8A5A3C';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx - wr, wy); ctx.lineTo(wx + wr, wy);
  ctx.moveTo(wx, wy - wr); ctx.lineTo(wx, wy + wr);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(wx, wy, wr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,228,186,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(wx, wy, wr - 4, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Trophy plaque at x 300..440, y 30..96.
  ctx.fillStyle = '#4A2F20';
  ctx.strokeStyle = '#8A5A3C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(300, 30, 140, 66, 10);
  ctx.fill(); ctx.stroke();
  const carp = portraitCanvas('copper-carp', 110, 44);
  ctx.drawImage(carp, 315, 34, 110, 44);
  ctx.fillStyle = '#C9A04A';
  ctx.fillRect(318, 79, 104, 14);
  ctx.fillStyle = '#2B2118';
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textAlign = 'center';
  ctx.fillText('BIGGEST OF THE YEAR', 370, 90);

  // 4. Three shelves at x 300..490 on y 150, 260, 370.
  const jarColors = ['#2FB5A8', '#E0A030', '#D9544D', '#7EC8F2', '#9A7BFF', '#7BB661'];
  const shelves = [150, 260, 370];
  shelves.forEach((sy, sIdx) => {
    ctx.fillStyle = '#8A5A3C';
    ctx.fillRect(300, sy, 190, 14);
    ctx.fillStyle = '#A9744C';
    ctx.fillRect(300, sy, 190, 3);
    ctx.fillStyle = 'rgba(18,10,6,0.35)';
    ctx.fillRect(300, sy + 14, 190, 5);

    if (sIdx === 0) {
      // Three lure jars + tin box
      for (let j = 0; j < 3; j++) {
        const jx = 314 + j * 44;
        ctx.fillStyle = 'rgba(220,240,248,0.28)';
        ctx.strokeStyle = 'rgba(245,238,220,0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(jx, sy - 34, 28, 34, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#C9A04A';
        ctx.fillRect(jx + 3, sy - 38, 22, 5);
        ctx.fillStyle = jarColors[j];
        ctx.beginPath(); ctx.ellipse(jx + 14, sy - 16, 7, 10, 0.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#5E8C61';
      ctx.fillRect(444, sy - 24, 38, 24);
      ctx.strokeStyle = '#3A5A3C';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(444, sy - 24, 38, 24);
    } else if (sIdx === 1) {
      // Two reels + 3 more lure jars
      for (let r = 0; r < 2; r++) {
        const rx = 326 + r * 42;
        ctx.fillStyle = r === 0 ? '#C9A04A' : '#D8DEE8';
        ctx.beginPath(); ctx.arc(rx, sy - 16, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2B2118';
        ctx.beginPath(); ctx.arc(rx, sy - 16, 6, 0, Math.PI * 2); ctx.fill();
      }
      for (let j = 0; j < 2; j++) {
        const jx = 404 + j * 40;
        ctx.fillStyle = 'rgba(220,240,248,0.28)';
        ctx.strokeStyle = 'rgba(245,238,220,0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(jx, sy - 32, 26, 32, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8A5A3C';
        ctx.fillRect(jx + 3, sy - 36, 20, 5);
        ctx.fillStyle = jarColors[3 + j];
        ctx.beginPath(); ctx.arc(jx + 13, sy - 14, 7, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Potted fern + jar + hanging price tags
      ctx.fillStyle = '#A05E3E';
      ctx.beginPath(); ctx.moveTo(324, sy); ctx.lineTo(318, sy - 24); ctx.lineTo(350, sy - 24); ctx.lineTo(344, sy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5E8C61';
      ctx.lineWidth = 2.5;
      for (let f = -2; f <= 2; f++) {
        ctx.beginPath(); ctx.moveTo(334, sy - 24); ctx.quadraticCurveTo(334 + f * 9, sy - 44, 334 + f * 15, sy - 38 - (2 - Math.abs(f)) * 5); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(220,240,248,0.28)';
      ctx.strokeStyle = 'rgba(245,238,220,0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(386, sy - 34, 28, 34, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = jarColors[5];
      ctx.beginPath(); ctx.ellipse(400, sy - 16, 7, 10, -0.2, 0, Math.PI * 2); ctx.fill();
      // Hanging price tags
      for (const tx of [366, 444]) {
        ctx.strokeStyle = '#D8C49C';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, sy + 14); ctx.lineTo(tx, sy + 24); ctx.stroke();
        ctx.fillStyle = '#F4E9D2';
        ctx.fillRect(tx - 8, sy + 24, 16, 11);
      }
    }
  });

  // 5. Rod rack leaning against left wall (x 10..80).
  const rodCols = ['#B98B5A', '#C9B26B', '#D8B07A', '#2E3440', '#3B3F7A'];
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = rodCols[i];
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14 + i * 14, 560);
    ctx.quadraticCurveTo(28 + i * 13, 380, 52 + i * 10, 210 + i * 8);
    ctx.stroke();
  }

  // 6. Ottilie behind the counter at (250, 560) (§3.17).
  drawOttilie(ctx, 250, 560, { animTime, scale: 1, light: 0.98, nodProgress, rim: '#FFC46B' });

  // 7. Counter (x 0..520, y 560..800).
  ctx.fillStyle = '#7B4F33';
  ctx.fillRect(0, 576, 520, 224);
  // Three recessed dark wood panels (#6E4630 with 1 px lighter edge) framing notices cleanly
  for (const px of [14, 254]) {
    ctx.fillStyle = '#6E4630';
    ctx.fillRect(px, 590, 232, 160);
    ctx.strokeStyle = 'rgba(201,154,106,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, 590, 232, 160);
  }
  // Top counter board #A9744C (16 px) + highlight #C99A6A
  ctx.fillStyle = '#A9744C';
  ctx.fillRect(0, 560, 520, 16);
  ctx.fillStyle = '#C99A6A';
  ctx.fillRect(0, 560, 520, 3);

  // Brass bell & green cash tin on counter top at x 410..480.
  ctx.fillStyle = '#C9A04A';
  ctx.beginPath(); ctx.arc(412, 560, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#FFE7A3';
  ctx.beginPath(); ctx.arc(412, 549, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3E6B4C';
  ctx.fillRect(436, 536, 46, 24);
  ctx.strokeStyle = '#2B4A34';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(436, 536, 46, 24);
  ctx.fillStyle = '#C9A04A';
  ctx.fillRect(454, 544, 10, 5);

  // 8. Hanging lantern at (250, 70) + warm 380 px radial glow + 20 drifting dust motes.
  const lx = 250 + Math.sin(animTime * 0.9) * 2.5;
  const ly = 70;
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(250, 0); ctx.lineTo(lx, ly - 16); ctx.stroke();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 380);
  glow.addColorStop(0, 'rgba(255,196,107,0.30)');
  glow.addColorStop(1, 'rgba(255,196,107,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 380, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#FFC46B';
  ctx.strokeStyle = '#C9A04A';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(lx - 13, ly - 17, 26, 34, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,244,210,0.75)';
  ctx.beginPath(); ctx.ellipse(lx, ly + 2, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6B4A35';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(lx, ly - 17); ctx.lineTo(lx, ly + 17); ctx.stroke();
  ctx.fillStyle = '#4A3226';
  ctx.beginPath(); ctx.moveTo(lx - 16, ly - 17); ctx.lineTo(lx, ly - 28); ctx.lineTo(lx + 16, ly - 17); ctx.closePath(); ctx.fill();

  for (const m of DUST_MOTES) {
    const mx = m.x + Math.sin(animTime * m.speed + m.phase) * 14;
    const my = m.y + Math.cos(animTime * m.speed * 0.8 + m.phase) * 10;
    ctx.fillStyle = 'rgba(255,232,186,0.35)';
    ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
  }

  // 9. Warm dark corner vignette (#1A0F08 at 50%).
  const vig = ctx.createRadialGradient(260, 400, 200, 260, 400, 720);
  vig.addColorStop(0, 'rgba(26,15,8,0)');
  vig.addColorStop(1, 'rgba(26,15,8,0.50)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 800);
}
