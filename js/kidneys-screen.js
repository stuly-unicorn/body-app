// The screens of the kidneys: the kidneys themselves, adding sodium, and the list of what was entered.
import * as Kidneys from './kidneys-rules.js';
import * as Log from './log.js';
import { stageOf, MICRO, PARTS } from '../data/kidneys.js';
import { microNames } from './micro.js';
import { learnMode } from './learn.js';
import { glowing } from '../art/scan.js';
import { changes } from '../art/titanium.js';
import { drawTableKidneys } from '../art/table.js';
import { blit, calm, cycle, fitPart, fitWide, loop, playUpgrade, show } from './stage.js';

const GLOW = 17, PART = [8, 2, 288, 292], QUICK = [50, 100, 250, 500, 750, 1000]; // PART: from one kidney to the other
const mg = (n) => `${n.toLocaleString('en-US')} mg`, levelName = (l) => (l === 0 ? stageOf(0)[0] : `Level ${l > 0 ? '+' : '-'}${Math.abs(l)}: ${stageOf(l)[0]}`);
const color = (l) => (l < 0 ? ['#ffb03a', '#f4702a', '#d8402a', '#a03038'][Math.floor((-l - 1) / 3)] : ['#ffd65e', '#93f5ff', '#25cdea', '#d8e6ff'][l <= 8 ? 0 : l <= 16 ? 1 : l <= 20 ? 2 : 3]);
let art = null; // the large picture, loaded once the app is running
export const loadKidneys = () => (art ??= Promise.all([import('../art/fine/kidneys.js'), import('../art/nephron.js'), import('../art/tubule-cell.js'), import('../art/micro-kit.js')]).then(([whole, nephron, cell, { lens }]) => ({ FW: whole.FW, FH: whole.FH, draw: whole.draw, nephron, cell, lens })).catch((e) => { art = null; throw e; }));
const VIEWS = [null, 'nephron', 'cell'], LENS = ['Microscope', 'One cell', 'Zoom out']; // the views from far to near, and the button in each of them

