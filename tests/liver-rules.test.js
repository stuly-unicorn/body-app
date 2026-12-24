// The yearly rules for the liver, and its saved data. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as L from '../js/liver-rules.js';
import * as Body from '../js/body-rules.js';
import { lungs } from '../js/lungs-rules.js';
import { gut } from '../js/gut-rules.js';
import { allSports } from '../js/sports-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { LIVER_STAGES } from '../data/liver.js';

let clock = 1;
const limit = (events, n, date) => L.setLimit(events, n, date, clock++), drink = (events, n, date) => L.addDrink(events, n, date, clock++);

test('drinks add up against the limit, and every eighth of it is a stage', () => {
  let e = limit([], 16, '2027-01-01');
  assert.deepEqual([L.liver(e, '2027-01-01').stage, L.liver(e, '2027-01-01').left], [0, 16]);
  const seen = []; for (let i = 0; i < 17; i++) { e = drink(e, 1, '2027-02-01'); seen.push(L.liver(e, '2027-02-01').stage); }
  assert.deepEqual(seen, [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9]);
  const l = L.liver(e, '2027-02-01'); assert.deepEqual([l.used, l.left, l.over], [17, 0, 1]);
  assert.equal(LIVER_STAGES.length, L.OVER + 1);
});

test('small sizes add up exactly', () => {
  let e = limit([], 30, '2027-01-01'); for (let i = 0; i < 30; i++) e = drink(e, 0.1, '2027-01-02');
  assert.equal(L.liver(e, '2027-01-02').used, 3);
  assert.equal(L.liver(drink(e, 1.4, '2027-01-02'), '2027-01-02').left, 25.6);
});

test('the first year includes the end of December 2026, and every January 1 brings a new liver', () => {
  let e = drink(limit([], 10, '2026-12-24'), 5, '2026-12-25');
  assert.deepEqual([L.liver(e, '2026-12-31').used, L.liver(e, '2027-12-31').used, L.liver(e, '2027-12-31').year], [5, 5, 2027]);
  assert.deepEqual([L.liver(e, '2028-01-01').used, L.liver(e, '2028-01-01').year, L.liver(e, '2028-01-01').limit, L.liver(e, '2028-01-01').stage], [0, 2028, 10, 0]);
  e = drink(e, 2, '2028-03-01');
  assert.deepEqual(L.years(e, '2028-04-01').map((y) => [y.year, y.used]), [[2028, 2], [2027, 5]]);
  assert.deepEqual(L.years(e, '2030-04-01').map((y) => y.year), [2030, 2029, 2028, 2027]);
  assert.deepEqual(L.years([], '2027-04-01'), []);
});

test('the limit can change freely until the first drink of the year', () => {
  let e = limit([], 30, '2027-01-01'); e = limit(e, 40, '2027-01-20');
  assert.equal(L.liver(e, '2027-01-20').limit, 40);
});

test('after the first drink, lower counts at once and higher waits for the next year', () => {
  const e = drink(limit([], 30, '2027-01-01'), 1, '2027-01-05'), low = limit(e, 20, '2027-02-01'), high = limit(e, 50, '2027-02-01');
  assert.deepEqual([L.liver(low, '2027-02-01').limit, L.liver(low, '2028-02-01').limit], [20, 20]);
  assert.deepEqual([L.liver(high, '2027-02-01').limit, L.liver(high, '2027-02-01').next, L.liver(high, '2028-01-01').limit], [30, 50, 50]);
  assert.equal(L.limitStarts(e, 50, '2027-02-01'), 2028);
  // Changing your mind about the raise: the latest decision wins.
  assert.equal(L.liver(limit(high, 30, '2027-02-02'), '2028-01-01').limit, 30);
  // The next year is free again until its own first drink.
  assert.equal(L.liver(limit(e, 60, '2028-01-02'), '2028-01-02').limit, 60);
});

test('a typing mistake can be corrected the same day, but not used to raise the limit', () => {
  const first = drink([], 1, '2027-01-05'), typo = limit(limit(first, 3, '2027-01-06'), 30, '2027-01-06');
  assert.equal(L.liver(typo, '2027-01-06').limit, 30);
  const later = limit(typo, 5, '2027-02-01'), back = limit(later, 30, '2027-02-01');
  assert.equal(L.liver(back, '2027-02-01').limit, 30);
  assert.equal(L.liver(limit(later, 31, '2027-02-01'), '2027-02-01').limit, 5);
  assert.equal(L.liver(limit(later, 30, '2027-02-02'), '2027-02-02').limit, 5);
});

test('days without a drink are counted exactly', () => {
  let e = limit([], 30, '2027-01-01');
  assert.deepEqual([L.liver(e, '2026-12-21').dry, L.liver(e, '2026-12-30').dry, L.liver(e, '2026-12-30').longest], [1, 10, 10]);
  e = drink(e, 1, '2026-12-31'); // ten days before it
  assert.deepEqual([L.liver(e, '2026-12-31').dry, L.liver(e, '2026-12-31').longest, L.liver(e, '2027-01-03').dry], [0, 10, 3]);
  e = drink(e, 1, '2027-01-20'); // 19 days in between
  assert.deepEqual([L.liver(e, '2027-01-21').longest, L.liver(e, '2027-01-21').dry, L.liver(e, '2027-01-21').last], [19, 1, '2027-01-20']);
  assert.equal(L.liver(drink(e, 1, '2027-12-30'), '2028-01-10').dry, 11); // the count runs on over New Year
  assert.equal(L.liver(drink(e, 1, '2027-12-30'), '2028-01-10').longest, 10); // but the record is per year
});

