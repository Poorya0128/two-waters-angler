// Spawn odds: the worked example, the legendary cap and quiet water.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeOdds } from '../game/js/fishing/spawn-odds.js';

test('worked example: Reed Drop-off at dusk, corn, mono', () => {
  const odds = computeOdds({
    waterId: 'willow', zoneId: 'reeds', depthM: 3.5, floorM: 4.2,
    minute: 1120, weather: 'clear', lureId: 'corn', lineId: 'clear-mono',
  });
  const byName = Object.fromEntries(odds.rows.map((r: any) => [r.species.name, r.pct]));
  assert.ok(byName['Dusk Bream'] > 45 && byName['Dusk Bream'] < 70, `bream ${byName['Dusk Bream']}`);
  assert.ok(byName['Copper Carp'] > 18 && byName['Copper Carp'] < 32, `carp ${byName['Copper Carp']}`);
  assert.ok(Math.abs(odds.quietPct - 12) < 1.5, `quiet ${odds.quietPct}`);
  const total = odds.rows.reduce((n: number, r: any) => n + r.pct, 0) + odds.quietPct;
  assert.ok(Math.abs(total - 100) < 0.01);
});

test('legendary is capped at 4 percent', () => {
  const odds = computeOdds({
    waterId: 'willow', zoneId: 'hollow', depthM: 8, floorM: 9.6,
    minute: 1120, weather: 'drizzle', lureId: 'gold', lineId: 'greenbraid',
  });
  const legend = odds.rows.find((r: any) => r.species.rarity === 'legendary');
  assert.ok(legend, 'legend present');
  assert.ok(legend.pct <= 4.01, `legend ${legend.pct}`);
});

test('aurora fish stay hidden without the aurora', () => {
  const base = {
    waterId: 'frostlight', zoneId: 'deep', depthM: 9, floorM: 10.2,
    minute: 1420, weather: 'snow', lureId: 'glow', lineId: 'greenbraid',
  };
  const without = computeOdds({ ...base, aurora: false });
  assert.ok(!without.rows.some((r: any) => r.species.id === 'aurora-lanternjaw'));
  const withAurora = computeOdds({ ...base, aurora: true });
  assert.ok(withAurora.rows.some((r: any) => r.species.id === 'aurora-lanternjaw'));
});
