// The weekly rules and pictures for the sports. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as S from '../js/sports-rules.js';
import * as L from '../js/lungs-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { SPORTS, CHARACTERS, stageName } from '../data/sports.js';
import { BELTS } from '../art/jiujitsu.js';

let clock = 1;
const go = (events, week, sport = 'running', more = {}) => Log.addSession(events, { date: Log.weekStart(week), sport, minutes: 40, ...more }, clock++);
const weeks = (events, from, to, sport) => { for (let w = from; w <= to; w++) events = go(events, w, sport); return events; };
const at = (events, week, id = 'running') => S.sport(events, id, Log.weekStart(week));

test('one session in a week earns one level, and only one', () => {
  let e = go([], 1);
  assert.deepEqual([at(e, 1).level, at(go(e, 1), 1).level, at(go(e, 2), 2).level], [1, 1, 2]);
  assert.equal(at(weeks([], 1, 30), 30).level, 24);
});

test('each sport keeps its own level, and other cardio has none', () => {
  let e = go(go(go([], 1, 'running'), 1, 'jiujitsu'), 2, 'jiujitsu'); e = go(e, 2, 'other');
  const all = S.allSports(e, Log.weekStart(2));
  assert.deepEqual(Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.level])), { jiujitsu: 2, running: 1, swimming: 0, cycling: 0 });
});

test('four empty weeks only gather dust, then one level goes per week', () => {
  const e = weeks([], 1, 6); // level 6, last trained in week 6
  // Weeks 7 to 10 are the four quiet ones. Week 11 is the first that costs a level, once it is over.
  assert.deepEqual([7, 8, 9, 10, 11, 12, 13, 14].map((w) => at(e, w).level), [6, 6, 6, 6, 6, 5, 4, 3]);
  assert.deepEqual([7, 8, 9, 10, 11, 12].map((w) => at(e, w).dust), [0, 0.25, 0.5, 0.75, 1, 1]);
  assert.equal(at(e, 40).level, 0);
  assert.equal(at(e, 40).dust, 0);
});

test('coming back clears the dust and starts the count again', () => {
  const e = go(weeks([], 1, 6), 12);
  assert.deepEqual([at(e, 12).level, at(e, 12).dust, at(e, 12).trained], [6, 0, true]);
  assert.deepEqual([at(e, 17).level, at(e, 18).level], [6, 5]);
});

test('a freeze protects the sports too', () => {
  let e = L.setFreeze(weeks([], 1, 6), true, Log.weekStart(9), 0);
  assert.equal(at(e, 30).level, 6);
  assert.equal(at(e, 30).quiet, 2);
  e = L.setFreeze(e, false, Log.weekStart(20), 0); // week 20 is still covered; 21 and 22 are quiet weeks 3 and 4
  assert.deepEqual([23, 24, 25].map((w) => at(e, w).level), [6, 5, 4]);
});

test('distance and session types grow the extra parts', () => {
  let e = go(go([], 1, 'running', { distance: 24, kind: 'fast' }), 1, 'running', { kind: 'fast' });
  assert.deepEqual([at(e, 1).tank, at(e, 1).parts], [0, 0]);
  e = go(e, 2, 'running', { distance: 80, kind: 'fast' });
  assert.deepEqual([at(e, 2).tank, at(e, 2).parts], [2, 1]);
  assert.equal(at(weeks(e, 3, 3), 30).tank, 2); // extras are never lost
  assert.deepEqual([at(go([], 1, 'jiujitsu', { kind: 'gi' }), 1, 'jiujitsu').tank, at(go([], 1, 'swimming', { distance: 50 }), 1, 'swimming').tank], [0, 3]);
});

test('miles and kilometers convert both ways without drifting', () => {
  for (const n of [1, 3.1, 5, 6.2, 13.1, 26.2, 100]) { assert.equal(S.fromKm(S.toKm(n, 'mi'), 'mi'), n); assert.equal(S.fromKm(S.toKm(n, 'km'), 'km'), n); }
  assert.equal(S.toKm(1, 'mi'), 1.609);
});

test('a session that is opened and saved again keeps its exact distance', () => {
  for (const unit of ['km', 'mi']) {
    for (const km of [0.004, 1.5, 3.333, 5, 10, 42.195, 100]) assert.equal(S.typedKm(S.fromKm(km, unit), unit, km), km, `${km} in ${unit}`);
    assert.equal(S.typedKm(7, unit, 5), S.toKm(7, unit)); assert.equal(S.typedKm(7, unit), S.toKm(7, unit));
  }
});

