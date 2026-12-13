// Willow Dock landscape: far shore, willow, bank, dock, hut, reeds and pads.
import { WY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { clamp } from '../core/math-kit.js';

function ridge(ctx, baseY, amp, seed, color, alpha) {
  const rng = createRandom(hashSeed(seed));
  const pts = [];
  for (let x = -20; x <= 980; x += 46) {
    pts.push([x, baseY - rng.range(0, amp) - Math.sin(x * 0.006 + rng.range(0, 3)) * amp * 0.4]);
  }
  ctx.fillStyle = rgba(color, alpha);
  ctx.beginPath();
  ctx.moveTo(-20, WY + 2);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(980, WY + 2);
  ctx.closePath();
  ctx.fill();
  return pts;
}

export function paintWillowFar(ctx, pal, view) {
  const far = mixHex(pal.horizon, '#4A6A72', 0.55);
  ridge(ctx, 252, 46, 'willow-ridge-1', mixHex(far, pal.haze, 0.45), 0.75);
  ridge(ctx, 268, 30, 'willow-ridge-2', mixHex(far, pal.haze, 0.18), 0.9);
  // Far tree bumps.
  const rng = createRandom(hashSeed('willow-far-trees'));
  const treeColor = multiplyLight(mixHex('#3E6A52', pal.haze, 0.3), 0.5 + pal.light * 0.6);
  for (let i = 0; i < 42; i++) {
    const x = rng.range(150, 960);
    const r = rng.range(9, 24);
    const y = 268 - rng.range(0, 16);
    ctx.fillStyle = rgba(treeColor, 0.9);
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.5, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Mist band at the far shore.
  const mist = ctx.createLinearGradient(0, 238, 0, WY + 6);
  mist.addColorStop(0, rgba(pal.haze, 0));
  mist.addColorStop(0.75, rgba(pal.haze, view.weather === 'fog' ? 0.55 : 0.3));
  mist.addColorStop(1, rgba(pal.haze, 0.05));
  ctx.fillStyle = mist;
  ctx.fillRect(0, 238, 960, WY - 232);
}

export function paintWillowBank(ctx, pal, view) {
  const light = 0.45 + pal.light * 0.65;
  // Grassy bank left.
  const bank = ctx.createLinearGradient(0, 150, 0, 330);
  bank.addColorStop(0, multiplyLight('#6A9A52', light));
  bank.addColorStop(1, multiplyLight('#3E6338', light));
  ctx.fillStyle = bank;
  ctx.beginPath();
  ctx.moveTo(0, 664);
  ctx.lineTo(0, 176);
  ctx.quadraticCurveTo(70, 158, 150, 196);
  ctx.quadraticCurveTo(210, 226, 232, 268);
  ctx.quadraticCurveTo(240, 300, 226, 340);
  ctx.quadraticCurveTo(196, 430, 176, 664);
  ctx.closePath();
  ctx.fill();
  // Path to the dock.
  ctx.strokeStyle = rgba(multiplyLight('#C9B083', light), 0.75);
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 300);
  ctx.quadraticCurveTo(80, 272, 138, 268);
  ctx.stroke();
  // Grass tufts and flowers.
  const rng = createRandom(hashSeed('willow-bank'));
  for (let i = 0; i < 130; i++) {
    const x = rng.range(2, 225);
    const y = 190 + (x / 225) * 80 + rng.range(-16, 46);
    if (y > 322) continue;
    ctx.strokeStyle = rgba(multiplyLight(rng.next() > 0.5 ? '#7FB45E' : '#4E7A42', light), 0.85);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rng.range(-3, 3), y - rng.range(5, 11), x + rng.range(-5, 5), y - rng.range(8, 15));
    ctx.stroke();
    if (rng.next() > 0.9) {
      ctx.fillStyle = rng.next() > 0.5 ? '#F5C542' : '#F4A3B5';
      ctx.beginPath();
      ctx.arc(x, y - 10, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Earth under the waterline.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, WY, 250, 664 - WY);
  ctx.clip();
  const earth = ctx.createLinearGradient(0, WY, 0, 664);
  earth.addColorStop(0, multiplyLight('#6A5A40', light));
  earth.addColorStop(1, multiplyLight('#3A3226', light));
  ctx.fillStyle = earth;
  ctx.beginPath();
  ctx.moveTo(0, 664); ctx.lineTo(0, 268);
  ctx.quadraticCurveTo(210, 226, 232, 268);
  ctx.quadraticCurveTo(240, 300, 226, 340);
  ctx.quadraticCurveTo(196, 430, 176, 664);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  paintWillowTree(ctx, pal, view);
  paintHut(ctx, pal, view);
}

function paintWillowTree(ctx, pal, view) {
  const light = 0.45 + pal.light * 0.65;
  const sway = Math.sin(view.animTime * 0.7) * (view.weather === 'storm' ? 7 : view.weather === 'breezy' ? 4 : 1.6);
  // Trunk and limbs.
  ctx.strokeStyle = multiplyLight('#5A4230', light);
  ctx.lineCap = 'round';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(66, 252);
  ctx.quadraticCurveTo(58, 196, 84, 148);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(80, 160);
  ctx.quadraticCurveTo(130, 128, 186, 138);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(72, 176);
  ctx.quadraticCurveTo(24, 146, -6, 158);
  ctx.stroke();
  // Hanging strands.
  const rng = createRandom(hashSeed('willow-strands'));
  for (let i = 0; i < 190; i++) {
    const t = rng.next();
    const x = -8 + t * 228;
    const topY = 128 + Math.sin(t * Math.PI) * -22 + rng.range(-8, 14);
    const len = rng.range(64, 148) * (0.75 + Math.sin(t * Math.PI) * 0.35);
    const tone = rng.next();
    const color = tone > 0.66 ? '#8FBC62' : tone > 0.33 ? '#5E9648' : '#3E7038';
    ctx.strokeStyle = rgba(multiplyLight(color, light), rng.range(0.5, 0.95));
    ctx.lineWidth = rng.range(1.6, 3.2);
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.quadraticCurveTo(
      x + sway * 0.4 + rng.range(-4, 4), topY + len * 0.55,
      x + sway + rng.range(-7, 7), topY + len,
    );
    ctx.stroke();
    if (rng.next() > 0.82) {
      ctx.fillStyle = rgba(multiplyLight('#A8D47E', light), 0.9);
      ctx.beginPath();
      ctx.ellipse(x + sway, topY + len, 3.4, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintHut(ctx, pal, view) {
  const light = 0.45 + pal.light * 0.65;
  const night = pal.light < 0.6;
  ctx.save();
  ctx.translate(8, 176);
  // Walls.
  ctx.fillStyle = multiplyLight('#8A6A4C', light);
  ctx.fillRect(0, 26, 74, 52);
  ctx.strokeStyle = rgba(multiplyLight('#6B4E34', light), 0.8);
  ctx.lineWidth = 2;
  for (let y = 36; y < 78; y += 10) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(74, y); ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = multiplyLight('#7A3E34', light);
  ctx.beginPath();
  ctx.moveTo(-8, 30);
  ctx.lineTo(37, -4);
  ctx.lineTo(82, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = multiplyLight('#8F4A3C', light);
  ctx.beginPath();
  ctx.moveTo(-8, 30); ctx.lineTo(37, -4); ctx.lineTo(44, 2); ctx.lineTo(2, 30);
  ctx.closePath();
  ctx.fill();
  // Chimney and smoke.
  ctx.fillStyle = multiplyLight('#9A8A7A', light);
  ctx.fillRect(56, -2, 11, 22);
  for (let i = 0; i < 4; i++) {
    const ph = (view.animTime * 0.16 + i * 0.25) % 1;
    ctx.fillStyle = `rgba(240,238,232,${(0.4 * (1 - ph)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(61 + ph * 26, -8 - ph * 34, 4 + ph * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window.
  ctx.fillStyle = night ? '#FFC46B' : multiplyLight('#BFE0EE', light);
  ctx.fillRect(14, 42, 20, 20);
  ctx.strokeStyle = multiplyLight('#5A4230', light);
  ctx.lineWidth = 2.4;
  ctx.strokeRect(14, 42, 20, 20);
  ctx.beginPath();
  ctx.moveTo(24, 42); ctx.lineTo(24, 62);
  ctx.moveTo(14, 52); ctx.lineTo(34, 52);
  ctx.stroke();
  if (night) {
    const glow = ctx.createRadialGradient(24, 52, 2, 24, 52, 44);
    glow.addColorStop(0, 'rgba(255,196,107,0.4)');
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-24, 4, 96, 96);
  }
  // Door.
  ctx.fillStyle = multiplyLight('#4E6A52', light);
  ctx.fillRect(48, 44, 18, 34);
  ctx.fillStyle = '#F5C542';
  ctx.beginPath(); ctx.arc(62, 62, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintDock(ctx, pal, view) {
  const light = 0.45 + pal.light * 0.65;
  const night = pal.light < 0.6;
  // Posts into the water.
  ctx.fillStyle = multiplyLight('#5A4230', light);
  for (const x of [96, 150, 204, 244]) {
    ctx.fillRect(x, 268, 9, 66);
    ctx.fillStyle = rgba(multiplyLight('#5A4230', light), 0.35);
    ctx.fillRect(x, 334, 9, 40);
    ctx.fillStyle = multiplyLight('#5A4230', light);
  }
  // Planks.
  for (let i = 0; i < 9; i++) {
    const x = 62 + i * 22;
    ctx.fillStyle = multiplyLight(i % 2 ? '#9A7350' : '#A87E58', light);
    ctx.beginPath();
    ctx.roundRect(x, 262, 20, 10, 2);
    ctx.fill();
    ctx.strokeStyle = rgba(multiplyLight('#6B4E34', light), 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = multiplyLight('#7A5A3E', light);
  ctx.fillRect(60, 272, 198, 5);
  // Rope coil and bucket.
  ctx.strokeStyle = multiplyLight('#C9B083', light);
  ctx.lineWidth = 3;
  for (const r of [10, 7, 4]) {
    ctx.beginPath();
    ctx.ellipse(228, 260, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = multiplyLight('#2FB5A8', light);
  ctx.beginPath();
  ctx.moveTo(72, 244); ctx.lineTo(90, 244); ctx.lineTo(87, 262); ctx.lineTo(75, 262);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = multiplyLight('#17837A', light);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(81, 244, 9, Math.PI, 0); ctx.stroke();
  // Lantern post at the dock end.
  ctx.fillStyle = multiplyLight('#4A3626', light);
  ctx.fillRect(250, 196, 6, 68);
  ctx.fillRect(238, 196, 26, 5);
  const sway = Math.sin(view.animTime * 1.4) * (view.weather === 'storm' ? 0.16 : 0.05);
  ctx.save();
  ctx.translate(244, 201);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 7); ctx.stroke();
  ctx.fillStyle = night ? '#FFC46B' : '#E8D9B8';
  ctx.beginPath(); ctx.roundRect(-7, 7, 14, 18, 3); ctx.fill();
  ctx.strokeStyle = '#3A2C1E';
  ctx.stroke();
  ctx.fillStyle = '#3A2C1E';
  ctx.beginPath(); ctx.moveTo(-9, 7); ctx.lineTo(0, 0); ctx.lineTo(9, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (night) {
    const glow = ctx.createRadialGradient(244, 214, 3, 244, 214, 86);
    glow.addColorStop(0, 'rgba(255,196,107,0.42)');
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(150, 120, 190, 190);
    ctx.fillStyle = 'rgba(255,196,107,0.14)';
    ctx.beginPath();
    ctx.ellipse(244, 292, 44, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintReedsAndPads(ctx, pal, view) {
  const light = 0.45 + pal.light * 0.65;
  const sway = Math.sin(view.animTime * 1.1) * (view.weather === 'storm' ? 8 : view.weather === 'breezy' ? 4.5 : 1.8);
  const rng = createRandom(hashSeed('willow-reeds'));
  // Lily pads in the shallows.
  for (let i = 0; i < 22; i++) {
    const x = rng.range(268, 452);
    const y = WY + rng.range(-3, 9);
    const r = rng.range(7, 13);
    const bob = Math.sin(view.animTime * 1.6 + i * 1.7) * 1.4;
    ctx.fillStyle = rgba(multiplyLight(rng.next() > 0.5 ? '#4E8A4A' : '#5E9A52', light), 0.95);
    ctx.beginPath();
    ctx.moveTo(x, y + bob);
    ctx.arc(x, y + bob, r, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(multiplyLight('#2E5A34', light), 0.6);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (rng.next() > 0.78) {
      ctx.fillStyle = '#F7B8C8';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 4, y + bob - 3 + Math.sin(a) * 2, 4.4, 2.6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F5C542';
      ctx.beginPath(); ctx.arc(x, y + bob - 3, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Reed beds at the drop-off and far right.
  for (const [cx, count, spread] of [[470, 46, 66], [612, 34, 44], [930, 26, 34]]) {
    for (let i = 0; i < count; i++) {
      const x = cx + rng.range(-spread, spread);
      const h = rng.range(30, 62);
      const lean = sway + rng.range(-6, 6);
      const tone = rng.next();
      ctx.strokeStyle = rgba(multiplyLight(tone > 0.5 ? '#5E8A44' : '#47703A', light), 0.92);
      ctx.lineWidth = rng.range(2, 3.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, WY + 8);
      ctx.quadraticCurveTo(x + lean * 0.4, WY - h * 0.55, x + lean, WY - h);
      ctx.stroke();
      if (rng.next() > 0.72) {
        ctx.fillStyle = multiplyLight('#6B4A2E', light);
        ctx.beginPath();
        ctx.ellipse(x + lean, WY - h - 6, 3.4, 10, lean * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
