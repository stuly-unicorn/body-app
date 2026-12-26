// The weekly check-in: a quick yes for everything you were happy with this week. No screens in here.
//
//   A yes for a body section   one session, for the sides that have none that week yet
//   A yes for the gut          enough points to reach the week's goal
//   How you slept              one answer for the week, which grows or shrinks the brain
//   No answer means no         nothing is saved, and nothing is lost
//
// It writes ordinary sessions and points, so upgrades, undo, editing and backups work as they always do.
import { addSession, weekOf, weekEnd, weekday } from './log.js';
import { replay, sessionsIn } from './body-rules.js';
import { addPoint, pointsIn, GOAL } from './gut-rules.js';
import { rateSleep, RATINGS } from './brain-rules.js';

// The week to ask about: on Monday and Tuesday the one that just ended, in case Sunday was missed.
export const usualWeek = (today) => Math.max(Math.min(1, weekOf(today)), weekOf(today) - (['Monday', 'Tuesday'].includes(weekday(today)) ? 1 : 0));
// The day the answers are saved under: today, or the Sunday of an earlier week.
export const dayFor = (week, today) => (week >= weekOf(today) ? today : weekEnd(week));

// What is still open that week, from a list of parts.
export function openParts(events, parts, week) {
  const now = replay(events);
  return parts.filter((p) => now[p] && !sessionsIn(now[p], week));
}
export const gutLeft = (events, week) => Math.max(0, GOAL - pointsIn(events, week).length);

// Returns the new list. Anything already done that week is left alone, so checking in twice changes nothing.
export function checkIn(events, { parts = [], gut = false, sleep = null, week }, today, at = Date.now()) {
  const date = dayFor(week, today), body = openParts(events, parts, week);
  let after = body.length ? addSession(events, { parts: body, date }, at) : events;
  if (gut) for (let i = gutLeft(events, week); i > 0; i--) after = addPoint(after, date, undefined, at);
  return RATINGS.includes(sleep) ? rateSleep(after, sleep, date, at) : after;
}
