// The screens of the gut: the gut itself, the microscope, the points of every week, and what happens when a step is earned.
import * as Log from './log.js';
import * as Gut from './gut-rules.js';
import { STEP_TEXT, TAG_NAMES, MICRO, PARTS, gutColor } from '../data/gut.js';
import { changes } from '../art/titanium.js';
import { drawTableGut } from '../art/table.js';
import { glowing } from '../art/scan.js';
import { blit, show, fitWide, fitPart, loop, cycle, playUpgrade, calm } from './stage.js';

const GUT_PART = [10, 0, 320, 360], GLOW = 30; // GUT_PART: from one side of the large intestine to the other
let pictures = null, gutArt = null; // the large pictures, loaded once the app is running
export const loadGut = () => (gutArt ??= Promise.all([import('../art/gut.js'), import('../art/gut-villi.js'), import('../art/gut-brush.js'), import('../art/gut-guests.js')]).then(([whole, lining, cell, guests]) => (pictures = { whole, lining, cell, ...guests })).catch((e) => { gutArt = null; throw e; }));
const VIEWS = [null, 'lining', 'cell'], LENS = ['Microscope', 'One cell', 'Zoom out'], SPOT = [[158, 252], [212, 200]]; // the views from far to near, the button in each of them, and where the next one opens
const visitors = (art, points) => points.map((p) => art.kindOf(p.tag));
export const gutName = (step) => (!step ? 'Sick and inflamed' : step <= Gut.HEAL ? `Healing ${step} of ${Gut.HEAL}` : `City ${step - Gut.HEAL} of ${Gut.TOP - Gut.HEAL}`);

