// Saving on the phone: nothing may ever be lost. Uses a stand-in for the phone's storage, which can also be full.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Log from '../js/log.js';
import * as Body from '../js/body-rules.js';
import * as Gut from '../js/gut-rules.js';
import * as Lungs from '../js/lungs-rules.js';
import * as Brain from '../js/brain-rules.js';
import * as Sports from '../js/sports-rules.js';
import * as Liver from '../js/liver-rules.js';
import * as Kidneys from '../js/kidneys-rules.js';
import * as Heart from '../js/heart-rules.js';
import * as Saved from '../js/saved.js';
import { openStore } from '../js/store.js';
import { PARTS } from '../data/sections.js';
import { SPORTS, BELT_NAMES } from '../data/sports.js';

const REAL = 'body-app.progress', TEST = 'body-app.test', D = '2026-12-22', T = Date.UTC(2026, 11, 22, 18);
// `room` is how many characters fit in total, like the limit on a phone.
function phone(start = {}, room = Infinity) {
  const data = new Map(Object.entries(start)), size = () => [...data].reduce((n, [k, v]) => n + k.length + v.length, 0);
  globalThis.localStorage = {
    getItem: (k) => data.get(k) ?? null, removeItem: (k) => { data.delete(k); }, key: (i) => [...data.keys()][i] ?? null, get length() { return data.size; },
    setItem(k, v) { const text = String(v); if (size() - (data.has(k) ? k.length + data.get(k).length : 0) + k.length + text.length > room) throw new DOMException('full', 'QuotaExceededError'); data.set(k, text); },
  };
  return { data, size, keys: (start) => [...data.keys()].filter((k) => k.startsWith(start)) };
}
const stored = (version, events) => JSON.stringify({ version, events });

// ---- one of everything ---------------------------------------------------------------
// Every kind of entry, made by the same functions the screens use. Courses and results are from the old brain.
function everything() {
  let e = Body.setLevel([], 'neck', 'red', D, T), n = T;
  const next = () => (n += 1000);
  e = Body.setLevel(e, 'biceps.left', 'orange', D, next());
  e = Log.addSession(e, { parts: ['neck', 'biceps.left'], date: D, notes: '  "Quotes", émojis 💪 and\nlines  ' }, next(), 's1');
  for (const s of SPORTS) e = Log.addSession(e, { parts: [], sport: s.id, minutes: 40, heartRate: 140, distance: 5.123, kind: s.kinds[0]?.[0], date: D }, next(), `s-${s.id}`);
  e = Body.reinjure(e, 'neck', D, next()); e = [...e, { type: 'fresh', parts: ['biceps.left'], date: D, at: next() }]; e = Body.jumpTo(e, 'chest', 30, D, next());
  e = Gut.addPoint(e, D, undefined, next(), 'p1'); for (const t of Gut.TAGS) e = Gut.addPoint(e, D, t, next(), `p-${t}`); e = Gut.jumpGut(e, 7, D, next());
  e = Lungs.setTarget(e, 120, D, next()); e = Lungs.setFreeze(e, true, D, next()); e = Lungs.setZones(e, 125, 150, D, next()); e = Lungs.jumpLungs(e, 3, D, next());
  e = Brain.rateSleep(e, 'good', D, next()); e = Brain.jumpBrain(e, 9, D, next());
  e = Sports.setBelt(e, BELT_NAMES[1][0], 2, D, next()); e = Sports.setUnit(e, 'mi', D, next()); e = Sports.jumpSport(e, 'running', 5, D, next());
  e = Liver.setLimit(e, 52, D, next()); e = Liver.setGrams(e, 14, D, next()); e = Liver.addDrink(e, 1.5, D, next(), 'd1');
  e = [...e, { type: 'sodium', id: 'k0', date: D, at: next(), mg: 2300 }]; e = Kidneys.answerDay(e, true, D, next(), 'k1'); e = Kidneys.jumpKidneys(e, 4, D, next());
  e = Heart.addFat(e, ['saturated', 'processed'], D, next(), 'h1'); e = Heart.jumpHeart(e, 20, D, next());
  return [...e, { type: 'course', id: 'c1', semester: 1, spot: 0, name: 'Invented', kind: 'percent', date: D, at: next() }, { type: 'result', id: 'r1', course: 'c1', part: 'branches', name: 'Midterm', grade: { kind: 'percent', value: 80 }, date: D, at: next() }];
}
// Where everything stands, as the screens show it.
const standing = (e, today = '2027-02-10') => ({ body: Body.replay(e), gut: Gut.gut(e, today), lungs: Lungs.lungs(e, today), brain: Brain.brain(e, today), sports: Sports.allSports(e, today), liver: Liver.liver(e, today), kidneys: Kidneys.kidneys(e, today), heart: Heart.heart(e, today), choices: Sports.choices(e) });

