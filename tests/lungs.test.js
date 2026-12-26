// The weekly rules for the lungs. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as L from '../js/lungs-rules.js';
import * as Body from '../js/body-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { LEVEL_TEXT, STAGES, stageOf } from '../data/lungs.js';
import { draw, focus, LEVELS } from '../art/lungs.js';

let clock = 1;
const cardio = (events, week, minutes, more = {}) => Log.addSession(events, { date: Log.weekStart(week), sport: 'running', minutes, ...more }, clock++);
const weeks = (events, from, to, minutes) => { for (let w = from; w <= to; w++) events = cardio(events, w, minutes); return events; };
const level = (events, week) => L.lungs(events, Log.weekStart(week)).level;

test('reaching the target moves up at once, and only once a week', () => {
  let e = cardio([], 1, 100);
  assert.equal(level(e, 1), 0);
  e = cardio(e, 1, 50);
  assert.equal(level(e, 1), 1);
  assert.equal(level(cardio(e, 1, 500), 1), 1);
  assert.equal(level(cardio(e, 2, 150), 2), 2);
});

test('some cardio holds the level', () => assert.equal(level(cardio(weeks([], 1, 3, 150), 4, 10), 7), 2)); // up 3, held in week 4, week 5 is forgiven, down for week 6

test('an empty week only counts once it is over', () => {
  const e = weeks([], 1, 3, 150);
  for (const day of ['2027-01-18', '2027-01-24']) { const l = L.lungs(e, day); assert.deepEqual([l.level, l.quiet], [3, 1]); } // week 5 is still open
  assert.deepEqual([L.lungs(e, '2027-01-25').level, L.lungs(e, '2027-01-25').quiet], [2, 2]);
});

test('one empty week is forgiven, and from the second in a row each costs a level', () => {
  const e = weeks([], 1, 6, 150), after = (n) => level(e, 7 + n); // n empty weeks are over
  assert.deepEqual([0, 1, 2, 3, 4].map(after), [6, 6, 5, 4, 3]);
});

test('any cardio ends the row, so two single empty weeks cost nothing', () => {
  const e = cardio(weeks([], 1, 4, 150), 6, 5); // week 5 is empty, 5 minutes in week 6, week 7 is empty
  assert.deepEqual([6, 7, 8, 9].map((w) => level(e, w)), [4, 4, 4, 3]);
});

test('an empty frozen week neither counts toward the row nor ends it', () => {
  // Week 5 is empty, week 6 is frozen, weeks 7 and 8 are empty.
  let e = L.setFreeze(weeks([], 1, 4, 150), true, Log.weekStart(6), 0);
  e = L.setFreeze(e, false, Log.weekEnd(6), 0);
  assert.deepEqual([6, 7, 8, 9].map((w) => { const l = L.lungs(e, Log.weekStart(w)); return [l.level, l.quiet]; }), [[4, 1], [4, 1], [3, 2], [2, 3]]);
  assert.deepEqual([8, 9].map((w) => level(cardio(e, 6, 5), w)), [4, 3]); // cardio in a frozen week does end it
});

test('weeks that end while the app is closed still count, and never go below 0', () => {
  const e = weeks([], 1, 5, 150);
  assert.deepEqual([6, 7, 8, 9, 11, 12, 30].map((w) => level(e, w)), [5, 5, 4, 3, 1, 0, 0]);
  assert.equal(level(cardio(e, 30, 150), 30), 1);
});

test('level 24 is the top', () => {
  const e = weeks([], 1, 30, 150);
  assert.equal(level(e, 24), 24);
  assert.equal(level(e, 30), 24);
  assert.deepEqual([32, 33].map((w) => level(e, w)), [24, 23]);
});

test('a freeze stops the slide until it is lifted, and cardio still counts', () => {
  let e = L.setFreeze(weeks([], 1, 4, 150), true, Log.weekStart(5), 0);
  assert.equal(level(e, 12), 4);
  assert.equal(level(cardio(e, 7, 150), 12), 5);
  e = L.setFreeze(e, false, '2027-02-10', 0); // Wednesday of week 8: that week is still covered
  assert.deepEqual([8, 9, 10, 11, 12].map((w) => level(e, w)), [4, 4, 4, 3, 2]);
});

