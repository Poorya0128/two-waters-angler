// The day ledger book: catches on the left, what the day was worth on the right.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { speciesById } from '../data/species-roster.js';
import { BITE_HANDS } from '../data/bite-hands.js';
import { WATERS } from '../data/waters.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { formatClock, PERIODS } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { formatWeight } from '../economy/catch-valuation.js';
import { almanacTotals } from '../economy/almanac-progress.js';
import { TACKLE } from '../data/tackle-catalog.js';
import { icon } from './icon-set.js';

export function createLedgerView(el, actions) {
  function render(game) {
    const state = game.state;
    const ledger = state.ledger;
    const summary = ledger.summary || game.todayTotals();
    const zoneName = (zoneId) => {
      for (const w of WATERS) {
        const z = w.zones.find((x) => x.id === zoneId);
        if (z) return z.short;
      }
      return zoneId || '';
    };
    const shown = ledger.catches.slice(0, 8);
    const rows = shown.map((c, i) => {
      const s = speciesById(c.speciesId);
      return `<div class="ledger-row ${i % 2 ? 'alt' : ''} enter" style="animation-delay:${i * 60}ms">
        <span class="ledger-time">${formatClock(c.minute)}</span>
        <canvas class="ledger-portrait" data-species="${s.id}"></canvas>
        <span class="ledger-name">${s.name}</span>
        <span class="ledger-zone"><span class="zone-name">${zoneName(c.zoneId).toUpperCase()}</span>
          <span class="hand-name">${BITE_HANDS[c.handId] ? BITE_HANDS[c.handId].short : ''}</span></span>
        <span class="ledger-weight">${formatWeight(c.weightLb)}</span>
        <span class="ledger-coin">${c.value + (c.bonus || 0)}</span>
        ${c.newSpecies ? '<span class="ledger-new-stamp stamp stamp-new">NEW</span>' : '<span></span>'}
      </div>`;
    }).join('');
    const hourCounts = PERIODS.map((p) =>
      ledger.catches.filter((c) => c.minute >= p.from && c.minute < p.to).length);
    const hourBar = PERIODS.map((p, i) =>
      `<div style="flex:${Math.max(0.4, hourCounts[i])};background:${PERIOD_COLORS[p.id]}"></div>`).join('');
    const orders = state.orders.map((o) => {
      const s = speciesById(o.speciesId);
      return `<div class="ledger-order-line"><span>${o.filled ? '✓' : '○'} ${s.name} ≥ ${formatWeight(o.targetLb)}</span>
        <span class="order-reward">+${o.bonus}</span></div>`;
    }).join('');
    const totals = almanacTotals(state.almanac);
    const best = ledger.catches.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
    const affordable = TACKLE.filter((t) => !state.owned.includes(t.id) && state.purse >= t.price);
    const nextGoal = TACKLE.filter((t) => !state.owned.includes(t.id))
      .sort((a, b) => a.price - b.price)[0];
    el.innerHTML = `
      <div class="book enter">
        <div class="book-ribbon"></div>
        <div class="ledger-left">
          <div class="ledger-title">Day ${state.day} Ledger</div>
          <div class="ledger-subtitle">${ledger.waters.map((id) => WATERS.find((w) => w.id === id).name.toUpperCase()).join(' · ') || 'NO WATER FISHED'} · ${ledger.catches.length} FISH</div>
          <div class="ledger-cols"><span>TIME</span><span></span><span>FISH</span><span>ZONE / HAND</span><span>WEIGHT</span><span style="text-align:right">COIN</span><span></span></div>
          ${rows || '<div class="ledger-more">No fish today. The water keeps its secrets.</div>'}
          ${ledger.catches.length > shown.length ? `<div class="ledger-more">…and ${ledger.catches.length - shown.length} more in the creel</div>` : ''}
          <div class="ledger-stats">${ledger.casts} casts · ${ledger.snaps} snapped · ${ledger.thrown} thrown · ${ledger.snags} snagged</div>
          <div class="ledger-cards">
            <div class="ledger-card">
              <div class="ledger-card-title">OTTILIE'S ORDERS</div>
              ${orders}
            </div>
            <div class="ledger-card">
              <div class="ledger-card-title">STAMPS &amp; HOURS</div>
              <div class="hour-bar">${hourBar}</div>
              <div class="hour-counts">Dawn ${hourCounts[0]} · Day ${hourCounts[1]} · Dusk ${hourCounts[2]} · Night ${hourCounts[3]}</div>
              <div class="hour-counts">${totals.species}/24 fish · ${totals.stamps}/72 stamps</div>
            </div>
          </div>
        </div>
        <div class="ledger-right">
          <div class="worth-title">What the day was worth</div>
          <div class="day-total"><span class="day-total-number">${summary.total}</span><span class="day-total-unit">coins</span></div>
          <div class="breakdown-line"><span>Fish sold</span><span class="dots"></span><span class="value">${summary.fishSold}</span></div>
          <div class="breakdown-line"><span>Bonuses (new ${summary.newSpecies} · orders ${summary.ordersFilled} · best ${summary.bestBeats})</span><span class="dots"></span><span class="value">${summary.bonuses}</span></div>
          <div class="breakdown-line breakdown-total"><span>Total</span><span class="dots"></span><span class="value">${summary.total}</span></div>
          <div class="purse-line">Purse ${summary.startPurse} → ${state.purse} coins</div>
          ${best ? `<div class="best-catch-card">
            <canvas data-best="${best.speciesId}" style="width:216px;height:86px"></canvas>
            <div class="best-catch-name">${speciesById(best.speciesId).name} ${best.newSpecies ? '<span class="stamp stamp-new">NEW</span>' : ''}</div>
            <div class="best-catch-caption">Best of the day · ${formatWeight(best.weightLb)} · ${best.value + (best.bonus || 0)} coins</div>
          </div>` : ''}
          <div class="ledger-side-card" style="top:336px">
            <div class="ledger-card-title">TOMORROW</div>
            <div class="ledger-order-line">${icon(WEATHERS[state.forecast.willow].icon, 15)} Willow Dock — ${WEATHERS[state.forecast.willow].name}</div>
            <div class="ledger-order-line">${icon(WEATHERS[state.forecast.frostlight].icon, 15)} Frostlight Shelf — ${WEATHERS[state.forecast.frostlight].name}</div>
            <div class="ledger-order-line">${state.aurora ? 'Aurora tonight — legends stir.' : 'No aurora tonight.'}</div>
          </div>
          <div class="afford-ribbon">${affordable.length
            ? `Now affordable: ${affordable.slice(0, 2).map((t) => `${t.name.toUpperCase()} (${t.price.toLocaleString('en-GB')})`).join(' · ')}${affordable.length > 2 ? ` · +${affordable.length - 2} MORE` : ''}`
            : nextGoal ? `Next goal: ${nextGoal.name} — ${nextGoal.price.toLocaleString('en-GB')} coins` : 'Every piece of tackle is yours.'}</div>
          <div class="ledger-buttons">
            <button type="button" class="btn btn primary large" data-act="sleep">Sleep — start Day ${state.day + 1}</button>
            <button type="button" class="btn btn secondary" data-act="shop">Visit the shop</button>
          </div>
          <div class="ledger-keys">ENTER sleep · B shop</div>
        </div>
        <div class="ledger-strip">2 WATERS · 6 ZONES · 4 HOURS · 6 WEATHERS · 24 FISH · 6 BITE HANDS · 31 TACKLE · 72 ALMANAC STAMPS</div>
      </div>`;
    el.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species);
    });
    const bestCanvas = el.querySelector('canvas[data-best]');
    if (bestCanvas) drawPortraitInto(bestCanvas, bestCanvas.dataset.best, { bend: 1.1 });
    el.querySelector('[data-act="sleep"]').addEventListener('click', () => actions.sleep());
    el.querySelector('[data-act="shop"]').addEventListener('click', () => actions.openShop());
    el.querySelector('[data-act="sleep"]').focus();
  }
  return {
    show(game) { el.hidden = false; render(game); },
    hide() { el.hidden = true; },
  };
}
