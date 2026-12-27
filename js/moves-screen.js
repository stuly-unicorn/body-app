// The Moves screen of a body section. The joints open with a close-up: pick the side that hurts, and the moves follow the level of that part.
// The hamstrings have moves for every level too. The other sections have one list for everyone, in data/moves.js.
import { MOVES } from '../data/moves.js';
import { HOW, RECOVERY } from '../data/recovery.js';
import { sectionOf, sideOf, partName } from '../data/sections.js';
import { LEVELS, levelOf, levelById } from './body-rules.js';
import { calm } from './stage.js';

const COLOR = { red: '#f2584f', orange: '#f99a3e', yellow: '#f4d448', green: '#55d07b' };
const PLAIN = { anterior: 'front', posterior: 'back', medial: 'inner side', lateral: 'outer side' }, SHOULDER = { ...PLAIN, medial: 'spine side' };
const FIRST = { ankles: 'lateral' }, KEY = 'body-app.sore-side'; // the side shown first, until another one is picked
const LIKE = { neck: 'shoulders', upperBack: 'shoulders', glutes: 'hips', quads: 'hips', knees: 'hips', calves: 'ankles' }; // which joints the angles in the corner are of
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
let drawing = null; // the 3D pictures, loaded the first time this screen opens
const loadDrawings = () => (drawing ??= Promise.all([import('../art/joints/closeup.js'), import('../art/moves/plate.js')]).then(([close, plate]) => ({ ...close, ...plate })).catch((e) => { drawing = null; throw e; }));

export const movesHint = (id) => (RECOVERY[id] ? 'for your level' : `${MOVES[id].strengthen.length + MOVES[id].stretch.length} to try`);

