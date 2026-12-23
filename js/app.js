// The screens: body map, section close-up, logging, the upgrade reveal, and settings.
import { SECTIONS, PARTS, SIDES, partsOf, sectionOf, sideOf, partName } from '../data/sections.js';
import * as Log from './log.js';
import * as Body from './body-rules.js';
import { makeBackup, readBackup } from './saved.js';
import { openStore } from './store.js';
import { loadArt, picture } from './pictures.js';
import { blit, fit, loop, idle, playUpgrade, twinkle, calm } from './stage.js';
import { drawBody, bodyHit, bodyPlace, bodyOutline, bodyArea, bodyRows, stepColors, W as BODY_W, H as BODY_H } from '../art/body.js';
import { hex } from '../art/pixel.js';
import { W, H } from '../art/tissue.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = openStore();
let view = 'front';

// ---- words ---------------------------------------------------------------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (date) => { const [, m, d] = date.split('-').map(Number); return `${MONTHS[m - 1]} ${d}`; };
const short = (date) => { const [m, d] = day(date).split(' '); return `${m.slice(0, 3)} ${d}`; };
const range = (week) => { const a = Log.weekStart(week), b = Log.weekEnd(week); return `${short(a)} to ${a.slice(0, 7) === b.slice(0, 7) ? Number(b.slice(8)) : short(b)}`; };
const longDay = (date) => `${Log.weekday(date)}, ${day(date)}`;
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const listed = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
const css = (color) => `#${color.toString(16).padStart(6, '0')}`;
// "ankles.left" + "ankles.right" reads as "ankles"; one side alone reads as "left ankle".
const names = (parts) => SECTIONS.flatMap((s) => { const mine = partsOf(s).filter((p) => parts.includes(p)); return mine.length === partsOf(s).length ? [(s.both ?? s.name).toLowerCase()] : mine.map((p) => partName(p).toLowerCase()); });
const stepName = (step) => (step <= Body.HEAL ? `Healing ${step} of ${Body.HEAL}` : `Titanium ${step - Body.HEAL} of ${Body.EVOLVE}`);
function stepText(section, step) {
  if (step === 0) return 'Fully injured. Your first session starts the healing.';
  if (step <= Body.HEAL) return section.steps[step - 1];
  if (step >= Body.TOTAL) return `Fully evolved: ${section.power}`;
  return `One step closer to ${section.power}`;
}

// ---- state -----------------------------------------------------------------

const progress = () => Body.replay(store.events);
const week = () => Log.weekOf(store.today());
function change(events) {
  try { store.save(events); } catch { ask({ title: 'Not saved', text: 'This phone would not store the change. Free up some space, then try again.', yes: 'OK' }); return false; }
  render();
  return true;
}

function ask({ title, text, yes, no }) {
  const box = $('ask');
  $('ask-title').textContent = title; $('ask-text').textContent = text; $('ask-yes').textContent = yes;
  $('ask-no').hidden = !no; $('ask-no').textContent = no ?? '';
  box.showModal();
  return new Promise((resolve) => {
    const answer = (value) => { if (box.open) box.close(); resolve(value); };
    $('ask-yes').onclick = () => answer(true);
    $('ask-no').onclick = () => answer(false);
    box.onclose = () => answer(false); // closed some other way, such as the Escape key
  });
}

// ---- body map ----------------------------------------------------------------

