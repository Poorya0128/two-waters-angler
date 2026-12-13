// Top bar: wordmark, water, day and clock, hour strip, weather, purse, almanac, map.
import { icon } from './icon-set.js';
import { formatClock, periodAt, periodName, PERIODS } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { bestBitePeriods } from '../fishing/spawn-odds.js';
import { almanacTotals } from '../economy/almanac-progress.js';

export function createTopBar(el, actions) {
  el.innerHTML = `
    <div class="top-cell" style="width:150px">
      <div class="wordmark">WRENWATER</div>
      <div class="top-sub" data-role="water-name"></div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell" style="width:118px">
      <div class="top-big" data-role="clock"></div>
      <div class="top-sub" data-role="day-period"></div>
    </div>
    <div class="top-cell hour-strip-wrap" style="width:330px">
      <div class="hour-labels" data-role="hour-labels"></div>
      <div class="hour-strip" data-role="hour-strip"></div>
      <div class="best-bites" data-role="best-bites"></div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell weather-cell" style="width:150px" data-role="weather"></div>
    <div class="top-divider"></div>
    <div class="top-cell purse-cell" style="width:104px" data-role="purse"></div>
    <button type="button" class="top-cell almanac-cell" style="width:128px" data-role="almanac"
      aria-label="Open the almanac"></button>
    <button type="button" class="map-pill" data-role="map" aria-label="Open the valley map">
      ${icon('compass', 18)}<span data-role="map-count">1/2</span><span class="key-tag">M</span>
    </button>`;
  const q = (role) => el.querySelector(`[data-role="${role}"]`);
  q('almanac').addEventListener('click', () => actions.openAlmanac());
  q('map').addEventListener('click', () => actions.openMap());

  // Hour strip segments sized by period length.
  const strip = q('hour-strip');
  const labels = q('hour-labels');
  const total = 1560 - 300;
  for (const period of PERIODS) {
    const seg = document.createElement('div');
    seg.className = 'hour-seg';
    seg.style.width = `${((period.to - period.from) / total) * 100}%`;
    seg.style.background = PERIOD_COLORS[period.id];
    strip.appendChild(seg);
    const label = document.createElement('div');
    label.className = 'hour-label';
    label.style.width = `${((period.to - period.from) / total) * 100}%`;
    label.innerHTML = `<span>${period.name.toUpperCase()}</span><span class="best-fish" data-period="${period.id}"></span>`;
    labels.appendChild(label);
  }
  const marker = document.createElement('div');
  marker.className = 'hour-marker';
  strip.appendChild(marker);

  return {
    update(game, session) {
      const state = game.state;
      q('water-name').textContent = game.water.name;
      q('clock').textContent = formatClock(state.minute);
      q('day-period').textContent = `Day ${state.day} · ${periodName(periodAt(state.minute))}`;
      marker.style.left = `${((state.minute - 300) / total) * 100}%`;
      const zoneId = session && session.zone ? session.zone.id : null;
      const best = bestBitePeriods(state.waterId, zoneId);
      PERIODS.forEach((period, i) => {
        const slot = labels.querySelector(`[data-period="${period.id}"]`);
        slot.innerHTML = best[i] > 0.86 ? icon('fish', 13) : '';
      });
      const bestIdx = best.indexOf(Math.max(...best));
      q('best-bites').textContent = `BEST BITES: ${PERIODS[bestIdx].name.toUpperCase()}`;
      const weather = WEATHERS[game.weather];
      q('weather').innerHTML = `${icon(weather.icon, 26)}
        <div><div class="top-main">${weather.name}${state.aurora && periodAt(state.minute) === 'night'
          ? '<span class="aurora-badge">AURORA</span>' : ''}</div>
        <div class="top-sub">${weather.effect}</div></div>`;
      q('purse').innerHTML = `${icon('coin', 24)}
        <div><div class="top-big">${state.purse.toLocaleString('en-GB')}</div>
        <div class="top-sub">coins</div></div>`;
      const totals = almanacTotals(state.almanac);
      q('almanac').innerHTML = `${icon('book', 24)}
        <div><div class="top-main">${totals.species}/24 fish</div>
        <div class="top-sub">${totals.stamps}/72 stamps · J</div></div>`;
      const unlocked = state.unlockedWaters.length;
      const index = state.unlockedWaters.indexOf(state.waterId) + 1;
      q('map-count').textContent = `${index}/${unlocked}`;
    },
  };
}
