// Core kit: seeded random, clock and two-bone reach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom, hashSeed } from '../game/js/core/seeded-random.js';
import { periodAt, formatClock } from '../game/js/core/game-clock.js';
import { twoBoneElbow } from '../game/js/core/math-kit.js';

test('same seed gives the same sequence', () => {
  const a = createRandom(42);
  const b = createRandom(42);
  for (let i = 0; i < 100; i++) assert.equal(a.next(), b.next());
});

test('getState and setState resume a sequence exactly', () => {
  const a = createRandom(7);
  for (let i = 0; i < 10; i++) a.next();
  const state = a.getState();
  const expected = [a.next(), a.next(), a.next()];
  const b = createRandom(999);
  b.setState(state);
  assert.deepEqual([b.next(), b.next(), b.next()], expected);
});

test('different seeds differ', () => {
  assert.notEqual(createRandom(1).next(), createRandom(2).next());
  assert.notEqual(hashSeed(1, 'day'), hashSeed(2, 'day'));
});

test('int stays in range', () => {
  const r = createRandom(123);
  for (let i = 0; i < 1000; i++) {
    const v = r.int(3, 7);
    assert.ok(v >= 3 && v <= 7 && Number.isInteger(v));
  }
});

test('weighted follows its weights', () => {
  const r = createRandom(2026);
  const counts = { a: 0, b: 0 };
  for (let i = 0; i < 10000; i++) {
    counts[r.weighted(['a', 'b'], (x: string) => (x === 'a' ? 3 : 1)) as 'a' | 'b']++;
  }
  assert.ok(Math.abs(counts.a / 10000 - 0.75) < 0.03, `a share ${counts.a}`);
});

test('periods and clock formatting', () => {
  assert.equal(periodAt(300), 'dawn');
  assert.equal(periodAt(480), 'day');
  assert.equal(periodAt(1020), 'dusk');
  assert.equal(periodAt(1200), 'night');
  assert.equal(periodAt(1559), 'night');
  assert.equal(formatClock(1120), '18:40');
  assert.equal(formatClock(1500), '01:00');
});

test('twoBoneElbow keeps both bone lengths', () => {
  const shoulder = { x: 0, y: 0 };
  const hand = { x: 16, y: 8 };
  const elbow = twoBoneElbow(shoulder, hand, 13, 13, 1);
  const upper = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y);
  const fore = Math.hypot(hand.x - elbow.x, hand.y - elbow.y);
  assert.ok(Math.abs(upper - 13) < 0.01, `upper ${upper}`);
  assert.ok(Math.abs(fore - 13) < 0.01, `fore ${fore}`);
  assert.ok(elbow.y > 4, 'elbow points down');
});
