// Cached fish portraits for cards, journal rows and the almanac.
import { drawFish } from './fish-painter.js';
import { speciesById } from '../data/species-roster.js';

const cache = new Map();

export function portraitCanvas(speciesId, w, h, opts = {}) {
  const key = `${speciesId}|${w}x${h}|${opts.silhouette ? 'sil' : 'full'}|${opts.bend || 0}`;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const species = speciesById(speciesId);
  const lengthPx = Math.min(w * 0.86, h * 2.6);
  if (opts.silhouette) {
    const off = document.createElement('canvas');
    off.width = w * 2;
    off.height = h * 2;
    const octx = off.getContext('2d');
    octx.scale(2, 2);
    drawFish(octx, species, { x: w / 2, y: h / 2, lengthPx, bend: opts.bend ?? 0.8, light: 1 });
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = '#8A7A5E';
    octx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(off, 0, 0, w, h);
  } else {
    drawFish(ctx, species, { x: w / 2, y: h / 2, lengthPx, bend: opts.bend ?? 0.8, light: 1.02 });
  }
  cache.set(key, canvas);
  return canvas;
}

export function drawPortraitInto(canvas, speciesId, opts = {}) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(10, Math.round(rect.width));
  const h = Math.max(10, Math.round(rect.height));
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(portraitCanvas(speciesId, w, h, opts), 0, 0, w * 2, h * 2);
}
