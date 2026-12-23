// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as R from '../js/rules.js';
import { SECTIONS, PARTS, FIRST_LEVELS, partName } from '../data/sections.js';

const at = (level, part = 'neck') => R.setLevel([], part, level, 0);
const step = (events, part = 'neck') => R.replay(events)[part].step;
const logWeeks = (events, from, to, part = 'neck') => {
  for (let w = from; w <= to; w++) events = R.logSession(events, [part], R.weekStart(w), 0);
  return events;
};

test('weeks run Monday to Sunday and week 1 starts January 4, 2027', () => {
  assert.equal(new Date('2027-01-04T12:00:00Z').getUTCDay(), 1);
  assert.equal(R.weekOf('2027-01-03'), 0);
  assert.equal(R.weekOf('2027-01-04'), 1);
  assert.equal(R.weekOf('2027-01-10'), 1);
  assert.equal(R.weekOf('2027-01-11'), 2);
  assert.equal(R.weekStart(25), '2027-06-21');
  assert.equal(R.weekEnd(52), '2028-01-02');
  assert.equal(R.weekOf('2028-01-03'), 53);
  assert.equal(R.daysUntilStart('2026-12-22'), 13);
});

test('the date comes from the clock where the phone is', () => {
  // The same moment is Sunday in Los Angeles and Monday in Seoul.
  const ask = (TZ) => execFileSync(process.execPath, ['--input-type=module', '-e',
    `import { localDate, weekOf } from ${JSON.stringify(new URL('../js/rules.js', import.meta.url).href)};
     const d = localDate(new Date('2027-01-11T02:00:00Z')); console.log(d, weekOf(d));`], { env: { ...process.env, TZ } }).toString().trim();
  assert.equal(ask('America/Los_Angeles'), '2027-01-10 1');
  assert.equal(ask('Asia/Seoul'), '2027-01-11 2');
});

test('clock changes do not shift a week', () => {
  for (const d of ['2027-03-14', '2027-03-28', '2027-10-31', '2027-11-07']) assert.equal(R.weekOf(d) + 1, R.weekOf(R.weekStart(R.weekOf(d) + 1)));
});

test('each level gives the first upgrade and healing length in the brief', () => {
  for (const [level, first, healWeeks, total] of [['red', 1, 24, 48], ['orange', 13, 12, 36], ['yellow', 19, 6, 30], ['green', 25, 0, 24]]) {
    assert.equal(step(logWeeks(at(level), 1, 1)), first, level);
    if (healWeeks) {
      assert.equal(R.levelOf(R.replay(logWeeks(at(level), 1, healWeeks)).neck), 'green', level);
      assert.notEqual(R.levelOf(R.replay(logWeeks(at(level), 1, healWeeks - 1)).neck), 'green', level);
    }
    assert.equal(step(logWeeks(at(level), 1, total - 1)), 47, level);
    assert.equal(step(logWeeks(at(level), 1, total)), 48, level);
    assert.equal(step(logWeeks(at(level), 1, total + 3)), 48, level);
  }
});

test('only the first session in a week earns an upgrade', () => {
  let e = R.logSession(at('red'), ['neck'], '2027-01-04', 0);
  e = R.logSession(e, ['neck'], '2027-01-10', 0);
  assert.equal(step(e), 1);
  assert.equal(R.sessionsIn(R.replay(e).neck, 1), 2);
  assert.equal(step(R.logSession(e, ['neck'], '2027-01-11', 0)), 2);
});

test('missed weeks pause progress and lose nothing', () => {
  assert.equal(step(R.logSession(logWeeks(at('red'), 1, 3), ['neck'], R.weekStart(12), 0)), 4);
});

test('one workout can cover several sections, and left and right are separate', () => {
  let e = R.setLevel(at('red', 'ankles.left'), 'ankles.right', 'yellow', 0);
  e = R.logSession(e, ['ankles.left', 'ankles.right'], '2027-01-05', 0);
  assert.deepEqual([step(e, 'ankles.left'), step(e, 'ankles.right')], [1, 19]);
  e = R.logSession(e, ['ankles.left'], '2027-01-12', 0);
  assert.deepEqual([step(e, 'ankles.left'), step(e, 'ankles.right')], [2, 19]);
});

