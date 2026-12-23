// Saves progress on this device. Test mode keeps its own separate copy, so real progress is never touched.
import { PARTS, FIRST_LEVELS } from '../data/sections.js';
import { localDate, weekStart, weekOf } from './log.js';
import { setLevel } from './body-rules.js';
import { VERSION, upgrade, valid } from './saved.js';

const REAL = 'body-app.progress', TEST = 'body-app.test', BACKED_UP = 'body-app.last-backup', SEEN = 'body-app.lungs-seen';

function read(key) {
  const raw = localStorage.getItem(key);
  if (raw == null) return null;
  try {
    const data = JSON.parse(raw), old = data.version ?? 1, events = upgrade(data.events, old);
    if (valid(events, PARTS)) {
      if (old < VERSION && key === REAL) localStorage.setItem(`${key}.v${old}`, raw); // keep the original, untouched
      return { ...data, events, split: old < 5 && events.some((e) => e.type === 'fresh') };
    }
  } catch { /* handled below */ }
  localStorage.setItem(`${key}.damaged-${Date.now()}`, raw); // keep it, so it could still be rescued
  return { damaged: true };
}
const firstEvents = () => Object.entries(FIRST_LEVELS).reduce((e, [part, level]) => setLevel(e, part, level, localDate()), []);

export function openStore() {
  const saved = read(REAL), test = read(TEST);
  const real = saved && !saved.damaged ? saved.events : firstEvents();
  return {
    damaged: Boolean(saved?.damaged),
    split: Boolean(saved?.split), // the body sections were just split up, which is worth saying once
    testing: Boolean(test && !test.damaged),
    week: test?.week ?? 1,
    real, events: test && !test.damaged ? test.events : real,

    // Keeps the upgraded list, so the upgrade happens only once. The original stays under its own name.
    keepUpgrade() { localStorage.setItem(REAL, JSON.stringify({ version: VERSION, events: this.real })); this.split = false; },

    // Throws if the phone refuses to save, so the caller can say so.
    save(events) {
      if (this.testing) localStorage.setItem(TEST, JSON.stringify({ version: VERSION, events, week: this.week }));
      else { localStorage.setItem(REAL, JSON.stringify({ version: VERSION, events })); this.real = events; }
      this.events = events;
    },
    startTest() { this.testing = true; this.week = Math.max(1, weekOf(localDate())); this.save(this.real); },
    stopTest() { localStorage.removeItem(TEST); this.testing = false; this.events = this.real; },
    setWeek(week) { this.week = Math.max(1, week); this.save(this.events); },
    today() { return this.testing ? weekStart(this.week) : localDate(); },

    // The lung level shown last time, so a slip can be seen happening. Test mode forgets it.
    lungsSeen() { return this.testing ? this.testSeen ?? null : localStorage.getItem(SEEN) === null ? null : Number(localStorage.getItem(SEEN)); },
    noteLungsSeen(level) { if (this.testing) this.testSeen = level; else try { localStorage.setItem(SEEN, level); } catch { /* only a nicety */ } },

    lastBackup: () => localStorage.getItem(BACKED_UP),
    noteBackup: () => localStorage.setItem(BACKED_UP, localDate()),
  };
}
