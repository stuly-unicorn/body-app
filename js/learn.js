// The lessons under a microscope: names, numbers and a quiz on healthy pictures, at three levels. The words come from data/learn-*.js, where the shape of a lesson is explained.
// learnMode puts them behind Mine and Learn in the sheet of an organ. Saved on this device, apart from the progress: the level, and the best score of every quiz.
import { blit, calm, loop } from './stage.js';
import { lens } from '../art/micro-kit.js';

const KEY = 'body-app.learn', LEVELS = [[1, 'Simple'], [2, 'First year'], [3, 'Medicine']];
const saved = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); return { level: [1, 2, 3].includes(s?.level) ? s.level : 1, best: s?.best && typeof s.best === 'object' ? s.best : {} }; } catch { return { level: 1, best: {} }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* only a nicety */ } };

// box: where the lesson goes. organ: its name in the saved scores. lessons, sources, medicine (more sources, for level 3): from the data file
export function lessonsIn({ el, box, organ, lessons, sources, medicine }) {
  const button = (text, onclick, more = {}) => el('button', { type: 'button', textContent: text, onclick, ...more }), group = (name, className = 'learn-tabs') => { const g = el('div', { className }); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); return g; };
  const levels = group('Level'), places = group('Zoom', 'learn-places'), canvas = el('canvas'), marks = el('div', { className: 'learn-marks' }), ring = el('i', { className: 'ring', hidden: true }), stage = el('div', { className: 'learn-stage' }, canvas, marks, ring), legend = el('div', { className: 'learn-legend' }), choices = group('Condition'), before = el('span'), change = el('div', { className: 'learn-switch' }, before, choices), modes = group('View'), card = el('section', { className: 'learn-card' }), list = el('div'), more = el('details', { className: 'learn-sources' }, el('summary', { textContent: 'Sources' }), list);
  canvas.setAttribute('role', 'img'); card.setAttribute('aria-live', 'polite'); box.append(levels, places, stage, legend, change, modes, card, more);

  let view = null, art = null, mode = 'look', pick = null, step = 0, quiz = null, clock = 4, turn = 0, heading = null, going = null, stop = () => {}; const switches = {};
  const views = () => lessons[saved.level], idOf = (v = view) => `${organ}/${saved.level}/${v.place}`, state = (v = view) => (v.key ? (switches[idOf(v)] ??= v.start) : null), part = (id) => view.parts.find(([p]) => p === id), read = (thing) => (typeof thing === 'function' ? thing(state()) : thing);
  const fresh = () => { quiz = { n: 0, score: 0, shown: null, tapped: null, good: false, done: false }; }, place = (node, x, y) => { node.style.left = `${(x / art.W) * 100}%`; node.style.top = `${(y / art.H) * 100}%`; return node; };
  const lit = () => (mode === 'quiz' ? quiz.shown : mode === 'look' ? pick : null), frame = (v, a, s, chosen = null) => a.draw({ sec: clock, pick: chosen, ...(v.key ? { [v.key]: s } : {}) });
  const pressed = (b, on) => { b.setAttribute('aria-pressed', on); return b; };

  function size() { if (!art || !view) return; const w = Math.min(levels.clientWidth, innerHeight * (view.steps ? 0.42 : 0.48) * (art.W / art.H)); stage.style.width = `${w}px`; stage.style.height = `${(w * art.H) / art.W}px`; }
  function play() { stop(); const from = clock, paint = () => blit(canvas, frame(view, art, state(), lit())); paint(); if (calm()) return; stop = loop((_, sec) => { clock = from + sec; paint(); }, 24); }
  function show() {
    const simple = !!view.steps, at = lit(); size(); card.replaceChildren(); marks.replaceChildren(); marks.classList.toggle('large', simple);
    levels.replaceChildren(...LEVELS.map(([n, name]) => pressed(button(name, () => setLevel(n)), n === saved.level)));
    places.replaceChildren(...views().map((v) => pressed(button(v.tab, () => open(near(v.place))), v === view)));
    modes.replaceChildren(...[['look', simple ? 'Step by step' : 'Names'], ...(view.chips ? [['middle', view.middle]] : []), ['quiz', 'Quiz']].map(([id, name]) => pressed(button(name, () => setMode(id)), id === mode)));
    legend.hidden = !view.legend.length; legend.replaceChildren(...view.legend.map(([name, color]) => { const dot = el('i'); dot.style.background = color; return el('span', {}, dot, name); }));
    change.hidden = !view.choices || mode === 'quiz'; if (view.choices) { before.textContent = view.before ?? ''; choices.replaceChildren(...view.choices.map(([v, name]) => pressed(button(name, () => { switches[idOf()] = v; show(); }), v === state()))); }
    ring.hidden = !at || !!view.dims; if (!ring.hidden) place(ring, ...art.parts[at]);
    if (mode === 'look') {
      for (const [id, [x, y, side]] of Object.entries(read(view.labels))) marks.append(place(button(part(id)[1], () => choose(id), { className: `${side} ${pick ? (pick === id ? 'chosen' : 'dull') : ''}` }), x, y));
      if (simple) { const [, title, text] = view.steps[step], last = step === view.steps.length - 1, go = el('div', { className: 'pair' }), move = (n) => () => { step = n; pick = view.steps[n][0]; show(); };
        if (step) go.append(button('Back', move(step - 1), { className: 'mid' })); go.append(last ? button('Try the quiz', () => { mode = 'quiz'; pick = null; fresh(); show(); }, { className: 'mid strong' }) : button('Next', move(step + 1), { className: 'mid strong' })); card.append(el('h3', { textContent: `${step + 1}. ${title}` }), el('p', { textContent: text }), go);
      } else if (pick) { const [, , name, text, facts] = part(pick); card.append(el('h3', { textContent: name }), el('p', { textContent: text }), el('dl', {}, ...facts(state()).flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]))); }
      else card.append(el('h3', { textContent: view.title }), el('p', { textContent: view.note(state()) }), el('p', { textContent: 'Tap a part to read about it.' }));
    }
    if (mode === 'middle') { for (const [text, x, y, side] of view.chips(state())) marks.append(place(el('span', { className: side, textContent: text }), x, y)); if (view.choices) card.append(el('p', { textContent: view.note(state()) })); card.append(el('p', { textContent: view.numbers })); }
    if (mode === 'quiz') question();
    for (const m of marks.children) { const a = m.getBoundingClientRect(), b = stage.getBoundingClientRect(), off = Math.max(0, b.left + 2 - a.left) - Math.max(0, a.right - b.right + 2); if (off) m.style.marginLeft = `${off}px`; } // nothing runs off the edge
    const links = (of) => el('ul', {}, ...of.map(([name, href]) => el('li', {}, el('a', { textContent: name, href, target: '_blank', rel: 'noreferrer' }))));
    list.replaceChildren(el('p', { textContent: 'Typical values for a healthy adult at rest. For learning, not for medical decisions.' }), links(sources), ...(saved.level === 3 ? [el('p', { textContent: 'Also used for this level:' }), links(medicine)] : []));
    canvas.setAttribute('aria-label', `${view.title}.${view.note ? ` ${view.note(state())}` : ''}`); play();
  }
  function question() {
    const total = view.quiz.length, [ask, , why] = view.quiz[quiz.n], best = saved.best[idOf()], next = (text, onclick) => el('div', { className: 'pair' }, button(text, onclick, { className: 'mid strong' }));
    if (quiz.done) return card.append(el('p', { className: 'ask-it', textContent: `${quiz.score} of ${total} right on the first try.` }), el('p', { textContent: `Your best: ${best} of ${total}.` }), next('Start again', () => { fresh(); show(); }));
    card.append(el('p', { className: 'ask-it', textContent: `${quiz.n + 1} of ${total}. ${ask}` })); if (!quiz.shown) return card.append(el('p', { textContent: 'Tap the answer in the picture.' }));
    card.append(el('p', { className: quiz.good ? 'right' : 'wrong', textContent: `${quiz.good ? 'Right.' : `You tapped: ${part(quiz.tapped)[1].replace('\n', ' ')}.`} ${why}` }), next(quiz.n + 1 < total ? 'Next question' : 'See your score', () => {
      if (quiz.n + 1 < total) quiz.n++; else { quiz.done = true; saved.best[idOf()] = Math.max(best ?? 0, quiz.score); save(); } quiz.shown = null; show();
    })); const [x, y, side] = read(view.labels)[quiz.shown]; marks.append(place(el('span', { className: `${side} chosen`, textContent: part(quiz.shown)[1] }), x, y));
  }
  function choose(id) { if (view.steps) { const n = view.steps.findIndex(([p]) => p === id); if (n < 0) return; step = n; pick = id; } else pick = id === pick ? null : id; show(); }
  canvas.onclick = (e) => {
    if (!view || going) return; const at = canvas.getBoundingClientRect(), id = art.hit(((e.clientX - at.left) / at.width) * art.W, ((e.clientY - at.top) / at.height) * art.H, state());
    if (mode !== 'quiz') { if (mode === 'middle') mode = 'look'; if (id) choose(id); else if (!view.steps) { pick = null; show(); } return; }
    if (!id || quiz.shown || quiz.done) return; const right = view.quiz[quiz.n][1]; quiz.good = right.includes(id); quiz.tapped = id; quiz.shown = quiz.good ? id : right[0]; if (quiz.good) quiz.score++; show();
  };
  // going: on the way to another place or level. Its picture is still loading, or, once it has land, the lens is opening. Until it is there, only the level, the zoom and the tabs can be tapped.
  const travel = (to) => { going = to; card.inert = change.inert = Boolean(to); };
  function setMode(id) {
    if (going && !going.land) { mode = id; going.keep = true; return; } // shown as soon as the picture is here
    going?.land(); mode = id; pick = view.steps && id === 'look' ? view.steps[step][0] : null; fresh(); show();
  }
  async function open(to, keep = false) {
    const mine = ++turn, trip = { keep, land: null }; heading = to.place; travel(trip); let next; try { next = await to.load(); } catch (e) { if (mine === turn) travel(null); throw e; } if (mine !== turn) return; const old = view, was = art, a = views().indexOf(old), b = views().indexOf(to);
    const finish = () => { travel(null); view = to; art = next; if (!trip.keep) mode = 'look'; if (mode === 'middle' && !to.chips) mode = 'look'; step = 0; pick = to.steps && mode === 'look' ? to.steps[0][0] : null; fresh(); show(); };
    if (calm() || a < 0 || Math.abs(a - b) !== 1 || was.W !== next.W || was.H !== next.H) return finish();
    trip.land = finish; stop(); marks.replaceChildren(); ring.hidden = true; const deep = b > a, one = frame(old, was, state(old)), two = frame(to, next, state(to)), spot = (deep ? old : to).spot; // a lens opens on the spot, and closes the same way
    stop = loop((_, sec) => { if (mine !== turn) return false; const p = Math.min(1, sec / 1.1); blit(canvas, deep ? lens(one, two, p, spot) : lens(two, one, 1 - p, spot)); if (p < 1) return true; finish(); return false; }, 24);
  }
  const near = (at) => views().find((v) => v.place === at) ?? views()[1];
  function setLevel(n) { if (n === saved.level) return; const at = heading; saved.level = n; save(); stop(); view = null; open(near(at), true); }
  addEventListener('resize', () => { if (!box.hidden) size(); });

  return {
    get place() { return heading; },
    open(at) { box.hidden = false; stop(); view = null; return open(near(at)); },
    close() { turn++; travel(null); stop(); stop = () => {}; box.hidden = true; },
  };
}

