// The weekly rules, the session list, and saved data. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as Log from '../js/log.js';
import * as Body from '../js/body-rules.js';
import * as Saved from '../js/saved.js';
import { SECTIONS, PARTS, FIRST_LEVELS, partName } from '../data/sections.js';

const D0 = '2026-12-19';
const at = (level, part = 'neck') => Body.setLevel([], part, level, D0, 0);
const step = (events, part = 'neck') => Body.replay(events)[part].step;
let clock = 1;
const log = (events, parts, date, id) => Log.addSession(events, { parts, date }, clock++, id);
const logWeeks = (events, from, to, part = 'neck') => { for (let w = from; w <= to; w++) events = log(events, [part], Log.weekStart(w)); return events; };
const undoLast = (events) => Log.deleteSession(events, Log.lastEntered(events)?.id);

test('weeks run Monday to Sunday and week 1 starts December 21, 2026', () => {
  assert.equal(new Date('2026-12-21T12:00:00Z').getUTCDay(), 1);
  assert.equal(Log.weekOf('2026-12-20'), 0);
  assert.equal(Log.weekOf('2026-12-21'), 1);
  assert.equal(Log.weekOf('2026-12-27'), 1);
  assert.equal(Log.weekOf('2026-12-28'), 2);
  assert.equal(Log.weekStart(25), '2027-06-07');
  assert.equal(Log.weekEnd(52), '2027-12-19');
  assert.equal(Log.weekOf('2027-12-20'), 53);
  assert.equal(Log.daysUntilStart('2026-12-08'), 13);
  for (const d of ['2026-12-21', '2027-06-20', '2026-12-08', '2028-02-15']) assert.equal(Log.weekday(d), new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }));
});

test('the date comes from the clock where the phone is', () => {
  // The same moment is Sunday in Los Angeles and Monday in Seoul.
  const ask = (TZ) => execFileSync(process.execPath, ['--input-type=module', '-e',
    `import { localDate, weekOf } from ${JSON.stringify(new URL('../js/log.js', import.meta.url).href)};
     const d = localDate(new Date('2026-12-28T02:00:00Z')); console.log(d, weekOf(d));`], { env: { ...process.env, TZ } }).toString().trim();
  assert.equal(ask('America/Los_Angeles'), '2026-12-27 1');
  assert.equal(ask('Asia/Seoul'), '2026-12-28 2');
});

test('clock changes do not shift a week', () => {
  for (const d of ['2027-03-14', '2027-03-28', '2027-10-31', '2027-11-07']) assert.equal(Log.weekOf(d) + 1, Log.weekOf(Log.weekStart(Log.weekOf(d) + 1)));
});

test('each level gives the first upgrade and healing length in the brief', () => {
  for (const [level, first, healWeeks, total] of [['red', 1, 24, 48], ['orange', 13, 12, 36], ['yellow', 19, 6, 30], ['green', 25, 0, 24]]) {
    assert.equal(step(logWeeks(at(level), 1, 1)), first, level);
    if (healWeeks) {
      assert.equal(Body.levelOf(Body.replay(logWeeks(at(level), 1, healWeeks)).neck), 'green', level);
      assert.notEqual(Body.levelOf(Body.replay(logWeeks(at(level), 1, healWeeks - 1)).neck), 'green', level);
    }
    assert.equal(step(logWeeks(at(level), 1, total - 1)), 47, level);
    assert.equal(step(logWeeks(at(level), 1, total)), 48, level);
    assert.equal(step(logWeeks(at(level), 1, total + 3)), 48, level);
  }
});

test('only the first session in a week earns an upgrade', () => {
  const e = log(log(at('red'), ['neck'], '2026-12-21'), ['neck'], '2026-12-27');
  assert.equal(step(e), 1);
  assert.equal(Body.sessionsIn(Body.replay(e).neck, 1), 2);
  assert.equal(step(log(e, ['neck'], '2026-12-28')), 2);
});

test('missed weeks pause progress and lose nothing', () => {
  assert.equal(step(log(logWeeks(at('red'), 1, 3), ['neck'], Log.weekStart(12))), 4);
});

