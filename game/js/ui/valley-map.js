// The valley map (§4.9): two playable water cards, travel 60 min cost, shop before 1st cast, Sled Pass lock.
import { WATERS } from '../data/waters.js';
import { speciesOfWater } from '../data/species-roster.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { PERIODS, formatClock } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { bestBitePeriods } from '../fishing/spawn-odds.js';
import { icon } from './icon-set.js';
import { composeScene } from '../world/scene-composer.js';

export function createValleyMap(el, actions) {
  function miniPainting(canvas, water, game) {
    canvas.width = 540;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.scale(540 / 960, 180 / 664);
    composeScene(ctx, {
      water,
      minute: game.state.minute,
      weather: game.state.weatherToday[water.id],
      aurora: game.state.aurora,
      animTime: 12,
      photo: true,
      reduceMotion: true,
    });
  }

  function render(game) {
    const state = game.state;
    const playable = WATERS.filter((w) => w.playable);
    const isTravel = Boolean(state.firstCastDone);

    const cards = playable.map((water) => {
      const unlocked = state.unlockedWaters.includes(water.id);
      const isCurrent = isTravel && state.waterId === water.id;
      const found = speciesOfWater(water.id)
        .filter((s) => state.almanac[s.id] && state.almanac[s.id].first).length;
      const weather = WEATHERS[state.weatherToday[water.id]];
      const forecast = WEATHERS[state.forecast[water.id]];
      const best = bestBitePeriods(water.id);
      const bestIdx = best.indexOf(Math.max(...best));

      const hours = PERIODS.map((p, i) => `
        <div class="water-hour-seg" style="width:${((p.to - p.from) / 1260) * 100}%;background:${PERIOD_COLORS[p.id]}">
          ${i === bestIdx ? `<span class="water-hour-fish">${icon('fish', 12)}</span>` : ''}
        </div>`).join('');

      let btnHtml;
      if (!unlocked) {
        btnHtml = isTravel
          ? '<button type="button" class="btn small secondary" disabled>NEEDS THE SLED PASS · 1,200</button>'
          : '<button type="button" class="btn small secondary" data-shop-pass="1">NEEDS THE SLED PASS · 1,200</button>';
      } else if (isCurrent) {
        btnHtml = `<button type="button" class="btn small ghost-paper" data-back-fish="${water.id}">YOU ARE HERE</button>`;
      } else {
        btnHtml = `<button type="button" class="btn small primary" data-fish="${water.id}">FISH HERE</button>`;
      }

      return `<div class="water-card paper-panel ${unlocked ? '' : 'locked'}" style="position:relative">
        <canvas class="mini-painting" data-water="${water.id}"></canvas>
        ${unlocked ? '' : `<div class="lock-overlay">${icon('lock', 34)}</div>`}
        <div class="water-name">${water.name}</div>
        <div class="water-zones">${water.type.toUpperCase()} · ${water.zones.map((z) => z.name.toUpperCase()).join(' · ')}</div>
        <div class="water-found">12 FISH · ${found} FOUND</div>
        <div class="water-hours">${hours}</div>
        <div class="water-weather">${unlocked
          ? `${icon(weather.icon, 16)} ${weather.name} today · ${forecast.name} tomorrow`
          : 'Ottilie sells the pass at The Bent Hook'}</div>
        ${btnHtml}
      </div>`;
    }).join('');

    el.innerHTML = `
      <div class="map-info ink-panel">
        <div class="map-info-main">DAY ${state.day} · ${formatClock(state.minute)}</div>
        <div class="map-info-sub">PURSE ${state.purse.toLocaleString('en-GB')} COIN · TRAVEL COSTS 60 MIN</div>
      </div>
      <div class="map-top-buttons">
        ${isTravel ? '' : `<button type="button" class="btn small secondary" data-act="shop">${icon('hook', 16)} THE BENT HOOK</button>`}
        <button type="button" class="btn small ghost-paper map-paper-btn" data-act="almanac">${icon('book', 16)} ALMANAC</button>
        ${isTravel
          ? `<button type="button" class="btn small ghost-paper map-paper-btn" data-act="back-fish">BACK [Esc]</button>`
          : `<button type="button" class="btn small ghost-paper map-paper-btn" data-act="end-day">END DAY</button>`}
      </div>
      <div class="water-cards">${cards}</div>`;

    el.querySelectorAll('canvas[data-water]').forEach((canvas) => {
      miniPainting(canvas, WATERS.find((w) => w.id === canvas.dataset.water), game);
    });
    el.querySelectorAll('[data-fish]').forEach((btn) => {
      btn.addEventListener('click', () => actions.fishAt(btn.dataset.fish));
    });
    el.querySelectorAll('[data-back-fish]').forEach((btn) => {
      btn.addEventListener('click', () => actions.closeTravel && actions.closeTravel());
    });
    el.querySelectorAll('[data-shop-pass]').forEach((btn) => {
      btn.addEventListener('click', () => actions.openShop('pass'));
    });
    const shopBtn = el.querySelector('[data-act="shop"]');
    if (shopBtn) shopBtn.addEventListener('click', () => actions.openShop());
    el.querySelector('[data-act="almanac"]').addEventListener('click', () => actions.openAlmanac());
    const endBtn = el.querySelector('[data-act="end-day"]');
    if (endBtn) endBtn.addEventListener('click', () => actions.endDay());
    const backBtn = el.querySelector('[data-act="back-fish"]');
    if (backBtn) backBtn.addEventListener('click', () => actions.closeTravel && actions.closeTravel());
  }

  return {
    show(game) { el.hidden = false; render(game); },
    hide() { el.hidden = true; },
    refresh(game) { if (!el.hidden) render(game); },
  };
}
