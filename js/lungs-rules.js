// The rules for the lungs. Like the body, the level is never stored: it is worked out from the list of entries,
// week by week up to today. So weeks that end while the app is closed count just the same.
//
//   Reached the weekly minutes   up one level, right away, once a week
//   Some cardio                  stays
//   One week without cardio      stays
//   Every further one in a row   down one level once the week is over, never below 0. Any cardio ends the row
//   Reached it at the top        counts as an extra: something small that stays in the picture for good
//   Frozen (illness or injury)   never down, and an empty frozen week neither counts toward the row nor ends it
//
// Entries of its own: { type: 'target', minutes }, { type: 'freeze', on }, { type: 'zones', easy, hard },
// and { type: 'lungs', level } which only test mode uses. All have a date.
import { weekOf } from './log.js';

export const TOP = 24, REST = 1; // REST: empty weeks in a row that cost nothing
export const DEFAULTS = { target: 150, easy: 130, hard: 155 };

// `today` decides which week is still open.
export function lungs(events, today) {
  const now = weekOf(today), byWeek = new Map(), zones = { easy: DEFAULTS.easy, hard: DEFAULTS.hard };
  let target = DEFAULTS.target, frozen = false, level = 0, extra = 0, quiet = 0; // quiet: whole weeks in a row without cardio
  for (const e of events) {
    if (e.type === 'zones') Object.assign(zones, { easy: e.easy, hard: e.hard });
    else if (e.type === 'target' || e.type === 'freeze' || e.type === 'lungs' || (e.type === 'session' && e.sport)) {
      const w = weekOf(e.date);
      if (w < 1) { if (e.type === 'target') target = e.minutes; if (e.type === 'freeze') frozen = e.on; if (e.type === 'lungs') level = e.level; continue; } // set before week 1
      if (!byWeek.has(w)) byWeek.set(w, []);
      byWeek.get(w).push(e);
    }
  }
  const weeks = [];
  for (let w = 1; w <= Math.max(1, now); w++) {
    let goal = target, cold = frozen, minutes = 0, before = 0, jumped = false;
    for (const e of byWeek.get(w) ?? []) {
      // A lower target counts at once. A higher one starts next week, so it never takes back a level already reached.
      if (e.type === 'target') { target = e.minutes; goal = Math.min(goal, target); }
      if (e.type === 'freeze') { frozen = e.on; cold ||= e.on; }
      if (e.type === 'session') minutes += e.minutes;
      if (e.type === 'lungs') { level = e.level; before = minutes; jumped = true; }
    }
    const reached = minutes >= goal, was = level;
    if (reached && !(jumped && before >= goal)) { if (level === TOP) extra += 1; else level += 1; }
    if (minutes || jumped) quiet = 0;
    else if (w < now && !cold) { quiet += 1; if (quiet > REST) level = Math.max(0, level - 1); }
    weeks.push({ week: w, minutes, goal, reached, frozen: cold, change: level - was, level });
  }
  const open = weeks.at(-1), latest = (byWeek.get(now) ?? []).filter((e) => e.type === 'session').reduce((a, b) => (!a || b.date > a.date || (b.date === a.date && b.at >= a.at) ? b : a), null);
  return { level, extra, minutes: now < 1 ? 0 : open.minutes, goal: open.goal, quiet, target, reached: now >= 1 && open.reached, frozen, zones, weeks, last: weeks.at(-2) ?? null, air: airOf(latest?.heartRate, zones) };
}
// The color of the breath: blue after an easy session, orange after a hard one, pale in between or when no heart rate was entered.
export const airOf = (heartRate, { easy, hard }) => (!heartRate ? 'calm' : heartRate <= easy ? 'easy' : heartRate >= hard ? 'hard' : 'calm');

export const setTarget = (events, minutes, date, at = Date.now()) => [...events, { type: 'target', minutes, date, at }];
export const setFreeze = (events, on, date, at = Date.now()) => [...events, { type: 'freeze', on, date, at }];
export const setZones = (events, easy, hard, date, at = Date.now()) => [...events, { type: 'zones', easy, hard, date, at }];
export const jumpLungs = (events, level, date, at = Date.now()) => [...events, { type: 'lungs', level, date, at }];

// What a cardio session did, for the reveal. `week` is the week the session belongs to.
export function compareLungs(before, after, today, week) {
  const a = lungs(before, today), b = lungs(after, today), of = (s) => s.weeks.find((w) => w.week === week);
  return { from: a.level, to: b.level, extra: b.extra, earned: b.level > a.level, had: of(a).minutes, minutes: of(b).minutes, goal: of(b).goal, reached: of(b).reached };
}
