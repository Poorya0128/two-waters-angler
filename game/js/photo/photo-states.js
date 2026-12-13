// Pure §8.1 photo scene state builders using only the game's own official setters and game-state API.
import { createGameState } from '../state/game-state.js';
import { speciesById } from '../data/species-roster.js';
import { orderReward, orderTarget } from '../economy/ottilie-orders.js';
import { createFight } from '../fishing/fight-model.js';

function catchAt(game, minute, speciesId, weightLb, opts = {}) {
  game.setClock(minute);
  return game.recordLandedCatch({
    speciesId,
    weightLb,
    clean: Boolean(opts.clean),
    perfect: Boolean(opts.perfect),
    zoneId: opts.zone,
    handId: speciesById(speciesId).handId,
  });
}

export function applyPostcardWillow(game) {
  const s = game.state;
  s.day = 3;
  s.purse = 883;
  s.owned = [
    'willow-switch', 'reedcane', 'tin-clicker', 'brass-purr', 'cotton',
    'clear-mono', 'worm', 'bread', 'corn', 'cork', 'feather',
  ];
  s.equipped = {
    rod: 'reedcane',
    reel: 'brass-purr',
    line: 'clear-mono',
    lure: 'corn',
    float: 'feather',
  };
  s.unlockedWaters = ['willow'];
  s.waterId = 'willow';
  s.ledger.day = 3;
  s.ledger.startPurse = 883;
  s.ledger.waters = ['willow'];
  s.firstCastDone = true;

  const bream = speciesById('dusk-bream');
  const pike = speciesById('reedline-pike');
  game.setOrders([
    { speciesId: 'dusk-bream', targetLb: orderTarget(bream), reward: orderReward(bream), bonus: orderReward(bream), filled: false, filledBy: null },
    { speciesId: 'reedline-pike', targetLb: orderTarget(pike), reward: orderReward(pike), bonus: orderReward(pike), filled: false, filledBy: null },
  ]);

  // 6 initial species in the almanac with their FIRST stamps (6 stamps total).
  s.almanac = {
    'pebble-perch': { first: true, trophy: false, hour: false, count: 2, bestLb: 1.5, bestClass: 'L' },
    'lilypad-sunfish': { first: true, trophy: false, hour: false, count: 1, bestLb: 0.6, bestClass: 'M' },
    'silver-rudd': { first: true, trophy: false, hour: false, count: 1, bestLb: 0.8, bestClass: 'M' },
    'reedline-pike': { first: true, trophy: false, hour: false, count: 1, bestLb: 4.0, bestClass: 'S' },
    'dusk-bream': { first: true, trophy: false, hour: false, count: 1, bestLb: 2.2, bestClass: 'M' },
    'copper-carp': { first: true, trophy: false, hour: false, count: 1, bestLb: 4.1, bestClass: 'S' },
  };

  for (let i = 0; i < 21; i++) game.recordCast();
  catchAt(game, 372, 'pebble-perch', 1.2, { zone: 'lily' });
  catchAt(game, 460, 'lilypad-sunfish', 0.7, { zone: 'lily' });
  catchAt(game, 665, 'silver-rudd', 0.9, { zone: 'lily' });
  catchAt(game, 980, 'reedline-pike', 4.6, { zone: 'reeds', clean: true });
  catchAt(game, 1075, 'dusk-bream', 3.2, { zone: 'reeds', perfect: true });
}

export function buildCoverScene(game) {
  applyPostcardWillow(game);
  game.setClock(1120);
  game.setWeather('willow', 'breezy');
  game.state.windSide = 1;
  game.state.screen = 'fishing';

  const carp = speciesById('copper-carp');
  const fight = createFight({
    species: carp,
    weightLb: 6.2,
    distanceM: 22,
    depthM: 3.5,
    tackle: game.state.equipped,
    water: game.water,
    rng: game.rng,
    clean: true,
  });
  fight.distance = 23.5;
  fight.tension = 0.74;
  fight.staminaFrac = 0.58;
  fight.mood = 'run';
  fight.runDir = 1;
  fight.lean = -1;
  fight.leanGood = true;
  fight.leanCut = 0.32;
  fight.leanCutPct = 32;
  fight.reeling = false;
  fight.overload = 0;
  fight.worstOverload = 0;
  fight.slackTime = 0;
  fight.worstSlack = 0;
  fight.perfectAlive = true;

  return {
    screen: 'fishing',
    aimDist: 22,
    depthM: 3.5,
    castDist: 23.5,
    fight,
    cleanHook: true,
    lastStrike: { result: 'clean', frac: 0.24, reaction: 0.24 },
    handId: 'lift',
  };
}

export function buildLedgerScene(game) {
  applyPostcardWillow(game);
  game.setWeather('willow', 'breezy');
  game.state.windSide = 1;

  for (let i = 21; i < 34; i++) game.recordCast();
  catchAt(game, 1132, 'copper-carp', 6.2, { zone: 'reeds', clean: true, perfect: true });
  catchAt(game, 1241, 'whiskered-mudcat', 5.4, { zone: 'hollow' });
  catchAt(game, 1272, 'pebble-perch', 1.5, { zone: 'lily' });
  game.recordEscape('snapped');
  game.setForecast('willow', 'drizzle');
  game.setForecast('frostlight', 'snow');
  game.setClock(1290);
  game.endDay();
  game.state.screen = 'ledger';
  return { screen: 'ledger' };
}

