// Pure save parsing and checking, plus a thin localStorage wrapper. Knows no game data.
export const SAVE_KEY = 'wrenwater.save.v1';
export const BROKEN_KEY = 'wrenwater.save.broken';

export function defaultSettings() {
  return {
    master: 80, music: 50, effects: 80, ambience: 60,
    learnerMarks: 'auto', mouseLean: true, screenShake: true,
    reduceMotion: false, controlHints: true,
  };
}
export function defaultStats() {
  return {
    days: 0, casts: 0, catches: 0, snaps: 0, thrown: 0, snags: 0, spools: 0,
    cleanHooks: 0, perfectFights: 0, coinEarned: 0, legendaries: 0, biggest: null,
  };
}

const REQUIRED = [
  'version', 'seed', 'day', 'screen', 'waterId', 'minute', 'rngState', 'castCount',
  'firstCastDone', 'purse', 'owned', 'equipped', 'unlockedWaters', 'weatherToday',
  'windSide', 'aurora', 'orders', 'ledger', 'dayClosed', 'almanac',
];

export function parseSave(text, known) {
  if (!text) return { save: null, ok: false, reason: 'none' };
  let save;
  try {
    save = JSON.parse(text);
  } catch {
    return { save: null, ok: false, reason: 'broken-json' };
  }
  if (!save || typeof save !== 'object') return { save: null, ok: false, reason: 'not-object' };
  if (save.version !== 1) return { save: null, ok: false, reason: 'version' };
  for (const field of REQUIRED) {
    if (!(field in save)) return { save: null, ok: false, reason: `missing-${field}` };
  }
  if (!known.waters.includes(save.waterId)) return { save: null, ok: false, reason: 'unknown-water' };
  for (const id of save.owned) {
    if (!known.tackle.includes(id)) return { save: null, ok: false, reason: 'unknown-tackle' };
  }
  for (const slot of ['rod', 'reel', 'line', 'lure', 'float']) {
    if (!known.tackle.includes(save.equipped[slot])) {
      return { save: null, ok: false, reason: 'unknown-equipped' };
    }
  }
  for (const id of Object.keys(save.almanac)) {
    if (!known.species.includes(id)) return { save: null, ok: false, reason: 'unknown-species' };
  }
  if (!save.settings) save.settings = defaultSettings();
  if (!save.stats) save.stats = defaultStats();
  if (!save.forecast) save.forecast = { ...save.weatherToday };
  if (!save.legendBitten) save.legendBitten = [];
  return { save, ok: true, reason: 'ok' };
}

export function serializeSave(save) {
  return JSON.stringify(save);
}

export function loadSave(known) {
  let text = null;
  try {
    text = localStorage.getItem(SAVE_KEY);
  } catch {
    return { save: null, ok: false, reason: 'none' };
  }
  if (!text) return { save: null, ok: false, reason: 'none' };
  return parseSave(text, known);
}

export function writeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, serializeSave(save));
    return { ok: true, reason: 'ok' };
  } catch (err) {
    return { ok: false, reason: String(err && err.name ? err.name : err) };
  }
}

export function keepBrokenSave(text) {
  try { localStorage.setItem(BROKEN_KEY, text); } catch { /* inspection only */ }
}

export function resetSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to clear */ }
}