test('one workout can cover several sections, and left and right are separate', () => {
  let e = Body.setLevel(at('red', 'ankles.left'), 'ankles.right', 'yellow', D0, 0);
  e = log(e, ['ankles.left', 'ankles.right'], '2026-12-22');
  assert.deepEqual([step(e, 'ankles.left'), step(e, 'ankles.right')], [1, 19]);
  e = log(e, ['ankles.left'], '2026-12-29');
  assert.deepEqual([step(e, 'ankles.left'), step(e, 'ankles.right')], [2, 19]);
});

test('undo is exact, even when a second session that week takes over the upgrade', () => {
  const start = at('red'), one = log(start, ['neck'], '2026-12-22'), two = log(one, ['neck'], '2026-12-23');
  assert.deepEqual(undoLast(two), one);
  assert.deepEqual(undoLast(one), start);
  assert.deepEqual(undoLast(start), start);
  assert.equal(step(Log.deleteSession(two, one.at(-1).id)), 1); // delete the first: the second one earns it instead
});

test('undo takes back the session entered last, even if it was for an earlier day', () => {
  const e = log(log(at('red'), ['neck'], '2027-01-06'), ['neck'], '2026-12-22');
  assert.equal(Log.lastEntered(e).date, '2026-12-22');
  assert.deepEqual(Log.sessions(e).map((s) => s.date), ['2027-01-06', '2026-12-22']);
});

test('undo keeps level changes made after the session', () => {
  const u = undoLast(Body.setLevel(log(at('red'), ['neck'], '2026-12-22'), 'chest', 'orange', '2026-12-22', 0));
  assert.deepEqual([step(u), step(u, 'chest')], [0, 12]);
});

test('a session can be logged late, and still earns that week', () => {
  const e = logWeeks(at('red'), 2, 3);
  assert.equal(step(log(e, ['neck'], '2026-12-25')), 3);
  assert.equal(step(log(e, ['neck'], '2026-12-30')), 2); // week 2 already had one
  assert.equal(step(log(at('red'), ['neck'], '2026-12-23')), 1);
});

test('editing a session corrects everything', () => {
  let e = log(log(at('red'), ['neck'], '2026-12-22', 'a'), ['neck'], '2026-12-23', 'b');
  e = Body.setLevel(e, 'chest', 'orange', '2026-12-23', 0);
  assert.equal(step(e), 1);
  const moved = Log.editSession(e, 'b', { date: '2026-12-29' });
  assert.equal(step(moved), 2);
  assert.equal(moved.find((x) => x.id === 'b').at, e.find((x) => x.id === 'b').at);
  const other = Log.editSession(e, 'a', { parts: ['chest', 'chest'] });
  assert.deepEqual([step(other), step(other, 'chest')], [1, 13]); // counts even though the chest got its level later
  assert.throws(() => Log.editSession(e, 'a', { date: '2026-12-20' }), /not started/);
  assert.throws(() => Log.editSession(e, 'a', { parts: [] }), /Nothing selected/);
  assert.deepEqual(Log.editSession(e, 'zzz', { date: '2026-12-29' }), e);
  assert.deepEqual(Log.deleteSession(e, 'zzz'), e);
});

test('a reinjury starts again from step 0, titanium included', () => {
  const e = logWeeks(at('green'), 1, 5);
  assert.equal(step(e), 29);
  const hurt = Body.reinjure(e, 'neck', '2027-01-24', 0);
  assert.equal(step(hurt), 0);
  assert.equal(Body.levelOf(Body.replay(hurt).neck), 'red');
  assert.equal(step(logWeeks(hurt, 6, 7)), 2);
});

test('a session entered late from before a reinjury does not heal it', () => {
  const hurt = Body.reinjure(logWeeks(at('green'), 2, 3), 'neck', '2027-01-06', 0);
  assert.equal(step(log(hurt, ['neck'], '2026-12-25')), 0);
  assert.equal(step(log(hurt, ['neck'], '2027-01-13')), 1);
});

test('picking a worse level after a session counts as a reinjury, a better one moves ahead', () => {
  const e = logWeeks(at('yellow'), 1, 2);
  assert.ok(Body.isReinjury(e, 'neck', 'orange'));
  assert.equal(step(Body.setLevel(e, 'neck', 'orange', '2026-12-29', 0)), 0);
  assert.equal(step(Body.setLevel(e, 'neck', 'green', '2026-12-29', 0)), 24);
});