export function buildShopScene(game) {
  buildLedgerScene(game);
  game.nextDay();
  game.setClock(370);
  const carp = speciesById('copper-carp');
  const pike = speciesById('reedline-pike');
  game.setOrders([
    { speciesId: 'copper-carp', targetLb: orderTarget(carp), reward: orderReward(carp), bonus: orderReward(carp), filled: false, filledBy: null },
    { speciesId: 'reedline-pike', targetLb: orderTarget(pike), reward: orderReward(pike), bonus: orderReward(pike), filled: false, filledBy: null },
  ]);
  game.state.screen = 'shop';
  return { screen: 'shop', tab: 'rod', selectedId: 'heron-carbon' };
}

export function buildFrostlightScene(game) {
  const s = game.state;
  s.day = 7;
  s.purse = 2340;
  s.owned = [
    'willow-switch', 'reedcane', 'ashwood', 'heron-carbon',
    'tin-clicker', 'brass-purr', 'silver-hush',
    'cotton', 'clear-mono', 'greenbraid',
    'worm', 'corn', 'grub', 'glow',
    'cork', 'feather', 'lantern', 'frostlight-sled',
  ];
  s.equipped = {
    rod: 'heron-carbon',
    reel: 'silver-hush',
    line: 'greenbraid',
    lure: 'glow',
    float: 'lantern',
  };
  s.unlockedWaters = ['willow', 'frostlight'];
  s.waterId = 'frostlight';
  s.ledger.day = 7;
  s.ledger.startPurse = 2340;
  s.ledger.waters = ['frostlight'];
  s.firstCastDone = true;

  game.setWeather('frostlight', 'snow');
  game.setAurora(true);

  const smelt = speciesById('ice-smelt');
  const icePike = speciesById('ice-pike');
  game.setOrders([
    { speciesId: 'ice-smelt', targetLb: orderTarget(smelt), reward: orderReward(smelt), bonus: orderReward(smelt), filled: false, filledBy: null },
    { speciesId: 'ice-pike', targetLb: orderTarget(icePike), reward: orderReward(icePike), bonus: orderReward(icePike), filled: false, filledBy: null },
  ]);

  // 13 species & 22 stamps before Day 7: 13 FIRST + 8 HOUR + 1 TROPHY (Pebble Perch).
  const hourIds = new Set([
    'pebble-perch', 'silver-rudd', 'dusk-bream', 'copper-carp',
    'whiskered-mudcat', 'willow-eel', 'frost-char', 'ice-smelt',
  ]);
  const priorIds = [
    'pebble-perch', 'lilypad-sunfish', 'silver-rudd', 'dusk-bream', 'moss-tench',
    'reedline-pike', 'marsh-bass', 'copper-carp', 'whiskered-mudcat', 'willow-eel',
    'ghost-koi', 'frost-char', 'ice-smelt',
  ];
  s.almanac = {};
  for (const id of priorIds) {
    s.almanac[id] = {
      first: true,
      trophy: id === 'pebble-perch',
      hour: hourIds.has(id),
      count: 2,
      bestLb: id === 'pebble-perch' ? 1.75 : 2.0,
      bestClass: id === 'pebble-perch' ? 'TROPHY' : 'M',
    };
  }

  for (let i = 0; i < 24; i++) game.recordCast();
  catchAt(game, 1215, 'frost-char', 3.4, { zone: 'ledge' });
  catchAt(game, 1262, 'ice-smelt', 0.21, { zone: 'shelf' });
  catchAt(game, 1300, 'ribbon-burbot', 6.1, { zone: 'deep' });
  catchAt(game, 1350, 'aurora-whitefish', 2.8, { zone: 'ledge' });
  catchAt(game, 1385, 'frost-char', 4.2, { zone: 'ledge' });
  const lastCatch = catchAt(game, 1420, 'aurora-lanternjaw', 14.2, { zone: 'deep', clean: true });
  game.setClock(1420);
  s.screen = 'fishing';

  return {
    screen: 'fishing',
    aimDist: 34,
    depthM: 8.5,
    castDist: 34,
    showcase: true,
    species: speciesById('aurora-lanternjaw'),
    weightLb: 14.2,
    cleanHook: true,
    lastCatch,
    handId: 'sink',
  };
}

export function buildPhotoState(name, seed = 20261213) {
  const game = createGameState({ fresh: true, seed, allowSave: false });
  let scene = { screen: 'fishing' };
  if (name === 'cover') scene = buildCoverScene(game);
  else if (name === 'ledger') scene = buildLedgerScene(game);
  else if (name === 'shop') scene = buildShopScene(game);
  else if (name === 'frostlight') scene = buildFrostlightScene(game);
  return { game, scene };
}

// Keep legacy helper names exported for compatibility.
export function buildPostcard(game) { return buildCoverScene(game); }
export function buildLedgerDay(game) { return buildLedgerScene(game); }
export function buildShopDay(game) { return buildShopScene(game); }
export function buildFrostlightDay(game) { return buildFrostlightScene(game); }
