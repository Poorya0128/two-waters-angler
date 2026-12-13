// Frostlight Shelf landscape: peaks, pines, ice sheet, holes and snow.
import { WY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

export function paintFrostFar(ctx, pal, view) {
  const light = 0.5 + pal.light * 0.6;
  // Mountain ranges.
  const ranges = [
    { base: 268, peak: 128, color: mixHex('#5A6E96', pal.haze, 0.4), seed: 'frost-mtn-1' },
    { base: 276, peak: 176, color: mixHex('#3E5578', pal.haze, 0.15), seed: 'frost-mtn-2' },
  ];
  for (const range of ranges) {
    const rng = createRandom(hashSeed(range.seed));
    const pts = [];
    let x = -30;
    while (x < 990) {
      const px = x + rng.range(50, 110);
      pts.push([px, range.base - rng.range(range.peak * 0.55, range.peak)]);
      pts.push([px + rng.range(36, 80), range.base - rng.range(6, 30)]);
      x = px + rng.range(70, 130);
    }
    ctx.fillStyle = rgba(multiplyLight(range.color, light), 0.95);
    ctx.beginPath();
    ctx.moveTo(-30, WY + 2);
    for (const [px, py] of pts) ctx.lineTo(px, py);
    ctx.lineTo(990, WY + 2);
    ctx.closePath();
    ctx.fill();
    // Snow caps.
    ctx.fillStyle = rgba(multiplyLight('#EDF4FA', light), 0.95);
    for (let i = 0; i < pts.length; i += 2) {
      const [px, py] = pts[i];
      if (range.base - py < range.peak * 0.7) continue;
      ctx.beginPath();
      ctx.moveTo(px - 17, py + 24);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 17, py + 24);
      ctx.lineTo(px + 7, py + 17);
      ctx.lineTo(px, py + 23);
      ctx.lineTo(px - 8, py + 16);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Pine forest band.
  const rng = createRandom(hashSeed('frost-pines-far'));
  for (let i = 0; i < 64; i++) {
    const x = rng.range(120, 965);
    const h = rng.range(26, 58);
    paintPine(ctx, x, 282, h, multiplyLight('#1E4038', light), pal);
  }
  const mist = ctx.createLinearGradient(0, 240, 0, WY + 4);
  mist.addColorStop(0, rgba(pal.haze, 0));
  mist.addColorStop(1, rgba(pal.haze, view.weather === 'fog' ? 0.5 : 0.22));
  ctx.fillStyle = mist;
  ctx.fillRect(0, 240, 960, WY - 236);
}

export function paintPine(ctx, x, baseY, h, color, pal) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, baseY - h * 0.16, 4, h * 0.16);
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.42 - tier * 0.1);
    const y = baseY - h * (0.14 + tier * 0.27);
    const top = y - h * 0.34;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w * 0.18, y - h * 0.1, x, top);
    ctx.quadraticCurveTo(x + w * 0.18, y - h * 0.1, x + w / 2, y);
    ctx.quadraticCurveTo(x, y + h * 0.05, x - w / 2, y);
    ctx.fill();
    // Snow on the tier.
    ctx.fillStyle = rgba(multiplyLight('#EAF2F8', 0.55 + pal.light * 0.55), 0.85);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, y - h * 0.16);
    ctx.quadraticCurveTo(x, y - h * 0.24, x + w * 0.3, y - h * 0.16);
    ctx.quadraticCurveTo(x, y - h * 0.1, x - w * 0.3, y - h * 0.16);
    ctx.fill();
    ctx.fillStyle = color;
  }
}

