// The screens of the brain: the brain itself, one neuron close up, and what happens after a good or a bad week of sleep.
import * as Brain from './brain-rules.js';
import { REGIONS, RATING_NAMES, RATING_HELP, STEP_TEXT } from '../data/brain.js';
import { weekOf, weekStart, WEEK_ONE } from './log.js';
import { dayFor, usualWeek } from './checkin-rules.js';
import { drawTableBrain } from '../art/table.js';
import { changes } from '../art/titanium.js';
import { glowing } from '../art/scan.js';
import { blit, calm, cycle, fitWide, loop, playUpgrade, show } from './stage.js';
import { learnMode } from './learn.js';

const GLOW = 30, OWN = 0; // OWN: the neuron has a background of its own
let art = null; // the large pictures, loaded once the app is running
export const loadBrain = () => (art ??= Promise.all([import('../art/brain.js'), import('../art/neuron.js')]).then(([whole, neuron]) => ({ whole, neuron })).catch((e) => { art = null; throw e; }));

// app: the tools of js/app.js that the screens need.
export function brainScreens({ $, el, store, change, whenClosed, count, day, range, wake }) {
  let chosen = 1, open = null, week = 1, busy = false, stopBrain = () => {}, stopNeuron = () => {}, stopReveal = () => {};
  const now = () => Brain.brain(store.events, store.today()), region = (n) => REGIONS[n - 1], thisWeek = () => weekOf(store.today());
  const growing = (step) => Math.min(Brain.REGIONS, Math.floor(step / Brain.SIZE) + 1); // the region that gets the next neuron
  const title = (step) => (step >= Brain.TOP ? 'Fully awake' : step ? `${step} of ${Brain.TOP} neurons` : 'Healthy and ready');

  const learn = learnMode({ $, el, id: 'brain', places: ['organ'], always: true, load: () => import('../data/learn-brain.js'), at: () => (busy ? null : 0), stop: () => { stopBrain(); stopBrain = () => {}; }, back: () => render() }); // no microscope here, so the switch is always there

  // ---- the button on the table ------------------------------------------------
  blit($('brain-logo'), drawTableBrain());
  function renderButton() {
    const { step } = now(), b = $('open-brain');
    b.style.setProperty('--part', `${(step / Brain.TOP) * 100}%`);
    b.setAttribute('aria-label', `Brain: ${step} of ${Brain.TOP} neurons`);
  }
  $('open-brain').onclick = () => { chosen = growing(now().step); week = Math.max(1, usualWeek(store.today())); learn.off(); $('brain').showModal(); $('brain').querySelector('.scroll').scrollTop = 0; render(); };
  whenClosed('brain', () => { stopBrain(); stopBrain = () => {}; learn.off(); });

  // ---- the brain --------------------------------------------------------------------
  async function picture() {
    const canvas = $('brain-art'), { whole } = await loadBrain();
    if (!$('brain').open || busy || learn.on) return;
    const b = now(), all = b.step >= Brain.TOP;
    stopBrain(); fitWide(canvas, whole, 330);
    canvas.setAttribute('aria-label', `The brain with ${count(b.step, 'neuron')} and ${count(b.finished.length, 'finished region')}`);
    stopBrain = cycle(canvas, 24, (t) => whole.draw(b.regions, { t, focus: all ? 0 : chosen }), 9, GLOW);
  }
  // 48 cells in the colors of the regions.
  function bar(box, step, fresh) {
    box.replaceChildren(...[0, 24].map((base) => el('div', { className: 'by-six' }, ...Array.from({ length: 24 }, (_, i) => { const n = base + i + 1, cell = el('i', { className: `${n <= step ? 'on' : ''}${n === fresh ? ' new' : ''}` }); cell.style.setProperty('--c', region(Math.ceil(n / Brain.SIZE)).color); return cell; }))));
  }
  function render() {
    const b = now(), started = thisWeek() >= 1; week = Math.max(1, Math.min(week, Math.max(1, thisWeek())));
    const rated = Brain.ratingOf(store.events, week), current = week === thisWeek();
    picture();
    $('brain-step').textContent = title(b.step); bar($('brain-bar'), b.step);
    $('brain-text').textContent = b.step ? `${STEP_TEXT[b.step - 1]}.` : 'A good week of sleep grows the first neuron.';
    $('brain-note').textContent = b.step >= Brain.TOP ? 'All eight regions work together. Good sleep keeps it that way.' : `${count(Brain.SIZE - (b.step % Brain.SIZE), 'more good week')} until the ${region(growing(b.step)).name.toLowerCase()} lights up.`;
    $('brain-regions').replaceChildren(...REGIONS.map((r, i) => {
      const n = b.regions[i].neurons.length, row = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: r.name }), el('small', { textContent: n >= Brain.SIZE ? r.lit : r.means }), el('b', { textContent: n >= Brain.SIZE ? 'Lit' : `${n} of ${Brain.SIZE}` }));
      row.setAttribute('aria-pressed', i + 1 === chosen);
      row.onclick = () => { chosen = i + 1; render(); $('brain-regions').children[i].focus({ preventScroll: true }); $('brain').querySelector('.scroll').scrollTo({ top: 0, behavior: calm() ? 'instant' : 'smooth' }); };
      return row;
    }));
    $('brain-weeks').hidden = thisWeek() < 2;
    for (const x of $('brain-weeks').children) x.setAttribute('aria-pressed', (x.dataset.week === 'this') === current);
    $('brain-ask').textContent = !started ? `Week 1 starts ${day(WEEK_ONE)}` : current ? 'How are you sleeping this week?' : `How did you sleep, ${range(week)}?`;
    $('brain-rate').replaceChildren(...Brain.RATINGS.map((r) => {
      const x = el('button', { type: 'button', textContent: RATING_NAMES[r], disabled: !started }); x.dataset.rating = r;
      x.setAttribute('aria-pressed', r === rated); x.onclick = () => rate(r === rated ? null : r);
      return x;
    }));
    $('brain-help').textContent = !rated ? RATING_HELP : { good: 'A good week adds a neuron.', okay: 'An okay week keeps your brain as it is.', bad: 'A bad week takes one neuron back.' }[rated] + ' Tap your answer again to take it out.';
    $('brain-jump').hidden = !store.testing; $('brain-jump-range').value = b.step; $('brain-jump-value').textContent = b.step;
  }
  $('brain-weeks').addEventListener('click', (e) => { const w = e.target.closest('button')?.dataset.week; if (w) { week = thisWeek() - (w === 'this' ? 0 : 1); render(); } });
  $('brain-art').addEventListener('click', async (e) => {
    const { whole } = await loadBrain(), box = $('brain-art').getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * whole.W, y = ((e.clientY - box.top) / box.height) * whole.H;
    const id = whole.hit(now().regions, x, y), at = whole.regionAt(x, y);
    if (id) { chosen = Math.ceil(id / Brain.SIZE); render(); openNeuron(id); } else if (at) { chosen = at; render(); }
  });
  $('brain-jump-range').addEventListener('input', (e) => { $('brain-jump-value').textContent = e.target.value; });
  $('brain-jump-range').addEventListener('change', (e) => { const n = Number(e.target.value); chosen = growing(n); change(Brain.jumpBrain(store.events, n, store.today())); });

  async function rate(rating) {
    if (busy) return;
    const before = store.events, after = Brain.rateSleep(before, rating, dayFor(week, store.today()));
    busy = true; if (!change(after)) { busy = false; return; }
    render(); // the new answer shows at once, the picture waits for the reveal
    // Taking an answer out, or changing good to okay, is a correction and needs no show.
    if (rating === 'good' || rating === 'bad') await reveal(before, after); else busy = false;
    chosen = growing(now().step); resume();
  }

  // ---- one neuron ---------------------------------------------------------------------
  function openNeuron(id) { open = id; $('neuron').showModal(); renderNeuron(); }
  whenClosed('neuron', () => { stopNeuron(); stopNeuron = () => {}; open = null; });
  async function renderNeuron() {
    const b = now(), its = b.neurons[open - 1]; if (open > b.step) { $('neuron').close(); return; }
    $('neuron-title').textContent = `Neuron ${open}`; $('neuron-text').textContent = `${STEP_TEXT[open - 1]}.`;
    $('neuron-where').textContent = `${region(Math.ceil(open / Brain.SIZE)).name}.${its ? ` Grew in week ${its}, ${range(weekOf(weekStart(its)))}.` : ''}`;
    const { neuron } = await loadBrain(); if (!open || busy) return;
    const cell = Brain.neuron(open); stopNeuron(); fitWide($('neuron-art'), neuron, 480); $('neuron-art').setAttribute('aria-label', `Neuron ${open}, close up`);
    stopNeuron = cycle($('neuron-art'), 24, (t) => neuron.draw(cell, { t }), 9, OWN);
  }

  // ---- after a week of sleep -----------------------------------------------------------------------
  function regionBar(n, filled, fresh) { const row = el('div', {}, ...Array.from({ length: Brain.SIZE }, (_, i) => { const cell = el('i', { className: `${i < filled ? 'on' : ''}${fresh && i === filled - 1 ? ' new' : ''}` }); cell.style.setProperty('--c', region(n).color); return cell; })); row.style.gridTemplateColumns = `repeat(${Brain.SIZE}, 1fr)`; $('reveal-bar').replaceChildren(row); }
  const answer = () => new Promise((resolve) => { $('reveal-next').onclick = () => resolve(true); $('reveal').oncancel = () => resolve(false); });

  // Shows what changed between two lists of entries: a neuron that grew, or one that was lost.
  async function reveal(before, after) {
    const { from, to, lit, all } = Brain.compareBrain(before, after); if (from === to) { busy = false; return; }
    busy = true;
    try {
      const { whole, neuron } = await loadBrain(), box = $('reveal'), canvas = $('reveal-art'), up = to > from, id = up ? to : from, its = Math.ceil(id / Brain.SIZE), at = (p) => neuron.draw(Brain.neuron(id, p), { t: 0 });
      stopBrain(); stopNeuron(); stopReveal(); if (!box.open) box.showModal(); box.classList.remove('big-moment'); box.classList.add('wait');
      $('reveal-who').textContent = `Brain, ${region(its).name.toLowerCase()}`; $('reveal-next').textContent = lit ? 'Next' : 'Done'; fitWide(canvas, neuron, 330);
      $('reveal-title').textContent = up ? `Neuron ${to} of ${Brain.TOP}` : from - to === 1 ? 'One neuron lost' : `${from - to} neurons lost`;
      $('reveal-text').textContent = up ? `${STEP_TEXT[to - 1]}.` : 'A bad week of sleep takes one back. The next good week grows it again.';
      if (!up && from - to > 1) $('reveal-text').textContent = 'The good week no longer counts, and a bad week takes one more. The next good week grows one again.';
      const start = (id - 1) % Brain.SIZE; regionBar(its, up ? start : start + 1);
      const done = () => { box.classList.remove('wait'); regionBar(its, up ? start + 1 : start, up); };
      if (up) stopReveal = playUpgrade(canvas, { mirror: false, reach: OWN, slow: true, draw: at, focus: () => ({ kind: 'power', points: changes(at(0), at(1), 24) }) }, { from: 0, to: 1, onDone: done, rest: () => { const cell = Brain.neuron(id); stopReveal = cycle(canvas, 24, (t) => neuron.draw(cell, { t }), 9, OWN); } });
      else if (calm()) { show(canvas, at(0), OWN); done(); }
      else { const kept = new Map(), part = (p) => { const k = Math.round(p * 16) / 16; if (!kept.has(k)) kept.set(k, at(k)); return kept.get(k); }; stopReveal = loop((_, sec) => { const p = Math.max(0, Math.min(1, (sec - 0.6) / 2)); show(canvas, part(1 - p), OWN); if (p < 1) return true; done(); return false; }, 14); }
      if (await answer() && lit) await revealRegion(whole, to, lit, all);
      stopReveal(); stopReveal = () => {}; if (box.open) box.close();
    } catch (e) { console.error('Could not show the brain', e); if ($('reveal').open) $('reveal').close(); } // the answer is saved either way
    busy = false;
  }
  async function revealRegion(whole, step, lit, all) {
    const box = $('reveal'), canvas = $('reveal-art'), r = region(lit), list = Brain.regionsAt(step), at = (p) => whole.draw(list.map((x) => (x.region === lit ? { ...x, lit: p } : x)), { t: 0, sharp: all }), last = list[lit - 1].neurons.at(-1);
    stopReveal(); box.classList.add('big-moment', 'wait'); $('reveal-who').textContent = 'Brain'; $('reveal-title').textContent = all ? 'Everything fires together' : `${r.name} lights up`; $('reveal-text').textContent = all ? '48 neurons, eight regions, one storm of electricity. Now watch your whole body.' : r.lit;
    $('reveal-next').textContent = all ? 'See your body' : 'Done';
    const cells = (k) => { $('reveal-bar').replaceChildren(el('div', {}, ...REGIONS.map((x, i) => { const cell = el('i', { className: i + 1 < lit || (k && i + 1 === lit) ? `on${i + 1 === lit ? ' new' : ''}` : '' }); cell.style.setProperty('--c', x.color); return cell; }))); $('reveal-bar').firstChild.style.gridTemplateColumns = `repeat(${REGIONS.length}, 1fr)`; };
    cells(false); fitWide(canvas, whole, 330);
    const start = () => { stopReveal = playUpgrade(canvas, { mirror: false, reach: GLOW, slow: true, draw: at, focus: () => ({ kind: 'power', points: changes(at(0), at(1), 24) }) }, { from: 0, to: 1, big: true, onDone: () => { box.classList.remove('wait'); cells(true); }, rest: () => { stopReveal = cycle(canvas, 24, (t) => whole.draw(list, { t }), 9, GLOW); } }); };
    if (all && !calm()) { // the last one: from a single neuron out to the whole brain
      const pic = glowing(at(0), GLOW), spot = whole.spotOf(lit, last.spot); stopReveal = loop((_, sec) => { const p = Math.min(1, sec / 3); blit(canvas, whole.farther(pic, spot, p)); if (p < 1) return true; start(); return false; }, 24);
    } else start();
    if (await answer() && all) { for (const id of ['reveal', 'neuron', 'brain']) if ($(id).open) $(id).close(); wake(); }
  }

  function resume() { if (busy) return; if ($('brain').open) render(); if ($('neuron').open) renderNeuron(); }
  return { renderButton, resume, reveal };
}
