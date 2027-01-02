// The shape of saved progress and backup files: checking them, and bringing older ones up to date.
//
// Version 1: sessions had no id, and only sessions had a date.
// Version 2: every session has an id, and every entry has a date.
// Version 3: sessions can hold cardio, and the lungs have entries of their own. Version 2 data needs no changes.
// Version 4: distance, kind and notes on sessions, belt and distance unit. Version 3 data needs no changes.
// Version 5: 16 body sections instead of 12. Arms, thighs, hips and ankles were split, and each new part keeps
//            everything the old section had. A "fresh" entry says which parts may still pick their level freely.
// Version 6: points for the gut, courses and results for the brain. Version 5 data needs no changes.
// Version 7: drinks, the yearly limit and the size of a standard drink for the liver. Version 6 data needs no changes.
// Version 8: the brain grows with sleep. Courses and results from before stay in the list, but nothing uses them.
// Version 9: sodium for the kidneys. Version 8 data needs no changes.
// Version 10: fatty and processed food for the heart. Version 9 data needs no changes.
// Version 11: one answer a day for sodium instead of amounts. Amounts from before stay and still count. Version 10 data needs no changes.
import { isDate, weekOf, localDate, WEEK_ONE, goodMinutes, goodHeartRate, goodDistance, NOTE_LENGTH } from './log.js';
import { levelById, TOTAL } from './body-rules.js';
import { TOP } from './lungs-rules.js';
import { TAGS, TOP as CITY } from './gut-rules.js';
import { goodSleep, goodJump } from './brain-rules.js';
import { goodCourse, goodResult } from './old-grades.js';
import { goodAmount, goodLimit, goodYear, STANDARDS } from './liver-rules.js';
import { goodSodium, goodLevel } from './kidneys-rules.js';
import { goodKinds, goodPoints } from './heart-rules.js';
import { SPORTS, CHARACTERS, BELT_NAMES, sportById } from '../data/sports.js';
import { SPLIT, FRESH } from '../data/sections.js';

export const VERSION = 11, FORMAT = 'body-app-backup';

export function upgrade(events, version) {
  if (version < 2) events = addDates(events);
  return version < 5 ? splitSections(events) : events;
}
function addDates(events) {
  return events.map((e, i) => {
    if (!e || typeof e !== 'object') return e;
    const at = Number.isFinite(e.at) ? e.at : 0, date = e.date ?? (at ? localDate(new Date(at)) : WEEK_ONE);
    return e.type === 'session' ? { ...e, id: e.id ?? `v1-${i}`, date, at } : { ...e, date, at };
  });
}

// "arms.left" becomes "biceps.left" and "elbows.left". A part that was never split stays as it is.
const splitPart = (part) => { const [id, side] = String(part).split('.'); return (SPLIT[id] ?? [id]).map((n) => (side ? `${n}.${side}` : n)); };
function splitSections(events) {
  const out = events.flatMap((e) => (!e || typeof e !== 'object' ? [e] : typeof e.part === 'string' ? splitPart(e.part).map((part) => ({ ...e, part })) : Array.isArray(e.parts) ? [{ ...e, parts: e.parts.flatMap(splitPart) }] : [e]));
  const parts = [...new Set(out.map((e) => e?.part).filter((p) => p && FRESH.includes(p.split('.')[0])))], last = events.findLast((e) => e && isDate(e.date));
  return parts.length ? [...out, { type: 'fresh', parts, date: last.date, at: Number.isFinite(last.at) ? last.at : 0 }] : out;
}

const cardio = (e) => SPORTS.some((s) => s.id === e.sport) && goodMinutes(e.minutes) && (e.heartRate === undefined || goodHeartRate(e.heartRate))
  && (e.distance === undefined || goodDistance(e.distance)) && (e.kind === undefined || sportById(e.sport).kinds.some(([k]) => k === e.kind));
const note = (n) => n === undefined || (typeof n === 'string' && n.length <= NOTE_LENGTH);
export function valid(events, knownParts) {
  if (!Array.isArray(events)) return false;
  const part = (p) => knownParts.includes(p), ids = new Set(), courses = new Set(events.filter((e) => e?.type === 'course').map((e) => e.id));
  return events.every((e) => e && isDate(e.date) && Number.isFinite(e.at) && (
    (e.type === 'level' && part(e.part) && levelById(e.level))
    || (e.type === 'reinjury' && part(e.part))
    || (e.type === 'fresh' && Array.isArray(e.parts) && e.parts.every(part))
    || (e.type === 'jump' && part(e.part) && Number.isInteger(e.step) && e.step >= 0 && e.step <= TOTAL)
    || (e.type === 'session' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && Array.isArray(e.parts) && e.parts.every(part) && weekOf(e.date) >= 1 && note(e.notes) && (e.sport ? cardio(e) : e.parts.length > 0))
    || (e.type === 'point' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && weekOf(e.date) >= 1 && (e.tag === undefined || TAGS.includes(e.tag)))
    || (e.type === 'course' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && goodCourse(e))
    || (e.type === 'result' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && courses.has(e.course) && goodResult(e))
    || (e.type === 'sleep' && goodSleep(e))
    || (e.type === 'brain' && goodJump(e))
    || (e.type === 'drink' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && weekOf(e.date) >= 1 && goodAmount(e.amount))
    || (e.type === 'fat' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && weekOf(e.date) >= 1 && goodKinds(e.kinds))
    || (e.type === 'plaque' && goodPoints(e.points))
    || (e.type === 'limit' && goodLimit(e.amount) && goodYear(e.year))
    || (e.type === 'standard' && STANDARDS.includes(e.grams))
    || (e.type === 'sodium' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && weekOf(e.date) >= 1 && goodSodium(e))
    || (e.type === 'kidneys' && goodLevel(e.level))
    || (e.type === 'gut' && Number.isInteger(e.step) && e.step >= 0 && e.step <= CITY)
    || (e.type === 'target' && goodMinutes(e.minutes))
    || (e.type === 'freeze' && typeof e.on === 'boolean')
    || (e.type === 'zones' && goodHeartRate(e.easy) && goodHeartRate(e.hard) && e.easy < e.hard)
    || (e.type === 'belt' && BELT_NAMES.some(([b]) => b === e.color) && [0, 1, 2, 3, 4].includes(e.stripes))
    || (e.type === 'unit' && ['km', 'mi'].includes(e.unit))
    || (e.type === 'sport' && CHARACTERS.some((s) => s.id === e.sport) && Number.isInteger(e.level) && e.level >= 0 && e.level <= TOP)
    || (e.type === 'lungs' && Number.isInteger(e.level) && e.level >= 0 && e.level <= TOP)));
}

export const makeBackup = (events, at = new Date()) => JSON.stringify({ format: FORMAT, version: VERSION, savedAt: at.toISOString(), events }, null, 1);

// Returns { savedAt, events } from a backup file, or throws with a message that can be shown on screen.
export function readBackup(text, knownParts) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (data?.format !== FORMAT || !Array.isArray(data.events)) throw new Error('That file is not a backup from this app.');
  if (!Number.isInteger(data.version) || data.version < 1 || data.version > VERSION) throw new Error('That backup was made by a newer version of the app.');
  let events = null;
  try { events = upgrade(data.events, data.version); } catch { /* handled below */ }
  if (!valid(events, knownParts)) throw new Error('That backup is damaged, so nothing was changed.');
  return { savedAt: typeof data.savedAt === 'string' && Number.isFinite(Date.parse(data.savedAt)) ? data.savedAt : undefined, events };
}
