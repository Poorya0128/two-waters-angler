// Wren the angler: standing, leaning, sitting on dock, or on bucket at Frostlight (§3.13, §3.14).
import { twoBoneElbow, clamp } from '../core/math-kit.js';
import { rgba, mixHex, multiplyLight } from '../core/color-kit.js';

export const WREN = {
  coat: '#F2B33D', coatShade: '#D2922A', coatHem: '#E5A22C',
  winterCoat: '#D9544D', winterShade: '#B23E38', winterHem: '#C24A44',
  beanie: '#2F8F8B', beanieBrim: '#277A77', beanieRib: '#1F6764',
  pom: '#F6E7C8', skin: '#F5D0B5', skinShade: '#EBBE9F', cheek: '#F29B8B',
  hair: '#6B4426', trousers: '#2C3550', boot: '#3E4C6E', sole: '#2A3450',
  toggle: '#7A4A16', pocket: '#C98A1E',
};

export function rodGeometry(pose, rodAngle, rodLength = 150, bendPx = 0, pullPoint = null) {
  const originX = pose.x;
  const originY = pose.y;
  const u = { x: Math.cos(rodAngle), y: Math.sin(rodAngle) };
  const butt = { x: originX + 4, y: originY - 44 };
  const handRear = { x: butt.x + 10 * u.x, y: butt.y + 10 * u.y };
  const handFront = { x: butt.x + 30 * u.x, y: butt.y + 30 * u.y };
  const reelPos = {
    x: butt.x + 16 * u.x - u.y * 6,
    y: butt.y + 16 * u.y + u.x * 6,
  };
  const p0 = { x: butt.x + rodLength * u.x, y: butt.y + rodLength * u.y };
  const control = { x: butt.x + (rodLength * 0.547) * u.x, y: butt.y + (rodLength * 0.547) * u.y };
  let tip = p0;
  if (bendPx > 0.01) {
    let vx = -u.y;
    let vy = u.x;
    if (pullPoint) {
      const dx = pullPoint.x - p0.x;
      const dy = pullPoint.y - p0.y;
      const d = Math.hypot(dx, dy) || 1;
      vx = dx / d;
      vy = dy / d;
    }
    const p1 = { x: p0.x + bendPx * vx, y: p0.y + bendPx * vy };
    const chord = Math.hypot(p1.x - butt.x, p1.y - butt.y) || 1;
    const tFrac = clamp(bendPx / 46, 0, 1);
    const len = rodLength * (1 - 0.12 * tFrac);
    tip = {
      x: butt.x + ((p1.x - butt.x) / chord) * len,
      y: butt.y + ((p1.y - butt.y) / chord) * len,
    };
  }
  return { butt, handRear, handFront, reelPos, control, tip, gripDir: u };
}

function solveArmHand(shoulder, targetHand, maxReach = 25.5) {
  const dx = targetHand.x - shoulder.x;
  const dy = targetHand.y - shoulder.y;
  const d = Math.hypot(dx, dy);
  if (d <= maxReach || d < 0.001) return targetHand;
  const s = maxReach / d;
  return { x: shoulder.x + dx * s, y: shoulder.y + dy * s };
}