let stopBody = () => {};
function renderBody() {
  stopBody();
  const now = progress(), w = week(), canvas = $('body'), stage = $('stage');
  // As big as the screen allows. Only the empty margin beside the hands may run off the edge.
  const [first, last] = bodyRows(view), scale = Math.min(stage.clientHeight / (last - first), (stage.clientWidth - 4) / 104);
  for (const c of [canvas, $('lines')]) Object.assign(c.style, {
    width: `${BODY_W * scale}px`, height: `${BODY_H * scale}px`, left: `${(stage.clientWidth - BODY_W * scale) / 2}px`, top: `${(stage.clientHeight - (last - first) * scale) / 2 - first * scale}px`,
  });
  drawLines(scale);
  const step = (id, side) => now[side ? `${id}.${side}` : id]?.step;
  const still = drawBody(view, (id, side) => stepColors(step(id, side)));
  const places = PARTS.map((part) => ({ part, place: bodyPlace(view, sectionOf(part).id, sideOf(part)) })).filter((p) => p.place);
  const due = w >= 1 ? places.filter(({ part }) => now[part] && !Body.sessionsIn(now[part], w)) : [];
  const shiny = places.filter(({ part }) => Body.sessionsIn(now[part], w) > 1);
  const paintOn = (frame) => {
    const c = Object.assign(Object.create(Object.getPrototypeOf(still)), still, { data: still.data.slice() });
    for (const { place } of due) marker(c, ...place.marker, frame % 8 < 5);
    for (const { place } of shiny) twinkle(c, place.pixels, frame, 2);
    blit(canvas, c);
  };
  paintOn(0);
  if (!calm() && (due.length || shiny.length)) stopBody = loop(paintOn, 7);
}
const [DARK, BONE, DIMMED] = ['#070c18', '#ffffff', '#b9c4da'].map(hex);
function marker(c, x, y, bright) { // a small diamond: this section still needs a session
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const d = Math.abs(i) + Math.abs(j);
    if (d <= 3) c.set(x + i, y + j, d === 3 ? DARK : bright ? BONE : d === 2 ? DIMMED : DARK);
  }
}

// A very thin yellow line around every section. The one under your finger lights up and shows its name.
let touched = null;
function drawLines(scale = $('lines').offsetWidth / BODY_W) {
  const dpr = window.devicePixelRatio || 1, el = $('lines'), ctx = el.getContext('2d'), s = scale * dpr;
  el.width = Math.round(BODY_W * s); el.height = Math.round(BODY_H * s);
  const trace = (lines, wide) => { for (const [x1, y1, x2, y2] of lines) ctx.fillRect(Math.round(x1 * s) - wide / 2, Math.round(y1 * s) - wide / 2, Math.round((x2 - x1) * s) + wide, Math.round((y2 - y1) * s) + wide); };
  const all = bodyOutline(view), thin = Math.max(1, Math.round(dpr * 0.9));
  ctx.fillStyle = '#070c18'; // a dark edge keeps the line visible where it crosses yellow muscle
  trace(all, thin + 2 * Math.max(1, Math.round(dpr * 0.6)));
  ctx.fillStyle = '#ffe94a';
  trace(all, thin);
  if (!touched) return;
  const { id } = sectionOf(touched), side = sideOf(touched);
  ctx.globalAlpha = 0.28;
  for (const [x, y] of bodyArea(view, id, side)) { const a = Math.round(x * s), b = Math.round(y * s); ctx.fillRect(a, b, Math.round((x + 1) * s) - a, Math.round((y + 1) * s) - b); }
  ctx.globalAlpha = 1;
  trace(bodyOutline(view, id, side), Math.round(dpr * 2.4));
}
function touch(e) {
  const box = $('body').getBoundingClientRect(), stage = $('stage').getBoundingClientRect(), name = $('touch-name');
  const hit = e && bodyHit(view, ((e.clientX - box.left) / box.width) * BODY_W, ((e.clientY - box.top) / box.height) * BODY_H), part = hit ? (hit.side ? `${hit.section}.${hit.side}` : hit.section) : null;
  if (part !== touched) { touched = part; drawLines(); }
  name.hidden = !part;
  if (!part) return;
  name.textContent = partName(part);
  const half = name.offsetWidth / 2 + 8;
  name.style.left = `${Math.max(half, Math.min(stage.width - half, e.clientX - stage.left))}px`;
  name.style.top = `${Math.max(name.offsetHeight + 4, e.clientY - stage.top - (e.pointerType === 'mouse' ? 18 : 52))}px`;
}
$('body').addEventListener('pointerdown', touch);
$('body').addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') touch(e); });
$('body').addEventListener('pointerup', (e) => {
  touch(e);
  const part = touched;
  if (part) setTimeout(() => { touch(null); openSection(part); }, 160); // long enough to see what was picked
});
for (const type of ['pointercancel', 'pointerleave']) $('body').addEventListener(type, (e) => { if (type === 'pointercancel' || e.pointerType === 'mouse') touch(null); });
$('views').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.view; if (v) { view = v; render(); } });

