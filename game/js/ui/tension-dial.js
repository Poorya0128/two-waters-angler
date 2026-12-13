// The tension dial: needle, sweet band, drag point and pull in pounds.
import { canvasFont } from '../core/font-loader.js';
import { clamp } from '../core/math-kit.js';

export function drawTensionDial(canvas, readout) {
  const ctx = canvas.getContext('2d');
  const W = 288;
  const H = 116;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  const cy = 96;
  const r = 78;
  const angleFor = (t) => Math.PI * (1 - clamp(t, 0, 1.08) / 1.08);
  const bands = [
    [0, 0.18, '#6FB7FF'], [0.18, 0.35, '#A9D8B8'], [0.35, 0.85, '#45B56A'],
    [0.85, 1.0, '#F2A93B'], [1.0, 1.08, '#E5533D'],
  ];
  ctx.lineCap = 'butt';
  for (const [from, to, color] of bands) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 17;
    ctx.beginPath();
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = from + ((to - from) * i) / steps;
      const a = angleFor(t);
      const x = cx + Math.cos(a) * r;
      const y = cy - Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Tick labels.
  ctx.fillStyle = '#6B5642';
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textAlign = 'center';
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const a = angleFor(t);
    const x = cx + Math.cos(a) * (r + 15);
    const y = cy - Math.sin(a) * (r + 15) + 4;
    ctx.fillText(`${Math.round(t * 100)}`, x, y);
  }
  // Needle.
  const a = angleFor(readout.tension);
  const nx = cx + Math.cos(a) * (r - 6);
  const ny = cy - Math.sin(a) * (r - 6);
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(nx, ny);
  ctx.stroke();
  ctx.fillStyle = '#2B2118';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F5C542';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Readout text.
  ctx.fillStyle = '#2B2118';
  ctx.font = canvasFont('condensed', 800, 24);
  ctx.fillText(`${Math.round(readout.tension * 100)}%`, cx, cy - 24);
  ctx.font = canvasFont('condensed', 800, 14);
  ctx.fillStyle = '#6B5642';
  ctx.fillText(`PULL ${readout.pullLb.toFixed(1)} / LINE ${readout.lineLb} lb`, cx, cy - 6);
}
