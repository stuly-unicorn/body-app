// The brain grows with sleep. Run with: node --test tests/brain-rules.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Brain from '../js/brain-rules.js';
import { makeBackup, readBackup, upgrade, valid, VERSION } from '../js/saved.js';
import { weekStart, weekEnd } from '../js/log.js';
import { PARTS } from '../data/sections.js';
import { REGIONS, STEP_TEXT, RATING_NAMES } from '../data/brain.js';

const weeks = (...list) => list.reduce((e, r, i) => (r ? Brain.rateSleep(e, r, weekStart(i + 1), i) : e), []), step = (...list) => Brain.brain(weeks(...list)).step;

test('good adds a neuron, okay keeps it, bad takes one back, and no answer changes nothing', () => {
  assert.equal(step(), 0); assert.equal(step('good'), 1); assert.equal(step('good', 'good', 'okay'), 2); assert.equal(step('good', 'good', 'bad'), 1); assert.equal(step('good', null, null, 'good'), 2);
  assert.equal(step('bad', 'bad', 'good'), 1); // never below zero, and no debt
  assert.equal(Brain.brain(weeks('good', 'good'), weekStart(20)).step, 2); // forgotten weeks cost nothing
});

test('one answer counts for each week, and it can be changed or taken out', () => {
  let e = weeks('good', 'good'); e = Brain.rateSleep(e, 'bad', weekEnd(2), 9); assert.equal(e.length, 2); assert.equal(Brain.brain(e).step, 0); assert.equal(Brain.ratingOf(e, 2), 'bad');
  e = Brain.rateSleep(e, null, weekStart(2)); assert.equal(Brain.ratingOf(e, 2), null); assert.equal(Brain.brain(e).step, 1);
  assert.equal(Brain.rateSleep(e, 'good', weekEnd(1)), e); assert.throws(() => Brain.rateSleep([], 'good', '2026-12-01'));
});

test('last week can still be filled in after this week', () => { let e = Brain.rateSleep([], 'good', weekStart(2), 1); e = Brain.rateSleep(e, 'good', weekEnd(1), 2); assert.deepEqual(Brain.brain(e).neurons, [1, 2]); });

test('48 good weeks finish the brain, six for each region', () => {
  const b = Brain.brain(weeks(...Array(50).fill('good'))); assert.equal(b.step, 48); assert.deepEqual(b.finished, [1, 2, 3, 4, 5, 6, 7, 8]); assert.ok(b.regions.every((r) => r.complete && r.neurons.length === 6));
  assert.deepEqual(Brain.brain(weeks(...Array(11).fill('good'))).finished, [1]); assert.equal(Brain.REGIONS, REGIONS.length);
  assert.deepEqual(Brain.brain(weeks(...Array(6).fill('good'), 'bad')).finished, []); // the light goes out again
});

test('the reveal knows what grew, what lit up and what was lost', () => {
  const five = weeks(...Array(5).fill('good')), six = weeks(...Array(6).fill('good')), all = weeks(...Array(48).fill('good')), almost = weeks(...Array(47).fill('good'));
  assert.deepEqual(Brain.compareBrain(five, six), { from: 5, to: 6, lit: 1, all: false }); assert.deepEqual(Brain.compareBrain(almost, all), { from: 47, to: 48, lit: 8, all: true });
  assert.deepEqual(Brain.compareBrain(six, five), { from: 6, to: 5, lit: null, all: false }); assert.deepEqual(Brain.compareBrain(six, six).lit, null);
});

test('a neuron grows its branches first and its wire after that', () => {
  const at = (p) => Brain.neuron(3, p).parts.map((x) => [Boolean(x.shine), x.grow]); assert.deepEqual(at(1), [[true, 1], [true, 1]]); assert.deepEqual(at(0.25)[0], [true, 0.5]); assert.equal(at(0.25)[1][0], false);
  assert.equal(Brain.regionsAt(6.5)[1].neurons.length, 1); assert.deepEqual(Brain.neuron(7).region, 2);
});

test('every neuron has a line of its own, and the words fit', () => {
  assert.equal(STEP_TEXT.length, 48); assert.equal(new Set(STEP_TEXT).size, 48); for (const t of STEP_TEXT) assert.ok(t.length <= 60 && !t.endsWith('.'), t); assert.deepEqual(Object.keys(RATING_NAMES), Brain.RATINGS);
});

test('sleep is kept in backups, and damaged entries are refused', () => {
  const e = Brain.jumpBrain(weeks('good', 'okay', 'bad'), 12, weekStart(3), 5); assert.ok(valid(e, PARTS)); assert.deepEqual(readBackup(makeBackup(e), PARTS).events, e); assert.equal(Brain.brain(e).step, 12);
  for (const bad of [{ type: 'sleep', rating: 'great', date: weekStart(1), at: 1 }, { type: 'sleep', rating: 'good', date: '2026-12-01', at: 1 }, { type: 'brain', step: 49, date: weekStart(1), at: 1 }]) assert.ok(!valid([bad], PARTS));
});

test('courses and results from before stay in the list, untouched, and do not grow anything', () => {
  const old = [{ type: 'course', id: 'a', semester: 1, spot: 0, name: 'Example', kind: 'percent', date: weekStart(1), at: 1 }, { type: 'result', id: 'a-1', course: 'a', part: 'branches', name: 'Midterm', grade: { kind: 'percent', value: 80 }, date: weekStart(1), at: 2 }];
  const text = JSON.stringify({ format: 'body-app-backup', version: 7, savedAt: '2026-12-25T00:00:00Z', events: old }); assert.equal(VERSION, 11);
  assert.deepEqual(readBackup(text, PARTS).events, old); assert.deepEqual(upgrade(old, 7), old); assert.equal(Brain.brain(old).step, 0); assert.deepEqual(Brain.rateSleep(old, 'good', weekStart(1), 3).slice(0, 2), old);
  assert.ok(!valid([{ ...old[1], course: 'gone' }], PARTS));
});