test('a lower target counts at once, a higher one starts next week', () => {
  const e = cardio([], 1, 100);
  assert.equal(level(L.setTarget(e, 90, '2026-12-22', 0), 1), 1);
  const up = L.setTarget(cardio(e, 1, 50), 300, '2026-12-25', 0);
  assert.equal(level(up, 1), 1);
  assert.equal(L.lungs(up, Log.weekStart(2)).goal, 300);
  assert.equal(level(cardio(up, 2, 200), 2), 1);
  assert.equal(level(L.setTarget(weeks([], 1, 3, 100), 100, Log.weekStart(3), 0), 3), 1); // past weeks keep their own target
  assert.equal(L.lungs(L.setTarget([], 60, '2026-12-14', 0), '2026-12-21').goal, 60); // set before week 1
});

test('editing, deleting and late logging recalculate the level', () => {
  const e = weeks([], 1, 3, 150), id = e[1].id;
  assert.equal(level(Log.deleteSession(e, id), 3), 2);        // up, one empty week, up
  assert.equal(level(Log.editSession(e, id, { minutes: 20 }), 3), 2);
  const gap = cardio(weeks([], 1, 1, 150), 4, 150); // weeks 2 and 3 are empty
  assert.equal(level(gap, 5), 1);
  assert.equal(level(cardio(gap, 2, 30), 5), 2); // a late entry undoes the slip
});

test('one workout counts for the body and the lungs', () => {
  let e = Body.setLevel([], 'core', 'red', '2026-12-19', 0);
  e = Log.addSession(e, { date: '2026-12-22', parts: ['core'], sport: 'jiujitsu', minutes: 160, heartRate: 150 }, 5);
  assert.deepEqual([Body.replay(e).core.step, level(e, 1)], [1, 1]);
  assert.equal(Body.replay(cardio(e, 2, 30)).core.step, 1); // cardio alone does not heal
});

test('breath color follows the latest session this week', () => {
  const air = (e, w) => L.lungs(e, Log.weekEnd(w)).air, easy = cardio([], 1, 30, { heartRate: 120 });
  assert.equal(air(easy, 1), 'easy');
  assert.equal(air(cardio(easy, 1, 30, { heartRate: 170 }), 1), 'hard');
  assert.equal(air(cardio(easy, 1, 30), 1), 'calm');
  assert.equal(air(easy, 2), 'calm');
  assert.equal(air(L.setZones(easy, 100, 118, '2026-12-21', 0), 1), 'hard');
  assert.equal(air([], 1), 'calm');
});

test('bad cardio entries are refused', () => {
  for (const bad of [{ minutes: 0 }, { minutes: 12.5 }, { minutes: undefined }, { minutes: 5000 }, { heartRate: 10 }, { heartRate: 500 }]) assert.throws(() => cardio([], 1, 30, bad), Error, JSON.stringify(bad));
  assert.throws(() => Log.addSession([], { date: '2026-12-22' }), /Nothing selected/);
});

test('removing the cardio from a session keeps its body parts', () => {
  const e = Log.addSession([], { date: '2026-12-22', parts: ['core'], sport: 'running', minutes: 30, heartRate: 140 }, 1, 'x');
  assert.deepEqual(Log.editSession(e, 'x', { sport: undefined }), [{ type: 'session', id: 'x', date: '2026-12-22', at: 1, parts: ['core'] }]);
});

test('lung entries survive a backup, and older backups still open', () => {
  let e = Log.addSession([], { date: '2026-12-22', sport: 'swimming', minutes: 45 }, 1, 'a');
  e = L.jumpLungs(L.setZones(L.setFreeze(L.setTarget(e, 200, '2026-12-23', 2), true, '2026-12-23', 3), 120, 150, '2026-12-23', 4), 7, '2026-12-24', 5);
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const wrap = (events, version) => JSON.stringify({ format: Saved.FORMAT, version, events }), ok = { date: '2026-12-22', at: 1 };
  assert.equal(Saved.readBackup(wrap([{ ...ok, type: 'session', id: 'b', parts: ['core'] }], 2), PARTS).events.length, 1);
  for (const bad of [{ type: 'target', minutes: 0 }, { type: 'freeze', on: 'yes' }, { type: 'zones', easy: 150, hard: 120 }, { type: 'lungs', level: 25 }, { type: 'session', id: 'c', parts: [], sport: 'golf', minutes: 30 }, { type: 'session', id: 'c', parts: [], sport: 'running' }, { type: 'session', id: 'c', parts: [] }])
    assert.throws(() => Saved.readBackup(wrap([{ ...ok, ...bad }], 3), PARTS), /damaged/, JSON.stringify(bad));
});

