// The Float's Hand (288x56): last 5s trace, shaded gold take window, TAKE flag, strike tick & labels (§4.4).
import { canvasFont } from '../core/font-loader.js';

export function drawFloatTrace(canvas, reader, session, animTime) {
  const ctx = canvas.getContext('2d');
  const W = 288;
  const H = 56;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const midY = 28;
  const spanSec = 5;

  // Shaded take window band during take / fighting / showcase (§4.4).
  const hasTakeBand = session.phase === 'take' || session.phase === 'fighting' || session.phase === 'card';
  if (hasTakeBand) {
    const bandRight = session.phase === 'take' ? W - 6 : W * 0.82;
    const bandW = Math.min(92, Math.max(46, (session.window || 0.9) * 55));
    const bandLeft = Math.max(12, bandRight - bandW);
    ctx.fillStyle = 'rgba(245,197,66,0.22)';
    ctx.fillRect(bandLeft, 2, bandRight - bandLeft, H - 4);
    ctx.strokeStyle = 'rgba(224,160,48,0.60)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bandLeft, 2); ctx.lineTo(bandLeft, H - 2);
    ctx.moveTo(bandRight, 2); ctx.lineTo(bandRight, H - 2);
    ctx.stroke();

    ctx.fillStyle = '#9C6B12';
    ctx.font = canvasFont('condensed', 800, 13);
    ctx.textAlign = 'left';
    ctx.fillText('TAKE', bandLeft + 4, 14);

    // Strike tick line if struck.
    if (session.lastStrike && (session.phase === 'fighting' || session.phase === 'card')) {
      const frac = Math.max(0.08, Math.min(0.92, session.lastStrike.frac ?? 0.25));
      const strikeX = bandLeft + frac * (bandRight - bandLeft);
      const isClean = session.lastStrike.result === 'clean';
      const isTooSoon = session.lastStrike.result === 'too-soon';
      ctx.strokeStyle = isClean ? '#17837A' : isTooSoon ? '#E0475B' : '#2B2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(strikeX, 2);
      ctx.lineTo(strikeX, H - 2);
      ctx.stroke();
    }
  }

  // Dashed midline.
  ctx.strokeStyle = 'rgba(107,86,66,0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(W, midY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plot trace history (1 px float offset = 1.6 px on graph, newest on right).
  const history = reader.history || [];
  if (history.length > 1) {
    const tEnd = history[history.length - 1].t;
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let tapX = null;
    history.forEach((point, i) => {
      const x = W - ((tEnd - point.t) / spanSec) * W;
      const y = midY + Math.max(-22, Math.min(24, point.dy * 1.1));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      if (tapX === null && Math.abs(point.dy) > 2.2 && point.phase !== 'take') tapX = x;
    });
    ctx.stroke();

    if (tapX !== null && tapX > 18 && tapX < W - 70) {
      ctx.fillStyle = '#6B5642';
      ctx.font = canvasFont('condensed', 600, 13);
      ctx.textAlign = 'center';
      ctx.fillText('tap', tapX, 14);
    }

    const last = history[history.length - 1];
    ctx.fillStyle = '#E0475B';
    ctx.beginPath();
    ctx.arc(W - 3, midY + Math.max(-22, Math.min(24, last.dy * 1.1)), 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
