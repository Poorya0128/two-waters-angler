// Hand-drawn antique parchment Valley Map painter + mini map helper for the Shop flyer (§3.17, §4.9).
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba } from '../core/color-kit.js';
import { canvasFont } from '../core/font-loader.js';

const STAINS = [
  { x: 240, y: 180, r: 150 },
  { x: 1020, y: 150, r: 170 },
  { x: 640, y: 310, r: 190 },
  { x: 310, y: 610, r: 160 },
  { x: 980, y: 620, r: 180 },
];

const WOOD_TREES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'map-woods'));
  const arr = [];
  for (let i = 0; i < 48; i++) {
    const x = rng.range(120, 460);
    const y = rng.range(130, 445);
    if (Math.hypot((x - 484) / 160, (y - 360) / 76) < 1.05) continue;
    arr.push({ x, y, s: rng.range(0.8, 1.25) });
  }
  return arr;
})();

const FROST_PINES = (() => {
  const rng = createRandom(hashSeed('wrenwater', 'map-pines'));
  const arr = [];
  for (let i = 0; i < 32; i++) {
    const x = rng.range(640, 1140);
    const y = rng.range(140, 380);
    if (Math.hypot((x - 796) / 150, (y - 210) / 68) < 1.05) continue;
    arr.push({ x, y, s: rng.range(0.8, 1.25) });
  }
  return arr;
})();

function drawCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = rgba('#6B5642', 0.8);
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? r : r * 0.65;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#6B5642';
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(len * 0.16, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FBF5E8';
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-len * 0.16, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6B5642';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(len * 0.16, 0); ctx.lineTo(-len * 0.16, 0); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#2B2118';
  ctx.font = canvasFont('serif', 400, 16);
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -r - 6);
  ctx.restore();
}

function drawPin(ctx, x, y) {
  ctx.fillStyle = 'rgba(43,33,24,0.28)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E0475B';
  ctx.strokeStyle = '#FBF5E8';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF4DC';
  ctx.beginPath(); ctx.arc(x - 2.5, y - 2.5, 2.5, 0, Math.PI * 2); ctx.fill();
}

