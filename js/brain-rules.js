// The rules for the brain. It grows with sleep, one answer a week. Like everywhere else, the step is never stored: it is worked
// out from the list of entries.
//
//   A good week    one new neuron, 48 in all. Six fill a region, and the region lights up
//   An okay week   nothing changes
//   A bad week     the newest neuron goes away
//   No answer      nothing changes, and nothing is lost
//
// Entries of its own: { type: 'sleep', rating, date, at }, where only the last one of a week counts,
// and { type: 'brain', step, date, at } which only test mode uses.
import { isDate, weekOf } from './log.js';

export const TOP = 48, SIZE = 6, REGIONS = TOP / SIZE; // SIZE: neurons in one region
export const RATINGS = ['good', 'okay', 'bad'];

export function brain(events, today) {
  const byWeek = new Map(), neurons = []; // neurons: the week each one grew in, or null when test mode made it
  for (const e of events) {
    if (e.type !== 'sleep' && e.type !== 'brain') continue;
    const w = Math.max(0, weekOf(e.date)); if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(e);
  }
  const last = Math.max(1, today ? weekOf(today) : 0, ...byWeek.keys()), weeks = [];
  for (let w = 0; w <= last; w++) {
    const list = byWeek.get(w) ?? [], counts = list.findLast((e) => e.type === 'sleep') ?? null, was = neurons.length;
    for (const e of list) {
      if (e.type === 'brain') { while (neurons.length > e.step) neurons.pop(); while (neurons.length < e.step) neurons.push(null); }
      else if (e === counts && e.rating === 'good' && neurons.length < TOP) neurons.push(w);
      else if (e === counts && e.rating === 'bad') neurons.pop();
    }
    if (w) weeks.push({ week: w, rating: counts?.rating ?? null, change: neurons.length - was, step: neurons.length });
  }
  const step = neurons.length;
  return { step, neurons, weeks, regions: regionsAt(step), finished: Array.from({ length: Math.floor(step / SIZE) }, (_, i) => i + 1) };
}
// The answer for a week, or null.
export const ratingOf = (events, week) => events.findLast((e) => e.type === 'sleep' && weekOf(e.date) === week)?.rating ?? null;

// ---- what the picture shows ------------------------------------------------------

// Every neuron has its own color and speed. This has no meaning, it only keeps the brain colorful.
const LOOKS = [0.96, 0.7, 0.88, 0.6, 1, 0.78];
const looks = (n) => { const region = Math.ceil(n / SIZE), spot = (n - 1) % SIZE; return spot === 5 && region % 2 === 0 ? { pass: true, power: 0.85 } : { pass: false, power: LOOKS[(spot + region) % LOOKS.length] }; };
// Neuron number n, 1 to 48. grow runs 0 to 1: first its branches spread, then its wire is insulated.
export function neuron(n, grow = 1) {
  const shine = looks(n), part = (name, k) => ({ part: name, shine: k > 0 ? shine : null, grow: Math.min(1, k) });
  return { id: n, region: Math.ceil(n / SIZE), spot: (n - 1) % SIZE, parts: [part('branches', grow * 2), part('wiring', grow * 2 - 1)] };
}
// The eight regions with a number of neurons. Between two whole numbers the next neuron is still growing.
export const regionsAt = (step) => Array.from({ length: REGIONS }, (_, i) => {
  const from = i * SIZE, neurons = []; for (let n = from + 1; n <= from + SIZE && n < step + 1; n++) neurons.push(neuron(n, Math.min(1, step - n + 1)));
  return { region: i + 1, neurons, complete: step >= from + SIZE };
});

// ---- changes (each returns a new list) ------------------------------------

// One answer for each week. A new one replaces the old one, and null takes it out.
export function rateSleep(events, rating, date, at = Date.now()) {
  const week = isDate(date) ? weekOf(date) : 0;
  if (week < 1) throw new Error('Week 1 has not started yet');
  if (ratingOf(events, week) === rating) return events;
  const rest = events.filter((e) => e.type !== 'sleep' || weekOf(e.date) !== week);
  return RATINGS.includes(rating) ? [...rest, { type: 'sleep', rating, date, at }] : rest;
}
export const jumpBrain = (events, step, date, at = Date.now()) => [...events, { type: 'brain', step, date, at }];

// What a change did, for the reveal.
export function compareBrain(before, after) {
  const from = brain(before).step, to = brain(after).step, whole = to > from && to % SIZE === 0;
  return { from, to, lit: whole ? to / SIZE : null, all: whole && to === TOP };
}

export const goodSleep = (e) => RATINGS.includes(e.rating) && weekOf(e.date) >= 1;
export const goodJump = (e) => Number.isInteger(e.step) && e.step >= 0 && e.step <= TOP;