function render() {
  const now = progress(), w = week(), started = w >= 1, set = PARTS.filter((p) => now[p]);
  $('test-bar').hidden = !store.testing;
  const wait = Log.daysUntilStart(store.today());
  $('week').textContent = started ? `Week ${w}` : count(wait, 'day');
  $('dates').textContent = started ? range(w) : `until ${day(Log.WEEK_ONE)}`;
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.view === view);
  $('lead-left').textContent = view === 'front' ? 'R' : 'L';
  $('lead-right').textContent = view === 'front' ? 'L' : 'R';

  const last = Log.lastEntered(store.events), today = started && last?.date === store.today();
  const left = SECTIONS.filter((s) => partsOf(s).some((p) => now[p] && !Body.sessionsIn(now[p], w))).length, unset = SECTIONS.filter((s) => partsOf(s).some((p) => !now[p])).length;
  $('status').textContent = !started ? (unset ? `${unset} to set` : 'All set') : !set.length ? 'Not set' : left ? `${left} to go` : 'All done';
  $('undo').hidden = !today;
  if (today) $('undo').setAttribute('aria-label', `Undo today's session: ${listed(names(last.parts))}`);
  $('main-action').textContent = started && set.length ? 'Log a session' : 'Set your levels';

  $('section-list').replaceChildren(...PARTS.map((part) => {
    const p = now[part], b = el('button', { type: 'button', textContent: `${partName(part)}: ${p ? `${stepName(p.step)}${started ? (Body.sessionsIn(p, w) ? ', done this week' : ', needs a session') : ''}` : 'level not set'}` });
    b.onclick = () => openSection(part);
    return b;
  }));
  renderBody();
  if ($('section').open) renderSection();
  if ($('settings').open) renderSettings();
  if ($('sessions').open) renderSessions();
}
$('main-action').onclick = () => (week() >= 1 && Object.keys(progress()).length ? openLog() : openSettings());
$('open-settings').onclick = () => openSettings();
$('undo').onclick = () => { const last = Log.lastEntered(store.events); if (last) change(Log.deleteSession(store.events, last.id)); };

// ---- one section --------------------------------------------------------------

let open = null, stopCloseup = () => {};
function openSection(part) { open = part; $('section').showModal(); $('section').querySelector('.scroll').scrollTop = 0; renderSection(); }
$('section').addEventListener('close', () => { stopCloseup(); open = null; });

function bars(box, step, fresh) {
  box.replaceChildren(...[0, Body.HEAL].map((base) => el('div', {}, ...Array.from({ length: 24 }, (_, i) => {
    const n = base + i + 1, cell = el('i', { className: `${n <= step ? 'on' : ''}${n === fresh ? ' new' : ''}` });
    cell.style.setProperty('--c', css(stepColors(n)[3]));
    return cell;
  }))));
}
const artRoom = (extra) => [Math.min(window.innerWidth, 560) - 40, Math.max(180, window.innerHeight - extra)];

