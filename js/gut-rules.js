// The rules for the gut. Like everywhere else, the step is never stored: it is worked out from the list of entries.
//
//   3 points in a week     up one step, right away, once a week, 48 steps in all (1 to 24 heal, 25 to 48 build the city)
//   Fewer than 3 points    nothing happens, and nothing is lost
//   More than 3 points     more microbes to look at, but no extra step
//
// Entries of its own: { type: 'point', id, date, at, tag } where the tag is optional,
// and { type: 'gut', step } which only test mode uses.
import { isDate, weekOf } from './log.js';

export const GOAL = 3, HEAL = 24, TOP = 48;
export const TAGS = ['fermented', 'fiber', 'new'];

export function gut(events, today) {
  const now = weekOf(today), byWeek = new Map(); let step = 0;
  for (const e of events) {
    if (e.type !== 'point' && e.type !== 'gut') continue;
    const w = weekOf(e.date); if (w < 1) { if (e.type === 'gut') step = e.step; continue; }
    if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(e);
  }
  const weeks = [];
  for (let w = 1; w <= Math.max(1, now); w++) {
    let before = 0, jumped = false; const points = [], was = step;
    for (const e of byWeek.get(w) ?? []) if (e.type === 'point') points.push(e); else { step = e.step; before = points.length; jumped = true; }
    if (points.length >= GOAL && !(jumped && before >= GOAL)) step = Math.min(TOP, step + 1);
    weeks.push({ week: w, points, reached: points.length >= GOAL, change: step - was, step });
  }
  const open = weeks.at(-1);
  return { step, points: now < 1 ? [] : open.points, reached: now >= 1 && open.reached, weeks };
}
export const pointsIn = (events, week) => events.filter((e) => e.type === 'point' && weekOf(e.date) === week);

// ---- changes (each returns a new list) ------------------------------------

const newId = (at) => `p${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export function addPoint(events, date, tag, at = Date.now(), id = newId(at)) {
  if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  return [...events, { type: 'point', id, date, at, ...(TAGS.includes(tag) ? { tag } : {}) }];
}
export const tagPoint = (events, id, tag) => events.map((e) => { if (e.type !== 'point' || e.id !== id) return e; const { tag: _, ...rest } = e; return TAGS.includes(tag) ? { ...rest, tag } : rest; });
export const deletePoint = (events, id) => events.filter((e) => e.type !== 'point' || e.id !== id);
export const jumpGut = (events, step, date, at = Date.now()) => [...events, { type: 'gut', step, date, at }];

// Newest day first. On the same day, the one entered last comes first.
export const points = (events) => events.filter((e) => e.type === 'point').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
// The one entered most recently, whatever day it was for.
export const lastPoint = (events) => events.reduce((last, e) => (e.type === 'point' && (!last || e.at >= last.at) ? e : last), null);

// What a change did, for the reveal.
export function compareGut(before, after, today) {
  const from = gut(before, today).step, to = gut(after, today).step;
  return { from, to, earned: to > from };
}
