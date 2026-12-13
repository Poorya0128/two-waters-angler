// The painted valley map behind the water cards.
import { paletteAt } from './palette-clock.js';
import { paintSky } from './sky-painter.js';
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba, mixHex, multiplyLight } from '../core/color-kit.js';
import { paintPine } from './landscape-frostlight.js';

export function paintValleyMap(ctx, minute, animTime) {
  const pal = paletteAt(minute, 'willow', 'clear');
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, pal.zenith);
  sky.addColorStop(0.55, pal.upper);
  sky.addColorStop(0.85, pal.horizon);
  sky.addColorStop(1, pal.haze);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 460);
  const light = 0.5 + pal.light * 0.6;
  // Rolling hills.
  const hills = [
    { y: 300, amp: 90, color: mixHex('#5E8A6A', pal.haze, 0.4), seed: 'map-hill-1' },
    { y: 390, amp: 80, color: mixHex('#4E7A52', pal.haze, 0.18), seed: 'map-hill-2' },
    { y: 500, amp: 70, color: '#3E6A44', seed: 'map-hill-3' },
  ];
  for (const hill of hills) {
    const rng = createRandom(hashSeed(hill.seed));
    ctx.fillStyle = multiplyLight(hill.color, light);
    ctx.beginPath();
    ctx.moveTo(0, 800);
    for (let x = 0; x <= 1280; x += 64) {
      ctx.lineTo(x, hill.y - Math.sin(x * 0.004 + rng.range(0, 2)) * hill.amp * 0.5 - rng.range(0, hill.amp * 0.4));
    }
    ctx.lineTo(1280, 800);
    ctx.closePath();
    ctx.fill();
  }
  // The lake (left) and the frozen lake (right).
  const lake = ctx.createRadialGradient(360, 430, 20, 360, 430, 230);
  lake.addColorStop(0, multiplyLight('#6FB5AE', light));
  lake.addColorStop(1, multiplyLight('#2F6F74', light));
  ctx.fillStyle = lake;
  ctx.beginPath();
  ctx.ellipse(360, 432, 228, 86, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba('#E8D9B8', 0.7);
  ctx.lineWidth = 5;
  ctx.stroke();
  const ice = ctx.createRadialGradient(920, 420, 20, 920, 420, 230);
  ice.addColorStop(0, multiplyLight('#E8F2FA', light));
  ice.addColorStop(1, multiplyLight('#8AB4D4', light));
  ctx.fillStyle = ice;
  ctx.beginPath();
  ctx.ellipse(920, 422, 228, 84, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba('#FFFFFF', 0.75);
  ctx.stroke();
  // River between them.
  ctx.strokeStyle = rgba(multiplyLight('#5FA7A0', light), 0.85);
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(575, 438);
  ctx.quadraticCurveTo(640, 398, 700, 428);
  ctx.stroke();
  // Trees.
  const rng = createRandom(hashSeed('map-trees'));
  for (let i = 0; i < 90; i++) {
    const x = rng.range(10, 1270);
    const y = rng.range(300, 520);
    if (Math.abs(x - 360) < 240 && Math.abs(y - 432) < 96) continue;
    if (Math.abs(x - 920) < 240 && Math.abs(y - 422) < 94) continue;
    if (x > 720) paintPine(ctx, x, y, rng.range(30, 58), multiplyLight('#1E4A42', light), pal);
    else {
      ctx.fillStyle = multiplyLight(rng.next() > 0.5 ? '#4E7A44' : '#5E8A4A', light);
      ctx.beginPath();
      ctx.ellipse(x, y - 14, rng.range(12, 22), rng.range(10, 17), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = multiplyLight('#6B4A30', light);
      ctx.fillRect(x - 2, y - 8, 4, 9);
    }
  }
  // Path and the shop hut.
  ctx.strokeStyle = rgba(multiplyLight('#C9B083', light), 0.9);
  ctx.lineWidth = 9;
  ctx.setLineDash([2, 13]);
  ctx.beginPath();
  ctx.moveTo(360, 500);
  ctx.quadraticCurveTo(620, 540, 920, 492);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(622, 452);
  ctx.fillStyle = multiplyLight('#8A6A4C', light);
  ctx.fillRect(-26, -6, 52, 36);
  ctx.fillStyle = multiplyLight('#7A3E34', light);
  ctx.beginPath();
  ctx.moveTo(-32, -4); ctx.lineTo(0, -30); ctx.lineTo(32, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal.light < 0.6 ? '#FFC46B' : '#BFE0EE';
  ctx.fillRect(-8, 6, 16, 14);
  ctx.restore();
}
