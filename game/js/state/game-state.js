// The whole game state: day, purse, tackle, almanac, weather and saving.
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { waterById, WATERS } from '../data/waters.js';
import { SPECIES, speciesById } from '../data/species-roster.js';
import { TACKLE, STARTER_TACKLE } from '../data/tackle-catalog.js';
import { defaultSettings, defaultStats, loadSave, writeSave, resetSave } from '../core/save-vault.js';
import { emptyLedger, closeDay, ledgerTotals } from '../economy/day-ledger.js';
import { recordCatch } from '../economy/almanac-progress.js';
import { makeOrders, checkOrder } from '../economy/ottilie-orders.js';
import { fishValue } from '../economy/catch-valuation.js';
import { DAY_START, DAY_END } from '../core/game-clock.js';

export function knownIds() {
  return {
    waters: WATERS.map((w) => w.id),
    tackle: TACKLE.map((t) => t.id),
    species: SPECIES.map((s) => s.id),
  };
}

function rollWeather(rng, water) {
  const entries = Object.entries(water.climate).filter(([, w]) => w > 0);
  const total = entries.reduce((n, [, w]) => n + w, 0);
  let roll = rng.next() * total;
  for (const [id, w] of entries) {
    roll -= w;
    if (roll < 0) return id;
  }
  return entries[0][0];
}

export function freshState(seed) {
  const rng = createRandom(hashSeed(seed, 'weather', 1));
  const weatherToday = {
    willow: rollWeather(rng, waterById('willow')),
    frostlight: rollWeather(rng, waterById('frostlight')),
  };
  const forecast = {
    willow: rollWeather(rng, waterById('willow')),
    frostlight: rollWeather(rng, waterById('frostlight')),
  };
  const state = {
    version: 1,
    seed,
    day: 1,
    screen: 'title',
    waterId: 'willow',
    minute: DAY_START,
    rngState: hashSeed(seed, 'play'),
    castCount: 0,
    firstCastDone: false,
    purse: 120,
    owned: [...STARTER_TACKLE],
    equipped: {
      rod: 'willow-switch', reel: 'tin-clicker', line: 'cotton',
      lure: 'worm', float: 'cork',
    },
    unlockedWaters: ['willow'],
    weatherToday,
    forecast,
    legendBitten: [],
    windSide: rng.next() > 0.5 ? 1 : -1,
    aurora: rng.next() < 0.4,
    orders: [],
    ledger: emptyLedger(1, 120),
    dayClosed: false,
    almanac: {},
    settings: defaultSettings(),
    stats: defaultStats(),
  };
  state.orders = makeOrders(1, seed, state.unlockedWaters, state.owned);
  return state;
}

