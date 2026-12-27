// The rules of the heart: every entry counts, whole weeks without heal, and hard plaque heals slowly.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Heart from '../js/heart-rules.js';
import { weekStart, addDays } from '../js/log.js';
import { makeBackup, readBackup, valid } from '../js/saved.js';
import { PARTS } from '../data/sections.js';

const D = (week, day = 0) => addDays(weekStart(week), day);
const eat = (e, times, date, kinds = ['processed']) => { for (let i = 0; i < times; i++) e = Heart.addFat(e, kinds, date, 1000 + e.length, `h${e.length}`); return e; };

test('every kind adds a point, trans fat two', () => {
  assert.equal(Heart.heart([], D(1)).points, 0); assert.equal(Heart.heart(eat([], 1, D(1)), D(1)).points, 1);
  assert.equal(Heart.heart(eat([], 1, D(1), ['trans']), D(1)).points, 2); assert.equal(Heart.heart(eat([], 1, D(1), ['cholesterol', 'trans', 'processed', 'saturated']), D(1)).points, 5);
});

test('the steps come every 15 points, and it ends at a closed artery', () => {
  assert.deepEqual([0, 1, 14, 15, 30, 45, 60, 75, 90, 104, 105].map(Heart.stageAt), [0, 1, 1, 2, 3, 4, 5, 6, 7, 7, 8]);
  const h = Heart.heart(eat([], 130, D(1)), D(1)); assert.deepEqual([h.points, h.part, h.stage, h.next], [105, 1, 8, 0]); assert.equal(Heart.heart(eat([], 16, D(1)), D(1)).next, 14);
});

test('a whole week without heals, but only once it is over', () => {
  const e = eat([], 10, D(1, 2)); assert.equal(Heart.heart(e, D(1, 6)).points, 10); assert.equal(Heart.heart(e, D(2, 6)).points, 10); assert.equal(Heart.heart(e, D(3)).points, 7); assert.equal(Heart.heart(e, D(4)).points, 4); assert.equal(Heart.heart(e, D(12)).points, 0);
  assert.equal(Heart.heart(eat(e, 1, D(2, 6)), D(3)).points, 11, 'one entry on Sunday and the week does not count as clean');
});

test('hard plaque heals three times slower than soft fat', () => {
  assert.equal(Heart.heart(eat([], 60, D(1)), D(3)).points, 59); assert.equal(Heart.heart(eat([], 45, D(1)), D(3)).points, 42); assert.equal(Heart.heart(eat([], 200, D(1)), D(3)).points, 104);
});

test('entries for an earlier day land in their own week, and later days do not count yet', () => {
  const late = eat(eat([], 5, D(1)), 1, D(3)), e = eat(late, 1, D(2)); assert.equal(Heart.heart(late, D(3)).points, 3); assert.equal(Heart.heart(e, D(3)).points, 7);
  assert.equal(Heart.heart(e, D(1)).points, 5);
});

test('removing an entry brings back exactly what was before', () => {
  const e = eat([], 7, D(1)), more = Heart.addFat(e, ['trans'], D(1), 5000, 'x'); assert.equal(Heart.lastMeal(more).id, 'x'); assert.deepEqual(Heart.deleteFat(more, 'x'), e);
  assert.equal(Heart.meals(eat(e, 1, D(2)))[0].date, D(2));
});

test('wrong entries are refused, also in a backup', () => {
  for (const kinds of [[], ['sugar'], ['trans', 'trans'], 'trans', ['toString'], null]) assert.ok(!Heart.goodKinds(kinds));
  assert.throws(() => Heart.addFat([], [], D(1))); assert.throws(() => Heart.addFat([], ['trans'], '2026-12-01'));
  const e = Heart.jumpHeart(eat([], 3, D(1), ['saturated', 'processed']), 40, D(1), 9000); assert.deepEqual(readBackup(makeBackup(e), PARTS).events, e); assert.equal(Heart.heart(e, D(1)).points, 40);
  assert.ok(!valid([{ ...e[0], kinds: ['sugar'] }], PARTS)); assert.ok(!valid([e[0], e[0]], PARTS)); assert.ok(!valid([{ ...e[3], points: 106 }], PARTS));
});
