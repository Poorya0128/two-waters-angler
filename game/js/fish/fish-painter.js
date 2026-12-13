// Draws any of the 24 fish from its archetype, look and a spine bend.
import { ARCHETYPES } from './fish-archetypes.js';
import { FISH_LOOKS } from './fish-looks.js';
import { paintPattern } from './fish-patterns.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { clamp } from '../core/math-kit.js';

export function fishLengthPx(weightLb, species) {
  const t = clamp((weightLb - species.weightMin) / (species.weightMax - species.weightMin), 0, 1);
  return 46 + 74 * Math.pow(t, 0.62);
}

export function drawFish(ctx, species, opts = {}) {
  const arch = ARCHETYPES[species.archetype];
  const look = FISH_LOOKS[species.id];
  const L = opts.lengthPx || 90;
  const D = L * arch.depth;
  const facing = opts.facing || 1;
  const bend = opts.bend || 0;
  const light = opts.light ?? 1;
  const alpha = opts.alpha ?? 1;
  const mood = opts.mood || 'swim';
  const tailSwing = Math.sin(bend) * L * 0.10;
  const headSwing = Math.sin(bend - 0.9) * L * 0.02;

  ctx.save();
  ctx.translate(opts.x || 0, opts.y || 0);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.scale(facing, 1);
  ctx.globalAlpha *= alpha;

  const back = multiplyLight(look.back, light);
  const side = multiplyLight(look.side, light);
  const belly = multiplyLight(look.belly, light);
  const fin = multiplyLight(look.fin, light);

  // Spine points from tail to head.
  const spine = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const x = -L / 2 + t * L;
    const y = Math.sin(bend - t * 2.4) * L * 0.045 * (1 - t * 0.55) + headSwing * t;
    spine.push({ x, y, t });
  }
  const depthAt = (t) => {
    const headT = 1 - arch.head;
    let d;
    if (t < 0.12) d = 0.34 + t * 3.4;
    else if (t < headT) d = 0.78 + Math.sin(((t - 0.12) / (headT - 0.12)) * Math.PI) * 0.24;
    else d = 1 - ((t - headT) / arch.head) * (arch.snout === 'duck' ? 0.62 : 0.45);
    return D * clamp(d, 0.18, 1.05);
  };
  const bodyPath = () => {
    ctx.beginPath();
    spine.forEach((p, i) => {
      const y = p.y - depthAt(p.t) / 2;
      if (i === 0) ctx.moveTo(p.x, y);
      else ctx.lineTo(p.x, y);
    });
    for (let i = spine.length - 1; i >= 0; i--) {
      const p = spine[i];
      ctx.lineTo(p.x, p.y + depthAt(p.t) / 2);
    }
    ctx.closePath();
  };

  // Tail fin.
  const tailBase = spine[0];
  const tailLen = L * (arch.tail === 'point' ? 0.2 : 0.24);
  ctx.fillStyle = rgba(fin, 0.88);
  ctx.beginPath();
  if (arch.tail === 'fork') {
    ctx.moveTo(tailBase.x + 2, tailBase.y);
    ctx.quadraticCurveTo(tailBase.x - tailLen * 0.7, tailBase.y - D * 0.34 + tailSwing, tailBase.x - tailLen, tailBase.y - D * 0.42 + tailSwing);
    ctx.quadraticCurveTo(tailBase.x - tailLen * 0.55, tailBase.y + tailSwing * 0.6, tailBase.x - tailLen, tailBase.y + D * 0.42 + tailSwing);
    ctx.quadraticCurveTo(tailBase.x - tailLen * 0.7, tailBase.y + D * 0.34 + tailSwing, tailBase.x + 2, tailBase.y);
  } else if (arch.tail === 'point') {
    ctx.moveTo(tailBase.x + 2, tailBase.y - D * 0.3);
    ctx.quadraticCurveTo(tailBase.x - tailLen, tailBase.y + tailSwing, tailBase.x + 2, tailBase.y + D * 0.3);
  } else {
    ctx.moveTo(tailBase.x + 2, tailBase.y - D * 0.22);
    ctx.quadraticCurveTo(tailBase.x - tailLen, tailBase.y - D * 0.4 + tailSwing, tailBase.x - tailLen * 0.92, tailBase.y + tailSwing);
    ctx.quadraticCurveTo(tailBase.x - tailLen, tailBase.y + D * 0.4 + tailSwing, tailBase.x + 2, tailBase.y + D * 0.22);
  }
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  const dorsalAt = (t0, t1, h, spiny) => {
    ctx.fillStyle = rgba(fin, 0.85);
    ctx.beginPath();
    const p0 = spine[Math.round(t0 * 8)];
    const p1 = spine[Math.round(t1 * 8)];
    ctx.moveTo(p0.x, p0.y - depthAt(t0) / 2 + 2);
    if (spiny) {
      const spikes = 7;
      for (let i = 1; i <= spikes; i++) {
        const t = t0 + ((t1 - t0) * i) / spikes;
        const p = spine[Math.round(t * 8)];
        const peak = i % 2 === 1;
        ctx.lineTo(p.x, p.y - depthAt(t) / 2 - h * (peak ? 1 : 0.55));
      }
    } else {
      ctx.quadraticCurveTo((p0.x + p1.x) / 2, p0.y - depthAt((t0 + t1) / 2) / 2 - h, p1.x, p1.y - depthAt(t1) / 2 + 2);
    }
    ctx.closePath();
    ctx.fill();
  };
  if (arch.dorsal === 'spiny') dorsalAt(0.34, 0.72, D * 0.34, true);
  else if (arch.dorsal === 'sail') dorsalAt(0.3, 0.74, D * 0.85, false);
  else if (arch.dorsal === 'long') dorsalAt(0.24, 0.76, D * 0.26, false);
  else if (arch.dorsal === 'back') dorsalAt(0.1, 0.34, D * 0.4, false);
  else if (arch.dorsal === 'ribbon') dorsalAt(0.08, 0.8, D * 0.3, false);
  else if (arch.dorsal === 'round') dorsalAt(0.3, 0.7, D * 0.36, false);
  else dorsalAt(0.4, 0.66, D * 0.3, false);
  if (arch.adipose) dorsalAt(0.14, 0.24, D * 0.18, false);
  // Anal fin.
  ctx.fillStyle = rgba(fin, 0.8);
  ctx.beginPath();
  const ap = spine[2];
  ctx.moveTo(ap.x, ap.y + depthAt(0.25) / 2 - 2);
  ctx.quadraticCurveTo(ap.x + L * 0.1, ap.y + depthAt(0.25) / 2 + D * 0.3, ap.x + L * 0.18, ap.y + depthAt(0.4) / 2 - 2);
  ctx.closePath();
  ctx.fill();

  // Body.
  bodyPath();
  const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  grad.addColorStop(0, back);
  grad.addColorStop(0.48, side);
  grad.addColorStop(0.82, belly);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  paintPattern(ctx, species.id, look, L, D);
  // Top shade and rim light.
  const shade = ctx.createLinearGradient(0, -D / 2, 0, D * 0.1);
  shade.addColorStop(0, rgba(mixHex(look.back, '#0A1420', 0.45), 0.5));
  shade.addColorStop(1, 'rgba(10,20,32,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(-L / 2, -D / 2, L, D * 0.62);
  if (opts.rim) {
    ctx.strokeStyle = rgba(opts.rim, 0.65);
    ctx.lineWidth = 2;
    ctx.beginPath();
    spine.forEach((p, i) => {
      const y = p.y - depthAt(p.t) / 2 + 1.5;
      if (i === 0) ctx.moveTo(p.x, y); else ctx.lineTo(p.x, y);
    });
    ctx.stroke();
  }
  ctx.restore();
  bodyPath();
  ctx.strokeStyle = rgba(mixHex(look.back, '#0A1420', 0.35), 0.55);
  ctx.lineWidth = Math.max(1, L / 64);
  ctx.stroke();

  // Gill curve.
  const gillX = L * (0.5 - arch.head) + L * 0.02;
  ctx.strokeStyle = rgba(mixHex(look.back, '#0A1420', 0.4), 0.6);
  ctx.lineWidth = Math.max(1.2, L / 56);
  ctx.beginPath();
  ctx.arc(gillX - L * 0.06, headSwing * 0.4, D * 0.42, -0.9, 0.9);
  ctx.stroke();

  // Pectoral fin.
  const pec = { x: gillX - L * 0.03, y: D * 0.14 };
  const flap = Math.sin(bend * 1.7) * 0.35;
  ctx.fillStyle = rgba(fin, arch.bigPec ? 0.95 : 0.82);
  ctx.save();
  ctx.translate(pec.x, pec.y);
  ctx.rotate(0.7 + flap);
  ctx.beginPath();
  ctx.ellipse(-L * (arch.bigPec ? 0.09 : 0.055), 0, L * (arch.bigPec ? 0.085 : 0.07), D * (arch.bigPec ? 0.22 : 0.17), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Whiskers.
  if (arch.whiskers) {
    ctx.strokeStyle = rgba(mixHex(look.side, '#FFFFFF', 0.25), 0.9);
    ctx.lineWidth = Math.max(1.2, L / 60);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = -0.5 + i * 0.5 + Math.sin(bend + i) * 0.08;
      ctx.beginPath();
      ctx.moveTo(L * 0.48, headSwing + (i - 1) * D * 0.1);
      ctx.quadraticCurveTo(
        L * 0.48 + Math.cos(a) * L * 0.14, headSwing + Math.sin(a) * L * 0.14,
        L * 0.48 + Math.cos(a) * L * 0.24, headSwing + Math.sin(a) * L * 0.2 + D * 0.12,
      );
      ctx.stroke();
    }
  }

  // Angler lure.
  if (arch.lure) {
    const sway = Math.sin(bend * 0.8) * L * 0.03;
    ctx.strokeStyle = rgba(mixHex(look.back, '#FFFFFF', 0.2), 0.9);
    ctx.lineWidth = Math.max(1.6, L / 48);
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -D * 0.34);
    ctx.quadraticCurveTo(L * 0.52, -D * 0.95, L * 0.62 + sway, -D * 0.62);
    ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.62 + sway, -D * 0.58, 1, L * 0.62 + sway, -D * 0.58, L * 0.24);
    glow.addColorStop(0, 'rgba(180,255,220,0.95)');
    glow.addColorStop(0.3, 'rgba(127,224,195,0.55)');
    glow.addColorStop(1, 'rgba(127,224,195,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(L * 0.62 + sway, -D * 0.58, L * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EFFFF6';
    ctx.beginPath();
    ctx.arc(L * 0.62 + sway, -D * 0.58, Math.max(2.4, L * 0.035), 0, Math.PI * 2);
    ctx.fill();
  }

  // Eye.
  const eyeX = L * (0.5 - arch.head * 0.42);
  const eyeY = headSwing - D * 0.12;
  const eyeR = clamp(L * 0.032, 2, 5.2);
  ctx.fillStyle = '#FBF7EC';
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR * 1.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = species.id === 'moss-tench' ? '#C83C3C' : '#141A24';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.2, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.5, eyeY - eyeR * 0.4, eyeR * 0.34, 0, Math.PI * 2); ctx.fill();

  // Mouth.
  const mouthOpen = mood === 'shake' ? 0.5 + Math.abs(Math.sin(bend * 3)) * 0.5
    : mood === 'take' ? 0.8 : 0.18;
  ctx.strokeStyle = rgba(mixHex(look.back, '#0A1420', 0.5), 0.8);
  ctx.lineWidth = Math.max(1.2, L / 58);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (arch.snout === 'duck') {
    ctx.moveTo(L * 0.5, headSwing + D * 0.02);
    ctx.quadraticCurveTo(L * 0.34, headSwing + D * (0.1 + mouthOpen * 0.16), L * 0.26, headSwing + D * 0.06);
  } else if (arch.snout === 'wide') {
    ctx.moveTo(L * 0.5, headSwing - D * 0.04);
    ctx.quadraticCurveTo(L * 0.4, headSwing + D * (0.16 + mouthOpen * 0.2), L * 0.3, headSwing + D * 0.08);
  } else {
    ctx.moveTo(L * 0.5, headSwing + D * 0.02);
    ctx.quadraticCurveTo(L * 0.43, headSwing + D * (0.08 + mouthOpen * 0.12), L * 0.37, headSwing + D * 0.05);
  }
  ctx.stroke();
  // Teeth for pike and muskie.
  if (arch.snout === 'duck' && L > 60) {
    ctx.fillStyle = 'rgba(251,247,236,0.9)';
    for (let i = 0; i < 5; i++) {
      const x = L * (0.3 + i * 0.045);
      ctx.beginPath();
      ctx.moveTo(x, headSwing + D * 0.09);
      ctx.lineTo(x + 2, headSwing + D * 0.17);
      ctx.lineTo(x + 4, headSwing + D * 0.09);
      ctx.fill();
    }
  }
  ctx.restore();
}
