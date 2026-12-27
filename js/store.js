// Saves progress on this device. Test mode keeps its own separate copy, so real progress is never touched.
import { PARTS, FIRST_LEVELS } from '../data/sections.js';
import { localDate, weekStart, weekOf } from './log.js';
import { setLevel } from './body-rules.js';
import { VERSION, upgrade, valid } from './saved.js';

const REAL = 'body-app.progress', TEST = 'body-app.test', BACKED_UP = 'body-app.last-backup', SEEN = 'body-app.lungs-seen', KIDNEYS = 'body-app.kidneys-seen';

function read(key) {
  const raw = localStorage.getItem(key);
  if (raw == null) return null;
  let data, events;
  try { data = JSON.parse(raw); events = upgrade(data.events, data.version ?? 1); if (!valid(events, PARTS)) events = null; } catch { events = null; }
  if (!events) return { damaged: true, kept: rescue(key, raw), raw };
  const old = data.version ?? 1;
  if (old < VERSION && key === REAL) try { localStorage.setItem(`${key}.v${old}`, raw); } catch { /* the phone is full. The upgraded list holds everything, so the app can still open */ }
  return { ...data, events, split: old < 5 && events.some((e) => e.type === 'fresh') };
}
// Puts damaged data aside, once, so it could still be rescued. False if the phone is full.
function rescue(key, raw) {
  const name = `${key}.damaged-`;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(name) && localStorage.getItem(k) === raw) return true; }
  try { localStorage.setItem(`${name}${Date.now()}`, raw); return true; } catch { return false; }
}
const firstEvents = () => Object.entries(FIRST_LEVELS).reduce((e, [part, level]) => setLevel(e, part, level, localDate()), []);

export function openStore() {
  const saved = read(REAL), test = read(TEST);
  const real = saved && !saved.damaged ? saved.events : firstEvents();
  let only = saved?.damaged && !saved.kept ? saved.raw : null; // damaged progress that exists nowhere else yet
  return {
    damaged: Boolean(saved?.damaged),
    split: Boolean(saved?.split), // the body sections were just split up, which is worth saying once
    testing: Boolean(test && !test.damaged),
    week: test?.week ?? 1,
    real, events: test && !test.damaged ? test.events : real,

    // Keeps the upgraded list, so the upgrade happens only once. The original stays under its own name.
    keepUpgrade() { localStorage.setItem(REAL, JSON.stringify({ version: VERSION, events: this.real })); this.split = false; },

    // Throws if the phone refuses to save, so the caller can say so. Also refuses what the next start could not read.
    save(events) {
      if (!valid(events, PARTS)) throw new Error('This could not be opened again later');
      if (this.testing) localStorage.setItem(TEST, JSON.stringify({ version: VERSION, events, week: this.week }));
      else {
        if (only !== null) { if (!rescue(REAL, only)) throw new Error('There is no room to keep the damaged progress'); only = null; }
        localStorage.setItem(REAL, JSON.stringify({ version: VERSION, events })); this.real = events;
      }
      this.events = events;
    },
    startTest() { this.testing = true; this.week = Math.max(1, weekOf(localDate())); try { this.save(this.real); } catch (e) { this.testing = false; throw e; } },
    stopTest() { localStorage.removeItem(TEST); this.testing = false; this.events = this.real; },
    setWeek(week) { this.week = Math.max(1, week); this.save(this.events); },
    today() { return this.testing ? weekStart(this.week) : localDate(); },

    // The lung level shown last time, so a slip can be seen happening. Test mode forgets it.
    lungsSeen() { return this.testing ? this.testSeen ?? null : localStorage.getItem(SEEN) === null ? null : Number(localStorage.getItem(SEEN)); },
    noteLungsSeen(level) { if (this.testing) this.testSeen = level; else try { localStorage.setItem(SEEN, level); } catch { /* only a nicety */ } },

    // The same for the kidneys, so a level earned overnight can be shown.
    kidneysSeen() { return this.testing ? this.testKidneys ?? null : localStorage.getItem(KIDNEYS) === null ? null : Number(localStorage.getItem(KIDNEYS)); },
    noteKidneysSeen(level) { if (this.testing) this.testKidneys = level; else try { localStorage.setItem(KIDNEYS, level); } catch { /* only a nicety */ } },

    lastBackup: () => localStorage.getItem(BACKED_UP),
    noteBackup() { try { localStorage.setItem(BACKED_UP, localDate()); } catch { /* the file is safe, only its date is not shown */ } },
  };
}
