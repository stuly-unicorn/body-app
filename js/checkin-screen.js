// The weekly check-in screen: one list, one tap for each yes.
import { SECTIONS, partsOf } from '../data/sections.js';
import * as Log from './log.js';
import { replay } from './body-rules.js';
import { usualWeek, openParts, gutLeft, checkIn } from './checkin-rules.js';

export function checkinScreen({ $, el, store, change, range, celebrate }) {
  let week = 1;
  const now = () => Log.weekOf(store.today()), yes = () => [...$('checkin-form').querySelectorAll('input:checked')].map((x) => x.value);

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
    $('checkin-gut').replaceChildren(row('gut', 'I ate well for my gut', left ? 'open' : 'done', left && left < 3 ? `${3 - left} of 3 points so far` : ''));
    count();
  }
  function count() {
    const n = yes().length;
    $('checkin-save').disabled = !n;
    $('checkin-save').textContent = n ? `Save ${n} ${n === 1 ? 'yes' : 'yeses'}` : 'Tap what you did';
  }
  $('checkin-form').addEventListener('change', count);
  $('checkin-weeks').addEventListener('click', (e) => { const w = e.target.closest('button')?.dataset.week; if (w) { week = w === 'this' ? now() : now() - 1; render(); } });
  $('checkin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const picked = yes(), before = store.events, parts = openParts(before, SECTIONS.filter((s) => picked.includes(s.id)).flatMap(partsOf), week), gut = picked.includes('gut');
    if (!picked.length) return;
    const after = checkIn(before, { parts, gut, week }, store.today());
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
