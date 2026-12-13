// Rod bend geometry, line tension colours, all 4 floats and all 10 lures (§3.14).
import { WY, depthToY } from '../data/waters.js';
import { rgba, mixHex } from '../core/color-kit.js';
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function lineCurve(from, to, sagPx) {
  return {
    x: (from.x + to.x) * 0.5,
    y: Math.max(from.y, to.y) + sagPx,
  };
}

export function tensionColor(T, baseHex) {
  if (T < 0.30) return baseHex;
  if (T <= 0.85) return mixHex(baseHex, '#FFD27A', (T - 0.30) / 0.55);
  return mixHex('#FFD27A', '#FF5A4E', clamp((T - 0.85) / 0.15, 0, 1));
}

export function drawLineAndFloat(ctx, state, pal, animTime) {
  const {
    rodTip, floatPos, lurePos, fishPos, lineId, floatId, lureId,
    phase, tension = 0, tautness = 0.2, vibOffset = 0, part = 'all',
  } = state;
  const line = tackleById(lineId);
  const baseHex = line ? line.color : '#F3EBDD';
  const baseAlpha = lineId === 'fluoro-ghost' ? 0.55 : 0.90;
  const glow = lineId === 'moonsilk' && pal.light < 0.55;
  const col = phase === 'fighting' ? tensionColor(tension, baseHex) : mixHex(baseHex, '#2B2118', 0.15);
  const lw = tension > 0.85 ? 2.0 : 1.4;
  const vib = tension > 0.85 ? vibOffset : 0;

  ctx.save();
  ctx.lineCap = 'round';

  if (phase === 'fighting' && fishPos) {
    // Fighting: float is hidden; line runs from rod tip to the fish's mouth with sag 40*(1-T).
    const sag = 40 * (1 - clamp(tension, 0, 1));
    const ctrl = {
      x: (rodTip.x + fishPos.x) * 0.5,
      y: (rodTip.y + fishPos.y) * 0.5 + sag + vib,
    };
    const crossT = clamp((WY - rodTip.y) / Math.max(1, fishPos.y - rodTip.y), 0.1, 0.9);
    const crossX = (1 - crossT) * (1 - crossT) * rodTip.x + 2 * (1 - crossT) * crossT * ctrl.x + crossT * crossT * fishPos.x;

    if (part === 'underwater' || part === 'all') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, WY, 960, 664 - WY);
      ctx.clip();
      if (glow) {
        ctx.strokeStyle = 'rgba(191,246,255,0.28)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, fishPos.x, fishPos.y); ctx.stroke();
      }
      ctx.strokeStyle = rgba(col, baseAlpha * 0.70);
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, fishPos.x, fishPos.y); ctx.stroke();
      ctx.restore();
    }
    if (part === 'above' || part === 'all') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 960, WY + 4);
      ctx.clip();
      if (glow) {
        ctx.strokeStyle = 'rgba(191,246,255,0.30)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, fishPos.x, fishPos.y); ctx.stroke();
      }
      ctx.strokeStyle = rgba(col, baseAlpha);
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, fishPos.x, fishPos.y); ctx.stroke();
      ctx.restore();
      // Small V wake where line crosses surface (§3.14).
      ctx.strokeStyle = 'rgba(244,249,255,0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(crossX - 6, WY + 3); ctx.lineTo(crossX, WY - 1); ctx.lineTo(crossX + 6, WY + 3);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Non-fighting phases: line from rodTip to floatPos + vertical drop to lurePos.
  const sag = phase === 'flight' ? 12 : 50 * (1 - tautness);
  const ctrl = lineCurve(rodTip, floatPos, sag);

  if ((part === 'underwater' || part === 'all') && lurePos) {
    ctx.strokeStyle = glow ? 'rgba(191,246,255,0.65)' : rgba(col, baseAlpha * 0.70);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(floatPos.x, floatPos.y + 4);
    ctx.lineTo(lurePos.x, lurePos.y);
    ctx.stroke();
    drawLure(ctx, lurePos, lureId, pal, animTime);
  }
  if (part === 'surface' || part === 'all') {
    if (phase !== 'flight') {
      drawFloat(ctx, floatPos, floatId, pal, animTime, state);
    } else {
      drawLure(ctx, floatPos, lureId, pal, animTime);
    }
  }
  if (part === 'above' || part === 'all') {
    if (glow) {
      ctx.strokeStyle = 'rgba(191,246,255,0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, floatPos.x, floatPos.y); ctx.stroke();
    }
    ctx.strokeStyle = rgba(col, baseAlpha);
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, floatPos.x, floatPos.y); ctx.stroke();
  }
  ctx.restore();
}

