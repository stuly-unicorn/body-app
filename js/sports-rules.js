// The rules for the four sports. Levels are worked out week by week from the list of entries, like the lungs.
//
//   At least one session in a week   up one level, right away, once a week
//   A session in a week at the top   counts as an extra: something small that stays in the picture for good
//   A week without the sport         nothing at first, but dust and rust gather
//   After 4 whole empty weeks        down one level for each further empty week, never below 0
//   Frozen (illness or injury)       the week does not count as empty
//
// Entries of its own: { type: 'belt', color, stripes }, { type: 'unit', unit }, and { type: 'sport', sport, level },
// which only test mode uses.
import { weekOf } from './log.js';
import { lungs } from './lungs-rules.js';
import { CHARACTERS, sportById } from '../data/sports.js';

export const TOP = 24, REST = 4;
const sizeOf = (amount, sizes) => sizes.filter((s) => amount >= s).length; // 0 to 3

// Everything about one sport as of `today`.
export function sport(events, id, today, frozenWeeks = frozen(events, today)) {
  const now = weekOf(today), byWeek = new Map(), about = sportById(id);
  let level = 0, extra = 0, quiet = 0, km = 0, special = 0, sessions = 0, last = null;
  for (const e of events) {
    if (!(e.type === 'session' && e.sport === id) && !(e.type === 'sport' && e.sport === id)) continue;
    const w = Math.max(0, weekOf(e.date));
    if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(e);
    if (e.type !== 'session') continue;
    sessions += 1; km += e.distance ?? 0; if (about.parts && e.kind === about.parts.kind) special += 1;
    if (!last || e.date >= last.date) last = e;
  }
  for (const e of byWeek.get(0) ?? []) if (e.type === 'sport') level = e.level;
  let trained = false; const weeks = []; // the level at the end of each week
  for (let w = 1; w <= Math.max(1, now); w++) {
    let count = 0, before = 0, jumped = false;
    for (const e of byWeek.get(w) ?? []) if (e.type === 'session') count += 1; else { level = e.level; before = count; jumped = true; }
    trained = count > 0;
    if (count) { quiet = 0; if (!(jumped && before)) { if (level === TOP) extra += 1; else level += 1; } }
    else if (jumped) quiet = 0;
    else if (w < now && !frozenWeeks.has(w)) { quiet += 1; if (quiet > REST) level = Math.max(0, level - 1); }
    weeks.push(level);
  }
  return {
    level, extra, weeks, trained: now >= 1 && trained, quiet, sessions, km, last,
    dust: level && !trained ? Math.min(1, quiet / REST) : 0,
    tank: about.tank ? sizeOf(km, about.tank.sizes) : 0, parts: about.parts ? sizeOf(special, about.parts.sizes) : 0, special,
  };
}
export const frozen = (events, today) => new Set(lungs(events, today).weeks.filter((w) => w.frozen).map((w) => w.week));
export const allSports = (events, today) => { const cold = frozen(events, today); return Object.fromEntries(CHARACTERS.map((s) => [s.id, sport(events, s.id, today, cold)])); };

// ---- choices -------------------------------------------------------------

export function choices(events, usualUnit = 'km') {
  const belt = events.findLast((e) => e.type === 'belt'), unit = events.findLast((e) => e.type === 'unit');
  return { belt: belt?.color ?? 'white', stripes: belt?.stripes ?? 0, unit: unit?.unit ?? usualUnit };
}
export const setBelt = (events, color, stripes, date, at = Date.now()) => [...events, { type: 'belt', color, stripes, date, at }];
export const setUnit = (events, unit, date, at = Date.now()) => [...events, { type: 'unit', unit, date, at }];
export const jumpSport = (events, id, level, date, at = Date.now()) => [...events, { type: 'sport', sport: id, level, date, at }];

// Distances are always stored in kilometers.
const MILE = 1.609344;
export const toKm = (n, unit) => Math.round((unit === 'mi' ? n * MILE : n) * 1000) / 1000;
export const fromKm = (km, unit) => Math.round((unit === 'mi' ? km / MILE : km) * 100) / 100;
// What was typed, in kilometers. A distance that still reads as it was shown keeps its exact value, `was`, so editing something else never shifts it.
export const typedKm = (typed, unit, was) => (was !== undefined && fromKm(was, unit) === typed ? was : toKm(typed, unit));
