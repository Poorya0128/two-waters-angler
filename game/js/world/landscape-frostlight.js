// Frostlight Shelf landscape: peaks, snowy pines, snowbanks, ice slab, 3 holes & ice hut (§3.9).
import { WY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { layerColor } from './landscape-willow.js';
import { auroraStrengthAt } from './sky-painter.js';

function frostMountainY(x) {
  return 184 - 46 * Math.abs(Math.sin(0.0085 * x + 0.6))
    - 22 * Math.sin(0.021 * x + 1.4)
    - 12 * Math.cos(0.043 * x);
}

export function paintPine(ctx, x, baseY, h, color, pal, snowLight) {
  ctx.fillStyle = mixHex(color, '#2E1E16', 0.45);
  ctx.fillRect(x - 2, baseY - h * 0.14, 4, h * 0.14);
  for (let tier = 0; tier < 4; tier++) {
    const w = h * (0.48 - tier * 0.08);
    const bot = baseY - h * (0.10 + tier * 0.21);
    const top = bot - h * 0.30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.52, bot + 2);
    ctx.quadraticCurveTo(x - w * 0.25, bot - h * 0.08, x - w * 0.30, bot - h * 0.12);
    ctx.quadraticCurveTo(x - w * 0.16, top + h * 0.08, x, top);
    ctx.quadraticCurveTo(x + w * 0.16, top + h * 0.08, x + w * 0.30, bot - h * 0.12);
    ctx.quadraticCurveTo(x + w * 0.25, bot - h * 0.08, x + w * 0.52, bot + 2);
    ctx.quadraticCurveTo(x, bot - h * 0.03, x - w * 0.52, bot + 2);
    ctx.closePath();
    ctx.fill();

    // Snow ridge on upper bough edge (#E6F0FA at 90%).
    ctx.fillStyle = rgba(snowLight, 0.90);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.30, top + h * 0.13);
    ctx.quadraticCurveTo(x - w * 0.14, top + h * 0.04, x, top);
    ctx.quadraticCurveTo(x + w * 0.14, top + h * 0.04, x + w * 0.30, top + h * 0.13);
    ctx.quadraticCurveTo(x, top + h * 0.18, x - w * 0.30, top + h * 0.13);
    ctx.fill();
  }
}

