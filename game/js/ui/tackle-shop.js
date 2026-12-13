// The Bent Hook shop (§4.10): speech bubble, 2 counter notices, 212x50 canvas cards, Rig Check, Comparison diagrams & 5 stat chips.
import { TACKLE, SHOP_TABS, tackleById, tackleOfKind } from '../data/tackle-catalog.js';
import { OTTILIE } from '../data/ui-text.js';
import { icon } from './icon-set.js';
import { speciesById, speciesOfWater } from '../data/species-roster.js';
import { waterById, floorDepthAt, distToX } from '../data/waters.js';
import { paintMiniValleyMap } from '../world/valley-map-painter.js';
import { formatWeight } from '../economy/catch-valuation.js';
import { canvasFont } from '../core/font-loader.js';
import { clamp } from '../core/math-kit.js';

const KIND_ICONS = { rod: 'rod', reel: 'reel', line: 'line', lure: 'lure', float: 'float', pass: 'pass' };

function cardBars(item) {
  switch (item.kind) {
    case 'rod':
      return [
        ['REACH', item.reach / 45, `${item.reach} m`],
        ['AIM', item.mark / 0.28, item.mark.toFixed(2)],
      ];
    case 'reel':
      return [
        ['SPEED', item.speed / 2.8, `${item.speed.toFixed(1)} m/s`],
        ['DRAG', (1.02 - item.slip) / 0.75, `${Math.round(item.dragAt * 100)}%`],
      ];
    case 'line':
      return [
        ['STRENGTH', item.strength / 42, `${item.strength} lb`],
        ['STEALTH', item.stealth, `${Math.round(item.stealth * 100)}%`],
      ];
    case 'lure':
      return [
        ['DEPTH', item.bottom ? 1 : item.surface ? 0.08 : clamp(item.defaultDepth / 8, 0.1, 1), item.bottom ? 'Floor' : item.surface ? 'Surf.' : `${item.defaultDepth.toFixed(1)} m`],
        ['SINK', clamp(item.sink / 1.5, 0.08, 1), `${item.sink.toFixed(1)} m/s`],
      ];
    case 'float':
      return [
        ['SHOWS', item.amplitude / 2.0, `${item.amplitude.toFixed(1)}×`],
        ['WINDOW', clamp(0.2 + item.windowBonus / 0.14 * 0.8, 0.2, 1), `+${item.windowBonus.toFixed(2)} s`],
      ];
    default:
      return [];
  }
}

function chipLines(slot, item) {
  if (slot === 'rod') return [`ROD · ${item.short.toUpperCase()}`, `${item.reach} m · ${item.mark.toFixed(2)} aim`];
  if (slot === 'reel') return [`REEL · ${item.short.toUpperCase()}`, `${item.speed.toFixed(1)} m/s · ${Math.round(item.dragAt * 100)}% drag`];
  if (slot === 'line') return [`LINE · ${item.short.toUpperCase()}`, `${item.strength} lb · ${Math.round(item.stealth * 100)}% st.`];
  if (slot === 'lure') return [`LURE · ${item.short.toUpperCase()}`, `${item.defaultDepth.toFixed(1)} m · ${item.sink.toFixed(1)} m/s`];
  return [`FLOAT · ${item.short.toUpperCase()}`, `${item.amplitude.toFixed(1)}× · +${item.windowBonus.toFixed(2)} s`];
}

