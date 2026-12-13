// Parametric painterly fish renderer for all 24 species (§3.15, §3.16).
import { ARCHETYPES, SAMPLE_S } from './fish-archetypes.js';
import { FISH_LOOKS } from './fish-looks.js';
import { paintPattern } from './fish-patterns.js';
import { mixHex, rgba, multiplyLight } from '../core/color-kit.js';
import { clamp, catmullRomToBezier } from '../core/math-kit.js';
import { speciesById } from '../data/species-roster.js';

function speciesProps(speciesOrId) {
  const species = typeof speciesOrId === 'string' ? speciesById(speciesOrId) : speciesOrId;
  const arch = ARCHETYPES[species.archetype];
  const look = FISH_LOOKS[species.id];
  const aspect = look.aspect ?? arch.aspect;
  const basePx = look.px ?? arch.px;
  return { species, arch, look, aspect, basePx };
}

export function medianWeightOf(species) {
  return species.weightMin + 0.3078 * (species.weightMax - species.weightMin);
}

export function fishLengthPx(weightLb, species) {
  const { arch, look } = speciesProps(species);
  const px = look.px ?? arch.px;
  const med = Math.max(0.01, medianWeightOf(species));
  const raw = px * Math.pow(Math.max(0.01, weightLb) / med, 1 / 3);
  return clamp(raw, 28, 240);
}

// Bounding box in local frame (origin 0,0) covering tail, fins, stalk and snout (§3.15).
export function fishBounds(species, L) {
  const { arch, look, aspect } = speciesProps(species);
  const H = L * aspect;
  const minX = -0.53 * L;
  const maxX = arch.lureStalk ? 0.65 * L : 0.51 * L;
  let maxTopFin = 0.54;
  for (const d of arch.dorsals) {
    maxTopFin = Math.max(maxTopFin, 0.52 + d.h);
  }
  if (arch.tail === 'forked' || look.deeplyForked) maxTopFin = Math.max(maxTopFin, 0.42);
  if (arch.lureStalk) maxTopFin = Math.max(maxTopFin, 0.96);
  let maxBotFin = 0.52;
  if (arch.anal) maxBotFin = Math.max(maxBotFin, 0.46 + arch.anal.h);
  if (arch.pelvic) maxBotFin = Math.max(maxBotFin, 0.46 + arch.pelvic.h);
  if (arch.tail === 'forked' || look.deeplyForked) maxBotFin = Math.max(maxBotFin, 0.40);
  if (arch.barbels && !look.noBarbels) maxBotFin = Math.max(maxBotFin, 0.62);
  const minY = -maxTopFin * H;
  const maxY = maxBotFin * H;
  return { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY, H };
}

function interpSample(arr, s) {
  if (s <= 0) return arr[0];
  if (s >= 1) return arr[arr.length - 1];
  for (let i = 0; i < SAMPLE_S.length - 1; i++) {
    if (s <= SAMPLE_S[i + 1]) {
      const t = (s - SAMPLE_S[i]) / (SAMPLE_S[i + 1] - SAMPLE_S[i]);
      return arr[i] + (arr[i + 1] - arr[i]) * t;
    }
  }
  return arr[arr.length - 1];
}

function traceSmoothChain(ctx, pts, moveFirst = true) {
  const segs = catmullRomToBezier(pts);
  if (moveFirst) ctx.moveTo(pts[0].x, pts[0].y);
  for (const seg of segs) {
    ctx.bezierCurveTo(seg.c1.x, seg.c1.y, seg.c2.x, seg.c2.y, seg.to.x, seg.to.y);
  }
}

function drawFinRays(ctx, basePts, tipPts, finCol) {
  ctx.strokeStyle = rgba(mixHex(finCol, '#121820', 0.34), 0.38);
  ctx.lineWidth = 0.85;
  const count = Math.min(basePts.length, tipPts.length);
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.moveTo(basePts[i].x, basePts[i].y);
    ctx.lineTo(tipPts[i].x, tipPts[i].y);
    ctx.stroke();
  }
}

