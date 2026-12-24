// The weekly rules for the gut, and its saved data. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as G from '../js/gut-rules.js';
import * as Body from '../js/body-rules.js';
import { lungs } from '../js/lungs-rules.js';
import { allSports } from '../js/sports-rules.js';
import * as Saved from '../js/saved.js';
import { PARTS } from '../data/sections.js';

let clock = 1;
const add = (events, week, n = 1, tag) => { for (let i = 0; i < n; i++) events = G.addPoint(events, Log.weekStart(week), tag, clock++); return events; };
const step = (events, week) => G.gut(events, Log.weekStart(week)).step;

test('the third point earns the step at once, and only once a week', () => {
  let e = add([], 1, 2);
  assert.deepEqual([step(e, 1), G.gut(e, '2026-12-22').points.length, G.gut(e, '2026-12-22').reached], [0, 2, false]);
  e = add(e, 1);
  assert.equal(step(e, 1), 1);
  assert.equal(step(add(e, 1, 9), 1), 1);
  assert.equal(step(add(e, 2, 3), 2), 2);
});

test('points start again each Monday, and a quiet week loses nothing', () => {
  const e = add(add(add([], 1, 3), 2, 2), 3, 1);
  assert.equal(G.gut(e, Log.weekEnd(1)).points.length, 3);
  assert.equal(G.gut(e, Log.weekStart(4)).points.length, 0);
  for (const w of [1, 2, 3, 4, 30, 200]) assert.equal(step(e, w), 1, `week ${w}`);
});

test('48 good weeks reach step 48, and there is no step 49', () => {
  let e = []; for (let w = 1; w <= 60; w++) e = add(e, w, 3);
  assert.deepEqual([1, 24, 48, 49, 60].map((w) => step(e, w)), [1, 24, 48, 48, 48]);
});

test('a point can be added for an earlier day, tagged, and taken back exactly', () => {
  const two = add(add([], 1, 2), 2, 1), three = G.addPoint(two, '2026-12-24', 'fiber', 1e9, 'x');
  assert.deepEqual(G.compareGut(two, three, Log.weekStart(2)), { from: 0, to: 1, earned: true });
  assert.equal(G.lastPoint(three).id, 'x');
  assert.equal(G.points(three)[0].date, Log.weekStart(2));
  assert.deepEqual(G.deletePoint(three, 'x'), two);
  assert.equal(G.tagPoint(three, 'x', 'new').at(-1).tag, 'new');
  assert.equal('tag' in G.tagPoint(three, 'x', null).at(-1), false);
  assert.equal(G.lastPoint([]), null);
  assert.throws(() => G.addPoint([], '2026-12-20'), /not started/);
});

test('test mode can jump to a step and carry on from there', () => {
  const e = G.jumpGut(add([], 2, 3), 30, Log.weekStart(2), 0);
  assert.equal(step(e, 2), 30);
  assert.equal(step(add(e, 3, 3), 3), 31);
  assert.equal(step(add(G.jumpGut([], 30, Log.weekStart(1), 0), 1, 3), 1), 31);
});

test('points change nothing in the body, lungs or sports, and the other way around', () => {
  const day = '2026-12-22', e = Log.addSession(Body.setLevel([], 'neck', 'red', day, 1), { date: day, parts: ['neck'], sport: 'running', minutes: 150 }, 2, 'run'), more = add(e, 1, 5, 'fermented');
  assert.deepEqual(Body.replay(more), Body.replay(e)); assert.deepEqual(lungs(more, day), lungs(e, day)); assert.deepEqual(allSports(more, day), allSports(e, day));
  assert.deepEqual([Log.lastEntered(more), Log.sessions(more)], [Log.lastEntered(e), Log.sessions(e)]);
  assert.equal(step(e, 1), 0);
});

test('points survive a backup, older backups still open, and bad points are refused', () => {
  const e = G.jumpGut(add(add([], 1, 2, 'fermented'), 1, 2), 5, '2026-12-23', 7), wrap = (events, version) => JSON.stringify({ format: Saved.FORMAT, version, events }), ok = { date: '2026-12-22', at: 1 };
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const old = [{ ...ok, type: 'level', part: 'neck', level: 'red' }, { ...ok, type: 'session', id: 'a', parts: ['neck'] }];
  assert.deepEqual(Saved.readBackup(wrap(old, 5), PARTS).events, old); // version 5 comes through untouched
  assert.deepEqual(Saved.upgrade(old, 5), old);
  for (const bad of [{ type: 'point' }, { type: 'point', id: 'a', tag: 'cake' }, { type: 'point', id: 'a', date: '2026-12-20' }, { type: 'gut', step: 49 }, { type: 'gut', step: 1.5 }])
    assert.throws(() => Saved.readBackup(wrap([{ ...ok, ...bad }], 6), PARTS), /damaged/, JSON.stringify(bad));
  assert.throws(() => Saved.readBackup(wrap([{ ...ok, type: 'point', id: 'same' }, { ...ok, type: 'point', id: 'same' }], 6), PARTS), /damaged/);
});
