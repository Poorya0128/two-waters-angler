// WRENWATER entry point. Wires the systems together and starts the loop.
import { fitScreen } from './core/screen-scaler.js';
import { loadFonts } from './core/font-loader.js';
import { waterById } from './data/waters.js';
import { composeScene } from './world/scene-composer.js';
import { drawWren } from './characters/wren-angler.js';
import { drawBiscuit } from './characters/biscuit-cat.js';
import { drawOttilie } from './characters/ottilie-otter.js';
import { drawFish } from './fish/fish-painter.js';
import { SPECIES } from './data/species-roster.js';

const screenEl = document.getElementById('screen');
const canvas = document.getElementById('world-canvas');
const params = new URLSearchParams(location.search);

function drawLook() {
  const { k } = fitScreen(screenEl, [canvas, document.getElementById('fx-canvas')]);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#0B0F1A';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.translate(0, 64);
  ctx.beginPath();
  ctx.rect(0, 0, 960, 664);
  ctx.clip();
  composeScene(ctx, {
    water: waterById(params.get('water') || 'willow'),
    minute: Number(params.get('minute') || 1120),
    weather: params.get('weather') || 'clear',
    aurora: params.get('aurora') === '1',
    animTime: 12.0,
    photo: true,
    reduceMotion: false,
  });
  ctx.restore();
  if (params.get('parade') === '1') {
    ctx.fillStyle = '#1B3A4A';
    ctx.fillRect(0, 0, 1280, 800);
    drawWren(ctx, { x: 120, y: 300 }, { rodAngle: -0.7, bend: 0.4, animTime: 12 });
    drawWren(ctx, { x: 300, y: 300 }, { rodAngle: -0.2, winter: true, seated: true, animTime: 12, mood: 'excited' });
    drawBiscuit(ctx, 470, 300, { animTime: 12 });
    drawBiscuit(ctx, 560, 300, { animTime: 12, mood: 'sleep' });
    drawOttilie(ctx, 700, 300, { animTime: 12, scale: 1.5 });
    SPECIES.forEach((s, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      drawFish(ctx, s, {
        x: 120 + col * 200, y: 400 + row * 100, lengthPx: 130,
        bend: 1.2, light: 1.05, rim: '#FFE1C2',
      });
    });
  }
  document.body.dataset.photoReady = '1';
  document.documentElement.dataset.photoReady = '1';
}

loadFonts().then(drawLook);
window.addEventListener('resize', drawLook);
