// The sports: four characters to swipe through, each with its level, its extra parts and what this week still needs.
import * as Log from './log.js';
import * as Sports from './sports-rules.js';
import { CHARACTERS, stageName } from '../data/sports.js';
import { drawTableSports } from '../art/table.js';
import { W, H } from '../art/tissue.js';
import { drawSport } from './pictures.js';
import { blit, show, fit, cycle, calm } from './stage.js';

const ACTION = { running: 'Log a run', swimming: 'Log a swim', cycling: 'Log a ride', jiujitsu: 'Log jiu-jitsu' };

// app: the tools of js/app.js that the screen needs. artRoom: how large a picture may get. frozen: whether the levels are frozen.
export function sportsScreen({ $, el, store, change, whenClosed, count, day, choices, artRoom, frozen, openLog, goalsButton }) {
  const week = () => Log.weekOf(store.today());
  let stopSport = () => {}, shown = 0; // which sport is on screen
  blit($('sports-logo'), drawTableSports());
  const lookOf = (s) => ({ level: s.level, extra: s.extra, tank: s.tank, parts: s.parts, dust: s.dust, ...choices() });
  function renderSportsButton() {
    const all = Sports.allSports(store.events, store.today());
    $('open-sports').setAttribute('aria-label', `Sports: ${CHARACTERS.map((s) => `${s.name} level ${all[s.id].level}`).join(', ')}`);
  }
  const panels = CHARACTERS.map((s, i) => {
    const p = { canvas: el('canvas', { className: 'closeup' }), title: el('p', { className: 'step' }), bar: el('div', { className: 'bars' }), text: el('p'), week: el('p', { className: 'dim' }), extras: el('div', { className: 'extras' }), out: el('output'), range: el('input', { type: 'range', min: 0, max: Sports.TOP, step: 1, ariaLabel: 'Jump to level' }) };
    p.canvas.setAttribute('role', 'img'); p.bar.setAttribute('aria-hidden', 'true');
    p.jump = el('label', { className: 'jump' }, 'Jump to level ', p.out, p.range);
    p.range.oninput = () => { p.out.textContent = p.range.value; };
    p.range.onchange = () => change(Sports.jumpSport(store.events, s.id, Number(p.range.value), store.today()));
    $('sports-track').append(el('section', { className: 'panel', ariaLabel: s.name }, p.canvas, p.title, p.bar, p.text, p.week, p.extras, p.jump));
    const dot = el('button', { type: 'button', ariaLabel: s.name }); dot.onclick = () => showSport(i, true); $('sports-dots').append(dot); p.dot = dot;
    return p;
  });
  function showSport(i, smooth = false) { const t = $('sports-track'); t.scrollTo({ left: i * t.clientWidth, behavior: smooth && !calm() ? 'smooth' : 'instant' }); }
  $('open-sports').onclick = () => { $('sports').showModal(); renderSports(); showSport(shown); };
  whenClosed('sports', () => stopSport());
  $('sports-track').addEventListener('scroll', () => { const t = $('sports-track'), i = Math.round(t.scrollLeft / (t.clientWidth || 1)); if (i !== shown && panels[i]) { shown = i; wakeSport(); } }, { passive: true });
  const resumeSports = () => { if ($('sports').open && !document.querySelector('#log[open], #reveal[open]')) renderSports(); };

  const pips = (n) => { const box = el('span', { className: 'pips' }); for (let i = 0; i < 3; i++) box.append(el('i', { className: i < n ? 'on' : '' })); return box; };
  function renderSports() {
    const all = Sports.allSports(store.events, store.today()), w = week(), { unit } = choices(), cold = frozen();
    stopSport();
    CHARACTERS.forEach((about, i) => {
      const s = all[about.id], p = panels[i], look = lookOf(s), left = Sports.REST - s.quiet;
      fit(p.canvas, W, H, ...artRoom(about.tank ? 500 : 440));
      p.canvas.setAttribute('aria-label', s.level ? `${about.name}, level ${s.level}: ${stageName(about, s.level)}` : `${about.name}, not started`);
      p.title.textContent = s.level ? `Level ${s.level}: ${stageName(about, s.level)}` : about.name;
      sportBar(p.bar, s.level);
      p.text.textContent = s.level ? about.steps[s.level - 1] : s.sessions ? 'It has gone back to sleep. One session wakes it up.' : about.first;
      p.week.textContent = w < 1 ? `Week 1 starts ${day(Log.WEEK_ONE)}.`
        : s.trained ? (s.level >= Sports.TOP ? 'Trained this week, and at its best.' : 'Trained this week. The next level opens on Monday.')
        : !s.level ? 'One session a week moves it up a level.'
        : s.quiet > Sports.REST ? `${count(s.quiet, 'quiet week')}, so it slipped a level. One session wakes it up.`
        : cold ? 'Frozen: quiet weeks will not cost a level.'
        : s.quiet ? `${count(s.quiet, 'quiet week')}: ${about.id === 'running' || about.id === 'cycling' ? 'rust' : 'dust'} is settling. ${left ? `It keeps its level for ${count(left, 'more week')}.` : 'After this week it starts to slip.'}`
        : s.level >= Sports.TOP ? 'Fully evolved. Train now and then to keep it that way.'
        : 'One session this week moves it up a level.';
      const next = (sizes, size, now, word) => (size < 3 ? `${now} of ${word(sizes[size])}` : 'Full size');
      p.extras.replaceChildren(...(about.tank ? [
        el('p', {}, el('span', { textContent: `${about.tank.name}: ${next(about.tank.sizes, s.tank, Math.floor(Sports.fromKm(s.km, unit)), (n) => `${Math.round(Sports.fromKm(n, unit))} ${unit}`)}` }), pips(s.tank)),
        el('p', {}, el('span', { textContent: `${about.parts.name}: ${next(about.parts.sizes, s.parts, s.special, (n) => `${n} ${about.parts.kind} sessions`)}` }), pips(s.parts)),
      ] : []));
      p.jump.hidden = !store.testing; p.range.value = s.level; p.out.textContent = s.level;
      show(p.canvas, drawSport(about.id, s.level, look));
      p.play = () => (s.level ? cycle(p.canvas, 24, (t) => drawSport(about.id, s.level, look, t), 9) : () => {});
    });
    wakeSport();
  }
  // Only the sport on screen moves. Swiping just hands the movement over.
  function wakeSport() {
    const w = week();
    stopSport(); stopSport = panels[shown].play();
    panels.forEach((p, i) => p.dot.setAttribute('aria-pressed', i === shown));
    $('sports-title').textContent = CHARACTERS[shown].name; goalsButton($('sports-goals'), CHARACTERS[shown].id);
    $('sports-log').textContent = w < 1 ? `Starts ${day(Log.WEEK_ONE)}` : ACTION[CHARACTERS[shown].id];
    $('sports-log').disabled = w < 1;
  }
  $('sports-log').onclick = () => openLog([], null, CHARACTERS[shown].id);

  function sportBar(box, level, fresh) {
    box.replaceChildren(el('div', { className: 'stages six' }, ...Array.from({ length: Sports.TOP }, (_, i) => {
      const cell = el('i', { className: `${i < level ? 'on' : ''}${i + 1 === fresh ? ' new' : ''}` });
      cell.style.setProperty('--c', ['#d39a5e', '#6ba4ff', '#f2564f', '#93f5ff'][Math.floor(i / 6)]);
      return cell;
    })));
  }

  return { renderButton: renderSportsButton, resume: resumeSports, stop: () => stopSport(), lookOf, bar: sportBar };
}
