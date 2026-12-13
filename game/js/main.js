// Wires every system together and runs the loop; the only module that imports all layers.
import { fitScreen } from './core/screen-scaler.js';
import { loadFonts } from './core/font-loader.js';
import { createGameLoop } from './core/game-loop.js';

const screenEl = document.getElementById('screen');
const worldCanvas = document.getElementById('world-canvas');
const fxCanvas = document.getElementById('fx-canvas');
let pixelScale = 1;

function refit() {
  pixelScale = fitScreen(screenEl, [worldCanvas, fxCanvas]).k;
}
window.addEventListener('resize', refit);
refit();

let t = 0;
const loop = createGameLoop({
  update(dt) { t += dt; },
  render() {
    const ctx = worldCanvas.getContext('2d');
    ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, '#2B2A5A');
    g.addColorStop(0.45, '#7A4B8C');
    g.addColorStop(0.62, '#F08A6A');
    g.addColorStop(0.63, '#2F6F74');
    g.addColorStop(1, '#133944');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 800);
  },
});

loadFonts().then(() => loop.start());