test('every kind of entry is covered by these tests', async () => {
  const { readFileSync } = await import('node:fs'), known = [...readFileSync(new URL('../js/saved.js', import.meta.url), 'utf8').matchAll(/e\.type === '(\w+)' &&/g)].map((m) => m[1]);
  assert.ok(known.length >= 20); assert.deepEqual([...new Set(everything().map((e) => e.type))].sort(), [...new Set(known)].sort());
});

test('every kind of entry is saved and opened again exactly', () => {
  const p = phone(), e = everything(); openStore().save(e);
  const again = openStore();
  assert.deepEqual(again.events, e); assert.deepEqual(again.real, e); assert.equal(again.damaged, false);
  assert.deepEqual(standing(again.events), standing(e)); assert.deepEqual(p.keys(REAL), [REAL]);
});

test('every kind of entry survives a backup and a restore on an empty phone', () => {
  const e = everything(), text = Saved.makeBackup(e), { events, savedAt } = Saved.readBackup(text, PARTS);
  assert.deepEqual(events, e); assert.ok(savedAt);
  phone(); openStore().save(events);
  assert.deepEqual(openStore().events, e); assert.deepEqual(standing(openStore().events), standing(e));
});

// ---- older versions ------------------------------------------------------------------
// What each version could hold.
function from(version) {
  const e = [{ type: 'level', part: 'neck', level: 'red', date: D, at: T }, { type: 'level', part: 'arms.left', level: 'orange', date: D, at: T }, { type: 'session', id: 'a', parts: ['neck', 'arms.left'], date: D, at: T + 1 }, { type: 'reinjury', part: 'neck', date: D, at: T + 2 }];
  if (version === 1) return e.map(({ id, ...x }) => { if (x.type === 'session') return x; const { date, ...rest } = x; return rest; });
  if (version >= 5) for (const x of e) { if (x.part === 'arms.left') x.part = 'biceps.left'; if (x.parts) x.parts = ['neck', 'biceps.left', 'elbows.left']; }
  if (version >= 5) e.push({ type: 'level', part: 'elbows.left', level: 'orange', date: D, at: T + 2 }, { type: 'fresh', parts: ['elbows.left'], date: D, at: T + 2 });
  if (version >= 3) e.push({ type: 'session', id: 'b', parts: [], sport: 'running', minutes: 160, heartRate: 140, ...(version >= 4 ? { distance: 8, kind: 'easy', notes: 'n' } : {}), date: D, at: T + 3 }, { type: 'target', minutes: 140, date: D, at: T + 4 }, { type: 'freeze', on: true, date: D, at: T + 5 }, { type: 'zones', easy: 120, hard: 150, date: D, at: T + 6 });
  if (version >= 4) e.push({ type: 'belt', color: BELT_NAMES[0][0], stripes: 1, date: D, at: T + 7 }, { type: 'unit', unit: 'mi', date: D, at: T + 8 });
  if (version >= 6) e.push({ type: 'point', id: 'p', date: D, at: T + 9, tag: 'fiber' }, { type: 'course', id: 'c', semester: 1, spot: 0, name: 'Invented', kind: 'pass', date: D, at: T + 10 }, { type: 'result', id: 'r', course: 'c', part: 'branches', name: 'Final', grade: { kind: 'pass' }, date: D, at: T + 11 });
  if (version >= 7) e.push({ type: 'limit', amount: 40, year: 2027, date: D, at: T + 12 }, { type: 'standard', grams: 14, date: D, at: T + 13 }, { type: 'drink', id: 'd', date: D, at: T + 14, amount: 2 });
  if (version >= 8) e.push({ type: 'sleep', rating: 'good', date: D, at: T + 15 });
  return e;
}
for (let version = 1; version <= Saved.VERSION; version++) test(`progress and backups from version ${version} open with everything in them`, () => {
  const old = from(version), raw = stored(version, old), p = phone({ [REAL]: raw }), s = openStore(), now = Body.replay(s.events);
  assert.equal(s.damaged, false); assert.ok(Saved.valid(s.events, PARTS));
  assert.deepEqual([now.neck.step, now['biceps.left'].step, now['elbows.left'].step], [0, 13, 13]);
  // Only the split of the sections adds anything, and nothing goes missing.
  for (const type of new Set(old.map((e) => e.type))) assert.ok(s.events.filter((e) => e.type === type).length >= old.filter((e) => e.type === type).length, type);
  if (version >= 5) assert.deepEqual(s.events, old);
  if (version >= 3) { assert.equal(Lungs.lungs(s.events, D).minutes, 160); assert.equal(Sports.sport(s.events, 'running', D).level, 1); }
  if (version >= 6) assert.equal(Gut.points(s.events).length, 1);
  if (version >= 7) assert.equal(Liver.liver(s.events, D).used, 2);
  if (version < Saved.VERSION) assert.equal(p.data.get(`${REAL}.v${version}`), raw); // the original stays
  s.save(s.events); assert.deepEqual(openStore().events, s.events); assert.equal(JSON.parse(p.data.get(REAL)).version, Saved.VERSION);
  assert.deepEqual(Saved.readBackup(JSON.stringify({ format: Saved.FORMAT, version, events: old }), PARTS).events, s.events);
});