export function paintFrostFar(ctx, pal, view) {
  const isFog = view.weather === 'fog';
  const mtnCol = layerColor('#8FA5C8', pal, 0.35, isFog);
  const mtnShade = mixHex(mtnCol, '#142038', 0.25);
  const snowCol = layerColor('#E6F0FA', pal, 0.45, isFog);

  // Far mountain silhouette built from high-frequency sines.
  const g = ctx.createLinearGradient(0, 100, 0, WY);
  g.addColorStop(0, mtnCol);
  g.addColorStop(1, mtnShade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, WY + 2);
  for (let x = 0; x <= 960; x += 8) ctx.lineTo(x, frostMountainY(x));
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.fill();

  // Snow caps on upper 30% of peaks.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, WY + 2);
  for (let x = 0; x <= 960; x += 8) ctx.lineTo(x, frostMountainY(x));
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = snowCol;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(960, 0);
  for (let x = 960; x >= 0; x -= 8) {
    const py = frostMountainY(x);
    const capDepth = Math.max(0, (175 - py) * 0.55);
    ctx.lineTo(x, py + capDepth);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintFrostMid(ctx, pal, view) {
  const isFog = view.weather === 'fog';
  const pineCol = layerColor('#183049', pal, 0.60, isFog);
  const snowCol = layerColor('#E6F0FA', pal, 0.65, isFog);

  // Distant snowy shore ridge grounding the 24 pines.
  ctx.fillStyle = layerColor('#243E58', pal, 0.60, isFog);
  ctx.beginPath();
  ctx.moveTo(0, WY + 2);
  for (let x = 0; x <= 960; x += 16) {
    ctx.lineTo(x, 244 + Math.sin(x * 0.012) * 8);
  }
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.fill();

  // 24 snowy pines between y 200 and 250 on both sides (§3.9).
  const rng = createRandom(hashSeed('frostlight', 'pines-24'));
  for (let i = 0; i < 24; i++) {
    const x = i < 12 ? rng.range(16, 400) : rng.range(540, 945);
    const baseY = rng.range(238, 256);
    const h = rng.range(38, 66);
    paintPine(ctx, x, baseY, h, pineCol, pal, snowCol);
  }
}

export function paintFrostNear(ctx, pal, view) {
  const bankTop = layerColor('#E6EEF7', pal, 0.85);
  const bankShade = layerColor('#B5C8DE', pal, 0.85);

  // Soft snowbanks along the far shore (y 240..266).
  const g = ctx.createLinearGradient(0, 238, 0, 268);
  g.addColorStop(0, bankTop);
  g.addColorStop(1, bankShade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 268);
  for (let x = 0; x <= 960; x += 20) {
    const mound = 250 - Math.max(0, Math.sin(x * 0.011 + 0.5) * 10 + Math.cos(x * 0.029) * 4);
    ctx.lineTo(x, mound);
  }
  ctx.lineTo(960, 268);
  ctx.closePath();
  ctx.fill();

  // Faint green aurora glow on the snowbanks (§3.6).
  const a = auroraStrengthAt(view.minute, view.aurora);
  if (a > 0.02) {
    ctx.fillStyle = rgba('#5CFFB0', 0.06 * a);
    ctx.fillRect(0, 236, 960, 34);
  }
}

export function paintFrostIce(ctx, water, pal, view) {
  const night = pal.light < 0.55;
  const light = 0.45 + 0.55 * pal.light;

  // Soft 20 px light band under the slab bottom (§3.7).
  const underBand = ctx.createLinearGradient(0, 292, 0, 312);
  underBand.addColorStop(0, rgba('#8FC0E0', 0.28 * light));
  underBand.addColorStop(1, rgba('#8FC0E0', 0));
  ctx.fillStyle = underBand;
  ctx.fillRect(0, 292, 960, 20);

  // Ice slab across whole width from y 266 to 292 (§3.9).
  const topCol = night ? '#6F8FB8' : '#DCEEFA';
  const botCol = night ? '#3F5F88' : '#A9CDE6';
  const slabGrad = ctx.createLinearGradient(0, 266, 0, 292);
  slabGrad.addColorStop(0, topCol);
  slabGrad.addColorStop(1, botCol);
  ctx.fillStyle = slabGrad;
  ctx.fillRect(0, 266, 960, 26);

  // Translucent bottom edge & hanging icicles (4..12 px).
  ctx.fillStyle = rgba('#8FC0E0', 0.50);
  ctx.fillRect(0, 289, 960, 3);
  const icRng = createRandom(hashSeed('frostlight', 'icicles'));
  for (let i = 0; i < 42; i++) {
    const ix = icRng.range(180, 950);
    if (water.holes.some((h) => Math.abs(ix - h.x) < 24)) continue;
    const ih = icRng.range(4, 12);
    ctx.beginPath();
    ctx.moveTo(ix - 2.5, 292);
    ctx.lineTo(ix, 292 + ih);
    ctx.lineTo(ix + 2.5, 292);
    ctx.closePath();
    ctx.fill();
  }

  // Aurora green reflection tint on ice slab.
  const a = auroraStrengthAt(view.minute, view.aurora);
  if (a > 0.02) {
    ctx.fillStyle = rgba('#5CFFB0', 0.06 * a);
    ctx.fillRect(0, 266, 960, 26);
  }

  // 1 px white top highlight at 60%.
  ctx.fillStyle = 'rgba(255,255,255,0.60)';
  ctx.fillRect(0, 266, 960, 1);

  // Snow dusting patches on top.
  const srng = createRandom(hashSeed('frostlight', 'snow-dust'));
  ctx.fillStyle = rgba(layerColor('#E6EEF7', pal, 0.85), 0.78);
  for (let i = 0; i < 14; i++) {
    const sx = srng.range(170, 940);
    if (water.holes.some((h) => Math.abs(sx - h.x) < 32)) continue;
    const sw = srng.range(36, 96);
    ctx.beginPath();
    ctx.ellipse(sx, 268, sw * 0.5, srng.range(2.2, 4.2), 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // 10 thin branching cracks (#7FA6C8 at 60%).
  const crng = createRandom(hashSeed('frostlight', 'cracks'));
  ctx.strokeStyle = rgba('#7FA6C8', 0.60);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 10; i++) {
    let cx = crng.range(200, 930);
    let cy = crng.range(270, 286);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += crng.range(-24, 28);
      cy += crng.range(-4, 5);
      ctx.lineTo(cx, cy);
      if (s === 1) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + crng.range(-14, 14), cy + crng.range(-6, 6));
        ctx.moveTo(cx, cy);
      }
    }
    ctx.stroke();
  }

  // Three 36 px elliptical ice holes cut cleanly into the ice surface at x = 330, 560, 800 (§3.9).
  for (const hole of water.holes) {
    // Shaved ice mound beside left edge
    ctx.fillStyle = multiplyLight('#E6F0FA', Math.max(0.55, light));
    ctx.beginPath();
    ctx.ellipse(hole.x - 24, 267, 11, 4.5, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Outer frosted ice rim sitting flush on top surface
    ctx.fillStyle = multiplyLight('#CFE6F5', Math.max(0.55, light));
    ctx.beginPath();
    ctx.ellipse(hole.x, 274, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner vertical cut-ice wall (shows slab thickness inside the back edge)
    ctx.fillStyle = multiplyLight('#7CA6C8', Math.max(0.55, light));
    ctx.beginPath();
    ctx.ellipse(hole.x, 274, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark still water inside the hole
    ctx.fillStyle = '#0A1F3F';
    ctx.beginPath();
    ctx.ellipse(hole.x, 275.5, 17, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintFrostForeground(ctx, pal, view) {
  const light = 0.42 + 0.58 * pal.light;
  const night = pal.light < 0.60;
  const t = view.animTime;

  // Ice hut at x 20..110 on the ice (y 266) (§3.9).
  ctx.save();
  ctx.translate(20, 266);
  // Chimney + rising grey smoke puffs (20% alpha)
  ctx.fillStyle = multiplyLight('#5A4234', light);
  ctx.fillRect(66, -74, 10, 22);
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.16 + i * 0.25) % 1;
    ctx.fillStyle = `rgba(220,226,236,${(0.22 * (1 - ph)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(71 + ph * 22, -78 - ph * 34, 4 + ph * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wooden walls #6B4A35 with plank seams
  ctx.fillStyle = multiplyLight('#6B4A35', light);
  ctx.fillRect(4, -46, 82, 46);
  ctx.strokeStyle = rgba(multiplyLight('#4A3226', light), 0.7);
  ctx.lineWidth = 1.4;
  for (let wy = -36; wy < 0; wy += 10) {
    ctx.beginPath(); ctx.moveTo(4, wy); ctx.lineTo(86, wy); ctx.stroke();
  }
  // Roof #4A3226 with snow cap
  ctx.fillStyle = multiplyLight('#4A3226', light);
  ctx.beginPath();
  ctx.moveTo(-4, -44); ctx.lineTo(45, -72); ctx.lineTo(94, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = layerColor('#E6EEF7', pal, 0.85);
  ctx.beginPath();
  ctx.moveTo(-6, -45); ctx.lineTo(45, -75); ctx.lineTo(96, -45);
  ctx.lineTo(88, -42); ctx.lineTo(45, -67); ctx.lineTo(2, -42);
  ctx.closePath();
  ctx.fill();
  // Door
  ctx.fillStyle = multiplyLight('#4A3226', light);
  ctx.fillRect(54, -32, 18, 32);
  // Warm window #FFB75E (glow radius 60 at 50% at night)
  ctx.fillStyle = night ? '#FFB75E' : multiplyLight('#BFE0EE', light);
  ctx.fillRect(18, -32, 20, 18);
  ctx.strokeStyle = multiplyLight('#3E281E', light);
  ctx.lineWidth = 2;
  ctx.strokeRect(18, -32, 20, 18);
  ctx.beginPath();
  ctx.moveTo(28, -32); ctx.lineTo(28, -14);
  ctx.moveTo(18, -23); ctx.lineTo(38, -23);
  ctx.stroke();
  if (night) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(28, -23, 2, 28, -23, 60);
    glow.addColorStop(0, 'rgba(255,183,94,0.50)');
    glow.addColorStop(1, 'rgba(255,183,94,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(28, -23, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
