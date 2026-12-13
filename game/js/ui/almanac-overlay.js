// The almanac book: 24 fish, their stamps, and what is known about each.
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
import { icon } from './icon-set.js';

export function createAlmanac(el, actions) {
  let waterId = 'willow';
  let selectedId = null;
  function render(game) {
    const state = game.state;
    const list = speciesOfWater(waterId);
    if (!selectedId || !list.some((s) => s.id === selectedId)) selectedId = list[0].id;
    const selected = speciesById(selectedId);
    const stamps = stampsFor(state.almanac, selectedId);
    const known = stamps.first;
    const totals = almanacTotals(state.almanac);
    const tabs = WATERS.map((w) =>
      `<button type="button" class="almanac-tab" data-water="${w.id}"
        style="background:${waterId === w.id ? '#F4E9D2' : '#B9CFE6'}">${w.name.toUpperCase()}</button>`).join('');
    const cards = list.map((s) => {
      const st = stampsFor(state.almanac, s.id);
      const seal = (earned) => `<span class="stamp-seal ${earned ? 'earned' : ''}">${earned ? '✓' : ''}</span>`;
      return `<button type="button" class="almanac-card card ${selectedId === s.id ? 'selected' : ''}" data-fish="${s.id}">
        <canvas data-species="${s.id}" data-sil="${st.first ? '' : '1'}"></canvas>
        <div class="almanac-card-name">${st.first ? s.name : 'Unknown'}</div>
        <div class="almanac-card-stamps">${seal(st.first)}${seal(st.clean)}${seal(st.perfect)}</div>
      </button>`;
    }).join('');
    const water = waterById(waterId);
    const zoneNames = selected.zones.map((z) => water.zones.find((x) => x.id === z).name).join(' · ');
    const hours = selected.hours.map((h, i) => h > 0 ? `${PERIODS[i].name} ${'●'.repeat(h)}` : null)
      .filter(Boolean).join(' · ');
    const fact = (label, value) =>
      `<div class="almanac-fact"><span class="almanac-fact-label">${label}</span><span class="almanac-fact-value">${value}</span></div>`;
    el.innerHTML = `
      <div class="book enter">
        <div class="book-ribbon"></div>
        <div class="almanac-tabs">${tabs}</div>
        <div class="almanac-grid">${cards}</div>
        <div class="almanac-detail">
          <canvas data-detail="${selected.id}" data-sil="${known ? '' : '1'}" style="width:340px;height:100px;margin-left:60px"></canvas>
          <div class="almanac-detail-name">${known ? selected.name : 'Unknown fish'}</div>
          <div class="almanac-detail-sub">${selected.rarity.toUpperCase()} · ${water.name.toUpperCase()} · ${BITE_HANDS[selected.handId].name.toUpperCase()}</div>
          ${fact('WHERE', zoneNames)}
          ${fact('WHEN', hours)}
          ${fact('WEATHER', selected.weathers.length ? selected.weathers.map((w) => WEATHERS[w].name).join(' · ') : 'Any weather')}
          ${fact('DEPTH', selected.depth === 'bottom' ? 'On the floor' : `${selected.depth[0]}–${selected.depth[1]} m`)}
          ${fact('BEST BAIT', selected.bestLures.map((id) => tackleById(id).name).join(' · '))}
          ${fact('RECORD', known ? `${stamps.count} caught · best ${formatWeight(stamps.bestLb)}` : 'Not caught yet')}
          <p class="almanac-note">${known ? ALMANAC_NOTES[selected.id] : 'Its page is still blank. Watch the float, and it will write itself.'}</p>
        </div>
        <div class="almanac-footer">
          <span>${totals.species}/24 FISH · ${totals.stamps}/72 STAMPS</span>
          <button type="button" class="btn btn secondary" data-act="close">${icon('close', 15)} Close (Esc)</button>
        </div>
      </div>`;
    el.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species, { silhouette: canvas.dataset.sil === '1' });
    });
    const detail = el.querySelector('canvas[data-detail]');
    drawPortraitInto(detail, detail.dataset.detail, { silhouette: detail.dataset.sil === '1', bend: 1.1 });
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