export function paintFrostBank(ctx, pal, view) {
  const light = 0.5 + pal.light * 0.6;
  // Snow bank left.
  const bank = ctx.createLinearGradient(0, 150, 0, 330);
  bank.addColorStop(0, multiplyLight('#F2F7FC', light));
  bank.addColorStop(1, multiplyLight('#B9CFE6', light));
  ctx.fillStyle = bank;
  ctx.beginPath();
  ctx.moveTo(0, 664);
  ctx.lineTo(0, 186);
  ctx.quadraticCurveTo(80, 164, 156, 204);
  ctx.quadraticCurveTo(216, 234, 238, 272);
  ctx.quadraticCurveTo(246, 306, 230, 348);
  ctx.quadraticCurveTo(198, 440, 178, 664);
  ctx.closePath();
  ctx.fill();
  // Sparkle on snow.
  const rng = createRandom(hashSeed('frost-sparkle', Math.floor(view.animTime * 2)));
  for (let i = 0; i < 40; i++) {
    const x = rng.range(2, 230);
    const y = 200 + (x / 230) * 74 + rng.range(-8, 30);
    ctx.fillStyle = `rgba(255,255,255,${rng.range(0.3, 0.9).toFixed(2)})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Near pines.
  paintPine(ctx, 44, 252, 128, multiplyLight('#17403A', light), pal);
  paintPine(ctx, 104, 240, 96, multiplyLight('#1E4A42', light), pal);
  paintPine(ctx, 922, 286, 84, multiplyLight('#17403A', light), pal);
  // Sled hut.
  const night = pal.light < 0.6;
  ctx.save();
  ctx.translate(120, 196);
  ctx.fillStyle = multiplyLight('#7A5A42', light);
  ctx.fillRect(0, 24, 66, 46);
  ctx.fillStyle = multiplyLight('#EDF4FA', light);
  ctx.beginPath();
  ctx.moveTo(-8, 28); ctx.lineTo(33, -2); ctx.lineTo(74, 28); ctx.lineTo(66, 32);
  ctx.lineTo(33, 8); ctx.lineTo(0, 32);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = night ? '#FFC46B' : multiplyLight('#BFE0EE', light);
  ctx.fillRect(10, 40, 17, 17);
  ctx.strokeStyle = multiplyLight('#5A4230', light);
  ctx.lineWidth = 2.2;
  ctx.strokeRect(10, 40, 17, 17);
  if (night) {
    const glow = ctx.createRadialGradient(18, 48, 2, 18, 48, 40);
    glow.addColorStop(0, 'rgba(255,196,107,0.42)');
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-26, 4, 92, 92);
  }
  ctx.fillStyle = multiplyLight('#8A3E34', light);
  ctx.fillRect(42, 42, 16, 28);
  ctx.restore();
  // Signpost.
  ctx.fillStyle = multiplyLight('#5A4230', light);
  ctx.fillRect(214, 222, 5, 52);
  ctx.save();
  ctx.translate(216, 228);
  ctx.rotate(-0.05);
  ctx.fillStyle = multiplyLight('#9A7350', light);
  ctx.beginPath(); ctx.roundRect(-4, -8, 58, 16, 3); ctx.fill();
  ctx.fillStyle = multiplyLight('#EDF4FA', light);
  ctx.beginPath(); ctx.roundRect(-4, -11, 58, 6, 3); ctx.fill();
  ctx.restore();
}

export function paintIceSheet(ctx, water, pal, view) {
  const light = 0.5 + pal.light * 0.6;
  // Ice slab from y 262 to 306 with a bright top and blue underside.
  const g = ctx.createLinearGradient(0, 262, 0, 306);
  g.addColorStop(0, multiplyLight('#E8F2FA', light));
  g.addColorStop(0.35, multiplyLight('#BCD9EE', light));
  g.addColorStop(1, multiplyLight('#6FA3C8', light));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(180, 270);
  ctx.quadraticCurveTo(480, 262, 960, 268);
  ctx.lineTo(960, 306);
  ctx.quadraticCurveTo(560, 300, 210, 308);
  ctx.quadraticCurveTo(182, 292, 180, 270);
  ctx.closePath();
  ctx.fill();
  // Cracks.
  const rng = createRandom(hashSeed('ice-cracks'));
  ctx.strokeStyle = rgba(multiplyLight('#FFFFFF', light), 0.65);
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    let x = rng.range(230, 940);
    let y = rng.range(272, 296);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += rng.range(-34, 40);
      y += rng.range(-5, 7);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Snow drifts on the ice.
  for (let i = 0; i < 16; i++) {
    const x = rng.range(230, 940);
    const w = rng.range(40, 130);
    ctx.fillStyle = rgba(multiplyLight('#F6FAFE', light), 0.9);
    ctx.beginPath();
    ctx.ellipse(x, 270, w / 2, rng.range(4, 8), 0, Math.PI, 0);
    ctx.fill();
  }
  // Holes: dark water ellipses with a pale rim and a light cone below.
  for (const hole of water.holes) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const cone = ctx.createLinearGradient(0, 290, 0, 470);
    cone.addColorStop(0, `rgba(190,230,255,${0.22 * light})`);
    cone.addColorStop(1, 'rgba(190,230,255,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(hole.x - 26, 292);
    ctx.lineTo(hole.x + 26, 292);
    ctx.lineTo(hole.x + 74, 470);
    ctx.lineTo(hole.x - 74, 470);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = multiplyLight('#DFF0FC', light);
    ctx.beginPath();
    ctx.ellipse(hole.x, 280, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    const waterGrad = ctx.createRadialGradient(hole.x, 278, 3, hole.x, 280, 30);
    waterGrad.addColorStop(0, multiplyLight('#1D4A7A', light + 0.25));
    waterGrad.addColorStop(1, multiplyLight('#0A1F3F', light + 0.2));
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.ellipse(hole.x, 280, 29, 8.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(hole.x, 280, 29, 8.6, 0, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
  }
}
