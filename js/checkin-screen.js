// The weekly check-in screen: one list, one tap for each yes, and one for how you slept.
import { SECTIONS, partsOf } from '../data/sections.js';
import * as Log from './log.js';
import { replay } from './body-rules.js';
import { ratingOf, RATINGS } from './brain-rules.js';
import { RATING_NAMES, RATING_HELP } from '../data/brain.js';
import { usualWeek, openParts, gutLeft, checkIn } from './checkin-rules.js';

export function checkinScreen({ $, el, store, change, range, celebrate }) {
  let week = 1;
  const now = () => Log.weekOf(store.today()), yes = () => [...$('checkin-form').querySelectorAll('input[type=checkbox]:checked')].map((x) => x.value);

  // The answer about sleep, or null when it is the same as the one already saved.
  const slept = () => { const v = $('checkin-sleep').querySelector('input:checked')?.value ?? null; return v === ratingOf(store.events, week) ? null : v; };

  function row(value, name, state, note) { // state: open, done or unset
    const box = el('input', { type: 'checkbox', value, disabled: state !== 'open' });
    return el('div', { className: `row${state === 'open' ? '' : ' unset'}` }, el('label', { className: 'who' }, el('span', {}, name, ...(note ? [el('small', { textContent: note })] : [])), state === 'done' ? el('b', { className: 'tick', textContent: 'Done' }) : box));
  }
  function render() {
    const levels = replay(store.events), left = gutLeft(store.events, week);
    $('checkin-weeks').hidden = now() < 2;
    for (const b of $('checkin-weeks').children) b.setAttribute('aria-pressed', (b.dataset.week === 'this') === (week === now()));
    $('checkin-dates').textContent = `Week ${week}, ${range(week)}`;
    $('checkin-body').replaceChildren(...SECTIONS.map((s) => {
      const parts = partsOf(s), ready = parts.filter((p) => levels[p]), open = openParts(store.events, parts, week);
      return row(s.id, s.name, !ready.length ? 'unset' : open.length ? 'open' : 'done', !ready.length ? 'No level set' : open.length && open.length < ready.length ? `Only the ${open[0].split('.')[1]} side is left` : '');
    }));
    const rated = ratingOf(store.events, week);
    $('checkin-sleep').replaceChildren(...RATINGS.map((r) => el('label', {}, el('input', { type: 'radio', name: 'checkin-sleep', value: r, checked: r === rated }), el('span', { textContent: RATING_NAMES[r] })))); $('checkin-sleep-help').textContent = RATING_HELP;
    $('checkin-gut').replaceChildren(row('gut', 'I ate well for my gut', left ? 'open' : 'done', left && left < 3 ? `${3 - left} of 3 points so far` : ''));
    count();
  }
  function count() {
    const n = yes().length + (slept() ? 1 : 0);
    $('checkin-save').disabled = !n;
    $('checkin-save').textContent = n ? `Save ${n} ${n === 1 ? 'answer' : 'answers'}` : 'Tap what you did';
  }
  $('checkin-form').addEventListener('change', count);
  $('checkin-weeks').addEventListener('click', (e) => { const w = e.target.closest('button')?.dataset.week; if (w) { week = w === 'this' ? now() : now() - 1; render(); } });
  $('checkin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const picked = yes(), before = store.events, parts = openParts(before, SECTIONS.filter((s) => picked.includes(s.id)).flatMap(partsOf), week), gut = picked.includes('gut'), sleep = slept();
    if (!picked.length && !sleep) return;
    const after = checkIn(before, { parts, gut, sleep, week }, store.today());
    if (!change(after)) return;
    $('checkin').close();
    celebrate(before, after, parts, week);
  });
  return {
    open() { week = usualWeek(store.today()); render(); $('checkin').showModal(); $('checkin-form').scrollTop = 0; },
    // Always there once a level is set, and bright on Sundays.
    button(ready) { const b = $('open-checkin'); b.hidden = !ready; b.classList.toggle('strong', Log.weekday(store.today()) === 'Sunday'); },
  };
}