function drawArm(ctx, shoulder, rawHand, coatCol, cuffCol, gloveCol, light, outlineCol) {
  const hand = solveArmHand(shoulder, rawHand, 25.5);
  const elbow = twoBoneElbow(shoulder, hand, 13, 13, 1);
  // Soft outline under arm
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 11.2;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.lineTo(hand.x, hand.y);
  ctx.stroke();
  // Coat sleeve
  ctx.strokeStyle = coatCol;
  ctx.lineWidth = 8.8;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.lineTo(hand.x, hand.y);
  ctx.stroke();
  // Cuff ring near hand
  const dx = hand.x - elbow.x;
  const dy = hand.y - elbow.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = hand.x - (dx / len) * 3.5;
  const cy = hand.y - (dy / len) * 3.5;
  ctx.strokeStyle = cuffCol;
  ctx.lineWidth = 9.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(hand.x - (dx / len) * 1.5, hand.y - (dy / len) * 1.5);
  ctx.stroke();
  // Hand / mitten
  ctx.fillStyle = gloveCol;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawWren(ctx, pose, opts = {}) {
  const {
    rodAngle = -0.907, bendPx = 0, pullPoint = null,
    winter = false, seated = false, bucket = false,
    animTime = 0, mood = 'calm', light = 1,
    rodColor = '#B98B5A', rodWrapColor = '#6B4426',
    reelColor = '#9AA3AE', showRod = true, lean = 0,
    reeling = false, rim = '#FFE1C2', lightSide = 1,
    starlitGlow = false,
  } = opts;

  const charLight = 0.55 + 0.45 * light;
  const breatheScale = 1 + 0.012 * Math.sin((Math.PI * 2 * animTime) / 3.2);
  const bodyRot = lean * 0.105; // ~ -7 deg back, +5 deg forward
  const coatCol = multiplyLight(winter ? WREN.winterCoat : WREN.coat, charLight);
  const coatShade = multiplyLight(winter ? WREN.winterShade : WREN.coatShade, charLight);
  const coatHem = multiplyLight(winter ? WREN.winterHem : WREN.coatHem, charLight);
  const coatLight = multiplyLight(mixHex(winter ? WREN.winterCoat : WREN.coat, '#FFF8E7', 0.24), charLight);
  const outlineCol = rgba(mixHex(winter ? WREN.winterCoat : WREN.coat, '#10141E', 0.55), 0.60);
  const gloveCol = multiplyLight(winter ? WREN.beanie : WREN.skin, charLight);

  ctx.save();
  ctx.translate(pose.x, pose.y);

  // Ground / dock / bucket shadow.
  if (!seated || bucket) {
    ctx.fillStyle = 'rgba(10,16,30,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Upturned bucket for Frostlight (§3.9).
  if (bucket) {
    const bCol = multiplyLight('#5A6E8A', charLight);
    const bShade = multiplyLight('#3E4E66', charLight);
    const bRim = multiplyLight('#8FA5C8', charLight);
    ctx.fillStyle = bCol;
    ctx.beginPath();
    ctx.moveTo(-20, -24);
    ctx.lineTo(18, -24);
    ctx.lineTo(21, 0);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(bShade, 0.45);
    ctx.fillRect(-20, -24, 14, 24);
    ctx.fillStyle = bRim;
    ctx.beginPath();
    ctx.roundRect(-22, -26, 42, 5, 2);
    ctx.fill();
    ctx.strokeStyle = rgba(mixHex('#5A6E8A', '#0E1420', 0.48), 0.6);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Rotate whole body around feet for fight leans.
  ctx.rotate(bodyRot);

  // Rod geometry in local rotated frame (butt at (4, -44)).
  const localRodAngle = rodAngle - bodyRot;
  const localPull = pullPoint ? (() => {
    const dx = pullPoint.x - pose.x;
    const dy = pullPoint.y - pose.y;
    const c = Math.cos(-bodyRot);
    const s = Math.sin(-bodyRot);
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  })() : null;
  const geo = rodGeometry({ x: 0, y: 0 }, localRodAngle, opts.rodLength || 150, bendPx, localPull);

  // Compute world-space tip & reel for external line drawing.
  const worldPt = (p) => {
    const c = Math.cos(bodyRot);
    const s = Math.sin(bodyRot);
    return { x: pose.x + p.x * c - p.y * s, y: pose.y + p.x * s + p.y * c };
  };

  // Back arm behind torso.
  const shoulderBack = { x: -8, y: -70 * breatheScale };
  const shoulderFront = { x: 10, y: -70 * breatheScale };
  if (mood !== 'cheer') {
    drawArm(ctx, shoulderBack, geo.handRear, coatShade, coatHem, gloveCol, charLight, outlineCol);
  }

  // Legs & boots.
  const trouserCol = multiplyLight(WREN.trousers, charLight);
  const bootCol = multiplyLight(WREN.boot, charLight);
  const soleCol = multiplyLight(WREN.sole, charLight);

  if (seated && !bucket) {
    // Sitting on dock edge (title screen), legs dangling over the water.
    ctx.fillStyle = trouserCol;
    ctx.beginPath();
    ctx.roundRect(-10, -32, 24, 14, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(4, -24, 11, 24, 4);
    ctx.roundRect(12, -22, 11, 24, 4);
    ctx.fill();
    for (const [bx, by] of [[4, 8], [12, 10]]) {
      ctx.fillStyle = bootCol;
      ctx.beginPath(); ctx.roundRect(bx, by - 12, 12, 12, 3); ctx.fill();
      ctx.fillStyle = soleCol;
      ctx.fillRect(bx, by - 3, 14, 3);
    }
  } else if (bucket) {
    // Seated on upturned bucket: thighs horizontal (-6,-26)->(14,-26), shins straight down.
    ctx.fillStyle = trouserCol;
    ctx.strokeStyle = rgba(mixHex(WREN.trousers, '#0A101A', 0.45), 0.6);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, -32, 27, 13, 5);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(5, -26, 12, 20, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = bootCol;
    ctx.beginPath(); ctx.roundRect(5, -13, 14, 13, 4); ctx.fill();
    ctx.fillStyle = soleCol;
    ctx.fillRect(5, -3, 15, 3);
  } else {
    // Standing / knee-bent in fight.
    const kneeShift = Math.abs(lean) > 0.2 ? 3 : 0;
    ctx.fillStyle = trouserCol;
    ctx.beginPath();
    ctx.roundRect(-12, -32 + kneeShift, 24, 20 - kneeShift * 0.4, 4);
    ctx.fill();
    ctx.strokeStyle = rgba(mixHex(WREN.trousers, '#080C14', 0.55), 0.65);
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -24 + kneeShift);
    ctx.lineTo(0, -12);
    ctx.stroke();
    // Boots: back (-13,-14)->(-2,0), front (2,-14)->(14,0).
    for (const [x0, x1] of [[-13, -2], [2, 14]]) {
      ctx.fillStyle = bootCol;
      ctx.beginPath();
      ctx.roundRect(x0, -14, x1 - x0, 14, 4);
      ctx.fill();
      ctx.fillStyle = soleCol;
      ctx.fillRect(x0, -3, x1 - x0 + 2, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x0 + 2, -13, x1 - x0 - 4, 1.4);
    }
  }

  // Raincoat body (§3.13): shoulders (±15, -74) to hem (±21, -30) with centre (0, -28).
  ctx.save();
  ctx.scale(1, breatheScale);
  const traceCoat = () => {
    ctx.beginPath();
    ctx.moveTo(-15, -74);
    ctx.quadraticCurveTo(0, -78, 15, -74);
    ctx.quadraticCurveTo(19, -52, 21, -30);
    ctx.quadraticCurveTo(10, -27.5, 0, -28);
    ctx.quadraticCurveTo(-10, -27.5, -21, -30);
    ctx.quadraticCurveTo(-19, -52, -15, -74);
    ctx.closePath();
  };
  traceCoat();
  const cGrad = ctx.createLinearGradient(-20, -76, 22, -28);
  cGrad.addColorStop(0, coatLight);
  cGrad.addColorStop(0.5, coatCol);
  cGrad.addColorStop(1, coatShade);
  ctx.fillStyle = cGrad;
  ctx.fill();

  // Clip coat for directional shade, hem band & soft folds.
  ctx.save();
  traceCoat();
  ctx.clip();
  ctx.fillStyle = rgba(coatShade, 0.55);
  if (lightSide <= 0) ctx.fillRect(3, -80, 24, 56);
  else ctx.fillRect(-24, -80, 21, 56);
  ctx.fillStyle = coatHem;
  ctx.fillRect(-24, -34, 48, 7);
  // Subtle fold lines
  ctx.strokeStyle = rgba(coatShade, 0.35);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, -54); ctx.quadraticCurveTo(-8, -42, -10, -31);
  ctx.moveTo(4, -52); ctx.quadraticCurveTo(6, -40, 8, -31);
  ctx.stroke();
  ctx.restore();

  traceCoat();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Three toggles & pocket outline.
  ctx.fillStyle = multiplyLight(WREN.toggle, charLight);
  for (const ty of [-66, -56, -46]) {
    ctx.beginPath();
    ctx.roundRect(-2, ty, 5, 2.6, 1.2);
    ctx.fill();
  }
  ctx.strokeStyle = multiplyLight(winter ? '#9A302B' : WREN.pocket, charLight);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(6, -50, 8, 8, 2);
  ctx.stroke();

  // Collar half disc.
  ctx.fillStyle = coatHem;
  ctx.beginPath();
  ctx.arc(0, -74, 11, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Mustard scarf on Frostlight winter outfit (§3.13).
  if (winter) {
    const scarfCol = multiplyLight('#F2B33D', charLight);
    const scarfShade = multiplyLight('#D2922A', charLight);
    const sway = Math.sin(animTime * 2.1) * 2.5;
    ctx.strokeStyle = scarfShade;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -74);
    ctx.quadraticCurveTo(-13, -64 + sway * 0.4, -15 + sway, -54);
    ctx.stroke();
    ctx.fillStyle = scarfCol;
    ctx.beginPath();
    ctx.ellipse(1, -74, 13.5, 5.5, 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Head at (2, -88), radius 18.
  const hx = 2;
  const hy = -88 - (breatheScale - 1) * 30;
  const skinCol = multiplyLight(WREN.skin, charLight);
  const skinShade = multiplyLight(WREN.skinShade, charLight);
  const hairCol = multiplyLight(WREN.hair, charLight);

  ctx.fillStyle = skinCol;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(hx, hy, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft cheek shadow away from light.
  ctx.save();
  ctx.beginPath();
  ctx.arc(hx, hy, 17.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = rgba(skinShade, 0.32);
  ctx.beginPath();
  ctx.arc(hx - 10 * lightSide, hy + 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ear, cheek blush, nose, eye, brow, mouth.
  ctx.fillStyle = skinShade;
  ctx.beginPath();
  ctx.arc(-12, hy + 1, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgba(multiplyLight(WREN.cheek, charLight), 0.65);
  ctx.beginPath();
  ctx.ellipse(10, hy + 5, 4.2, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = multiplyLight('#E3A98A', charLight);
  ctx.beginPath();
  ctx.arc(16, hy + 2, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Eye (blink every ~4 s for 0.12 s).
  const blink = (animTime % 4.1) > 3.98;
  if (blink) {
    ctx.strokeStyle = '#2B2B35';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6.5, hy - 2);
    ctx.lineTo(11.5, hy - 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2B2B35';
    ctx.beginPath();
    ctx.ellipse(9, hy - 2, 2.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.arc(9.8, hy - 3, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrow & mouth.
  const browLift = mood === 'excited' ? -1.8 : mood === 'strained' ? 1.2 : 0;
  ctx.strokeStyle = hairCol;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(9, hy - 5.5 + browLift, 3.6, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  ctx.strokeStyle = '#8A4A3A';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  if (mood === 'excited') {
    ctx.arc(12, hy + 7, 3.4, 0.1 * Math.PI, 0.85 * Math.PI);
  } else if (mood === 'strained') {
    ctx.moveTo(9, hy + 9);
    ctx.quadraticCurveTo(12, hy + 7.4, 15, hy + 9);
  } else {
    ctx.arc(12, hy + 6.5, 3, 0.15 * Math.PI, 0.8 * Math.PI);
  }
  ctx.stroke();

  // Hair curls peeking out under beanie.
  ctx.fillStyle = hairCol;
  for (const [cx, cy] of [[-13, hy - 9], [-9, hy - 11], [10, hy - 11]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beanie dome, ribbed brim, fuzzy pom-pom & highlight arc.
  const beanieCol = multiplyLight(WREN.beanie, charLight);
  const brimCol = multiplyLight(WREN.beanieBrim, charLight);
  const ribCol = multiplyLight(WREN.beanieRib, charLight);
  ctx.fillStyle = beanieCol;
  ctx.beginPath();
  ctx.ellipse(1, hy - 11, 19, 13, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(mixHex(WREN.beanie, '#0A141C', 0.45), 0.6);
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, hy - 11, 14.5, 1.1 * Math.PI, 1.55 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = brimCol;
  ctx.beginPath();
  ctx.roundRect(-18, hy - 13, 38, 6.5, 3);
  ctx.fill();
  ctx.strokeStyle = ribCol;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    const rx = -13 + i * 7;
    ctx.beginPath();
    ctx.moveTo(rx, hy - 13);
    ctx.lineTo(rx, hy - 6.5);
    ctx.stroke();
  }

  // Pom-pom with 6 fuzz puffs.
  const pomCol = multiplyLight(WREN.pom, charLight);
  ctx.fillStyle = pomCol;
  ctx.beginPath();
  ctx.arc(-2, hy - 26, 6, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(-2 + Math.cos(a) * 4.2, hy - 26 + Math.sin(a) * 4.2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Directional rim light along head & coat facing key light.
  ctx.strokeStyle = rgba(rim, 0.50);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (lightSide >= 0) ctx.arc(hx, hy, 18, -0.55, 0.65);
  else ctx.arc(hx, hy, 18, Math.PI - 0.65, Math.PI + 0.55);
  ctx.stroke();

  // Rod drawn before front arm so front hand grips on top.
  if (showRod && mood !== 'cheer') {
    drawRod(ctx, geo, rodColor, rodWrapColor, reelColor, charLight, animTime, reeling, starlitGlow);
  }

  // Front arm (or cheer pose with both arms raised!).
  if (mood === 'cheer') {
    drawArm(ctx, shoulderBack, { x: -24, y: -96 }, coatShade, coatHem, gloveCol, charLight, outlineCol);
    drawArm(ctx, shoulderFront, { x: 26, y: -96 }, coatCol, coatHem, gloveCol, charLight, outlineCol);
  } else {
    drawArm(ctx, shoulderFront, geo.handFront, coatCol, coatHem, gloveCol, charLight, outlineCol);
  }

  ctx.restore();
  return {
    tip: worldPt(geo.tip),
    butt: worldPt(geo.butt),
    reelPos: worldPt(geo.reelPos),
  };
}

export function drawRod(ctx, geo, rodColor, wrapColor, reelColor, light, animTime = 0, reeling = false, starlitGlow = false) {
  const { butt, control, tip, gripDir, reelPos } = geo;
  const qPt = (t) => {
    const u = 1 - t;
    return {
      x: u * u * butt.x + 2 * u * t * control.x + t * t * tip.x,
      y: u * u * butt.y + 2 * u * t * control.y + t * t * tip.y,
    };
  };

  if (starlitGlow && light < 0.72) {
    ctx.strokeStyle = 'rgba(201,211,230,0.28)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(butt.x, butt.y);
    ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
    ctx.stroke();
  }

  // Tapered blank (4 px butt -> 1.5 px tip) + 1 px lighter top edge.
  const steps = 14;
  const baseCol = multiplyLight(rodColor, light);
  const edgeCol = multiplyLight(mixHex(rodColor, '#FFF8E7', 0.35), light);
  ctx.lineCap = 'round';
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const a = qPt(t0);
    const b = qPt(t1);
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = 4.0 - t0 * 2.5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = rgba(edgeCol, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 0.8); ctx.lineTo(b.x, b.y - 0.8); ctx.stroke();
  }

  // Cork grip at butt (first 16%).
  ctx.strokeStyle = multiplyLight('#C9A06B', light);
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(butt.x, butt.y);
  const gEnd = qPt(0.18);
  ctx.lineTo(gEnd.x, gEnd.y);
  ctx.stroke();

  // Three thin wraps at 25%, 50%, 75%.
  ctx.strokeStyle = multiplyLight(wrapColor, light);
  ctx.lineWidth = 3.6;
  for (const t of [0.25, 0.50, 0.75]) {
    const a = qPt(t - 0.012);
    const b = qPt(t + 0.012);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  // Guide rings at 40%, 60%, 80%, 95%.
  ctx.strokeStyle = rgba(multiplyLight('#C9D3E6', Math.max(0.75, light)), 0.9);
  ctx.lineWidth = 1.2;
  for (const t of [0.40, 0.60, 0.80, 0.95]) {
    const p = qPt(t);
    ctx.beginPath();
    ctx.arc(p.x - gripDir.y * 2.2, p.y + gripDir.x * 2.2, 1.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Reel (r=6, darker inner ring, spinning handle knob).
  const rx = reelPos.x;
  const ry = reelPos.y;
  ctx.fillStyle = multiplyLight(reelColor, light);
  ctx.beginPath();
  ctx.arc(rx, ry, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(mixHex(reelColor, '#10141C', 0.45), 0.7);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = rgba(multiplyLight('#2B2118', light), 0.55);
  ctx.beginPath();
  ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
  ctx.fill();

  const hAngle = reeling ? animTime * Math.PI * 8 : 0.9;
  const hx = rx + Math.cos(hAngle) * 7.5;
  const hy = ry + Math.sin(hAngle) * 7.5;
  ctx.strokeStyle = '#3A3F4A';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = multiplyLight('#6B4426', light);
  ctx.beginPath(); ctx.arc(hx, hy, 1.9, 0, Math.PI * 2); ctx.fill();
}
