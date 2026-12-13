// Biscuit the cat: ginger, watchful, asleep more often than not.
import { rgba, multiplyLight } from '../core/color-kit.js';

export function drawBiscuit(ctx, x, groundY, opts = {}) {
  const { animTime = 0, mood = 'sit', light = 1, facing = 1 } = opts;
  const fur = multiplyLight('#E08A4A', light);
  const furDark = multiplyLight('#B8662E', light);
  const cream = multiplyLight('#FBF0DC', light);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(facing, 1);
  ctx.fillStyle = 'rgba(10,16,30,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  const tailWave = Math.sin(animTime * (mood === 'excited' ? 6 : 1.8)) * (mood === 'excited' ? 9 : 4);

  if (mood === 'sleep') {
    const breathe = Math.sin(animTime * 1.1) * 1.2;
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, -9 + breathe * 0.3, 27, 12 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(4, -5, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail curled round.
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(2, -8, 25, 0.25 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
    drawCatHead(ctx, 19, -13 + breathe * 0.3, fur, furDark, cream, true, light);
    // Zzz.
    ctx.fillStyle = 'rgba(255,244,220,0.75)';
    for (let i = 0; i < 3; i++) {
      const ph = (animTime * 0.24 + i * 0.33) % 1;
      ctx.font = `600 ${11 + ph * 9}px "WW Condensed", sans-serif`;
      ctx.globalAlpha = 0.8 * (1 - ph);
      ctx.fillText('z', 30 + ph * 12, -26 - ph * 22);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    return;
  }

  // Sitting body.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-2, -17, 17, 19, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(4, -14, 10, 15, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Haunch and front legs.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-11, -8, 11, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(7, -18); ctx.lineTo(8, -2);
  ctx.moveTo(13, -17); ctx.lineTo(14, -2);
  ctx.stroke();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(9, -2, 5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(15, -2, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = rgba(furDark, 0.75);
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-4, -24 + i * 8, 13 - i * 2, Math.PI * 0.95, Math.PI * 1.45);
    ctx.stroke();
  }
  // Tail.
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-30, -8, -27 + tailWave, -26 - Math.abs(tailWave));
  ctx.stroke();
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-28 + tailWave * 0.8, -20 - Math.abs(tailWave) * 0.7);
  ctx.lineTo(-27 + tailWave, -26 - Math.abs(tailWave));
  ctx.stroke();
  drawCatHead(ctx, 7, -40, fur, furDark, cream, false, light, mood);
  ctx.restore();
}

function drawCatHead(ctx, x, y, fur, furDark, cream, asleep, light, mood = 'sit') {
  ctx.save();
  ctx.translate(x, y);
  // Ears.
  for (const side of [-1, 1]) {
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(side * 4, -7);
    ctx.lineTo(side * 11, -17);
    ctx.lineTo(side * 13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = multiplyLight('#F4A3B5', light);
    ctx.beginPath();
    ctx.moveTo(side * 7, -8);
    ctx.lineTo(side * 10.5, -14);
    ctx.lineTo(side * 11.5, -5.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(3, 5, 8.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Forehead stripes.
  ctx.strokeStyle = rgba(furDark, 0.8);
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(dx, -10.5);
    ctx.lineTo(dx, -6.5);
    ctx.stroke();
  }
  if (asleep) {
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 1.8;
    for (const dx of [-4, 6]) {
      ctx.beginPath();
      ctx.arc(dx, -1, 3, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else {
    for (const dx of [-3.5, 6.5]) {
      ctx.fillStyle = '#2E6A44';
      ctx.beginPath();
      ctx.ellipse(dx, -1.5, 2.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141A24';
      ctx.beginPath();
      ctx.ellipse(dx + 0.6, -1.5, 1.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(dx + 1.2, -3, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Nose, mouth, whiskers.
  ctx.fillStyle = '#D86A7A';
  ctx.beginPath();
  ctx.moveTo(2.4, 3.4); ctx.lineTo(6.4, 3.4); ctx.lineTo(4.4, 5.6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8A4A3C';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(2.6, 5.4, 2.2, 0.1 * Math.PI, 0.8 * Math.PI);
  ctx.arc(6.4, 5.4, 2.2, 0.2 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(251,240,220,0.85)';
  ctx.lineWidth = 1.1;
  for (const dy of [-1.5, 0.5, 2.5]) {
    ctx.beginPath();
    ctx.moveTo(8, 4 + dy * 0.6);
    ctx.lineTo(19, 3 + dy * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 4 + dy * 0.6);
    ctx.lineTo(-11, 3 + dy * 1.6);
    ctx.stroke();
  }
  ctx.restore();
}
