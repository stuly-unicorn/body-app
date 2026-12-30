// The connection to the workout app, through its private storage: the levels go out and finished workouts come in, both locked. Nothing happens before a code was pasted.
import { REPO, pathOf, workOf, readCode, lockUp, unlockWork } from './link-rules.js';
import { replay, levelOf } from './body-rules.js';
import { addSession, editSession, deleteSession, isDate, weekOf } from './log.js';

// Only the level color of each body part. No sessions, no dates, nothing about the organs.
export const levelsOf = (events) => Object.fromEntries(Object.entries(replay(events)).map(([part, p]) => [part, levelOf(p)]).sort(([a], [b]) => (a < b ? -1 : 1)));

// Turns workouts into sessions. got remembers each one, so nothing is logged twice and a session deleted here stays deleted.
// The workout app does not know left from right, so a part with two sides counts for both. Returns { events, got, parts, week } with what was new
export function receive(events, { sessions, gone }, got = {}) {
  const levels = replay(events), next = { ...got }, news = new Set(); let list = events, week = null;
  for (const w of Array.isArray(sessions) ? sessions : []) {
    if (typeof w?.id !== 'string' || !isDate(w.date) || !Number.isFinite(w.at) || !Array.isArray(w.parts)) continue;
    const id = `w-${w.id}`, sign = `${w.date} ${w.parts}`, there = list.some((e) => e.type === 'session' && e.id === id); if (next[w.id] === sign) continue;
    const parts = w.parts.flatMap((p) => [p, `${p}.left`, `${p}.right`]).filter((p) => levels[p]), notes = `Workout app: ${String(w.name ?? 'Workout')}`;
    if (there) list = parts.length && weekOf(w.date) >= 1 ? editSession(list, id, { parts, date: w.date }) : deleteSession(list, id);
    else if (!(w.id in next) && parts.length && weekOf(w.date) >= 1) { list = addSession(list, { parts, date: w.date, notes }, w.at, id); for (const p of parts) news.add(p); week = Math.max(week ?? 0, weekOf(w.date)); }
    next[w.id] = sign;
  }
  for (const id of Array.isArray(gone) ? gone : []) if (next[id] !== 'gone') { if (list.some((e) => e.id === `w-${id}`)) list = deleteSession(list, `w-${id}`); next[id] = 'gone'; }
  return { events: list, got: next, parts: [...news].filter((p) => list !== events), week };
}

const KEEP = 'body-app.link', DAY = 20 * 3600e3;
export const WHY = {
  code: 'This is not a complete code. Copy it again in the workout app.', offline: 'No internet right now. It is sent the next time you open the app online.',
  key: 'The key stopped working. Copy a new code in the workout app.', rights: 'This key is not allowed to save. Copy a new code in the workout app.', lost: 'The private storage was not found.',
  open: 'The storage is public, so nothing was sent. Make it private first.', wait: 'GitHub needs a short break. The app tries again later.', full: 'The phone has no room to remember the connection.', server: 'GitHub has a problem right now. The app tries again later.', work: 'Your workouts could not be read. Copy a new code in the workout app.',
};
const fail = (kind) => Object.assign(new Error(WHY[kind]), { kind });

