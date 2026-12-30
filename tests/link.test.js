// The connection to the workout app: only levels go out, locked, and logging never waits for it.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { makeCode, readCode, newLock, lockUp, unlock, lockWork } from '../js/link-rules.js';
import { openLink, levelsOf, receive } from '../js/link.js';
import { setLevel, reinjure, replay } from '../js/body-rules.js';
import { deleteSession } from '../js/log.js';

const D = '2026-12-28', cfg = () => ({ token: 'github_pat_' + 'x'.repeat(40), lock: newLock(), who: 'a' }), real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; });
const phone = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
// a pretend GitHub with one file
function github(o = {}) {
  const g = { file: null, sha: 0, puts: 0, online: true, isPrivate: true, clash: 0, bad: false, ...o };
  globalThis.fetch = async (url, { method, body, headers }) => {
    if (!g.online) throw new TypeError('offline');
    const say = (status, x = {}) => new Response(JSON.stringify(x), { status }), b = body && JSON.parse(body);
    assert.match(headers.Authorization, /^Bearer github_pat_/); assert.ok(url.startsWith('https://api.github.com/repos/stuly-unicorn/workout-feed'));
    if (g.bad) return say(401);
    if (url.endsWith('workout-feed')) return say(200, { private: g.isPrivate });
    if (url.endsWith('/contents/train/a.json')) { if (method === 'DELETE') { g.work = null; return say(200); } assert.equal(method, 'GET'); return g.work ? say(200, { sha: g.work, content: btoa(g.work).replace(/(.{60})/g, '$1\n') }) : say(404); }
    assert.ok(url.endsWith('/contents/body/a.json'));
    if (method === 'GET') return g.file ? say(200, { sha: `s${g.sha}` }) : say(404);
    if (g.clash-- > 0 || (g.file ? b.sha !== `s${g.sha}` : b.sha)) return say(409);
    if (method === 'DELETE') { g.file = null; return say(200); }
    await g.slow?.(); g.file = atob(b.content); g.sha++; g.puts++; return say(200, { content: { sha: `s${g.sha}` } });
  };
  return g;
}

test('only the level of each part is shared', () => {
  const e = [...setLevel(setLevel([], 'neck', 'yellow', D), 'knees.left', 'orange', D), { type: 'drink', date: D, n: 3 }, { type: 'session', parts: ['neck'], date: D }];
  assert.deepEqual(levelsOf(e), { 'knees.left': 'orange', neck: 'yellow' }); assert.equal(levelsOf(reinjure(e, 'neck', D)).neck, 'red');
});
test('the code survives a message around it and line breaks, and a cut code is refused', () => {
  const c = cfg(), code = makeCode(c); assert.deepEqual(readCode(code), c); assert.deepEqual(readCode(` ${code.slice(0, 50)}\n${code.slice(50)} `), c);
  for (const bad of ['', 'hello', code.slice(0, -20), makeCode({ ...c, token: 'x' }), makeCode({ ...c, lock: 'abc' })]) assert.equal(readCode(bad), null);
});
test('the file is unreadable without the second key, and always equally long', async () => {
  const lock = newLock(), a = await lockUp({ neck: 'red' }, lock, 5), b = await lockUp({}, lock, 5);
  assert.ok(!/neck|red|levels/.test(a)); assert.equal(a.length, b.length); assert.deepEqual(await unlock(a, lock), { v: 1, at: 5, levels: { neck: 'red' } });
  await assert.rejects(unlock(a, newLock())); const x = JSON.parse(a); x.data = (x.data[0] === 'A' ? 'B' : 'A') + x.data.slice(1); await assert.rejects(unlock(JSON.stringify(x), lock));
});
test('sends when a level changes, and not when nothing changed', async () => {
  const g = github(), c = cfg(), storage = phone(); let levels = { neck: 'red' }, t = 1000; const l = openLink({ levels: () => levels, storage, now: () => t });
  await l.sync(); assert.equal(g.puts, 0); await l.connect(makeCode(c)); assert.equal(g.puts, 1); await l.sync(); await l.sync(true); assert.equal(g.puts, 1);
  levels = { neck: 'orange' }; await l.sync(); assert.equal(g.puts, 2); assert.deepEqual((await unlock(g.file, c.lock)).levels, levels);
  t += 21 * 3600e3; await l.sync(); assert.equal(g.puts, 3); // once a day, so the date stays fresh
  g.file = null; await openLink({ levels: () => levels, storage, now: () => t }).sync(true); assert.equal(g.puts, 4); // it got lost
});
test('offline changes go out later, and a clash is tried again', async () => {
  const g = github(), c = cfg(); let levels = { neck: 'red' }; const storage = phone(), l = openLink({ levels: () => levels, storage }); await l.connect(makeCode(c));
  g.online = false; levels = { neck: 'yellow' }; await l.sync(); assert.match(l.trouble, /No internet/);
  g.online = true; g.clash = 2; const later = openLink({ levels: () => levels, storage }); await later.sync(true); assert.equal(later.trouble, ''); assert.equal((await unlock(g.file, c.lock)).levels.neck, 'yellow');
});
test('a change while it is sending is not forgotten', async () => {
  const g = github(), c = cfg(); let levels = { neck: 'red' }; const l = openLink({ levels: () => levels, storage: phone() }); await l.connect(makeCode(c));
  levels = { neck: 'orange' }; g.slow = async () => { g.slow = null; levels = { neck: 'green' }; l.sync(); }; await l.sync(); assert.equal((await unlock(g.file, c.lock)).levels.neck, 'green');
});
test('a public storage or a dead key is refused, and nothing is kept', async () => {
  for (const [o, why] of [[{ isPrivate: false }, 'open'], [{ bad: true }, 'key']]) { const g = github(o), l = openLink({ levels: () => ({}), storage: phone() }); await assert.rejects(l.connect(makeCode(cfg())), { kind: why }); assert.equal(l.on, false); assert.equal(g.puts, 0); }
});
test('disconnecting removes the file and the keys', async () => {
  const g = github(), storage = phone(), l = openLink({ levels: () => ({ neck: 'red' }), storage }); await l.connect(makeCode(cfg())); assert.equal(await l.disconnect(), true); assert.equal(g.file, null); assert.equal(storage.getItem('body-app.link'), null); await l.sync(true); assert.equal(g.puts, 1);
});