// app: the tools of js/app.js that the screens need.
export function gutScreen({ $, el, store, change, ask, whenClosed, count, day, range, longDay }) {
  let stopGut = () => {}, stopReveal = () => {}, near = 0, part = null, zooming = false, falling = false, gutDay = null; // near: 0 the whole gut, 1 its lining, 2 one cell. part: what was tapped in the list. gutDay: a day picked by hand, otherwise today
  const week = () => Log.weekOf(store.today()), gutNow = () => Gut.gut(store.events, store.today());
  blit($('gut-logo'), drawTableGut());
  function renderGutButton() {
    const g = gutNow(), b = $('open-gut');
    b.style.setProperty('--part', `${Math.min(100, (g.points.length / Gut.GOAL) * 100)}%`);
    b.setAttribute('aria-label', `Gut: ${gutName(g.step)}, ${g.points.length} of ${Gut.GOAL} points this week`);
  }
  function gutBar(box, step, fresh) {
    box.replaceChildren(...[0, Gut.HEAL].map((base) => el('div', {}, ...Array.from({ length: 24 }, (_, i) => {
      const n = base + i + 1, cell = el('i', { className: `${n <= step ? 'on' : ''}${n === fresh ? ' new' : ''}` });
      cell.style.setProperty('--c', gutColor(n));
      return cell;
    }))));
  }
  $('open-gut').onclick = () => { near = 0; part = null; gutDay = null; $('gut').showModal(); $('gut').querySelector('.scroll').scrollTop = 0; renderGut(); };
  whenClosed('gut', () => { stopGut(); stopGut = () => {}; zooming = false; });
  const gutDate = () => (gutDay && gutDay <= store.today() ? gutDay : store.today());
  // The last point can be tagged or taken back on the day it was entered.
  const freshPoint = () => { const p = Gut.lastPoint(store.events); return p && (p.date === store.today() || Log.localDate(new Date(p.at)) === Log.localDate()) ? p : null; };

  async function gutPicture() {
    const canvas = $('gut-art'), art = await loadGut();
    if (!$('gut').open || falling || zooming) return;
    const g = gutNow(), kinds = visitors(art, g.points);
    stopGut(); fitPart(canvas, art.whole, GUT_PART);
    canvas.setAttribute('aria-label', near ? `${near === 1 ? 'The lining of the small intestine' : 'One cell of the lining'} at step ${g.step}. ${microText(g.step)}` : `The gut at step ${g.step}: ${g.step ? STEP_TEXT[g.step - 1] : gutName(0)}`);
    stopGut = cycle(canvas, near ? 72 : 24, (t) => view(art, near, g.step, kinds, t), near ? 12 : 9, near ? 0 : GLOW); parts(art, g.step);
  }
  const view = (art, n, step, kinds, t) => (n ? art[VIEWS[n]].draw(step, { t, guests: kinds }) : art.drawGuests(art.whole.draw(step, { t }), kinds, t));
  const microText = (step) => MICRO[VIEWS[near]].findLast(([from]) => step >= from)[1];
  function works(step) { // how well the lining does its job, counted in the picture
    if (!pictures) return '';
    return near === 1 ? `Here the lining catches ${pictures.lining.caught(step)} of ${pictures.lining.MEAL} pieces of food.` : `${count(pictures.cell.DOORS(step), 'door')} and ${count(pictures.cell.PUMPS(step), 'sodium pump')} at work.`;
  }
  // The names under the microscope. Tapping one puts a ring around it and says what it does.
  function parts(art, step) {
    const box = $('gut-parts'), list = near ? PARTS[VIEWS[near]] : [], mine = list.find(([id]) => id === part), ring = $('gut-ring');
    if (box.dataset.view !== String(near)) { box.dataset.view = near; box.scrollLeft = 0; box.replaceChildren(...list.map(([id, name]) => { const b = el('button', { type: 'button', className: 'mid', textContent: name }); b.dataset.part = id; b.onclick = () => { part = part === id ? null : id; loadGut().then((a) => { parts(a, gutNow().step); $('gut-part').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }); }; return b; })); }
    for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.part === part);
    box.hidden = !near; $('gut-part').hidden = !near; $('gut-part').textContent = mine ? mine[2] : near ? microText(step) : '';
    ring.hidden = !mine; if (!mine) return;
    const [x, y] = art[VIEWS[near]].parts(step)[part], a = $('gut-art').getBoundingClientRect(), b = $('gut-art').parentNode.getBoundingClientRect();
    ring.style.left = `${a.left - b.left + (x / art.whole.W) * a.width}px`; ring.style.top = `${a.top - b.top + (y / art.whole.H) * a.height}px`;
  }
  function renderGut() {
    const g = gutNow(), w = week(), date = gutDate(), its = Log.weekOf(date), mine = Gut.pointsIn(store.events, its).length, left = Gut.GOAL - mine, now = its === w, last = freshPoint();
    gutPicture();
    $('gut-lens').textContent = LENS[near];
    $('gut-step').textContent = gutName(g.step);
    gutBar($('gut-bar'), g.step);
    $('gut-text').textContent = near ? works(g.step) : g.step ? STEP_TEXT[g.step - 1] : 'Three points in a week start the healing.';
    $('gut-note').textContent = w < 1 ? `Week 1 starts ${day(Log.WEEK_ONE)}.`
      : g.step >= Gut.TOP ? 'The city is finished. New points still bring in new microbes.'
      : g.reached ? 'This week\'s step is done. More points bring more microbes, and the next step opens on Monday.'
      : g.points.length ? `${count(Gut.GOAL - g.points.length, 'more point')} this week for the next step. The new microbes float in the stomach.`
      : 'One point each time you eat fiber, probiotics, fermented food or something you have never tried.';
    const field = $('gut-date'); field.min = Log.WEEK_ONE; field.max = store.today(); field.value = date;
    $('gut-pips').replaceChildren(...Array.from({ length: Math.max(Gut.GOAL, Math.min(8, mine)) }, (_, i) => el('i', { className: i < mine ? 'on' : '' })));
    $('gut-count').textContent = left > 0 ? `${mine} of ${Gut.GOAL} ${now ? 'this week' : 'that week'}` : `${mine} ${now ? 'this week' : 'that week'}`;
    $('gut-undo').hidden = !last; if (last) $('gut-undo').setAttribute('aria-label', `Undo the last point, ${longDay(last.date)}`);
    $('gut-tags').hidden = !last;
    if (last) $('gut-tags').replaceChildren(...Gut.TAGS.map((tag) => { const box = el('input', { type: 'checkbox', checked: last.tag === tag }); box.onchange = () => change(Gut.tagPoint(store.events, last.id, box.checked ? tag : null)); return el('label', {}, box, TAG_NAMES[tag]); }));
    $('gut-add').textContent = w < 1 ? `Starts ${day(Log.WEEK_ONE)}` : date === store.today() ? '+1 point' : `+1 point for ${day(date)}`;
    $('gut-add').disabled = w < 1;
    $('open-points').hidden = !Gut.lastPoint(store.events);
    $('gut-jump').hidden = !store.testing; $('gut-jump-range').value = g.step; $('gut-jump-value').textContent = g.step;
  }
  $('gut-date').onchange = (e) => { const d = e.target.value; gutDay = Log.isDate(d) && d >= Log.WEEK_ONE && d < store.today() ? d : null; renderGut(); };
  $('gut-undo').onclick = () => { const p = freshPoint(); if (p) change(Gut.deletePoint(store.events, p.id)); };
  $('gut-jump-range').addEventListener('input', (e) => { $('gut-jump-value').textContent = e.target.value; });
  $('gut-jump-range').addEventListener('change', (e) => change(Gut.jumpGut(store.events, Number(e.target.value), store.today())));

  let land = () => {}; // puts a microbe that is still falling straight into the lake, so quick taps all count
  $('gut-add').onclick = async () => {
    if (falling) { land(); await new Promise((done) => setTimeout(done)); if (falling) return; }
    const before = store.events, date = gutDate(), after = Gut.addPoint(before, date), result = Gut.compareGut(before, after, store.today());
    falling = true;
    if (!change(after)) { falling = false; return; }
    try {
      const art = await loadGut();
      await arrive(art, result.from, Log.weekOf(date) === week());
      falling = false;
      if (result.earned && $('gut').open) await revealGut(art, result);
    } finally { falling = false; }
    gutPicture();
  };
  // The new microbe comes down the throat and lands in the stomach.
  function arrive(art, step, visible) {
    if (!visible || near || calm() || !$('gut').open) return Promise.resolve();
    $('gut').querySelector('.scroll').scrollTo({ top: 0, behavior: 'smooth' });
    const kinds = visitors(art, gutNow().points); stopGut();
    return new Promise((done) => {
      const end = () => { stopGut(); land = () => {}; done(); };
      land = end;
      stopGut = loop((_, sec) => { const p = Math.min(1, sec / 1.1), t = (sec / 2.7) % 1; if ($('gut').open) show($('gut-art'), art.drawGuests(art.whole.draw(step, { t }), kinds, t, p), GLOW); if (p < 1 && $('gut').open) return true; end(); return false; }, 14);
    });
  }
  async function revealGut(art, { from, to }) {
    const box = $('reveal'), next = $('reveal-next'), canvas = $('reveal-art'), big = to === Gut.HEAL || to === Gut.TOP || to === Gut.HEAL + 5, [head, rest] = STEP_TEXT[to - 1].split(': ');
    stopGut(); stopReveal(); box.showModal();
    $('reveal-who').textContent = 'Gut'; $('reveal-title').textContent = rest ? head : gutName(to); $('reveal-text').textContent = rest ? rest[0].toUpperCase() + rest.slice(1) : STEP_TEXT[to - 1];
    box.classList.toggle('big-moment', big); box.classList.add('wait'); gutBar($('reveal-bar'), from); fitWide(canvas, art.whole, 360); next.textContent = 'Done';
    const kind = to <= 8 ? 'cool' : to <= 16 ? 'knit' : to <= 24 ? 'color' : to <= 33 ? 'gold' : 'power', a = art.whole.draw(from), b = art.whole.draw(to);
    stopReveal = playUpgrade(canvas, { mirror: false, reach: GLOW, slow: true, draw: (step) => art.whole.draw(step, { t: 0 }), focus: () => ({ kind, points: changes(a, b, 24) }) }, {
      from, to, big, onDone: () => { box.classList.remove('wait'); gutBar($('reveal-bar'), to, to); }, rest: () => { stopReveal = cycle(canvas, 24, (t) => art.whole.draw(to, { t }), 9, GLOW); },
    });
    await new Promise((resolve) => { next.onclick = resolve; box.oncancel = resolve; });
    stopReveal(); if (box.open) box.close();
  }
  // The microscope: from the whole gut to its lining, then to one cell, and from there back out.
  $('gut-lens').onclick = async () => {
    if (zooming) return; land(); zooming = true;
    const art = await loadGut(), g = gutNow(), kinds = visitors(art, g.points), from = near, to = (near + 1) % 3, out = to === 0, shown = (n) => glowing(view(art, n, g.step, kinds, 0), n ? 0 : GLOW), a = shown(from), b = shown(to);
    near = to; part = null; stopGut(); renderGut(); parts(art, g.step);
    const end = () => { zooming = false; gutPicture(); }; if (calm()) return end();
    stopGut = loop((_, sec) => { if (!$('gut').open) { zooming = false; return false; } const p = Math.min(1, sec / 1.1); blit($('gut-art'), out ? art.lining.zoom(b, a, 1 - p, SPOT[0]) : art.lining.zoom(a, b, p, SPOT[from])); if (p < 1) return true; end(); return false; }, 24);
  };

  $('open-points').onclick = () => { renderPoints(); $('points').showModal(); $('point-weeks').scrollTop = 0; };
  function renderPoints() {
    const all = Gut.points(store.events), weeks = [...new Set(all.map((p) => Log.weekOf(p.date)))];
    $('point-weeks').replaceChildren(...(all.length ? weeks.map((w) => el('section', { className: 'week-group' }, el('h3', {}, `Week ${w}`, el('span', { textContent: range(w) })), ...all.filter((p) => Log.weekOf(p.date) === w).map((p) => {
      const b = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: longDay(p.date) }), ...(p.tag ? [el('small', { textContent: TAG_NAMES[p.tag] })] : []), el('b', { textContent: 'Remove' }));
      b.onclick = async () => { if (await ask({ title: 'Remove this point?', text: `${longDay(p.date)}${p.tag ? `, ${TAG_NAMES[p.tag].toLowerCase()}` : ''}. If it earned a step, that step goes away too.`, yes: 'Remove', no: 'Keep it' })) change(Gut.deletePoint(store.events, p.id)); };
      return b;
    }))) : [el('p', { textContent: 'No points yet. Every point you add shows up here.' })]));
  }

  return {
    renderButton: renderGutButton,
    resume() { if ($('gut').open && !$('reveal').open) renderGut(); if ($('points').open) renderPoints(); },
    async reveal(result) { await revealGut(await loadGut(), result); },
  };
}