test('before any session, levels can be changed freely in both directions', () => {
  let e = at('green');
  for (const [level, start] of [['orange', 12], ['red', 0], ['yellow', 18]]) assert.equal(step(e = Body.setLevel(e, 'neck', level, D0, 0)), start);
  e = Body.setLevel(Body.reinjure(logWeeks(e, 1, 1), 'neck', '2026-12-22', 0), 'neck', 'yellow', '2026-12-22', 0);
  assert.equal(step(Body.setLevel(e, 'neck', 'orange', '2026-12-22', 0)), 12);
});

test('a reinjury logged by mistake can be undone until the next session', () => {
  const e = logWeeks(at('green'), 1, 5), hurt = Body.reinjure(e, 'neck', '2027-01-24', 0);
  assert.deepEqual(Body.undoReinjury(hurt, 'neck'), e);
  const later = logWeeks(hurt, 6, 6);
  assert.equal(Body.canUndoReinjury(later, 'neck'), false);
  assert.deepEqual(Body.undoReinjury(later, 'neck'), later);
  assert.ok(Body.canUndoReinjury(logWeeks(Body.setLevel(hurt, 'chest', 'red', '2027-01-24', 0), 6, 6, 'chest'), 'neck'));
});

test('a reinjury in a week that already earned an upgrade does not earn a second one', () => {
  const e = Body.reinjure(logWeeks(at('green'), 1, 1), 'neck', '2026-12-22', 0);
  assert.equal(step(log(e, ['neck'], '2026-12-23')), 0);
});

test('nothing can be logged before week 1 or without a section', () => {
  assert.throws(() => log(at('red'), ['neck'], '2026-12-20'), /not started/);
  assert.throws(() => log(at('red'), [], '2026-12-21'), /Nothing selected/);
});

test('progress saved by the first version of the app is upgraded without losing anything', () => {
  const T = Date.UTC(2026, 11, 9, 2, 0), old = [
    { type: 'level', part: 'neck', level: 'red', at: T }, { type: 'level', part: 'ankles.left', level: 'yellow', at: T },
    { type: 'session', parts: ['neck', 'ankles.left'], date: '2026-12-22', at: T + 1 }, { type: 'session', parts: ['neck'], date: '2026-12-23', at: T + 2 },
    { type: 'reinjury', part: 'ankles.left', at: Date.UTC(2026, 11, 25, 18) }, { type: 'jump', part: 'neck', step: 7, at: T + 3 },
  ];
  const now = Saved.upgrade(old, 1);
  assert.ok(Saved.valid(now, PARTS));
  assert.equal(Saved.valid(old, PARTS), false);
  assert.deepEqual([step(now), step(now, 'ankles.left'), step(now, 'calves.left')], [7, 0, 0]);
  assert.equal(new Set(Log.sessions(now).map((s) => s.id)).size, 2);
  assert.deepEqual(Saved.upgrade(now, 5), now);
  assert.deepEqual(Saved.readBackup(JSON.stringify({ format: Saved.FORMAT, version: 1, events: old }), PARTS).events, now);
});

