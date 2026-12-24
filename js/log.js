// Weeks, and the one list everything is worked out from. Shared by every area of the app.
//
// The list holds entries such as "level set" and "session logged". Progress is never stored as a number:
// each area reads the list and works out where it stands. That makes undo, edit and delete exact.
//
// A session: { type: 'session', id, date, at, parts, sport, minutes, heartRate, distance, kind, notes }
//   date       the day it happened, YYYY-MM-DD, as the calendar read where the phone was
//   at         when it was entered, in milliseconds
//   parts      body parts it covered, maybe none
//   sport      what kind of cardio it was, if any, with its minutes and, if entered, average heart rate,
//              distance in kilometers and kind of session (such as "long")
//   notes      anything you typed
// One workout is one entry, and every area reads what it needs from it.

export const WEEK_ONE = '2026-12-21'; // a Monday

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
// Week 1 is December 21-27, 2026. Earlier dates give 0 or less.
export const weekOf = (date) => Math.floor((toDay(date) - toDay(WEEK_ONE)) / 7) + 1;
export const weekStart = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7);
export const weekEnd = (week) => fromDay(toDay(WEEK_ONE) + (week - 1) * 7 + 6);
export const weekday = (date) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][(((toDay(date) - toDay(WEEK_ONE)) % 7) + 7) % 7];
export const daysUntilStart = (date) => Math.max(0, toDay(WEEK_ONE) - toDay(date));
export const daysBetween = (a, b) => toDay(b) - toDay(a);
export const addDays = (date, days) => fromDay(toDay(date) + days);

// ---- sessions (each change returns a new list) ---------------------------

const newId = (at) => `s${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
export const goodMinutes = (n) => whole(n, 1, 1440);
export const goodHeartRate = (n) => whole(n, 30, 240);
export const goodDistance = (n) => Number.isFinite(n) && n > 0 && n <= 2000;
export const NOTE_LENGTH = 500;

// Checks a session and keeps only the fields that belong to it.
function shape({ type = 'session', id, date, at, parts = [], sport, minutes, heartRate, distance, kind, notes }) {
  if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  if (!parts.length && !sport) throw new Error('Nothing selected');
  if (sport && !goodMinutes(minutes)) throw new Error('Minutes are missing');
  if (sport && heartRate != null && !goodHeartRate(heartRate)) throw new Error('That heart rate does not look right');
  if (sport && distance != null && !goodDistance(distance)) throw new Error('That distance does not look right');
  const cardio = sport ? { sport, minutes, ...(heartRate != null ? { heartRate } : {}), ...(distance != null ? { distance } : {}), ...(kind ? { kind } : {}) } : {}, text = notes?.trim().slice(0, NOTE_LENGTH);
  return { type, id, date, at, parts: [...new Set(parts)], ...cardio, ...(text ? { notes: text } : {}) };
}
export const addSession = (events, session, at = Date.now(), id = newId(at)) => [...events, shape({ ...session, at, id })];
export const editSession = (events, id, changes) => events.map((e) => (e.type === 'session' && e.id === id ? shape({ ...e, ...changes }) : e));
export const deleteSession = (events, id) => events.filter((e) => e.type !== 'session' || e.id !== id);

// Newest day first. On the same day, the one entered last comes first.
export const sessions = (events) => events.filter((e) => e.type === 'session').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
// The one entered most recently, whatever day it was for.
export const lastEntered = (events) => events.reduce((last, e) => (e.type === 'session' && (!last || e.at >= last.at) ? e : last), null);
