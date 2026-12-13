// The whole game state: day lifecycle, purse, tackle, almanac, weather and saving (§6.15).
import { createRandom, hashSeed } from '../core/seeded-random.js';
import { waterById, WATERS } from '../data/waters.js';
import { SPECIES, speciesById } from '../data/species-roster.js';
import { TACKLE, STARTER_TACKLE } from '../data/tackle-catalog.js';
import { defaultSettings, defaultStats, loadSave, writeSave, resetSave } from '../core/save-vault.js';
import { emptyLedger, closeDay, ledgerTotals } from '../economy/day-ledger.js';
import { recordCatch } from '../economy/almanac-progress.js';
import { drawOrders, checkOrder } from '../economy/ottilie-orders.js';
import { catchValue, lengthCm, sizeClassOf } from '../economy/catch-valuation.js';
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

function rollAurora(daySeed, frostWeather) {
  if (frostWeather !== 'clear' && frostWeather !== 'snow') return false;
  return createRandom(hashSeed(daySeed, 'aurora')).next() < 0.70;
}

export function freshState(seed) {
  const daySeed = hashSeed(seed, 1);
  const wRng = createRandom(hashSeed(daySeed, 'weather'));
  const fRng = createRandom(hashSeed(hashSeed(seed, 2), 'weather'));
  const weatherToday = {
    willow: rollWeather(wRng, waterById('willow')),
    frostlight: rollWeather(wRng, waterById('frostlight')),
  };
  const forecast = {
    willow: rollWeather(fRng, waterById('willow')),
    frostlight: rollWeather(fRng, waterById('frostlight')),
  };
  const equipped = {
    rod: 'willow-switch',
    reel: 'tin-clicker',
    line: 'cotton',
    lure: 'worm',
    float: 'cork',
  };
  const state = {
    version: 1,
    seed,
    day: 1,
    screen: 'map',
    waterId: 'willow',
    minute: DAY_START,
    rngState: hashSeed(daySeed, 'live'),
    castCount: 0,
    firstCastDone: false,
    purse: 120,
    owned: [...STARTER_TACKLE],
    equipped,
    unlockedWaters: ['willow'],
    weatherToday,
    forecast,
    legendBitten: [],
    windSide: wRng.next() > 0.5 ? 1 : -1,
    aurora: rollAurora(daySeed, weatherToday.frostlight),
    orders: [],
    ledger: emptyLedger(1, 120),
    dayClosed: false,
    almanac: {},
    settings: defaultSettings(),
    stats: defaultStats(),
  };
  const playableSpecies = SPECIES.filter((s) => waterById(s.waterId).playable);
  state.orders = drawOrders(state, createRandom(hashSeed(daySeed, 'orders')), playableSpecies);
  return state;
}

export function createGameState(opts = {}) {
  let state;
  let resumed = false;
  if (opts.fresh) {
    state = freshState(opts.seed ?? 1);
    state.screen = opts.screen || 'title';
  } else {
    const loaded = loadSave(knownIds());
    if (loaded.ok) {
      state = loaded.save;
      resumed = true;
    } else {
      state = freshState(opts.seed ?? 1);
      state.screen = 'title';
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
    travelTo(waterId, minutesCost = 0) {
      if (!state.unlockedWaters.includes(waterId)) return false;
      state.waterId = waterId;
      if (minutesCost > 0) {
        state.minute = Math.min(DAY_END, state.minute + minutesCost);
      }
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
    recordLegendBitten(waterId) {
      if (!state.legendBitten.includes(waterId)) state.legendBitten.push(waterId);
    },
    recordEscape(kind) {
      if (kind === 'snapped') { state.ledger.snaps++; state.stats.snaps++; }
      if (kind === 'thrown') { state.ledger.thrown++; state.stats.thrown++; }
      if (kind === 'snagged') { state.ledger.snags++; state.stats.snags++; }
      if (kind === 'spooled') { state.ledger.spools++; state.stats.spools++; }
    },
    recordLandedCatch({ speciesId, weightLb, clean, perfect, zoneId, handId, waterId = null }) {
      const species = speciesById(speciesId);
      const cls = sizeClassOf(weightLb, species);
      const len = lengthCm(weightLb, species);
      const coin = catchValue(species, weightLb, Boolean(clean), Boolean(perfect));
      const rec = recordCatch(state.almanac, speciesId, weightLb, {
        minute: state.minute,
        sizeClass: cls,
      });
      const id = `d${state.day}-c${state.ledger.catches.length + 1}`;
      if (species.rarity === 'legendary') {
        const lid = waterId || species.waterId || state.waterId;
        if (!state.legendBitten.includes(lid)) state.legendBitten.push(lid);
      }
      const order = checkOrder(state.orders, speciesId, weightLb, id);
      const orderBonus = order ? (order.reward ?? order.bonus ?? 0) : 0;
      const entry = {
        id,
        minute: Math.floor(state.minute),
        waterId: waterId || state.waterId,
        speciesId,
        zoneId,
        handId: handId || species.handId,
        weightLb,
        sizeClass: cls,
        lengthCm: len,
        coin,
        value: coin,
        clean: Boolean(clean),
        perfect: Boolean(perfect),
        isNew: rec.isNewSpecies,
        newSpecies: rec.isNewSpecies,
        newStamps: rec.newStamps,
        prevBestLb: rec.prevBest,
        prevBest: rec.prevBest,
        orderId: order ? order.speciesId : null,
        orderBonus,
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
      return {
        entry,
        record: entry,
        value: coin,
        coin,
        newStamps: rec.newStamps,
        prevBest: rec.prevBest,
        prevBestLb: rec.prevBest,
        order,
      };
    },
    todayTotals() {
      return ledgerTotals(state.ledger, state.orders);
    },
    endDay() {
      if (state.dayClosed) return state.ledger.summary;
      const summary = closeDay(state.ledger, state.purse, state.orders);
      state.purse = summary.endPurse;
      state.stats.coinEarned += summary.total;
      state.stats.days++;
      state.dayClosed = true;
      return summary;
    },
    nextDay() {
      state.day++;
      const daySeed = hashSeed(state.seed, state.day);
      const wRng = createRandom(hashSeed(daySeed, 'weather'));
      const fRng = createRandom(hashSeed(hashSeed(state.seed, state.day + 1), 'weather'));
      state.minute = DAY_START;
      state.weatherToday = { ...state.forecast };
      state.forecast = {
        willow: rollWeather(fRng, waterById('willow')),
        frostlight: rollWeather(fRng, waterById('frostlight')),
      };
      state.windSide = wRng.next() > 0.5 ? 1 : -1;
      state.aurora = rollAurora(daySeed, state.weatherToday.frostlight);
      state.legendBitten = [];
      state.castCount = 0;
      state.firstCastDone = false;
      const playableSpecies = SPECIES.filter((s) => waterById(s.waterId).playable);
      state.orders = drawOrders(state, createRandom(hashSeed(daySeed, 'orders')), playableSpecies);
      state.ledger = emptyLedger(state.day, state.purse);
      state.dayClosed = false;
      rng.setState(hashSeed(daySeed, 'live'));
    },
  };
  return api;
}
