// Weeks, and the one list everything is worked out from. Shared by every area of the app.
//
// The list holds entries such as "level set" and "session logged". Progress is never stored as a number:
// each area reads the list and works out where it stands. That makes undo, edit and delete exact.
//
// A session: { type: 'session', id, date, at, parts }
//   date   the day it happened, YYYY-MM-DD, as the calendar read where the phone was
//   at     when it was entered, in milliseconds
//   parts  body parts it covered
// Later areas add their own fields to the same entry (sport, minutes, heartRate), so one workout is logged once.

export const WEEK_ONE = '2027-01-04'; // a Monday

// ---- weeks -------------------------------------------------------------

const DAY = 86400000;
const toDay = (date) => { const [y, m, d] = date.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
const fromDay = (day) => new Date(day * DAY).toISOString().slice(0, 10);

// The date on the wall where the phone is right now, as YYYY-MM-DD.
export function localDate(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}
export const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(toDay(d)) && fromDay(toDay(d)) === d;
// Week 1 is January 4-10, 2027. Earlier dates give 0 or less.
export const weekOf = (date) => Math.floor((toDay(date) - toDay(WEEK_ONE)) / 7) + 1;
export const weekStart = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7);
export const weekEnd = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7 + 6);
export const weekday = (date) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][(((toDay(date) - toDay(WEEK_ONE)) % 7) + 7) % 7];
export const daysUntilStart = (date) => Math.max(0, toDay(WEEK_ONE) - toDay(date));

// ---- sessions (each change returns a new list) ---------------------------

const newId = (at) => `s${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
function check({ parts, date }) {
  if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  if (!parts?.length) throw new Error('No section selected');
}
export function addSession(events, { parts, date }, at = Date.now(), id = newId(at)) {
  check({ parts, date });
  return [...events, { type: 'session', id, date, at, parts: [...new Set(parts)] }];
}
export function editSession(events, id, changes) {
  return events.map((e) => {
    if (e.type !== 'session' || e.id !== id) return e;
    const next = { ...e, ...changes, parts: [...new Set(changes.parts ?? e.parts)] };
    check(next);
    return next;
  });
}
export const deleteSession = (events, id) => events.filter((e) => e.type !== 'session' || e.id !== id);

// Newest day first. On the same day, the one entered last comes first.
export const sessions = (events) => events.filter((e) => e.type === 'session').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
// The one entered most recently, whatever day it was for.
export const lastEntered = (events) => events.reduce((last, e) => (e.type === 'session' && (!last || e.at >= last.at) ? e : last), null);
