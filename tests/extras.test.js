// What keeps growing after level 24: counted from the entries, never lost, and every single one can be seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as Lungs from '../js/lungs-rules.js';
import * as Sports from '../js/sports-rules.js';
import { ROOM } from '../art/extras.js';
import * as fine from '../art/fine/lungs.js';
import * as lungs from '../art/lungs.js';
import { glowing } from '../art/scan.js';

let clock = 1;
const run = (events, from, to = from, minutes = 150) => { for (let w = from; w <= to; w++) events = Log.addSession(events, { date: Log.weekStart(w), sport: 'running', minutes }, clock++); return events; };
const both = (events, week) => { const day = Log.weekStart(week), l = Lungs.lungs(events, day), s = Sports.sport(events, 'running', day); return [l.level, l.extra, s.level, s.extra]; };

test('extras only start after level 24, one for every good week', () => {
  const e = run([], 1, 34);
  assert.deepEqual([23, 24, 25, 34].map((w) => both(e, w)), [[23, 0, 23, 0], [24, 0, 24, 0], [24, 1, 24, 1], [24, 10, 24, 10]]);
  assert.deepEqual(both(run(e, 34), 34), [24, 10, 24, 10]); // a second good session in the same week adds nothing
  assert.deepEqual(both(run(e, 35, 35, 20), 35), [24, 10, 24, 11]); // too few minutes for the lungs, but a run is a run
});

test('extras are never lost, and a week that wins back a level is not one', () => {
  const e = run([], 1, 30); // six extras
  assert.deepEqual(both(e, 45), [11, 6, 14, 6]); // weeks 31 to 44 are empty
  assert.deepEqual(both(run(e, 45), 45), [12, 6, 15, 6]);
  assert.equal(both(e, 90)[1], 6); assert.deepEqual(both(e, 90).slice(2), [0, 6]);
});

test('extras follow the entries: deleting or adding an old session counts again, and test mode can jump', () => {
  const e = run([], 1, 30), fewer = Log.deleteSession(e, e[3].id);
  assert.deepEqual(both(fewer, 30), [24, 5, 24, 5]);
  const at = Log.weekStart(3), jump = run(Sports.jumpSport(Lungs.jumpLungs([], 24, at, 0), 'running', 24, at, 0), 3, 5);
  assert.deepEqual(both(jump, 5), [24, 3, 24, 3]);
});

const differ = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0);
const pictures = { lungs: [fine, 20], 'original lungs': [lungs, 6] };
for (const id of ['jiujitsu', 'running', 'swimming', 'cycling']) pictures[id] = [await import(`../art/${id}.js`), id === 'cycling' ? 1 : 3];
for (const [name, [{ draw }, least]] of Object.entries(pictures)) {
  test(`${name}: each of the first ${ROOM} extras is a small new thing, and later ones make them brighter`, () => {
    const at = (extra, more = {}) => draw(24, { t: 0.3, tank: 3, parts: 3, extra, ...more });
    let before = at(0); assert.equal(differ(before, draw(24, { t: 0.3, tank: 3, parts: 3 })), 0);
    for (let n = 1; n <= ROOM * 2; n++) { const now = at(n), d = differ(before, now); assert.ok(d >= (n > ROOM ? 1 : least) && d < 500, `extra ${n} changes ${d} pixels`); before = now; }
    assert.equal(differ(before, at(1000)), 0); assert.ok(before.data.every(Number.isInteger));
  });
  test(`${name}: extras also show at lower levels, and leave no jump in the loop`, () => {
    for (const level of [1, 7, 13, 19, 23]) assert.ok(differ(draw(level, { t: 0.3 }), draw(level, { t: 0.3, extra: 40 })) >= 20 * least, `level ${level}`);
    const extra = 100, only = (t) => differ(draw(24, { t, extra }), draw(24, { t }));
    assert.ok(Math.abs(only(0) - only(1)) <= 2);
  });
}

test('cycling: the stars stay sharp, without a glow that would blur the night', () => {
  const { draw } = pictures.cycling[0], lit = (extra) => glowing(draw(24, { t: 0.3, extra }));
  assert.ok(differ(lit(0), lit(ROOM * 2)) <= ROOM * 6);
});