function renderSection() {
  const part = open, section = sectionOf(part), side = sideOf(part), p = progress()[part], w = week(), canvas = $('closeup'), pic = picture(part);
  $('section-name').textContent = section.name;
  $('sides').hidden = !section.paired;
  for (const b of $('sides').children) b.setAttribute('aria-pressed', b.dataset.side === side);
  stopCloseup();
  fit(canvas, W, H, ...artRoom(430));
  canvas.setAttribute('aria-label', `${partName(part)}, ${p ? stepName(p.step) : 'level not set'}`);
  if (p) stopCloseup = idle(canvas, pic, p.step, { shine: Math.max(0, Body.sessionsIn(p, w) - 1) });
  else { canvas.classList.toggle('mirror', pic.mirror); blit(canvas, pic.draw(section.art ? Body.HEAL : null)); }

  $('section-step').textContent = p ? stepName(p.step) : 'No level yet';
  bars($('section-bar'), p?.step ?? 0);
  $('section-text').textContent = p ? stepText(section, p.step) : 'Set a level to start tracking this section.';
  const done = Body.sessionsIn(p, w), aim = p && Body.targetOf(p) !== '1' ? ` Aim for ${Body.targetOf(p)} a week.` : '';
  $('section-week').textContent = !p ? '' : w < 1 ? `Week 1 starts ${day(Log.WEEK_ONE)}.` : done ? `${count(done, 'session')} this week, upgrade earned.${done < 2 ? aim : ''}` : `No session yet this week.${aim}`;

  const undo = Body.canUndoReinjury(store.events, part), injury = $('section-injury');
  injury.hidden = !p || (!undo && p.step === 0);
  injury.textContent = undo ? 'Undo the reinjury' : 'I reinjured this';
  injury.onclick = async () => {
    if (undo) return change(Body.undoReinjury(store.events, part));
    if (await ask(injuryQuestion(part, p))) change(Body.reinjure(store.events, part, store.today()));
  };
  $('jump').hidden = !store.testing;
  $('jump-range').value = p?.step ?? 0; $('jump-value').textContent = p?.step ?? 0;
  const log = $('section-log');
  log.textContent = !p ? 'Set a level' : w < 1 ? `Starts ${day(Log.WEEK_ONE)}` : 'Log a session';
  log.disabled = Boolean(p) && w < 1;
  log.onclick = () => { $('section').close(); if (p) openLog(partsOf(section)); else openSettings(); };
}
const injuryQuestion = (part, p) => ({
  title: `Restart the ${partName(part).toLowerCase()}?`,
  text: `It goes back to the very beginning: bare, injured bone.${p.step > Body.HEAL ? ' All its titanium comes off.' : ''} You can undo this until your next session.`,
  yes: 'Restart', no: 'Cancel',
});
$('sides').addEventListener('click', (e) => { const s = e.target.closest('button')?.dataset.side; if (s) { open = `${sectionOf(open).id}.${s}`; renderSection(); } });
$('jump-range').addEventListener('input', (e) => { $('jump-value').textContent = e.target.value; });
$('jump-range').addEventListener('change', (e) => change(Body.jumpTo(store.events, open, Number(e.target.value), store.today())));

// ---- logging and editing ----------------------------------------------------------