test('an even pace says when the next drink fits', () => {
  const e = limit([], 12, '2028-01-01'), days = 366; // a leap year
  assert.equal(L.liver(e, '2028-12-31').even, 12);
  assert.equal(L.liver(e, '2028-01-01').fits, Log.addDays('2028-01-01', Math.ceil(days / 12) - 1));
  let f = e; for (let i = 0; i < 6; i++) f = drink(f, 1, '2028-01-02');
  const l = L.liver(f, '2028-01-02'); assert.ok(l.fits > '2028-07-01' && l.fits < '2028-08-10', l.fits);
  for (let i = 0; i < 5; i++) f = drink(f, 1, '2028-01-02');
  assert.equal(L.liver(f, '2028-01-02').fits, '2028-12-31');
  assert.equal(L.liver(drink(f, 0.5, '2028-01-02'), '2028-01-02').fits, null);
});

test('without a limit nothing is judged', () => {
  const l = L.liver(drink([], 3, '2027-01-05'), '2027-01-05');
  assert.deepEqual([l.limit, l.part, l.stage, l.used, l.fits], [null, 0, 0, 3, null]);
});

test('a drink can be added for an earlier day and taken back exactly', () => {
  const e = drink(limit([], 30, '2027-01-01'), 1, '2027-01-05'), more = L.addDrink(e, 1.4, '2026-12-24', 1e9, 'x');
  assert.equal(L.lastDrink(more).id, 'x'); assert.equal(L.drinks(more)[0].date, '2027-01-05');
  assert.deepEqual(L.deleteDrink(more, 'x'), e);
  assert.throws(() => L.addDrink([], 1, '2026-12-20'), /not started/);
  for (const bad of [0, -1, 51, NaN]) assert.throws(() => L.addDrink([], bad, '2027-01-05'));
  for (const bad of [0, 1.5, 1000, NaN]) assert.throws(() => L.setLimit([], bad, '2027-01-05'));
});

test('sizes turn into standard drinks for each country', () => {
  assert.deepEqual(['en-CA', 'en-US', 'en-GB', 'ko-KR', 'en', ''].map(L.usualGrams), [13.45, 14, 8, 10, 10, 10]);
  assert.equal(L.inStandards(355, 5, 14), 1); assert.equal(L.inStandards(341, 5, 13.45), 1); assert.equal(L.inStandards(473, 5, 13.45), 1.4); assert.equal(L.inStandards(568, 4, 8), 2.2);
  assert.equal(L.gramsOf(L.setGrams([], 8, '2027-01-01'), 14), 8); assert.equal(L.gramsOf([], 14), 14);
});

test('test mode can show any total', () => {
  const e = drink(limit([], 100, '2027-01-01'), 4, '2027-01-05');
  assert.equal(L.liver(L.sampleDrinks(e, 120, '2027-02-01'), '2027-02-01').used, 120);
  assert.equal(L.liver(L.sampleDrinks(e, 0, '2027-02-01'), '2027-02-01').used, 0);
});

test('drinks change nothing in the other areas, and the other way around', () => {
  const day = '2026-12-22', e = Log.addSession(Body.setLevel([], 'neck', 'red', day, 1), { date: day, parts: ['neck'], sport: 'running', minutes: 150 }, 2, 'run'), more = drink(limit(e, 30, day), 5, day);
  assert.deepEqual(Body.replay(more), Body.replay(e)); assert.deepEqual(lungs(more, day), lungs(e, day)); assert.deepEqual(allSports(more, day), allSports(e, day)); assert.deepEqual(gut(more, day), gut(e, day));
  assert.deepEqual([Log.lastEntered(more), Log.sessions(more)], [Log.lastEntered(e), Log.sessions(e)]);
  assert.equal(L.liver(e, day).used, 0);
});

test('drinks survive a backup, older backups still open, and bad entries are refused', () => {
  const e = L.setGrams(drink(limit([], 30, '2026-12-24'), 1.4, '2026-12-24'), 13.45, '2026-12-24', 9), wrap = (events, version) => JSON.stringify({ format: Saved.FORMAT, version, events }), ok = { date: '2026-12-24', at: 1 };
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const old = [{ ...ok, type: 'level', part: 'neck', level: 'red' }, { ...ok, type: 'point', id: 'a' }];
  assert.deepEqual(Saved.readBackup(wrap(old, 6), PARTS).events, old);
  for (const bad of [{ type: 'drink' }, { type: 'drink', id: 'a' }, { type: 'drink', id: 'a', amount: 0 }, { type: 'drink', id: 'a', amount: 1.25 }, { type: 'drink', id: 'a', amount: 1, date: '2026-12-20' }, { type: 'limit', amount: 30 }, { type: 'limit', amount: 0, year: 2027 }, { type: 'limit', amount: 3, year: 2026 }, { type: 'standard', grams: 12 }])
    assert.throws(() => Saved.readBackup(wrap([{ ...ok, ...bad }], 7), PARTS), /damaged/, JSON.stringify(bad));
  assert.throws(() => Saved.readBackup(wrap([{ ...ok, type: 'drink', id: 'same', amount: 1 }, { ...ok, type: 'drink', id: 'same', amount: 1 }], 7), PARTS), /damaged/);
});
