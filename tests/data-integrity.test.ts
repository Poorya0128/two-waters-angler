// Data integrity: every species and tackle row is complete and inside its water.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WATERS, waterById } from '../game/js/data/waters.js';
import { SPECIES } from '../game/js/data/species-roster.js';
import { TACKLE } from '../game/js/data/tackle-catalog.js';
import { BITE_HANDS } from '../game/js/data/bite-hands.js';
import { WEATHERS } from '../game/js/data/weather-kinds.js';
import { ALMANAC_NOTES } from '../game/js/data/ui-text.js';

test('24 species, 12 per water', () => {
  assert.equal(SPECIES.length, 24);
  assert.equal(SPECIES.filter((s) => s.waterId === 'willow').length, 12);
  assert.equal(SPECIES.filter((s) => s.waterId === 'frostlight').length, 12);
});

test('every species is complete and inside its water', () => {
  const lureIds = new Set(TACKLE.filter((t) => t.kind === 'lure').map((t) => t.id));
  for (const s of SPECIES) {
    const water = waterById(s.waterId);
    assert.ok(s.zones.length >= 1, s.id);
    for (const zoneId of s.zones) {
      assert.ok(water.zones.some((z) => z.id === zoneId), `${s.id} zone ${zoneId}`);
    }
    assert.equal(s.hours.length, 4, s.id);
    assert.ok(s.hours.every((h) => h >= 0 && h <= 3), s.id);
    assert.ok(s.hours.some((h) => h > 0), s.id);
    for (const w of s.weathers) assert.ok(WEATHERS[w], `${s.id} weather ${w}`);
    assert.ok(s.bestLures.length >= 1, s.id);
    for (const lure of s.bestLures) assert.ok(lureIds.has(lure), `${s.id} lure ${lure}`);
    assert.ok(s.weightMin > 0 && s.weightMax > s.weightMin, s.id);
    assert.ok(s.coinPerLb > 0, s.id);
    assert.ok(BITE_HANDS[s.handId], s.id);
    if (s.depth !== 'bottom') {
      assert.ok(s.depth[0] >= 0.1 && s.depth[1] <= 11 && s.depth[1] > s.depth[0], s.id);
    }
    assert.ok(ALMANAC_NOTES[s.id], `note for ${s.id}`);
  }
});

test('31 tackle, one pass, starter is free', () => {
  assert.equal(TACKLE.length, 31);
  assert.equal(TACKLE.filter((t) => t.kind === 'pass').length, 1);
  const kinds: Record<string, number> = {};
  for (const t of TACKLE) kinds[t.kind] = (kinds[t.kind] || 0) + 1;
  assert.deepEqual(kinds, { rod: 5, reel: 5, line: 6, lure: 10, float: 4, pass: 1 });
  for (const id of ['willow-switch', 'tin-clicker', 'cotton', 'worm', 'cork']) {
    assert.equal(TACKLE.find((t) => t.id === id)?.price, 0, id);
  }
});

test('zones sit inside their water and climates sum to 100', () => {
  for (const water of WATERS) {
    const total = Object.values(water.climate).reduce((a, b) => a + b, 0);
    assert.equal(total, 100, water.id);
    for (const zone of water.zones) {
      assert.ok(zone.x0 >= 0 && zone.x1 <= 960, `${water.id} ${zone.id}`);
    }
    const depths = water.floor.map((p) => p[1]);
    assert.ok(depths.every((d) => d > 0 && d <= 11), water.id);
  }
});

test('exactly one legendary per water', () => {
  for (const waterId of ['willow', 'frostlight']) {
    const legends = SPECIES.filter((s) => s.waterId === waterId && s.rarity === 'legendary');
    assert.equal(legends.length, 1, waterId);
  }
});
