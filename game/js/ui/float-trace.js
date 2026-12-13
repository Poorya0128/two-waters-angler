// The float trace: last six seconds of float movement with the gold take band.
import { canvasFont } from '../core/font-loader.js';

export function drawFloatTrace(canvas, reader, session, animTime) {
  const ctx = canvas.getContext('2d');
  const W = 288;
  const H = 56;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const midY = 24;
  // Gold take band.
  if (session.phase === 'take') {
    ctx.fillStyle = 'rgba(245,197,66,0.3)';
    ctx.fillRect(0, 6, W, H - 12);
    ctx.strokeStyle = '#E0A030';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(1, 6, W - 2, H - 12);
  }
  ctx.strokeStyle = 'rgba(107,86,66,0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(W, midY);
  ctx.stroke();
  ctx.setLineDash([]);
  const history = reader.history;
  if (history.length > 1) {
    ctx.strokeStyle = session.phase === 'take' ? '#B8761F' : '#17837A';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    history.forEach((point, i) => {
      const x = W - ((animTime - point.t) / 6) * W;
      const y = midY + Math.max(-20, Math.min(24, point.dy * 0.85));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    const last = history[history.length - 1];
    ctx.fillStyle = '#E0475B';
    ctx.beginPath();
    ctx.arc(W - 2, midY + Math.max(-20, Math.min(24, last.dy * 0.85)), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6B5642';
  ctx.font = canvasFont('condensed', 800, 13);
  ctx.textAlign = 'left';
  ctx.fillText(session.phase === 'take' ? 'TAKE!' : 'float', 6, 15);
}
