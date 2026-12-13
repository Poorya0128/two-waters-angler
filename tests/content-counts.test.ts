// The content strip counts only what the player can reach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentCounts, contentStripText } from '../game/js/data/content-counts.js';

test('full game counts', () => {
  const counts = currentCounts();
  assert.deepEqual(counts, {
    waters: 2, zones: 6, hours: 4, weathers: 6,
    fish: 24, hands: 6, tackle: 31, stamps: 72,
  });
  assert.equal(
    contentStripText(counts),
    '2 WATERS · 6 ZONES · 4 HOURS · 6 WEATHERS · 24 FISH · 6 BITE HANDS · 31 TACKLE · 72 ALMANAC STAMPS',
  );
});