let editing = null; // the session being changed, or null while logging a new one
function openLog(picked = [], session = null) {
  editing = session;
  const day = $('log-date');
  day.min = Log.WEEK_ONE; day.max = store.today(); day.value = session?.date ?? store.today();
  $('log-title').textContent = session ? 'Edit session' : 'Log a session';
  $('log-delete').hidden = !session;
  listSections(picked);
  $('log').showModal();
  $('log-form').scrollTop = 0;
}
// What is already done is judged without the session being edited.
const others = () => (editing ? Log.deleteSession(store.events, editing.id) : store.events);
const goodDay = () => { const d = $('log-date').value; return Log.isDate(d) && d >= Log.WEEK_ONE && d <= store.today() ? d : null; };
function listSections(picked) {
  const now = Body.replay(others()), date = goodDay(), w = date ? Log.weekOf(date) : week(), when = w === week() ? 'this week' : 'that week';
  $('log-rows').replaceChildren(...SECTIONS.map((s) => {
    const parts = partsOf(s), ready = parts.filter((p) => now[p]), done = ready.filter((p) => Body.sessionsIn(now[p], w));
    const note = !ready.length ? 'No level set' : done.length === ready.length ? `Done ${when}, more adds shine` : '';
    const chosen = ready.filter((p) => picked.includes(p));
    const all = el('input', { type: 'checkbox', disabled: !ready.length, checked: chosen.length > 0 });
    const row = el('div', { className: `row${ready.length ? '' : ' unset'}` }, el('label', { className: 'who' }, all, el('span', {}, s.name, ...(note ? [el('small', { textContent: note })] : []))));
    if (!s.paired) { all.name = 'part'; all.value = s.id; return row; }
    const sides = parts.map((p) => el('input', { type: 'checkbox', name: 'part', value: p, disabled: !now[p], checked: chosen.includes(p), ariaLabel: partName(p) }));
    const sync = () => { const on = sides.filter((x) => x.checked).length; all.checked = on > 0 && on === ready.length; all.indeterminate = on > 0 && on < ready.length; };
    all.onchange = () => { for (const x of sides) x.checked = all.checked && !x.disabled; };
    sides.forEach((x, i) => { x.onchange = sync; row.append(el('label', { className: 'side' }, SIDES[i] === 'left' ? 'L' : 'R', x)); });
    sync();
    return row;
  }));
  countPicked();
}
const picks = () => [...$('log-form').querySelectorAll('input[name=part]:checked')].map((x) => x.value);
function countPicked() {
  const n = SECTIONS.filter((s) => partsOf(s).some((p) => picks().includes(p))).length, date = goodDay();
  $('log-hint').textContent = date ? 'Pick everything you worked on. Both sides are picked together.' : `Pick a day from ${day(Log.WEEK_ONE)} until today.`;
  $('log-save').disabled = !n || !date;
  $('log-save').textContent = !date ? 'Pick a day' : !n ? 'Pick a section' : editing ? 'Save changes' : `Log ${count(n, 'section')}`;
}
$('log-form').addEventListener('change', (e) => { if (e.target.id === 'log-date') listSections(picks()); else countPicked(); });
$('log-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const parts = picks(), date = goodDay(), before = store.events;
  if (!parts.length || !date) return;
  const after = editing ? Log.editSession(before, editing.id, { parts, date }) : Log.addSession(before, { parts, date });
  if (!change(after)) return;
  $('log').close();
  if (!editing) reveal(Body.compare(before, after, parts, Log.weekOf(date)), Log.weekOf(date) === week());
});
$('log-delete').onclick = async () => {
  if (!(await ask({ title: 'Delete this session?', text: `${longDay(editing.date)}: ${listed(names(editing.parts))}. Any upgrade it earned goes away.`, yes: 'Delete', no: 'Keep it' }))) return;
  if (change(Log.deleteSession(store.events, editing.id))) $('log').close();
};

function renderSessions() {
  const all = Log.sessions(store.events), weeks = [...new Set(all.map((s) => Log.weekOf(s.date)))];
  $('session-weeks').replaceChildren(...(all.length ? weeks.map((w) => el('section', { className: 'week-group' }, el('h3', {}, `Week ${w}`, el('span', { textContent: range(w) })),
    ...all.filter((s) => Log.weekOf(s.date) === w).map((s) => {
      const what = listed(names(s.parts)), b = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: what[0].toUpperCase() + what.slice(1) }), el('small', { textContent: longDay(s.date) }), el('b', { textContent: 'Edit' }));
      b.onclick = () => openLog(s.parts, s);
      return b;
    }))) : [el('p', { textContent: 'Nothing logged yet. Every session you log shows up here, and you can change or delete it.' })]));
}

// ---- the reveal -------------------------------------------------------------------

