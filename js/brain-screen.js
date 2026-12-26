// The screens of the brain: the brain itself, one course, the two forms, and what happens when a result comes in.
import * as Brain from './brain-rules.js';
import { REGIONS, KIND_NAMES, semesterName, gradeText } from '../data/brain.js';
import { drawTableBrain } from '../art/table.js';
import { changes } from '../art/titanium.js';
import { glowing } from '../art/scan.js';
import { Canvas, mix } from '../art/pixel.js';
import { blit, calm, cycle, fitWide, loop, playUpgrade } from './stage.js';

const GLOW = 30, OWN = 0; // OWN: the neuron has a background of its own
let art = null; // the large pictures, loaded once the app is running
export const loadBrain = () => (art ??= Promise.all([import('../art/brain.js'), import('../art/neuron.js')]).then(([whole, neuron]) => ({ whole, neuron })).catch((e) => { art = null; throw e; }));

// app: the tools of js/app.js that the screens need.
export function brainScreens({ $, el, store, change, ask, whenClosed, count, day, wake }) {
  let chosen = 1, course = null, test = null, busy = false, stopBrain = () => {}, stopNeuron = () => {}, stopReveal = () => {};
  const now = () => Brain.brain(store.events), region = (n) => REGIONS[n - 1];
  const summary = (c) => (c.tests.length ? c.tests.map((t) => `${t.name} ${t.grade ? gradeText(t.grade) : 'not in yet'}`).join(', ') : 'No tests yet');

  // ---- the button on the table ------------------------------------------------
  blit($('brain-logo'), drawTableBrain());
  function renderButton() {
    const n = now().finished.length, b = $('open-brain');
    b.style.setProperty('--part', `${Brain.grown(store.events) * 100}%`);
    b.setAttribute('aria-label', `Brain: ${n} of ${Brain.SEMESTERS} regions lit`);
  }
  $('open-brain').onclick = () => { chosen = Brain.openSemester(store.events); $('brain').showModal(); $('brain').querySelector('.scroll').scrollTop = 0; render(); };
  whenClosed('brain', () => { stopBrain(); stopBrain = () => {}; });

  // ---- the brain --------------------------------------------------------------------
  async function picture() {
    const canvas = $('brain-art'), { whole } = await loadBrain();
    if (!$('brain').open || busy) return;
    const b = now(), all = b.finished.length === Brain.SEMESTERS;
    stopBrain(); fitWide(canvas, whole, 330);
    canvas.setAttribute('aria-label', `The brain, with ${count(b.finished.length, 'finished region')}. The list below opens the same courses.`);
    stopBrain = cycle(canvas, 24, (t) => whole.draw(b.semesters, { t, focus: all ? 0 : chosen }), 9, GLOW);
  }
  function render() {
    const b = now(), s = b.semesters[chosen - 1], r = region(chosen), n = b.finished.length, any = b.semesters.some((x) => x.results);
    picture();
    $('brain-step').textContent = n === Brain.SEMESTERS ? 'Fully awake' : n ? `${n} of ${Brain.SEMESTERS} regions lit` : any ? 'New connections' : 'Healthy and ready';
    $('brain-years').replaceChildren(...[1, 2, 3, 4].map((year) => el('div', { role: 'group', ariaLabel: `Year ${year}` }, el('span', { textContent: `Year ${year}` }), ...[1, 2].map((half) => {
      const k = (year - 1) * 2 + half, x = b.semesters[k - 1], button = el('button', { type: 'button', className: x.complete ? 'lit' : '' }, `Sem ${half}`, el('i', {}));
      button.style.setProperty('--c', region(k).color); button.style.setProperty('--part', `${x.total ? (x.results / x.total) * 100 : 0}%`);
      button.setAttribute('aria-pressed', k === chosen); button.setAttribute('aria-label', `${semesterName(k)}: ${region(k).name}, ${x.total ? `${x.results} of ${count(x.total, 'result')} in` : 'no courses yet'}`);
      button.onclick = () => { chosen = k; render(); $('brain-years').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
      return button;
    }))));
    $('brain-region').textContent = r.name; $('brain-means').textContent = `${semesterName(chosen)}. ${r.means}.`;
    $('brain-note').textContent = s.complete ? r.lit : !s.courses.length ? 'No courses yet. Each course you add plants a neuron here.' : `${s.results} of ${count(s.total, 'result')} in. The whole region lights up when they are all in.`;
    $('brain-courses').replaceChildren(...s.courses.map((c) => { const row = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: c.name }), el('small', { textContent: summary(c) }), el('b', { textContent: 'Open' })); row.onclick = () => openCourse(c.id); return row; }));
    $('brain-jump').hidden = !store.testing; $('brain-jump-range').value = n; $('brain-jump-value').textContent = n;
  }
  $('brain-art').addEventListener('click', async (e) => {
    const { whole } = await loadBrain(), box = $('brain-art').getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * whole.W, y = ((e.clientY - box.top) / box.height) * whole.H, b = now();
    const id = whole.hit(b.semesters, x, y), at = whole.regionAt(x, y);
    if (id) { chosen = Brain.courseIn(store.events, id).semester; render(); openCourse(id); } else if (at) { chosen = at; render(); }
  });
  $('brain-add').onclick = () => openForm(null);
  $('brain-jump-range').addEventListener('input', (e) => { $('brain-jump-value').textContent = e.target.value; });
  $('brain-jump-range').addEventListener('change', (e) => { const n = Number(e.target.value); chosen = Math.max(1, n); change(Brain.samples(store.events, n, store.today())); });

  // ---- one course ---------------------------------------------------------------------
  function openCourse(id) { course = id; $('course').showModal(); $('course').querySelector('.scroll').scrollTop = 0; renderCourse(); }
  whenClosed('course', () => { stopNeuron(); stopNeuron = () => {}; course = null; });
  async function closeUp() {
    const { neuron } = await loadBrain(), c = course && Brain.courseIn(store.events, course);
    if (!c || busy) return;
    stopNeuron(); fitWide($('course-art'), neuron, 480);
    $('course-art').setAttribute('aria-label', `The neuron of ${c.name}: ${summary(c)}`);
    stopNeuron = cycle($('course-art'), 24, (t) => neuron.draw(c, { t }), 9, OWN);
  }
  function renderCourse() {
    const c = Brain.courseIn(store.events, course);
    if (!c) { if ($('course').open) $('course').close(); return; }
    closeUp();
    $('course-title').textContent = c.name; $('course-where').textContent = `${semesterName(c.semester)}. ${region(c.semester).name}.`;
    $('course-tests').replaceChildren(...c.tests.map((t) => { const row = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: t.name }), el('small', { textContent: t.grade ? `${day(t.date)}, ${t.date.slice(0, 4)}` : 'Not in yet' }), el('b', { textContent: t.grade ? gradeText(t.grade) : 'Add result' })); row.onclick = () => openTest(t.id); return row; }));
    $('course-more').hidden = c.tests.length >= Brain.MOST;
  }
  $('course-more').onclick = () => openTest(null);
  $('course-edit').onclick = () => openForm(course);

  // ---- adding or changing a course --------------------------------------------------------
  let editing = null;
  const kindNow = () => $('form-kinds').querySelector(':checked')?.value ?? null, numberIn = (id) => ($(id).value.trim() === '' ? NaN : Number($(id).value));
  const problem = (id, text) => { $(id).textContent = text; $(id).hidden = !text; };
  function openForm(id) {
    const c = id && Brain.courseIn(store.events, id), last = store.events.findLast((e) => e.type === 'course'); editing = id;
    $('form-title').textContent = c ? 'Edit course' : 'New course'; $('form-save').textContent = c ? 'Save' : 'Add course'; $('form-name').value = c?.name ?? '';
    $('form-semester').replaceChildren(...REGIONS.map((r, i) => el('option', { value: i + 1, textContent: semesterName(i + 1) }))); $('form-semester').value = c?.semester ?? chosen;
    const like = c ?? last, kind = like?.kind ?? 'percent'; // the next course is usually reported like the one before
    $('form-kinds').replaceChildren(...Brain.KINDS.map((k) => { const input = el('input', { type: 'radio', name: 'course-kind', value: k, checked: k === kind }); input.onchange = showScale; return el('label', {}, input, el('span', { textContent: KIND_NAMES[k] })); }));
    $('form-worst').value = like?.worst ?? ''; $('form-best').value = like?.best ?? ''; $('form-delete').hidden = !c; problem('form-problem', ''); showScale(); $('course-form').showModal();
  }
  function showScale() { $('form-scale').hidden = kindNow() !== 'number'; $('form-keeps').hidden = !editing || !Brain.courseIn(store.events, editing)?.tests.some((t) => t.grade && t.grade.kind !== kindNow()); }
  $('form').onsubmit = (e) => {
    e.preventDefault();
    const semester = Number($('form-semester').value), values = { semester, name: $('form-name').value, kind: kindNow(), worst: numberIn('form-worst'), best: numberIn('form-best') }; let after;
    try { after = editing ? Brain.editCourse(store.events, editing, values) : Brain.addCourse(store.events, values, store.today()); } catch (err) { return problem('form-problem', err.message); }
    chosen = semester; if (change(after)) $('course-form').close();
  };
  $('form-delete').onclick = async () => {
    const c = Brain.courseIn(store.events, editing); if (!await ask({ title: `Remove ${c.name}?`, text: c.results ? `Its ${count(c.results, 'result')} and its neuron go away too.` : 'Its neuron goes away too.', yes: 'Remove', no: 'Keep it' })) return;
    $('course-form').close(); if ($('course').open) $('course').close(); change(Brain.deleteCourse(store.events, c.id));
  };

  // ---- one test and its result ----------------------------------------------------------------
  function openTest(id) {
    const c = Brain.courseIn(store.events, course), t = c.tests.find((x) => x.id === id), same = t?.grade && t.grade.kind === c.kind; test = id;
    $('test-title').textContent = c.name; $('test-name').value = t?.name ?? ''; $('test-date').max = store.today(); $('test-date').value = t?.grade ? t.date : store.today(); problem('test-problem', '');
    const typed = c.kind === 'percent' || c.kind === 'number'; $('test-typed').hidden = !typed; $('test-choose').hidden = typed; $('test-value').value = same && typed ? t.grade.value : '';
    $('test-unit').textContent = c.kind === 'percent' ? 'Result in percent' : `Result, from ${c.worst} to ${c.best}`; $('test-value').placeholder = 'Not in yet';
    $('test-picks').replaceChildren(...(typed ? [] : c.kind === 'pass' ? ['Pass'] : Object.keys(Brain.LETTERS)).map((v) => { const input = el('input', { type: 'checkbox', value: v, checked: Boolean(same) && (c.kind === 'pass' || t.grade.value === v) }); input.onchange = () => { for (const o of $('test-picks').querySelectorAll('input')) if (o !== input) o.checked = false; }; return el('label', {}, input, el('span', { textContent: v })); }));
    $('test-old').hidden = !t?.grade || same; $('test-old').textContent = t?.grade ? `The result so far is ${gradeText(t.grade)}. It stays until you enter a new one.` : '';
    $('test-clear').hidden = !t?.grade; $('test-delete').hidden = !t; $('test-form').showModal();
  }
  function typedGrade(c) {
    if (c.kind === 'percent' || c.kind === 'number') { if ($('test-value').validity.badInput) return { kind: 'unreadable' }; const value = numberIn('test-value'); return Number.isNaN(value) ? null : c.kind === 'percent' ? { kind: 'percent', value } : { kind: 'number', value, worst: c.worst, best: c.best }; }
    const v = $('test-picks').querySelector(':checked')?.value; return !v ? null : c.kind === 'pass' ? { kind: 'pass' } : { kind: 'letter', value: v };
  }
  $('result-form').onsubmit = async (e) => {
    e.preventDefault();
    const before = store.events, c = Brain.courseIn(before, course), t = c.tests.find((x) => x.id === test), grade = typedGrade(c) ?? t?.grade, date = $('test-date').value || store.today(), name = $('test-name').value; let after;
    if (date > store.today()) return problem('test-problem', 'That day has not come yet.');
    try { after = t ? Brain.editTest(before, t.id, { name, grade, date }) : Brain.addTest(before, c.id, { name, grade }, date); } catch (err) { return problem('test-problem', err.message); }
    const id = t?.id ?? after.at(-1).id, news = Boolean(grade) && JSON.stringify(grade) !== JSON.stringify(t?.grade);
    busy = news; if (!change(after)) { busy = false; return; }
    $('test-form').close();
    if (news) try { await reveal(before, after, c.id, id); } catch (err) { console.error('Could not show the new result', err); } // it is saved either way
    busy = false; resume();
  };
  $('test-clear').onclick = () => { const t = Brain.courseIn(store.events, course).tests.find((x) => x.id === test); if (change(Brain.editTest(store.events, t.id, { name: t.name, date: t.date }))) $('test-form').close(); };
  $('test-delete').onclick = async () => { const t = Brain.courseIn(store.events, course).tests.find((x) => x.id === test); if (await ask({ title: `Remove ${t.name}?`, text: t.grade ? 'Its result goes away too.' : 'You can add it again later.', yes: 'Remove', no: 'Keep it' }) && change(Brain.deleteTest(store.events, t.id))) $('test-form').close(); };

  // ---- a result comes in -----------------------------------------------------------------------
  const blend = (a, b, p) => { if (p <= 0) return a; if (p >= 1) return b; const c = new Canvas(a.w, a.h); for (let i = 0; i < c.data.length; i++) c.data[i] = a.data[i] === b.data[i] ? a.data[i] : a.data[i] < 0 ? b.data[i] : b.data[i] < 0 ? a.data[i] : mix(a.data[i], b.data[i], p); return c; };
  const grow = (c, id, p) => ({ ...c, tests: c.tests.map((t) => (t.id === id ? { ...t, grow: p } : t)) }), GROWS = { branches: 'New branches grow out in every direction.', wiring: 'The wiring gets its insulation, so signals travel much faster.', extra: 'One more neuron joins in.' };
  function cellsBar(s, results, fresh) { const row = el('div', {}, ...Array.from({ length: s.total }, (_, i) => { const cell = el('i', { className: `${i < results ? 'on' : ''}${fresh && i === results - 1 ? ' new' : ''}` }); cell.style.setProperty('--c', region(s.semester).color); return cell; })); row.style.gridTemplateColumns = `repeat(${s.total}, 1fr)`; $('reveal-bar').replaceChildren(row); }
  const answer = () => new Promise((resolve) => { $('reveal-next').onclick = () => resolve(true); $('reveal').oncancel = () => resolve(false); });

  async function reveal(before, after, courseId, testId) {
    const { whole, neuron } = await loadBrain(), box = $('reveal'), canvas = $('reveal-art'), next = $('reveal-next'), c = Brain.courseIn(after, courseId), old = Brain.courseIn(before, courseId), t = c.tests.find((x) => x.id === testId), first = !old.tests.find((x) => x.id === testId)?.grade;
    const s = Brain.brain(after).semesters[c.semester - 1], was = Brain.brain(before).semesters[c.semester - 1], { lit, all } = Brain.compareBrain(before, after);
    stopBrain(); stopNeuron(); stopReveal(); box.showModal(); box.classList.remove('big-moment'); box.classList.add('wait');
    $('reveal-who').textContent = c.name; $('reveal-title').textContent = `${t.name}: ${gradeText(t.grade)}`; $('reveal-text').textContent = first ? GROWS[t.part] : 'The neuron takes on the color and speed of the new result.';
    next.textContent = lit ? 'Next' : 'Done'; cellsBar(s, was.results); fitWide(canvas, neuron, 330);
    const a = neuron.draw(old, { t: 0 }), b = neuron.draw(c, { t: 0 }), pass = t.grade.kind === 'pass';
    stopReveal = playUpgrade(canvas, { mirror: false, reach: OWN, slow: true, draw: (p) => (p <= 0 ? a : p >= 1 ? b : first ? blend(a, neuron.draw(grow(c, testId, p), { t: 0 }), p * 5) : blend(a, b, p)), focus: () => ({ kind: pass ? 'color' : t.shine.power > 0.8 ? 'gold' : 'power', points: changes(a, b, 24) }) }, {
      from: 0, to: 1, onDone: () => { box.classList.remove('wait'); cellsBar(s, s.results, first); }, rest: () => { stopReveal = cycle(canvas, 24, (k) => neuron.draw(c, { t: k }), 9, OWN); },
    });
    if (await answer() && lit) await revealRegion(whole, after, lit, all, whole.spotOf(c.semester, c.spot));
    stopReveal(); stopReveal = () => {}; if (box.open) box.close();
  }
  async function revealRegion(whole, after, lit, all, spot) {
    const box = $('reveal'), canvas = $('reveal-art'), r = region(lit), list = Brain.brain(after).semesters, at = (p) => whole.draw(list.map((x) => (x.semester === lit ? { ...x, lit: p } : x)), { t: 0, sharp: all });
    stopReveal(); box.classList.add('big-moment', 'wait'); $('reveal-who').textContent = semesterName(lit); $('reveal-title').textContent = all ? 'Everything fires together' : `${r.name} lights up`; $('reveal-text').textContent = all ? 'Four years, eight regions, one storm of electricity. Now watch your whole body.' : r.lit;
    $('reveal-next').textContent = all ? 'See your body' : 'Done'; const n = Brain.brain(after).finished.length;
    const bar = (k) => { $('reveal-bar').replaceChildren(el('div', {}, ...REGIONS.map((x, i) => { const cell = el('i', { className: list[i].complete && (k || i + 1 !== lit) ? `on${i + 1 === lit ? ' new' : ''}` : '' }); cell.style.setProperty('--c', x.color); return cell; }))); $('reveal-bar').firstChild.style.gridTemplateColumns = `repeat(${n ? REGIONS.length : 1}, 1fr)`; };
    bar(false); fitWide(canvas, whole, 330);
    const start = () => { stopReveal = playUpgrade(canvas, { mirror: false, reach: GLOW, slow: true, draw: at, focus: () => ({ kind: 'power', points: changes(at(0), at(1), 24) }) }, { from: 0, to: 1, big: true, onDone: () => { box.classList.remove('wait'); bar(true); }, rest: () => { stopReveal = cycle(canvas, 24, (t) => whole.draw(list, { t }), 9, GLOW); } }); };
    if (all && !calm()) { // the last one: from a single neuron out to the whole brain
      const pic = glowing(at(0), GLOW); stopReveal = loop((_, sec) => { const p = Math.min(1, sec / 3); blit(canvas, whole.farther(pic, spot, p)); if (p < 1) return true; start(); return false; }, 24);
    } else start();
    if (await answer() && all) { for (const id of ['reveal', 'course', 'brain']) if ($(id).open) $(id).close(); wake(); }
  }

  function resume() { if (busy) return; if ($('brain').open) render(); if ($('course').open) renderCourse(); }
  return { renderButton, resume };
}
