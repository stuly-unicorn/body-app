// The rules for the liver. It works the other way around: every year starts with a perfect liver, and every drink darkens a
// little of it. How dark is never stored: it is this year's drinks against this year's limit.
//
//   A drink             adds its size in standard drinks
//   Days without one    give nothing back, they only make the clean blood flow brighter
//   January 1           a new, untouched liver. The first year also includes the last days of December 2026
//   Changing the limit  free until the first drink of the year. After that a lower one counts at once, and a higher one waits
//                       for the next year, so the limit really is a limit. A limit set today can still be corrected today
//
// Entries of its own: { type: 'drink', id, date, at, amount }, { type: 'limit', amount, year } where `year` is the first year it
// is for, and { type: 'standard', grams }, the size of a standard drink, which differs from country to country.
import { isDate, weekOf, daysBetween, addDays, WEEK_ONE } from './log.js';

export const FIRST = 2027, STAGE_COUNT = 8, OVER = STAGE_COUNT + 1;
export const STANDARDS = [13.45, 14, 8, 10]; // grams of alcohol: Canada, United States, United Kingdom, Australia and many others
const tenth = (n) => Math.round(n * 10) / 10;

export const yearOf = (date) => Math.max(FIRST, Number(date.slice(0, 4)));
export const yearStart = (year) => (year <= FIRST ? WEEK_ONE : `${year}-01-01`);
export const yearEnd = (year) => `${year}-12-31`;

// The most recent decision that covers the year wins.
export const limitOf = (events, year) => events.findLast((e) => e.type === 'limit' && e.year <= year)?.amount ?? null;
export const drinksIn = (events, year) => events.filter((e) => e.type === 'drink' && yearOf(e.date) === year);
const sum = (drinks) => tenth(drinks.reduce((n, d) => n + d.amount, 0));

// 0 untouched, 1 to 8 for every eighth of the limit, 9 past the limit.
export const stageAt = (part) => (part <= 0 ? 0 : part > 1 ? OVER : Math.max(1, Math.ceil(part * STAGE_COUNT - 1e-9)));

// The same for one cell, from its harm of 0 to 4: 0 healthy, then one name for each step, 5 when nothing is left.
export const cellStageAt = (v) => (v <= 0.02 ? 0 : v >= 3.9 ? 5 : Math.min(4, Math.floor(v) + 1));

export function liver(events, today) {
  const year = yearOf(today), start = yearStart(year), days = daysBetween(start, yearEnd(year)) + 1, gone = Math.max(0, daysBetween(start, today) + 1);
  const limit = limitOf(events, year), next = limitOf(events, year + 1), mine = drinksIn(events, year).filter((d) => d.date <= today), used = sum(mine), part = limit ? used / limit : 0;
  const dates = [...new Set(mine.map((d) => d.date))].sort(), last = events.reduce((a, e) => (e.type === 'drink' && e.date <= today && (!a || e.date > a) ? e.date : a), null);
  // Days in a row without a drink. Today counts as long as there is none.
  let longest = 0, from = addDays(start, -1);
  for (const d of dates) { longest = Math.max(longest, daysBetween(from, d) - 1); from = d; }
  longest = Math.max(longest, daysBetween(from, today));
  // If the drinks were spread evenly over the year: how many by today, and the day the next whole one would fit.
  const even = limit ? tenth((limit * gone) / days) : 0, at = limit && used + 1 <= limit ? addDays(start, Math.max(0, Math.ceil(((used + 1) * days) / limit - 1e-9) - 1)) : null;
  return { year, limit, next, used, part, left: limit ? tenth(Math.max(0, limit - used)) : 0, over: limit ? tenth(Math.max(0, used - limit)) : 0, stage: stageAt(part), drinks: mine.length, last, dry: last ? daysBetween(last, today) : gone, longest, even, fits: at };
}

// Every year that has something in it, newest first, for the shelf of earlier livers.
export function years(events, today) {
  const now = yearOf(today), had = new Set(events.filter((e) => e.type === 'drink' || e.type === 'limit').map((e) => yearOf(e.date))), list = [];
  for (let y = now; y >= Math.min(now, ...had); y--) { const l = liver(events, y === now ? today : yearEnd(y)); if (l.limit || l.drinks) list.push(l); }
  return list;
}

// ---- drinks (each change returns a new list) --------------------------------

export const goodAmount = (n) => Number.isFinite(n) && n > 0 && n <= 50 && Math.abs(n * 10 - Math.round(n * 10)) < 1e-6;
export const goodLimit = (n) => Number.isInteger(n) && n >= 1 && n <= 999;
export const goodYear = (n) => Number.isInteger(n) && n >= FIRST && n <= 2200;

const newId = (at) => `d${at.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export function addDrink(events, amount, date, at = Date.now(), id = newId(at)) {
  if (!isDate(date) || weekOf(date) < 1) throw new Error('Week 1 has not started yet');
  if (!goodAmount(tenth(amount))) throw new Error('That amount does not look right');
  return [...events, { type: 'drink', id, date, at, amount: tenth(amount) }];
}
export const deleteDrink = (events, id) => events.filter((e) => e.type !== 'drink' || e.id !== id);
// Newest day first. On the same day, the one entered last comes first.
export const drinks = (events) => events.filter((e) => e.type === 'drink').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
export const lastDrink = (events) => events.reduce((last, e) => (e.type === 'drink' && (!last || e.at >= last.at) ? e : last), null);

// ---- the limit ----------------------------------------------------------------

// The year a new limit would start in: this one, or the next if it would raise the limit after the year has begun to count.
export function limitStarts(events, amount, today) {
  const year = yearOf(today), now = limitOf(events, year), morning = limitOf(events.filter((e) => e.type !== 'limit' || e.date !== today), year);
  const free = now === null || morning === null || !drinksIn(events, year).length;
  return free || amount <= Math.max(now, morning) ? year : year + 1;
}
export function setLimit(events, amount, today, at = Date.now()) {
  if (!goodLimit(amount)) throw new Error('That limit does not look right');
  return [...events, { type: 'limit', amount, year: limitStarts(events, amount, today), date: today, at }];
}

// ---- the size of a drink ---------------------------------------------------------

export const gramsOf = (events, usual) => events.findLast((e) => e.type === 'standard')?.grams ?? usual;
export const setGrams = (events, grams, date, at = Date.now()) => [...events, { type: 'standard', grams, date, at }];
// The usual size where the phone is from, such as "en-CA".
export const usualGrams = (language = '') => ({ CA: 13.45, US: 14, GB: 8 })[/-([A-Z]{2})\b/.exec(language)?.[1]] ?? 10;
export const inStandards = (ml, percent, grams) => tenth((ml * percent * 0.00789) / grams);

// For test mode only: replaces this year's drinks with a made-up total.
export function sampleDrinks(events, total, today) {
  const year = yearOf(today); let out = events.filter((e) => e.type !== 'drink' || yearOf(e.date) !== year), left = tenth(total), n = 0;
  while (left > 0) { const amount = Math.min(50, left); out = addDrink(out, amount, today, Date.now() + n, `test${Date.now().toString(36)}${n}`); left = tenth(left - amount); n += 1; }
  return out;
}
