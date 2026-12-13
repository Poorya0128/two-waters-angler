// Fight model: a skilled hand lands fish, a masher snaps, idling throws the hook.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFight, updateFight } from '../game/js/fishing/fight-model.js';
import { speciesById } from '../game/js/data/species-roster.js';
import { waterById } from '../game/js/data/waters.js';
import { createRandom } from '../game/js/core/seeded-random.js';

const tackle = { rod: 'reedcane', reel: 'brass-purr', line: 'clear-mono', lure: 'corn', float: 'feather' };

function runFight(policy: (f: any) => any, seed: number) {
  const fight = createFight({
    species: speciesById('copper-carp'), weightLb: 6.2, distanceM: 23.5, depthM: 3.5,
    tackle, water: waterById('willow'), rng: createRandom(seed),
  });
  let t = 0;
  while (!fight.outcome && t < 180) {
    updateFight(fight, policy(fight), 1 / 60);
    t += 1 / 60;
  }
  return fight;
}

test('skilled play lands the carp on most seeds', () => {
  let landed = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const fight = runFight((f) => ({
      reel: f.tension < 0.72 && f.mood !== 'shake',
      lean: f.mood === 'run' ? -f.runDir : 0,
    }), seed);
    if (fight.outcome === 'landed') landed++;
  }
  assert.ok(landed >= 7, `landed ${landed}/10`);
});

test('holding reel forever snaps or spools', () => {
  let lost = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const fight = runFight(() => ({ reel: true, lean: 0 }), seed);
    if (fight.outcome === 'snapped' || fight.outcome === 'spooled') lost++;
  }
  assert.ok(lost >= 5, `lost ${lost}/10`);
});

test('never reeling does not land the fish', () => {
  let landed = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const fight = runFight(() => ({ reel: false, lean: 0 }), seed);
    if (fight.outcome === 'landed') landed++;
  }
  assert.equal(landed, 0);
});