// ---- damaged data and a full phone -----------------------------------------------------
const BROKEN = ['', '{', 'null', '[]', '{}', '{"version":8}', stored(8, {}), stored(8, [null]), stored(8, [{ type: 'mystery', date: D, at: 1 }]), stored(1, null), stored(4, [{ type: 'level', part: 'arms.left', level: 'red' }]), stored(8, everything()).slice(0, -40)];
test('damaged progress is noticed, never opened, and kept to be rescued', () => {
  for (const raw of BROKEN) {
    const p = phone({ [REAL]: raw }), s = openStore();
    assert.equal(s.damaged, true, raw.slice(0, 40)); assert.deepEqual(s.events, []);
    s.save(everything()); // carrying on must not wipe out the only copy
    assert.deepEqual(p.keys(`${REAL}.damaged-`).map((k) => p.data.get(k)), [raw]); assert.deepEqual(openStore().events, everything());
  }
});

test('opening the app again and again keeps one copy of damaged progress, not one for every time', async () => {
  const p = phone({ [REAL]: 'broken' });
  for (let i = 0; i < 3; i++) { openStore(); await new Promise((r) => setTimeout(r, 3)); }
  assert.equal(p.keys(`${REAL}.damaged-`).length, 1);
});

test('an upgrade on a full phone still opens the progress', () => {
  const raw = stored(7, from(7)), p = phone({ [REAL]: raw }, raw.length + REAL.length + 20), s = openStore();
  assert.equal(s.damaged, false); assert.deepEqual(s.events, from(7)); assert.equal(p.data.get(REAL), raw);
});

test('damaged progress on a full phone is not written over', () => {
  const raw = 'x'.repeat(5000), p = phone({ [REAL]: raw }, 5100), s = openStore();
  assert.equal(s.damaged, true); assert.throws(() => s.save([]), 'saving has to say that it did not work');
  assert.equal(p.data.get(REAL), raw);
});

test('when the phone is full, a change is refused and the old progress stays', () => {
  const before = Body.setLevel([], 'neck', 'red', D, T), raw = stored(Saved.VERSION, before), p = phone({ [REAL]: raw }, raw.length + REAL.length + 30), s = openStore();
  assert.throws(() => s.save(everything())); assert.deepEqual([s.events, s.real, openStore().events], [before, before, before]); assert.equal(p.data.get(REAL), raw);
});

test('something the next start could not read is refused, and what was there stays', () => {
  const before = everything(), raw = stored(Saved.VERSION, before), p = phone({ [REAL]: raw }), s = openStore();
  for (const bad of [null, [{}], [...before, before.find((e) => e.id === 's1')], [...before, { type: 'level', part: 'arms.left', level: 'red', date: D, at: T }]]) assert.throws(() => s.save(bad));
  assert.equal(p.data.get(REAL), raw); assert.deepEqual([s.events, s.real, openStore().events], [before, before, before]);
});

