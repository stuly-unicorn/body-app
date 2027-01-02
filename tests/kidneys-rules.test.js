// The daily rules for the kidneys, and their saved data. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays } from '../js/log.js';
import * as K from '../js/kidneys-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { UP, DOWN, stageOf } from '../data/kidneys.js';

let clock = 1; const D0 = '2027-01-04', day = (n) => addDays(D0, n), say = (e, ok, n) => K.answerDay(e, ok, day(n), clock++);
const old = (e, mg, n) => [...e, { type: 'sodium', id: `old${clock}`, date: day(n), at: clock++, mg }]; // an amount from before January 2027
const Y = true, N = false, days = (...list) => list.reduce((e, ok, n) => (ok === null ? e : say(e, ok, n)), []), at = (e, n) => K.kidneys(e, day(n)), level = (e, n) => at(e, n).level;

test('they start healthy', () => { const k = K.kidneys([], D0); assert.deepEqual([k.level, k.row, k.today], [0, 0, null]); });

test('three checks in a row are one level, and each counts right away', () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => [at(days(Y, Y, Y, Y), n).level, at(days(Y, Y, Y, Y), n).row]), [[0, 1], [0, 2], [1, 0], [1, 1]]); assert.equal(level(days(...Array(6).fill(Y)), 5), 2);
});

test('a cross takes one level and starts the count again', () => { const e = days(Y, Y, N, Y, Y, Y); assert.deepEqual([at(e, 2).level, at(e, 2).row], [-1, 0]); assert.equal(at(e, 4).row, 2); assert.equal(level(e, 5), 0); });

test('days without an answer change nothing and do not break the row', () => { const e = days(Y, null, null, Y, null, Y); assert.equal(at(e, 4).row, 2); assert.equal(level(e, 5), 1); assert.equal(level(e, 60), 1); assert.equal(at(e, 4).today, null); });

test('a new answer replaces the old one, and taking it back leaves no trace', () => {
  const e = say([], N, 0); assert.equal(level(e, 0), -1); const f = say(e, Y, 0); assert.equal(f.length, 1); assert.deepEqual([at(f, 0).level, at(f, 0).row, K.saidOn(f, D0)], [0, 1, true]);
  assert.deepEqual(say(f, null, 0), []); assert.equal(K.saidOn([], D0), null);
});

test('it stops at 12 down and 24 up, and climbs right back from both ends', () => {
  const bad = days(...Array(20).fill(N)); assert.equal(level(bad, 19), -12); let e = bad; for (let n = 20; n < 23; n++) e = say(e, Y, n); assert.equal(level(e, 22), -11);
  const good = days(...Array(90).fill(Y)); assert.equal(level(good, 71), 24); assert.equal(level(good, 89), 24); assert.equal(level(say(good, N, 90), 90), 23);
});

test('an answer for an earlier day works everything out again', () => { const e = days(Y, null, Y, Y); assert.equal(level(e, 3), 1); const more = say(e, N, 1); assert.deepEqual([at(more, 3).level, at(more, 3).row], [-1, 2]); assert.equal(level(K.deleteSodium(more, K.lastEntry(more).id), 3), 1); });

test('one salty day a week still goes up, two go down', () => {
  const weeks = (...week) => level(days(...Array(8).fill(week).flat()), 56); assert.ok(weeks(Y, Y, Y, Y, Y, Y, N) >= 7); assert.ok(weeks(Y, Y, N, Y, Y, Y, N) <= -7);
});

test('amounts from before still count as they did, and an answer goes before them', () => {
  const e = [900, 2000, 1].reduce((l, mg, n) => old(l, mg, n), []); assert.deepEqual([0, 1, 2, 3].map((n) => [at(e, n).level, at(e, n).row]), [[0, 0], [0, 1], [0, 2], [1, 0]]);
  const over = old(old([], 1200, 0), 801, 0); assert.deepEqual([at(over, 0).level, at(over, 0).today], [-1, false]); assert.equal(at(old([], 2000, 0), 0).today, null);
  const fixed = say(over, Y, 0); assert.deepEqual([fixed.length, at(fixed, 0).level, at(fixed, 0).row], [3, 0, 1]); assert.deepEqual(say(fixed, null, 0), over);
});

test('odd answers and days before week 1 are refused', () => { for (const ok of [0, 1, 'yes', undefined, 2000]) assert.throws(() => K.answerDay([], ok, D0)); assert.throws(() => K.answerDay([], Y, '2026-12-20')); });

test('a jump in test mode starts over from that level', () => { let e = K.jumpKidneys(days(Y, Y, Y), 9, day(3)); assert.equal(level(e, 3), 9); e = say(e, N, 3); assert.equal(level(e, 3), 8); assert.equal(level(K.jumpKidneys(e, -12, day(4)), 4), -12); });

test('backups keep answers and old amounts, older ones still open, and odd entries are refused', () => {
  const e = K.jumpKidneys(old(days(Y, N), 900, 2), -3, day(2), 9); assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const before = old([], 2500, 0); assert.deepEqual(Saved.readBackup(JSON.stringify({ format: Saved.FORMAT, version: 10, events: before }), PARTS).events, before);
  const bad = (x) => assert.equal(Saved.valid([{ date: D0, at: 1, ...x }], PARTS), false); bad({ type: 'sodium', id: 'a', mg: 0 }); bad({ type: 'sodium', ok: true }); bad({ type: 'sodium', id: 'a' }); bad({ type: 'sodium', id: 'a', ok: 'yes' }); bad({ type: 'sodium', id: 'a', ok: true, mg: 5 }); bad({ type: 'kidneys', level: 25 });
  const twice = { type: 'sodium', id: 'a', ok: true, date: D0, at: 1 }; assert.equal(Saved.valid([twice, twice], PARTS), false);
});

test('all 37 levels have a short name and a line', () => { assert.deepEqual([DOWN.length, UP.length], [12, 24]); const names = new Set(); for (let l = K.LOWEST; l <= K.TOP; l++) { const [name, text] = stageOf(l); assert.ok(name.length <= 18 && text.length <= 70 && text.endsWith('.'), name); names.add(name); } assert.equal(names.size, 37); });
