// Top bar (§4.2): 9 fixed boxes — wordmark, water/zone, day/time, 276px hour strip, weather, purse, almanac, map, menu.
import { icon } from './icon-set.js';
import { formatClock, periodAt, periodName, PERIODS } from '../core/game-clock.js';
import { PERIOD_COLORS } from '../data/ui-colors.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { spawnOdds, topOdds } from '../fishing/spawn-odds.js';
import { almanacTotals } from '../economy/almanac-progress.js';
import { WATERS } from '../data/waters.js';

const PERIOD_MID_MINUTES = [390, 750, 1110, 1380];

export function createTopBar(el, actions) {
  el.innerHTML = `
    <div class="top-cell" style="width:138px;flex:none">
      <div class="wordmark">WRENWATER</div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell" style="width:176px;flex:none">
      <div class="top-main" data-role="water-name"></div>
      <div class="top-sub" data-role="zone-floor"></div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell" style="width:102px;flex:none">
      <div class="top-big" data-role="day-num"></div>
      <div class="top-sub top-period" data-role="period-clock"></div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell hour-strip-wrap" style="width:274px;flex:none">
      <div class="hour-labels" data-role="hour-labels"></div>
      <div class="hour-strip" data-role="hour-strip"></div>
      <div class="best-bites" data-role="best-bites"></div>
    </div>
    <div class="top-divider"></div>
    <div class="top-cell weather-cell" style="width:142px;flex:none" data-role="weather"></div>
    <div class="top-divider"></div>
    <div class="top-cell purse-cell" style="width:94px;flex:none" data-role="purse"></div>
    <div class="top-divider"></div>
    <button type="button" class="top-cell almanac-cell" style="width:108px;flex:none" data-role="almanac"
      aria-label="Open the almanac"></button>
    <div class="top-divider"></div>
    <button type="button" class="map-pill" data-role="map" aria-label="Open the valley map">
      ${icon('compass', 16)}<span data-role="map-count">1/2</span><span class="key-tag">M</span>
    </button>
    <button type="button" class="icon-btn" data-role="menu" aria-label="Open menu">
      ${icon('menu', 20)}
    </button>`;

  const q = (role) => el.querySelector(`[data-role="${role}"]`);
  q('almanac').addEventListener('click', () => actions.openAlmanac());
  q('map').addEventListener('click', () => actions.openMap());
  q('menu').addEventListener('click', () => {
    if (actions.openMenu) actions.openMenu();
  });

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
      const period = periodAt(state.minute);
      q('water-name').textContent = game.water.name.toUpperCase();
      const zoneName = session && session.zone ? session.zone.name.toUpperCase() : game.water.zones[0].name.toUpperCase();
      const floorM = session && session.floorM ? session.floorM : 3.0;
      q('zone-floor').textContent = `${zoneName} · ${floorM.toFixed(1)} m DEEP`;

      q('day-num').textContent = `DAY ${state.day}`;
      const pc = q('period-clock');
      pc.textContent = `${periodName(period).toUpperCase()} · ${formatClock(state.minute)}`;
      pc.style.color = PERIOD_COLORS[period] || 'var(--ink-muted)';

      marker.style.left = `${((state.minute - 300) / total) * 100}%`;

      const zoneId = session && session.zone ? session.zone.id : game.water.zones[0].id;
      const depthM = session ? session.depthM : 1.5;
      const periodScores = PERIOD_MID_MINUTES.map((m) => {
        const o = spawnOdds({
          waterId: state.waterId,
          zoneId,
          depthM,
          floorM,
          minute: m,
          weather: game.weather,
          lureId: state.equipped.lure,
          lineId: state.equipped.line,
          aurora: state.aurora,
          legendBitten: state.legendBitten,
        });
        return topOdds(o).slice(0, 3).reduce((sum, r) => sum + r.score, 0);
      });
      const maxScore = Math.max(0.01, ...periodScores);
      const bestIdx = periodScores.indexOf(Math.max(...periodScores));
      PERIODS.forEach((p, i) => {
        const slot = labels.querySelector(`[data-period="${p.id}"]`);
        const isBest = i === bestIdx && periodScores[i] > 0;
        slot.innerHTML = isBest ? icon('fish', 12) : '';
      });
      const bestEl = q('best-bites');
      bestEl.textContent = maxScore > 0.05 ? `BEST BITES · ${PERIODS[bestIdx].name.toUpperCase()}` : 'QUIET HOURS';

      const weather = WEATHERS[game.weather];
      let effectLine = 'calm · no drift';
      if (game.weather === 'breezy') {
        effectLine = `drift 1 m ${state.windSide < 0 ? '←' : '→'}`;
      } else if (game.weather === 'storm') {
        effectLine = `drift 2 m ${state.windSide < 0 ? '←' : '→'}`;
      } else if (game.weather === 'fog') {
        effectLine = '+0.10 s take';
      } else if (game.weather === 'drizzle') {
        effectLine = 'rain · float ×1.2';
      } else if (game.weather === 'snow') {
        effectLine = 'calm · slow run';
      }
      const showAurora = state.waterId === 'frostlight' && state.aurora && period === 'night';
      q('weather').innerHTML = `${icon(weather.icon, 22)}
        <div class="weather-text">
          <div class="top-main">${weather.name.toUpperCase()}${showAurora ? '<span class="aurora-badge">AURORA</span>' : ''}</div>
          <div class="top-sub">${effectLine}</div>
        </div>`;

      q('purse').innerHTML = `${icon('coin', 20)}
        <div><div class="top-big" style="color:var(--gold-400)">${state.purse.toLocaleString('en-GB')}</div>
        <div class="top-sub">COIN</div></div>`;

      const totals = almanacTotals(state.almanac);
      q('almanac').innerHTML = `${icon('book', 20)}
        <div><div class="top-main">${totals.species}/24 FISH</div>
        <div class="top-sub" style="color:var(--gold-400)">${totals.stamps}/72 STAMPS</div></div>`;

      const playableCount = WATERS.filter((w) => w.playable).length;
      const unlockedCount = state.unlockedWaters.filter((id) => WATERS.find((w) => w.id === id)?.playable).length;
      const mapBtn = q('map');
      q('map-count').textContent = `${unlockedCount}/${playableCount}`;
      const canTravel = !session || session.phase === 'ready';
      mapBtn.disabled = !canTravel;
      mapBtn.title = canTravel ? 'Open valley map (M)' : 'Finish this fish to travel (M)';
    },
  };
}