// Mine or Learn in the header of an organ's sheet. Learn puts the lessons where the person's own organ was.
//   places  the lesson that belongs to each zoom step of the own organ      at()  the zoom step now, or null while something is moving      stop()  ends the own picture
//   back(n)  the own organ again, at zoom step n      always: the switch also shows before the microscope is open      load: () => import(the lessons)
export function learnMode({ $, el, id, places, load, at, stop, back, always = false }) {
  const sheet = $(id), own = sheet.querySelector('.scroll'), foot = sheet.querySelector('footer'), box = el('div', { className: 'scroll learn-box', hidden: true });
  const mine = el('button', { type: 'button', textContent: 'Mine' }), learn = el('button', { type: 'button', textContent: 'Learn' }), mode = el('div', { className: 'learn-tabs learn-mode' }, mine, learn);
  mode.setAttribute('role', 'group'); mode.setAttribute('aria-label', 'What the pictures show'); sheet.querySelector('.sheet-top [data-close]').before(mode); own.after(box);
  let on = false, near = false, lessons = null;
  const set = (to) => { on = to; if (!on) lessons?.close(); box.hidden = !on; own.hidden = on; foot.hidden = on; mode.hidden = !always && !near && !on; mine.setAttribute('aria-pressed', !on); learn.setAttribute('aria-pressed', on); };
  learn.onclick = async () => {
    const n = at(); if (on || n === null) return; stop(); set(true); box.scrollTop = 0;
    try { const { LESSONS, SOURCES, MEDICINE_SOURCES } = await load(); lessons ??= lessonsIn({ el, box, organ: id, lessons: LESSONS, sources: SOURCES, medicine: MEDICINE_SOURCES }); if (on) await lessons.open(places[n]); } catch (e) { console.error('Could not open the lessons', e); if (on) { set(false); back(n); } }
  };
  mine.onclick = () => { if (!on) return; const n = places.indexOf(lessons?.place); set(false); back(n > 0 ? n : Math.min(1, places.length - 1)); };
  set(false);
  return { get on() { return on; }, off() { near = false; set(false); }, zoomed(to) { near = to; mode.hidden = !always && !near && !on; } }; // zoomed: the microscope was opened or closed
}
