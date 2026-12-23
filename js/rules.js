// The weekly rules. No screens and no storage in here, so every rule can be tested on its own.
//
// Progress is never stored as a number. The app stores a list of events ("level set", "session logged")
// and works out where every section stands by replaying the list. That makes undo exact: remove the event, replay.

export const WEEK_ONE = '2027-01-04'; // a Monday
export const HEAL = 24, EVOLVE = 24, TOTAL = HEAL + EVOLVE;

// `start` = healing steps already behind you when you begin at this level.
export const LEVELS = [
  { id: 'red', name: 'Very injured', start: 0, target: '2 to 3' },
  { id: 'orange', name: 'Weak', start: 12, target: '2 to 3' },
  { id: 'yellow', name: 'A bit tight', start: 18, target: '1' },
  { id: 'green', name: 'Good', start: 24, target: '1' },
];
export const levelById = (id) => LEVELS.find((l) => l.id === id);

// ---- weeks -------------------------------------------------------------

const DAY = 86400000;
const toDay = (date) => { const [y, m, d] = date.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
const fromDay = (day) => new Date(day * DAY).toISOString().slice(0, 10);

// The date on the wall where the phone is right now, as YYYY-MM-DD.
export function localDate(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}
// Week 1 is January 4-10, 2027. Earlier dates give 0 or less.
export const weekOf = (date) => Math.floor((toDay(date) - toDay(WEEK_ONE)) / 7) + 1;
export const weekStart = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7);
export const weekEnd = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7 + 6);
export const daysUntilStart = (date) => Math.max(0, toDay(WEEK_ONE) - toDay(date));

// ---- progress ----------------------------------------------------------

// One entry per part: { step, started, weeks: { weekNumber: sessionsThatWeek } }. A part with no level is absent.
// `started` turns true once a session has been logged since the level was last set.
export function replay(events) {
  const parts = {};
  const at = (part, step) => { parts[part] = { step, started: false, weeks: parts[part]?.weeks ?? {} }; };
  for (const e of events) {
    if (e.type === 'level') at(e.part, levelById(e.level).start);
    else if (e.type === 'reinjury') at(e.part, 0); // right back to injured bone, titanium included
    else if (e.type === 'jump') at(e.part, e.step);
    else if (e.type === 'session') {
      const week = weekOf(e.date);
      for (const part of e.parts) {
        const p = parts[part];
        if (!p) continue;
        const already = p.weeks[week] ?? 0;
        p.weeks[week] = already + 1;
        p.started = true;
        if (!already) p.step = Math.min(TOTAL, p.step + 1); // extra sessions shine, but only the first one earns the upgrade
      }
    }
  }
  return parts;
}

export const isHealing = (p) => p.step < HEAL;
export const sessionsIn = (p, week) => p?.weeks[week] ?? 0;

// Which level color a part is at today. It improves as the part heals.
export function levelOf(p) {
  if (!p) return null;
  return [...LEVELS].reverse().find((l) => p.step >= l.start).id;
}
export const targetOf = (p) => levelById(levelOf(p)).target;

// ---- changes (each returns a new list of events) -------------------------

// Before the first session, picking a level just moves the starting point.
// After that, picking a worse level means the part was reinjured, so it starts again from step 0.
export function isReinjury(events, part, level) {
  const p = replay(events)[part];
  return Boolean(p?.started) && levelById(level).start < levelById(levelOf(p)).start;
}
export const setLevel = (events, part, level, at = Date.now()) =>
  (isReinjury(events, part, level) ? reinjure(events, part, at) : [...events, { type: 'level', part, level, at }]);
export const reinjure = (events, part, at = Date.now()) => [...events, { type: 'reinjury', part, at }];
// A reinjury logged by mistake can be taken back until the next session for that part.
export function canUndoReinjury(events, part) {
  return events.findLast((e) => e.part === part || e.parts?.includes(part))?.type === 'reinjury';
}
export function undoReinjury(events, part) {
  const i = events.findLastIndex((e) => e.type === 'reinjury' && e.part === part);
  return canUndoReinjury(events, part) ? events.filter((_, k) => k !== i) : events;
}
export const jumpTo = (events, part, step, at = Date.now()) => [...events, { type: 'jump', part, step, at }];

export function logSession(events, parts, date, at = Date.now()) {
  if (weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  const known = replay(events), ready = [...new Set(parts)].filter((p) => known[p]);
  if (!ready.length) throw new Error('No section selected');
  return [...events, { type: 'session', parts: ready, date, at }];
}
export const lastSession = (events) => events.findLast((e) => e.type === 'session') ?? null;
export function undoLastSession(events) {
  const i = events.findLastIndex((e) => e.type === 'session');
  return i < 0 ? events : events.filter((_, k) => k !== i);
}

// What a session did to each part it covered.
export function compare(before, after, parts, week) {
  const a = replay(before), b = replay(after);
  return parts.filter((p) => b[p]).map((part) => ({
    part, from: a[part].step, to: b[part].step, earned: a[part].step !== b[part].step, sessions: sessionsIn(b[part], week),
  }));
}

// ---- backup --------------------------------------------------------------

export const FORMAT = 'body-app-backup';
export const makeBackup = (events, at = new Date()) => JSON.stringify({ format: FORMAT, version: 1, savedAt: at.toISOString(), events }, null, 1);

// Returns the events from a backup file, or throws with a message that can be shown on screen.
export function readBackup(text, knownParts) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (data?.format !== FORMAT || !Array.isArray(data.events)) throw new Error('That file is not a backup from this app.');
  if (data.version !== 1) throw new Error('That backup was made by a newer version of the app.');
  if (!validEvents(data.events, knownParts)) throw new Error('That backup is damaged, so nothing was changed.');
  return data;
}
export function validEvents(events, knownParts) {
  const part = (p) => knownParts.includes(p);
  const date = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(toDay(d)) && fromDay(toDay(d)) === d;
  return Array.isArray(events) && events.every((e) => e && (
    (e.type === 'level' && part(e.part) && levelById(e.level))
    || (e.type === 'reinjury' && part(e.part))
    || (e.type === 'jump' && part(e.part) && Number.isInteger(e.step) && e.step >= 0 && e.step <= TOTAL)
    || (e.type === 'session' && Array.isArray(e.parts) && e.parts.length > 0 && e.parts.every(part) && date(e.date) && weekOf(e.date) >= 1)));
}