// app: the tools of js/app.js that the screens need.
export function kidneysScreen({ $, el, store, change, ask, whenClosed, day, longDay }) {
  let stop = () => {}, busy = false, logo = null, picked = null, near = 0, zooming = false; // near: 0 both kidneys, 1 one nephron, 2 one cell of it. picked: a day chosen by hand, otherwise today
  const now = () => Kidneys.kidneys(store.events, store.today()), date = () => (picked && picked <= store.today() ? picked : store.today());
  const latest = () => { const e = Kidneys.lastEntry(store.events); return e && (e.date === store.today() || Log.localDate(new Date(e.at)) === Log.localDate()) ? e : null; }; // can be taken back on the day it was entered

  const names = microNames({ $, el, id: 'kidneys' });
  const learn = learnMode({ $, el, id: 'kidneys', places: ['organ', 'tube', 'cell'], load: () => import('../data/learn-kidneys.js'), at: () => (zooming || busy ? null : near), stop: () => { stop(); stop = () => {}; }, back: (n) => { near = n; names.clear(); render(); } });

  // ---- the button on the table ------------------------------------------------
  function renderButton() {
    const k = now(), b = $('open-kidneys');
    if (k.level !== logo) { logo = k.level; blit($('kidneys-logo'), drawTableKidneys(k.level < 0 ? k.level / -Kidneys.LOWEST : k.level / Kidneys.TOP)); }
    b.style.setProperty('--part', `${(k.left / Kidneys.LIMIT) * 100}%`);
    b.setAttribute('aria-label', `Kidneys: ${levelName(k.level)}. ${k.over ? `${mg(k.over)} of sodium over the limit today` : `${mg(k.left)} of sodium left today`}`);
  }
  $('open-kidneys').onclick = async () => {
    const seen = store.kidneysSeen(), to = now().level;
    picked = null; near = 0; names.clear(); learn.off(); $('kidneys').showModal(); $('kidneys-own').scrollTop = 0;
    if (seen !== null && seen !== to) await move(seen, to); else render(); // a level earned overnight is shown the first time the kidneys are opened
  };
  whenClosed('kidneys', () => { stop(); stop = () => {}; zooming = false; learn.off(); });

  // ---- the kidneys --------------------------------------------------------------------
  async function picture() {
    const canvas = $('kidneys-art'), pic = await loadKidneys();
    if (!$('kidneys').open || busy || zooming || learn.on) return;
    const { level } = now();
    stop(); fitPart(canvas, { W: pic.FW, H: pic.FH }, PART);
    canvas.setAttribute('aria-label', near ? `${near === 1 ? 'One nephron' : 'One cell of a tubule'}, ${levelName(level)}. ${micro(level)}` : `The kidneys. ${stageOf(level).join('. ')}`);
    stop = near ? cycle(canvas, 72, (t) => pic[VIEWS[near]].draw(level, { t }), 12, 0) : cycle(canvas, 30, (t) => pic.draw(level, { t }), 9, GLOW); lookUp(pic, level);
  }
  const micro = (level) => MICRO[VIEWS[near]].findLast(([from]) => level >= from)[1];
  function lookUp(pic, level) { // the button and the names that belong to the view
    learn.zoomed(near > 0); $('kidneys-lens').textContent = LENS[near]; $('kidneys-text').textContent = !near ? stageOf(level)[1] : near === 1 ? `${pic.nephron.pumps(level)} pumps at work in this picture.` : `${pic.cell.DOORS(level)} doors and ${pic.cell.PUMPS(level)} sodium ${pic.cell.PUMPS(level) === 1 ? 'pump' : 'pumps'} at work.`;
    names.show(near ? { key: VIEWS[near], list: PARTS[VIEWS[near]], at: pic[VIEWS[near]].parts(level), text: micro(level), W: pic.FW, H: pic.FH } : null);
  }
  // The microscope: from both kidneys to one nephron, then to one cell, and from there back out.
  $('kidneys-lens').onclick = async () => {
    if (zooming || busy) return; zooming = true;
    const pic = await loadKidneys(), { level } = now(), from = near, to = (near + 1) % 3, shown = (n) => (n ? pic[VIEWS[n]].draw(level) : glowing(pic.draw(level), GLOW)), a = shown(from), b = shown(to), spot = from === 1 ? pic.nephron.CELL_SPOT : [66, 90];
    near = to; names.clear(); stop(); lookUp(pic, level); const end = () => { zooming = false; picture(); }; if (calm()) return end();
    stop = loop((_, sec) => { if (!$('kidneys').open) { zooming = false; return false; } const p = Math.min(1, sec / 1.1); blit($('kidneys-art'), to ? pic.lens(a, b, p, spot) : pic.lens(b, a, 1 - p, spot)); if (p < 1) return true; end(); return false; }, 24);
  };
  // 12 boxes for the damage on the left, the healthy start as a line, 24 boxes for the upgrades.
  function bar(box, level, fresh = null) {
    const cells = Array.from({ length: Kidneys.TOP - Kidneys.LOWEST + 1 }, (_, i) => {
      const l = Kidneys.LOWEST + i, on = l === 0 || (l < 0 ? l >= level : l <= level), c = el('i', { className: `${l === 0 ? 'start' : on ? 'on' : ''}${l === fresh ? ' new' : ''}` });
      if (l) c.style.setProperty('--c', color(l)); return c;
    });
    box.replaceChildren(el('div', { className: 'both-ways' }, ...cells));
  }
  function note(k) {
    if (Log.weekOf(store.today()) < 1) return `Week 1 starts ${day(Log.WEEK_ONE)}.`;
    if (k.over) return `${mg(k.over)} over today. ${k.days.at(-1).change ? 'That cost one level, and the' : 'The'} 3 days start again tomorrow.`;
    if (!k.mg) return 'Nothing added yet today. A day without entries changes nothing.';
    return k.row + 1 === Kidneys.ROW ? (k.level === Kidneys.TOP ? 'Stay under the limit today to keep the kidneys at their best.' : 'Stay under the limit today, and the kidneys go up one level tomorrow.') : `Stay under the limit today, and it counts as day ${k.row + 1} of ${Kidneys.ROW}.`;
  }
  function render() {
    const k = now(), last = latest(), early = Log.weekOf(store.today()) < 1;
    if (!busy) { picture(); store.noteKidneysSeen(k.level); }
    $('kidneys-level').textContent = levelName(k.level); bar($('kidneys-bar'), k.level);
    if (!near) $('kidneys-text').textContent = stageOf(k.level)[1];
    $('kidneys-today').textContent = `${k.mg.toLocaleString('en-US')} of ${mg(Kidneys.LIMIT)} sodium today`;
    $('kidneys-meter').style.setProperty('--part', `${Math.min(100, (k.mg / Kidneys.LIMIT) * 100)}%`); $('kidneys-meter').parentElement.classList.toggle('over', k.over > 0);
    $('kidneys-note').textContent = note(k);
    $('kidneys-pips').replaceChildren(...Array.from({ length: Kidneys.ROW }, (_, i) => el('i', { className: i < k.row ? 'on' : '' })));
    $('kidneys-row').textContent = `${k.row} of ${Kidneys.ROW} good days`;
    $('kidneys-undo').hidden = !last; if (last) $('kidneys-undo').setAttribute('aria-label', `Undo the last entry: ${mg(last.mg)}, ${longDay(last.date)}`);
    $('kidneys-add').textContent = early ? `Starts ${day(Log.WEEK_ONE)}` : 'Add sodium'; $('kidneys-add').disabled = early;
    $('open-sodium').hidden = !Kidneys.lastEntry(store.events);
    $('kidneys-jump').hidden = !store.testing; $('kidneys-jump-range').value = k.level; $('kidneys-jump-value').textContent = k.level;
  }
  $('kidneys-undo').onclick = () => { const e = latest(); if (e && !busy) change(Kidneys.deleteSodium(store.events, e.id)); };
  $('kidneys-jump-range').addEventListener('input', (e) => { $('kidneys-jump-value').textContent = e.target.value; });
  $('kidneys-jump-range').addEventListener('change', (e) => change(Kidneys.jumpKidneys(store.events, Number(e.target.value), store.today())));

  // From one level to another: an upgrade gets its own screen, damage creeps in slowly.
  async function move(from, to) {
    busy = true; stop(); zooming = false;
    try {
      const pic = await loadKidneys(); render(); if (near) lookUp(pic, to); store.noteKidneysSeen(to);
      if (to > from) await upgrade(pic, from, to); else await slip(pic, from, to);
    } finally { busy = false; }
    if ($('kidneys').open) { if (now().level === to) picture(); else render(); } // an entry can be removed meanwhile
  }
  function slip(pic, from, to) {
    const canvas = $('kidneys-art'), stages = []; bar($('kidneys-bar'), to, to || null);
    if (calm() || !$('kidneys').open) return;
    fitPart(canvas, { W: pic.FW, H: pic.FH }, PART); $('kidneys-own').scrollTo({ top: 0, behavior: 'smooth' });
    return new Promise((done) => {
      stop = loop((_, sec) => {
        if (!$('kidneys').open) { done(); return false; }
        const p = Math.min(1, sec / 2.2), n = Math.round(p * 10); stages[n] ??= (near ? pic[VIEWS[near]] : pic).draw(from + ((to - from) * n) / 10, { t: p * 0.6 }); show(canvas, stages[n], near ? 0 : GLOW);
        if (p < 1) return true; done(); return false;
      }, 12);
    });
  }
  async function upgrade(pic, from, to) {
    const box = $('reveal'), next = $('reveal-next'), canvas = $('reveal-art'), big = to === 0 || to % 8 === 0, [name, text] = stageOf(to); let still = () => {};
    box.showModal(); $('reveal-skip').hidden = true;
    $('reveal-who').textContent = 'Kidneys'; $('reveal-title').textContent = name; $('reveal-text').textContent = text;
    box.classList.toggle('big-moment', big); box.classList.add('wait'); bar($('reveal-bar'), from); fitWide(canvas, { W: pic.FW, H: pic.FH }, 360); next.textContent = 'Done';
    const kind = to <= 0 ? 'cool' : to <= 8 ? 'gold' : 'power', a = pic.draw(from), b = pic.draw(to);
    still = playUpgrade(canvas, { mirror: false, reach: GLOW, slow: true, draw: (l) => pic.draw(l), focus: () => ({ kind, points: changes(a, b, 24) }) }, {
      from, to, big, onDone: () => { box.classList.remove('wait'); bar($('reveal-bar'), to, to || null); }, rest: () => { still = cycle(canvas, 30, (t) => pic.draw(to, { t }), 9, GLOW); },
    });
    await new Promise((resolve) => { next.onclick = resolve; box.oncancel = resolve; });
    still(); if (box.open) box.close();
  }

  // ---- adding sodium ------------------------------------------------------------------------
  const typed = () => { const v = $('salt-amount').value.trim(); return v === '' ? NaN : Number(v); };
  $('kidneys-add').onclick = () => {
    if (busy) return; picked = null; $('salt-amount').value = '';
    $('salt-quick').replaceChildren(...QUICK.map((n) => { const b = el('button', { type: 'button', className: 'mid', textContent: `+${n.toLocaleString('en-US')}` }); b.setAttribute('aria-label', `Add ${mg(n)}`); b.onclick = () => { $('salt-amount').value = (typed() || 0) + n; check(); }; return b; }));
    const field = $('salt-date'); field.min = Log.WEEK_ONE; field.max = store.today(); field.value = store.today();
    check(); $('salt').showModal(); $('salt-form').scrollTop = 0;
  };
  function check() {
    const n = typed(), good = Kidneys.goodMg(n), d = date(), sum = Kidneys.sodiumOn(store.events, d) + (good ? n : 0), when = d === store.today() ? 'Today' : day(d);
    $('salt-save').disabled = !good; $('salt-save').textContent = good ? `Add ${mg(n)}` : 'Add';
    $('salt-sum').textContent = $('salt-amount').value.trim() && !good ? 'Type a whole number from 1 to 20,000.' : `${when}: ${sum.toLocaleString('en-US')} of ${mg(Kidneys.LIMIT)}${sum > Kidneys.LIMIT ? `, ${(sum - Kidneys.LIMIT).toLocaleString('en-US')} over the limit` : ''}`;
    $('salt-sum').classList.toggle('over', sum > Kidneys.LIMIT);
  }
  $('salt-amount').addEventListener('input', check);
  $('salt-date').onchange = (e) => { const d = e.target.value; picked = Log.isDate(d) && d >= Log.WEEK_ONE && d < store.today() ? d : null; e.target.value = date(); check(); };
  $('salt-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const n = typed(); if (!Kidneys.goodMg(n) || busy) return;
    const from = now().level, after = Kidneys.addSodium(store.events, n, date()), to = Kidneys.kidneys(after, store.today()).level;
    busy = from !== to; // the picture waits for the change to be shown
    if (!change(after)) { busy = false; return; }
    $('salt').close(); if (from !== to) await move(from, to); else render();
  });

  // ---- what was entered ------------------------------------------------------------------------
  $('open-sodium').onclick = () => { renderList(); $('sodium').showModal(); $('sodium-days').scrollTop = 0; };
  function renderList() {
    const all = Kidneys.entries(store.events), days = [...new Set(all.map((e) => e.date))], k = now();
    $('sodium-days').replaceChildren(...(all.length ? days.map((d) => {
      const sum = Kidneys.sodiumOn(store.events, d), move = k.days.find((x) => x.date === d)?.change ?? 0;
      return el('section', { className: 'week-group' }, el('h3', {}, longDay(d), el('span', { className: sum > Kidneys.LIMIT ? 'over' : '', textContent: `${mg(sum)}${move ? `, ${move > 0 ? 'up' : 'down'} one level` : ''}` })), ...all.filter((e) => e.date === d).map((e) => {
        const b = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: mg(e.mg) }), el('b', { textContent: 'Remove' }));
        b.onclick = async () => { if (await ask({ title: 'Remove this entry?', text: `${mg(e.mg)} on ${longDay(d)}. The levels are worked out again without it.`, yes: 'Remove', no: 'Keep it' })) change(Kidneys.deleteSodium(store.events, e.id)); };
        return b;
      }));
    }) : [el('p', { textContent: 'Nothing yet. Everything you add shows up here.' })]));
  }

  return { renderButton, resume() { if ($('kidneys').open && !busy) render(); if ($('sodium').open) renderList(); } };
}