test('undo is exact, even when a second session that week takes over the upgrade', () => {
  const start = at('red'), one = R.logSession(start, ['neck'], '2027-01-05', 1), two = R.logSession(one, ['neck'], '2027-01-06', 2);
  assert.deepEqual(R.undoLastSession(two), one);
  assert.deepEqual(R.undoLastSession(one), start);
  assert.deepEqual(R.undoLastSession(start), start);
});

test('undo keeps level changes made after the session', () => {
  const e = R.setLevel(R.logSession(at('red'), ['neck'], '2027-01-05', 0), 'chest', 'orange', 0);
  const u = R.undoLastSession(e);
  assert.equal(step(u), 0);
  assert.equal(step(u, 'chest'), 12);
});

test('a reinjury starts again from step 0, titanium included', () => {
  const e = logWeeks(at('green'), 1, 5);
  assert.equal(step(e), 29);
  const hurt = R.reinjure(e, 'neck', 0);
  assert.equal(step(hurt), 0);
  assert.equal(R.levelOf(R.replay(hurt).neck), 'red');
  assert.equal(step(logWeeks(hurt, 6, 7)), 2);
});

test('picking a worse level after a session counts as a reinjury, a better one moves ahead', () => {
  const e = logWeeks(at('yellow'), 1, 2);
  assert.ok(R.isReinjury(e, 'neck', 'orange'));
  assert.equal(step(R.setLevel(e, 'neck', 'orange', 0)), 0);
  assert.equal(step(R.setLevel(e, 'neck', 'green', 0)), 24);
});

test('before any session, levels can be changed freely in both directions', () => {
  let e = at('green');
  for (const [level, start] of [['orange', 12], ['red', 0], ['yellow', 18]]) assert.equal(step(e = R.setLevel(e, 'neck', level, 0)), start);
  assert.equal(step(R.setLevel(R.setLevel(R.reinjure(logWeeks(e, 1, 1), 'neck', 0), 'neck', 'yellow', 0), 'neck', 'orange', 0)), 12);
});

test('a reinjury logged by mistake can be undone until the next session', () => {
  const e = logWeeks(at('green'), 1, 5), hurt = R.reinjure(e, 'neck', 0);
  assert.deepEqual(R.undoReinjury(hurt, 'neck'), e);
  const later = logWeeks(hurt, 6, 6);
  assert.equal(R.canUndoReinjury(later, 'neck'), false);
  assert.deepEqual(R.undoReinjury(later, 'neck'), later);
  assert.ok(R.canUndoReinjury(logWeeks(R.setLevel(hurt, 'chest', 'red', 0), 6, 6, 'chest'), 'neck'));
});

test('a reinjury in a week that already earned an upgrade does not earn a second one', () => {
  const e = R.reinjure(logWeeks(at('green'), 1, 1), 'neck', 0);
  assert.equal(step(R.logSession(e, ['neck'], '2027-01-06', 0)), 0);
});

test('nothing can be logged before week 1 or without a level', () => {
  assert.throws(() => R.logSession(at('red'), ['neck'], '2027-01-03', 0), /not started/);
  assert.throws(() => R.logSession([], ['neck'], '2027-01-04', 0), /No section/);
});

test('backups come back exactly, and bad files are refused', () => {
  const e = R.reinjure(logWeeks(at('red'), 1, 4), 'neck', 5);
  assert.deepEqual(R.readBackup(R.makeBackup(e), PARTS).events, e);
  const wrap = (events, version = 1) => JSON.stringify({ format: R.FORMAT, version, events });
  for (const bad of ['', 'hello', '{}', '[]', 'null', wrap([{ type: 'level', part: 'tail', level: 'red' }]), wrap([{ type: 'level', part: 'neck', level: 'pink' }]),
    wrap([{ type: 'session', parts: ['neck'], date: '2027-02-31' }]), wrap([{ type: 'jump', part: 'neck', step: 99 }]), wrap([null]), wrap([], 2)])
    assert.throws(() => R.readBackup(bad, PARTS), Error, bad);
});

test('the section list is complete', () => {
  assert.equal(SECTIONS.length, 12);
  assert.equal(PARTS.length, 19);
  for (const s of SECTIONS) assert.equal(s.steps.length, 24, s.id);
  for (const p of Object.keys(FIRST_LEVELS)) assert.ok(PARTS.includes(p));
  assert.equal(partName('ankles.left'), 'Left ankle');
});
