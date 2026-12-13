// Final stage grade (soft-light), vignette and seeded film grain (never in photo scenes) (§3.12).
import { rgba } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

let grainPatternCanvas = null;

function getGrainCanvas() {
  if (grainPatternCanvas) return grainPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = createRandom(hashSeed('wrenwater', 'film-grain'));
  for (let i = 0; i < 2400; i++) {
    const v = rng.next() > 0.5 ? 245 : 18;
    const a = rng.range(0.08, 0.24);
    ctx.fillStyle = `rgba(${v},${v},${v},${a.toFixed(2)})`;
    ctx.fillRect(Math.floor(rng.range(0, 256)), Math.floor(rng.range(0, 256)), 1.5, 1.5);
  }
  grainPatternCanvas = c;
  return c;
}

export function paintPostGrade(ctx, pal, view) {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = rgba(pal.grade, pal.gradeAlpha);
  ctx.fillRect(0, 0, 960, 664);
  ctx.restore();

  // Radial vignette: transparent to 45% half-diagonal (~260 px), then rgba(10,8,20,0.42) at corners.
  const vignette = ctx.createRadialGradient(480, 332, 260, 480, 332, 582);
  vignette.addColorStop(0, 'rgba(10,8,20,0)');
  vignette.addColorStop(1, 'rgba(10,8,20,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 960, 664);

  if (!view.photo && !view.reduceMotion) {
    const gc = getGrainCanvas();
    const ox = Math.floor((view.animTime * 47) % 256);
    const oy = Math.floor((view.animTime * 31) % 256);
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.05;
    for (let x = -ox; x < 960; x += 256) {
      for (let y = -oy; y < 664; y += 256) {
        ctx.drawImage(gc, x, y);
      }
    }
    ctx.restore();
  }
}
