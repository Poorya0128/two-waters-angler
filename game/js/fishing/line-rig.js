// Drawing the line, float and lure in the water.
import { WY, depthToY } from '../data/waters.js';
import { rgba, mixHex } from '../core/color-kit.js';
import { tackleById } from '../data/tackle-catalog.js';

export function drawLineAndFloat(ctx, state, pal, animTime) {
  const { rodTip, floatPos, lurePos, lineId, floatId, lureId, phase } = state;
  const line = tackleById(lineId);
  const lineColor = line ? line.color : '#F3EBDD';
  const glow = lineId === 'moonsilk' && pal.light < 0.55;
  ctx.save();
  ctx.lineCap = 'round';
  // Line from rod tip to float, with a gentle sag.
  const sag = phase === 'fighting' ? 4 : 26;
  ctx.strokeStyle = glow ? 'rgba(191,246,255,0.95)' : rgba(mixHex(lineColor, '#2B2118', 0.25), 0.85);
  ctx.lineWidth = phase === 'fighting' ? 1.8 : 1.4;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo(
    (rodTip.x + floatPos.x) / 2,
    Math.max(rodTip.y, floatPos.y) + sag,
    floatPos.x, floatPos.y,
  );
  ctx.stroke();
  // Leader from float down to the lure.
  if (lurePos) {
    ctx.strokeStyle = glow ? 'rgba(191,246,255,0.8)' : 'rgba(240,244,248,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(floatPos.x, floatPos.y + 4);
    ctx.quadraticCurveTo(
      floatPos.x + Math.sin(animTime * 1.3) * 4,
      (floatPos.y + lurePos.y) / 2,
      lurePos.x, lurePos.y,
    );
    ctx.stroke();
    drawLure(ctx, lurePos, lureId, pal, animTime);
  }
  drawFloat(ctx, floatPos, floatId, pal, animTime, state);
  ctx.restore();
}

function drawFloat(ctx, pos, floatId, pal, animTime, state) {
  const night = pal.light < 0.55;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(state.floatTilt || 0);
  // Ripple ring.
  ctx.strokeStyle = 'rgba(255,250,238,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 3, 11 + Math.sin(animTime * 2.4) * 2, 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (floatId === 'feather') {
    ctx.strokeStyle = '#F4E9D2';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -20); ctx.stroke();
    ctx.fillStyle = '#E0475B';
    ctx.beginPath(); ctx.ellipse(0, -22, 3.6, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F5C542';
    ctx.beginPath(); ctx.ellipse(0, 2, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (floatId === 'slider') {
    ctx.fillStyle = '#2FB5A8';
    ctx.beginPath(); ctx.ellipse(0, -2, 5.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E0475B';
    ctx.fillRect(-2, -17, 4, 8);
    ctx.fillStyle = '#FBF5E8';
    ctx.beginPath(); ctx.arc(0, -18, 3, 0, Math.PI * 2); ctx.fill();
  } else if (floatId === 'lantern') {
    if (night) {
      const glow = ctx.createRadialGradient(0, -8, 1, 0, -8, 30);
      glow.addColorStop(0, state.takeFlash ? 'rgba(255,220,130,0.95)' : 'rgba(255,196,107,0.6)');
      glow.addColorStop(1, 'rgba(255,196,107,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-32, -40, 64, 64);
    }
    ctx.fillStyle = '#6B4426';
    ctx.beginPath(); ctx.ellipse(0, 2, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = night ? '#FFC46B' : '#F4E9D2';
    ctx.beginPath(); ctx.roundRect(-5, -14, 10, 13, 3); ctx.fill();
    ctx.strokeStyle = '#3A2C1E';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#3A2C1E';
    ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(0, -20); ctx.lineTo(7, -14); ctx.closePath(); ctx.fill();
  } else {
    // Cork classic.
    ctx.fillStyle = '#E8D9B8';
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C8452C';
    ctx.beginPath(); ctx.ellipse(0, -6, 4.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6B4426';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -15); ctx.stroke();
    ctx.fillStyle = '#F5C542';
    ctx.beginPath(); ctx.arc(0, -16, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawLure(ctx, pos, lureId, pal, animTime) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  const wiggle = Math.sin(animTime * 3.4) * 0.16;
  ctx.rotate(wiggle);
  switch (lureId) {
    case 'worm':
      ctx.strokeStyle = '#C86A7A';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.quadraticCurveTo(-2, -4 + Math.sin(animTime * 5) * 2, 3, 0);
      ctx.quadraticCurveTo(7, 3, 9, -1);
      ctx.stroke();
      break;
    case 'grub':
      ctx.fillStyle = '#D84A3C';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9E2236';
      ctx.lineWidth = 1.4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * 3, -3.4); ctx.lineTo(i * 3, 3.4); ctx.stroke();
      }
      break;
    case 'corn':
    case 'gold': {
      ctx.fillStyle = lureId === 'gold' ? '#F5C542' : '#F2D06B';
      for (const [dx, dy] of [[-4, 0], [0, -3], [4, 0], [0, 3]]) {
        ctx.beginPath(); ctx.ellipse(dx, dy, 3.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (lureId === 'gold') {
        ctx.fillStyle = 'rgba(255,240,180,0.9)';
        ctx.beginPath(); ctx.arc(2, -4, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'bread':
      ctx.fillStyle = '#F7EFDA';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.6, 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'cricket':
      ctx.fillStyle = '#3E5E3A';
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2A4232';
      ctx.lineWidth = 1.6;
      for (const dx of [-3, 0, 3]) {
        ctx.beginPath(); ctx.moveTo(dx, 2); ctx.lineTo(dx - 3, 7); ctx.stroke();
      }
      break;
    case 'spoon':
      ctx.fillStyle = '#D8DEE8';
      ctx.beginPath(); ctx.ellipse(0, 0, 4, 8, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(-1.4, -3, 1.6, 4, 0.5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'plug':
      ctx.fillStyle = '#7EC8F2';
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0475B';
      ctx.beginPath(); ctx.ellipse(6, 0, 3.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#141A24';
      ctx.beginPath(); ctx.arc(6.4, -1, 1.2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'shrimp':
      ctx.strokeStyle = '#F08A6A';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0.4, Math.PI * 1.5);
      ctx.stroke();
      break;
    case 'glow': {
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
      glow.addColorStop(0, 'rgba(160,255,210,0.9)');
      glow.addColorStop(1, 'rgba(127,224,195,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-28, -28, 56, 56);
      ctx.fillStyle = '#BFF6D8';
      ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 6.4, 0.3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default:
      ctx.fillStyle = '#F4E9D2';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function lureY(depthM) {
  return depthToY(depthM);
}
export { WY };