function drawItemArt(canvas, item) {
  const ctx = canvas.getContext('2d');
  const W = 208;
  const H = 48;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (item.kind === 'rod') {
    ctx.strokeStyle = item.blank || '#B98B5A';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(22, 40); ctx.quadraticCurveTo(106, 20, 186, 9); ctx.stroke();
    ctx.strokeStyle = item.wraps || '#6B4426';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const f = 0.28 + i * 0.19;
      ctx.beginPath();
      ctx.moveTo(22 + 164 * f, 40 - 31 * f - 2);
      ctx.lineTo(22 + 164 * f + 2, 40 - 31 * f + 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5A3A24';
    ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(18, 42); ctx.lineTo(42, 34); ctx.stroke();
    ctx.fillStyle = '#C9A04A';
    ctx.beginPath(); ctx.arc(46, 36, 5.5, 0, Math.PI * 2); ctx.fill();
  } else if (item.kind === 'reel') {
    ctx.fillStyle = item.color || '#9AA3AE';
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(100, 24, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FBF5E8';
    ctx.beginPath(); ctx.arc(100, 24, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(100, 24); ctx.lineTo(122, 34); ctx.stroke();
    ctx.fillStyle = '#6B4426';
    ctx.beginPath(); ctx.arc(124, 35, 4, 0, Math.PI * 2); ctx.fill();
  } else if (item.kind === 'line') {
    ctx.fillStyle = '#E9D9B8';
    ctx.strokeStyle = '#6B5642';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(78, 8, 52, 32, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = item.color || '#CFE8FF';
    ctx.lineWidth = 3.2;
    for (let x = 86; x <= 122; x += 6) {
      ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, 38); ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(130, 22); ctx.quadraticCurveTo(156, 12, 172, 34); ctx.stroke();
  } else if (item.kind === 'lure') {
    ctx.strokeStyle = 'rgba(47,181,168,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(24, 34); ctx.quadraticCurveTo(64, 30, 104, 34); ctx.quadraticCurveTo(144, 38, 184, 34);
    ctx.stroke();
    const id = item.id;
    if (id === 'worm' || id === 'grub') {
      ctx.strokeStyle = id === 'worm' ? '#B95848' : '#E0475B';
      ctx.lineWidth = id === 'worm' ? 4.5 : 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(84, 24);
      ctx.bezierCurveTo(96, 12, 112, 34, 126, 20);
      ctx.stroke();
    } else if (id === 'corn' || id === 'gold' || id === 'bread') {
      ctx.fillStyle = id === 'gold' ? '#F5C542' : id === 'corn' ? '#F0BE3D' : '#FFF1D2';
      ctx.strokeStyle = '#9C6B12';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(104, 22, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (id === 'gold') {
        ctx.strokeStyle = 'rgba(245,197,66,0.55)';
        ctx.beginPath(); ctx.arc(104, 22, 15, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (id === 'spoon') {
      ctx.fillStyle = '#D8DEE8';
      ctx.strokeStyle = '#4B5568';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(104, 22, 17, 8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'plug') {
      ctx.fillStyle = '#E0661F';
      ctx.strokeStyle = '#3A1606';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(104, 22, 19, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF6'; ctx.beginPath(); ctx.arc(115, 20, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = id === 'glow' ? '#6FFFE0' : id === 'cricket' ? '#4C7A34' : '#FF8A3D';
      ctx.strokeStyle = '#2B2118';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(104, 22, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#3F4A5C'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(104, 31, 4.5, 0, Math.PI); ctx.stroke();
  } else if (item.kind === 'float') {
    ctx.strokeStyle = 'rgba(47,181,168,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(26, 26); ctx.lineTo(182, 26); ctx.stroke();
    ctx.strokeStyle = '#2B2118'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 7); ctx.lineTo(104, 41); ctx.stroke();
    if (item.id === 'cork') {
      ctx.fillStyle = '#C98A4E'; ctx.strokeStyle = '#6B4426'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(104, 24, 9, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (item.id === 'feather') {
      ctx.fillStyle = '#FFFDF6'; ctx.strokeStyle = '#6B5642'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(104, 22, 4.5, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E0475B'; ctx.fillRect(101.5, 9, 5, 6);
    } else if (item.id === 'slider') {
      ctx.fillStyle = '#2FB5A8'; ctx.strokeStyle = '#0E5A54'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(104, 25, 6, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F5C542'; ctx.fillRect(101.5, 8, 5, 6);
    } else {
      ctx.fillStyle = '#F5C542';
      ctx.beginPath(); ctx.arc(104, 15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#17837A';
      ctx.beginPath(); ctx.ellipse(104, 26, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#E9D9B8'; ctx.strokeStyle = '#9C6B12'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(42, 8, 124, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B2118';
    ctx.font = canvasFont('condensed', 800, 14);
    ctx.textAlign = 'center';
    ctx.fillText('FROSTLIGHT SLED PASS', 104, 29);
  }
}

function drawRodsDiagram(canvas, waterId, equippedRod, selectedRod) {
  const ctx = canvas.getContext('2d');
  const W = 700;
  const H = 68;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const water = waterById(waterId);
  const maxD = 43;
  const xForDist = (d) => 36 + ((W - 56) * d) / maxD;

  // Water backdrop and zones.
  ctx.fillStyle = '#DCECEF';
  ctx.fillRect(0, 18, W, H - 18);
  for (let i = 0; i < water.zones.length; i++) {
    const z = water.zones[i];
    const d0 = water.id === 'willow' ? (i === 0 ? 0 : (z.x0 - 120) / 20) : Math.max(0, water.holes[i].distM - 3);
    const d1 = water.id === 'willow' ? (z.x1 - 120) / 20 : water.holes[i].distM + 3;
    ctx.fillStyle = i === 0 ? 'rgba(95,167,160,0.18)' : i === 1 ? 'rgba(47,111,116,0.22)' : 'rgba(19,57,68,0.25)';
    ctx.fillRect(xForDist(d0), 18, xForDist(d1) - xForDist(d0), H - 18);
    ctx.fillStyle = '#2B2118';
    ctx.font = canvasFont('condensed', 800, 13);
    ctx.textAlign = 'center';
    ctx.fillText(z.name.toUpperCase(), (xForDist(d0) + xForDist(d1)) / 2, 32);
  }
  if (water.id === 'frostlight') {
    for (const h of water.holes) {
      const hx = xForDist(h.distM);
      ctx.fillStyle = '#121A2A';
      ctx.beginPath(); ctx.ellipse(hx, 18, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B2118';
      ctx.font = canvasFont('condensed', 800, 13);
      ctx.textAlign = 'center';
      ctx.fillText(`${h.distM} m`, hx, 50);
    }
  }

  // Floor line.
  ctx.strokeStyle = '#4B5E3E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let d = 0; d <= 41; d += 2) {
    const fd = floorDepthAt(water, distToX(d));
    const px = xForDist(d);
    const py = 22 + clamp(fd, 1, 10.6) * 4;
    if (d === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Dock/ice edge on left.
  ctx.fillStyle = '#6B4426';
  ctx.fillRect(0, 14, 36, 12);

  // Five reach arcs.
  for (const rod of tackleOfKind('rod')) {
    const isSel = selectedRod && rod.id === selectedRod.id;
    const isEq = equippedRod && rod.id === equippedRod.id;
    const tx = xForDist(rod.reach);
    ctx.save();
    ctx.strokeStyle = isSel ? '#E0661F' : isEq ? '#17837A' : 'rgba(107,86,66,0.35)';
    ctx.lineWidth = isSel ? 2.4 : isEq ? 2 : 1.2;
    ctx.setLineDash(isSel ? [5, 3] : [3, 4]);
    ctx.beginPath();
    ctx.moveTo(28, 15);
    ctx.quadraticCurveTo((28 + tx) / 2, -6, tx, 18);
    ctx.stroke();
    ctx.restore();
    if (isSel || isEq) {
      ctx.fillStyle = isSel ? '#E0661F' : '#17837A';
      ctx.font = canvasFont('condensed', 800, 13);
      ctx.textAlign = 'center';
      ctx.fillText(`${rod.reach} m`, tx, 13);
    }
  }

  // Glowing cream Target Ring at selected rod reach.
  if (selectedRod) {
    const tx = xForDist(selectedRod.reach);
    ctx.strokeStyle = '#FFF3C4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tx, 18, 9, 3.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function createTackleShop(el, actions) {
  let tab = 'rod';
  let selectedId = null;
  let speech = '';
  let previewWater = 'willow';

  function render(game) {
    const state = game.state;
    const frostPlayable = Boolean(waterById('frostlight')?.playable);
    const visibleTabs = SHOP_TABS.filter((t) => frostPlayable || t.id !== 'pass');
    if (!visibleTabs.some((t) => t.id === tab)) tab = 'rod';

    const items = tackleOfKind(tab);
    if (!selectedId || !items.some((i) => i.id === selectedId)) {
      selectedId = items.find((i) => !state.owned.includes(i.id))?.id || items[0].id;
    }
    const selected = tackleById(selectedId);
    const owned = state.owned.includes(selectedId);
    const equippedId = selected.kind === 'pass' ? null : state.equipped[selected.kind];
    const equippedItem = equippedId ? tackleById(equippedId) : null;

    const hour = state.minute;
    const greeting = hour < 720 ? OTTILIE.greetings.morning
      : hour < 1020 ? OTTILIE.greetings.afternoon
      : hour < 1200 ? OTTILIE.greetings.evening : OTTILIE.greetings.night;

    const totalItems = visibleTabs.reduce((s, t) => s + tackleOfKind(t.id).length, 0);
    const totalOwned = state.owned.filter((id) => frostPlayable || tackleById(id)?.kind !== 'pass').length;

    const tabsHtml = visibleTabs.map((t) => {
      const list = tackleOfKind(t.id);
      const count = list.filter((i) => state.owned.includes(i.id)).length;
      return `<button type="button" class="tab ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.label} <span class="tab-count">${count}/${list.length}</span></button>`;
    }).join('');

    const cardsHtml = items.map((item) => {
      const isOwned = state.owned.includes(item.id);
      const isEquipped = equippedId === item.id;
      const isSelected = selectedId === item.id;
      const canBuy = !isOwned && state.purse >= item.price;
      const bars = cardBars(item).map(([lbl, frac, val]) => `
        <div class="shop-stat-row">
          <span class="shop-stat-label">${lbl}</span>
          <span class="shop-stat-bar"><span class="shop-stat-fill" style="width:${clamp(frac, 0.06, 1) * 100}%"></span></span>
          <span class="shop-stat-val">${val}</span>
        </div>`).join('');

      let actionBtn;
      if (isEquipped) {
        actionBtn = `<div class="equipped-badge card-btn">${icon('check', 14)} EQUIPPED</div>`;
      } else if (isOwned) {
        actionBtn = item.kind === 'pass'
          ? '<div class="equipped-badge card-btn">OWNED</div>'
          : `<button type="button" class="btn small secondary card-btn" data-card-equip="${item.id}">EQUIP</button>`;
      } else {
        actionBtn = `<button type="button" class="btn small coin card-btn" data-card-buy="${item.id}" ${canBuy ? '' : 'disabled'}>
          ${canBuy ? `BUY · ${item.price.toLocaleString('en-GB')}` : `NEED ${(item.price - state.purse).toLocaleString('en-GB')} MORE`}
        </button>`;
      }

      return `<div class="shop-card card ${isSelected ? 'selected' : ''}" data-item="${item.id}" tabindex="0" role="button" aria-label="${item.name}">
        ${isSelected ? '<span class="selected-ribbon">SELECTED</span>' : ''}
        <canvas class="item-art" data-art="${item.id}" width="416" height="96"></canvas>
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-effect">${item.effect}</div>
        <div class="shop-card-stats">${bars}</div>
        ${actionBtn}
      </div>`;
    }).join('');

    // Rig Check panel in Slot #6 for 5-item tabs (rod, reel, or pass).
    let rigCheckHtml = '';
    if (tab === 'rod' || tab === 'reel' || tab === 'float') {
      const targetWater = selected.kind === 'rod' && selected.reach >= 34 && state.unlockedWaters.includes('frostlight')
        ? waterById('frostlight') : waterById(state.waterId);
      const targetReach = selected.kind === 'rod' ? selected.reach : tackleById(state.equipped.rod).reach;
      const deepZone = targetReach >= 26
        ? targetWater.zones[targetWater.zones.length - 1]
        : targetWater.zones[Math.min(1, targetWater.zones.length - 1)];

      const eqReel = tackleById(state.equipped.reel);
      const nextReel = tackleOfKind('reel').find((r) => r.dragAt < eqReel.dragAt && !state.owned.includes(r.id));
      const eqLine = tackleById(state.equipped.line);
      const zoneClasses = speciesOfWater(targetWater.id)
        .filter((s) => s.zones.includes(deepZone.id) && s.rarity !== 'legendary')
        .map((s) => (s.id === 'copper-carp' ? 20 : s.lineClass));
      const needLb = zoneClasses.length ? Math.max(10, ...zoneClasses) : 10;
      const lineOk = eqLine.strength >= needLb;
      const eqLure = tackleById(state.equipped.lure);
      const zoneLureGood = speciesOfWater(targetWater.id)
        .some((s) => s.zones.includes(deepZone.id) && s.bestLures.includes(eqLure.id));
      const eqFloat = tackleById(state.equipped.float);

      rigCheckHtml = `<div class="rig-check">
        <div class="rig-check-title">RIG CHECK · ${deepZone.name.toUpperCase()}</div>
        <button type="button" class="rig-row" data-jump="reel">
          <span class="rig-slot">REEL</span>
          <span class="rig-text">${eqReel.short} (${Math.round(eqReel.dragAt * 100)}%)${nextReel ? ` · next ${nextReel.short}` : ''} →</span>
        </button>
        <button type="button" class="rig-row ${lineOk ? 'good' : 'warn'}" data-jump="line">
          <span class="rig-slot">LINE</span>
          <span class="rig-text">${eqLine.short} ${eqLine.strength} lb · ${lineOk ? '✓ Holds zone' : `Needs ${needLb} lb`} →</span>
        </button>
        <button type="button" class="rig-row ${zoneLureGood ? 'good' : 'warn'}" data-jump="lure">
          <span class="rig-slot">LURE</span>
          <span class="rig-text">${eqLure.short} · ${zoneLureGood ? '✓ Matches zone' : 'Try Shrimp / Gold'} →</span>
        </button>
        <button type="button" class="rig-row good" data-jump="float">
          <span class="rig-slot">FLOAT</span>
          <span class="rig-text">${eqFloat.short} ${eqFloat.amplitude.toFixed(1)}× · +${eqFloat.windowBonus.toFixed(2)} s →</span>
        </button>
      </div>`;
    }

    // Counter-front notices.
    const ordersHtml = state.orders.map((o) => {
      const s = speciesById(o.speciesId);
      const rwd = o.reward ?? o.bonus ?? 0;
      return `<div class="notice-order">
        <div class="order-name">${o.filled ? '✓' : '○'} ${s.name} ≥ ${formatWeight(o.targetLb)}</div>
        <div class="order-reward">${o.filled ? `Filled · +${rwd} at day's end` : `REWARD · ${rwd} coin`}</div>
      </div>`;
    }).join('');

    const frostLocked = frostPlayable && !state.unlockedWaters.includes('frostlight');
    const passItem = tackleById('frostlight-sled');
    const passNeed = Math.max(0, passItem.price - state.purse);
    const secondNotice = frostLocked
      ? `<button type="button" class="counter-notice pass-flyer" data-act="go-pass" style="left:262px;top:594px;width:218px;height:148px;transform:rotate(1.2deg)">
          <span class="pin" style="background:#C9A04A"></span>
          <canvas id="mini-valley-canvas" width="396" height="176" style="width:198px;height:88px"></canvas>
          <div class="pass-flyer-banner">${passNeed === 0 ? `SLED PASS · ${passItem.price.toLocaleString('en-GB')} COIN →` : `NEED ${passNeed.toLocaleString('en-GB')} MORE`}</div>
        </button>`
      : `<div class="counter-notice" style="left:262px;top:594px;width:218px;height:148px;transform:rotate(1.2deg)">
          <span class="pin" style="background:#C9A04A"></span>
          <div class="notice-title">VALLEY FORECAST</div>
          <div class="notice-order"><div class="order-name">Willow Dock</div><div class="order-reward">${state.forecast.willow.toUpperCase()}</div></div>
          <div class="notice-order"><div class="order-name">Frostlight</div><div class="order-reward">${state.forecast.frostlight.toUpperCase()}</div></div>
        </div>`;

    // Comparison box header & content.
    const afterBuy = !owned && state.purse >= selected.price ? ` · AFTER BUY: ${(state.purse - selected.price).toLocaleString('en-GB')}` : '';
    let compTitle = selected.name;
    let compDeltas = '';
    let compBody = '';

    if (tab === 'rod') {
      compTitle = `Reach: ${waterById(previewWater).name}`;
      const dReach = equippedItem ? selected.reach - equippedItem.reach : 0;
      const dLean = equippedItem ? Math.round((selected.leanPower - equippedItem.leanPower) * 100) : 0;
      compDeltas = `${dReach >= 0 ? `+${dReach}` : dReach} m REACH · ${dLean >= 0 ? `+${dLean}` : dLean}% LEAN${afterBuy}`;
      const toggle = frostPlayable ? `<div class="water-toggle">
        <button type="button" class="${previewWater === 'willow' ? 'active' : ''}" data-pwater="willow">WILLOW</button>
        <button type="button" class="${previewWater === 'frostlight' ? 'active' : ''}" data-pwater="frostlight">FROSTLIGHT</button>
      </div>` : '';
      const eqMark = equippedItem ? equippedItem.mark : 0.14;
      const selMark = selected.mark;
      const waterObj = waterById(previewWater);
      const reachedZones = waterObj.zones.filter((z) => distToX(selected.reach) >= z.x0);
      const farZone = reachedZones[reachedZones.length - 1] || waterObj.zones[0];
      const highlightFish = speciesOfWater(waterObj.id).find((s) => s.zones.includes(farZone.id) && s.rarity === 'legendary')
        || speciesOfWater(waterObj.id).find((s) => s.zones.includes(farZone.id));
      compBody = `
        <div class="power-strip-row">
          <span class="power-strip-label">CAST POWER BAR · GOLD MARK ${eqMark.toFixed(2)} → ${selMark.toFixed(2)}</span>
          <div class="mini-power-capsule">
            <span class="mini-mark eq" style="left:${(1 - eqMark) * 100}%;width:${eqMark * 100}%"></span>
            <span class="mini-mark sel" style="left:${(1 - selMark) * 100}%;width:${selMark * 100}%"></span>
          </div>
          ${toggle}
        </div>
        <canvas id="shop-rods-diagram" width="1400" height="136" style="width:700px;height:68px"></canvas>
        <div class="compare-sentence">${selected.name.toUpperCase()} reaches ${farZone.name}, home to ${highlightFish ? highlightFish.name : 'big fish'}.</div>`;
    } else if (tab === 'reel') {
      compTitle = 'When the drag slips';
      const dSpd = equippedItem ? (selected.speed - equippedItem.speed).toFixed(1) : '0';
      compDeltas = `${Number(dSpd) >= 0 ? `+${dSpd}` : dSpd} m/s · DRAG ${Math.round(selected.dragAt * 100)}%${afterBuy}`;
      const bars = tackleOfKind('reel').map((r) => `<div class="compare-mini-row">
        <span class="mini-r-name">${r.short.toUpperCase()}</span>
        <span class="mini-r-track"><span class="mini-r-fill ${r.id === selected.id ? 'sel' : ''}" style="width:${r.dragAt * 100}%"></span></span>
        <span class="mini-r-val">${Math.round(r.dragAt * 100)}% / slip ${r.slip.toFixed(2)}</span>
      </div>`).join('');
      compBody = `<div class="compare-grid-bars">${bars}</div><div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    } else if (tab === 'line') {
      compTitle = 'What holds what';
      const dStr = equippedItem ? selected.strength - equippedItem.strength : 0;
      compDeltas = `${dStr >= 0 ? `+${dStr}` : dStr} lb · STEALTH ${Math.round(selected.stealth * 100)}%${afterBuy}`;
      const benchmarks = ['pebble-perch', 'copper-carp', 'reedline-pike', 'glacier-laker', 'old-gilt-jaw'];
      const row = benchmarks.map((id) => {
        const sp = speciesById(id);
        const holds = selected.strength >= sp.lineClass;
        return `<span class="hold-pill ${holds ? 'yes' : 'no'}">${holds ? '✓' : '✗'} ${sp.name} (${sp.lineClass} lb)</span>`;
      }).join('');
      compBody = `<div class="hold-row">${row}</div><div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    } else if (tab === 'lure') {
      compTitle = 'Who bites what';
      compDeltas = `DEPTH ${selected.bottom ? 'FLOOR' : `${selected.defaultDepth.toFixed(1)} m`} · SINK ${selected.sink.toFixed(1)} m/s${afterBuy}`;
      const favs = TACKLE.length ? speciesOfWater(state.waterId).concat(frostPlayable ? speciesOfWater('frostlight') : [])
        .filter((s) => s.bestLures.includes(selected.id)).slice(0, 6) : [];
      compBody = `<div class="hold-row">${favs.map((s) => `<span class="hold-pill yes">${s.name}</span>`).join('')}</div>
        <div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    } else if (tab === 'float') {
      compTitle = 'How a tap looks';
      compDeltas = `${selected.amplitude.toFixed(1)}× SHOW · +${selected.windowBonus.toFixed(2)} s WINDOW${afterBuy}`;
      compBody = `<div class="hold-row">
        <span class="hold-pill yes">Cork 1.0×</span>
        <span class="hold-pill yes">Feather 1.8× · +0.08 s</span>
        <span class="hold-pill yes">Slider 1.2× · calm waves</span>
        <span class="hold-pill yes">Lantern 1.4× · +0.12 s</span>
      </div><div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    } else {
      compTitle = 'Frostlight Shelf · The Frozen Lake';
      compDeltas = frostLocked ? `UNLOCKS NEW WATER${afterBuy}` : 'UNLOCKED';
      compBody = `<div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    }

    const rigChipsHtml = ['rod', 'reel', 'line', 'lure', 'float'].map((slot) => {
      const item = tackleById(state.equipped[slot]);
      const [line1, line2] = chipLines(slot, item);
      return `<button type="button" class="rig-chip ${tab === slot ? 'active' : ''}" data-rig="${slot}">
        <span class="rig-chip-name">${line1}</span>
        <span class="rig-chip-stats">${line2}</span>
      </button>`;
    }).join('');

    el.innerHTML = `
      <div class="shop-speech paper-panel">${speech || greeting}</div>
      <div class="counter-notice" style="left:22px;top:594px;width:222px;height:146px;transform:rotate(-1.2deg)">
        <span class="pin" style="background:#C8452C"></span>
        <div class="notice-title">OTTILIE'S ORDERS</div>
        ${ordersHtml}
        <div class="notice-footer">Day ${state.day} · Paid at day's end</div>
      </div>
      ${secondNotice}
      <div class="shop-panel paper-panel">
        <div class="shop-header">
          <div>
            <div class="shop-title">The Bent Hook</div>
            <div class="shop-subtitle">TACKLE &amp; BAIT · OTTILIE BRAMBLEBY, PROPRIETOR</div>
          </div>
          <div class="shop-purse">
            <div class="shop-purse-amount">${icon('coin', 22)} ${state.purse.toLocaleString('en-GB')} <span class="shop-coin-unit">COIN</span></div>
            <div class="shop-owned-tally">${totalOwned}/${totalItems} OWNED</div>
          </div>
        </div>
        <div class="shop-tabs tabs">${tabsHtml}</div>
        <div class="shop-grid">${cardsHtml}${rigCheckHtml}</div>
        <div class="shop-compare">
          <div class="compare-header">
            <span class="compare-title">${compTitle}</span>
            <span class="compare-deltas">${compDeltas}</span>
          </div>
          <div class="compare-body">${compBody}</div>
        </div>
        <div class="shop-bottom">
          <button type="button" class="btn small ghost-paper shop-back-btn" data-act="back">BACK [Esc]</button>
          <div class="rig-chips">${rigChipsHtml}</div>
        </div>
      </div>`;

    el.querySelectorAll('canvas[data-art]').forEach((cv) => {
      const it = tackleById(cv.dataset.art);
      if (it) drawItemArt(cv, it);
    });
    const miniMap = el.querySelector('#mini-valley-canvas');
    if (miniMap) {
      const mctx = miniMap.getContext('2d');
      mctx.setTransform(2, 0, 0, 2, 0, 0);
      paintMiniValleyMap(mctx, 198, 88, frostLocked);
    }
    const rodDiag = el.querySelector('#shop-rods-diagram');
    if (rodDiag && tab === 'rod') {
      drawRodsDiagram(rodDiag, previewWater, equippedItem, selected);
    }

    el.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.tab;
        selectedId = null;
        speech = OTTILIE.tabs[tab];
        render(game);
      });
    });
    el.querySelectorAll('[data-item]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-card-buy], [data-card-equip]')) return;
        selectedId = card.dataset.item;
        speech = OTTILIE.items[selectedId] || '';
        render(game);
      });
    });
    el.querySelectorAll('[data-card-buy]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedId = btn.dataset.cardBuy;
        const result = actions.buy(selectedId);
        speech = result.ok ? OTTILIE.purchase : OTTILIE.cannotAfford;
        render(game);
      });
    });
    el.querySelectorAll('[data-card-equip]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedId = btn.dataset.cardEquip;
        actions.equip(selectedId);
        render(game);
      });
    });
    el.querySelectorAll('[data-jump], [data-rig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.jump || btn.dataset.rig;
        selectedId = state.equipped[tab];
        speech = OTTILIE.tabs[tab] || '';
        render(game);
      });
    });
    el.querySelectorAll('[data-pwater]').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewWater = btn.dataset.pwater;
        render(game);
      });
    });
    const goPass = el.querySelector('[data-act="go-pass"]');
    if (goPass) goPass.addEventListener('click', () => {
      tab = 'pass';
      selectedId = 'frostlight-sled';
      speech = OTTILIE.tabs.pass;
      render(game);
    });
    el.querySelector('[data-act="back"]').addEventListener('click', () => actions.closeShop());
  }

  return {
    show(game, openTab) {
      el.hidden = false;
      previewWater = game.state.waterId || 'willow';
      if (openTab && SHOP_TABS.some((t) => t.id === openTab)) tab = openTab;
      selectedId = null;
      speech = '';
      render(game);
    },
    hide() { el.hidden = true; },
    refresh(game) { if (!el.hidden) render(game); },
    setTab(next) { tab = next; selectedId = null; },
    selectItem(id) { selectedId = id; speech = OTTILIE.items[id] || ''; },
  };
}
