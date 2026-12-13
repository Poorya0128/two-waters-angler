// Economy: valuation, ledger closing once, stamps and orders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fishValue } from '../game/js/economy/catch-valuation.js';
import { speciesById } from '../game/js/data/species-roster.js';
import { emptyLedger, closeDay } from '../game/js/economy/day-ledger.js';
import { recordCatch, almanacTotals } from '../game/js/economy/almanac-progress.js';
import { makeOrders, checkOrder } from '../game/js/economy/ottilie-orders.js';
import { buyItem, equipItem } from '../game/js/economy/tackle-locker.js';

test('a 6.2 lb copper carp, clean and perfect, is worth 188', () => {
  const value = fishValue(6.2, speciesById('copper-carp'), { clean: true, perfect: true });
  assert.equal(value, 188);
});

test('closing a day pays exactly once', () => {
  const ledger = emptyLedger(1, 120);
  ledger.catches.push({ value: 100, bonus: 50, newSpecies: true });
  const first = closeDay(ledger, 120);
  assert.equal(first.total, 150);
  assert.equal(first.endPurse, 270);
  const second = closeDay(ledger, 999);
  assert.equal(second.endPurse, 270);
});

test('stamps are earned once each', () => {
  const almanac: any = {};
  const a = recordCatch(almanac, 'pebble-perch', 1.0, true, false);
  assert.deepEqual(a.newStamps.sort(), ['clean', 'first']);
  const b = recordCatch(almanac, 'pebble-perch', 1.4, true, true);
  assert.deepEqual(b.newStamps, ['perfect']);
  assert.equal(b.beatBest, true);
  const totals = almanacTotals(almanac);
  assert.equal(totals.species, 1);
  assert.equal(totals.stamps, 3);
});

test('orders are two, fill once, and pay a bonus', () => {
  const orders = makeOrders(3, 42, ['willow'], []);
  assert.equal(orders.length, 2);
  const order = orders[0];
  assert.equal(checkOrder(orders, order.speciesId, order.targetLb - 0.1), null);
  const filled = checkOrder(orders, order.speciesId, order.targetLb);
  assert.equal(filled, order);
  assert.equal(checkOrder(orders, order.speciesId, order.targetLb + 1), null);
  assert.ok(order.bonus >= 15);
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
