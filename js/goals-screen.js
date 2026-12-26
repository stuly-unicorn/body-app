// The achievements screen: eight blocks to scroll through, each with a picture of what is ahead.
import { goals, brainGoals, reachedOf, COUNT } from './goals-rules.js';
import * as Gut from './gut-rules.js';
import * as Lungs from './lungs-rules.js';
import * as Sports from './sports-rules.js';
import * as Brain from './brain-rules.js';
import { weekOf, weekStart } from './log.js';
import { GOALS } from '../data/goals.js';
import { CHARACTERS, stageName } from '../data/sports.js';
import { stageOf } from '../data/lungs.js';
import { REGIONS, semesterName } from '../data/brain.js';
import { badge, block, EDGE } from '../art/blocks.js';
import { W, H } from '../art/tissue.js';
import { drawSport, loadLungs, lungs } from './pictures.js';
import { blit, column, cycle, fit, show, tablet } from './stage.js';

const GLOW = 30, TEXEL = 4; // TEXEL: screen points for one pixel of the stone
const WITH = { jiujitsu: 'a class', running: 'a run', swimming: 'a swim', cycling: 'a ride' };

// app: the tools of js/app.js that the screen needs.
export function goalsScreen({ $, el, store, count, day, whenClosed, loadGut, loadBrain, gutName, lookOf }) {
  const now = () => weekOf(store.today()), steps = (of) => goals({ ...of, now: now() });
  // list     the eight goals           phase   what the area calls that moment
  // effort   what one step takes       art     loads the pictures: size, glow, frames, and how to draw goal number `at`
  const areas = {
    gut: {
      name: 'Gut', effort: () => `${Gut.GOAL} points`, phase: gutName,
      list: () => { const g = Gut.gut(store.events, store.today()); return steps({ top: Gut.TOP, level: g.step, weeks: g.weeks.map((w) => w.step), earned: g.reached }); },
      art: async () => { const { whole } = await loadGut(); return { w: whole.W, h: whole.H, reach: GLOW, frames: 24, draw: (at, t) => whole.draw(at, { t }) }; },
    },
    brain: {
      name: 'Brain', phase: (at) => `${semesterName(at)}: ${REGIONS[at - 1].name}`,
      list: () => brainGoals(Brain.brain(store.events).semesters),
      art: async () => { const { whole } = await loadBrain(), looks = {}; return { w: whole.W, h: whole.H, reach: GLOW, frames: 24, draw: (at, t) => whole.draw(looks[at] ??= Brain.preview(store.events, at, store.today()), { t, focus: 0 }) }; },
    },
    lungs: {
      name: 'Lungs', effort: () => `${Lungs.lungs(store.events, store.today()).target} minutes`, phase: (at) => `Level ${at}: ${stageOf(at).name}`,
      list: () => { const l = Lungs.lungs(store.events, store.today()); return steps({ top: Lungs.TOP, level: l.level, weeks: l.weeks.map((w) => w.level), earned: l.reached }); },
      art: async () => { await loadLungs(); const pic = lungs('calm'); return { ...pic, draw: (at, t) => pic.draw(at, { t }) }; },
    },
  };
  for (const about of CHARACTERS) {
    const mine = () => Sports.sport(store.events, about.id, store.today());
    areas[about.id] = {
      name: about.name, effort: () => WITH[about.id], phase: (at) => `Level ${at}: ${stageName(about, at)}`,
      list: () => { const s = mine(); return steps({ top: Sports.TOP, level: s.level, weeks: s.weeks, earned: s.trained }); },
      art: async () => { const look = { ...lookOf(mine()), dust: 0 }; return { w: W, h: H, frames: 24, draw: (at, t) => drawSport(about.id, at, look, t) }; },
    };
  }

  // ---- the button at the bottom of each screen ------------------------------------
  function button(b, id) {
    const n = reachedOf(areas[id].list());
    b.replaceChildren('Achievements', el('small', { textContent: `${n} of ${COUNT}` }));
    b.onclick = () => openGoals(id);
  }

  // ---- all areas at once, from the small gold block on the main screen -------------
  const openAll = $('open-goals');
  blit($('goals-badge'), badge());
  openAll.onclick = () => { $('goals-all').showModal(); renderAll(); $('goals-all-list').scrollTop = 0; };
  function renderAll() {
    const all = Object.entries(areas).map(([id, area]) => ({ id, area, list: area.list() })), n = all.reduce((sum, { list }) => sum + reachedOf(list), 0);
    openAll.setAttribute('aria-label', `Achievements: ${n} of ${all.length * COUNT} reached`);
    if (!$('goals-all').open) return;
    $('goals-all-count').textContent = `${n} of ${all.length * COUNT} reached`;
    $('goals-all-list').replaceChildren(...all.map(({ id, area, list }) => {
      const next = list.findIndex((g) => g.state === 'next'), cells = el('span', { className: 'goal-cells' }); cells.setAttribute('aria-hidden', 'true');
      for (const g of list) { const cell = el('i', { className: g.state }); if (g.state === 'next' && g.of > 0) cell.style.setProperty('--part', `${Math.round((g.done / g.of) * 100)}%`); cells.append(cell); }
      const b = el('button', { type: 'button', className: 'goal-area' }, el('b', { textContent: area.name }), el('span', { className: 'much', textContent: `${reachedOf(list)} of ${COUNT}` }), cells,
        el('small', { textContent: next < 0 ? 'Every block reached' : `Next: ${GOALS[id][next][0]}` }));
      b.onclick = () => openGoals(id);
      return b;
    }));
  }

  // ---- the screen -------------------------------------------------------------------
  let shown = null, drawn = '', visit = 0, stop = () => {};
  function openGoals(id) { shown = id; drawn = ''; $('goals').showModal(); render(true); }
  whenClosed('goals', () => { visit += 1; stop(); stop = () => {}; shown = null; $('goal-list').replaceChildren(); });

  function status(g, area) {
    if (shown === 'brain') return g.state === 'reached' ? (g.at === COUNT ? 'Every region is lit.' : 'Every result is in.') : g.at === COUNT ? 'Lights up when all eight semesters are done.' : g.of ? `${g.done} of ${count(g.of, 'result')} in.` : g.state === 'next' ? 'Add your courses for this semester to start.' : '';
    if (g.state === 'reached') return `Reached in week ${g.week}`;
    return `${count(g.left, 'more week')} with ${area.effort()}\nEarliest: ${g.week === now() ? 'this week' : day(weekStart(g.week))}`;
  }
  function card(g, i, area, art) {
    const [name, line] = GOALS[shown][i], canvas = el('canvas', { className: 'goal-art' }), rock = el('canvas', { className: 'rock' }), more = status(g, area);
    const text = line ?? REGIONS[i].lit, cells = g.state === 'next' && g.of > 0;
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', text); rock.setAttribute('aria-hidden', 'true');
    fit(canvas, art.w, art.h, column() - 40 - 2 * TEXEL * EDGE, Math.max(170, Math.min(tablet() ? 420 : 270, innerHeight * 0.36)));
    const bar = el('div', { className: 'goal-bar' }, ...(cells ? Array.from({ length: g.of }, (_, k) => el('i', { className: k < g.done ? 'on' : '' })) : [])); bar.setAttribute('aria-hidden', 'true');
    const box = el('li', { className: `goal ${g.state}` }, rock, el('div', { className: 'window' }, canvas,
      el('div', { className: 'goal-name' }, el('h3', { textContent: name }), el('b', { textContent: g.state === 'reached' ? 'Reached' : g.state === 'next' ? 'Next' : '' })),
      el('p', { className: 'dim', textContent: area.phase(g.at) }), el('p', { textContent: text }), ...(cells ? [bar] : []), ...(more ? [el('p', { className: 'goal-more', textContent: more })] : [])));
    return { g, box, canvas, rock };
  }
  async function render(fresh = false) {
    const area = areas[shown], list = area.list(), key = JSON.stringify([shown, list, innerWidth, innerHeight, now()]);
    if (key === drawn) return;
    drawn = key; const mine = ++visit, still = () => mine === visit;
    stop(); stop = () => {};
    $('goals-count').textContent = `${area.name}: ${reachedOf(list)} of ${COUNT} reached`;
    let art;
    try { art = await area.art(); } catch (e) { console.error('Could not load the pictures', e); drawn = ''; return; }
    if (!still()) return;
    const cards = list.map((g, i) => card(g, i, area, art)), at = Math.max(0, list.findIndex((g) => g.state === 'next')), all = list.every((g) => g.state === 'reached'), main = all ? COUNT - 1 : at;
    $('goal-list').replaceChildren(...cards.map((c) => c.box));
    const sizes = cards.map(({ box }) => [Math.round(box.offsetWidth / TEXEL), Math.round(box.offsetHeight / TEXEL)]);
    cards.forEach(({ g, rock }, i) => blit(rock, block(g.state, ...sizes[i])));
    if (fresh) $('goal-list').parentElement.scrollTop = main ? cards[main].box.offsetTop - 46 : 0; // the next one first, with the edge of the one before it
    // One picture at a time, starting with the ones on screen, so the phone never has to wait for all eight.
    const order = [...cards.slice(main), ...cards.slice(0, main).reverse()];
    for (const { g, canvas } of order) { await new Promise((r) => setTimeout(r)); if (!still()) return; show(canvas, art.draw(g.at, 0), art.reach); }
    stop = cycle(cards[main].canvas, art.frames, (t) => art.draw(cards[main].g.at, t), 9, art.reach);
  }
  return { button, resume: () => { renderAll(); if (shown && $('goals').open) render(); } };
}
