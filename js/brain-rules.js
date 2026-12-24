// The rules for the brain. Eight semesters, one region each. Like everywhere else, nothing is worked out in advance:
// the picture always follows from the list of entries.
//
//   Every result          grows the course's neurons by the same amount. The grade only sets how bright, which color and how fast.
//   First test            the branches grow
//   Second test           the wiring gets its insulation
//   Any test after that   one more small neuron
//   Every test in         the region of that semester lights up, and lightning links it to the other finished regions
//
// Entries of its own:
//   { type: 'course', id, semester, spot, name, kind, worst, best, date, at }   worst and best only for kind 'number'
//   { type: 'result', id, course, part, name, grade, date, at }                 no grade means: not in yet
// A grade keeps the kind it was entered as, so changing a course from letters to percent never loses an old result.
import { isDate } from './log.js';

export const SEMESTERS = 8, MOST = 12, NAME_LENGTH = 40;
export const KINDS = ['percent', 'letter', 'number', 'pass'];
export const LETTERS = { 'A+': 1, A: 0.95, 'A-': 0.86, 'B+': 0.77, B: 0.68, 'B-': 0.6, 'C+': 0.52, C: 0.44, 'C-': 0.37, 'D+': 0.3, D: 0.24, 'D-': 0.18, F: 0.05 };
const PARTS = ['branches', 'wiring', 'extra'];

const number = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 100000;
export const goodName = (n) => typeof n === 'string' && n.trim().length > 0 && n.length <= NAME_LENGTH;
export const goodScale = (worst, best) => number(worst) && number(best) && worst !== best;
export function goodGrade(g) {
  if (!g || typeof g !== 'object') return false;
  if (g.kind === 'percent') return number(g.value) && g.value >= 0 && g.value <= 120; // some courses give extra credit
  if (g.kind === 'letter') return Object.hasOwn(LETTERS, g.value);
  if (g.kind === 'number') return goodScale(g.worst, g.best) && number(g.value) && g.value >= Math.min(g.worst, g.best) && g.value <= Math.max(g.worst, g.best);
  return g.kind === 'pass';
}
// How strongly a result shines, 0 to 1. Pass has a style of its own and is never measured.
const curve = (part) => Math.max(0, Math.min(1, (part - 0.4) / 0.6));
export function shine(g) {
  if (!g) return null;
  if (g.kind === 'pass') return { pass: true, power: 0.85 };
  return { pass: false, power: g.kind === 'letter' ? LETTERS[g.value] : g.kind === 'percent' ? curve(g.value / 100) : curve((g.value - g.worst) / (g.best - g.worst)) };
}

export function brain(events) {
  const semesters = Array.from({ length: SEMESTERS }, (_, i) => ({ semester: i + 1, courses: [], results: 0, total: 0, complete: false })), byId = new Map();
  for (const e of events) if (e.type === 'course') { const c = { ...e, tests: [], results: 0, complete: false }; byId.set(e.id, c); semesters[e.semester - 1].courses.push(c); }
  for (const e of events) if (e.type === 'result' && byId.has(e.course)) byId.get(e.course).tests.push({ ...e, shine: shine(e.grade) });
  for (const s of semesters) {
    for (const c of s.courses) {
      c.tests.sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
      c.results = c.tests.filter((t) => t.grade).length; c.complete = c.tests.length > 0 && c.results === c.tests.length;
      s.results += c.results; s.total += c.tests.length;
    }
    s.complete = s.courses.length > 0 && s.courses.every((c) => c.complete);
  }
  return { semesters, finished: semesters.filter((s) => s.complete).map((s) => s.semester) };
}
export const courseIn = (events, id) => brain(events).semesters.flatMap((s) => s.courses).find((c) => c.id === id) ?? null;
// The semester to show first: the earliest one that is not finished yet.
export const openSemester = (events) => brain(events).semesters.find((s) => !s.complete)?.semester ?? SEMESTERS;
// How much of the whole brain has grown, 0 to 1.
export const grown = (events) => brain(events).semesters.reduce((sum, s) => sum + (s.complete ? 1 : s.total ? (s.results / s.total) * 0.9 : 0), 0) / SEMESTERS;

// ---- changes (each returns a new list) ------------------------------------