export function drawFish(ctx, species, opts = {}) {
  const { arch, look, aspect, basePx } = speciesProps(species);
  const L = opts.lengthPx || basePx;
  const squashY = opts.rollSquash ? 0.60 : 1.0;
  const H = L * aspect * squashY;
  const facing = opts.facing || 1;
  const phase = opts.bend ?? 0;
  const bendAmp = (opts.bendAmp ?? 0.06) * H;
  const light = opts.light ?? 1;
  const alpha = (opts.alpha ?? 1) * (look.bodyAlpha ?? 1);
  const mood = opts.mood || 'swim';
  const nightFactor = clamp((0.75 - light) / 0.45, 0, 1);

  const xAt = (s) => -0.32 * L + 0.82 * L * s;
  const spineY = (s) => bendAmp * Math.sin(phase - 2.2 * s) * Math.pow(1 - s, 1.5);
  const topY = (s) => spineY(s) - interpSample(arch.top, s) * H;
  const botY = (s) => spineY(s) + interpSample(arch.bottom, s) * H;

  const topPts = SAMPLE_S.map((s) => ({ x: xAt(s), y: topY(s) }));
  const snoutPt = { x: 0.50 * L, y: spineY(1) + arch.snoutY * H };
  const botPts = [...SAMPLE_S].reverse().map((s) => ({ x: xAt(s), y: botY(s) }));

  const backCol = multiplyLight(look.back, light);
  const sideCol = multiplyLight(look.side, light);
  const bellyCol = multiplyLight(opts.rollSquash ? mixHex(look.belly, '#FFFDF6', 0.3) : look.belly, light);
  const finCol = multiplyLight(look.fin, light);
  const finAlpha = look.finAlpha ?? 0.82;
  const outlineCol = rgba(mixHex(look.back, '#0C121C', 0.45), 0.60);

  ctx.save();
  ctx.translate(opts.x || 0, opts.y || 0);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.scale(facing, 1);
  ctx.globalAlpha *= alpha;

  // Legendary / nocturnal subtle aura behind the fish.
  if (look.goldGlow || (look.dawnGlow && light < 0.9) || (look.nightGlow && nightFactor > 0.2)) {
    const r = look.goldGlow ? L * 0.85 : L * 0.55;
    const col = look.goldGlow ? '#FFE7A3' : look.dawnGlow ? '#FFF8EE' : '#9A7BFF';
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, rgba(col, look.goldGlow ? 0.14 : 0.16));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far-side pectoral hint for depth.
  if (arch.pectoral) {
    const ps = arch.pectoral.s;
    const flap = Math.sin(phase * 1.4 + 1.2) * 0.24;
    ctx.save();
    ctx.translate(xAt(ps + 0.02), spineY(ps) + 0.20 * H);
    ctx.rotate(0.55 + flap);
    ctx.fillStyle = rgba(mixHex(finCol, '#121820', 0.25), finAlpha * 0.48);
    ctx.beginPath();
    ctx.ellipse(-L * 0.04, 0, L * 0.055, H * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tail fin (rotates around peduncle centre).
  const pedX = xAt(0);
  const pedY = spineY(0);
  const tailType = look.roundedAll ? 'rounded' : look.deeplyForked ? 'forked' : arch.tail;
  ctx.save();
  ctx.translate(pedX, pedY);
  ctx.rotate(0.28 * Math.sin(phase) * (bendAmp > 0.01 ? 1 : 0));
  ctx.fillStyle = rgba(finCol, finAlpha);
  ctx.strokeStyle = rgba(mixHex(finCol, '#121820', 0.42), 0.45);
  ctx.lineWidth = Math.max(0.8, L / 95);
  ctx.beginPath();
  if (tailType === 'forked') {
    const spread = look.deeplyForked ? 0.42 : 0.36;
    const notch = look.deeplyForked ? -0.09 : -0.10;
    ctx.moveTo(0, -arch.top[0] * H);
    ctx.quadraticCurveTo(-0.08 * L, -spread * 0.72 * H, -0.18 * L, -spread * H);
    ctx.quadraticCurveTo(-0.14 * L, -spread * 0.3 * H, notch * L, 0);
    ctx.quadraticCurveTo(-0.14 * L, spread * 0.3 * H, -0.18 * L, spread * 0.95 * H);
    ctx.quadraticCurveTo(-0.08 * L, spread * 0.68 * H, 0, arch.bottom[0] * H);
  } else if (tailType === 'emarginate') {
    ctx.moveTo(0, -arch.top[0] * H);
    ctx.quadraticCurveTo(-0.08 * L, -0.26 * H, -0.17 * L, -0.30 * H);
    ctx.quadraticCurveTo(-0.14 * L, 0, -0.17 * L, 0.30 * H);
    ctx.quadraticCurveTo(-0.08 * L, 0.26 * H, 0, arch.bottom[0] * H);
  } else if (tailType === 'rounded') {
    ctx.moveTo(0, -arch.top[0] * H);
    ctx.quadraticCurveTo(-0.09 * L, -0.32 * H, -0.16 * L, -0.24 * H);
    ctx.quadraticCurveTo(-0.22 * L, 0, -0.16 * L, 0.24 * H);
    ctx.quadraticCurveTo(-0.09 * L, 0.32 * H, 0, arch.bottom[0] * H);
  } else if (tailType === 'square') {
    ctx.moveTo(0, -arch.top[0] * H);
    ctx.quadraticCurveTo(-0.07 * L, -0.22 * H, -0.16 * L, -0.22 * H);
    ctx.lineTo(-0.16 * L, 0.22 * H);
    ctx.quadraticCurveTo(-0.07 * L, 0.22 * H, 0, arch.bottom[0] * H);
  } else {
    // pointed
    ctx.moveTo(0, -arch.top[0] * H * 1.15);
    ctx.quadraticCurveTo(-0.12 * L, -0.20 * H, -0.19 * L, 0);
    ctx.quadraticCurveTo(-0.12 * L, 0.20 * H, 0, arch.bottom[0] * H * 1.15);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tail rays.
  const rayTips = [-0.22, -0.11, 0, 0.11, 0.22].map((f) => ({ x: -0.15 * L, y: f * H }));
  const rayBases = rayTips.map((p) => ({ x: -0.01 * L, y: p.y * 0.25 }));
  drawFinRays(ctx, rayBases, rayTips, look.fin);
  ctx.restore();

  // Dorsal fins.
  for (const d of arch.dorsals) {
    const x0 = xAt(d.s0);
    const x1 = xAt(d.s1);
    const y0 = topY(d.s0) + 1.5;
    const y1 = topY(d.s1) + 1.5;
    const fh = d.h * H;
    const dFill = d.kind === 'adipose' ? backCol : finCol;
    const dGrad = ctx.createLinearGradient(0, Math.min(y0, y1), 0, Math.min(y0, y1) - fh * 1.15);
    dGrad.addColorStop(0, rgba(mixHex(dFill, '#121820', 0.12), Math.min(0.95, finAlpha + 0.08)));
    dGrad.addColorStop(1, rgba(mixHex(dFill, '#FFF8E7', 0.14), finAlpha * 0.88));
    ctx.fillStyle = dGrad;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    if (d.kind === 'spiny' || d.kind === 'spiny-notched' || d.kind === 'spiny-soft') {
      const spikes = d.spikes || 7;
      const splitS = d.notch || d.split || d.s0;
      if (d.kind === 'spiny-notched' || d.kind === 'spiny-soft') {
        const xm = xAt(splitS);
        const ym = topY(splitS) + 1;
        // Soft rear half (s0 -> splitS)
        ctx.quadraticCurveTo((x0 + xm) * 0.5, Math.min(y0, ym) - fh * 1.12, xm, ym - fh * 0.26);
        // Spiny front half (splitS -> s1)
        for (let i = 1; i <= spikes; i++) {
          const t = i / spikes;
          const s = splitS + (d.s1 - splitS) * t;
          const sx = xAt(s);
          const sy = topY(s);
          const peak = fh * (0.65 + 0.35 * Math.sin(t * Math.PI));
          ctx.lineTo(sx, sy - peak);
          if (i < spikes) {
            const ns = splitS + (d.s1 - splitS) * ((i + 0.5) / spikes);
            ctx.lineTo(xAt(ns), topY(ns) - peak * 0.72);
          }
        }
        ctx.lineTo(x1, y1);
      } else {
        for (let i = 0; i < spikes; i++) {
          const t = (i + 0.5) / spikes;
          const s = d.s0 + (d.s1 - d.s0) * t;
          const peak = fh * (0.72 + 0.28 * Math.sin(t * Math.PI));
          ctx.lineTo(xAt(s), topY(s) - peak);
          if (i < spikes - 1) {
            const ns = d.s0 + (d.s1 - d.s0) * ((i + 1) / spikes);
            ctx.lineTo(xAt(ns), topY(ns) - peak * 0.65);
          }
        }
        ctx.lineTo(x1, y1);
      }
    } else if (d.kind === 'continuous') {
      for (let i = 0; i <= 12; i++) {
        const s = d.s0 + (d.s1 - d.s0) * (i / 12);
        const taper = Math.sin((i / 12) * Math.PI * 0.85 + 0.15);
        ctx.lineTo(xAt(s), topY(s) - fh * taper);
      }
      ctx.lineTo(x1, y1);
    } else if (d.kind === 'sail') {
      ctx.quadraticCurveTo(xAt((d.s0 + d.s1) * 0.42), topY((d.s0 + d.s1) * 0.5) - fh * 1.18, xAt(d.s1 * 0.92), topY(d.s1 * 0.92) - fh * 0.78);
      ctx.quadraticCurveTo(x1 + 2, y1 - fh * 0.25, x1, y1);
    } else {
      const sm = (d.s0 + d.s1) * 0.5;
      ctx.quadraticCurveTo(xAt(sm) - (x1 - x0) * 0.16, topY(sm) - fh * 1.1, x1, y1);
    }
    ctx.closePath();
    ctx.fill();
    // Delicate dorsal fin rays.
    if (d.kind !== 'adipose' && d.kind !== 'continuous') {
      const rayCount = d.kind === 'sail' ? 8 : 5;
      const bases = [];
      const tips = [];
      for (let r = 1; r <= rayCount; r++) {
        const rs = d.s0 + (d.s1 - d.s0) * (r / (rayCount + 1));
        bases.push({ x: xAt(rs), y: topY(rs) + 1 });
        tips.push({ x: xAt(rs) - 0.02 * L, y: topY(rs) - fh * 0.78 });
      }
      drawFinRays(ctx, bases, tips, look.fin);
    }
    if (look.dorsalEdge && d.kind === 'spiny') {
      ctx.strokeStyle = rgba(multiplyLight(look.dorsalEdge, light), 0.75);
      ctx.lineWidth = Math.max(1.2, L / 70);
      ctx.stroke();
    } else {
      ctx.strokeStyle = rgba(mixHex(look.fin, '#121820', 0.4), 0.4);
      ctx.lineWidth = Math.max(0.8, L / 95);
      ctx.stroke();
    }
    // Starlit Grayling glowing star dots on violet sail.
    if (d.kind === 'sail' && look.sailDots) {
      ctx.save();
      ctx.clip();
      const offsets = [
        [0.14, 0.30], [0.30, 0.58], [0.46, 0.24], [0.64, 0.68], [0.80, 0.40],
        [0.22, 0.78], [0.40, 0.48], [0.56, 0.82], [0.72, 0.22], [0.88, 0.62],
      ];
      for (let i = 0; i < Math.min(look.sailDots, offsets.length); i++) {
        const [us, vh] = offsets[i];
        const s = d.s0 + (d.s1 - d.s0) * us;
        const fy = topY(s) - fh * vh;
        ctx.fillStyle = rgba('#FFFDF2', 0.88);
        ctx.beginPath();
        ctx.arc(xAt(s), fy, Math.max(1.1, L * 0.015), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Anal & pelvic fins.
  const lowerFinCol = look.lowerFinColor ? multiplyLight(look.lowerFinColor, light) : finCol;
  if (arch.anal) {
    const a = arch.anal;
    const sm = (a.s0 + a.s1) * 0.5;
    ctx.fillStyle = rgba(lowerFinCol, finAlpha);
    ctx.beginPath();
    ctx.moveTo(xAt(a.s0), botY(a.s0) - 1.5);
    ctx.quadraticCurveTo(xAt(sm), botY(sm) + a.h * H * 1.1, xAt(a.s1), botY(a.s1) - 1.5);
    ctx.closePath();
    ctx.fill();
    if (look.whiteLeadingEdge) {
      ctx.strokeStyle = 'rgba(248,250,252,0.85)';
      ctx.lineWidth = Math.max(1.2, L / 72);
      ctx.beginPath();
      ctx.moveTo(xAt(a.s1), botY(a.s1) - 1);
      ctx.lineTo(xAt(sm), botY(sm) + a.h * H * 0.85);
      ctx.stroke();
    }
  }
  if (arch.pelvic) {
    const p = arch.pelvic;
    const px = xAt(p.s);
    const py = botY(p.s) - 1.5;
    ctx.fillStyle = rgba(lowerFinCol, finAlpha);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - 0.06 * L, py + p.h * H, px - 0.11 * L, py + p.h * H * 0.85);
    ctx.quadraticCurveTo(px - 0.06 * L, py + p.h * H * 0.25, px - 0.07 * L, py);
    ctx.closePath();
    ctx.fill();
    if (look.whiteLeadingEdge) {
      ctx.strokeStyle = 'rgba(248,250,252,0.85)';
      ctx.lineWidth = Math.max(1.2, L / 72);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 0.10 * L, py + p.h * H * 0.85);
      ctx.stroke();
    }
  }

  // Smooth Catmull-Rom closed body silhouette (§3.15).
  const traceBody = () => {
    ctx.beginPath();
    traceSmoothChain(ctx, [...topPts, snoutPt], true);
    traceSmoothChain(ctx, [snoutPt, ...botPts], false);
    ctx.closePath();
  };

  traceBody();
  const bodyGrad = ctx.createLinearGradient(0, -0.55 * H, 0, 0.55 * H);
  bodyGrad.addColorStop(0, backCol);
  bodyGrad.addColorStop(0.46, sideCol);
  bodyGrad.addColorStop(0.84, bellyCol);
  bodyGrad.addColorStop(1, bellyCol);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Patterns, belly shadow & directional rim light clipped inside body.
  ctx.save();
  traceBody();
  ctx.clip();
  paintPattern(ctx, species.id, look, L, H, spineY, phase, nightFactor, opts.auroraOn);

  // Belly soft roundness shadow.
  const bellyShade = ctx.createLinearGradient(0, 0.18 * H, 0, 0.56 * H);
  bellyShade.addColorStop(0, 'rgba(12,18,28,0)');
  bellyShade.addColorStop(1, rgba(mixHex(look.side, '#0C121C', 0.55), 0.28));
  ctx.fillStyle = bellyShade;
  ctx.fillRect(-0.35 * L, 0.15 * H, 0.9 * L, 0.45 * H);

  if (opts.tintColor && opts.tintAlpha) {
    ctx.fillStyle = rgba(opts.tintColor, opts.tintAlpha);
    ctx.fillRect(-0.4 * L, -0.6 * H, 0.95 * L, 1.2 * H);
  }

  // Rim light along the upper back (§3.15).
  ctx.strokeStyle = rgba(opts.rim || '#FFF4DC', 0.52);
  ctx.lineWidth = Math.max(1.4, L / 58);
  ctx.beginPath();
  traceSmoothChain(ctx, topPts.map((p) => ({ x: p.x, y: p.y + 1.0 })), true);
  ctx.stroke();
  ctx.restore();

  // Soft dark body outline (§3.1 rule 6).
  traceBody();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = Math.max(1.1, Math.min(1.8, L / 68));
  ctx.stroke();

  // Gill operculum arc at s = 0.74 (§3.15).
  const gx = xAt(0.74);
  const gy = spineY(0.74);
  ctx.strokeStyle = rgba(mixHex(look.side, '#0E141C', 0.45), 0.52);
  ctx.lineWidth = Math.max(1.1, L / 66);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 0.02 * L, gy - 0.32 * H);
  ctx.quadraticCurveTo(gx - 0.04 * L, gy, gx + 0.01 * L, gy + 0.28 * H);
  ctx.stroke();

  // Near pectoral fin at s = 0.72, flapping out of step with tail (§3.15).
  if (arch.pectoral) {
    const ps = arch.pectoral.s;
    const pLen = (look.longPec ? 0.36 : arch.pectoral.len) * H * 1.45;
    const pW = arch.pectoral.fan ? pLen * 0.72 : pLen * 0.46;
    const flap = Math.sin(phase * 1.4 + 2.0) * 0.28;
    ctx.save();
    ctx.translate(xAt(ps), spineY(ps) + 0.14 * H);
    ctx.rotate(0.45 + flap);
    ctx.fillStyle = rgba(finCol, 0.68);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-pLen * 0.5, -pW * 0.7, -pLen, -pW * 0.15);
    ctx.quadraticCurveTo(-pLen * 0.85, pW * 0.55, 0, pW * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(mixHex(look.fin, '#121820', 0.35), 0.42);
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }

  // Barbels (carp 2, catfish 6, burbot 1 chin) — gently curved.
  const barbelCount = look.noBarbels ? 0 : look.chinBarbel ? 1 : (arch.barbels || 0);
  if (barbelCount > 0) {
    const bCol = look.darkBarbels ? '#4E535A' : mixHex(look.side, '#2A2218', 0.35);
    ctx.strokeStyle = rgba(bCol, 0.92);
    ctx.lineWidth = Math.max(1.1, L / 78);
    ctx.lineCap = 'round';
    if (look.chinBarbel) {
      const bx = xAt(0.92);
      const by = botY(0.92);
      ctx.beginPath();
      ctx.moveTo(bx, by - 1);
      ctx.quadraticCurveTo(bx + 0.03 * L, by + 0.16 * H, bx + 0.005 * L, by + 0.28 * H);
      ctx.stroke();
    } else if (barbelCount === 2) {
      const bScale = look.longBarbels ? 1.35 : 0.72;
      for (let i = 0; i < 2; i++) {
        const sx = snoutPt.x - (0.04 + i * 0.035) * L;
        const sy = snoutPt.y + (0.04 + i * 0.03) * H;
        const len = 0.085 * L * bScale;
        const w = Math.sin(phase + i * 1.1) * 0.025 * L;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + len * 0.45, sy + len * 0.85, sx - len * 0.2 + w, sy + len * 1.15);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < barbelCount; i++) {
        const upper = i < 2;
        const sx = upper ? snoutPt.x - (0.03 + i * 0.03) * L : snoutPt.x - (0.07 + (i - 2) * 0.022) * L;
        const sy = upper ? snoutPt.y + 0.03 * H : snoutPt.y + 0.13 * H;
        const len = (upper ? 0.16 : 0.07) * L;
        const sweep = upper ? (i === 0 ? 1 : 0.75) : 0.25;
        const w = Math.sin(phase + i * 1.1) * 0.03 * L;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + len * 0.55 * sweep, sy + len * 0.55 + w,
          sx + len * 0.25 * sweep, sy + len * 0.95 + w);
        ctx.stroke();
      }
    }
  }

  // Mouth & optional teeth.
  const mouthOpen = mood === 'shake' ? 0.55 + Math.abs(Math.sin(phase * 2.5)) * 0.45
    : mood === 'take' ? 0.75 : 0.12;
  const mx1 = snoutPt.x - arch.mouth.len * L * (look.smallMouth ? 0.55 : 1);
  const my0 = snoutPt.y + 0.02 * H;
  ctx.strokeStyle = rgba(mixHex(look.back, '#10141C', 0.55), 0.78);
  ctx.lineWidth = Math.max(1.1, L / 66);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(snoutPt.x - 1, my0);
  ctx.quadraticCurveTo(
    (snoutPt.x + mx1) * 0.5,
    my0 + (0.06 + mouthOpen * 0.12) * H,
    mx1,
    my0 + (arch.mouth.style === 'angler' ? 0.16 : 0.05) * H,
  );
  ctx.stroke();

  if (arch.mouth.teeth && L > 48) {
    ctx.fillStyle = '#E8F0FF';
    const nTeeth = arch.mouth.style === 'angler' ? 6 : 5;
    for (let i = 0; i < nTeeth; i++) {
      const tx = mx1 + ((snoutPt.x - 2 - mx1) * (i + 0.5)) / nTeeth;
      const ty = my0 + (arch.mouth.style === 'angler' ? 0.12 : 0.05) * H;
      const th = Math.max(1.6, H * (arch.mouth.style === 'angler' ? 0.09 : 0.14));
      ctx.beginPath();
      ctx.moveTo(tx - 1.2, ty);
      ctx.lineTo(tx, ty + th * (i % 2 === 0 ? 1 : -0.8));
      ctx.lineTo(tx + 1.2, ty);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Angler forehead lure stalk + pulsing bulb (§3.15, §3.16).
  if (arch.lureStalk) {
    const sway = Math.sin(phase * 0.7) * 0.025 * L;
    const bx = xAt(0.84);
    const by = topY(0.84) + 2;
    const tipX = 0.59 * L + sway;
    const tipY = -0.58 * H;
    ctx.strokeStyle = rgba(mixHex(look.side, '#DCE6F2', 0.25), 0.9);
    ctx.lineWidth = Math.max(1.4, L / 62);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(0.50 * L, -0.98 * H, tipX, tipY);
    ctx.stroke();
    const bulbCols = ['#5CFFB0', '#3FD6E0', '#9A7BFF'];
    const bulbCol = look.auroraCycle && opts.auroraOn
      ? bulbCols[Math.floor((phase * 0.35) % 3)] : '#7FFFD0';
    const glowR = Math.max(10, L * 0.16);
    const g = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, glowR);
    g.addColorStop(0, rgba('#EFFFFA', 0.95));
    g.addColorStop(0.3, rgba(bulbCol, 0.55));
    g.addColorStop(1, rgba(bulbCol, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tipX, tipY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F2FFFA';
    ctx.beginPath();
    ctx.arc(tipX, tipY, Math.max(2.2, L * 0.032), 0, Math.PI * 2);
    ctx.fill();
  }

  // Eye at s = 0.88, y = -0.10H, radius 0.07H clamped [1.6, 9] (§3.15).
  const ex = xAt(0.88);
  const ey = spineY(0.88) - 0.10 * H;
  const er = clamp((arch.smallEye ? 0.048 : 0.07) * H, 1.6, 9);
  ctx.fillStyle = rgba(mixHex(look.back, '#10141C', 0.4), 0.7);
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = multiplyLight(look.iris, Math.max(0.7, light));
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14161C';
  ctx.beginPath(); ctx.arc(ex + er * 0.12, ey, er * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.beginPath(); ctx.arc(ex - er * 0.28, ey - er * 0.30, Math.max(0.7, er * 0.25), 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}