// What a phone held before the sections were split: 12 sections, levels set, some training, one reinjury.
const before = () => {
  const T = Date.UTC(2026, 11, 21, 15), d = '2026-12-21';
  return [
    { type: 'level', part: 'arms.left', level: 'orange', date: d, at: T }, { type: 'level', part: 'arms.right', level: 'orange', date: d, at: T },
    { type: 'level', part: 'thighs.left', level: 'yellow', date: d, at: T }, { type: 'level', part: 'hips.right', level: 'red', date: d, at: T },
    { type: 'level', part: 'ankles.left', level: 'red', date: d, at: T }, { type: 'level', part: 'chest', level: 'green', date: d, at: T },
    { type: 'session', id: 'a', parts: ['arms.left', 'arms.right', 'chest'], date: '2026-12-22', at: T + 1 },
    { type: 'session', id: 'b', parts: ['ankles.left', 'hips.right'], date: '2026-12-22', at: T + 2, sport: 'running', minutes: 30, notes: 'easy' },
    { type: 'reinjury', part: 'thighs.left', date: '2026-12-23', at: T + 3 },
  ];
};
test('splitting the sections keeps every level, session and reinjury', () => {
  const now = Saved.upgrade(before(), 4), at = (p) => step(now, p);
  assert.ok(Saved.valid(now, PARTS));
  assert.deepEqual(['biceps.left', 'elbows.left', 'biceps.right', 'elbows.right'].map(at), [13, 13, 13, 13]);
  assert.deepEqual(['quads.left', 'hamstrings.left', 'hips.right', 'glutes.right', 'ankles.left', 'calves.left', 'chest'].map(at), [0, 0, 1, 1, 1, 1, 25]);
  assert.equal(Object.keys(Body.replay(now)).length, 11);
  assert.deepEqual(Log.sessions(now).map((s) => s.id), ['b', 'a']);
  const { sport, minutes, notes } = Log.sessions(now)[0];
  assert.deepEqual([sport, minutes, notes], ['running', 30, 'easy']);
  assert.equal(Body.sessionsIn(Body.replay(now)['calves.left'], 1), 1);
  assert.deepEqual(Saved.readBackup(JSON.stringify({ format: Saved.FORMAT, version: 4, events: before() }), PARTS).events, now);
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(now), PARTS).events, now);
  assert.ok(Body.canUndoReinjury(now, 'quads.left'));
  assert.deepEqual(Saved.upgrade([], 4), []);
});
test('a new section can pick its own level without counting as a reinjury, until it is trained again', () => {
  const now = Saved.upgrade(before(), 4);
  assert.equal(Body.isReinjury(now, 'calves.left', 'red'), false);
  let e = Body.setLevel(now, 'elbows.left', 'red', '2026-12-23', 9e12); // worse than the old arm, but only a first choice
  assert.equal(step(e, 'elbows.left'), 1); // this week's session still counts
  e = Body.setLevel(e, 'elbows.left', 'yellow', '2026-12-23', 9e12);
  assert.equal(step(e, 'elbows.left'), 19);
  assert.equal(step(e, 'biceps.left'), 13);
  e = log(e, ['elbows.left'], '2026-12-29');
  assert.equal(step(e, 'elbows.left'), 20);
  assert.ok(Body.isReinjury(e, 'elbows.left', 'red'));
  assert.ok(Body.isReinjury(now, 'ankles.left', 'red') === false && Body.isReinjury(log(now, ['chest'], '2026-12-23'), 'chest', 'red'));
});

test('backups come back exactly, and bad files are refused', () => {
  const e = Body.reinjure(logWeeks(at('red'), 1, 4), 'neck', '2027-01-18', 5);
  assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  const wrap = (events, version = 2) => JSON.stringify({ format: Saved.FORMAT, version, events }), ok = { date: '2026-12-22', at: 1 };
  for (const bad of ['', 'hello', '{}', '[]', 'null', wrap([{ ...ok, type: 'level', part: 'tail', level: 'red' }]), wrap([{ ...ok, type: 'level', part: 'neck', level: 'pink' }]),
    wrap([{ ...ok, type: 'session', id: 'a', parts: ['neck'], date: '2027-02-31' }]), wrap([{ ...ok, type: 'session', parts: ['neck'] }]), wrap([1, 2].map(() => ({ ...ok, type: 'session', id: 'same', parts: ['neck'] }))),
    wrap([{ ...ok, type: 'jump', part: 'neck', step: 99 }]), wrap([null]), wrap([null], 1), wrap([{ type: 'level', part: 'neck', level: 'red' }]), wrap([], Saved.VERSION + 1)])
    assert.throws(() => Saved.readBackup(bad, PARTS), Error, bad);
});

test('the section list is complete', () => {
  assert.equal(SECTIONS.length, 16);
  assert.equal(PARTS.length, 27);
  for (const s of SECTIONS) assert.equal(s.steps.length, 24, s.id);
  for (const p of Object.keys(FIRST_LEVELS)) assert.ok(PARTS.includes(p));
  assert.equal(partName('ankles.left'), 'Left ankle');
});
