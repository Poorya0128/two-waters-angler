// Biscuit the ginger cat: sits on the dock or in a winter basket at Frostlight (§3.13).
import { rgba, mixHex, multiplyLight } from '../core/color-kit.js';
import { canvasFont } from '../core/font-loader.js';

export function drawBiscuit(ctx, x, groundY, opts = {}) {
  const {
    animTime = 0, mood = 'sit', light = 1, facing = 1,
    winter = false, basket = false, rim = '#FFE1C2',
  } = opts;

  const charLight = 0.55 + 0.45 * light;
  const fur = multiplyLight('#E89B4C', charLight);
  const tailFur = multiplyLight('#E08E3E', charLight);
  const cream = multiplyLight('#F7DDB5', charLight);
  const stripeCol = multiplyLight('#C9772F', charLight);
  const outlineCol = rgba(mixHex('#E89B4C', '#14100C', 0.48), 0.60);
  const alert = mood === 'take' || mood === 'excited';
  const hopY = mood === 'excited' ? -Math.abs(Math.sin(animTime * 11)) * 7 : 0;

  ctx.save();
  ctx.translate(x, groundY + hopY);
  ctx.scale(facing, 1);

  // Ground shadow.
  ctx.fillStyle = 'rgba(10,16,30,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 1 - hopY, basket ? 18 : 14, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wicker basket base at Frostlight.
  if (basket) {
    const bCol = multiplyLight('#B08A52', charLight);
    const bShade = multiplyLight('#8A6A3A', charLight);
    ctx.fillStyle = bCol;
    ctx.beginPath();
    ctx.moveTo(-17, -14);
    ctx.lineTo(17, -14);
    ctx.lineTo(13, 0);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = bShade;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15, -7); ctx.lineTo(15, -7);
    ctx.moveTo(-7, -14); ctx.lineTo(-6, 0);
    ctx.moveTo(7, -14); ctx.lineTo(6, 0);
    ctx.stroke();
  }

  if (mood === 'sleep') {
    const breathe = Math.sin(animTime * 1.2) * 0.8;
    ctx.fillStyle = fur;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-1, -7 + breathe * 0.3, 15, 7.5 + breathe * 0.3, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Curled tail
    ctx.strokeStyle = tailFur;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -6, 13, 0.2 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    drawHead(ctx, 10, -10, fur, cream, stripeCol, outlineCol, true, false, light, charLight, rim);
    ctx.fillStyle = 'rgba(255,244,220,0.75)';
    for (let i = 0; i < 3; i++) {
      const ph = (animTime * 0.24 + i * 0.33) % 1;
      ctx.font = canvasFont('condensed', 600, 13);
      ctx.globalAlpha = 0.75 * (1 - ph);
      ctx.fillText('z', 19 + ph * 9, -18 - ph * 16);
    }
    ctx.restore();
    return;
  }

  // Tail rotating smoothly around (-10, -4) (§3.13).
  ctx.save();
  ctx.translate(-10, -4);
  ctx.rotate(0.25 * Math.sin((alert ? 4.2 : 1.6) * animTime));
  ctx.lineCap = 'round';
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 6.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-12, -10, -6, -24);
  ctx.stroke();
  ctx.strokeStyle = tailFur;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-12, -10, -6, -24);
  ctx.stroke();
  ctx.strokeStyle = cream;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-7.5, -18);
  ctx.quadraticCurveTo(-7, -21, -6, -24);
  ctx.stroke();
  ctx.restore();

  // Body ellipse (-2, -12), r 12x12 + cream belly (3, -9), r 6x8 + 3 back stripes.
  ctx.fillStyle = fur;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(-2, -12, 12, 12, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(3, -9, 6, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = stripeCol;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-6, -18 + i * 4.5, 6, 0.85 * Math.PI, 1.35 * Math.PI);
    ctx.stroke();
  }

  // Front legs & paws.
  ctx.fillStyle = fur;
  for (const lx of [2, 7]) {
    ctx.beginPath(); ctx.roundRect(lx, -8, 4, 8, 1.5); ctx.fill();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(lx + 2.5, -0.8, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fur;
  }

  // Red scarf at Frostlight (§3.13).
  if (winter || basket) {
    const scarf = multiplyLight('#D9544D', charLight);
    ctx.strokeStyle = scarf;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(2, -19);
    ctx.quadraticCurveTo(-5, -15, -9, -11);
    ctx.stroke();
    ctx.fillStyle = scarf;
    ctx.beginPath();
    ctx.ellipse(5, -19, 8.5, 3, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHead(ctx, 6, -27, fur, cream, stripeCol, outlineCol, false, alert, light, charLight, rim);
  ctx.restore();
}

function drawHead(ctx, hx, hy, fur, cream, stripeCol, outlineCol, asleep, alert, light, charLight, rim) {
  const earLift = alert ? -2 : 0;
  ctx.save();
  ctx.translate(hx, hy);

  // Ears (§3.13 relative to (6,-27): (-6,-6)->(-3.5,-15)->(1,-7) and (1,-7)->(6,-14)->(7,-4)).
  const pink = multiplyLight('#F29B8B', charLight);
  for (const [x0, y0, x1, y1, x2, y2] of [
    [-6, -6, -3.5, -15 + earLift, 1, -7],
    [1, -7, 6, -14 + earLift, 7, -4],
  ]) {
    ctx.fillStyle = fur;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pink;
    ctx.beginPath();
    ctx.moveTo((x0 + x2) * 0.5 - 1, (y0 + y2) * 0.5);
    ctx.lineTo(x1, y1 + 3);
    ctx.lineTo((x0 + x2) * 0.5 + 1.5, (y0 + y2) * 0.5 + 0.5);
    ctx.closePath();
    ctx.fill();
  }

  // Head circle r=9
  ctx.fillStyle = fur;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Rim light on head
  ctx.strokeStyle = rgba(rim, 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9, -0.5, 0.6);
  ctx.stroke();

  // Muzzle (10,-24) -> local (4,3) radii 4x3.
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(4, 3, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny nose triangle (13,-25) -> local (7,2).
  ctx.fillStyle = '#E0475B';
  ctx.beginPath();
  ctx.moveTo(6, 1.3); ctx.lineTo(8.2, 1.3); ctx.lineTo(7.1, 3.0);
  ctx.closePath();
  ctx.fill();

  // Eyes (5.5,-28) & (10.5,-28) -> local (-0.5,-1) & (4.5,-1).
  const blink = !asleep && (Math.floor(Date.now() * 0) === 0) && false; // driven cleanly by caller if needed
  if (asleep) {
    ctx.strokeStyle = '#2B2B35';
    ctx.lineWidth = 1.4;
    for (const ex of [-0.5, 4.5]) {
      ctx.beginPath(); ctx.arc(ex, -1, 2.1, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  } else {
    const scale = alert ? 1.3 : 1.0;
    const night = light < 0.6;
    for (const ex of [-0.5, 4.5]) {
      ctx.fillStyle = '#2B2B35';
      ctx.beginPath();
      ctx.ellipse(ex, -1, 1.6 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = night ? 'rgba(232,255,138,0.65)' : '#FFFDF8';
      ctx.beginPath();
      ctx.arc(ex + 0.5, -1.8, 0.7 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Whiskers: 3 lines from (6,3) out to (14,1), (14,3), (14,5).
  ctx.strokeStyle = 'rgba(255,244,220,0.72)';
  ctx.lineWidth = 1;
  for (const dy of [-2, 0, 2]) {
    ctx.beginPath();
    ctx.moveTo(6, 3);
    ctx.lineTo(14, 3 + dy);
    ctx.stroke();
  }
  ctx.restore();
}
