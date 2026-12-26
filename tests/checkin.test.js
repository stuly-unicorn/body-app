// The weekly check-in.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/checkin-rules.js';
import * as Body from '../js/body-rules.js';
import * as Gut from '../js/gut-rules.js';
import * as Brain from '../js/brain-rules.js';
import * as Saved from '../js/saved.js';
import { sessions, addSession } from '../js/log.js';
import { PARTS } from '../data/sections.js';

const START = '2026-12-21', SUNDAY = '2026-12-27', both = ['hamstrings.left', 'hamstrings.right'];
const levels = (parts) => parts.reduce((e, p, i) => Body.setLevel(e, p, 'red', START, i), []);

test('a yes earns the upgrade on both sides, and a yes for the gut earns its step', () => {
  const e = C.checkIn(levels([...both, 'neck']), { parts: both, gut: true, week: 1 }, SUNDAY, 50), now = Body.replay(e);
  assert.deepEqual([now['hamstrings.left'].step, now['hamstrings.right'].step, now.neck.step], [1, 1, 0]);
  assert.equal(Gut.gut(e, SUNDAY).step, 1);
  assert.equal(sessions(e).length, 1);
  assert.ok(Saved.valid(e, PARTS));
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
});

test('what was already logged that week is not logged again', () => {
  let e = addSession(levels(both), { parts: ['hamstrings.left'], date: '2026-12-23' }, 10);
  e = Gut.addPoint(e, '2026-12-23', 'fiber', 11);
  const once = C.checkIn(e, { parts: both, gut: true, week: 1 }, SUNDAY, 50);
  assert.deepEqual(sessions(once).find((s) => s.at === 50).parts, ['hamstrings.right']);
  assert.equal(Gut.pointsIn(once, 1).length, 3);
  assert.equal(C.checkIn(once, { parts: both, gut: true, week: 1 }, SUNDAY, 60), once);
});

test('no answer saves nothing', () => { const e = levels(both); assert.equal(C.checkIn(e, { week: 1 }, SUNDAY), e); });

test('a missed Sunday can be filled in later, and counts for its own week', () => {
  assert.deepEqual(['2026-12-21', SUNDAY, '2026-12-28', '2026-12-29', '2026-12-30'].map(C.usualWeek), [1, 1, 1, 1, 2]);
  const e = C.checkIn(levels(both), { parts: both, gut: true, week: 1 }, '2026-12-28', 50), p = Body.replay(e)['hamstrings.left'];
  assert.equal(sessions(e)[0].date, SUNDAY);
  assert.deepEqual([Body.sessionsIn(p, 1), Body.sessionsIn(p, 2), Gut.pointsIn(e, 1).length], [1, 0, 3]);
});

test('how you slept is saved for that week, once, and can be changed', () => {
  const good = C.checkIn([], { sleep: 'good', week: 1 }, '2026-12-28', 50); assert.equal(Brain.brain(good).step, 1); assert.equal(good[0].date, SUNDAY); assert.ok(Saved.valid(good, PARTS));
  const bad = C.checkIn(good, { sleep: 'bad', week: 1 }, '2026-12-28', 60); assert.equal(bad.length, 1); assert.equal(Brain.brain(bad).step, 0);
  assert.equal(C.checkIn(good, { week: 1 }, '2026-12-28', 70), good);
});
