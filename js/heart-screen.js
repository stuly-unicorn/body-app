// The screens of the heart: the beating heart, the inside of one of its arteries, and the list of entries.
import * as Heart from './heart-rules.js';
import * as Log from './log.js';
import { HEART_STAGES, FOODS } from '../data/heart.js';
import { drawTableHeart } from '../art/table.js';
import { glowing } from '../art/scan.js';
import { blit, calm, cycle, fitWide, loop, show } from './stage.js';
import { learnMode } from './learn.js';

const GLOW = 30, NAMES = Object.fromEntries(FOODS.map(([id, name]) => [id, name]));
let art = null; // the large pictures, loaded once the app is running
export const loadHeart = () => (art ??= Promise.all([import('../art/heart.js'), import('../art/artery.js'), import('../art/liver-cell.js')]).then(([whole, artery, { zoom }]) => ({ whole, artery, zoom })).catch((e) => { art = null; throw e; }));

// app: the tools of js/app.js that the screens need.
export function heartScreen({ $, el, store, change, ask, whenClosed, count, day, longDay }) {
  let picked = null, busy = false, inside = false, zooming = false, stop = () => {}, finish = () => {}, logo = null; const kinds = new Set(); // kinds: ticked for the next entry. picked: a day chosen by hand, otherwise today
  const now = () => Heart.heart(store.events, store.today()), date = () => (picked && picked <= store.today() ? picked : store.today());
  const latest = () => { const d = Heart.lastMeal(store.events); return d && (d.date === store.today() || Log.localDate(new Date(d.at)) === Log.localDate()) ? d : null; }; // can be taken back on the day it was entered
  const said = (list) => list.map((k, i) => (i ? NAMES[k].toLowerCase() : NAMES[k])).join(', ');

  const learn = learnMode({ $, el, id: 'heart', places: ['organ', 'near'], load: () => import('../data/learn-heart.js'), at: () => (zooming || busy ? null : Number(inside)), stop: () => { stop(); stop = () => {}; }, back: () => { inside = true; render(); } });

  // ---- the button on the table ------------------------------------------------
  function renderButton() {
    const h = now(), b = $('open-heart');
    if (h.points !== logo) { logo = h.points; blit($('heart-logo'), drawTableHeart(h.part)); }
    b.style.setProperty('--part', `${100 - h.part * 100}%`); b.setAttribute('aria-label', `Heart: ${HEART_STAGES[h.stage].name}, ${h.points} of ${Heart.FULL} plaque points`);
  }
  $('open-heart').onclick = () => { picked = null; kinds.clear(); inside = false; learn.off(); $('heart').showModal(); $('heart').querySelector('.scroll').scrollTop = 0; render(); };
  whenClosed('heart', () => { stop(); stop = () => {}; zooming = false; learn.off(); });

  // ---- the pictures ------------------------------------------------------------------
  async function picture() {
    const art = await loadHeart(); if (!$('heart').open || busy || zooming || learn.on) return;
    const h = now(), canvas = $('heart-art'); stop(); fitWide(canvas, art.whole, 430); words(h, art);
    canvas.setAttribute('aria-label', inside ? `Inside a heart artery: ${HEART_STAGES[h.stage].name}. ${HEART_STAGES[h.stage].text}` : `The beating heart. Its arteries: ${HEART_STAGES[h.stage].name}`);
    stop = inside ? cycle(canvas, 60, (t) => art.artery.draw(h.part, { t }), 16, 0) : cycle(canvas, 48, (t) => art.whole.draw(h.part, { t }), 16, GLOW); // three beats in three seconds
  }
  function words(h, art = null) {
    const s = HEART_STAGES[h.stage]; learn.zoomed(inside); $('heart-lens').textContent = inside ? 'Zoom out' : 'Look inside';
    $('heart-stage').textContent = s.name; $('heart-text').textContent = s.text;
    $('heart-note').textContent = [inside ? s.see : '', art && h.stage > 1 && h.stage < 8 ? `In this picture, about ${Math.max(1, Math.round(art.artery.narrowing(h.part) * 100))}% of the opening is blocked.` : '', inside ? '' : heals(h)].filter(Boolean).join(' ');
  }
  function heals(h) {
    if (!h.points) return h.entries ? 'All the plaque is gone again.' : 'Nothing logged yet. Tap the heart to look inside an artery.';
    return h.points > Heart.SOFT ? 'A whole week without any takes 1 point away. Hard plaque goes slowly.' : 'A whole week without any takes 3 points away. Early fat can still disappear.';
  }
  // A lens opens on the front artery. The way back is the same in reverse.
  async function look() {
    if (zooming || busy) return; zooming = true;
    const art = await loadHeart(), h = now(), into = !inside; inside = into; words(h, art);
    if (calm()) { zooming = false; return picture(); }
    stop(); const whole = glowing(art.whole.draw(h.part, { t: 0 }), GLOW), close = art.artery.draw(h.part, { t: 0 });
    await new Promise((done) => { stop = loop((_, sec) => { const p = Math.min(1, sec / 1.1); if ($('heart').open) blit($('heart-art'), art.zoom(whole, close, into ? p : 1 - p, art.whole.LENS)); if (p < 1 && $('heart').open) return true; done(); return false; }, 24); });
    zooming = false; if (!busy) picture();
  }
  $('heart-lens').onclick = $('heart-art').onclick = () => look();

  // ---- the rest of the screen ----------------------------------------------------------
  function bar(h, before) {
    $('heart-bar').replaceChildren(...HEART_STAGES.slice(1, 8).map((s, i) => { const full = (n) => Math.max(0, Math.min(1, n / Heart.STEP - i)), box = el('i', { className: full(h.points) > full(before) ? 'new' : '' }); box.style.setProperty('--spent', s.color); box.style.setProperty('--c', '#21425a'); box.style.setProperty('--used', `${full(h.points) * 100}%`); return box; }));
  }
  function render(before) {
    const h = now(), last = latest(); words(h); picture(); bar(h, before ?? h.points);
    $('heart-left').textContent = h.stage === 8 ? `${h.points} points. It cannot get worse, only better.` : `${count(h.points, 'point')}. Next at ${h.points ? h.points + h.next : 1}: ${HEART_STAGES[h.points ? h.stage + 1 : 1].name}`;
    const field = $('heart-date'); field.min = Log.WEEK_ONE; field.max = store.today(); field.value = date();
    $('open-meals').hidden = !h.entries; $('heart-undo').hidden = !last; if (last) $('heart-undo').setAttribute('aria-label', `Undo the last entry: ${said(last.kinds)}, ${longDay(last.date)}`);
    $('heart-jump').hidden = !store.testing; $('heart-jump-range').max = Heart.FULL; $('heart-jump-range').value = h.points; $('heart-jump-value').textContent = h.points;
    ticks();
  }
  function ticks() {
    if (!$('heart-kinds').children.length) $('heart-kinds').append(...FOODS.map(([id, name, such]) => { const box = el('input', { type: 'checkbox', value: id }); box.onchange = () => { if (box.checked) kinds.add(id); else kinds.delete(id); ticks(); }; return el('label', {}, box, el('span', { textContent: name }), el('small', { textContent: such })); }));
    for (const box of $('heart-kinds').querySelectorAll('input')) box.checked = kinds.has(box.value);
    $('heart-add').disabled = !kinds.size; $('heart-add').textContent = kinds.size ? `Log it, +${Heart.pointsOf([...kinds])}${date() === store.today() ? '' : ` for ${day(date())}`}` : 'Tick what was in it';
  }
  $('heart-date').onchange = (e) => { const d = e.target.value; picked = Log.isDate(d) && d >= Log.WEEK_ONE && d < store.today() ? d : null; render(); };
  $('heart-undo').onclick = () => { finish(); const d = latest(); if (d) change(Heart.deleteFat(store.events, d.id)); };
  $('heart-jump-range').addEventListener('input', (e) => { $('heart-jump-value').textContent = e.target.value; });
  $('heart-jump-range').addEventListener('change', (e) => change(Heart.jumpHeart(store.events, Number(e.target.value), store.today())));

  $('heart-add').onclick = async () => {
    if (!kinds.size || zooming) return;
    if (busy) { finish(); await new Promise((done) => setTimeout(done)); }
    const from = now(), after = Heart.addFat(store.events, [...kinds], date());
    busy = true; if (!change(after)) { busy = false; return; }
    kinds.clear(); const to = now(); render(from.points);
    try { await settle(from.part, to.part); } finally { busy = false; }
    if (store.events === after) picture(); else render(); // undone or changed while it was still growing
  };
  // The fat runs through the arteries of the heart, the lens opens, and the plaque grows. One slow, soft glow, never a flash.
  async function settle(from, to) {
    const art = await loadHeart(), canvas = $('heart-art'); if (calm() || !$('heart').open) { inside = true; return; }
    $('heart').querySelector('.scroll').scrollTo({ top: 0, behavior: 'smooth' }); stop(); fitWide(canvas, art.whole, 430);
    const play = (length, frame) => new Promise((done) => { const end = () => { stop(); finish = () => {}; done(); }; finish = () => { quit = true; end(); }; stop = loop((_, sec) => { if (!$('heart').open) { quit = true; end(); return false; } frame(Math.min(sec, length)); if (sec < length) return true; end(); return false; }, 16); }); let quit = false;
    if (!inside) {
      await play(1.7, (sec) => show(canvas, art.whole.draw(from, { t: (sec / 3) % 1, slug: sec / 1.7 }), GLOW)); if (quit) return;
      const whole = glowing(art.whole.draw(from, { t: 0.57 }), GLOW), close = art.artery.draw(from, { t: 0, slug: 0 });
      await play(1, (sec) => blit(canvas, art.zoom(whole, close, sec, art.whole.LENS))); inside = true; words(now(), art); if (quit) return;
    }
    const grow = (sec) => { const k = Math.min(1, Math.max(0, (sec - 1.3) / 1.5)); return from + (to - from) * Math.round(k * k * (3 - 2 * k) * 8) / 8; };
    await play(4.2, (sec) => blit(canvas, art.artery.draw(grow(sec), { t: (sec / 3.75) % 1, slug: sec < 3 ? sec / 3 : null, hit: 0.5 * Math.min(1, Math.max(0, (sec - 1.3) / 0.7)) * Math.min(1, Math.max(0, (4 - sec) / 1.2)) })));
  }

  // ---- all entries ------------------------------------------------------------------------
  $('open-meals').onclick = () => { renderMeals(); $('meals').showModal(); $('meal-list').scrollTop = 0; };
  function renderMeals() {
    const weeks = new Map(); for (const m of Heart.meals(store.events)) { const w = Log.weekOf(m.date); weeks.set(w, [...(weeks.get(w) ?? []), m]); }
    $('meal-list').replaceChildren(...(weeks.size ? [] : [el('p', { className: 'dim', textContent: 'Nothing logged yet.' })]), ...[...weeks].map(([w, list]) => el('section', { className: 'week-group' }, el('h3', { textContent: `Week ${w}` }), ...list.map((m) => {
      const row = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: said(m.kinds) }), el('small', { textContent: longDay(m.date) }), el('b', { textContent: 'Remove' }));
      row.onclick = async () => { if (await ask({ title: 'Remove this entry?', text: `${said(m.kinds)} on ${longDay(m.date)}. The artery goes back to how it was without it.`, yes: 'Remove', no: 'Keep it' })) change(Heart.deleteFat(store.events, m.id)); }; return row;
    }))));
  }
  return { renderButton, resume() { if ($('heart').open && !busy) render(); if ($('meals').open) renderMeals(); } };
}
