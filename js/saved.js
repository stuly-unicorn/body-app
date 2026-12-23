// The shape of saved progress and backup files: checking them, and bringing older ones up to date.
//
// Version 1: sessions had no id, and only sessions had a date.
// Version 2: every session has an id, and every entry has a date.
// Version 3: sessions can hold cardio, and the lungs have entries of their own. Version 2 data needs no changes.
import { isDate, weekOf, localDate, WEEK_ONE, goodMinutes, goodHeartRate } from './log.js';
import { levelById, TOTAL } from './body-rules.js';
import { TOP } from './lungs-rules.js';
import { SPORTS } from '../data/sports.js';

export const VERSION = 3, FORMAT = 'body-app-backup';

export function upgrade(events, version) {
  if (version >= 2) return events;
  return events.map((e, i) => {
    if (!e || typeof e !== 'object') return e;
    const at = Number.isFinite(e.at) ? e.at : 0, date = e.date ?? (at ? localDate(new Date(at)) : WEEK_ONE);
    return e.type === 'session' ? { ...e, id: e.id ?? `v1-${i}`, date, at } : { ...e, date, at };
  });
}

const cardio = (e) => SPORTS.some((s) => s.id === e.sport) && goodMinutes(e.minutes) && (e.heartRate === undefined || goodHeartRate(e.heartRate));
export function valid(events, knownParts) {
  const part = (p) => knownParts.includes(p), ids = new Set();
  return Array.isArray(events) && events.every((e) => e && isDate(e.date) && Number.isFinite(e.at) && (
    (e.type === 'level' && part(e.part) && levelById(e.level))
    || (e.type === 'reinjury' && part(e.part))
    || (e.type === 'jump' && part(e.part) && Number.isInteger(e.step) && e.step >= 0 && e.step <= TOTAL)
    || (e.type === 'session' && typeof e.id === 'string' && !ids.has(e.id) && ids.add(e.id) && Array.isArray(e.parts) && e.parts.every(part) && weekOf(e.date) >= 1 && (e.sport ? cardio(e) : e.parts.length > 0))
    || (e.type === 'target' && goodMinutes(e.minutes))
    || (e.type === 'freeze' && typeof e.on === 'boolean')
    || (e.type === 'zones' && goodHeartRate(e.easy) && goodHeartRate(e.hard) && e.easy < e.hard)
    || (e.type === 'lungs' && Number.isInteger(e.level) && e.level >= 0 && e.level <= TOP)));
}

export const makeBackup = (events, at = new Date()) => JSON.stringify({ format: FORMAT, version: VERSION, savedAt: at.toISOString(), events }, null, 1);

// Returns { savedAt, events } from a backup file, or throws with a message that can be shown on screen.
export function readBackup(text, knownParts) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not a backup from this app.'); }
  if (data?.format !== FORMAT || !Array.isArray(data.events)) throw new Error('That file is not a backup from this app.');
  if (![1, 2, 3].includes(data.version)) throw new Error('That backup was made by a newer version of the app.');
  const events = upgrade(data.events, data.version);
  if (!valid(events, knownParts)) throw new Error('That backup is damaged, so nothing was changed.');
  return { savedAt: data.savedAt, events };
}
