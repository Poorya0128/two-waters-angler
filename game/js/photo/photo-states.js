// The four screenshot scenes, built only through the game's own setters.
import { speciesById } from '../data/species-roster.js';

function catchAt(game, minute, speciesId, weightLb, opts = {}) {
  game.setClock(minute);
  return game.recordLandedCatch({
    speciesId, weightLb,
    clean: Boolean(opts.clean), perfect: Boolean(opts.perfect),
    zoneId: opts.zone, handId: speciesById(speciesId).handId,
  });
}

export function buildPostcard(game) {
  const state = game.state;
  state.day = 3;
  state.purse = 883;
  state.owned = [
    'willow-switch', 'reedcane', 'tin-clicker', 'brass-purr', 'cotton',
    'clear-mono', 'worm', 'corn', 'grub', 'cork', 'feather',
  ];
  state.equipped = {
    rod: 'reedcane', reel: 'brass-purr', line: 'clear-mono',
    lure: 'corn', float: 'feather',
  };
  state.unlockedWaters = ['willow'];
  state.waterId = 'willow';
  state.ledger.day = 3;
  state.ledger.startPurse = 883;
  state.ledger.waters = ['willow'];
  state.ledger.casts = 21;
  game.setOrders([
    { speciesId: 'dusk-bream', targetLb: 2.5, bonus: 70, filled: false },
    { speciesId: 'reedline-pike', targetLb: 10, bonus: 470, filled: false },
  ]);
  // Six species already in the almanac with FIRST stamps.
  for (const id of ['pebble-perch', 'lilypad-sunfish', 'silver-rudd', 'dusk-bream', 'reedline-pike', 'copper-carp']) {
    state.almanac[id] = { first: true, clean: false, perfect: false, count: 2, bestLb: id === 'copper-carp' ? 4.1 : 1.5 };
  }
  state.almanac['dusk-bream'].bestLb = 2.2;
  state.almanac['reedline-pike'].bestLb = 5.0;
  catchAt(game, 372, 'pebble-perch', 1.2, { zone: 'lily' });
  catchAt(game, 460, 'lilypad-sunfish', 0.7, { zone: 'lily' });
  catchAt(game, 665, 'silver-rudd', 0.9, { zone: 'lily' });
  catchAt(game, 980, 'reedline-pike', 4.6, { zone: 'reeds', clean: true });
  catchAt(game, 1075, 'dusk-bream', 3.2, { zone: 'reeds', clean: true, perfect: true });
}

export function buildLedgerDay(game) {
  buildPostcard(game);
  catchAt(game, 1132, 'copper-carp', 6.2, { zone: 'reeds', clean: true, perfect: true });
  catchAt(game, 1241, 'whiskered-mudcat', 5.4, { zone: 'hollow' });
  catchAt(game, 1272, 'pebble-perch', 1.5, { zone: 'lily' });
  game.state.ledger.casts = 34;
  game.state.ledger.snaps = 1;
  game.setForecast('willow', 'drizzle');
  game.setForecast('frostlight', 'snow');
  game.setClock(1290);
}

export function buildShopDay(game) {
  const state = game.state;
  state.day = 4;
  state.purse = 1689;
  state.owned = [
    'willow-switch', 'reedcane', 'tin-clicker', 'brass-purr', 'cotton',
    'clear-mono', 'worm', 'corn', 'grub', 'cork', 'feather',
  ];
  state.equipped = {
    rod: 'reedcane', reel: 'brass-purr', line: 'clear-mono',
    lure: 'corn', float: 'feather',
  };
  state.waterId = 'willow';
  game.setClock(370);
  game.setWeather('willow', 'drizzle');
  game.setOrders([
    { speciesId: 'copper-carp', targetLb: 9.0, bonus: 390, filled: false },
    { speciesId: 'reedline-pike', targetLb: 10, bonus: 470, filled: false },
  ]);
  for (const id of ['pebble-perch', 'lilypad-sunfish', 'silver-rudd', 'dusk-bream', 'reedline-pike', 'copper-carp', 'whiskered-mudcat']) {
    state.almanac[id] = { first: true, clean: id === 'dusk-bream', perfect: false, count: 2, bestLb: 2 };
  }
}

export function buildFrostlightDay(game) {
  const state = game.state;
  state.day = 7;
  state.purse = 2340;
  state.owned = [
    'willow-switch', 'reedcane', 'ashwood', 'heron-carbon',
    'tin-clicker', 'brass-purr', 'silver-hush',
    'cotton', 'clear-mono', 'greenbraid',
    'worm', 'corn', 'grub', 'glow', 'cork', 'feather', 'lantern',
    'frostlight-sled',
  ];
  state.equipped = {
    rod: 'heron-carbon', reel: 'silver-hush', line: 'greenbraid',
    lure: 'glow', float: 'lantern',
  };
  state.unlockedWaters = ['willow', 'frostlight'];
  state.waterId = 'frostlight';
  state.ledger.day = 7;
  state.ledger.startPurse = 2340;
  state.ledger.waters = ['frostlight'];
  state.ledger.casts = 26;
  game.setWeather('frostlight', 'snow');
  game.setAurora(true);
  game.setOrders([
    { speciesId: 'ice-smelt', targetLb: 0.2, bonus: 20, filled: false },
    { speciesId: 'ice-pike', targetLb: 11, bonus: 510, filled: false },
  ]);
  const prior = [
    'pebble-perch', 'lilypad-sunfish', 'silver-rudd', 'dusk-bream', 'moss-tench',
    'reedline-pike', 'marsh-bass', 'copper-carp', 'whiskered-mudcat', 'willow-eel',
    'ice-smelt', 'frost-perch', 'frost-char',
  ];
  for (const id of prior) {
    state.almanac[id] = { first: true, clean: false, perfect: false, count: 2, bestLb: 2 };
  }
  // 22 stamps before tonight: 13 first + 9 clean.
  for (const id of prior.slice(0, 9)) state.almanac[id].clean = true;
  catchAt(game, 1120, 'frost-char', 3.9, { zone: 'ledge' });
  catchAt(game, 1180, 'ice-smelt', 0.25, { zone: 'shelf' });
  catchAt(game, 1240, 'ribbon-burbot', 5.6, { zone: 'deep', clean: true });
  catchAt(game, 1300, 'aurora-whitefish', 3.4, { zone: 'ledge' });
  catchAt(game, 1360, 'glacier-laker', 7.8, { zone: 'deep', clean: true });
  catchAt(game, 1420, 'aurora-lanternjaw', 14.2, { zone: 'deep', clean: true });
  game.setClock(1420);
}
