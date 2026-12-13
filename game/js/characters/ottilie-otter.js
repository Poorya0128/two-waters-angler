// Ottilie Brambleby, the otter who keeps The Bent Hook.
import { rgba, multiplyLight } from '../core/color-kit.js';

export function drawOttilie(ctx, x, groundY, opts = {}) {
  const { animTime = 0, light = 1, scale = 1, mood = 'welcome' } = opts;
  const fur = multiplyLight('#7A5A42', light);
  const furDark = multiplyLight('#5E4430', light);
  const cream = multiplyLight('#F0E2C8', light);
  const bob = Math.sin(animTime * 1.6) * 1.6;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(10,16,30,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail sweeping behind.
  const tailWave = Math.sin(animTime * 1.3) * 5;
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.quadraticCurveTo(-52, -8 + tailWave, -74, -26 + tailWave);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-62, -18 + tailWave);
  ctx.quadraticCurveTo(-72, -22 + tailWave, -76, -28 + tailWave);
  ctx.stroke();
  // Body with apron.
  const bodyGrad = ctx.createLinearGradient(-24, -96, 26, 0);
  bodyGrad.addColorStop(0, multiplyLight('#8F6E52', light));
  bodyGrad.addColorStop(1, furDark);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -48 + bob * 0.3, 27, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(5, -40 + bob * 0.3, 18, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  // Apron.
  ctx.fillStyle = multiplyLight('#2E7A72', light);
  ctx.beginPath();
  ctx.moveTo(-14, -66 + bob * 0.3);
  ctx.quadraticCurveTo(6, -72 + bob * 0.3, 22, -62 + bob * 0.3);
  ctx.quadraticCurveTo(26, -26, 20, -6);
  ctx.quadraticCurveTo(2, 0, -16, -6);
  ctx.quadraticCurveTo(-20, -36, -14, -66 + bob * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba(multiplyLight('#1F5A54', light), 0.9);
  ctx.beginPath();
  ctx.roundRect(-4, -30, 20, 16, 3);
  ctx.fill();
  ctx.strokeStyle = multiplyLight('#F5C542', light);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-14, -64 + bob * 0.3);
  ctx.quadraticCurveTo(4, -70 + bob * 0.3, 22, -60 + bob * 0.3);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.ellipse(-13, -2, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(15, -2, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one waving, one holding a mug.
  const wave = Math.sin(animTime * 3.2) * 0.28;
  ctx.strokeStyle = fur;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(20, -72 + bob * 0.3);
  ctx.quadraticCurveTo(40, -84, 44 + Math.sin(wave) * 10, -108 + Math.cos(wave) * 4);
  ctx.stroke();
  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.ellipse(45 + Math.sin(wave) * 11, -111 + Math.cos(wave) * 4, 7, 8.5, wave, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-20, -70 + bob * 0.3);
  ctx.quadraticCurveTo(-36, -52, -30, -34);
  ctx.stroke();
  // Mug with steam.
  ctx.fillStyle = multiplyLight('#C8452C', light);
  ctx.beginPath();
  ctx.roundRect(-40, -40, 17, 15, 3);
  ctx.fill();
  ctx.strokeStyle = multiplyLight('#9E3320', light);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-22, -32, 5.5, -1.2, 1.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(251,245,232,0.75)';
  ctx.lineWidth = 2;
  for (const dx of [-35, -29]) {
    ctx.beginPath();
    ctx.moveTo(dx, -43);
    ctx.quadraticCurveTo(dx + Math.sin(animTime * 2.4 + dx) * 3, -52, dx, -60);
    ctx.stroke();
  }
  // Head.
  const headY = -112 + bob;
  for (const side of [-1, 1]) {
    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.ellipse(side * 17, headY - 12, 7.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = multiplyLight('#F4A3B5', light);
    ctx.beginPath();
    ctx.ellipse(side * 17, headY - 12, 3.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, headY, 24, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(2, headY + 8, 15.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Spectacles.
  ctx.strokeStyle = multiplyLight('#C9A04A', light);
  ctx.lineWidth = 2.2;
  for (const dx of [-9, 10]) {
    ctx.beginPath();
    ctx.arc(dx, headY - 3, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-1, headY - 4);
  ctx.lineTo(2, headY - 4);
  ctx.stroke();
  // Eyes.
  const blink = (animTime % 3.8) > 3.66;
  for (const dx of [-9, 10]) {
    if (blink) {
      ctx.strokeStyle = '#2B2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx - 3.4, headY - 3);
      ctx.lineTo(dx + 3.4, headY - 3);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2B2118';
      ctx.beginPath();
      ctx.ellipse(dx + 1, headY - 3, 2.6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(dx + 2, headY - 4.4, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Nose, smile, whiskers.
  ctx.fillStyle = '#4A3226';
  ctx.beginPath();
  ctx.ellipse(2, headY + 4, 5.4, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6B4A34';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(2, headY + 8, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(251,240,220,0.8)';
  ctx.lineWidth = 1.2;
  for (const dy of [-2, 1, 4]) {
    ctx.beginPath();
    ctx.moveTo(10, headY + 6 + dy * 0.7);
    ctx.lineTo(27, headY + 4 + dy * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, headY + 6 + dy * 0.7);
    ctx.lineTo(-23, headY + 4 + dy * 1.8);
    ctx.stroke();
  }
  // Shawl over the shoulders.
  ctx.strokeStyle = multiplyLight('#8A5CC9', light);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, headY + 20, 21, 0.25 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();
  ctx.restore();
}
