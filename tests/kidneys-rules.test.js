// The daily rules for the kidneys, and their saved data. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays } from '../js/log.js';
import * as K from '../js/kidneys-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { UP, DOWN, stageOf } from '../data/kidneys.js';

let clock = 1; const D0 = '2027-01-04', day = (n) => addDays(D0, n), add = (e, mg, n) => K.addSodium(e, mg, day(n), clock++);
const days = (...mgs) => mgs.reduce((e, mg, n) => (mg === null ? e : add(e, mg, n)), []), at = (e, n) => K.kidneys(e, day(n)), level = (e, n) => at(e, n).level;

test('they start healthy', () => { const k = K.kidneys([], D0); assert.deepEqual([k.level, k.row, k.mg, k.left, k.over], [0, 0, 0, 2000, 0]); });

test('three good days in a row are one level, and a day only counts once it is over', () => {
  const e = days(1500, 2000, 1);
  assert.deepEqual([0, 1, 2, 3].map((n) => [at(e, n).level, at(e, n).row]), [[0, 0], [0, 1], [0, 2], [1, 0]]);
  const six = days(...Array(6).fill(900)); assert.equal(level(six, 6), 2); assert.equal(level(six, 5), 1);
});

test('2,000 is still fine, 2,001 is not, and it counts right away but only once a day', () => {
  assert.equal(level(days(2000), 0), 0); let e = days(2001); assert.equal(level(e, 0), -1); e = add(e, 3000, 0); assert.equal(level(e, 0), -1);
  const parts = add(days(1200), 801, 0); assert.deepEqual([at(parts, 0).level, at(parts, 0).over], [-1, 1]);
});

test('a salty day starts the count again', () => { const e = days(900, 900, 2500, 900, 900, 900); assert.equal(level(e, 5), -1); assert.equal(at(e, 5).row, 2); assert.equal(level(e, 6), 0); });

test('days without entries change nothing and do not break the row', () => { const e = days(900, null, null, 900, null, 900); assert.equal(at(e, 5).row, 2); assert.equal(level(e, 6), 1); assert.equal(level(e, 60), 1); });

test('it stops at 12 down and 24 up, and climbs right back from both ends', () => {
  const bad = days(...Array(20).fill(5000)); assert.equal(level(bad, 19), -12); let e = bad; for (let n = 20; n < 23; n++) e = add(e, 500, n); assert.equal(level(e, 23), -11);
  const good = days(...Array(90).fill(500)); assert.equal(level(good, 72), 24); assert.equal(level(good, 90), 24); assert.equal(level(add(good, 2500, 90), 90), 23);
});

test('entering or removing something for an earlier day works everything out again', () => {
  let e = days(900, 900, 900); assert.equal(level(e, 3), 1); const more = add(e, 1500, 1); assert.equal(level(more, 3), -1); assert.equal(level(K.deleteSodium(more, K.lastEntry(more).id), 3), 1);
});

test('one salty day a week still goes up, two go down', () => {
  const weeks = (pattern) => level(days(...Array(8).fill(pattern).flat()), 56); assert.ok(weeks([1, 1, 1, 1, 1, 1, 2500]) >= 7); assert.ok(weeks([1, 1, 2500, 1, 1, 1, 2500]) <= -7);
});

test('odd amounts and days before week 1 are refused', () => { for (const mg of [0, -5, 1.5, 20001, NaN]) assert.throws(() => K.addSodium([], mg, D0)); assert.throws(() => K.addSodium([], 100, '2026-12-20')); });

test('a jump in test mode starts over from that level', () => { let e = K.jumpKidneys(days(900, 900, 900), 9, day(3)); assert.equal(level(e, 3), 9); e = add(e, 4000, 3); assert.equal(level(e, 3), 8); assert.equal(level(K.jumpKidneys(e, -12, day(4)), 4), -12); });

test('backups keep the kidneys, older ones still open, and odd entries are refused', () => {
  const e = K.jumpKidneys(days(900, 2500), -3, day(1), 9); assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const old = [{ type: 'target', minutes: 150, date: D0, at: 1 }]; assert.deepEqual(Saved.readBackup(JSON.stringify({ format: Saved.FORMAT, version: 8, events: old }), PARTS).events, old);
  const bad = (x) => assert.equal(Saved.valid([{ date: D0, at: 1, ...x }], PARTS), false); bad({ type: 'sodium', id: 'a', mg: 0 }); bad({ type: 'sodium', mg: 10 }); bad({ type: 'sodium', id: 'a', mg: '10' }); bad({ type: 'water', glasses: 3 }); bad({ type: 'kidneys', level: 25 });
  const twice = { type: 'sodium', id: 'a', mg: 5, date: D0, at: 1 }; assert.equal(Saved.valid([twice, twice], PARTS), false);
});

test('all 37 levels have a short name and a line', () => { assert.deepEqual([DOWN.length, UP.length], [12, 24]); const names = new Set(); for (let l = K.LOWEST; l <= K.TOP; l++) { const [name, text] = stageOf(l); assert.ok(name.length <= 18 && text.length <= 70 && text.endsWith('.'), name); names.add(name); } assert.equal(names.size, 37); });
