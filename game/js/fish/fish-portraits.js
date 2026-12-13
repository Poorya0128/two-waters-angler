// Cached fish portraits with exact 6% bounding-box padding and generic unknown silhouettes (§3.15, §4.4).
import { drawFish, fishBounds } from './fish-painter.js';
import { speciesById } from '../data/species-roster.js';
import { canvasFont } from '../core/font-loader.js';

const cache = new Map();

function drawGenericUnknown(ctx, w, h, showQuestion = true) {
  const padW = w * 0.88;
  const padH = h * 0.84;
  const bw = Math.min(padW, padH * 2.5);
  const bh = bw * 0.34;
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(107,86,66,0.34)';
  ctx.beginPath();
  // Smooth generic fish silhouette (same for every unknown species).
  ctx.moveTo(-bw * 0.28, -bh * 0.16);
  ctx.quadraticCurveTo(-bw * 0.44, -bh * 0.42, -bw * 0.48, -bh * 0.38);
  ctx.quadraticCurveTo(-bw * 0.40, 0, -bw * 0.48, bh * 0.38);
  ctx.quadraticCurveTo(-bw * 0.44, bh * 0.42, -bw * 0.28, bh * 0.16);
  ctx.quadraticCurveTo(bw * 0.06, bh * 0.56, bw * 0.46, 0);
  ctx.quadraticCurveTo(bw * 0.06, -bh * 0.56, -bw * 0.28, -bh * 0.16);
  ctx.closePath();
  ctx.fill();
  // Small dorsal suggestion.
  ctx.beginPath();
  ctx.moveTo(-bw * 0.08, -bh * 0.32);
  ctx.quadraticCurveTo(bw * 0.02, -bh * 0.58, bw * 0.10, -bh * 0.30);
  ctx.closePath();
  ctx.fill();
  if (showQuestion && h >= 22) {
    ctx.fillStyle = 'rgba(43,33,24,0.68)';
    ctx.font = canvasFont('condensed', 800, Math.max(13, Math.round(h * 0.42)));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', bw * 0.06, 1);
  }
  ctx.restore();
}

export function portraitCanvas(speciesId, w, h, opts = {}) {
  const isSil = Boolean(opts.silhouette);
  const showQ = opts.question !== false;
  const key = isSil ? `unknown|${w}x${h}|${showQ ? 'q' : 'n'}` : `${speciesId}|${w}x${h}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(w * 2));
  canvas.height = Math.max(2, Math.round(h * 2));
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  if (isSil) {
    drawGenericUnknown(ctx, w, h, showQ);
    cache.set(key, canvas);
    return canvas;
  }

  const species = speciesById(speciesId);
  const refL = 100;
  const b = fishBounds(species, refL);
  const availW = w * 0.88;
  const availH = h * 0.88;
  const scale = Math.min(availW / b.width, availH / b.height);
  const lengthPx = refL * scale;
  const sb = fishBounds(species, lengthPx);
  const cx = w / 2 - (sb.minX + sb.maxX) / 2;
  const cy = h / 2 - (sb.minY + sb.maxY) / 2;

  if (h >= 24) {
    ctx.fillStyle = 'rgba(18,26,42,0.16)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h - Math.max(3, h * 0.09), Math.min(w * 0.36, lengthPx * 0.38), Math.max(1.8, h * 0.045), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFish(ctx, species, {
    x: cx,
    y: cy,
    lengthPx,
    bend: 0,
    bendAmp: 0,
    light: 1.0,
    rim: '#FFF8E7',
  });
  cache.set(key, canvas);
  return canvas;
}

export function drawPortraitInto(canvas, speciesId, opts = {}) {
  if (!canvas) return;
  const wAttr = opts.w || Number(canvas.dataset.w) || parseInt(canvas.style.width, 10) || 0;
  const hAttr = opts.h || Number(canvas.dataset.h) || parseInt(canvas.style.height, 10) || 0;
  let w = wAttr;
  let h = hAttr;
  if (!w || !h) {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(14, Math.round(rect.width || canvas.width / 2 || 64));
    h = Math.max(12, Math.round(rect.height || canvas.height / 2 || 28));
  }
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(portraitCanvas(speciesId, w, h, opts), 0, 0, w * 2, h * 2);
}
