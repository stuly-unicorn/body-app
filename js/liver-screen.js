// The screens of the liver: the liver itself, one cell under the microscope, the yearly limit, the drink calculator and the list of drinks.
import * as Liver from './liver-rules.js';
import * as Log from './log.js';
import { LIVER_STAGES, CELL_STAGES, LOBULE, LOBULE_PARTS, POURS, STANDARD_NAMES } from '../data/liver.js';
import { drawTableLiver } from '../art/table.js';
import { glowing } from '../art/scan.js';
import { blit, calm, cycle, fit, fitWide, loop, show } from './stage.js';
import { microNames } from './micro.js';
import { learnMode } from './learn.js';

const GLOW = 30, SPENT = '#39222e', CLEAN = 14; // CLEAN: days without a drink until the blood runs completely clear again
let art = null; // the large pictures, loaded once the app is running
export const loadLiver = () => (art ??= Promise.all([import('../art/liver.js'), import('../art/liver-cell.js'), import('../art/liver-lobule.js'), import('../art/micro-kit.js')]).then(([whole, cell, lobule, { lens }]) => ({ whole, cell, lobule, lens })).catch((e) => { art = null; throw e; }));

// app: the tools of js/app.js that the screens need.
export function liverScreen({ $, el, store, change, ask, whenClosed, count, day, longDay }) {
  let size = 1, picked = null, busy = false, stop = () => {}, finish = () => {}, logo = null, cell = null, near = 0, zooming = false; // near: 0 the whole liver, 1 a section of a lobule, 2 one cell. cell: the one that was tapped, looked at when near is 2. picked: a day chosen by hand, otherwise today
  const now = () => Liver.liver(store.events, store.today()), date = () => (picked && picked <= store.today() ? picked : store.today());
  const clearOf = (l) => (l.last ? Math.min(1, l.dry / CLEAN) : 1), grams = () => Liver.gramsOf(store.events, Liver.usualGrams(navigator.language));
  const latest = () => { const d = Liver.lastDrink(store.events); return d && (d.date === store.today() || Log.localDate(new Date(d.at)) === Log.localDate()) ? d : null; }; // can be taken back on the day it was entered

  const names = microNames({ $, el, id: 'liver' }), lobule = (l) => LOBULE.findLast(([from]) => l.part >= from);

  const learn = learnMode({ $, el, id: 'liver', places: ['organ', 'near', 'cell'], load: () => import('../data/learn-liver.js'), at: () => (zooming || busy ? null : near), stop: () => { stop(); stop = () => {}; }, back: async (n) => { near = n; if (n === 2 && cell === null) cell = (await loadLiver()).whole.FIRST_CELL; names.clear(); render(); } });

  // ---- the button on the table ------------------------------------------------
  function renderButton() {
    const l = now(), b = $('open-liver'), look = Math.round(l.part * 60);
    if (look !== logo) { logo = look; blit($('liver-logo'), drawTableLiver(l.part)); }
    b.style.setProperty('--part', `${l.limit ? (l.left / l.limit) * 100 : 0}%`);
    b.setAttribute('aria-label', l.limit ? `Liver: ${l.left} of ${count(l.limit, 'drink')} left in ${l.year}` : 'Liver: no limit set');
  }
  $('open-liver').onclick = () => { size = 1; picked = null; cell = null; near = 0; names.clear(); learn.off(); $('liver').showModal(); $('liver').querySelector('.scroll').scrollTop = 0; render(); };
  whenClosed('liver', () => { stop(); stop = () => {}; zooming = false; learn.off(); });

  // ---- the liver --------------------------------------------------------------------
  async function picture() {
    const canvas = $('liver-art'), art = await loadLiver();
    if (!$('liver').open || busy || zooming || learn.on) return;
    const l = now(), clear = clearOf(l);
    stop(); fitWide(canvas, art.whole, 430);
    canvas.setAttribute('aria-label', near === 1 ? `A section of a liver lobule: ${lobule(l).slice(1).join('. ')}` : near === 0 ? `The liver: ${LIVER_STAGES[l.stage].name}. ${LIVER_STAGES[l.stage].text}` : `One liver cell under the microscope: ${cellNow(art, l).name}`);
    const state = near === 2 ? art.whole.cellState(cell, l.part) : null;
    stop = near === 1 ? cycle(canvas, 72, (t) => art.lobule.draw(l.part, { t, clear }), 12, 0) : cycle(canvas, 30, state ? (t) => art.cell.draw(state, { t, clear }) : (t) => art.whole.draw(l.part, { t, clear }), 9, GLOW);
    words(art, l);
  }
  const cellNow = (art, l) => CELL_STAGES[Liver.cellStageAt(art.whole.cellState(cell, l.part).v)];
  // What the picture shows, in words: the whole liver or one cell.
  function words(art, l) {
    const set = Boolean(l.limit), c = near === 1 ? { name: lobule(l)[1], text: '', see: '' } : near === 2 && art ? cellNow(art, l) : null;
    learn.zoomed(near > 0); $('liver-lens').textContent = ['Microscope', 'One cell', 'Zoom out'][near]; $('liver-text').hidden = near === 1;
    if (art || !near) names.show(near === 1 ? { key: 'lobule', list: LOBULE_PARTS, at: art.lobule.parts(), text: lobule(l)[2], W: art.whole.W, H: art.whole.H } : null);
    $('liver-stage').textContent = c ? c.name : set ? LIVER_STAGES[l.stage].name : 'Healthy and new';
    $('liver-text').textContent = c ? c.text : set ? LIVER_STAGES[l.stage].text : 'Choose how many drinks you allow yourself in a year. Every drink then darkens a small part of the liver, and every January 1 a new one starts.';
    $('liver-note').textContent = c ? c.see : set ? [dry(l), pace(l), l.next !== l.limit ? `From ${l.year + 1} the limit is ${l.next}.` : '', l.drinks ? '' : 'Tap the liver to look closer.'].filter(Boolean).join(' ') : '';
  }
  // The microscope: from the whole liver to a section of a lobule, then to one cell, and from there back out. The lens opens where the liver was tapped.
  async function look(seed) {
    if (zooming) return; finish(); zooming = true;
    const art = await loadLiver(), l = now(), clear = clearOf(l), from = near, to = (near + 1) % 3; if (from === 0) cell = seed ?? art.whole.FIRST_CELL;
    const state = art.whole.cellState(cell, l.part), shown = (n) => (n === 1 ? art.lobule.draw(l.part, { clear }) : glowing(n ? art.cell.draw(state, { t: 0, clear }) : art.whole.draw(l.part, { t: 0, clear }), GLOW)), a = shown(from), b = shown(to), spot = from === 1 ? art.lobule.CELL_SPOT : [state.x, state.y];
    near = to; names.clear(); stop(); words(art, l); const done = () => { zooming = false; picture(); }; if (calm()) return done();
    stop = loop((_, sec) => { if (!$('liver').open) { zooming = false; return false; } const p = Math.min(1, sec / 1.1); blit($('liver-art'), to ? art.lens(a, b, p, spot) : art.lens(b, a, 1 - p, spot)); if (p < 1) return true; done(); return false; }, 24);
  }
  $('liver-lens').onclick = () => look();
  $('liver-art').addEventListener('click', async (e) => {
    if (near) return look();
    const { whole } = await loadLiver(), box = $('liver-art').getBoundingClientRect(), seed = whole.cellAt(now().part, ((e.clientX - box.left) / box.width) * whole.W, ((e.clientY - box.top) / box.height) * whole.H);
    if (seed !== null) look(seed);
  });
  // One small box for every drink of the limit. The spent ones are dark.
  function budget(l, before = l.used) {
    const box = $('liver-bar'), boxes = l.limit > 100 ? 60 : l.limit, unit = l.limit / boxes, rows = Math.ceil(boxes / 20);
    box.style.setProperty('--across', Math.ceil(boxes / rows)); box.style.setProperty('--spent', SPENT); box.style.setProperty('--c', LIVER_STAGES[l.stage].color);
    box.classList.toggle('long', rows > 2);
    box.replaceChildren(...Array.from({ length: boxes }, (_, i) => {
      const part = Math.max(0, Math.min(1, l.used / unit - i)), was = Math.max(0, Math.min(1, before / unit - i)), cell = el('i', { className: part > was ? 'new' : '' });
      cell.style.setProperty('--used', `${part * 100}%`); return cell;
    }));
  }
  function pace(l) {
    if (l.over) return `${count(l.used, 'drink')} in ${l.year}. A new liver starts on January 1.`;
    if (!l.left) return `That was the last one for ${l.year}. A new liver starts on January 1.`;
    if (!l.fits) return `Less than one drink is left for ${l.year}.`;
    if (l.fits > store.today()) return `Spread evenly over the year, the next one fits from ${day(l.fits)}.`;
    return l.used ? `You are below an even pace, which would be at ${l.even} by now.` : '';
  }
  function dry(l) {
    if (!l.last) return `No drinks yet. This liver lasts until December 31, ${l.year}.`;
    if (!l.dry) return 'The blood is cloudy after today\'s drink. It clears up day by day.';
    return `${count(l.dry, 'day')} without a drink.${l.longest > l.dry ? ` Your longest stretch in ${l.year} is ${count(l.longest, 'day')}.` : l.dry > 1 && l.drinks ? ` That is your longest stretch in ${l.year}.` : ''}`;
  }
  function render(before) {
    const l = now(), d = date(), last = latest(), set = Boolean(l.limit);
    if (!near) words(null, l); picture();
    $('liver-bar').hidden = $('liver-left').hidden = !set;
    if (set) { budget(l, before); $('liver-left').textContent = l.over ? `${l.over} over the limit of ${l.limit}` : `${l.left} of ${l.limit} left in ${l.year}`; }
    const field = $('liver-date'); field.min = Log.WEEK_ONE; field.max = store.today(); field.value = d;
    $('liver-when').hidden = $('liver-size').hidden = $('open-limit').hidden = !set;
    $('open-drinks').hidden = !Liver.drinks(store.events).length; $('open-drinks').parentElement.hidden = $('open-drinks').hidden && !set;
    sizes();
    $('liver-undo').hidden = !last; if (last) $('liver-undo').setAttribute('aria-label', `Undo the last entry: ${count(last.amount, 'drink')}, ${longDay(last.date)}`);
    $('liver-jump').hidden = !store.testing || !set;
    if (set) { $('liver-jump-range').max = Math.ceil(l.limit * 1.35); $('liver-jump-range').value = l.used; $('liver-jump-value').textContent = l.used; }
  }
  function sizes() {
    $('drink-amount').textContent = size; $('drink-less').disabled = size <= 0.5; $('drink-more').disabled = size >= 20;
    $('liver-add').textContent = !now().limit ? 'Set your limit' : `Log ${count(size, 'drink')}${date() === store.today() ? '' : ` for ${day(date())}`}`;
  }
  $('drink-less').onclick = () => { size = Math.max(0.5, Math.ceil(size * 2 - 1.001) / 2); sizes(); }; // to the next half
  $('drink-more').onclick = () => { size = Math.min(20, Math.floor(size * 2 + 1.001) / 2); sizes(); };
  $('liver-date').onchange = (e) => { const d = e.target.value; picked = Log.isDate(d) && d >= Log.WEEK_ONE && d < store.today() ? d : null; render(); };
  $('liver-undo').onclick = () => { finish(); const d = latest(); if (d) change(Liver.deleteDrink(store.events, d.id)); };
  $('liver-jump-range').addEventListener('input', (e) => { $('liver-jump-value').textContent = e.target.value; });
  $('liver-jump-range').addEventListener('change', (e) => change(Liver.sampleDrinks(store.events, Number(e.target.value), store.today())));

  $('liver-add').onclick = async () => {
    if (!now().limit) return openLimit();
    if (busy) { finish(); await new Promise((done) => setTimeout(done)); }
    const from = now(), after = Liver.addDrink(store.events, size, date());
    busy = true;
    if (!change(after)) { busy = false; return; }
    size = 1; const to = now(); render(from.used);
    try { if (to.part > from.part) await pourIn(from.part, to.part, clearOf(to)); } finally { busy = false; }
    picture();
  };
  // The drink comes up the vein, and the cells it reaches light up once and then settle darker. One slow, soft glow, never a flash.
  async function pourIn(from, to, clear) {
    const art = await loadLiver(), seed = near === 2 ? cell : null, close = near === 1; // the cell being looked at, if any
    if (near) words(art, now());
    if (calm() || !$('liver').open || zooming) return;
    $('liver').querySelector('.scroll').scrollTo({ top: 0, behavior: 'smooth' }); stop();
    await new Promise((done) => {
      const end = () => { stop(); finish = () => {}; done(); }; finish = end;
      stop = loop((_, sec) => {
        if (!$('liver').open) { end(); return false; }
        const t = (sec / 3.3) % 1, up = sec / 1.5, turn = Math.min(1, Math.max(0, (sec - 0.9) / 1.4)), k = Math.min(1, Math.max(0, (sec - 0.9) / 0.5)) * Math.min(1, Math.max(0, (3.6 - sec) / 1.3)), part = from + (to - from) * (Math.round(turn * 6) / 6);
        const slug = up < 1 ? up : null;
        if (seed !== null) { const a = art.whole.cellState(seed, from).v, b = art.whole.cellState(seed, to).v; show($('liver-art'), art.cell.draw(art.whole.cellState(seed, part), { t, clear, slug, hit: k * 0.4 * Math.min(1, (b - a) * 9) }), GLOW); }
        else if (close) show($('liver-art'), art.lobule.draw(part, { t: (sec / 6) % 1, clear }), 0);
        else show($('liver-art'), art.whole.draw(part, { t, clear, slug, hit: { from, to, k: k * 0.45 } }), GLOW);
        if (sec < 3.6) return true;
        end(); return false;
      }, 14);
    });
  }

  // ---- the limit ------------------------------------------------------------------------
  function openLimit() {
    const l = now();
    $('limit-label').textContent = `Drinks in ${l.year}`; $('limit-amount').value = l.next !== l.limit ? l.next : l.limit ?? '';
    const mine = grams();
    $('limit-grams').replaceChildren(...Liver.STANDARDS.map((g) => el('label', {}, el('input', { type: 'radio', name: 'grams', value: g, checked: g === mine }), `${STANDARD_NAMES[g]}, ${Math.round(g * 10) / 10} g`)));
    checkLimit(); $('limit').showModal(); $('limit-form').scrollTop = 0;
  }
  $('open-limit').onclick = openLimit;
  const typed = () => ($('limit-amount').value.trim() === '' ? NaN : Number($('limit-amount').value));
  function checkLimit() {
    const l = now(), n = typed(), good = Liver.goodLimit(n), later = good && Liver.limitStarts(store.events, n, store.today()) > l.year, days = Math.round(365 / n);
    $('limit-means').textContent = !good ? 'A whole number from 1 to 999.' : n > 365 ? `About ${Math.round(n / 365 * 10) / 10} a day.` : n > 60 ? `About ${Math.round(n / 52 * 10) / 10} a week.` : `About one every ${count(days, 'day')}.`;
    $('limit-rule').textContent = later ? `You have already started ${l.year}, so a higher limit begins on January 1, ${l.year + 1}. Until then it stays ${l.limit}.`
      : l.drinks && l.limit ? 'A lower limit counts right away. A higher one only starts next January.' : 'You can change it until your first drink of the year. After that you can lower it at any time, but raising it has to wait until next January.';
    $('limit-save').disabled = !good; $('limit-save').textContent = later ? `Save for ${l.year + 1}` : 'Save';
  }
  $('limit-amount').addEventListener('input', checkLimit);
  $('limit-form').addEventListener('submit', (e) => {
    e.preventDefault(); if ($('limit-save').disabled) return;
    const l = now(), n = typed(), g = Number($('limit-grams').querySelector(':checked')?.value); let events = store.events;
    if (n !== l.limit || l.next !== l.limit) events = Liver.setLimit(events, n, store.today());
    if (g && g !== grams()) events = Liver.setGrams(events, g, store.today());
    if (events === store.events || change(events)) $('limit').close();
  });

  // ---- how much a drink counts ------------------------------------------------------------
  const poured = () => { const n = Liver.inStandards(Number($('pour-ml').value), Number($('pour-percent').value), grams()); return Liver.goodAmount(n) ? n : null; };
  function checkPour() {
    const n = poured(); $('pour-result').textContent = n ? count(n, 'standard drink') : '';
    $('pour-save').disabled = !n; $('pour-save').textContent = n ? `Use ${n}` : 'Enter the size';
    const same = POURS.findIndex(([, ml, percent]) => ml === Number($('pour-ml').value) && percent === Number($('pour-percent').value));
    $('pour-kinds').querySelectorAll('input').forEach((x, i) => { x.checked = i === same; });
  }
  $('open-pour').onclick = () => {
    $('pour-kinds').replaceChildren(...POURS.map(([name, ml, percent]) => { const box = el('input', { type: 'radio', name: 'pour' }); box.onchange = () => { $('pour-ml').value = ml; $('pour-percent').value = percent; checkPour(); }; return el('label', {}, box, name); }));
    if (!$('pour-ml').value) { $('pour-ml').value = POURS[0][1]; $('pour-percent').value = POURS[0][2]; }
    checkPour(); $('pour').showModal(); $('pour-form').scrollTop = 0;
  };
  for (const id of ['pour-ml', 'pour-percent']) $(id).addEventListener('input', checkPour);
  $('pour-form').addEventListener('submit', (e) => { e.preventDefault(); const n = poured(); if (!n) return; size = n; sizes(); $('pour').close(); });

  // ---- all drinks, and the livers of earlier years ---------------------------------------------
  $('open-drinks').onclick = () => { renderDrinks(); $('drinks').showModal(); $('drink-years').scrollTop = 0; };
  async function renderDrinks() {
    const all = Liver.drinks(store.events), { whole: pic } = await loadLiver();
    $('drink-years').replaceChildren(...Liver.years(store.events, store.today()).map((y) => {
      const canvas = el('canvas', {}); fit(canvas, pic.W, pic.H, 120, 104); show(canvas, pic.draw(y.part), GLOW); canvas.setAttribute('aria-hidden', 'true');
      return el('section', { className: 'week-group' }, el('div', { className: 'liver-year' }, canvas, el('div', {}, el('h3', { textContent: y.year }), el('p', { textContent: y.limit ? `${y.used} of ${y.limit} drinks` : count(y.used, 'drink') }), el('p', { className: 'dim', textContent: y.limit ? LIVER_STAGES[y.stage].name : 'No limit set' }))),
        ...all.filter((d) => Liver.yearOf(d.date) === y.year).map((d) => {
          const row = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: count(d.amount, 'drink') }), el('small', { textContent: longDay(d.date) }), el('b', { textContent: 'Remove' }));
          row.onclick = async () => { if (await ask({ title: 'Remove this entry?', text: `${count(d.amount, 'drink')} on ${longDay(d.date)}. The liver goes back to how it was without it.`, yes: 'Remove', no: 'Keep it' })) change(Liver.deleteDrink(store.events, d.id)); };
          return row;
        }));
    }));
  }

  return { renderButton, resume() { if ($('liver').open) render(); if ($('drinks').open) renderDrinks(); } };
}