// levels: gives the real levels, never the ones of test mode. changed: called when there is something new to show. work: gets the finished workouts
export function openLink({ levels, changed = () => {}, work = () => {}, storage = localStorage, api = 'https://api.github.com', now = Date.now }) {
  let cfg = null, running = null, again = false, look = false;
  try { cfg = JSON.parse(storage.getItem(KEEP)); } catch { /* damaged: connect again */ }
  const keep = () => { try { storage.setItem(KEEP, JSON.stringify(cfg)); } catch { throw fail('full'); } };

  async function call(c, method, path, body) {
    let r, data;
    try {
      r = await fetch(`${api}/repos/${REPO}${path}`, { method, cache: 'no-store', signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
      data = r.ok ? await r.json() : null;
    } catch { throw fail('offline'); }
    if (r.ok) return data;
    const limit = r.headers.get('x-ratelimit-remaining') === '0' || r.headers.get('retry-after');
    throw fail(r.status === 401 ? 'key' : r.status === 429 || (r.status === 403 && limit) ? 'wait' : r.status === 403 ? 'rights' : r.status === 404 ? 'lost' : r.status === 409 || r.status === 422 ? 'clash' : 'server');
  }
  const there = async (c, path = pathOf(c.who)) => { try { return (await call(c, 'GET', `/contents/${path}`)).sha; } catch (e) { if (e.kind === 'lost') return null; throw e; } };

  // The finished workouts, when the file is new or not taken in yet
  async function fetchWork(c) {
    let f; try { f = await call(c, 'GET', `/contents/${workOf(c.who)}`); } catch (e) { if (e.kind === 'lost') return; throw e; }
    if (f.sha === c.read) return; let w; try { w = await unlockWork(atob(f.content.replace(/\s/g, '')), c.lock); } catch { throw fail('work'); } if (cfg === c) work(w, f.sha);
  }
  // One file, replaced each time. If the workout app saves something in the same second, it tries again
  async function put(c) {
    for (let go = 0; ; go++) {
      const text = JSON.stringify(levels()), at = now(), sha = await there(c), content = btoa(await lockUp(JSON.parse(text), c.lock, at));
      try { const done = await call(c, 'PUT', `/contents/${pathOf(c.who)}`, { message: 'levels', content, ...(sha && { sha }) }); return { text, at, sha: done.content.sha }; }
      catch (e) { if (e.kind !== 'clash') throw e; if (go >= 4) throw fail('server'); await new Promise((r) => setTimeout(r, 150 + 350 * Math.random())); }
    }
  }
  async function run() {
    const mine = cfg;
    try {
      do {
        again = false; const check = look; look = false;
        const due = mine.sent?.text !== JSON.stringify(levels()) || now() - mine.sent.at > DAY || (check && await there(mine) !== mine.sent.sha);
        if (due) { const sent = await put(mine); if (cfg !== mine) return; mine.sent = sent; }
        if (check) await fetchWork(mine);
        if (cfg !== mine) return; mine.trouble = null; keep();
      } while (again);
    } catch (e) { if (cfg === mine) { mine.trouble = e.kind ?? 'server'; try { keep(); } catch { /* shown below all the same */ } } }
  }

  const link = {
    get on() { return Boolean(cfg); }, get sentAt() { return cfg?.sent?.at ?? null; }, get trouble() { return cfg?.trouble ? WHY[cfg.trouble] ?? WHY.server : ''; },
    // Sends what is new. check: also look whether the file is still there. Never throws, so logging is never in its way
    sync(check = false) {
      if (!cfg) return Promise.resolve();
      look ||= check;
      if (running) { again = true; return running; }
      return (running = run().finally(() => { running = null; changed(); }));
    },
    // What was logged from the workout app. sha: the file that is done with
    get got() { return cfg?.got ?? {}; },
    keepGot(got, sha) { if (cfg) { cfg.got = got; cfg.read = sha; try { keep(); } catch { /* the sessions have their own ids, so nothing is logged twice */ } } },
    forgetGot() { if (cfg) { delete cfg.got; delete cfg.read; keep(); } },
    // Checks everything before the code is kept
    async connect(text) {
      const c = readCode(text); if (!c) throw fail('code');
      if ((await call(c, 'GET', '')).private !== true) throw fail('open');
      const sent = await put(c), old = cfg; cfg = { ...c, sent, trouble: null, ...(old?.lock === c.lock && { got: old.got }) };
      try { keep(); } catch (e) { cfg = old; throw e; }
      changed();
    },
    // Forgets the keys and takes both files out of the storage. gone: false if that could not be done now
    async disconnect() {
      const c = cfg; cfg = null; storage.removeItem(KEEP); await running;
      let gone = true; try { for (const path of [pathOf(c.who), workOf(c.who)]) for (let go = 0; go < 4; go++) { const sha = await there(c, path); if (!sha) break; try { await call(c, 'DELETE', `/contents/${path}`, { message: 'levels', sha }); break; } catch (e) { if (e.kind !== 'clash' || go === 3) throw e; } } } catch { gone = false; }
      changed(); return gone;
    },
  };
  return link;
}
