// Wren, the angler: mustard raincoat, teal beanie, hands solved onto the rod.
import { twoBoneElbow, clamp } from '../core/math-kit.js';
import { rgba, multiplyLight } from '../core/color-kit.js';

export const WREN = {
  coat: '#E0A030', coatShade: '#B8761F', coatLight: '#F5C542',
  beanie: '#17837A', beanieShade: '#0E5A54', skin: '#F2C49B', skinShade: '#D99E72',
  hair: '#6B4426', trousers: '#3A4A5E', boots: '#7A3E34', scarf: '#C8452C',
  winterCoat: '#2E6E8E', winterShade: '#1F4E66',
};

export function rodGeometry(pose, rodAngle, rodLength = 150) {
  const handRear = { x: pose.x + 14, y: pose.y - 62 };
  const gripDir = { x: Math.cos(rodAngle), y: Math.sin(rodAngle) };
  const handFront = {
    x: handRear.x + gripDir.x * 26,
    y: handRear.y + gripDir.y * 26,
  };
  const butt = { x: handRear.x - gripDir.x * 16, y: handRear.y - gripDir.y * 16 };
  const tip = {
    x: handRear.x + gripDir.x * rodLength,
    y: handRear.y + gripDir.y * rodLength,
  };
  return { handRear, handFront, butt, tip, gripDir };
}

