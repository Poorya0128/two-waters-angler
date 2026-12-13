// The valley map: choose a water, visit the shop, or end the day.
import { WATERS } from '../data/waters.js';
import { speciesOfWater } from '../data/species-roster.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { PERIODS, periodName } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { icon } from './icon-set.js';
import { composeScene } from '../world/scene-composer.js';

export function createValleyMap(el, actions) {
  function miniPainting(canvas, water, game) {
    canvas.width = 540;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.scale(540 / 960, 180 / 664);
    composeScene(ctx, {
      water, minute: game.state.minute,
      weather: game.state.weatherToday[water.id],
      aurora: game.state.aurora, animTime: 12, photo: true, reduceMotion: true,
    });
  }
  function render(game) {
    const state = game.state;
    const cards = WATERS.map((water) => {
      const unlocked = state.unlockedWaters.includes(water.id);
      const found = speciesOfWater(water.id)
        .filter((s) => state.almanac[s.id] && state.almanac[s.id].first).length;
      const weather = WEATHERS[state.weatherToday[water.id]];
      const hours = PERIODS.map((p) =>
        `<div style="width:${((p.to - p.from) / 1260) * 100}%;background:${PERIOD_COLORS[p.id]}"></div>`).join('');
      return `<div class="water-card paper-panel ${unlocked ? '' : 'locked'}" style="position:relative">
        <canvas class="mini-painting" data-water="${water.id}"></canvas>
        ${unlocked ? '' : `<div class="lock-overlay">${icon('lock', 34)}</div>`}
        <div class="water-name">${water.name}</div>
        <div class="water-zones">${water.zones.map((z) => z.name).join(' · ')}</div>
        <div class="water-found">${found}/12 fish found</div>
        <div class="water-hours">${hours}</div>
        <div class="water-weather">${icon(weather.icon, 17)} ${weather.name} today · ${WEATHERS[state.forecast[water.id]].name} tomorrow</div>
        ${unlocked
          ? `<button type="button" class="btn btn primary" data-fish="${water.id}">Fish here</button>`
          : '<button type="button" class="btn btn secondary" data-shop-pass="1">Needs the Sled Pass — 1,200</button>'}
      </div>`;
    }).join('');
    el.innerHTML = `
      <div class="map-info ink-panel">
        <div class="map-info-main">Day ${state.day} · ${periodName(PERIODS.find((p) => state.minute >= p.from && state.minute < p.to)?.id || 'night')}</div>
        <div class="map-info-sub">Choose a water. Ottilie's orders wait at the shop.</div>
      </div>
      <div class="map-top-buttons">
        <button type="button" class="btn btn secondary" data-act="shop">${icon('hook', 17)} The Bent Hook</button>
        <button type="button" class="btn btn ghost-dark" data-act="almanac">${icon('book', 17)} Almanac</button>
        <button type="button" class="btn btn ghost-dark" data-act="end-day">End day</button>
      </div>
      <div class="water-cards">${cards}</div>`;
    el.querySelectorAll('canvas[data-water]').forEach((canvas) => {
      miniPainting(canvas, WATERS.find((w) => w.id === canvas.dataset.water), game);
    });
    el.querySelectorAll('[data-fish]').forEach((btn) => {
      btn.addEventListener('click', () => actions.fishAt(btn.dataset.fish));
    });
    el.querySelectorAll('[data-shop-pass]').forEach((btn) => {
      btn.addEventListener('click', () => actions.openShop('pass'));
    });
    el.querySelector('[data-act="shop"]').addEventListener('click', () => actions.openShop());
    el.querySelector('[data-act="almanac"]').addEventListener('click', () => actions.openAlmanac());
    el.querySelector('[data-act="end-day"]').addEventListener('click', () => actions.endDay());
  }
  return {
    show(game) { el.hidden = false; render(game); },
    hide() { el.hidden = true; },
    refresh(game) { if (!el.hidden) render(game); },
  };
}
