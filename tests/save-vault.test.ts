// Save vault: broken saves are refused, optional fields get defaults, round trips hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSave, serializeSave, defaultSettings, defaultStats } from '../game/js/core/save-vault.js';

const known = {
  waters: ['willow', 'frostlight'],
  tackle: ['willow-switch', 'tin-clicker', 'cotton', 'worm', 'cork'],
  species: ['pebble-perch'],
};

function validSave() {
  return {
    version: 1, seed: 12345, day: 1, screen: 'map', waterId: 'willow', minute: 300,
    rngState: 99, castCount: 0, firstCastDone: false, purse: 120,
    owned: ['willow-switch', 'tin-clicker', 'cotton', 'worm', 'cork'],
    equipped: { rod: 'willow-switch', reel: 'tin-clicker', line: 'cotton', lure: 'worm', float: 'cork' },
    unlockedWaters: ['willow'],
    weatherToday: { willow: 'clear', frostlight: 'snow' },
    forecast: { willow: 'breezy', frostlight: 'clear' },
    legendBitten: [], windSide: 1, aurora: false, orders: [],
    ledger: { day: 1, startPurse: 120, waters: [], catches: [], casts: 0, snaps: 0, thrown: 0, snags: 0, spools: 0, summary: null },
    dayClosed: false, almanac: {},
    settings: defaultSettings(), stats: defaultStats(),
  };
}

test('broken, empty and wrong-version saves are refused', () => {
  assert.equal(parseSave('{not json', known).ok, false);
  assert.equal(parseSave('', known).ok, false);
  const v2 = { ...validSave(), version: 2 };
  assert.equal(parseSave(JSON.stringify(v2), known).ok, false);
  const missing: any = validSave();
  delete missing.purse;
  const res = parseSave(JSON.stringify(missing), known);
  assert.equal(res.ok, false);
  assert.equal(res.save, null);
});

test('unknown ids are refused', () => {
  const bad = { ...validSave(), waterId: 'nowhere' };
  assert.equal(parseSave(JSON.stringify(bad), known).ok, false);
});

test('missing optional fields are filled with defaults', () => {
  const save: any = validSave();
  delete save.settings;
  delete save.stats;
  delete save.forecast;
  delete save.legendBitten;
  const res = parseSave(JSON.stringify(save), known);
  assert.equal(res.ok, true);
  assert.equal(res.save.settings.master, 80);
  assert.equal(res.save.stats.casts, 0);
  assert.deepEqual(res.save.forecast, save.weatherToday);
  assert.deepEqual(res.save.legendBitten, []);
});

test('serialize then parse gives back an equal save and keeps the seed', () => {
  const save = validSave();
  const res = parseSave(serializeSave(save), known);
  assert.equal(res.ok, true);
  assert.deepEqual(res.save, save);
  assert.equal(res.save.seed, 12345);
});