// app: the tools of js/app.js that the screen needs.
export function movesScreen({ $, el, progress, whenClosed }) {
  let part = null, section = null, side = null, level = null, art = null, cam = null, labels = 1, run = 0, ticking = 0;
  const box = $('moves'), view = $('joint'), joint = () => Boolean(RECOVERY[section.id]?.anterior);
  const mirror = () => sideOf(part) === 'right', sharp = () => Math.min(3, devicePixelRatio);

  // ---- the close-up
  function draw() { if (art && box.open && joint()) art.drawCloseup(view, section.id, side, cam, { color: COLOR[level], labels, mirror: mirror() }); }
  function turnTo(quick) {
    if (!art || !joint()) return;
    const from = cam, to = art.camera(section.id, side), id = ++run;
    if (!from || quick || calm()) { cam = to; labels = 1; return draw(); }
    const start = performance.now();
    (function step() { if (id !== run || !box.open) return; const t = Math.min(1, (performance.now() - start) / 650); cam = t < 1 ? art.travel(from, to, t) : to; labels = Math.max(0, t * 4 - 3); draw(); if (t < 1) requestAnimationFrame(step); })();
  }
  // Turn it with a finger. It settles on the nearest side.
  let finger = null;
  view.onpointerdown = (e) => { if (!art) return; finger = { x: e.clientX, yaw: cam.yaw, moved: false }; run++; view.setPointerCapture(e.pointerId); };
  view.onpointermove = (e) => {
    if (!finger || (!finger.moved && Math.abs(e.clientX - finger.x) < 4)) return;
    finger.moved = true; labels = 0; cam = { ...cam, yaw: finger.yaw - (e.clientX - finger.x) * 0.7 * (mirror() ? -1 : 1) };
    cancelAnimationFrame(finger.frame); finger.frame = requestAnimationFrame(draw);
  };
  view.onpointerup = view.onpointercancel = () => {
    if (!finger) return;
    cancelAnimationFrame(finger.frame); const { moved } = finger; finger = null;
    if (moved) pickSide(art.nearest(section.id, cam.yaw)); turnTo();
  };

  // ---- the moving diagram of the open move
  function tick(now) {
    ticking = requestAnimationFrame(tick);
    const canvas = art && !document.hidden && box.querySelector('details[open] canvas');
    if (!canvas || (canvas.done && calm()) || now - (tick.last ?? 0) < 30) return;
    tick.last = now;
    if (!canvas.width || canvas.width === 300) { canvas.width = Math.round(canvas.clientWidth * sharp()); canvas.height = Math.round(canvas.width * 474 / 340); }
    canvas.start ??= now; const { name, kind } = canvas.dataset, s = (now - canvas.start) / 1000, still = calm();
    art.plate(canvas, name, LIKE[section.id] ?? section.id, kind, still ? 1 : art.moment(art.MOVING[name], s), still ? [0, 1] : art.scanAt(s)); canvas.done = true;
  }
  const diagram = (name, kind) => { const c = el('canvas'); Object.assign(c.dataset, { name, kind, w: 340 }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Moving diagram of ${name.toLowerCase()}`); return c; };

  // ---- the words
  const radio = (box, list, picked, pick) => box.replaceChildren(...list.map(({ id, name, small, color }) => {
    const b = el('button', { type: 'button', onclick: () => { if (b.getAttribute('aria-checked') !== 'true') pick(id); } }, name, ...(small ? [el('small', { textContent: small })] : []));
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === picked); b.dataset.id = id; if (color) b.style.setProperty('--c', color);
    return b;
  }));
  const lead = (word, text) => el('p', {}, el('strong', { textContent: `${word} ` }), text);
  const again = (id) => { render(); box.querySelector(`[role=radio][data-id="${id}"]`)?.focus({ preventScroll: true }); };
  function pickSide(id) { side = id; try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), [section.id]: id })); } catch { /* only the choice is lost */ } again(id); }

  function render() {
    const mine = levelOf(progress()[part]), group = RECOVERY[section.id][joint() ? side : 'all'], now = group.levels[level], words = section.id === 'shoulders' ? SHOULDER : PLAIN;
    box.style.setProperty('--now', COLOR[level]);
    if (joint()) {
      radio($('joint-sides'), Object.keys(PLAIN).map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), small: words[id] })), side, (id) => { pickSide(id); turnTo(); });
      view.setAttribute('aria-label', `${partName(part)} from the ${words[side]}${art ? `: ${art.partsOf(section.id, side).join(', ')}` : ''}`);
      $('joint-who').textContent = group.who;
    }
    radio($('moves-levels'), LEVELS.map((l) => ({ id: l.id, name: l.name, color: COLOR[l.id] })), level, (id) => { level = id; again(id); draw(); });
    $('moves-level').textContent = !mine ? `The ${partName(part).toLowerCase()} has no level yet, so this starts with the gentlest moves.`
      : mine === level ? `This is the level of your ${partName(part).toLowerCase()} now.` : `Only looking. Your ${partName(part).toLowerCase()} stays at ${levelById(mine).name}.`;
    $('moves-goal').replaceChildren(...(now.goal ? [el('p', { textContent: now.goal })] : []), lead(now.avoid && (level === 'red' || level === 'orange') ? 'Not yet:' : 'Careful:', now.avoid ?? group.avoid));
    $('moves-list').replaceChildren(el('ul', { className: 'moves' }, ...now.moves.map((name) => { const [kind, how, much] = HOW[name]; return el('li', {}, watchable(name.replace(', arm', ''), name, kind, el('p', { textContent: how }), el('p', { className: 'much', textContent: much }))); })),
      ...(now.next ? [lead(level === 'green' ? 'From here:' : 'Ready for the next level when:', now.next)] : []));
  }
  // One move that opens. Only one is open at a time, so only one diagram has to move.
  function watchable(title, name, kind, ...text) {
    const d = el('details', {}, el('summary', {}, el('span', { textContent: title }), el('small', { textContent: 'Watch' })), diagram(name, kind), ...text); d.name = 'move';
    d.ontoggle = () => { d.querySelector('small').textContent = d.open ? 'Close' : 'Watch'; d.querySelector('canvas').start = undefined; };
    return d;
  }
  // The sections with one list for everyone. A move that has a diagram can be watched.
  function renderList() {
    const card = (kind) => ([name, reaches, how, much]) => el('li', {}, el('h4', { textContent: name }), el('p', { className: 'dim', textContent: reaches }), el('p', { textContent: how }), el('p', { className: 'much', textContent: much }),
      ...(HOW[name] ? [watchable('Moving diagram', name, kind)] : []));
    const group = (title, kind, list) => [el('h3', { className: 'part-title', textContent: title }), el('ul', { className: 'moves' }, ...list.map(card(kind)))];
    $('moves-list').replaceChildren(...group('Strengthen the small muscles', 'T', MOVES[section.id].strengthen), ...group('Stretch', 'S', MOVES[section.id].stretch));
  }

  function openMoves(which) {
    part = which; section = sectionOf(part); level = levelOf(progress()[part]) ?? 'red'; const own = saved()[section.id]; side = PLAIN[own] ? own : FIRST[section.id] ?? 'anterior'; cam = null;
    const levels = Boolean(RECOVERY[section.id]);
    $('moves-part').textContent = levels ? partName(part) : section.name;
    $('joint-box').hidden = !joint(); $('moves-how').hidden = !levels;
    if (levels) render(); else renderList();
    box.showModal(); box.querySelector('.scroll').scrollTop = 0;
    if (joint()) { view.width = Math.round(view.clientWidth * sharp()); view.height = Math.round(view.width * 440 / 390); view.classList.remove('ready'); }
    cancelAnimationFrame(ticking); ticking = requestAnimationFrame(tick);
    const mine = part; box.classList.remove('plain-words');
    // A moment later, so the screen opens at once. Without the pictures, the words still say it all.
    requestAnimationFrame(() => setTimeout(async () => {
      try { art = await loadDrawings(); if (!box.open || part !== mine) return; turnTo(true); if (joint()) { view.classList.add('ready'); view.setAttribute('aria-label', `${view.getAttribute('aria-label').split(':')[0]}: ${art.partsOf(section.id, side).join(', ')}`); } } catch (e) { console.error('Could not draw the moves', e); art = null; if (part === mine) box.classList.add('plain-words'); }
    }));
  }
  whenClosed('moves', () => { cancelAnimationFrame(ticking); run++; finger = null; $('moves-list').replaceChildren(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
  return { openMoves };
}
