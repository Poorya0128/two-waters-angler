// Willow Dock landscape: far hills, mid hills, 3 weeping willows, reeds, lily pads, dock, lantern & creel (§3.9).
import { WY, floorDepthAt, depthToY } from '../data/waters.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { surfaceOffsetAt } from './water-surface.js';
import { sunMoonAt } from './palette-clock.js';

export function layerColor(baseHex, pal, k, isFog = false, extraFog = 0.30) {
  const lit = multiplyLight(baseHex, pal.light);
  let col = mixHex(pal.haze, lit, k);
  if (isFog) col = mixHex(col, pal.haze, extraFog);
  return col;
}

function willowFarY(x) {
  return 204 + 18 * Math.sin(0.006 * x + 1.2) + 9 * Math.sin(0.017 * x)
    + (x > 640 && x < 920 ? 22 * Math.sin(((x - 640) / 280) * Math.PI) : 0);
}

function willowMidY(x) {
  return 232 + 13 * Math.sin(0.009 * x + 0.4) + 6 * Math.sin(0.023 * x + 2.0)
    + (x > 650 && x < 930 ? 16 * Math.sin(((x - 650) / 280) * Math.PI) : 0);
}

function drawContourRim(ctx, yFn, pal, lightX) {
  ctx.save();
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 960; x += 24) {
    const dist = Math.abs(x + 12 - lightX);
    const fade = Math.max(0, 1 - dist / 520);
    if (fade <= 0.04) continue;
    ctx.strokeStyle = rgba(pal.rim, 0.35 * fade);
    ctx.beginPath();
    ctx.moveTo(x, yFn(x) - 1);
    ctx.lineTo(x + 24, yFn(x + 24) - 1);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintWillowFar(ctx, pal, view) {
  const isFog = view.weather === 'fog';
  const body = sunMoonAt(view.minute);
  const lightX = body.body === 'none' ? 480 : body.x;

  // Far hills (#6F8F6A, k = 0.35).
  const farCol = layerColor('#6F8F6A', pal, 0.35, isFog);
  const farGrad = ctx.createLinearGradient(0, 170, 0, WY + 2);
  farGrad.addColorStop(0, farCol);
  farGrad.addColorStop(1, mixHex(farCol, pal.haze, 0.25));
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(0, WY + 2);
  for (let x = 0; x <= 960; x += 12) ctx.lineTo(x, willowFarY(x));
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.fill();

  drawContourRim(ctx, willowFarY, pal, lightX);
}

export function paintWillowMid(ctx, pal, view) {
  const isFog = view.weather === 'fog';
  const body = sunMoonAt(view.minute);
  const lightX = body.body === 'none' ? 480 : body.x;

  // Mid hills (#4E7350, k = 0.60).
  const midCol = layerColor('#4E7350', pal, 0.60, isFog);
  const midShade = mixHex(midCol, '#142018', 0.22);
  const midGrad = ctx.createLinearGradient(0, 200, 0, WY + 2);
  midGrad.addColorStop(0, midCol);
  midGrad.addColorStop(1, midShade);
  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.moveTo(0, WY + 2);
  for (let x = 0; x <= 960; x += 12) ctx.lineTo(x, willowMidY(x));
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.fill();

  // 14 varied soft multi-lobed tree crowns along x 0..420.
  const rng = createRandom(hashSeed('willow', 'mid-crowns'));
  for (let i = 0; i < 14; i++) {
    const cx = 14 + (i / 13) * 400 + rng.range(-10, 10);
    const cy = willowMidY(cx) + 2;
    const r = rng.range(11, 18);
    const col = mixHex(midCol, '#2E4C32', rng.range(0, 0.28));
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.45, r * 1.05, r * 0.85, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - r * 0.55, cy - r * 0.2, r * 0.68, r * 0.6, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.55, cy - r * 0.25, r * 0.7, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    const fade = Math.max(0, 1 - Math.abs(cx - lightX) / 520);
    if (fade > 0.08) {
      ctx.strokeStyle = rgba(pal.rim, 0.30 * fade);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.45, r * 0.95, Math.PI * 1.1, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  drawContourRim(ctx, willowMidY, pal, lightX);

  // Subtle far-shore mist where hills meet water.
  const mist = ctx.createLinearGradient(0, 248, 0, WY + 2);
  mist.addColorStop(0, rgba(pal.haze, 0));
  mist.addColorStop(1, rgba(pal.haze, isFog ? 0.42 : 0.22));
  ctx.fillStyle = mist;
  ctx.fillRect(0, 248, 960, WY - 246);
}

export function paintWillowNearTrees(ctx, pal, view) {
  const t = view.animTime;
  const sway = view.weather === 'storm' ? 3 : view.weather === 'breezy' ? 2 : 1;
  const body = sunMoonAt(view.minute);
  const lightX = body.body === 'none' ? 480 : body.x;

  // Far-right bank grounding the three weeping willows.
  const bankCol = layerColor('#3E6238', pal, 0.85);
  ctx.fillStyle = bankCol;
  ctx.beginPath();
  ctx.moveTo(680, WY + 2);
  ctx.quadraticCurveTo(780, 266, 960, 262);
  ctx.lineTo(960, WY + 2);
  ctx.closePath();
  ctx.fill();

  const strandCols = ['#4E7A3A', '#6A9A48', '#3C5F2E'].map((c) => layerColor(c, pal, 0.85));
  const hiCol = layerColor('#A8D070', pal, 0.85);
  const trunkCol = multiplyLight('#3B2A20', Math.max(0.28, pal.light));
  const specs = [
    { x: 745, h: 102, rx: 56, ry: 34, seed: 'w-tree-1' },
    { x: 838, h: 116, rx: 64, ry: 38, seed: 'w-tree-2' },
    { x: 932, h: 98, rx: 52, ry: 33, seed: 'w-tree-3' },
  ];

  for (const tr of specs) {
    const rng = createRandom(hashSeed(tr.seed));
    const topY = 276 - tr.h;
    // Curved tapering trunk with subtle root flare + two main scaffold limbs.
    ctx.fillStyle = trunkCol;
    ctx.beginPath();
    ctx.moveTo(tr.x - 8, 279);
    ctx.quadraticCurveTo(tr.x - 4.5, 276 - tr.h * 0.25, tr.x - 4, 276 - tr.h * 0.55);
    ctx.lineTo(tr.x - 2, topY + 16);
    ctx.lineTo(tr.x + 2.5, topY + 16);
    ctx.lineTo(tr.x + 3.8, 276 - tr.h * 0.55);
    ctx.quadraticCurveTo(tr.x + 4.5, 276 - tr.h * 0.25, tr.x + 8, 279);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = trunkCol;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(tr.x, topY + 38);
    ctx.quadraticCurveTo(tr.x - 18, topY + 18, tr.x - 32, topY + 22);
    ctx.moveTo(tr.x, topY + 32);
    ctx.quadraticCurveTo(tr.x + 18, topY + 16, tr.x + 30, topY + 20);
    ctx.stroke();

    // Soft multi-lobe leafy canopy tufts along the crown arch.
    for (let c = 0; c < 7; c++) {
      const cx = tr.x - tr.rx * 0.65 + (c / 6) * tr.rx * 1.3;
      const cy = topY + 6 + Math.abs(c - 3) * 3 + rng.range(-2, 2);
      const cr = rng.range(18, 27);
      ctx.fillStyle = rgba(strandCols[c % 3], 0.72);
      ctx.beginPath();
      ctx.ellipse(cx, cy, cr * 1.15, cr * 0.76, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 36 organic drooping willow strands emerging cleanly from the crown.
    for (let i = 0; i < 36; i++) {
      const frac = i / 35;
      const sx = tr.x - tr.rx * 0.90 + frac * tr.rx * 1.80 + rng.range(-4, 4);
      const arch = Math.sqrt(Math.max(0.05, 1 - Math.pow((sx - tr.x) / tr.rx, 2)));
      const sy = Math.max(topY + 8, topY + 18 - arch * tr.ry * 0.7 + rng.range(-2, 8));
      const maxLen = 273 - sy;
      const len = maxLen * rng.range(0.45, 0.95);
      const sw = 4 * sway * Math.sin(0.7 * t + i * 0.55) + rng.range(-4, 4);
      const col = strandCols[i % 3];
      ctx.strokeStyle = rgba(col, rng.range(0.65, 0.88));
      ctx.lineWidth = rng.range(1.6, 2.4);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sw * 0.55, sy + len * 0.5, sx + sw * 0.9, sy + len);
      ctx.stroke();

      const towardLight = (lightX < tr.x && sx < tr.x) || (lightX >= tr.x && sx >= tr.x);
      if (towardLight && i % 2 === 0) {
        ctx.strokeStyle = rgba(hiCol, 0.42);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sx - 1, sy);
        ctx.quadraticCurveTo(sx + sw * 0.55 - 1, sy + len * 0.5, sx + sw * 0.9 - 1, sy + len);
        ctx.stroke();
      }
    }
  }
}

export function paintReedsAndPads(ctx, pal, view) {
  const t = view.animTime;
  const swayMult = view.weather === 'storm' ? 3 : view.weather === 'breezy' ? 2 : 1;
  const light = 0.38 + 0.62 * pal.light;

  // 7 notched lily pads over Lily Shallows (x 280..430) with 3 water lilies (§3.9).
  const lrng = createRandom(hashSeed('willow-lilies'));
  const padCol = multiplyLight('#4E8F4A', light);
  const padEdge = multiplyLight('#79B86A', light);
  for (let i = 0; i < 7; i++) {
    const x = 285 + i * 22 + lrng.range(-5, 5);
    const w = lrng.range(16, 22);
    const h = lrng.range(4, 5);
    const y = WY + surfaceOffsetAt(x, t, view.weather) + (i % 2 ? 2 : -1);

    ctx.fillStyle = padCol;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0.35, Math.PI * 2 - 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = padEdge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();

    if (i === 1 || i === 3 || i === 5) {
      // Water lily: 8 pointed petals + yellow centre
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2 + 0.2;
        ctx.fillStyle = p % 2 === 0 ? multiplyLight('#F4A6C0', Math.max(0.55, light)) : multiplyLight('#FBD3E0', Math.max(0.55, light));
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 4.2, y - 3 + Math.sin(a) * 1.6, 3.8, 1.8, a * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = multiplyLight('#FFD45A', Math.max(0.65, light));
      ctx.beginPath();
      ctx.arc(x, y - 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 30 reeds and cattails in Reed Drop-off (x 470..620) rising 40..90 px above surface (§3.9).
  const rrng = createRandom(hashSeed('willow-reeds-v2'));
  const stemCol = layerColor('#6E8B3D', pal, 0.85);
  const headCol = layerColor('#6B4A2E', pal, 0.85);
  const headHi = layerColor('#A67B54', pal, 0.85);
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 472 + (i / 29) * 146 + rrng.range(-4, 4);
    const h = rrng.range(40, 90);
    const sw = Math.sin(0.8 * t + i * 0.65) * 0.12 * swayMult * h * 0.65;
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, WY + 4);
    ctx.quadraticCurveTo(x + sw * 0.4, WY - h * 0.55, x + sw, WY - h);
    ctx.stroke();

    if (i % 3 === 1) {
      ctx.save();
      ctx.translate(x + sw, WY - h + 8);
      ctx.rotate(sw / h);
      ctx.fillStyle = headCol;
      ctx.beginPath();
      ctx.roundRect(-2.5, -8, 5, 16, 2.5);
      ctx.fill();
      ctx.fillStyle = rgba(headHi, 0.65);
      ctx.fillRect(-1.5, -6, 1.2, 12);
      ctx.restore();
    }
  }
}

export function paintDock(ctx, pal, view) {
  const light = 0.42 + 0.58 * pal.light;
  const nightLit = view.minute >= 1080 || view.minute < 420;
  const t = view.animTime;

  // Left bank shoulder anchoring the dock (x 0..42).
  const bankCol = layerColor('#4A6E3C', pal, 0.85);
  ctx.fillStyle = bankCol;
  ctx.beginPath();
  ctx.moveTo(0, 664);
  ctx.lineTo(0, 224);
  ctx.quadraticCurveTo(32, 232, 42, 272);
  ctx.quadraticCurveTo(54, 330, 44, 664);
  ctx.closePath();
  ctx.fill();
  // Shoreline tufts behind lantern post.
  const grng = createRandom(hashSeed('dock-grass'));
  ctx.strokeStyle = layerColor('#6E8B3D', pal, 0.85);
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const gx = grng.range(2, 36);
    const gy = 232 + gx * 0.8 + grng.range(-6, 12);
    const gh = grng.range(10, 22);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - gh * 0.5, gx + grng.range(-4, 5), gy - gh);
    ctx.stroke();
  }

  // Three pilings at x = 30, 105, 180 down to floor (§3.9).
  const postAbove = multiplyLight('#5A3B28', light);
  const postBelow = multiplyLight('#3D3A26', light);
  const algaeCol = multiplyLight('#4F6B3A', light);
  for (const px of [30, 105, 180]) {
    const fy = depthToY(floorDepthAt(view.water, px));
    ctx.fillStyle = postAbove;
    ctx.fillRect(px - 6, 272, 12, WY - 270);
    ctx.fillStyle = postBelow;
    ctx.fillRect(px - 6, WY, 12, Math.max(10, fy - WY + 4));
    // Fuzzy algae band at waterline
    ctx.fillStyle = rgba(algaeCol, 0.85);
    ctx.beginPath();
    ctx.roundRect(px - 7, WY - 3, 14, 12, 3);
    ctx.fill();
  }

  // Dock boards (x 0..210, top y 268, front face to 282): 9 boards 24 px wide, 2 px gaps (#3E2A1E).
  const gapCol = multiplyLight('#3E2A1E', light);
  const topCol = multiplyLight('#8A5A3C', light);
  const hiCol = multiplyLight('#B07A52', light);
  const frontCol = multiplyLight('#6A4430', light);

  ctx.fillStyle = gapCol;
  ctx.fillRect(0, 268, 212, 14);
  for (let i = 0; i < 9; i++) {
    const bx = i * 24;
    const bw = Math.min(22, 212 - bx);
    if (bw <= 0) break;
    ctx.fillStyle = topCol;
    ctx.fillRect(bx, 268, bw, 5);
    ctx.fillStyle = hiCol;
    ctx.fillRect(bx, 268, bw, 1.6);
    ctx.fillStyle = frontCol;
    ctx.fillRect(bx, 273, bw, 9);
  }
  // Horizontal stringer beam along dock edge.
  ctx.fillStyle = multiplyLight('#543624', light);
  ctx.fillRect(0, 278, 212, 4);

  // Creel basket on dock at x 52..78, y 246..268 (§3.9).
  const basketCol = multiplyLight('#B08A52', light);
  const weaveCol = multiplyLight('#8A6A3A', light);
  ctx.fillStyle = basketCol;
  ctx.beginPath();
  ctx.roundRect(52, 250, 26, 18, 3);
  ctx.fill();
  ctx.strokeStyle = weaveCol;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(52, 250, 26, 18);
  for (let wy = 254; wy <= 264; wy += 5) {
    ctx.beginPath(); ctx.moveTo(52, wy); ctx.lineTo(78, wy); ctx.stroke();
  }
  for (let wx = 58; wx <= 72; wx += 6) {
    ctx.beginPath(); ctx.moveTo(wx, 250); ctx.lineTo(wx, 268); ctx.stroke();
  }
  // Lid slightly ajar
  ctx.fillStyle = multiplyLight('#9C7844', light);
  ctx.beginPath();
  ctx.roundRect(50, 246, 30, 5, 2);
  ctx.fill();
  // 1-3 small fish tails sticking out when today has catches
  const tails = view.catchTails || [];
  for (let i = 0; i < Math.min(3, tails.length); i++) {
    ctx.fillStyle = multiplyLight(tails[i], light);
    ctx.beginPath();
    ctx.moveTo(64 + i * 5, 247);
    ctx.lineTo(68 + i * 5, 239);
    ctx.lineTo(73 + i * 5, 245);
    ctx.closePath();
    ctx.fill();
  }

  // Lantern post at x = 18 up to y = 190 (§3.9).
  const postCol = multiplyLight('#4E3626', light);
  ctx.fillStyle = postCol;
  ctx.fillRect(15, 190, 6, 78);
  ctx.fillRect(15, 190, 24, 5);
  ctx.beginPath();
  ctx.moveTo(21, 206); ctx.lineTo(31, 195); ctx.lineTo(28, 195); ctx.lineTo(21, 202);
  ctx.closePath(); ctx.fill();

  const sway = Math.sin(t * 1.4) * (view.weather === 'storm' ? 0.14 : 0.04);
  const lx = 36;
  const ly = 195;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke();
  ctx.fillStyle = nightLit ? '#FFC46B' : '#E8D9B8';
  ctx.strokeStyle = '#C9A04A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-7, 6, 14, 18, 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5A4230';
  ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(0, 1); ctx.lineTo(9, 6); ctx.closePath(); ctx.fill();
  ctx.restore();

  if (nightLit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(lx, ly + 15, 3, lx, ly + 15, 90);
    glow.addColorStop(0, 'rgba(255,196,107,0.45)');
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly + 15, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
