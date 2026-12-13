// The day ledger book (§4.11): catches & orders/stamps left; total, best catch, 24-fish mini-grid, forecast & actions right.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { speciesById, speciesOfWater } from '../data/species-roster.js';
import { BITE_HANDS } from '../data/bite-hands.js';
import { WATERS, waterById } from '../data/waters.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { formatClock, PERIODS } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { formatWeight, sizeClassOf } from '../economy/catch-valuation.js';
import { almanacTotals } from '../economy/almanac-progress.js';
import { TACKLE, tackleById } from '../data/tackle-catalog.js';
import { currentCounts, contentStripText } from '../data/content-counts.js';
import { icon, squiggle } from './icon-set.js';

function forecastTip(waterId, weatherId) {
  const list = speciesOfWater(waterId).filter((s) => s.weathers.includes(weatherId));
  const pick = list[0] || speciesOfWater(waterId)[0];
  const water = waterById(waterId);
  const zone = water.zones.find((z) => z.id === pick.zones[0]);
  return `${pick.name} feed in ${zone ? zone.name : water.name}.`;
}

export function createLedgerView(el, actions) {
  function render(game) {
    const state = game.state;
    const ledger = state.ledger;
    const totalsNow = game.todayTotals();
    const summary = ledger.summary || {
      ...totalsNow,
      startPurse: ledger.startPurse ?? state.purse,
      purseBefore: ledger.startPurse ?? state.purse,
      purseAfter: state.purse,
    };

    const zoneShort = (zoneId) => {
      for (const w of WATERS) {
        const z = w.zones.find((x) => x.id === zoneId);
        if (z) return z.short;
      }
      return zoneId || '';
    };
    const zoneFull = (zoneId) => {
      for (const w of WATERS) {
        const z = w.zones.find((x) => x.id === zoneId);
        if (z) return z.name;
      }
      return zoneId || '';
    };

    const shown = ledger.catches.slice(0, 9);
    const compact = shown.length >= 8;
    const rows = shown.map((c, i) => {
      const s = speciesById(c.speciesId);
      const cls = c.sizeClass || sizeClassOf(c.weightLb, s);
      const coin = c.coin ?? c.value ?? 0;
      const cleanTag = c.clean ? `<span class="ledger-tag clean" title="Clean hook-set">${icon('hook', 13)}</span>` : '';
      const perfTag = c.perfect ? `<span class="ledger-tag perfect" title="Perfect fight">${icon('star', 13)}</span>` : '';
      const isNew = Boolean(c.isNew || c.newSpecies);
      return `<div class="ledger-row ${compact ? 'compact ' : ''}${i % 2 ? 'alt ' : ''}enter" style="animation-delay:${i * 60}ms">
        <span class="ledger-time">${formatClock(c.minute)}</span>
        <canvas class="ledger-portrait" data-species="${s.id}"></canvas>
        <span class="ledger-name-wrap"><span class="ledger-name">${s.name}</span>${cleanTag}${perfTag}</span>
        <span class="ledger-zone"><span class="zone-name">${zoneShort(c.zoneId)}</span><span class="hand-name"> / ${BITE_HANDS[c.handId] ? BITE_HANDS[c.handId].short : ''}</span></span>
        <span class="ledger-weight">${formatWeight(c.weightLb)}</span>
        <span class="ledger-size"><span class="size-badge size-${cls}">${cls}</span></span>
        <span class="ledger-coin">${coin.toLocaleString('en-GB')}${isNew ? '<span class="ledger-new-stamp stamp">NEW</span>' : ''}</span>
      </div>`;
    }).join('');

    const hourCounts = PERIODS.map((p) =>
      ledger.catches.filter((c) => c.minute >= p.from && c.minute < p.to).length);
    const hourBar = PERIODS.map((p, i) =>
      `<div style="flex:${Math.max(0.35, hourCounts[i])};background:${PERIOD_COLORS[p.id]}"></div>`).join('');

    // Sum stamps earned today from catches.
    let earnedFirst = 0;
    let earnedTrophy = 0;
    let earnedHour = 0;
    let cleanCount = 0;
    let perfectCount = 0;
    for (const c of ledger.catches) {
      if (c.clean) cleanCount++;
      if (c.perfect) perfectCount++;
      for (const st of (c.newStamps || [])) {
        if (st === 'first') earnedFirst++;
        if (st === 'trophy') earnedTrophy++;
        if (st === 'hour') earnedHour++;
      }
    }
    const totalEarnedStamps = earnedFirst + earnedTrophy + earnedHour;
    const stampParts = [];
    if (earnedFirst) stampParts.push(`${earnedFirst} FIRST`);
    if (earnedTrophy) stampParts.push(`${earnedTrophy} TROPHY`);
    if (earnedHour) stampParts.push(`${earnedHour} HOUR`);
    const stampsSummary = totalEarnedStamps
      ? `${totalEarnedStamps} STAMPS EARNED · ${stampParts.join(' · ')}`
      : 'NO NEW STAMPS TODAY';

    const ordersHtml = state.orders.map((o) => {
      const s = speciesById(o.speciesId);
      const rwd = o.reward ?? o.bonus ?? 0;
      return `<div class="ledger-order-line ${o.filled ? 'filled' : ''}">
        <span class="order-mark">${o.filled ? '✓' : '○'}</span>
        <span class="order-target">${s.name} ≥ ${formatWeight(o.targetLb)}</span>
        <span class="order-reward">${o.filled ? `+${rwd}` : rwd}</span>
      </div>`;
    }).join('');

    const totals = almanacTotals(state.almanac);
    const best = ledger.catches.reduce((a, c) => (!a || (c.coin ?? c.value) > (a.coin ?? a.value) ? c : a), null);
    const bestSp = best ? speciesById(best.speciesId) : null;
    const bestCoin = best ? (best.coin ?? best.value ?? 0) : 0;
    const bestCls = best && bestSp ? (best.sizeClass || sizeClassOf(best.weightLb, bestSp)) : 'M';
    const bestFlags = [];
    if (best?.clean) bestFlags.push('CLEAN');
    if (best?.perfect) bestFlags.push('PERFECT');
    const bestPrev = best && (best.prevBestLb ?? best.prevBest)
      ? `PREV ${formatWeight(best.prevBestLb ?? best.prevBest)}`
      : 'FIRST RECORD';
    const bestLikes = bestSp ? bestSp.bestLures.map((id) => tackleById(id)?.short.toUpperCase()).filter(Boolean).join(', ') : '';

    // Affordability ribbon: scan all unowned items <= purse, pass & rods first then descending price.
    const frostPlayable = Boolean(waterById('frostlight')?.playable);
    const affordable = TACKLE.filter((t) => (
      !state.owned.includes(t.id) &&
      (frostPlayable || t.kind !== 'pass') &&
      state.purse >= t.price
    )).sort((a, b) => {
      const pA = a.kind === 'pass' ? 2 : a.kind === 'rod' ? 1 : 0;
      const pB = b.kind === 'pass' ? 2 : b.kind === 'rod' ? 1 : 0;
      return pB - pA || b.price - a.price;
    });
    const nextGoal = TACKLE.filter((t) => !state.owned.includes(t.id) && (frostPlayable || t.kind !== 'pass'))
      .sort((a, b) => a.price - b.price)[0];
    let ribbonText = 'ALL 31 TACKLE OWNED!';
    if (affordable.length) {
      const top2 = affordable.slice(0, 2).map((t) => `${t.name.toUpperCase()} (${t.price.toLocaleString('en-GB')})`).join(' · ');
      ribbonText = `IN REACH AT THE BENT HOOK: ${top2}${affordable.length > 2 ? ` · +${affordable.length - 2} MORE` : ''}`;
    } else if (nextGoal) {
      ribbonText = `NEXT UPGRADE: ${nextGoal.name.toUpperCase()} (NEED ${(nextGoal.price - state.purse).toLocaleString('en-GB')} MORE)`;
    }

    // 24-fish mini-silhouette grid.
    const known = (id) => Boolean(state.almanac[id]?.first);
    const willowMini = speciesOfWater('willow').map((s) =>
      `<canvas class="mini-grid-fish" data-species="${s.id}" data-sil="${known(s.id) ? '' : '1'}" width="38" height="32"></canvas>`).join('');
    const frostUnlocked = state.unlockedWaters.includes('frostlight');
    const frostMini = frostPlayable
      ? speciesOfWater('frostlight').map((s) =>
        `<canvas class="mini-grid-fish ${frostUnlocked ? '' : 'locked'}" data-species="${s.id}" data-sil="${known(s.id) ? '' : '1'}" width="38" height="32"></canvas>`).join('')
      : '';

    const watersTitle = ledger.waters.map((id) => waterById(id).name.toUpperCase()).join(' · ') || 'NO WATER FISHED';
    const weatherName = WEATHERS[game.weather]?.name.toUpperCase() || 'CLEAR';
    const startPurse = summary.purseBefore ?? summary.startPurse ?? 0;
    const endPurse = summary.purseAfter ?? summary.endPurse ?? state.purse;

    const filledOrder = state.orders.find((o) => o.filled);
    const orderLabel = filledOrder
      ? `Ottilie's order: ${speciesById(filledOrder.speciesId).name} ≥ ${formatWeight(filledOrder.targetLb)}`
      : "Ottilie's orders";

    el.innerHTML = `
      <div class="book enter">
        <div class="book-ribbon"></div>
        <div class="ledger-left">
          <div class="ledger-title">Day ${state.day} · The Ledger</div>
          <div class="ledger-subtitle">${watersTitle} · 05:00 → ${formatClock(state.minute)} · ${weatherName}</div>
          ${squiggle(96, '#E0A030')}
          <div class="ledger-cols"><span>TIME</span><span></span><span>FISH</span><span>ZONE / HAND</span><span>WT</span><span>SIZE</span><span style="text-align:right">COIN</span></div>
          <div class="ledger-table">${rows || '<div class="ledger-more">No fish today. The water keeps its secrets.</div>'}</div>
          ${ledger.catches.length > shown.length ? `<div class="ledger-more">+ ${ledger.catches.length - shown.length} more fish</div>` : ''}
          <div class="ledger-stats">${ledger.casts} CASTS · ${ledger.catches.length} FISH · ${cleanCount} CLEAN HOOK-SETS · ${perfectCount} PERFECT FIGHTS · ${ledger.snaps} LINE SNAPPED</div>
          <div class="ledger-cards">
            <div class="ledger-card">
              <div class="ledger-card-title">OTTILIE'S ORDERS</div>
              ${ordersHtml}
            </div>
            <div class="ledger-card">
              <div class="ledger-card-title">STAMPS &amp; HOURS</div>
              <div class="stamps-earned-line">${stampsSummary}</div>
              <div class="hour-bar">${hourBar}</div>
              <div class="hour-counts">DAWN ${hourCounts[0]} · DAY ${hourCounts[1]} · DUSK ${hourCounts[2]} · NIGHT ${hourCounts[3]}</div>
            </div>
          </div>
        </div>
        <div class="ledger-right">
          <div class="worth-title">What the Day Was Worth</div>
          <div class="day-total"><span class="day-total-number">+${summary.total.toLocaleString('en-GB')}</span><span class="day-total-unit">coin</span></div>
          <div class="breakdown-line"><span>Fish sold</span><span class="dots"></span><span class="value">${summary.fishSold.toLocaleString('en-GB')}</span></div>
          <div class="breakdown-line"><span>New in the almanac × ${summary.newSpecies || 0}</span><span class="dots"></span><span class="value">+${(summary.newSpeciesBonus ?? 0).toLocaleString('en-GB')}</span></div>
          <div class="breakdown-line"><span>${orderLabel}</span><span class="dots"></span><span class="value">+${(summary.ordersBonus ?? 0).toLocaleString('en-GB')}</span></div>
          <div class="breakdown-line"><span>Day's best catch: ${bestSp ? bestSp.name : '—'}</span><span class="dots"></span><span class="value">+${(summary.bestCatchBonus ?? 0).toLocaleString('en-GB')}</span></div>
          <div class="breakdown-line breakdown-total"><span>Day total</span><span class="dots"></span><span class="value">+${summary.total.toLocaleString('en-GB')}</span></div>
          <div class="purse-line">Purse: ${startPurse.toLocaleString('en-GB')} → ${endPurse.toLocaleString('en-GB')} coin</div>
          ${best && bestSp ? `<div class="best-catch-card">
            <canvas data-best="${best.speciesId}" style="width:214px;height:82px"></canvas>
            <div class="best-catch-top">
              <span class="best-catch-name">${bestSp.name}</span>
              <span class="size-badge size-${bestCls}">${bestCls}</span>
            </div>
            <div class="best-catch-caption">${zoneFull(best.zoneId).toUpperCase()} · +${bestCoin.toLocaleString('en-GB')} COIN${bestFlags.length ? ` · ${bestFlags.join(' & ')}` : ''}</div>
            <div class="best-catch-record">RECORD (${bestPrev}) · LIKES: ${bestLikes}</div>
          </div>` : `<div class="best-catch-card empty"><div class="best-catch-caption">No catch today — fresh day tomorrow.</div></div>`}
          <button type="button" class="ledger-almanac-card" data-act="almanac" aria-label="Open Almanac">
            <div class="ledger-side-head">
              <span class="ledger-card-title">ALMANAC · ${totals.species}/24 FISH</span>
              <span class="ledger-stamps-pill">${totals.stamps}/72 STAMPS</span>
            </div>
            <div class="mini-grid-row">${willowMini}</div>
            ${frostPlayable ? `<div class="mini-grid-row">${frostMini}${frostUnlocked ? '' : `<span class="mini-lock" title="Frostlight locked">${icon('lock', 13)}</span>`}</div>` : ''}
          </button>
          <div class="ledger-tomorrow-card">
            <div class="ledger-card-title">TOMORROW IN THE VALLEY</div>
            <div class="tomorrow-row">
              <span class="swatch willow"></span>
              ${icon(WEATHERS[state.forecast.willow].icon, 14)}
              <span class="tomorrow-main">WILLOW · ${WEATHERS[state.forecast.willow].name.toUpperCase()} · OPEN</span>
            </div>
            <div class="tomorrow-tip">${forecastTip('willow', state.forecast.willow)}</div>
            ${frostPlayable ? `<div class="tomorrow-row">
              <span class="swatch frost"></span>
              ${frostUnlocked ? '' : `<span class="tomorrow-lock">${icon('lock', 13)}</span>`}
              ${icon(WEATHERS[state.forecast.frostlight].icon, 14)}
              <span class="tomorrow-main">FROSTLIGHT · ${WEATHERS[state.forecast.frostlight].name.toUpperCase()}</span>
              <span class="tomorrow-status ${frostUnlocked ? 'open' : 'pass'}">${frostUnlocked ? 'OPEN' : 'PASS 1,200'}</span>
            </div>` : ''}
            <div class="tomorrow-footer">MAP [M] · TRAVEL BETWEEN WATERS: 60 MIN</div>
          </div>
          <div class="afford-ribbon">${ribbonText}</div>
          <div class="ledger-buttons">
            <button type="button" class="btn btn primary" data-act="shop">VISIT THE BENT HOOK</button>
            <button type="button" class="btn btn secondary" data-act="sleep">SLEEP → DAY ${state.day + 1}</button>
            <button type="button" class="btn btn ghost-paper" data-act="almanac-btn">ALMANAC</button>
          </div>
          <div class="ledger-keys">[S] SHOP · [ENTER] SLEEP · [J] ALMANAC</div>
        </div>
      </div>
      <div class="ledger-strip">${contentStripText(currentCounts())}</div>`;

    el.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species, { silhouette: canvas.dataset.sil === '1' });
    });
    const bestCanvas = el.querySelector('canvas[data-best]');
    if (bestCanvas) drawPortraitInto(bestCanvas, bestCanvas.dataset.best, { bend: 1.1 });
    el.querySelector('[data-act="sleep"]').addEventListener('click', () => actions.sleep());
    el.querySelector('[data-act="shop"]').addEventListener('click', () => actions.openShop());
    el.querySelector('[data-act="almanac"]').addEventListener('click', () => actions.openAlmanac && actions.openAlmanac());
    el.querySelector('[data-act="almanac-btn"]').addEventListener('click', () => actions.openAlmanac && actions.openAlmanac());
    el.querySelector('[data-act="shop"]').focus();
  }
  return {
    show(game) { el.hidden = false; render(game); },
    hide() { el.hidden = true; },
  };
}
