// The journal sidebar (§4.4): Section A Water Now / On the Line, Section B Float's Hand, Section C Today's Creel.
import { drawPortraitInto } from '../fish/fish-portraits.js';
import { speciesById, speciesOfWater } from '../data/species-roster.js';
import { BITE_HANDS } from '../data/bite-hands.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { tackleById } from '../data/tackle-catalog.js';
import { distToX } from '../data/waters.js';
import { periodAt, periodName } from '../core/game-clock.js';
import { formatWeight, sizeClassOf } from '../economy/catch-valuation.js';
import { topOdds } from '../fishing/spawn-odds.js';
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
    const lure = tackleById(state.equipped.lure);
    const rod = tackleById(state.equipped.rod);
    const isBiting = session.phase === 'interested' || session.phase === 'take';
    const known = (id) => Boolean(state.almanac[id] && state.almanac[id].first);
    const list = topOdds(odds);

    const key = [
      state.waterId, zone.id, period, game.weather, isBiting ? 'b' : 'w',
      session.depthM.toFixed(1), session.aimDist.toFixed(0), rod ? rod.reach : 22,
      state.equipped.lure, state.equipped.line, state.aurora ? 1 : 0,
      state.legendBitten.join(','),
      list.map((r) => `${r.species.id}:${r.sharePct}`).join(','),
      odds.quietDisplayPct,
      Object.keys(state.almanac).length,
    ].join('|');
    if (key === lastWaterKey) return;
    lastWaterKey = key;

    // Legend footer state (§2.13).
    const waterSpecies = speciesOfWater(state.waterId);
    const waterLegend = waterSpecies.find((s) => s.rarity === 'legendary');
    let legendBannerHtml = '';
    if (waterLegend && state.legendBitten.includes(state.waterId)) {
      legendBannerHtml = known(waterLegend.id)
        ? `<div class="legend-banner">★ LEGEND LANDED TODAY · ${waterLegend.name.toUpperCase()}</div>`
        : '<div class="legend-banner">★ A LEGEND STIRRED TODAY</div>';
    } else if (odds.legendStirs) {
      legendBannerHtml = '<div class="legend-banner">★ A LEGEND STIRS HERE</div>';
    }

    const rowHeightClass = list.length <= 3 && legendBannerHtml ? ' tall' : '';
    const rowHtml = list.map((row) => {
      const s = row.species;
      const isKnown = known(s.id);
      const hand = BITE_HANDS[s.handId];
      const name = isKnown ? s.name : `Unknown fish · ${hand ? hand.article : 'a biter'}`;
      return `<div class="odds-row${rowHeightClass}">
        <canvas class="odds-portrait" data-species="${s.id}" data-sil="${isKnown ? '' : '1'}"></canvas>
        <div class="odds-name">${name}</div>
        <div class="odds-bar"><div class="odds-fill" style="width:${Math.min(100, row.sharePct)}%"></div></div>
        <div class="odds-pct">${row.sharePct}%</div>
      </div>`;
    }).join('');

    // Check out-of-reach deep zone hint (§2.15, §4.4).
    const hollowZone = game.water.zones.find((z) => z.id === 'hollow');
    const hollowStartM = hollowZone ? Math.round((hollowZone.x0 - 120) / 20) : 26;
    const outOfReach = rod && game.water.id === 'willow' && session.aimDist >= hollowStartM - 0.5 && rod.reach < hollowStartM;
    let footerNote;
    if (outOfReach) {
      footerNote = `<div class="quiet-note out-of-reach">OUT OF REACH — Sunken Hollow starts at ${hollowStartM} m; ${rod.name} casts ${rod.reach} m</div>`;
    } else if (odds.total <= 0) {
      footerNote = '<div class="quiet-note">Nothing bites here now — try another zone, depth, hour or bait</div>';
    } else {
      footerNote = `<div class="quiet-note">quiet water ${odds.quietDisplayPct ?? Math.round(odds.quietPct)}% · zone, depth, hour, weather and lure change the odds</div>`;
    }

    const mini = waterSpecies.map((s) =>
      `<canvas class="mini-fish" data-species="${s.id}" data-sil="${known(s.id) ? '' : '1'}"></canvas>`).join('');
    const found = waterSpecies.filter((s) => known(s.id)).length;
    const titleLeft = isBiting ? 'Something is interested…' : 'The Water Now';

    waterNowEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">${titleLeft}</div>
        <div class="journal-title-right">LIVE ODDS</div>
      </div>
      <div class="odds-sub">${zone.name.toUpperCase()} · ${session.depthM.toFixed(1)} m · ${periodName(period).toUpperCase()} · ${weather.name.toUpperCase()} · ${lure ? lure.name.toUpperCase() : ''}</div>
      ${rowHtml}
      ${legendBannerHtml}
      ${footerNote}
      <div class="mini-strip">
        <span class="mini-strip-label">${game.water.id === 'frostlight' ? 'FROSTLIGHT' : 'WILLOW'} ${found}/12</span>
        <span class="mini-fish-row">${mini}</span>
      </div>`;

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
    const known = Boolean(game.state.almanac[species.id]?.first);
    const best = game.state.almanac[species.id]?.bestLb || 0;
    const shownName = known ? `${species.name} ≈ ${Math.round(session.weightLb)} lb` : `Unknown fish ≈ ${Math.round(session.weightLb)} lb`;

    const isRunOrTell = readout.mood === 'run' || readout.tell === 'run';
    const activeDir = readout.mood === 'run' ? readout.runDir : (fight.queuedDir || 1);
    const runLabel = isRunOrTell ? (activeDir < 0 ? 'RUN ←' : 'RUN →') : 'RUN →';
    const runBlink = readout.tell === 'run' ? ' blink' : '';
    const moods = [
      { id: 'run', label: runLabel, extra: runBlink },
      { id: 'shake', label: 'SHAKE', extra: '' },
      { id: 'roll', label: 'ROLL', extra: '' },
      { id: 'rest', label: 'REST', extra: '' },
    ];
    const pills = moods.map((m) =>
      `<span class="mood-pill ${readout.mood === m.id ? `active-${m.id}` : ''}${m.extra}">${m.label}</span>`).join('');

    let advice = 'REEL STEADILY';
    if (readout.leaping) advice = 'LEAP! BOW TO IT';
    else if (readout.mood === 'run') {
      if (readout.runDir < 0) {
        advice = game.water.id === 'frostlight' ? 'LEAN → · STEER IT OUT OF THE ICE EDGE' : 'LEAN → · STEER IT OUT OF THE REEDS';
      } else {
        advice = 'LEAN ← AGAINST THE RUN · STOP REELING';
      }
    } else if (readout.mood === 'shake') advice = 'EASE OFF ON THE SHAKES';
    else if (readout.mood === 'roll') advice = "REEL HARD — IT'S TIRED";

    let status = '';
    if (readout.overload > 0 || readout.tension > 1.0) {
      status = '<span class="status-pill warning-ease blink">EASE OFF!</span>';
    } else if (readout.slackTime > 0.8) {
      status = '<span class="status-pill warning-tight blink">KEEP IT TIGHT!</span>';
    } else {
      const leanPct = Math.round(0.30 * (fight.rod?.leanPower ?? 1.0) * 100);
      const leftPill = readout.leanGood
        ? `<span class="status-pill lean">✓ LEAN −${readout.leanCutPct || leanPct}% PULL</span>`
        : `<span class="status-pill lean">DRAG AT ${readout.dragPct}%</span>`;
      const rightPill = readout.perfectAlive
        ? '<span class="status-pill perfect">PERFECT PACE +20%</span>'
        : '';
      status = leftPill + rightPill;
    }

    onLineEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">On the Line</div>
        <div class="journal-title-right">${readout.distance.toFixed(1)} m OUT</div>
      </div>
      <canvas id="tension-dial" width="576" height="232"></canvas>
      <div class="fight-fish-row">
        <canvas class="fight-fish-portrait" data-species="${species.id}" data-sil="${known ? '' : '1'}"></canvas>
        <span class="fight-fish-name">${shownName}</span>
        <span class="fight-fish-best">${known && best ? `best ${formatWeight(best)}` : ''}</span>
      </div>
      <div class="mood-rail">${pills}</div>
      <div class="fight-advice">${advice}</div>
      <div class="fight-bars">
        <div class="fight-bar-group">
          <div class="fight-bar-label"><span>STAMINA</span><span>${Math.round(readout.staminaFrac * 100)}%</span></div>
          <div class="progress-bar"><div class="progress-fill ${readout.staminaFrac < 0.3 ? 'low' : ''}" style="width:${readout.staminaFrac * 100}%"></div></div>
        </div>
        <div class="fight-bar-group">
          <div class="fight-bar-label"><span>SNAG RISK</span><span>${Math.round(readout.snag * 100)}%</span></div>
          <div class="progress-bar"><div class="progress-fill mid" style="width:${readout.snag * 100}%"></div></div>
        </div>
      </div>
      <div class="fight-status">${status}</div>`;

    const dial = onLineEl.querySelector('#tension-dial');
    drawTensionDial(dial, readout, animTime, game.state.settings.reduceMotion);
    const fishPort = onLineEl.querySelector('.fight-fish-portrait');
    if (fishPort) {
      drawPortraitInto(fishPort, species.id, { silhouette: !known });
    }
  }

  function floatHand(game, session, reader, animTime) {
    const handId = session.fish ? session.fish.handId : null;
    const hand = handId ? BITE_HANDS[handId] : null;
    const phase = session.phase;
    const showHandName = hand && (phase === 'take' || phase === 'fighting' || phase === 'card');

    let summary = 'Cast, then watch the float.';
    let summaryClass = '';
    if (phase === 'waiting') summary = 'Quiet… small taps are only interest.';
    else if (phase === 'interested') summary = `Taps — ${hand ? hand.article : 'something'} is tasting. Wait.`;
    else if (phase === 'take') summary = `TAKE! Strike now — ${hand ? hand.name : ''}.`;
    else if (phase === 'fighting' || phase === 'card') {
      const strike = session.lastStrike;
      const secs = strike && typeof strike.reaction === 'number' ? `${strike.reaction.toFixed(2)} s` : '0.25 s';
      if (strike && strike.result === 'clean') {
        summary = `STRUCK ${secs} · CLEAN +10%`;
        summaryClass = ' clean';
      } else {
        summary = `${hand ? hand.name.toUpperCase() : 'HOOKED'} · STRUCK ${secs}`;
      }
    }

    floatHandEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">The Float's Hand</div>
        <div class="journal-title-right">${showHandName ? hand.name.toUpperCase() : ''}</div>
      </div>
      <canvas id="float-trace" width="576" height="112"></canvas>
      <div class="trace-summary${summaryClass}">${summary}</div>`;
    const trace = floatHandEl.querySelector('#float-trace');
    drawFloatTrace(trace, reader, session, animTime);
  }

  function creel(game) {
    const state = game.state;
    const totals = game.todayTotals();
    const key = `${state.ledger.catches.length}|${totals.fishSold}|${state.orders.map((o) => (o.filled ? 1 : 0)).join('')}`;
    if (key === lastCreelKey) return;
    lastCreelKey = key;

    const ordersFilled = state.orders.filter((o) => o.filled).length;
    const orderBonus = state.orders.filter((o) => o.filled).reduce((s, o) => s + (o.reward ?? o.bonus ?? 0), 0);
    const recent = [...state.ledger.catches].reverse();
    const maxShown = recent.length > 5 ? 4 : 5;
    const shown = recent.slice(0, maxShown);
    const overflow = recent.length > 5 ? recent.length - 4 : 0;

    const rows = shown.map((c) => {
      const s = speciesById(c.speciesId);
      const cls = c.sizeClass || sizeClassOf(c.weightLb, s);
      const coin = c.coin ?? c.value ?? 0;
      const orderTick = c.orderId ? `<span class="creel-order-tick" title="Order filled">${icon('check', 15)}</span>` : '';
      return `<div class="creel-row">
        <canvas class="creel-portrait" data-species="${s.id}"></canvas>
        <span class="creel-name">${s.name}</span>
        ${orderTick}
        <span class="size-badge size-${cls}">${cls}</span>
        <span class="creel-weight">${formatWeight(c.weightLb)}</span>
        <span class="creel-coin">${coin.toLocaleString('en-GB')}</span>
      </div>`;
    }).join('');

    const bounce = totals.fishSold !== lastToday && lastToday >= 0 ? ' bounce' : '';
    lastToday = totals.fishSold;

    creelEl.innerHTML = `
      <div class="journal-title-row">
        <div class="journal-title">Today's Creel</div>
        <div class="creel-orders ${ordersFilled ? 'filled' : ''}">ORDERS ${ordersFilled}/2${orderBonus ? ` · +${orderBonus}` : ''}</div>
      </div>
      <div class="creel-list">
        ${rows || '<div class="creel-empty">Nothing in the creel yet. Hold Space or the left mouse button to cast.</div>'}
        ${overflow > 0 ? `<div class="creel-overflow">+ ${overflow} more in the ledger</div>` : ''}
      </div>
      <div class="creel-counters">
        <div class="creel-counter"><div class="creel-counter-label">CATCH</div>
          <div class="creel-counter-value">${totals.catches}</div></div>
        <div class="creel-counter"><div class="creel-counter-label">TODAY</div>
          <div class="creel-counter-value today${bounce}">${totals.fishSold.toLocaleString('en-GB')} coin</div></div>
      </div>`;
    creelEl.querySelectorAll('canvas[data-species]').forEach((canvas) => {
      drawPortraitInto(canvas, canvas.dataset.species);
    });
  }

  return {
    update(game, session, reader, animTime) {
      if (session.fight) onTheLine(game, session, animTime);
      else {
        onLineEl.hidden = true;
        waterNowEl.hidden = false;
        waterNow(game, session);
      }
      floatHand(game, session, reader, animTime);
      creel(game);
    },
    invalidate() { lastWaterKey = ''; lastCreelKey = ''; },
  };
}
