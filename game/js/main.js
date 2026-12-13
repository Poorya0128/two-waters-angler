// WRENWATER entry point. Wires the systems together and starts the loop.
import { fitScreen } from './core/screen-scaler.js';
import { loadFonts } from './core/font-loader.js';
import { waterById } from './data/waters.js';
import { composeScene } from './world/scene-composer.js';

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
  document.body.dataset.photoReady = '1';
  document.documentElement.dataset.photoReady = '1';
}

loadFonts().then(drawLook);
window.addEventListener('resize', drawLook);
