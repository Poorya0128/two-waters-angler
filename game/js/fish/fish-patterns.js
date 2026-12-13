// Markings clipped inside a fish body (§3.15): bars, spots, scales, stripe, mottled, patches, sheen, glowdots, dark-band.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { rgba, mixHex } from '../core/color-kit.js';

function drawSheen(ctx, sheen, L, H, phase) {
  const shift = sheen.shifting ? Math.sin(phase * 0.4) * L * 0.25 : 0;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(-L * 0.35 + shift, -H * 0.5, L * 0.45 + shift, H * 0.5);
  g.addColorStop(0, rgba(sheen.from, 0));
  g.addColorStop(0.45, rgba(sheen.from, sheen.alpha ?? 0.22));
  g.addColorStop(0.65, rgba(sheen.to, (sheen.alpha ?? 0.22) * 0.85));
  g.addColorStop(1, rgba(sheen.to, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-L * 0.4, -H * 0.7, L * 0.98, H * 1.4);
  ctx.restore();
}

export function paintPattern(ctx, speciesId, look, L, H, spineY, phase = 0, nightFactor = 0, auroraOn = false) {
  const rng = createRandom(hashSeed('pattern', speciesId));
  const pat = look.pattern;
  const xAt = (s) => -0.32 * L + 0.82 * L * s;

  if (pat) {
    if (pat.type === 'bars') {
      const n = pat.count || 6;
      for (let i = 0; i < n; i++) {
        const s = 0.16 + (i / n) * 0.66;
        const x = xAt(s);
        const bw = L * (n > 8 ? 0.022 : 0.036);
        const sy = spineY(s);
        const g = ctx.createLinearGradient(0, sy - H * 0.55, 0, sy + H * 0.42);
        g.addColorStop(0, rgba(pat.color, pat.alpha ?? 0.55));
        g.addColorStop(0.65, rgba(pat.color, (pat.alpha ?? 0.55) * 0.55));
        g.addColorStop(1, rgba(pat.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - bw * 0.6, sy - H * 0.6);
        ctx.quadraticCurveTo(x + bw * 0.2, sy, x - bw * 0.2, sy + H * 0.45);
        ctx.lineTo(x + bw * 0.8, sy + H * 0.45);
        ctx.quadraticCurveTo(x + bw * 1.1, sy, x + bw * 0.6, sy - H * 0.6);
        ctx.closePath();
        ctx.fill();
      }
    } else if (pat.type === 'spots') {
      const n = pat.count || 24;
      const scale = L / 95;
      const maxS = pat.headSpots ? 0.94 : 0.74;
      for (let i = 0; i < n; i++) {
        const s = rng.range(0.05, maxS);
        const x = xAt(s);
        const sy = spineY(s);
        const y = pat.region === 'upper'
          ? sy + rng.range(-H * 0.42, H * 0.04)
          : sy + rng.range(-H * 0.40, H * 0.34);
        const rx = rng.range(pat.rMin || 1.5, pat.rMax || 3.2) * scale * (pat.bean ? 1.4 : 1);
        const ry = rng.range(pat.rMin || 1.5, pat.rMax || 3.2) * scale * (pat.bean ? 0.72 : 0.9);
        ctx.fillStyle = rgba(pat.color, pat.alpha ?? 0.75);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, pat.bean ? rng.range(-0.25, 0.25) : 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pat.type === 'scales') {
      const rows = pat.rows || 6;
      const cols = pat.cols || 12;
      const rScale = (0.64 * L) / cols * 0.62;
      ctx.lineWidth = Math.max(0.9, L / 88);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const s = 0.06 + ((c + (r % 2) * 0.5) / cols) * 0.66;
          const x = xAt(s);
          const y = spineY(s) + (-0.32 + (r / Math.max(1, rows - 1)) * 0.64) * H;
          ctx.strokeStyle = rgba(pat.color, pat.alpha ?? 0.4);
          ctx.beginPath();
          ctx.arc(x, y, rScale, -0.45 * Math.PI, 0.45 * Math.PI);
          ctx.stroke();
          if (pat.highlight) {
            ctx.strokeStyle = rgba(pat.highlight, (pat.alpha ?? 0.4) * 0.7);
            ctx.beginPath();
            ctx.arc(x - rScale * 0.22, y, rScale * 0.85, -0.35 * Math.PI, 0.35 * Math.PI);
            ctx.stroke();
          }
        }
      }
    } else if (pat.type === 'stripe') {
      ctx.beginPath();
      const sy0 = spineY(0);
      ctx.moveTo(xAt(0), sy0 + (pat.yFrac - pat.thick * 0.5) * H);
      for (let i = 1; i <= 10; i++) {
        const s = i / 10;
        ctx.lineTo(xAt(s), spineY(s) + (pat.yFrac - pat.thick * 0.5) * H);
      }
      for (let i = 10; i >= 0; i--) {
        const s = i / 10;
        ctx.lineTo(xAt(s), spineY(s) + (pat.yFrac + pat.thick * 0.5) * H);
      }
      ctx.closePath();
      ctx.fillStyle = rgba(pat.color, pat.alpha ?? 0.75);
      ctx.fill();
    } else if (pat.type === 'mottled') {
      const n = pat.count || 14;
      for (let i = 0; i < n; i++) {
        const s = rng.range(0.06, 0.88);
        const x = xAt(s);
        const y = spineY(s) + rng.range(-H * 0.38, H * 0.32);
        const r = rng.range(L * 0.035, L * 0.085);
        const grad = ctx.createRadialGradient(x, y, 0.5, x, y, r);
        grad.addColorStop(0, rgba(pat.color, pat.alpha ?? 0.45));
        grad.addColorStop(1, rgba(pat.color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.25, r * 0.85, rng.range(-0.4, 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pat.type === 'patches') {
      for (let i = 0; i < (pat.count || 5); i++) {
        const s = rng.range(0.12, 0.82);
        const x = xAt(s);
        const y = spineY(s) + rng.range(-H * 0.32, H * 0.16);
        const rx = rng.range(L * 0.05, L * 0.11);
        const ry = rng.range(H * 0.16, H * 0.34);
        ctx.fillStyle = rgba(pat.color, 0.90);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, rng.range(-0.5, 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < (pat.darkCount || 0); i++) {
        const s = rng.range(0.18, 0.78);
        const x = xAt(s);
        const y = spineY(s) + rng.range(-H * 0.28, H * 0.1);
        ctx.fillStyle = rgba(pat.darkColor, 0.86);
        ctx.beginPath();
        ctx.ellipse(x, y, rng.range(L * 0.025, L * 0.045), rng.range(H * 0.08, H * 0.16), rng.range(-0.4, 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pat.type === 'sheen') {
      drawSheen(ctx, pat, L, H, phase);
    } else if (pat.type === 'dark-band') {
      ctx.fillStyle = rgba(pat.color, pat.alpha ?? 0.7);
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const s = 0.04 + (i / 14) * 0.78;
        const x = xAt(s);
        const y = spineY(s) - H * (0.08 + rng.range(-0.05, 0.06));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = 14; i >= 0; i--) {
        const s = 0.04 + (i / 14) * 0.78;
        const x = xAt(s);
        const y = spineY(s) + H * (0.08 + rng.range(-0.05, 0.06));
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (pat.type === 'glowdots') {
      const cycleColors = ['#5CFFB0', '#3FD6E0', '#9A7BFF'];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < (pat.count || 14); i++) {
        const s = rng.range(0.06, 0.82);
        const x = xAt(s);
        const y = spineY(s) + rng.range(-H * 0.42, H * 0.34);
        const col = look.auroraCycle && auroraOn
          ? cycleColors[(i + Math.floor(phase * 0.4)) % 3]
          : pat.color;
        const r = rng.range(1.6, 3.2) * (L / 105);
        const boost = 0.55 + 0.45 * nightFactor;
        const g = ctx.createRadialGradient(x, y, 0.2, x, y, r * 2.8);
        g.addColorStop(0, rgba(col, 0.9 * boost));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba('#E8FFFA', 0.92 * boost);
        ctx.beginPath();
        ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  if (look.extraSheen) drawSheen(ctx, look.extraSheen, L, H, phase);

  // Ice Smelt lateral glowdots.
  if (look.glowDots) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const boost = 0.3 + 0.7 * nightFactor;
    for (let i = 0; i < look.glowDots.count; i++) {
      const s = 0.14 + (i / Math.max(1, look.glowDots.count - 1)) * 0.58;
      const x = xAt(s);
      const y = spineY(s);
      const r = Math.max(1.2, L * 0.025);
      ctx.fillStyle = rgba(look.glowDots.color, 0.75 * boost);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Old Gilt-Jaw moss patches & battle scar.
  if (look.mossBlobs) {
    for (let i = 0; i < look.mossBlobs.count; i++) {
      const s = 0.2 + i * 0.16;
      const x = xAt(s);
      const y = spineY(s) - H * rng.range(0.36, 0.48);
      ctx.fillStyle = rgba(look.mossBlobs.color, 0.88);
      ctx.beginPath();
      ctx.ellipse(x, y, L * 0.036, H * 0.08, rng.range(-0.3, 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (look.scar) {
    ctx.strokeStyle = rgba('#FFF1D0', 0.65);
    ctx.lineWidth = Math.max(1.2, L / 85);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xAt(0.46), spineY(0.46) - H * 0.18);
    ctx.quadraticCurveTo(xAt(0.55), spineY(0.55) - H * 0.06, xAt(0.62), spineY(0.62) + H * 0.12);
    ctx.stroke();
  }

  // Lilypad Sunfish wavy cheek lines and ear-flap spot.
  if (look.cheekLines) {
    ctx.strokeStyle = rgba(look.cheekLines, 0.8);
    ctx.lineWidth = Math.max(1, L / 70);
    for (let i = 0; i < 2; i++) {
      const sy = spineY(0.82);
      ctx.beginPath();
      ctx.moveTo(xAt(0.76), sy + (0.04 + i * 0.08) * H);
      ctx.quadraticCurveTo(xAt(0.84), sy + (0.01 + i * 0.08) * H, xAt(0.92), sy + (0.06 + i * 0.08) * H);
      ctx.stroke();
    }
  }
  if (look.earFlap) {
    const ex = xAt(0.70);
    const ey = spineY(0.70) - H * 0.08;
    const r = Math.max(2.2, H * 0.09);
    ctx.fillStyle = look.earFlap.rim;
    ctx.beginPath(); ctx.ellipse(ex - r * 0.25, ey, r * 1.15, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = look.earFlap.fill;
    ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.92, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Lateral line from gill to peduncle (§3.15).
  ctx.strokeStyle = rgba(mixHex(look.side, '#FFFDF6', 0.2), 0.35);
  ctx.lineWidth = Math.max(0.9, L / 85);
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const s = 0.04 + (i / 10) * 0.68;
    const x = xAt(s);
    const y = spineY(s) - 0.05 * H;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Soft dorsal highlight ellipse (§3.15).
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(xAt(0.56), spineY(0.56) - H * 0.25, L * 0.24, H * 0.13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,252,240,0.10)';
  ctx.fill();
  ctx.restore();
}
