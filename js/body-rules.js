// The rules for the body: healing, titanium, levels and reinjuries. No screens and no storage in here,
// so every rule can be tested on its own.
import { weekOf } from './log.js';

export const HEAL = 24, EVOLVE = 24, TOTAL = HEAL + EVOLVE;

// `start` = healing steps already behind you when you begin at this level.
export const LEVELS = [
  { id: 'red', name: 'Very injured', start: 0, target: '2 to 3' },
  { id: 'orange', name: 'Weak', start: 12, target: '2 to 3' },
  { id: 'yellow', name: 'A bit tight', start: 18, target: '1' },
  { id: 'green', name: 'Good', start: 24, target: '1' },
];
export const levelById = (id) => LEVELS.find((l) => l.id === id);

// One entry per part: { step, started, hurt, weeks: { weekNumber: sessionsThatWeek } }. A part with no level is absent.
//   started  a session has been logged since the level was last set
//   hurt     the day of the last reinjury, if any
//   fresh    split off from an older section, and not trained since. Its level can be picked freely, and this week's upgrade stays
export function replay(events) {
  const parts = {}, early = {}; // early: sessions listed before the part got its first level (possible after an edit)
  const place = (part, step, hurt = parts[part]?.hurt ?? null, fresh = false) => { parts[part] = { step, started: false, hurt, fresh, weeks: parts[part]?.weeks ?? {} }; };
  const count = (p, date) => {
    const week = weekOf(date), already = p.weeks[week] ?? 0;
    p.weeks[week] = already + 1;
    if (p.hurt && date < p.hurt) return; // entered late: it happened before the reinjury, which wiped it out
    p.started = true; p.fresh = false;
    if (!already) p.step = Math.min(TOTAL, p.step + 1); // extra sessions shine, but only the first one earns the upgrade
  };
  for (const e of events) {
    if (e.type === 'level') {
      const old = parts[e.part], earned = old?.fresh ? sessionsIn(old, weekOf(e.date)) > 0 : false;
      place(e.part, levelById(e.level).start + (earned ? 1 : 0), old?.hurt ?? null, Boolean(old?.fresh));
      for (const date of early[e.part] ?? []) count(parts[e.part], date);
      delete early[e.part];
    } else if (e.type === 'reinjury') place(e.part, 0, e.date); // right back to injured bone, titanium included
    else if (e.type === 'fresh') { for (const p of e.parts) if (parts[p]) Object.assign(parts[p], { fresh: true, started: false }); }
    else if (e.type === 'jump') place(e.part, e.step);
    else if (e.type === 'session') for (const part of e.parts ?? []) {
      if (parts[part]) count(parts[part], e.date); else (early[part] ??= []).push(e.date);
    }
  }
  return parts;
}

export const isHealing = (p) => p.step < HEAL;
export const sessionsIn = (p, week) => p?.weeks[week] ?? 0;

// Which level color a part is at today. It improves as the part heals.
export function levelOf(p) {
  if (!p) return null;
  return [...LEVELS].reverse().find((l) => p.step >= l.start).id;
}
export const targetOf = (p) => levelById(levelOf(p)).target;

// ---- changes (each returns a new list). `date` is today. -------------------

// Before the first session, picking a level just moves the starting point.
// After that, picking a worse level means the part was reinjured, so it starts again from step 0.
export function isReinjury(events, part, level) {
  const p = replay(events)[part];
  return Boolean(p?.started) && levelById(level).start < levelById(levelOf(p)).start;
}
export const setLevel = (events, part, level, date, at = Date.now()) =>
  (isReinjury(events, part, level) ? reinjure(events, part, date, at) : [...events, { type: 'level', part, level, date, at }]);
export const reinjure = (events, part, date, at = Date.now()) => [...events, { type: 'reinjury', part, date, at }];
export const jumpTo = (events, part, step, date, at = Date.now()) => [...events, { type: 'jump', part, step, date, at }];

// A reinjury logged by mistake can be taken back until the next session for that part.
export function canUndoReinjury(events, part) {
  return events.findLast((e) => e.type !== 'fresh' && (e.part === part || e.parts?.includes(part)))?.type === 'reinjury';
}
export function undoReinjury(events, part) {
  const i = events.findLastIndex((e) => e.type === 'reinjury' && e.part === part);
  return canUndoReinjury(events, part) ? events.filter((_, k) => k !== i) : events;
}

// What a session did to each part it covered.
export function compare(before, after, parts, week) {
  const a = replay(before), b = replay(after);
  return parts.filter((p) => a[p] && b[p]).map((part) => ({
    part, from: a[part].step, to: b[part].step, earned: a[part].step !== b[part].step, sessions: sessionsIn(b[part], week),
  }));
}
