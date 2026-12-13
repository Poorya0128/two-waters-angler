// The catch card (420x260 at stage 520, 4): portrait, stats, FIRST/TROPHY/HOUR seals, badges & coin (§4.6).
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { formatWeight, formatLength, sizeClassOf } from '../economy/catch-valuation.js';
import { almanacTotals, stampsFor } from '../economy/almanac-progress.js';
import { speciesOfWater } from '../data/species-roster.js';
import { tackleById } from '../data/tackle-catalog.js';
import { ALMANAC_NOTES } from '../data/ui-text.js';
import { RARITY_COLORS } from '../data/ui-colors.js';
import { icon } from './icon-set.js';

export function createCatchCard(el, actions) {
  el.addEventListener('click', () => actions.continueCard());
  return {
    show(game, session, result) {
      const species = session.fish;
      const water = game.water;
      const entry = result.entry || {};
      const stamps = stampsFor(game.state.almanac, species.id);
      const totals = almanacTotals(game.state.almanac);
      const waterList = speciesOfWater(water.id);
      const waterFound = waterList.filter((s) => Boolean(game.state.almanac[s.id]?.first)).length;
      const newStamps = entry.newStamps || [];

      const seal = (label, key, earned) => {
        const isNew = newStamps.includes(key);
        return `
          <span class="stamp-seal ${earned ? 'earned' : ''}">${earned ? '✓' : ''}${isNew ? '<span class="new-dot">NEW</span>' : ''}</span>
          <span class="stamp-seal-label">${label}</span>`;
      };

      const allBadges = [];
      if (entry.isNew || entry.newSpecies) {
        allBadges.push('<span class="catch-badge">NEW IN ALMANAC</span>');
      }
      if (entry.clean) {
        allBadges.push('<span class="catch-badge clean">CLEAN +10%</span>');
      }
      if (entry.perfect) {
        allBadges.push('<span class="catch-badge perfect">PERFECT +20%</span>');
      }
      if (entry.orderBonus) {
        allBadges.push(`<span class="catch-badge order">ORDER +${entry.orderBonus}</span>`);
      }
      const shownBadges = allBadges.slice(0, 2);
      if (allBadges.length > 2) {
        shownBadges.push(`<span class="catch-badge more">+${allBadges.length - 2}</span>`);
      }

      const bestBait = tackleById(species.bestLures[0])?.name || '';
      const prevBest = result.prevBestLb ?? result.prevBest ?? entry.prevBestLb;
      const isNewRecord = !prevBest || session.weightLb > prevBest;
      const recordLine = isNewRecord
        ? `RECORD (NEW!) · BAIT: ${bestBait.toUpperCase()}`
        : `PREV ${formatWeight(prevBest)} · BAIT: ${bestBait.toUpperCase()}`;

      const coinVal = entry.coin ?? entry.value ?? 0;
      const cls = sizeClassOf(session.weightLb, species);
      const catchNum = game.state.ledger.catches.length;

      el.innerHTML = `
        <div class="catch-ribbon ${species.rarity}">${species.rarity.toUpperCase()} · ${water.name.toUpperCase()}</div>
        <div class="catch-portrait-wrap">
          <div class="catch-portrait-glow" style="background:${RARITY_COLORS[species.rarity]}"></div>
          <canvas data-role="portrait" style="width:300px;height:88px"></canvas>
        </div>
        <div class="catch-name">${species.name}</div>
        <div class="catch-meta">
          <span>${formatWeight(session.weightLb)} · ${formatLength(session.weightLb, species)}</span>
          <span class="size-badge size-${cls}">${cls}</span>
          <span class="catch-record">${recordLine}</span>
        </div>
        <div class="catch-stamps-bar">
          <span class="catch-stamps-label">STAMPS:</span>
          ${seal('FIRST', 'first', stamps.first)}
          ${seal('TROPHY', 'trophy', stamps.trophy)}
          ${seal('HOUR', 'hour', stamps.hour)}
          <span class="catch-stamps-progress">${water.id === 'frostlight' ? 'FROSTLIGHT' : 'WILLOW'} ${waterFound}/12</span>
        </div>
        <div class="catch-value-row">
          <span class="catch-badges">${shownBadges.join('')}</span>
          <span class="catch-value">${icon('coin', 20)}+${coinVal.toLocaleString('en-GB')}</span>
        </div>
        <div class="catch-footer">
          <span class="catch-note">${ALMANAC_NOTES[species.id] || ''}</span>
          <span class="catch-continue">CATCH #${catchNum} TODAY · ANY KEY TO CONTINUE</span>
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