const newId = (kind, at) => `${kind}${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const freeSpot = (events, semester, not) => { const used = new Set(events.filter((e) => e.type === 'course' && e.semester === semester && e.id !== not).map((e) => e.spot)); let k = 0; while (used.has(k)) k++; return k; };
const scale = ({ kind, worst, best }) => (kind === 'number' ? { worst, best } : {});
function check({ name, kind, worst, best }) {
  if (!goodName(name)) throw new Error('Give it a name first.');
  if (!KINDS.includes(kind)) throw new Error('Choose how the results are reported.');
  if (kind === 'number' && !goodScale(worst, best)) throw new Error('Fill in the lowest and the highest result. They cannot be the same.');
}
export function addCourse(events, { semester, name, kind, worst, best }, date, at = Date.now(), id = newId('c', at)) {
  check({ name, kind, worst, best });
  if (events.filter((e) => e.type === 'course' && e.semester === semester).length >= MOST) throw new Error(`A semester can hold ${MOST} courses.`);
  const test = (part, title) => ({ type: 'result', id: `${id}-${part}`, course: id, part, name: title, date, at });
  return [...events, { type: 'course', id, semester, spot: freeSpot(events, semester), name: name.trim(), kind, ...scale({ kind, worst, best }), date, at }, test('branches', 'Midterm'), test('wiring', 'Final')];
}
export function editCourse(events, id, { semester, name, kind, worst, best }) {
  check({ name, kind, worst, best });
  return events.map((e) => {
    if (e.type !== 'course' || e.id !== id) return e;
    if (semester !== e.semester && events.filter((o) => o.type === 'course' && o.semester === semester).length >= MOST) throw new Error(`A semester can hold ${MOST} courses.`);
    const { worst: _, best: __, ...rest } = e;
    return { ...rest, semester, spot: semester === e.semester ? e.spot : freeSpot(events, semester, id), name: name.trim(), kind, ...scale({ kind, worst, best }) };
  });
}
export const deleteCourse = (events, id) => events.filter((e) => !(e.type === 'course' && e.id === id) && !(e.type === 'result' && e.course === id));

const goodTest = ({ name, grade }) => { if (!goodName(name)) throw new Error('Give it a name first.'); if (grade !== undefined && !goodGrade(grade)) throw new Error('That result does not fit. Check the number.'); };
export function addTest(events, course, { name, grade }, date, at = Date.now(), id = newId('r', at)) {
  goodTest({ name, grade });
  const mine = events.filter((e) => e.type === 'result' && e.course === course).map((e) => e.part);
  if (mine.length >= MOST) throw new Error(`A course can hold ${MOST} tests.`);
  const part = PARTS.find((p) => p === 'extra' || !mine.includes(p));
  return [...events, { type: 'result', id, course, part, name: name.trim(), ...(grade ? { grade } : {}), date, at }];
}
// grade: undefined takes the result out again.
export function editTest(events, id, { name, grade, date }) {
  goodTest({ name, grade });
  return events.map((e) => { if (e.type !== 'result' || e.id !== id) return e; const { grade: _, ...rest } = e; return { ...rest, name: name.trim(), date, ...(grade ? { grade } : {}) }; });
}
export const deleteTest = (events, id) => events.filter((e) => e.type !== 'result' || e.id !== id);

// What a change did, for the reveal: the region that just lit up, if there is one, and whether that was the last of the eight.
export function compareBrain(before, after) {
  const a = brain(before).finished, b = brain(after).finished, lit = b.find((s) => !a.includes(s)) ?? null;
  return { lit, all: lit !== null && b.length === SEMESTERS };
}

// What the brain can look like after `n` semesters, for the achievements: finished semesters as they are, the others invented.
// Only for looking at. Nothing of it is ever saved.
export function preview(events, n, date) {
  const mine = brain(events).semesters;
  return brain(samples([], n, date)).semesters.map((s, i) => (i < n && mine[i].complete ? mine[i] : s));
}

// ---- checking saved data -----------------------------------------------------

export const goodCourse = (e) => Number.isInteger(e.semester) && e.semester >= 1 && e.semester <= SEMESTERS && Number.isInteger(e.spot) && e.spot >= 0 && e.spot < MOST && goodName(e.name) && KINDS.includes(e.kind) && (e.kind !== 'number' || goodScale(e.worst, e.best));
export const goodResult = (e) => PARTS.includes(e.part) && goodName(e.name) && isDate(e.date) && (e.grade === undefined || goodGrade(e.grade));

// ---- test mode -----------------------------------------------------------------

// Fills the first semesters with invented courses and results, to see what the brain can become. For test mode and previews.
export function samples(events, semesters, date, seed = 1) {
  let list = events.filter((e) => e.type !== 'course' && e.type !== 'result');
  for (let s = 1; s <= semesters; s++) for (let c = 0; c < 5; c++) {
    const id = `sample-${s}-${c}`, pass = (s * 3 + c * 2 + seed) % 7 === 0, value = 62 + ((s * 37 + c * 23 + seed * 11) % 38);
    list = addCourse(list, { semester: s, name: `Sample course ${c + 1}`, kind: pass ? 'pass' : 'percent' }, date, s * 100 + c, id);
    for (const [part, name, more] of [['branches', 'Midterm', 0], ['wiring', 'Final', 5]]) list = editTest(list, `${id}-${part}`, { name, date, grade: pass ? { kind: 'pass' } : { kind: 'percent', value: Math.min(100, value + more) } });
  }
  return list;
}
