// Economy: valuation, ledger closing once, FIRST/TROPHY/HOUR stamps and reachable orders (§2.14).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catchValue, fishValue, sizeClassOf, lengthCm } from '../game/js/economy/catch-valuation.js';
import { speciesById } from '../game/js/data/species-roster.js';
import { emptyLedger, closeDay } from '../game/js/economy/day-ledger.js';
import { recordCatch, almanacTotals } from '../game/js/economy/almanac-progress.js';
import { makeOrders, checkOrder, orderTarget, orderReward } from '../game/js/economy/ottilie-orders.js';
import { buyItem, equipItem } from '../game/js/economy/tackle-locker.js';

test('a 6.2 lb copper carp is 188 coin base and 248 clean+perfect', () => {
  const carp = speciesById('copper-carp');
  assert.equal(catchValue(carp, 6.2), 188);
  assert.equal(fishValue(6.2, carp, { clean: true, perfect: true }), 248);
  assert.equal(sizeClassOf(6.2, carp), 'M');
  assert.equal(sizeClassOf(14.2, speciesById('aurora-lanternjaw')), 'LEGEND');
  assert.equal(lengthCm(14.2, speciesById('aurora-lanternjaw')), 63);
});

test('closing a day pays exactly once with §2.14 bonuses', () => {
  const ledger = emptyLedger(1, 120);
  ledger.catches.push({ coin: 100, isNew: true });
  const first = closeDay(ledger, 120);
  assert.equal(first.fishSold, 100);
  assert.equal(first.bonuses, 60); // 50 new species + 10 (10% day's best)
  assert.equal(first.total, 160);
  assert.equal(first.endPurse, 280);
  const second = closeDay(ledger, 999);
  assert.equal(second.endPurse, 280);
});

test('stamps FIRST/TROPHY/HOUR are earned once each', () => {
  const almanac: any = {};
  const a = recordCatch(almanac, 'pebble-perch', 1.0, { minute: 600, sizeClass: 'M' });
  assert.deepEqual(a.newStamps.sort(), ['first', 'hour']);
  const b = recordCatch(almanac, 'pebble-perch', 1.75, { minute: 600, sizeClass: 'TROPHY' });
  assert.deepEqual(b.newStamps, ['trophy']);
  assert.equal(b.beatBest, true);
  const totals = almanacTotals(almanac);
  assert.equal(totals.species, 1);
  assert.equal(totals.stamps, 3);
});

test('orders match §2.14 targets, rewards, reachability and fill once', () => {
  assert.equal(orderTarget(speciesById('ice-smelt')), 0.2);
  assert.equal(orderReward(speciesById('ice-smelt')), 20);
  assert.equal(orderTarget(speciesById('dusk-bream')), 2.5);
  assert.equal(orderReward(speciesById('dusk-bream')), 70);
  assert.equal(orderTarget(speciesById('reedline-pike')), 10.0);
  assert.equal(orderReward(speciesById('reedline-pike')), 470);

  const starterOrders = makeOrders(3, 42, ['willow'], { rod: 'willow-switch' });
  assert.equal(starterOrders.length, 2);
  // Whiskered Mudcat only lives in Hollow (26 m), unreachable on 22 m Willow Switch.
  for (let d = 1; d <= 20; d++) {
    const ods = makeOrders(d, 99, ['willow'], { rod: 'willow-switch' });
    assert.ok(!ods.some((o) => o.speciesId === 'whiskered-mudcat'));
  }
  const order = starterOrders[0];
  assert.equal(checkOrder(starterOrders, order.speciesId, order.targetLb - 0.1), null);
  const filled = checkOrder(starterOrders, order.speciesId, order.targetLb);
  assert.equal(filled, order);
  assert.equal(checkOrder(starterOrders, order.speciesId, order.targetLb + 1), null);
});

test('buying equips, respects the purse, and the pass unlocks Frostlight', () => {
  const state: any = {
    purse: 2000, owned: ['willow-switch'],
    equipped: { rod: 'willow-switch', reel: 'tin-clicker', line: 'cotton', lure: 'worm', float: 'cork' },
    unlockedWaters: ['willow'],
  };
  assert.equal(buyItem(state, 'heron-carbon').ok, true);
  assert.equal(state.equipped.rod, 'heron-carbon');
  assert.equal(state.purse, 550);
  assert.equal(buyItem(state, 'heron-carbon').ok, false);
  assert.equal(buyItem(state, 'frostlight-sled').ok, false);
  state.purse = 1500;
  assert.equal(buyItem(state, 'frostlight-sled').ok, true);
  assert.ok(state.unlockedWaters.includes('frostlight'));
  assert.equal(equipItem(state, 'willow-switch').ok, true);
  assert.equal(equipItem(state, 'ashwood').ok, false);
});