export function drawFloat(ctx, pos, floatId, pal, animTime, state = {}) {
  const night = pal.light < 0.55;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(state.floatTilt || 0);

  // Ripple ring on surface.
  ctx.strokeStyle = 'rgba(244,249,255,0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 2, 10 + Math.sin(animTime * 2.4) * 2, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (floatId === 'feather') {
    // Slim 5x18 teardrop: bottom cream, top gold, 3 white feather strokes on top (§3.14).
    ctx.fillStyle = '#F4F1EA';
    ctx.beginPath(); ctx.ellipse(0, 3, 2.6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2C14E';
    ctx.beginPath(); ctx.ellipse(0, -4, 2.4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFDF8';
    ctx.lineWidth = 1.2;
    for (const dx of [-2.2, 0, 2.2]) {
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(dx * 0.7, -15, dx, -18); ctx.stroke();
    }
  } else if (floatId === 'slider') {
    // Long 6x20 body: orange top, green middle band, black stem.
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -14); ctx.stroke();
    ctx.fillStyle = '#FF6A3D';
    ctx.beginPath(); ctx.ellipse(0, -5, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#45B56A';
    ctx.fillRect(-3, -6, 6, 4);
  } else if (floatId === 'lantern') {
    // Tiny lantern 8x10 brass frame + warm glass, glows at night, flashes on take.
    if (night) {
      const r = state.takeFlash ? 70 : 40;
      const glow = ctx.createRadialGradient(0, -4, 1, 0, -4, r);
      glow.addColorStop(0, state.takeFlash ? 'rgba(255,220,145,0.85)' : 'rgba(255,211,138,0.50)');
      glow.addColorStop(1, 'rgba(255,211,138,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -4, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = night ? '#FFD38A' : '#F4E9D2';
    ctx.strokeStyle = '#C9A04A';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-4, -9, 8, 10, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3A2C1E';
    ctx.beginPath(); ctx.moveTo(-5.5, -9); ctx.lineTo(0, -14); ctx.lineTo(5.5, -9); ctx.closePath(); ctx.fill();
  } else {
    // Cork Classic: r=6.5 ball, top red #E8443A, bottom cream #F4F1EA, dark middle band, 2x7 stem with red tip.
    ctx.fillStyle = '#F4F1EA';
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#E8443A';
    ctx.beginPath(); ctx.arc(0, 0, 6.5, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2B2118';
    ctx.fillRect(-6.5, -1, 13, 1.8);
    ctx.fillRect(-1, -13, 2, 7);
    ctx.fillStyle = '#E8443A';
    ctx.beginPath(); ctx.arc(0, -13, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(-2.2, -3, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawLure(ctx, pos, lureId, pal, animTime) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  const sinking = lureId !== 'cricket';
  if (sinking) {
    ctx.fillStyle = '#6A7280';
    ctx.beginPath(); ctx.arc(0, -6, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Tiny J-hook
  ctx.strokeStyle = '#C9D3E6';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -3); ctx.lineTo(0, 5); ctx.arc(-2.5, 5, 2.5, 0, Math.PI);
  ctx.stroke();

  const wiggle = Math.sin(animTime * 3.4) * 0.14;
  ctx.rotate(wiggle);
  switch (lureId) {
    case 'worm':
      ctx.strokeStyle = '#C9756A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.quadraticCurveTo(-2, -3 + Math.sin(animTime * 5) * 1.5, 3, 1);
      ctx.quadraticCurveTo(7, 4, 9, 0);
      ctx.stroke();
      break;
    case 'grub':
      ctx.fillStyle = '#D9544D';
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.6, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9E2236'; ctx.lineWidth = 1.2;
      for (const sx of [-2.5, 0, 2.5]) {
        ctx.beginPath(); ctx.moveTo(sx, -3); ctx.lineTo(sx, 3); ctx.stroke();
      }
      break;
    case 'corn':
    case 'gold':
      ctx.fillStyle = '#FFD45A';
      for (const [dx, dy] of [[-3.5, 0], [0, -2.8], [3.5, 0], [0, 2.8]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      if (lureId === 'gold') {
        ctx.fillStyle = 'rgba(255,250,210,0.95)';
        ctx.beginPath(); ctx.arc(2.5, -3.5, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'bread':
      ctx.fillStyle = '#F4ECD8';
      ctx.beginPath(); ctx.ellipse(0, 0, 6.2, 4.2, 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'cricket':
      ctx.fillStyle = '#6B4426';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4A2E1A'; ctx.lineWidth = 1.2;
      for (const dx of [-3, 0, 3]) {
        ctx.beginPath(); ctx.moveTo(dx, 2); ctx.lineTo(dx - 3, 6.5); ctx.stroke();
      }
      break;
    case 'spoon':
      ctx.fillStyle = '#D8DEE8';
      ctx.beginPath(); ctx.ellipse(0, 0, 3.8, 7.2, 0.4, 0, Math.PI * 2); ctx.fill();
      if (Math.sin(animTime * 9) > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.ellipse(-1.2, -2.2, 1.4, 3.4, 0.4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'plug':
      ctx.fillStyle = '#DCE4EC';
      ctx.beginPath(); ctx.ellipse(0, 1, 7.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4FA3D9';
      ctx.beginPath(); ctx.ellipse(0, -1, 7.5, 2.2, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14161C';
      ctx.beginPath(); ctx.arc(4.8, -0.5, 1.1, 0, Math.PI * 2); ctx.fill();
      break;
    case 'shrimp':
      ctx.strokeStyle = '#F29B8B';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(0, 0, 5.2, 0.4, Math.PI * 1.5); ctx.stroke();
      break;
    case 'glow': {
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
      g.addColorStop(0, 'rgba(127,255,208,0.9)');
      g.addColorStop(1, 'rgba(127,255,208,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7FFFD0';
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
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
