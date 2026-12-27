// The rules for the heart. Fatty and processed food builds up plaque in one coronary artery. How much is never stored: it is worked out from the entries.
//
//   Every entry            adds a point for each kind of food that was in it, and two for trans fat
//   A whole week without   takes some away again, once the week is over: 3 points while the plaque is soft, 1 when it has a hard core
//   105 points             the cap over the plaque tears, and a clot closes the artery. It cannot get worse than that
//
// The order of the steps is the real one, only much faster: a real artery takes decades. Early fat can go away again, hard plaque barely does.
// Entries of its own: { type: 'fat', id, date, at, kinds } and { type: 'plaque', points }, which only test mode uses.
import { isDate, weekOf } from './log.js';

export const KINDS = { saturated: 1, trans: 2, processed: 1, cholesterol: 1 }; // points for each
export const STEP = 15, SOFT = 3 * STEP, FULL = 7 * STEP, STAGE_COUNT = 9; // SOFT: up to here it is only loose fat
export const pointsOf = (kinds) => kinds.reduce((n, k) => n + KINDS[k], 0);

// 0 clean, 1 to 7 for every 15 points, 8 closed.
export const stageAt = (points) => (points <= 0 ? 0 : points >= FULL ? 8 : Math.min(7, Math.floor(points / STEP) + 1));

export function heart(events, today) {
  const now = weekOf(today), byWeek = new Map(); let points = 0, healed = 0, last = null;
  for (const e of events) {
    if ((e.type !== 'fat' && e.type !== 'plaque') || e.date > today) continue;
    const w = Math.max(1, weekOf(e.date)); if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(e); if (e.type === 'fat' && (!last || e.date > last)) last = e.date;
  }
  for (let w = 1; w <= now; w++) {
    const list = byWeek.get(w) ?? [];
    for (const e of list) points = e.type === 'plaque' ? e.points : Math.min(FULL, points + pointsOf(e.kinds));
    if (!list.length && w < now && points) { const less = Math.min(points, points > SOFT ? 1 : 3); points -= less; healed += less; }
  }
  const mine = byWeek.get(now) ?? [];
  return { points, part: points / FULL, stage: stageAt(points), healed, last, entries: events.filter((e) => e.type === 'fat').length, week: mine.filter((e) => e.type === 'fat').length, next: points >= FULL ? 0 : (Math.floor(points / STEP) + 1) * STEP - points };
}

// ---- changes (each returns a new list) --------------------------------------
export const goodKinds = (k) => Array.isArray(k) && k.length > 0 && new Set(k).size === k.length && k.every((x) => typeof x === 'string' && Object.hasOwn(KINDS, x));
export const goodPoints = (n) => Number.isInteger(n) && n >= 0 && n <= FULL;

const newId = (at) => `h${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export function addFat(events, kinds, date, at = Date.now(), id = newId(at)) {
  if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  if (!goodKinds(kinds)) throw new Error('Pick what was in it first');
  return [...events, { type: 'fat', id, date, at, kinds: Object.keys(KINDS).filter((k) => kinds.includes(k)) }];
}
export const deleteFat = (events, id) => events.filter((e) => e.type !== 'fat' || e.id !== id);
export const jumpHeart = (events, points, date, at = Date.now()) => [...events, { type: 'plaque', points: Math.max(0, Math.min(FULL, points)), date, at }];

// Newest day first. On the same day, the one entered last comes first.
export const meals = (events) => events.filter((e) => e.type === 'fat').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
export const lastMeal = (events) => events.reduce((last, e) => (e.type === 'fat' && (!last || e.at >= last.at) ? e : last), null);