let stopReveal = () => {};
async function reveal(results, thisWeek = true) {
  // Left and right share one reveal when they are at the same step.
  const shows = [];
  for (const r of results) {
    const twin = shows.find((s) => sectionOf(s.part) === sectionOf(r.part) && s.from === r.from && s.to === r.to && s.earned === r.earned);
    if (twin) twin.both = true; else shows.push({ ...r });
  }
  shows.sort((a, b) => Boolean(sectionOf(b.part).art) - Boolean(sectionOf(a.part).art) || b.earned - a.earned);
  const box = $('reveal'), next = $('reveal-next');
  box.showModal();
  for (const [i, s] of shows.entries()) {
    const section = sectionOf(s.part), pic = picture(s.part), unlocked = s.earned && s.to === Body.HEAL, big = unlocked || (s.earned && s.to === Body.TOTAL);
    stopReveal();
    $('reveal-who').textContent = `${s.both ? section.name : partName(s.part)}${shows.length > 1 ? `, ${i + 1} of ${shows.length}` : ''}`;
    $('reveal-title').textContent = !s.earned ? (s.to >= Body.TOTAL ? 'Fully evolved' : s.sessions > 1 ? 'Bonus shine' : 'Logged') : unlocked ? 'Upgrade mode unlocked' : s.to === Body.TOTAL ? 'Full power' : stepName(s.to);
    $('reveal-text').textContent = !s.earned ? (s.to >= Body.TOTAL ? 'Nothing left to upgrade. It just shines.' : s.sessions < 2 ? 'That was before the reinjury, so healing stays where it is.' : thisWeek ? `Session ${s.sessions} this week. The next upgrade opens on Monday.` : `Session ${s.sessions} that week, which already earned its upgrade.`) : unlocked ? `${stepText(section, s.to)}. Titanium starts next week.` : stepText(section, s.to);
    box.classList.toggle('big-moment', big); box.classList.add('wait');
    bars($('reveal-bar'), s.from);
    fit($('reveal-art'), W, H, ...artRoom(360));
    next.textContent = i < shows.length - 1 ? 'Next' : 'Done';
    stopReveal = playUpgrade($('reveal-art'), pic, { from: s.from, to: s.to, bonus: !s.earned, big, onDone: () => { box.classList.remove('wait'); bars($('reveal-bar'), s.to, s.earned ? s.to : 0); } });
    const more = await new Promise((resolve) => { next.onclick = () => resolve(true); box.oncancel = () => resolve(false); });
    if (!more) break;
  }
  stopReveal();
  box.close();
}

// ---- settings ------------------------------------------------------------------------

function openSettings() { renderSettings(); $('settings').showModal(); $('settings').querySelector('.scroll').scrollTop = 0; }
function renderSettings() {
  const now = progress();
  const row = (part, label) => el('div', { className: 'level-row' }, el('span', { className: label ? 'side-name' : '', textContent: label ?? '' }), ...Body.LEVELS.map((l) => {
    const input = el('input', { type: 'radio', name: `level-${part}`, value: l.id, checked: Body.levelOf(now[part]) === l.id, ariaLabel: `${partName(part)}: ${l.name}` });
    input.style.setProperty('--c', css(stepColors(l.start)[3]));
    input.onchange = async () => {
      if (Body.isReinjury(store.events, part, l.id) && !(await ask(injuryQuestion(part, now[part])))) return renderSettings();
      change(Body.setLevel(store.events, part, l.id, store.today()));
      $('levels').querySelector(`input[name="level-${part}"]:checked`)?.focus({ preventScroll: true });
    };
    return el('label', {}, input);
  }));
  $('levels').replaceChildren(...SECTIONS.map((s) => {
    if (s.paired) return el('fieldset', { className: 'level-group' }, el('legend', { textContent: s.name }), ...SIDES.map((side) => row(`${s.id}.${side}`, side === 'left' ? 'Left' : 'Right')));
    const only = row(s.id); only.firstChild.textContent = s.name;
    return el('div', { className: 'level-group', role: 'group', ariaLabel: s.name }, only);
  }));
  const all = Log.sessions(store.events);
  $('last-session').textContent = all.length ? `${count(all.length, 'session')} logged. Latest: ${day(all[0].date)}, ${listed(names(all[0].parts))}.` : 'Nothing logged yet.';
  const saved = store.lastBackup();
  $('last-backup').textContent = saved ? `Last backup: ${day(saved)}` : 'No backup saved yet.';
  $('backup-save').disabled = $('backup-load').disabled = store.testing;
  $('test-start').disabled = store.testing;
  if (store.testing) $('test-section').hidden = false;
  $('screen-info').textContent = `Screen ${screen.width} x ${screen.height}, window ${innerWidth} x ${innerHeight}, app ends at ${Math.round($('home').getBoundingClientRect().bottom)}${standalone ? ', Home Screen' : ', browser'}`;
}
$('open-sessions').onclick = () => { renderSessions(); $('sessions').showModal(); $('session-weeks').scrollTop = 0; };

