// Sends the locked levels to the private storage of the workout app. Nothing is sent before a code was pasted.
import { REPO, pathOf, readCode, lockUp } from './link-rules.js';
import { replay, levelOf } from './body-rules.js';

// Only the level color of each body part. No sessions, no dates, nothing about the organs.
export const levelsOf = (events) => Object.fromEntries(Object.entries(replay(events)).map(([part, p]) => [part, levelOf(p)]).sort(([a], [b]) => (a < b ? -1 : 1)));

const KEEP = 'body-app.link', DAY = 20 * 3600e3;
export const WHY = {
  code: 'This is not a complete code. Copy it again in the workout app.', offline: 'No internet right now. It is sent the next time you open the app online.',
  key: 'The key stopped working. Copy a new code in the workout app.', rights: 'This key is not allowed to save. Copy a new code in the workout app.', lost: 'The private storage was not found.',
  open: 'The storage is public, so nothing was sent. Make it private first.', wait: 'GitHub needs a short break. The app tries again later.', full: 'The phone has no room to remember the connection.', server: 'GitHub has a problem right now. The app tries again later.',
};
const fail = (kind) => Object.assign(new Error(WHY[kind]), { kind });

// levels: gives the real levels, never the ones of test mode. changed: called when there is something new to show
export function openLink({ levels, changed = () => {}, storage = localStorage, api = 'https://api.github.com', now = Date.now }) {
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
  const there = async (c) => { try { return (await call(c, 'GET', `/contents/${pathOf(c.who)}`)).sha; } catch (e) { if (e.kind === 'lost') return null; throw e; } };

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
    // Checks everything before the code is kept
    async connect(text) {
      const c = readCode(text); if (!c) throw fail('code');
      if ((await call(c, 'GET', '')).private !== true) throw fail('open');
      const sent = await put(c), old = cfg; cfg = { ...c, sent, trouble: null };
      try { keep(); } catch (e) { cfg = old; throw e; }
      changed();
    },
    // Forgets the keys and takes the levels out of the storage. gone: false if that could not be done now
    async disconnect() {
      const c = cfg; cfg = null; storage.removeItem(KEEP); await running;
      let gone = true; try { for (let go = 0; go < 4; go++) { const sha = await there(c); if (!sha) break; try { await call(c, 'DELETE', `/contents/${pathOf(c.who)}`, { message: 'levels', sha }); break; } catch (e) { if (e.kind !== 'clash' || go === 3) throw e; } } } catch { gone = false; }
      changed(); return gone;
    },
  };
  return link;
}
