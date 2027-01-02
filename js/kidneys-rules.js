// The rules for the kidneys. One answer for each day: was it 2,000 mg of sodium or less? The level is never stored: it is worked out from the entries.
//
//   More than 2,000 mg        down one level, and the count of good days starts again
//   2,000 mg or less          a good day
//   3 good days in a row      up one level, and the count starts again
//   A day without an answer   changes nothing and does not break the row
//
// Level 0 is healthy, where everyone starts. -12 is the worst, 24 the best.
// Entries of its own: { type: 'sodium', id, date, at, ok } with ok true for 2,000 mg or less, and { type: 'kidneys', level }, which only test mode uses.
// Until January 2027 sodium was added up in mg: { type: 'sodium', id, date, at, mg }. Those days still count as they did: over the limit at once,
// under it when the day is over. An answer for the same day goes before them.
import { isDate, weekOf } from './log.js';

export const LIMIT = 2000, ROW = 3, LOWEST = -12, TOP = 24;
const keep = (n) => Math.max(LOWEST, Math.min(TOP, n));

// Every day with an entry: its answer, or null while old amounts are still under the limit today.
function answers(events, today) {
  const days = new Map();
  for (const e of events) if (e.type === 'sodium' && e.date <= today) { const d = days.get(e.date) ?? { mg: 0, said: null }; if (e.mg === undefined) d.said = e.ok; else d.mg += e.mg; days.set(e.date, d); }
  return new Map([...days].map(([date, { mg, said }]) => [date, said ?? (mg > LIMIT ? false : date < today ? true : null)]));
}
export function kidneys(events, today) {
  const days = answers(events, today), jumps = events.filter((e) => e.type === 'kidneys');
  // A jump sets the level at the start of its day, and what came before it no longer counts.
  const jump = jumps.findLast((e) => e.date <= today), changes = [];
  let level = jump?.level ?? 0, row = 0;
  for (const date of [...days.keys()].sort()) {
    if (jump && date < jump.date) continue;
    const ok = days.get(date), was = level;
    if (ok === false) { level = keep(level - 1); row = 0; } else if (ok && ++row === ROW) { level = keep(level + 1); row = 0; }
    changes.push({ date, ok, change: level - was, level });
  }
  return { level, row, today: days.get(today) ?? null, days: changes, answers: days };
}

// ---- changes (each returns a new list) --------------------------------------
export const goodMg = (n) => Number.isInteger(n) && n >= 1 && n <= 20000;
export const goodLevel = (n) => Number.isInteger(n) && n >= LOWEST && n <= TOP;

// What was answered for a day, without the old amounts. null: nothing.
export const saidOn = (events, date) => events.findLast((e) => e.type === 'sodium' && e.date === date && e.mg === undefined)?.ok ?? null;
const newId = (at) => `k${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`, started = (date) => { if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet'); };
// ok: true for 2,000 mg or less, false for more, null takes the answer back. A new answer replaces the old one.
export function answerDay(events, ok, date, at = Date.now(), id = newId(at)) {
  started(date); if (ok !== null && typeof ok !== 'boolean') throw new Error('That answer does not look right');
  const rest = events.filter((e) => e.type !== 'sodium' || e.date !== date || e.mg !== undefined);
  return ok === null ? rest : [...rest, { type: 'sodium', id, date, at, ok }];
}
export const goodSodium = (e) => (e.mg === undefined ? typeof e.ok === 'boolean' : goodMg(e.mg) && e.ok === undefined);
export const deleteSodium = (events, id) => events.filter((e) => e.type !== 'sodium' || e.id !== id);
export const jumpKidneys = (events, level, date, at = Date.now()) => [...events.filter((e) => e.type !== 'kidneys'), { type: 'kidneys', level: keep(level), date, at }];

// Newest day first. On the same day, the one entered last comes first.
export const entries = (events) => events.filter((e) => e.type === 'sodium').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
export const lastEntry = (events) => events.reduce((last, e) => (e.type === 'sodium' && (!last || e.at >= last.at) ? e : last), null);