const body = () => ['neck:yellow', 'knees.left:orange', 'knees.right:orange', 'upperBack:green'].reduce((e, x) => setLevel(e, ...x.split(':'), D), []), one = { id: 'x1', date: '2026-12-29', at: 5e12, parts: ['knees', 'upperBack', 'chest'], name: 'Leg day' };
test('a finished workout becomes one session, for both sides, and never twice', () => {
  const e = body(), r = receive(e, { sessions: [one], gone: [] }), s = r.events.at(-1); assert.deepEqual([s.id, s.date, s.notes, s.parts], ['w-x1', '2026-12-29', 'Workout app: Leg day', ['knees.left', 'knees.right', 'upperBack']]); assert.deepEqual([r.parts, r.week], [s.parts, 2]);
  assert.equal(replay(r.events)['knees.left'].step, replay(e)['knees.left'].step + 1);
  for (const got of [r.got, {}]) { const again = receive(r.events, { sessions: [one], gone: [] }, got); assert.equal(again.events.length, r.events.length); assert.deepEqual(again.parts, []); }
  assert.equal(receive(r.events, { sessions: [one], gone: [] }, r.got).events, r.events);
});
test('a session deleted here stays deleted, an edited workout follows, and a deleted workout goes', () => {
  const r = receive(body(), { sessions: [one], gone: [] }), mine = deleteSession(r.events, 'w-x1'); assert.equal(receive(mine, { sessions: [one], gone: [] }, r.got).events, mine); assert.equal(receive(mine, { sessions: [{ ...one, parts: ['neck'] }], gone: [] }, r.got).events, mine);
  const e = receive(r.events, { sessions: [{ ...one, parts: ['neck'] }], gone: [] }, r.got); assert.deepEqual(e.events.at(-1).parts, ['neck']); assert.deepEqual(e.parts, []);
  const g = receive(e.events, { sessions: [], gone: ['x1', 'never'] }, e.got); assert.deepEqual(g.events, body().map((x, i) => ({ ...x, at: g.events[i].at }))); assert.equal(receive(g.events, { sessions: [], gone: ['x1'] }, g.got).events, g.events);
});
test('damaged or useless workouts change nothing', () => {
  const e = body(); for (const s of [null, {}, { ...one, date: 'x' }, { ...one, parts: ['chest'] }, { ...one, parts: [] }, { ...one, date: '2026-12-01' }, { ...one, parts: 'neck' }]) assert.equal(receive(e, { sessions: [s], gone: null }).events, e); assert.equal(receive(e, {}).events, e);
});
test('new workouts are fetched when the app opens, once, and leave with the connection', async () => {
  const g = github(), c = cfg(), seen = []; g.work = await lockWork({ sessions: [one], gone: [] }, c.lock); const l = openLink({ levels: () => ({}), storage: phone(), work: (w, sha) => { seen.push(w.sessions[0].id); l.keepGot({ x1: 's' }, sha); } }); await l.connect(makeCode(c));
  await l.sync(true); await l.sync(true); assert.deepEqual(seen, ['x1']); assert.deepEqual(l.got, { x1: 's' }); g.work = await lockWork({ sessions: [], gone: [] }, newLock()); await l.sync(true); assert.match(l.trouble, /could not be read/); await l.disconnect(); assert.equal(g.work, null); assert.equal(g.file, null);
});