$('backup-save').onclick = async () => {
  const name = `body-backup-${store.today()}.json`, file = new File([makeBackup(store.events)], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const url = URL.createObjectURL(file); el('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
    store.noteBackup(); renderSettings();
  } catch (e) { if (e.name !== 'AbortError') ask({ title: 'Backup not saved', text: 'The phone could not make the file. Try again.', yes: 'OK' }); }
};
$('backup-load').onclick = () => $('backup-file').click();
$('backup-file').onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  let data;
  try { data = readBackup(await file.text(), PARTS); } catch (err) { return ask({ title: 'Could not restore', text: err.message, yes: 'OK' }); }
  const n = data.events.filter((x) => x.type === 'session').length, when = data.savedAt ? ` from ${day(Log.localDate(new Date(data.savedAt)))}` : '';
  if (await ask({ title: 'Replace your progress?', text: `This backup${when} has ${count(n, 'session')}. It replaces everything on this phone.`, yes: 'Replace', no: 'Cancel' })) change(data.events);
};

// Five taps on the version number bring up test mode.
let taps = 0;
$('version').onclick = () => { taps += 1; if (taps >= 5) { $('test-section').hidden = false; $('test-section').scrollIntoView({ block: 'center' }); } };
$('test-start').onclick = () => { store.startTest(); $('settings').close(); render(); };
$('test-stop').onclick = () => { store.stopTest(); render(); };
$('week-back').onclick = () => { store.setWeek(store.week - 1); render(); };
$('week-on').onclick = () => { store.setWeek(store.week + 1); render(); };

// ---- start ------------------------------------------------------------------------------

for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();

const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone, iphone = /iPhone|iPad/.test(navigator.userAgent);
if (store.damaged) { $('notice').hidden = false; $('notice').textContent = 'Your saved progress could not be read, so this is a fresh start. Restore a backup in Settings if you have one.'; }
else if (iphone && !standalone) { $('notice').hidden = false; $('notice').textContent = 'Add this to your Home Screen first: tap Share, then Add to Home Screen. Progress saved here in Safari does not move over.'; }

// Home Screen apps on iPhone can start with a wrong screen height (see style.css). Growing the page by one pixel
// for one frame makes the phone measure again.
if (standalone) document.documentElement.classList.add('installed');
function remeasure() {
  if (!standalone || !iphone) return;
  const root = document.documentElement;
  root.style.height = 'calc(var(--screen) + 1px)';
  requestAnimationFrame(() => requestAnimationFrame(() => { root.style.height = ''; }));
}
remeasure();
for (const ms of [400, 1200]) setTimeout(remeasure, ms);
addEventListener('pageshow', remeasure);
new ResizeObserver(() => renderBody()).observe($('stage'));

let width = 0;
addEventListener('resize', () => { if (innerWidth !== width || !$('section').open) { width = innerWidth; render(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { remeasure(); render(); } }); // the week may have changed while the app was asleep
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) {
  // A new version is downloaded completely in the background. Then the app restarts itself once, when nothing is open.
  const running = navigator.serviceWorker.controller;
  const restart = () => { if (document.querySelector('dialog[open]') || touched) setTimeout(restart, 1500); else location.reload(); };
  if (running) navigator.serviceWorker.addEventListener('controllerchange', restart, { once: true });
  navigator.serviceWorker.register('sw.js').then((reg) => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }))
    .catch((e) => console.error('Offline use is not available', e));
}

render();
await loadArt();
if ($('section').open) renderSection();