export function createGameState(opts = {}) {
  let state;
  let resumed = false;
  if (opts.fresh) {
    state = freshState(opts.seed ?? 1);
  } else {
    const loaded = loadSave(knownIds());
    if (loaded.ok) {
      state = loaded.save;
      resumed = true;
    } else {
      state = freshState(opts.seed ?? 1);
    }
  }
  if (opts.unlockAll) {
    state.owned = TACKLE.map((t) => t.id);
    state.unlockedWaters = ['willow', 'frostlight'];
  }
  const rng = createRandom(state.rngState);
  const api = {
    state,
    rng,
    resumed,
    get water() { return waterById(state.waterId); },
    get weather() { return state.weatherToday[state.waterId]; },
    get equipped() { return state.equipped; },
    get minute() { return state.minute; },
    get aurora() { return state.aurora; },
    get windSide() { return state.windSide; },
    get legendBitten() { return state.legendBitten; },

    save() {
      state.rngState = rng.getState();
      if (opts.fresh && !opts.allowSave) return { ok: true };
      return writeSave(state);
    },
    reset() {
      resetSave();
      const seed = state.seed;
      Object.assign(state, freshState(seed));
      rng.setState(state.rngState);
    },
    setClock(minute) {
      state.minute = Math.max(DAY_START, Math.min(DAY_END, minute));
    },
    setWeather(waterId, weather) {
      state.weatherToday[waterId] = weather;
    },
    setForecast(waterId, weather) {
      state.forecast[waterId] = weather;
    },
    setAurora(on) { state.aurora = Boolean(on); },
    setOrders(orders) { state.orders = orders; },
    travelTo(waterId) {
      if (!state.unlockedWaters.includes(waterId)) return false;
      state.waterId = waterId;
      if (!state.ledger.waters.includes(waterId)) state.ledger.waters.push(waterId);
      return true;
    },
    recordCast() {
      state.castCount++;
      state.ledger.casts++;
      state.stats.casts++;
      state.firstCastDone = true;
      state.minute = Math.min(DAY_END, state.minute + 4);
    },
    recordEscape(kind) {
      if (kind === 'snapped') { state.ledger.snaps++; state.stats.snaps++; }
      if (kind === 'thrown') { state.ledger.thrown++; state.stats.thrown++; }
      if (kind === 'snagged') { state.ledger.snags++; state.stats.snags++; }
      if (kind === 'spooled') { state.ledger.spools++; state.stats.spools++; }
    },
    recordLandedCatch({ speciesId, weightLb, clean, perfect, zoneId, handId }) {
      const species = speciesById(speciesId);
      const value = fishValue(weightLb, species, { clean, perfect });
      const rec = recordCatch(state.almanac, speciesId, weightLb, clean, perfect);
      let bonus = 0;
      let orderBonus = 0;
      let bestBonus = 0;
      if (rec.isNewSpecies) bonus += 50;
      if (rec.beatBest) { bestBonus = 25; bonus += 25; }
      const order = checkOrder(state.orders, speciesId, weightLb);
      if (order) { orderBonus = order.bonus; bonus += order.bonus; }
      const entry = {
        minute: Math.floor(state.minute),
        speciesId, weightLb, value, bonus,
        orderBonus, bestBonus,
        newSpecies: rec.isNewSpecies,
        clean, perfect, zoneId, handId,
        newStamps: rec.newStamps,
      };
      state.ledger.catches.push(entry);
      if (!state.ledger.waters.includes(state.waterId)) state.ledger.waters.push(state.waterId);
      state.stats.catches++;
      if (clean) state.stats.cleanHooks++;
      if (perfect) state.stats.perfectFights++;
      if (species.rarity === 'legendary') state.stats.legendaries++;
      if (!state.stats.biggest || weightLb > state.stats.biggest.weightLb) {
        state.stats.biggest = { speciesId, weightLb };
      }
      return { entry, value, bonus, newStamps: rec.newStamps, prevBest: rec.prevBest, order };
    },
    todayTotals() {
      return ledgerTotals(state.ledger);
    },
    endDay() {
      if (state.dayClosed) return state.ledger.summary;
      const summary = closeDay(state.ledger, state.purse);
      state.purse = summary.endPurse;
      state.stats.coinEarned += summary.total;
      state.stats.days++;
      state.dayClosed = true;
      return summary;
    },
    nextDay() {
      const rngDay = createRandom(hashSeed(state.seed, 'weather', state.day + 1));
      state.day++;
      state.minute = DAY_START;
      state.weatherToday = { ...state.forecast };
      state.forecast = {
        willow: rollWeather(rngDay, waterById('willow')),
        frostlight: rollWeather(rngDay, waterById('frostlight')),
      };
      state.windSide = rngDay.next() > 0.5 ? 1 : -1;
      state.aurora = rngDay.next() < 0.4;
      state.legendBitten = [];
      state.orders = makeOrders(state.day, state.seed, state.unlockedWaters, state.owned);
      state.ledger = emptyLedger(state.day, state.purse);
      state.dayClosed = false;
    },
  };
  return api;
}
