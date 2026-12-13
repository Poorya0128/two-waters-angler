// Ottilie Brambleby the otter: large warm shopkeeper bust behind The Bent Hook counter (§3.13).
import { rgba, mixHex, multiplyLight } from '../core/color-kit.js';

export function drawOttilie(ctx, x, counterTopY, opts = {}) {
  const { animTime = 0, light = 1, scale = 1, nodProgress = 0, rim = '#FFE1C2' } = opts;
  const charLight = 0.55 + 0.45 * light;
  const bob = Math.sin(animTime * 1.5) * 1.5;
  const nodAngle = nodProgress > 0 ? Math.sin(nodProgress * Math.PI) * 0.105 : 0; // ~6 deg nod

  const fur = multiplyLight('#7A5236', charLight);
  const furDark = multiplyLight('#6A452C', charLight);
  const furInner = multiplyLight('#4F3220', charLight);
  const cheekFur = multiplyLight('#8A6040', charLight);
  const creamFur = multiplyLight('#C9A27E', charLight);
  const cardi = multiplyLight('#5E8C61', charLight);
  const cardiShade = multiplyLight('#4C7550', charLight);
  const apron = multiplyLight('#E9DCC0', charLight);
  const outlineCol = rgba(mixHex('#7A5236', '#100C08', 0.5), 0.60);

  ctx.save();
  ctx.translate(x, counterTopY);
  ctx.scale(scale, scale);

  // 1. Torso rising from counter top y=0 (±95) up to shoulders (±70, -120).
  const traceTorso = () => {
    ctx.beginPath();
    ctx.moveTo(-95, 0);
    ctx.quadraticCurveTo(-92, -88, -70, -120);
    ctx.quadraticCurveTo(0, -138, 70, -120);
    ctx.quadraticCurveTo(92, -88, 95, 0);
    ctx.closePath();
  };
  traceTorso();
  const cGrad = ctx.createLinearGradient(-90, -120, 90, 0);
  cGrad.addColorStop(0, cardi);
  cGrad.addColorStop(0.65, cardi);
  cGrad.addColorStop(1, cardiShade);
  ctx.fillStyle = cGrad;
  ctx.fill();
  ctx.save();
  traceTorso();
  ctx.clip();
  ctx.fillStyle = rgba(cardiShade, 0.55);
  ctx.fillRect(28, -140, 75, 145);
  ctx.restore();
  traceTorso();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Apron bib (-40, -110) to (40, 0) in #E9DCC0 with embroidered gold fish and pocket lures.
  ctx.fillStyle = apron;
  ctx.strokeStyle = rgba('#8A6A3A', 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-40, -110, 80, 114, 6);
  ctx.fill();
  ctx.stroke();
  // Apron neck strap hint
  ctx.strokeStyle = apron;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-34, -108); ctx.lineTo(-24, -126);
  ctx.moveTo(34, -108); ctx.lineTo(24, -126);
  ctx.stroke();

  // Four cardigan buttons at x -8 (visible beside/left edge of apron or cardigan edge at -48).
  ctx.fillStyle = apron;
  ctx.strokeStyle = rgba('#8A6A3A', 0.5);
  ctx.lineWidth = 1;
  for (const by of [-100, -76, -52, -28]) {
    ctx.beginPath();
    ctx.arc(-50, by, 4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Embroidered gold fish outline on apron bib.
  ctx.strokeStyle = multiplyLight('#C9A04A', charLight);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -76);
  ctx.quadraticCurveTo(0, -86, 12, -76);
  ctx.quadraticCurveTo(0, -66, -14, -76);
  ctx.moveTo(-14, -76); ctx.lineTo(-20, -82); ctx.lineTo(-20, -70); ctx.closePath();
  ctx.stroke();

  // Pocket with two small lures sticking out (one red, one silver).
  ctx.fillStyle = rgba(multiplyLight('#D8C49C', charLight), 0.7);
  ctx.strokeStyle = rgba('#8A6A3A', 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-24, -44, 48, 30, 4);
  ctx.fill(); ctx.stroke();
  // Red lure
  ctx.fillStyle = '#D9544D';
  ctx.beginPath(); ctx.ellipse(-10, -49, 4.5, 8, -0.25, 0, Math.PI * 2); ctx.fill();
  // Silver lure
  ctx.fillStyle = '#D8DEE8';
  ctx.beginPath(); ctx.ellipse(8, -50, 4, 9, 0.2, 0, Math.PI * 2); ctx.fill();

  // 2. Chest fur ellipse (0, -122), radii 40x18.
  ctx.fillStyle = creamFur;
  ctx.beginPath();
  ctx.ellipse(0, -122, 40, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head group (bob + nod).
  ctx.save();
  ctx.translate(0, -178 + bob);
  ctx.rotate(nodAngle);

  // 4. Ears (±50, -36 relative to -178 -> -214).
  for (const sx of [-50, 50]) {
    ctx.fillStyle = furDark;
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(sx, -36, 12, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = furInner;
    ctx.beginPath();
    ctx.arc(sx, -36, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Yellow pencil behind her right ear (viewer's left: -50).
  ctx.save();
  ctx.translate(-52, -46);
  ctx.rotate(-0.42);
  ctx.fillStyle = '#E0A030';
  ctx.fillRect(-3, -24, 6, 36);
  ctx.fillStyle = '#F29B8B';
  ctx.fillRect(-3, -28, 6, 5);
  ctx.fillStyle = '#E9DCC0';
  ctx.beginPath(); ctx.moveTo(-3, 12); ctx.lineTo(0, 18); ctx.lineTo(3, 12); ctx.closePath(); ctx.fill();
  ctx.restore();

  // 3. Head ellipse (0, 0) local (= (0, -178) world), radii 62x52.
  const hGrad = ctx.createRadialGradient(-16, -16, 8, 0, 0, 64);
  hGrad.addColorStop(0, cheekFur);
  hGrad.addColorStop(0.7, fur);
  hGrad.addColorStop(1, furDark);
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 52, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Rim light on head top-left (facing lantern).
  ctx.strokeStyle = rgba(rim, 0.42);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 52, 0, Math.PI * 0.9, Math.PI * 1.55);
  ctx.stroke();

  // Cheeks (±34, +18 local -> -160 world), radii 26x20.
  ctx.fillStyle = cheekFur;
  for (const sx of [-34, 34]) {
    ctx.beginPath();
    ctx.ellipse(sx, 18, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Muzzle (0, +20 local -> -158 world), radii 34x24.
  ctx.fillStyle = creamFur;
  ctx.beginPath();
  ctx.ellipse(0, 20, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nose rounded triangle centred at (0, +8 local -> -170 world), 22x14.
  ctx.fillStyle = '#2E1C14';
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.quadraticCurveTo(0, 0, 10, 2);
  ctx.quadraticCurveTo(11, 9, 0, 15);
  ctx.quadraticCurveTo(-11, 9, -10, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,244,220,0.45)';
  ctx.beginPath();
  ctx.ellipse(-3, 5, 2.6, 1.5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // "w" mouth under the nose.
  ctx.strokeStyle = '#2E1C14';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 15); ctx.lineTo(0, 20);
  ctx.moveTo(-10, 22);
  ctx.quadraticCurveTo(-5, 26, 0, 20);
  ctx.quadraticCurveTo(5, 26, 10, 22);
  ctx.stroke();

  // Whiskers: 3 per side starting at (±26, 18), 40 px long, subtle twitch.
  const twitch = Math.sin(animTime * 2.8) * 1.4;
  ctx.strokeStyle = 'rgba(244,233,210,0.82)';
  ctx.lineWidth = 1.4;
  for (const dir of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(dir * 26, 18 + i * 4);
      ctx.quadraticCurveTo(
        dir * 46, 16 + i * 7 + twitch * 0.5,
        dir * 66, 18 + i * 11 + twitch,
      );
      ctx.stroke();
    }
  }

  // 5. Eyes & round brass glasses (±22, -8 local -> -186 world).
  const blink = (animTime % 4.3) > 4.16;
  for (const sx of [-22, 22]) {
    if (blink) {
      ctx.strokeStyle = '#1A120D';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(sx - 6, -8); ctx.lineTo(sx + 6, -8); ctx.stroke();
    } else {
      ctx.fillStyle = '#1A120D';
      ctx.beginPath();
      ctx.arc(sx, -8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.arc(sx - 2.4, -10.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lens glass & diagonal glint
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(sx, -8, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.50)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx - 9, -17); ctx.lineTo(sx - 2, -22); ctx.stroke();
    // Brass ring r=17, 3 px
    ctx.strokeStyle = multiplyLight('#C8A04A', Math.max(0.75, charLight));
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, -8, 17, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Glasses bridge arc
  ctx.strokeStyle = multiplyLight('#C8A04A', Math.max(0.75, charLight));
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -7, 6, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  ctx.restore(); // end head

  // 7. Sleeves curving down to paws on counter (±60, -4), right paw polishing a silver spoon lure.
  ctx.strokeStyle = cardiShade;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-72, -104); ctx.quadraticCurveTo(-84, -48, -60, -8);
  ctx.stroke();
  ctx.strokeStyle = cardi;
  ctx.beginPath();
  ctx.moveTo(72, -104); ctx.quadraticCurveTo(86, -48, 62, -8);
  ctx.stroke();

  ctx.fillStyle = furDark;
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(-60, -4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  const polishDx = Math.sin((animTime * Math.PI * 2) / 1.2) * 4;
  // Silver spoon lure on counter under right paw
  ctx.fillStyle = '#D8DEE8';
  ctx.strokeStyle = '#6A7A8C';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(48, -1, 16, 6.5, -0.15, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(44, -3, 7, 2.2, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Polishing cloth + right paw moving ±4 px
  ctx.fillStyle = apron;
  ctx.beginPath();
  ctx.ellipse(58 + polishDx, -5, 14, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.ellipse(62 + polishDx, -7, 17, 9.5, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  ctx.restore();
}