test('test mode can jump to a level and carry on from there', () => {
  const e = L.jumpLungs(cardio([], 2, 150), 11, Log.weekStart(2), 0);
  assert.equal(level(e, 2), 11);
  assert.equal(level(cardio(e, 3, 150), 3), 12);
  assert.deepEqual([4, 5].map((w) => level(L.jumpLungs([], 11, Log.weekStart(2), 0), w)), [11, 10]);
  assert.equal(level(cardio(L.jumpLungs([], 5, Log.weekStart(1), 0), 1, 150), 1), 6);
});

test('every lung level has its own text and a visible change', () => {
  assert.equal(LEVEL_TEXT.length, LEVELS + 1);
  assert.equal(new Set(LEVEL_TEXT).size, LEVELS + 1);
  assert.deepEqual([0, 1, 4, 5, 24].map((l) => stageOf(l).name), ['Healthy lungs', STAGES[0].name, STAGES[0].name, STAGES[1].name, STAGES[5].name]);
  const changed = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0);
  for (let l = 1; l <= LEVELS; l++) {
    assert.ok(changed(draw(l - 1), draw(l)) > 100, `level ${l}`);
    assert.ok(changed(draw(l - 1), draw(l - 0.5)) > 8 && changed(draw(l - 0.5), draw(l)) > 8, `halfway to level ${l}`);
    const f = focus(l); assert.ok(f.points.length && f.points.every(([x, y]) => x >= 0 && x < 148 && y >= 0 && y < 152), `focus ${l}`);
  }
});

// ---- the fine pictures ----
const Fine = await import('../art/fine/lungs.js'), FW = 296, FH = 304;
const differ = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0);
const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);
const blocks = (c) => { const out = new Float32Array((FW >> 3) * (FH >> 3)); for (let i = 0; i < c.data.length; i++) out[((i / FW) >> 3) * (FW >> 3) + ((i % FW) >> 3)] += light(c.data[i]) / 64; return out; };

test('fine lungs: every level draws, changes something you can see, and says where', () => {
  assert.equal(Fine.LEVELS, LEVELS);
  for (let l = 0; l <= LEVELS; l++) {
    const now = Fine.draw(l); assert.equal(now.w, FW); assert.equal(now.h, FH); assert.ok(now.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff), `level ${l} has a broken color`);
    if (!l) continue;
    const before = Fine.draw(l - 1), half = Fine.draw(l - 0.5); assert.ok(differ(before, now) > 500, `level ${l} changes only ${differ(before, now)} pixels`); assert.ok(differ(before, half) > 30 && differ(half, now) > 30, `halfway to level ${l}`);
    const f = Fine.focus(l); assert.ok(['knit', 'color', 'gold', 'power'].includes(f.kind) && f.points.length && f.points.every(([x, y]) => x >= 0 && x < FW && y >= 0 && y < FH), `focus ${l}`);
  }
});
test('fine lungs: they breathe without a seam, and nothing depends on what was drawn before', () => {
  for (const l of [0, 4, 8, 12, 16, 20, 24]) for (const air of ['calm', 'easy', 'hard']) { const a = Fine.draw(l, { t: 0, air }); assert.ok(differ(a, Fine.draw(l, { t: 0.5, air })) > 4000, `level ${l} hardly moves`); assert.ok(differ(a, Fine.draw(l, { t: 1, air })) <= 12, `level ${l}, ${air}: the loop jumps`); }
  const a = Fine.draw(7, { t: 0.3 }); Fine.draw(24, { t: 0.7, air: 'hard' }); Fine.draw(0); Fine.draw(12.5); assert.equal(differ(a, Fine.draw(7, { t: 0.3 })), 0);
  assert.ok(differ(Fine.draw(6, { air: 'easy' }), Fine.draw(6, { air: 'hard' })) > 2000);
});
test('fine lungs: no flashing', () => {
  for (const [l, air] of [[0, 'hard'], [12, 'calm'], [20, 'easy'], [22, 'calm'], [24, 'hard']]) { let before = blocks(Fine.draw(l, { t: 1 - 1 / Fine.FRAMES, air })); for (let f = 0; f < Fine.FRAMES; f++) { const now = blocks(Fine.draw(l, { t: f / Fine.FRAMES, air })); let big = 0, sum = 0; now.forEach((v, i) => { sum += v - before[i]; if (Math.abs(v - before[i]) > 0.2) big++; }); assert.ok(big <= now.length * 0.02, `level ${l}, frame ${f}: ${big} blocks flash`); assert.ok(Math.abs(sum) / now.length < 0.015, `level ${l}, frame ${f}: the whole picture flashes`); before = now; } }
});