test('belt and unit remember the latest choice', () => {
  assert.deepEqual(S.choices([], 'mi'), { belt: 'white', stripes: 0, unit: 'mi' });
  const e = S.setUnit(S.setBelt(S.setBelt([], 'white', 4, '2026-12-21', 0), 'blue', 0, '2027-02-15', 0), 'km', '2026-12-21', 0);
  assert.deepEqual(S.choices(e, 'mi'), { belt: 'blue', stripes: 0, unit: 'km' });
});

test('one run feeds the engine and the lungs', () => {
  const e = go([], 1, 'running', { minutes: 160 });
  assert.deepEqual([at(e, 1).level, L.lungs(e, '2026-12-21').level], [1, 1]);
});

test('test mode can jump a sport to a level and carry on', () => {
  const e = S.jumpSport([], 'cycling', 17, Log.weekStart(3), 0);
  assert.equal(at(e, 3, 'cycling').level, 17);
  assert.equal(at(go(e, 3, 'cycling'), 3, 'cycling').level, 18);
  assert.equal(at(S.jumpSport(go([], 3, 'cycling'), 'cycling', 5, Log.weekStart(3), 0), 3, 'cycling').level, 5);
});

test('sports entries survive a backup, older backups open, and bad ones are refused', () => {
  let e = go([], 1, 'running', { distance: 8.047, kind: 'long', heartRate: 140, notes: '  Easy by the river ' });
  assert.equal(e[0].notes, 'Easy by the river');
  e = S.jumpSport(S.setUnit(S.setBelt(e, 'purple', 2, '2026-12-22', 1), 'mi', '2026-12-22', 2), 'swimming', 9, '2026-12-22', 3);
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const wrap = (x, version = 4) => JSON.stringify({ format: Saved.FORMAT, version, events: [{ date: '2026-12-22', at: 1, ...x }] }), run = { type: 'session', id: 'a', parts: [], sport: 'running', minutes: 30 };
  assert.equal(Saved.readBackup(wrap(run, 3), PARTS).events.length, 1);
  for (const bad of [{ ...run, distance: -1 }, { ...run, kind: 'gi' }, { ...run, notes: 5 }, { type: 'belt', color: 'pink', stripes: 0 }, { type: 'belt', color: 'blue', stripes: 9 }, { type: 'unit', unit: 'feet' }, { type: 'sport', sport: 'other', level: 3 }])
    assert.throws(() => Saved.readBackup(wrap(bad), PARTS), /damaged/, JSON.stringify(bad));
  assert.deepEqual(Log.editSession(e, e[0].id, { sport: 'cycling', kind: undefined, distance: undefined, notes: '' })[0], { type: 'session', id: e[0].id, date: '2026-12-21', at: e[0].at, parts: [], sport: 'cycling', minutes: 40, heartRate: 140 });
});

test('every level of every sport has a text and a clear, repeatable change', async () => {
  const changed = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0), o = { t: 0.06 };
  for (const s of CHARACTERS) {
    assert.equal(s.steps.length, 24); assert.equal(new Set(s.steps).size, 24, s.id); assert.equal(s.stages.length, 4);
    for (const t of s.steps) assert.ok(t.length <= 48 && !t.endsWith('.'), t);
    const { draw } = await import(`../art/${s.id}.js`);
    for (let l = 2; l <= 24; l++) assert.ok(changed(draw(l - 1, o), draw(l, o)) >= 140, `${s.id} level ${l}`);
    assert.equal(changed(draw(11, o), draw(11, o)), 0);
    if (s.tank) for (const l of [3, 9, 15, 21]) for (const k of [1, 2, 3]) { assert.ok(changed(draw(l, { ...o, tank: k - 1 }), draw(l, { ...o, tank: k })) > 100, `${s.id} tank ${k}`); assert.ok(changed(draw(l, { ...o, parts: k - 1 }), draw(l, { ...o, parts: k })) > 100, `${s.id} parts ${k}`); }
    assert.ok(draw(24, { ...o, tank: 3, parts: 3 }).data.every(Number.isInteger));
  }
  assert.equal(stageName(CHARACTERS[0], 7), 'Hatchling');
  assert.deepEqual(Object.keys(BELTS), ['white', 'blue', 'purple', 'brown', 'black']);
  assert.equal(SPORTS.length, 5);
});
