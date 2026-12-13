// Final grade: colour wash, vignette and a whisper of grain (never in photos).
import { rgba } from '../core/color-kit.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';

export function paintPostGrade(ctx, pal, view) {
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = rgba(pal.grade, pal.gradeAlpha);
  ctx.fillRect(0, 0, 960, 664);
  ctx.restore();
  const vignette = ctx.createRadialGradient(480, 320, 330, 480, 340, 760);
  vignette.addColorStop(0, 'rgba(6,8,18,0)');
  vignette.addColorStop(1, 'rgba(6,8,18,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 960, 664);
  if (!view.photo && !view.reduceMotion) {
    const rng = createRandom(hashSeed('grain', Math.floor(view.animTime * 12)));
    ctx.fillStyle = 'rgba(255,250,240,0.05)';
    for (let i = 0; i < 260; i++) {
      ctx.fillRect(rng.range(0, 960), rng.range(0, 664), 1.4, 1.4);
    }
  }
}