export function paintValleyMap(ctx, _minute, _animTime, opts = {}) {
  const showFrostlight = opts.showFrostlight !== false;

  // 1. Parchment base & radial gradient (#F6ECD4 -> #E2CFA6) + soft stains.
  const bg = ctx.createRadialGradient(640, 380, 80, 640, 400, 760);
  bg.addColorStop(0, '#F6ECD4');
  bg.addColorStop(1, '#E2CFA6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  for (const st of STAINS) {
    const g = ctx.createRadialGradient(st.x, st.y, 10, st.x, st.y, st.r);
    g.addColorStop(0, 'rgba(217,195,154,0.25)');
    g.addColorStop(1, 'rgba(217,195,154,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
  }

  // Printed double border inset 24 px (1.5 px & 0.75 px, 6 px apart) + corner ornaments.
  ctx.strokeStyle = rgba('#6B5642', 0.75);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, 1232, 752);
  ctx.lineWidth = 0.75;
  ctx.strokeRect(30, 30, 1220, 740);
  for (const [cx, cy, a0, a1] of [
    [30, 30, 0, Math.PI * 0.5],
    [1250, 30, Math.PI * 0.5, Math.PI],
    [1250, 770, Math.PI, Math.PI * 1.5],
    [30, 770, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath(); ctx.arc(cx, cy, 18, a0, a1); ctx.stroke();
  }

  // 2. Title cartouche at top centre (x 396..756, y 34..96) clear of info box & right buttons.
  ctx.fillStyle = '#E9D9B8';
  ctx.strokeStyle = '#6B5642';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(396, 34, 360, 62, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2B2118';
  ctx.font = canvasFont('serif', 400, 32);
  ctx.textAlign = 'center';
  ctx.fillText('THE TWO WATERS', 576, 70);
  ctx.fillStyle = '#6B5642';
  ctx.font = canvasFont('serif', 400, 16, true);
  ctx.fillText('a map of the valley', 576, 89);

  // 3. Ink terrain: snowy mountains upper right (x 650..1220, y 100..230).
  const peaks = [
    [690, 195, 750, 124, 815, 195],
    [795, 200, 865, 112, 935, 200],
    [910, 210, 990, 118, 1070, 210],
    [1040, 215, 1120, 130, 1195, 215],
  ];
  for (const [x0, y0, px, py, x1, y1] of peaks) {
    ctx.fillStyle = '#E9DEC4';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(px, py); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
    // Shaded right flank + ink hatching
    ctx.fillStyle = rgba('#6B5642', 0.14);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x1, y1); ctx.lineTo(px + 8, y0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba('#6B5642', 0.45);
    ctx.lineWidth = 1;
    for (let h = 1; h <= 4; h++) {
      const f = h / 5;
      ctx.beginPath();
      ctx.moveTo(px + (x1 - px) * f * 0.6, py + (y1 - py) * f * 0.6);
      ctx.lineTo(px + (x1 - px) * f, py + (y1 - py) * f);
      ctx.stroke();
    }
    // Snow cap in paper-100
    ctx.fillStyle = '#FBF5E8';
    ctx.beginPath();
    ctx.moveTo(px - 18, py + 24); ctx.lineTo(px, py); ctx.lineTo(px + 18, py + 24);
    ctx.lineTo(px + 7, py + 18); ctx.lineTo(px, py + 25); ctx.lineTo(px - 8, py + 18);
    ctx.closePath(); ctx.fill();
    // Ridge ink outline
    ctx.strokeStyle = rgba('#6B5642', 0.72);
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(px, py); ctx.lineTo(x1, y1); ctx.stroke();
  }

  // Willow woods left (#7E8F6A) in organic woodland groves.
  for (const tr of WOOD_TREES) {
    ctx.fillStyle = rgba('#7E8F6A', 0.72);
    ctx.strokeStyle = rgba('#6B5642', 0.62);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(tr.x - 4 * tr.s, tr.y - 5 * tr.s, 6.5 * tr.s, 0, Math.PI * 2);
    ctx.arc(tr.x + 4 * tr.s, tr.y - 5 * tr.s, 6.0 * tr.s, 0, Math.PI * 2);
    ctx.arc(tr.x, tr.y - 9 * tr.s, 7.2 * tr.s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tr.x, tr.y - 7 * tr.s, 8.5 * tr.s, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tr.x, tr.y + 1 * tr.s); ctx.lineTo(tr.x, tr.y + 6 * tr.s); ctx.stroke();
  }

  // Frostlight pine glyphs upper right
  if (showFrostlight) {
    for (const pr of FROST_PINES) {
      ctx.fillStyle = rgba('#4D6B68', 0.75);
      ctx.strokeStyle = rgba('#6B5642', 0.62);
      ctx.lineWidth = 1;
      for (let t = 0; t < 2; t++) {
        const yOff = t * 5 * pr.s;
        const w = (7.5 - t * 2) * pr.s;
        ctx.beginPath();
        ctx.moveTo(pr.x, pr.y - 12 * pr.s - yOff);
        ctx.lineTo(pr.x + w, pr.y - yOff);
        ctx.lineTo(pr.x - w, pr.y - yOff);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }
  }

  // Winding stream connecting the mountain lake toward Willow Dock
  if (showFrostlight) {
    ctx.strokeStyle = rgba('#8FC3D9', 0.7);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(676, 224);
    ctx.quadraticCurveTo(615, 255, 580, 315);
    ctx.stroke();
  }

  // Willow Dock lake around (484, 360), organic shoreline blob ~280 x 120
  ctx.fillStyle = '#8FC3D9';
  ctx.strokeStyle = rgba('#6B5642', 0.75);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const wobble = 1 + 0.08 * Math.sin(3 * a + 0.8) + 0.05 * Math.cos(5 * a);
    const px = 484 + Math.cos(a) * 138 * wobble;
    const py = 360 + Math.sin(a) * 58 * wobble;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const scale of [0.89, 0.77]) {
    ctx.strokeStyle = rgba('#49798F', scale > 0.8 ? 0.36 : 0.22);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const wobble = 1 + 0.08 * Math.sin(3 * a + 0.8) + 0.05 * Math.cos(5 * a);
      const px = 484 + Math.cos(a) * 138 * wobble * scale;
      const py = 360 + Math.sin(a) * 58 * wobble * scale;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = rgba('#6B5642', 0.35);
  ctx.lineWidth = 1;
  for (const [rx, ry, rw] of [[440, 344, 34], [520, 376, 40], [490, 336, 26]]) {
    ctx.beginPath(); ctx.moveTo(rx - rw * 0.5, ry); ctx.lineTo(rx + rw * 0.5, ry); ctx.stroke();
  }
  ctx.fillStyle = '#8A5A3C';
  ctx.fillRect(365, 355, 22, 7);

  // Frostlight frozen lake around (796, 210), organic shoreline blob ~260 x 100
  if (showFrostlight) {
    ctx.fillStyle = '#DCEEFA';
    ctx.strokeStyle = rgba('#6B5642', 0.75);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const wobble = 1 + 0.07 * Math.cos(3 * a - 0.5) + 0.05 * Math.sin(4 * a + 1.1);
      const px = 796 + Math.cos(a) * 128 * wobble;
      const py = 210 + Math.sin(a) * 48 * wobble;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (const scale of [0.89, 0.76]) {
      ctx.strokeStyle = rgba('#7B9BB3', scale > 0.8 ? 0.42 : 0.25);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const wobble = 1 + 0.07 * Math.cos(3 * a - 0.5) + 0.05 * Math.sin(4 * a + 1.1);
        const px = 796 + Math.cos(a) * 128 * wobble * scale;
        const py = 210 + Math.sin(a) * 48 * wobble * scale;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = rgba('#6B5642', 0.40);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(735, 198); ctx.lineTo(780, 212); ctx.lineTo(820, 200);
    ctx.moveTo(780, 212); ctx.lineTo(800, 234);
    ctx.stroke();
    ctx.fillStyle = '#121A2A';
    for (const hx of [730, 796, 862]) {
      ctx.beginPath(); ctx.ellipse(hx, 212, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6B4A35';
    ctx.fillRect(686, 184, 14, 12);

    // Dotted sled trail between Willow Dock and Frostlight Shelf
    ctx.save();
    ctx.strokeStyle = rgba('#6B5642', 0.75);
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    ctx.moveTo(484, 360);
    ctx.quadraticCurveTo(640, 320, 796, 210);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Leader lines from pins to bottom water cards (y 500)
  ctx.save();
  ctx.strokeStyle = rgba('#6B5642', 0.55);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 5]);
  if (showFrostlight) {
    ctx.beginPath(); ctx.moveTo(484, 360); ctx.lineTo(484, 500); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(796, 210); ctx.lineTo(796, 500); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(484, 360); ctx.lineTo(640, 500); ctx.stroke();
  }
  ctx.restore();

  // Pins on top of lakes
  drawPin(ctx, 484, 360);
  if (showFrostlight) drawPin(ctx, 796, 210);

  // 5. Compass rose at (130, 420)
  drawCompassRose(ctx, 130, 420, 34);
}

// Miniature parchment map for The Bent Hook counter-front Sled Pass flyer (§4.10).
export function paintMiniValleyMap(ctx, w, h, frostlightLocked = true) {
  ctx.fillStyle = '#F1E4C6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = rgba('#6B5642', 0.55);
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Mini peaks upper right
  ctx.strokeStyle = rgba('#6B5642', 0.65);
  ctx.fillStyle = '#FBF5E8';
  for (const [x, y] of [[w * 0.58, h * 0.25], [w * 0.74, h * 0.20], [w * 0.88, h * 0.28]]) {
    ctx.beginPath(); ctx.moveTo(x - 16, y + 18); ctx.lineTo(x, y); ctx.lineTo(x + 16, y + 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Willow Dock mini lake (lower left)
  ctx.fillStyle = '#8FC3D9';
  ctx.beginPath(); ctx.ellipse(w * 0.30, h * 0.68, 34, 15, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Frostlight Shelf mini lake (upper right)
  ctx.fillStyle = '#DCEEFA';
  ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.42, 32, 14, 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Dotted sled trail labelled 60 MIN
  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = '#6B5642';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.30, h * 0.68);
  ctx.quadraticCurveTo(w * 0.52, h * 0.60, w * 0.72, h * 0.42);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#E0475B';
  ctx.beginPath(); ctx.arc(w * 0.30, h * 0.68, 4.5, 0, Math.PI * 2); ctx.fill();

  if (frostlightLocked) {
    // Dark padlock icon over Frostlight
    const lx = w * 0.72;
    const ly = h * 0.42;
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(lx, ly - 4, 4.5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#2B2118';
    ctx.fillRect(lx - 6, ly - 3, 12, 9);
  }
  ctx.fillStyle = '#2B2118';
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textAlign = 'center';
  ctx.fillText('60 MIN', w * 0.55, h * 0.72);
}