export function drawWren(ctx, pose, opts = {}) {
  const {
    rodAngle = -0.5, bend = 0, winter = false, seated = false,
    animTime = 0, mood = 'calm', light = 1, rodColor = '#B98B5A',
    reelColor = '#9AA3AE', showRod = true, lean = 0,
  } = opts;
  const breathe = Math.sin(animTime * 1.5) * 1.1;
  const x = pose.x;
  const groundY = pose.y;
  const hipY = groundY - (seated ? 34 : 52);
  const shoulder = { x: x + lean * 14, y: hipY - 44 + breathe * 0.4 };
  const coat = multiplyLight(winter ? WREN.winterCoat : WREN.coat, light);
  const coatShade = multiplyLight(winter ? WREN.winterShade : WREN.coatShade, light);
  const coatLight = multiplyLight(winter ? '#4E94B4' : WREN.coatLight, light);

  ctx.save();
  // Shadow.
  ctx.fillStyle = 'rgba(10,16,30,0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 6, groundY + 3, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs and boots.
  ctx.lineCap = 'round';
  if (seated) {
    ctx.strokeStyle = multiplyLight(WREN.trousers, light);
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x - 4, hipY + 4);
    ctx.quadraticCurveTo(x + 22, hipY + 8, x + 24, groundY - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 10, hipY + 6);
    ctx.quadraticCurveTo(x + 12, hipY + 14, x + 12, groundY - 6);
    ctx.stroke();
    drawBoot(ctx, x + 24, groundY, light);
    drawBoot(ctx, x + 12, groundY - 2, light);
  } else {
    ctx.strokeStyle = multiplyLight(WREN.trousers, light);
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x - 3, hipY + 6);
    ctx.quadraticCurveTo(x - 6 - lean * 4, groundY - 26, x - 9, groundY - 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 5, hipY + 6);
    ctx.quadraticCurveTo(x + 12 + lean * 5, groundY - 28, x + 15, groundY - 9);
    ctx.stroke();
    drawBoot(ctx, x - 9, groundY, light);
    drawBoot(ctx, x + 15, groundY, light);
  }

  // Coat body.
  const coatGrad = ctx.createLinearGradient(x - 24, shoulder.y, x + 26, hipY + 22);
  coatGrad.addColorStop(0, coatLight);
  coatGrad.addColorStop(0.55, coat);
  coatGrad.addColorStop(1, coatShade);
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 17, shoulder.y - 4);
  ctx.quadraticCurveTo(shoulder.x + 4, shoulder.y - 13, shoulder.x + 19, shoulder.y - 2);
  ctx.quadraticCurveTo(shoulder.x + 24, hipY - 8, x + 21, hipY + 20);
  ctx.quadraticCurveTo(x + 2, hipY + 27, x - 20, hipY + 20);
  ctx.quadraticCurveTo(shoulder.x - 23, hipY - 10, shoulder.x - 17, shoulder.y - 4);
  ctx.closePath();
  ctx.fill();
  // Coat hem band and pocket.
  ctx.fillStyle = rgba(coatShade, 0.85);
  ctx.beginPath();
  ctx.roundRect(x - 20, hipY + 14, 41, 7, 3);
  ctx.fill();
  ctx.fillStyle = rgba(coatShade, 0.7);
  ctx.beginPath();
  ctx.roundRect(x + 4, hipY - 2, 14, 13, 3);
  ctx.fill();
  // Buttons.
  ctx.fillStyle = multiplyLight('#6B4426', light);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(shoulder.x + 13, shoulder.y + 12 + i * 15, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Scarf.
  const scarfWave = Math.sin(animTime * 2.2) * 3;
  ctx.strokeStyle = multiplyLight(WREN.scarf, light);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 8, shoulder.y - 8);
  ctx.quadraticCurveTo(shoulder.x - 26, shoulder.y + 2 + scarfWave, shoulder.x - 30, shoulder.y + 20 + scarfWave);
  ctx.stroke();
  ctx.fillStyle = multiplyLight(WREN.scarf, light);
  ctx.beginPath();
  ctx.ellipse(shoulder.x + 3, shoulder.y - 9, 15, 7, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Rod behind the front hand, in front of the body.
  const geo = rodGeometry({ x, y: groundY - (seated ? 18 : 0) }, rodAngle, opts.rodLength || 150);
  if (showRod) drawRod(ctx, geo, bend, rodColor, reelColor, light, animTime);

  // Arms to the hands on the rod.
  const shoulderFront = { x: shoulder.x + 10, y: shoulder.y + 4 };
  const shoulderBack = { x: shoulder.x - 6, y: shoulder.y + 6 };
  drawArm(ctx, shoulderBack, geo.handRear, coatShade, light, winter);
  drawArm(ctx, shoulderFront, geo.handFront, coat, light, winter);
  drawHand(ctx, geo.handRear, light, winter);
  drawHand(ctx, geo.handFront, light, winter);

  // Head.
  const head = { x: shoulder.x + 5 + lean * 4, y: shoulder.y - 26 + breathe * 0.3 };
  // Hair behind.
  ctx.fillStyle = multiplyLight(WREN.hair, light);
  ctx.beginPath();
  ctx.ellipse(head.x - 8, head.y + 8, 11, 17, 0.24, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = multiplyLight(WREN.skin, light);
  ctx.beginPath();
  ctx.ellipse(head.x, head.y, 15.5, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(multiplyLight(WREN.skinShade, light), 0.55);
  ctx.beginPath();
  ctx.ellipse(head.x - 9, head.y + 4, 7, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Nose and cheek.
  ctx.fillStyle = multiplyLight(WREN.skinShade, light);
  ctx.beginPath();
  ctx.ellipse(head.x + 15, head.y + 3, 3.4, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,130,110,0.5)';
  ctx.beginPath();
  ctx.ellipse(head.x + 7, head.y + 7, 4.6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye, brow, mouth.
  const blink = (animTime % 4.2) > 4.05;
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(head.x + 5, head.y - 1);
    ctx.lineTo(head.x + 11, head.y - 1);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2B2118';
    ctx.beginPath();
    ctx.ellipse(head.x + 8, head.y - 1, 2.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(head.x + 8.8, head.y - 2.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = multiplyLight(WREN.hair, light);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const browLift = mood === 'excited' ? -3 : mood === 'strained' ? 1.5 : 0;
  ctx.moveTo(head.x + 3, head.y - 7 + browLift);
  ctx.quadraticCurveTo(head.x + 8, head.y - 9 + browLift, head.x + 13, head.y - 6.5 + browLift);
  ctx.stroke();
  ctx.strokeStyle = '#8A4A3C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mood === 'excited') {
    ctx.arc(head.x + 9, head.y + 8, 4.4, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (mood === 'strained') {
    ctx.moveTo(head.x + 5, head.y + 11);
    ctx.quadraticCurveTo(head.x + 9, head.y + 9.4, head.x + 13, head.y + 11);
  } else {
    ctx.arc(head.x + 8, head.y + 7, 4.6, 0.25 * Math.PI, 0.7 * Math.PI);
  }
  ctx.stroke();
  // Beanie with pompom.
  ctx.fillStyle = multiplyLight(WREN.beanie, light);
  ctx.beginPath();
  ctx.ellipse(head.x - 1, head.y - 11, 17, 12.5, -0.06, Math.PI, 0);
  ctx.quadraticCurveTo(head.x + 16, head.y - 6, head.x - 18, head.y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = multiplyLight(WREN.beanieShade, light);
  ctx.beginPath();
  ctx.roundRect(head.x - 18, head.y - 11, 35, 7.5, 3.5);
  ctx.fill();
  ctx.strokeStyle = rgba(multiplyLight(WREN.beanie, light), 0.8);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(head.x - 14 + i * 5.6, head.y - 11);
    ctx.lineTo(head.x - 14 + i * 5.6, head.y - 4);
    ctx.stroke();
  }
  ctx.fillStyle = multiplyLight('#F4E9D2', light);
  ctx.beginPath();
  ctx.arc(head.x - 3, head.y - 24, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return geo;
}

function drawBoot(ctx, x, groundY, light) {
  ctx.fillStyle = multiplyLight(WREN.boots, light);
  ctx.beginPath();
  ctx.roundRect(x - 7, groundY - 13, 14, 13, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - 7, groundY - 5, 20, 5.5, 2.5);
  ctx.fill();
  ctx.fillStyle = rgba(multiplyLight('#5E2E26', light), 0.9);
  ctx.fillRect(x - 7, groundY - 2, 20, 2.4);
}

function drawArm(ctx, shoulder, hand, color, light, winter) {
  const elbow = twoBoneElbow(shoulder, hand, 30, 30, 1);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 12.5;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.quadraticCurveTo(elbow.x, elbow.y, hand.x, hand.y);
  ctx.stroke();
  // Cuff.
  ctx.strokeStyle = multiplyLight(winter ? WREN.beanie : WREN.scarf, light);
  ctx.lineWidth = 9;
  ctx.beginPath();
  const cuff = {
    x: elbow.x + (hand.x - elbow.x) * 0.78,
    y: elbow.y + (hand.y - elbow.y) * 0.78,
  };
  ctx.moveTo(cuff.x, cuff.y);
  ctx.lineTo(hand.x, hand.y);
  ctx.stroke();
}

function drawHand(ctx, hand, light, winter) {
  ctx.fillStyle = multiplyLight(winter ? '#C8452C' : WREN.skin, light);
  ctx.beginPath();
  ctx.ellipse(hand.x, hand.y, 6.4, 5.4, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawRod(ctx, geo, bend, rodColor, reelColor, light, animTime = 0) {
  const { butt, tip, gripDir } = geo;
  const perp = { x: -gripDir.y, y: gripDir.x };
  const curve = (t) => ({
    x: butt.x + (tip.x - butt.x) * t + perp.x * bend * 34 * t * t,
    y: butt.y + (tip.y - butt.y) * t + perp.y * bend * 34 * t * t,
  });
  // Blank with taper.
  for (let i = 0; i < 12; i++) {
    const a = curve(i / 12);
    const b = curve((i + 1) / 12);
    ctx.strokeStyle = multiplyLight(rodColor, light);
    ctx.lineWidth = 5.2 - i * 0.34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Cork grip.
  ctx.strokeStyle = multiplyLight('#C9A06B', light);
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(butt.x, butt.y);
  const gripEnd = curve(0.24);
  ctx.lineTo(gripEnd.x, gripEnd.y);
  ctx.stroke();
  // Guides.
  ctx.strokeStyle = rgba(multiplyLight('#3A3F4A', light), 0.9);
  ctx.lineWidth = 1.6;
  for (const t of [0.42, 0.62, 0.8, 0.93, 1]) {
    const p = curve(t);
    ctx.beginPath();
    ctx.arc(p.x + perp.x * 3.4, p.y + perp.y * 3.4, 3.2 - t * 1.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Reel.
  const reelAt = curve(0.17);
  const rx = reelAt.x + perp.x * 11;
  const ry = reelAt.y + perp.y * 11;
  ctx.fillStyle = multiplyLight(reelColor, light);
  ctx.beginPath();
  ctx.ellipse(rx, ry, 9.5, 11, Math.atan2(gripDir.y, gripDir.x), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(multiplyLight('#2B2118', light), 0.65);
  ctx.beginPath();
  ctx.ellipse(rx, ry, 5.4, 6.6, Math.atan2(gripDir.y, gripDir.x), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = multiplyLight('#3A3F4A', light);
  ctx.lineWidth = 2.4;
  const handleA = animTime * 0.0 + 0.8;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + Math.cos(handleA) * 13, ry + Math.sin(handleA) * 13);
  ctx.stroke();
  ctx.fillStyle = multiplyLight('#6B4426', light);
  ctx.beginPath();
  ctx.arc(rx + Math.cos(handleA) * 14, ry + Math.sin(handleA) * 14, 3.4, 0, Math.PI * 2);
  ctx.fill();
  return { tip: curve(1), curve };
}
