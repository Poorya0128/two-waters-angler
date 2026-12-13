// The catch card: portrait, weight, stamps, badges and value.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { formatWeight, formatLength, sizeBadge } from '../economy/catch-valuation.js';
import { almanacTotals, stampsFor } from '../economy/almanac-progress.js';
import { ALMANAC_NOTES } from '../data/ui-text.js';
import { RARITY_COLORS } from '../data/ui-colors.js';
import { icon } from './icon-set.js';

export function createCatchCard(el, actions) {
  el.addEventListener('click', () => actions.continueCard());
  return {
    show(game, session, result) {
      const species = session.fish;
      const entry = result.entry;
      const stamps = stampsFor(game.state.almanac, species.id);
      const totals = almanacTotals(game.state.almanac);
      const seal = (label, earned, isNew) => `
        <span class="stamp-seal ${earned ? 'earned' : ''}">${earned ? '✓' : ''}${isNew ? '<span class="new-dot">NEW</span>' : ''}</span>
        <span class="stamp-seal-label">${label}</span>`;
      const badges = [];
      if (entry.newSpecies) badges.push('<span class="catch-badge">NEW SPECIES +50</span>');
      if (entry.clean) badges.push('<span class="catch-badge clean">CLEAN HOOK +15%</span>');
      if (entry.perfect) badges.push('<span class="catch-badge perfect">PERFECT FIGHT +20%</span>');
      if (entry.orderBonus) badges.push(`<span class="catch-badge order">ORDER +${entry.orderBonus}</span>`);
      if (entry.bestBonus) badges.push('<span class="catch-badge perfect">NEW BEST +25</span>');
      const record = result.prevBest > 0
        ? `<span class="catch-record">best ${formatWeight(Math.max(result.prevBest, session.weightLb))}</span>`
        : '<span class="catch-record">first of its kind</span>';
      el.innerHTML = `
        <div class="catch-ribbon ${species.rarity}">${species.rarity.toUpperCase()} · ${sizeBadge(session.weightLb, species)}</div>
        <div class="catch-portrait-wrap">
          <div class="catch-portrait-glow" style="background:${RARITY_COLORS[species.rarity]}"></div>
          <canvas data-role="portrait" style="width:300px;height:88px"></canvas>
        </div>
        <div class="catch-name">${species.name}</div>
        <div class="catch-meta"><span>${formatWeight(session.weightLb)}</span><span>·</span>
          <span>${formatLength(session.weightLb, species)}</span>${record}</div>
        <div class="catch-stamps-bar">
          <span class="catch-stamps-label">ALMANAC</span>
          ${seal('FIRST', stamps.first, entry.newStamps.includes('first'))}
          ${seal('CLEAN', stamps.clean, entry.newStamps.includes('clean'))}
          ${seal('PERFECT', stamps.perfect, entry.newStamps.includes('perfect'))}
          <span class="catch-stamps-progress">${totals.species}/24 · ${totals.stamps}/72</span>
        </div>
        <div class="catch-value-row">
          <span class="catch-badges">${badges.join('')}</span>
          <span class="catch-value">${icon('coin', 22)}${entry.value + entry.bonus}</span>
        </div>
        <div class="catch-footer">
          <span class="catch-note">${ALMANAC_NOTES[species.id]}</span>
          <span class="catch-continue">SPACE to continue</span>
        </div>`;
      el.hidden = false;
      drawPortraitInto(el.querySelector('[data-role="portrait"]'), species.id, { bend: 1.1 });
      el.classList.remove('enter');
      void el.offsetWidth;
      el.classList.add('enter');
    },
    hide() { el.hidden = true; },
  };
}
