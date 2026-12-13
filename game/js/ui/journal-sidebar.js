// The journal sidebar: Water Now, On the Line, the Float's Hand and the Creel.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { speciesById, speciesOfWater } from '../data/species-roster.js';
import { BITE_HANDS } from '../data/bite-hands.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { periodAt, periodName } from '../core/game-clock.js';
import { formatWeight } from '../economy/catch-valuation.js';
import { drawTensionDial } from './tension-dial.js';
import { drawFloatTrace } from './float-trace.js';
import { icon } from './icon-set.js';

export function createJournal(els) {
  const { waterNowEl, onLineEl, floatHandEl, creelEl } = els;
  let lastWaterKey = '';
  let lastCreelKey = '';
  let lastToday = -1;

  function waterNow(game, session) {
    const state = game.state;
    const odds = session.odds;
    const zone = session.zone;
    const period = periodAt(state.minute);
    const weather = WEATHERS[game.weather];
    const key = [
      state.waterId, zone.id, period, game.weather,
      session.depthM.toFixed(1), state.equipped.lure, state.equipped.line,
      odds.rows.map((r) => `${r.species.id}:${r.pct.toFixed(0)}`).join(','),
      Object.keys(state.almanac).length,
    ].join('|');
    if (key === lastWaterKey) return;
    lastWaterKey = key;
    const rows = odds.rows.slice(0, 4);
    const known = (id) => Boolean(state.almanac[id] && state.almanac[id].first);
    const rowHtml = rows.map((row) => {
      const s = row.species;
      const isKnown = known(s.id);
      const name = isKnown ? s.name : (s.rarity === 'legendary' ? 'Unknown legend' : 'Unknown fish');
      return `<div class="odds-row">
        <canvas class="odds-portrait" data-species="${s.id}" data-sil="${isKnown ? '' : '1'}"></canvas>
        <div class="odds-name">${name}${s.rarity === 'legendary' ? ' ★' : ''}</div>
        <div class="odds-bar"><div class="odds-fill" style="width:${Math.min(100, row.pct * 1.6)}%"></div></div>
        <div class="odds-pct">${Math.round(row.pct)}%</div>
      </div>`;
    }).join('');
    const legendRow = odds.rows.find((r) => r.species.rarity === 'legendary');
    const mini = speciesOfWater(state.waterId).map((s) =>
      `<canvas class="mini-fish" data-species="${s.id}" data-sil="${known(s.id) ? '' : '1'}"></canvas>`).join('');
    const found = speciesOfWater(state.waterId).filter((s) => known(s.id)).length;
    waterNowEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">Water Now</div>
        <div class="journal-title-right">${zone.name.toUpperCase()}</div>
      </div>
      <div class="odds-sub">${session.depthM.toFixed(1)} m deep · ${periodName(period).toUpperCase()} · ${weather.name.toUpperCase()} · ${odds.rows.length ? 'who can bite here' : 'nothing bites here now'}</div>
      ${rowHtml}
      ${legendRow ? `<div class="legend-banner">★ LEGEND STIRS HERE · ${Math.round(legendRow.pct)}%</div>` : ''}
      <div class="quiet-note">Quiet water ${Math.round(odds.quietPct)}% — no bite this cast.</div>
      <div class="mini-strip"><span class="mini-strip-label">${game.water.name} ${found}/12</span>
        <span class="mini-fish-row">${mini}</span></div>`;
    waterNowEl.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species, { silhouette: canvas.dataset.sil === '1' });
    });
  }

  function onTheLine(game, session, animTime) {
    const fight = session.fight;
    if (!fight) {
      onLineEl.hidden = true;
      waterNowEl.hidden = false;
      return;
    }
    waterNowEl.hidden = true;
    onLineEl.hidden = false;
    const readout = session.readout();
    const species = session.fish;
    const best = game.state.almanac[species.id]?.bestLb || 0;
    const moods = ['run', 'shake', 'roll', 'rest'];
    const moodLabels = { run: 'RUN', shake: 'SHAKE', roll: 'ROLL', rest: 'REST' };
    const pills = moods.map((m) =>
      `<span class="mood-pill ${readout.mood === m ? `active-${m}` : ''}">${moodLabels[m]}</span>`).join('');
    let status = '';
    if (readout.tension > 0.9) {
      status = '<span class="status-pill warning-ease blink">EASE OFF!</span>';
    } else if (readout.tension < 0.14) {
      status = '<span class="status-pill warning-tight blink">KEEP IT TIGHT!</span>';
    } else {
      const leanPill = readout.leanCutPct > 2
        ? `<span class="status-pill lean">✓ LEAN −${readout.leanCutPct}%</span>` : '';
      const perfectPill = readout.perfectAlive
        ? '<span class="status-pill perfect">PERFECT PACE +20%</span>' : '';
      status = leanPill + perfectPill;
    }
    onLineEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">On the Line</div>
        <div class="journal-title-right">${readout.distance.toFixed(1)} m</div>
      </div>
      <canvas id="tension-dial" width="576" height="232"></canvas>
      <div class="fight-fish-row">
        <span class="fight-fish-name">${species.name} · ${formatWeight(session.weightLb)}</span>
        <span class="fight-fish-best">${best ? `best ${formatWeight(best)}` : 'new fish'}</span>
      </div>
      <div class="mood-rail">${pills}</div>
      <div class="fight-advice">${readout.advice}</div>
      <div class="fight-bars">
        <div class="fight-bar-group">
          <div class="fight-bar-label"><span>STAMINA</span><span>${Math.round(readout.staminaFrac * 100)}%</span></div>
          <div class="progress-bar"><div class="progress-fill ${readout.staminaFrac < 0.3 ? 'low' : ''}" style="width:${readout.staminaFrac * 100}%"></div></div>
        </div>
        <div class="fight-bar-group">
          <div class="fight-bar-label"><span>SNAG</span><span>${Math.round(readout.snag * 100)}%</span></div>
          <div class="progress-bar"><div class="progress-fill mid" style="width:${readout.snag * 100}%"></div></div>
        </div>
      </div>
      <div class="fight-status">${status}</div>`;
    const dial = onLineEl.querySelector('#tension-dial');
    drawTensionDial(dial, readout);
  }

  function floatHand(game, session, reader, animTime) {
    const handId = session.fish ? session.fish.handId : null;
    const hand = handId ? BITE_HANDS[handId] : null;
    const phase = session.phase;
    let summary = 'Cast, then watch the float.';
    if (phase === 'waiting') summary = 'Quiet… small taps are only interest.';
    if (phase === 'interested') summary = `Taps — ${hand ? hand.article : 'something'} is tasting. Wait.`;
    if (phase === 'take') summary = `TAKE! Strike now — ${hand ? hand.name : ''}.`;
    if (phase === 'fighting') summary = `${hand ? hand.name : ''} — struck ${session.lastStrike && session.lastStrike.frac !== undefined ? 'in time' : ''}.`;
    floatHandEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">The Float's Hand</div>
        <div class="journal-title-right">${hand && (phase === 'take' || phase === 'fighting') ? hand.name.toUpperCase() : ''}</div>
      </div>
      <canvas id="float-trace" width="576" height="112"></canvas>
      <div class="trace-summary">${summary}</div>`;
    const trace = floatHandEl.querySelector('#float-trace');
    drawFloatTrace(trace, reader, session, animTime);
  }

  function creel(game) {
    const state = game.state;
    const totals = game.todayTotals();
    const key = `${state.ledger.catches.length}|${totals.total}|${state.orders.map((o) => o.filled ? 1 : 0).join('')}`;
    if (key === lastCreelKey) return;
    lastCreelKey = key;
    const ordersFilled = state.orders.filter((o) => o.filled).length;
    const orderBonus = state.ledger.catches.reduce((n, c) => n + (c.orderBonus || 0), 0);
    const recent = [...state.ledger.catches].reverse();
    const shown = recent.slice(0, 4);
    const overflow = recent.length - shown.length;
    const rows = shown.map((c) => {
      const s = speciesById(c.speciesId);
      return `<div class="creel-row">
        <canvas class="creel-portrait" data-species="${s.id}"></canvas>
        <span class="creel-name">${s.name}${c.newSpecies ? ' ★' : ''}</span>
        <span class="creel-weight">${formatWeight(c.weightLb)}</span>
        <span class="creel-coin">${c.value + (c.bonus || 0)}</span>
      </div>`;
    }).join('');
    const bounce = totals.total !== lastToday && lastToday >= 0 ? ' bounce' : '';
    lastToday = totals.total;
    creelEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">Creel</div>
        <div class="creel-orders ${ordersFilled ? 'filled' : ''}">ORDERS ${ordersFilled}/2${orderBonus ? ` · +${orderBonus}` : ''}</div>
      </div>
      <div class="creel-list">
        ${rows || '<div class="creel-empty">Nothing yet. The first fish is out there.</div>'}
        ${overflow > 0 ? `<div class="creel-overflow">+${overflow} more in the creel</div>` : ''}
      </div>
      <div class="creel-counters">
        <div class="creel-counter"><div class="creel-counter-label">CATCH</div>
          <div class="creel-counter-value">${totals.catches}</div></div>
        <div class="creel-counter"><div class="creel-counter-label">TODAY</div>
          <div class="creel-counter-value today${bounce}">${totals.total}</div></div>
      </div>`;
    creelEl.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species);
    });
  }

  return {
    update(game, session, reader, animTime) {
      if (session.fight) onTheLine(game, session, animTime);
      else { onLineEl.hidden = true; waterNowEl.hidden = false; waterNow(game, session); }
      floatHand(game, session, reader, animTime);
      creel(game);
    },
    invalidate() { lastWaterKey = ''; lastCreelKey = ''; },
  };
}
