// The rules for the kidneys. They go up and down with the sodium of each day. The level is never stored: it is worked out from the entries.
//
//   Over 2,000 mg in a day    down one level right away, once for that day, and the count of good days starts again
//   2,000 mg or less          a good day, once the day is over, because more could still come
//   3 good days in a row      up one level, and the count starts again
//   A day without entries     changes nothing and does not break the row
//
// Level 0 is healthy, where everyone starts. -12 is the worst, 24 the best.
// Entries of its own: { type: 'sodium', id, date, at, mg } and { type: 'kidneys', level }, which only test mode uses.
import { isDate, weekOf } from './log.js';

export const LIMIT = 2000, ROW = 3, LOWEST = -12, TOP = 24;
const keep = (n) => Math.max(LOWEST, Math.min(TOP, n));

export function kidneys(events, today) {
  const days = new Map(), jumps = [];
  for (const e of events) {
    if (e.type === 'kidneys') jumps.push(e);
    if (e.type === 'sodium' && e.date <= today) days.set(e.date, (days.get(e.date) ?? 0) + e.mg);
  }
  // A jump sets the level at the start of its day, and what came before it no longer counts.
  const jump = jumps.findLast((e) => e.date <= today), changes = [];
  let level = jump?.level ?? 0, row = 0;
  for (const date of [...days.keys()].sort()) {
    if (jump && date < jump.date) continue;
    const mg = days.get(date), was = level;
    if (mg > LIMIT) { level = keep(level - 1); row = 0; } else if (date < today && ++row === ROW) { level = keep(level + 1); row = 0; }
    changes.push({ date, mg, over: mg > LIMIT, change: level - was, level });
  }
  const mg = days.get(today) ?? 0;
  return { level, row, mg, left: Math.max(0, LIMIT - mg), over: Math.max(0, mg - LIMIT), days: changes };
}


// ---- changes (each returns a new list) --------------------------------------
export const goodMg = (n) => Number.isInteger(n) && n >= 1 && n <= 20000;
export const goodLevel = (n) => Number.isInteger(n) && n >= LOWEST && n <= TOP;

export const sodiumOn = (events, date) => events.reduce((n, e) => n + (e.type === 'sodium' && e.date === date ? e.mg : 0), 0);
const newId = (at) => `k${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`, started = (date) => { if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet'); };
export function addSodium(events, mg, date, at = Date.now(), id = newId(at)) {
  started(date); if (!goodMg(mg)) throw new Error('That amount does not look right');
  return [...events, { type: 'sodium', id, date, at, mg }];
}
export const deleteSodium = (events, id) => events.filter((e) => e.type !== 'sodium' || e.id !== id);
export const jumpKidneys = (events, level, date, at = Date.now()) => [...events.filter((e) => e.type !== 'kidneys'), { type: 'kidneys', level: keep(level), date, at }];

// Newest day first. On the same day, the one entered last comes first.
export const entries = (events) => events.filter((e) => e.type === 'sodium').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
export const lastEntry = (events) => events.reduce((last, e) => (e.type === 'sodium' && (!last || e.at >= last.at) ? e : last), null);