test('test mode never touches real progress, also when the phone is full or the test copy is damaged', () => {
  const real = everything(), raw = stored(Saved.VERSION, real), p = phone({ [REAL]: raw }), s = openStore();
  s.startTest(); s.setWeek(9); s.save([]); assert.equal(p.data.get(REAL), raw); assert.deepEqual([openStore().testing, openStore().week, openStore().events], [true, 9, []]);
  s.stopTest(); assert.deepEqual(s.events, real); assert.equal(p.data.get(REAL), raw);
  phone({ [REAL]: raw, [TEST]: 'broken' }); const t = openStore(); assert.deepEqual([t.testing, t.damaged], [false, false]); assert.deepEqual(t.events, real);
  phone({ [REAL]: raw }, raw.length + REAL.length + 50); const full = openStore(); assert.throws(() => full.startTest()); assert.equal(full.testing, false, 'test mode did not start, so entries still count');
});

// ---- backup files ------------------------------------------------------------------------
test('a damaged backup is refused with a sentence a person can read', () => {
  const wrap = (events, more = {}) => JSON.stringify({ format: Saved.FORMAT, version: Saved.VERSION, events, ...more });
  for (const bad of [...BROKEN, wrap([null]), wrap([{ type: 'level', part: 'arms.left', level: 'red', at: 1e300 }], { version: 1 }), wrap([], { version: Saved.VERSION + 1 }), wrap([], { version: '8' }), Saved.makeBackup(everything()).slice(0, 900)])
    assert.throws(() => Saved.readBackup(bad, PARTS), (e) => /^That (file|backup) /.test(e.message), bad.slice(0, 60));
  for (const savedAt of ['nonsense', 5e20, {}, undefined]) assert.equal(Saved.readBackup(wrap(everything(), { savedAt }), PARTS).savedAt, undefined, 'a date that cannot be shown is left out');
});

// ---- anything a person can enter must open again ---------------------------------------------
test('a year of random taps always gives progress that opens again', () => {
  let seed = 11; const r = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; }, of = (list) => list[r(list.length)];
  for (let round = 0; round < 40; round++) {
    let e = [];
    for (let i = 0; i < 120; i++) {
      const date = Log.addDays(Log.WEEK_ONE, i * 3), some = Log.addDays(Log.WEEK_ONE, r(i * 3 + 1)), at = T + i, s = of(SPORTS), all = Log.sessions(e);
      const cardio = { sport: s.id, minutes: 1 + r(1440), heartRate: r(2) ? 30 + r(211) : null, distance: r(2) ? Sports.toKm((1 + r(9000)) / 10, 'mi') / 2 : null, kind: s.kinds.length && r(2) ? of(s.kinds)[0] : null, notes: r(2) ? 'é💪'.repeat(r(400)) : '' };
      const taps = [
        () => Body.setLevel(e, of(PARTS), of(Body.LEVELS).id, date, at), () => Body.reinjure(e, of(PARTS), date, at), () => Body.undoReinjury(e, of(PARTS)), () => Log.addSession(e, { parts: [of(PARTS), of(PARTS)], date: some }, at), () => Log.addSession(e, { ...cardio, date: some }, at),
        () => (all.length ? Log.editSession(e, of(all).id, { parts: [], ...cardio, date: some }) : e), () => (all.length ? Log.editSession(e, of(all).id, { parts: ['neck'], sport: null, date: some }) : e), () => (all.length ? Log.deleteSession(e, of(all).id) : e),
        () => Gut.addPoint(e, some, of([...Gut.TAGS, undefined]), at), () => Brain.rateSleep(e, of([...Brain.RATINGS, null]), some, at), () => Lungs.setTarget(e, 1 + r(1440), date, at), () => Lungs.setFreeze(e, Boolean(r(2)), date, at),
        () => Liver.setLimit(e, 1 + r(999), date, at), () => Liver.addDrink(e, (1 + r(99)) / 2, some, at), () => Sports.setBelt(e, of(BELT_NAMES)[0], r(5), date, at), () => Sports.setUnit(e, of(['km', 'mi']), date, at),
        () => Heart.addFat(e, Object.keys(Heart.KINDS).filter((_, k) => k === i % 4 || r(2)), some, at), () => Heart.deleteFat(e, Heart.lastMeal(e)?.id), () => Kidneys.answerDay(e, of([true, false, null]), some, at), () => Kidneys.deleteSodium(e, Kidneys.lastEntry(e)?.id),
      ];
      e = of(taps)();
    }
    phone(); openStore().save(e); const again = openStore();
    assert.equal(again.damaged, false, `round ${round}`); assert.deepEqual(again.events, e); assert.deepEqual(standing(again.events), standing(e));
    assert.deepEqual(Saved.readBackup(Saved.makeBackup(e), PARTS).events, e);
  }
});
