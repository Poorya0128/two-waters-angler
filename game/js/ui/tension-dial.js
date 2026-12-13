// Tension dial (288x116): semicircle gauge, zone colours, tremor >85%, overload pulse, pull readout (§4.4).
import { canvasFont } from '../core/font-loader.js';
import { clamp } from '../core/math-kit.js';

export function drawTensionDial(canvas, readout, animTime = 0, reduceMotion = false) {
  const ctx = canvas.getContext('2d');
  const W = 288;
  const H = 116;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const cx = 144;
  const cy = 104;
  const r = 82;
  const angleFor = (t) => Math.PI * (1 - clamp(t, 0, 1.15) / 1.15);

  const bands = [
    [0, 0.10, '#6FB7FF'],
    [0.10, 0.30, '#A9D8B8'],
    [0.30, 0.85, '#45B56A'],
    [0.85, 1.00, '#F2A93B'],
    [1.00, 1.15, '#9E2236'],
  ];
  ctx.lineCap = 'butt';
  for (const [from, to, color] of bands) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    ctx.beginPath();
    const steps = 20;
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

  // Overload red outer pulse ring.
  if (readout.overload > 0) {
    const pulse = reduceMotion ? 0.7 : 0.45 + 0.4 * Math.sin(animTime * 14);
    ctx.strokeStyle = `rgba(224,71,91,${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, Math.PI, 0);
    ctx.stroke();
  }

  // Tick marks every 10% (0..100%).
  ctx.strokeStyle = 'rgba(107,86,66,0.6)';
  ctx.lineWidth = 1;
  for (let pct = 0; pct <= 10; pct++) {
    const t = pct * 0.1;
    const a = angleFor(t);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 8), cy - Math.sin(a) * (r - 8));
    ctx.lineTo(cx + Math.cos(a) * (r + 8), cy - Math.sin(a) * (r + 8));
    ctx.stroke();
  }

  // SLACK and SNAP labels cleanly at arc bases.
  ctx.fillStyle = '#6B5642';
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'right';
  ctx.fillText('SLACK', cx - r - 12, cy + 4);
  ctx.textAlign = 'left';
  ctx.fillText('SNAP', cx + r + 12, cy + 4);

  // Needle: full pointer across inner text keeps center readout cleanly readable, outer tip solid.
  const tremor = readout.tension > 0.85 && !reduceMotion
    ? Math.sin(animTime * 48) * (1.5 * Math.PI / 180)
    : 0;
  const a = angleFor(readout.tension) + tremor;
  const tx0 = cx + Math.cos(a) * (r - 18);
  const ty0 = cy - Math.sin(a) * (r - 18);
  const nx = cx + Math.cos(a) * (r + 5);
  const ny = cy - Math.sin(a) * (r + 5);
  ctx.strokeStyle = 'rgba(43,33,24,0.22)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(tx0, ty0);
  ctx.stroke();

  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(tx0, ty0);
  ctx.lineTo(nx, ny);
  ctx.stroke();

  ctx.fillStyle = '#2B2118';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0A030';
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();

  // Centred percent and pull labels clear of arc and needle hub.
  const shownPct = Math.min(120, Math.round(readout.tension * 100));
  const pctColor = readout.tension < 0.10 ? '#1E5B9C'
    : readout.tension < 0.30 ? '#3E7A56'
    : readout.tension <= 0.85 ? '#267A44'
    : '#B83324';
  ctx.fillStyle = pctColor;
  ctx.font = canvasFont('condensed', 800, 28);
  ctx.textAlign = 'center';
  ctx.fillText(`${shownPct}%`, cx, 66);

  ctx.fillStyle = '#6B5642';
  ctx.font = canvasFont('condensed', 600, 13);
  ctx.fillText(`PULL ${readout.pullLb.toFixed(1)} lb / LINE ${readout.lineLb} lb`, cx, 86);
}
