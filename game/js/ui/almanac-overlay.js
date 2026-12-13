// The almanac book (§4.12): 24 fish across 2 waters, generic dark silhouettes for unknown, FIRST/TROPHY/HOUR stamps & bite trace.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { speciesOfWater, speciesById } from '../data/species-roster.js';
import { WATERS, waterById } from '../data/waters.js';
import { BITE_HANDS } from '../data/bite-hands.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { PERIODS } from '../core/game-clock.js';
import { ALMANAC_NOTES } from '../data/ui-text.js';
import { almanacTotals, stampsFor } from '../economy/almanac-progress.js';
import { formatWeight } from '../economy/catch-valuation.js';
import { tackleById } from '../data/tackle-catalog.js';
import { handMotion, tapMotion } from '../fishing/bite-director.js';
import { icon } from './icon-set.js';

function drawStaticHandTrace(canvas, handId) {
  const ctx = canvas.getContext('2d');
  const W = 120;
  const H = 26;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(107,86,66,0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(W, 12); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(245,197,66,0.28)';
  ctx.fillRect(W * 0.62, 2, W * 0.30, H - 4);
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const f = i / 40;
    let dy = 0;
    if (f > 0.2 && f < 0.45 && handId !== 'snatch') {
      dy = tapMotion(handId, (f - 0.2) / 0.25).dy * 0.9;
    } else if (f >= 0.62) {
      dy = handMotion(handId, (f - 0.62) / 0.38).dy * 0.45;
    }
    const x = f * W;
    const y = Math.max(3, Math.min(H - 3, 12 + dy));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function createAlmanac(el, actions) {
  let waterId = 'willow';
  let selectedId = null;

  function render(game) {
    const state = game.state;
    const playable = WATERS.filter((w) => w.playable);
    if (!playable.some((w) => w.id === waterId)) waterId = playable[0].id;
    const list = speciesOfWater(waterId);
    if (!selectedId || !list.some((s) => s.id === selectedId)) selectedId = list[0].id;
    const selected = speciesById(selectedId);
    const stamps = stampsFor(state.almanac, selectedId);
    const known = stamps.first;
    const totals = almanacTotals(state.almanac);

    const tabs = playable.map((w) => {
      const found = speciesOfWater(w.id).filter((s) => stampsFor(state.almanac, s.id).first).length;
      return `<button type="button" class="almanac-tab ${waterId === w.id ? 'active' : ''}" data-water="${w.id}"
        style="background:${waterId === w.id ? '#F4E9D2' : (w.id === 'frostlight' ? '#A9CDE6' : '#5FA7A0')}">${w.name.toUpperCase()} ${found}/12</button>`;
    }).join('');

    const cards = list.map((s) => {
      const st = stampsFor(state.almanac, s.id);
      const seal = (earned) => `<span class="stamp-seal ${earned ? 'earned' : ''}">${earned ? '✓' : ''}</span>`;
      return `<button type="button" class="almanac-card card ${selectedId === s.id ? 'selected' : ''}" data-fish="${s.id}">
        <canvas data-species="${s.id}" data-sil="${st.first ? '' : '1'}"></canvas>
        <div class="almanac-card-name">${st.first ? s.name : '???'}</div>
        <div class="almanac-card-stamps">${seal(st.first)}${seal(st.trophy)}${seal(st.hour)}</div>
      </button>`;
    }).join('');

    const water = waterById(waterId);
    const zoneNames = selected.zones.map((z) => water.zones.find((x) => x.id === z).name).join(', ');
    const hours = selected.hours.map((h, i) => `${PERIODS[i].name} ${'●'.repeat(h)}${'○'.repeat(3 - h)}`).join(' · ');
    const depthText = selected.depth === 'bottom' ? 'On the floor' : `${selected.depth[0]}–${selected.depth[1]} m`;
    const fact = (label, value) =>
      `<div class="almanac-fact"><span class="almanac-fact-label">${label}</span><span class="almanac-fact-value">${value}</span></div>`;
    const bigSeal = (label, earned) => `
      <div class="almanac-big-seal">
        <span class="stamp-seal large ${earned ? 'earned' : ''}">${earned ? '✓' : ''}</span>
        <span class="stamp-seal-label">${label}</span>
      </div>`;

    el.innerHTML = `
      <div class="book enter">
        <div class="book-ribbon"></div>
        <div class="almanac-tabs">${tabs}</div>
        <div class="almanac-grid">${cards}</div>
        <div class="almanac-detail">
          <canvas data-detail="${selected.id}" data-sil="${known ? '' : '1'}" style="width:300px;height:110px;display:block;margin:0 auto"></canvas>
          <div class="almanac-detail-name">${known ? selected.name : 'Unknown fish'}</div>
          <div class="almanac-detail-sub">${water.name.toUpperCase()} · ${zoneNames.toUpperCase()} · ${depthText}</div>
          ${fact('BEST HOURS', hours)}
          ${fact('LIKES', known ? (selected.weathers.length ? selected.weathers.map((w) => WEATHERS[w].name).join(' · ') : 'Any weather') : 'Catch one to learn more')}
          ${fact('BAITS', known ? selected.bestLures.map((id) => tackleById(id).name).join(' · ') : 'Catch one to learn more')}
          ${fact('BITE HAND', `<span>${BITE_HANDS[selected.handId].name}</span><canvas class="almanac-hand-trace" data-trace="${selected.handId}" width="240" height="52"></canvas>`)}
          ${fact('RECORD', known ? `best ${formatWeight(stamps.bestLb)} · caught ${stamps.count}` : 'Not caught yet')}
          <div class="almanac-seals-row">
            ${bigSeal('FIRST CATCH', stamps.first)}
            ${bigSeal('TROPHY', stamps.trophy)}
            ${bigSeal('BEST HOUR', stamps.hour)}
          </div>
          <p class="almanac-note">${known ? ALMANAC_NOTES[selected.id] : 'Catch one to learn more.'}</p>
        </div>
        <div class="almanac-footer">
          <span>${totals.species}/24 FISH · ${totals.stamps}/72 STAMPS</span>
          <button type="button" class="btn small secondary" data-act="close">${icon('close', 15)} CLOSE [J]</button>
        </div>
      </div>`;

    el.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species, { silhouette: canvas.dataset.sil === '1' });
    });
    const detail = el.querySelector('canvas[data-detail]');
    if (detail) {
      drawPortraitInto(detail, detail.dataset.detail, { silhouette: detail.dataset.sil === '1', bend: 1.1 });
    }
    const traceCv = el.querySelector('canvas[data-trace]');
    if (traceCv) drawStaticHandTrace(traceCv, traceCv.dataset.trace);

    el.querySelectorAll('[data-water]').forEach((btn) => {
      btn.addEventListener('click', () => { waterId = btn.dataset.water; selectedId = null; render(game); });
    });
    el.querySelectorAll('[data-fish]').forEach((btn) => {
      btn.addEventListener('click', () => { selectedId = btn.dataset.fish; render(game); });
    });
    el.querySelector('[data-act="close"]').addEventListener('click', () => actions.close());
  }

  return {
    show(game) { el.hidden = false; waterId = game.state.waterId; render(game); },
    hide() { el.hidden = true; },
  };
}
