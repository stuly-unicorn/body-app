// The screens: body map, section close-up, logging, the upgrade reveal, and settings.
import { SECTIONS, PARTS, SIDES, partsOf, sectionOf, sideOf, partName } from '../data/sections.js';
import * as Log from './log.js';
import * as Body from './body-rules.js';
import * as Lungs from './lungs-rules.js';
import { makeBackup, readBackup } from './saved.js';
import * as Sports from './sports-rules.js';
import { SPORTS, BELT_NAMES, sportById, sportName, stageName } from '../data/sports.js';
import { STAGES, stageOf, LEVEL_TEXT, MICRO, PARTS as LUNG_PARTS } from '../data/lungs.js';
import { microNames } from './micro.js';
import { learnMode } from './learn.js';
import { Canvas } from '../art/pixel.js';
import { glowing } from '../art/scan.js';
import * as Gut from './gut-rules.js';
import { openStore } from './store.js';
import { openLink, levelsOf, receive } from './link.js';
import { loadArt, loadOne, loadLungs, hasArt, detailed, chooseDetailed, picture, lungs as lungPicture, sportChange } from './pictures.js';
import { changes } from '../art/titanium.js';
import { drawTableLungs } from '../art/table.js';
import { drawRoom, POINT } from '../art/hologram.js';
import { shootingStars } from './shooting-stars.js';
import { BELTS } from '../art/jiujitsu.js';
import { brainScreens, loadBrain } from './brain-screen.js';
import { brain, compareBrain } from './brain-rules.js';
import { goalsScreen } from './goals-screen.js';
import { checkinScreen } from './checkin-screen.js';
import { gutScreen, loadGut, gutName } from './gut-screen.js';
import { movesScreen } from './moves-screen.js';
import { sportsScreen } from './sports-screen.js';
import { liverScreen, loadLiver } from './liver-screen.js';
import { kidneysScreen, loadKidneys } from './kidneys-screen.js';
import { heartScreen, loadHeart } from './heart-screen.js';
import { drawNerves, wave } from '../art/nerves.js';
import { blit, show, fit, fitPart, tablet, column, unfitPart, loop, idle, cycle, playUpgrade, scanIn, twinkle, calm } from './stage.js';
import * as firstBody from '../art/body.js';
import { stepColors } from '../art/body.js';
import * as figure from '../art/figure.js';
import { turned, paintTurned, ownersOf, dotsOf } from '../art/turn.js';
import { hex, mix } from '../art/pixel.js';
import { W, H } from '../art/tissue.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = openStore();
// Sends the levels to the workout app, once connected. On this computer a pretend storage can stand in for tests
const link = openLink({ levels: () => levelsOf(store.real), changed: () => { if ($('settings').open) renderLink(); }, work: takeWork, api: (location.protocol === 'http:' && localStorage.getItem('body-app.link-test')) || undefined });
// How far the body is turned, in degrees. 0 is the front, 180 the back. view: the side that faces us more.
let angle = 0, view = 'front', turning = false;
// The body on the main screen: the detailed one, or the first one when Settings asks for the original pictures.
const BODY_W = firstBody.W, BODY_H = firstBody.H, sharp = () => detailed() && figure.ready(), body = () => (sharp() ? figure : firstBody), fine = () => (sharp() ? figure.K : 1);
await figure.load().catch((e) => console.error('Could not load the detailed body', e)); // then the first one steps in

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
const usualUnit = /-(US|GB|LR|MM)\b/.test(navigator.language) ? 'mi' : 'km';
const choices = () => Sports.choices(store.events, usualUnit);
const far = (km) => { const { unit } = choices(); return `${Sports.fromKm(km, unit)} ${unit}`; };
const describe = (s) => listed([...(s.sport ? [`${s.sport === 'other' ? 'cardio' : sportName(s.sport).toLowerCase()} for ${count(s.minutes, 'minute')}${s.distance ? ` (${far(s.distance)})` : ''}`] : []), ...names(s.parts)]);
const stepName = (step) => (step <= Body.HEAL ? `Healing ${step} of ${Body.HEAL}` : `Titanium ${step - Body.HEAL} of ${Body.EVOLVE}`);
function stepText(section, step) {
  if (step === 0) return 'Fully injured. Your first session starts the healing.';
  if (step <= Body.HEAL) return section.steps[step - 1];
  if (section.titanium) return section.titanium[step - Body.HEAL - 1];
  if (step >= Body.TOTAL) return `Fully evolved: ${section.power}`;
  return `One step closer to ${section.power}`;
}

// ---- state -----------------------------------------------------------------

const progress = () => Body.replay(store.events);
const week = () => Log.weekOf(store.today());
const noRoom = () => { ask({ title: 'Not saved', text: 'This device would not store the change. Free up some space, then try again.', yes: 'OK' }); return false; };
function change(events) {
  try { store.save(events); } catch { return noRoom(); }
  link.sync();
  render();
  return true;
}

// Workouts finished in the workout app become sessions here, as soon as no window is open. Test mode is left alone
let work = null;
function takeWork(w, sha) { const idle = !work; work = { w, sha }; if (idle) logWork(); }
function logWork() {
  if (store.testing || !link.on) { work = null; return; }
  if (document.querySelector('dialog[open]') || document.hidden) { setTimeout(logWork, 1500); return; }
  const { w, sha } = work, before = store.events, r = receive(before, w, link.got); work = null;
  if (r.events !== before && !change(r.events)) return;
  link.keepGot(r.got, sha);
  if (r.parts.length) reveal(Body.compare(before, r.events, r.parts, r.week), r.week === week());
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

// Phones report a closed screen a moment late. If it is already open again by then, there is nothing to tidy up.
function whenClosed(id, tidy) { $(id).addEventListener('close', () => { if (!$(id).open) tidy(); }); }

// ---- body map ----------------------------------------------------------------

let stopBody = () => {}, waking = false; // waking: the brain was just completed, so a wave of light runs over the body
function renderBody() {
  stopBody();
  const now = progress(), w = week(), canvas = $('body'), stage = $('stage');
  // As big as the screen allows, between the camera and the table.
  const K = fine(), map = body(), [first, last] = map.bodyRows(view).map((v) => v / K), scale = Math.min(stage.clientHeight / (last - first), (stage.clientWidth - 48) / 104), up = stage.clientHeight - (last - first) * scale;
  for (const c of [canvas, $('lines')]) Object.assign(c.style, { width: `${BODY_W * scale}px`, height: `${BODY_H * scale}px`, left: `${(stage.clientWidth - BODY_W * scale) / 2}px`, top: `${up - first * scale}px` });
  stage.style.setProperty('--beside', `${Math.round(stage.clientWidth / 2 - 50 * scale)}px`); // on an iPad, L and R stand right beside the body
  drawAround(scale);
  drawLines(scale);
  const step = (id, side) => now[side ? `${id}.${side}` : id]?.step;
  const alive = K > 1 && real, exact = K === 1 || angle % 180 === 0, sides = exact ? [view] : ['front', 'back'];
  const make = (v, living) => (K === 1 ? firstBody.drawBody(v, (id, side) => stepColors(step(id, side))) : drawn(v, step, living));
  clearTimeout(ready); if (exact && K > 1) ready = setTimeout(() => { if (turning) return; for (const v of ['front', 'back']) { const c = make(v, alive); if (alive) figure.drawAlive(copyOf(c), v, step, 0); for (const part of PARTS) figure.bodyPlace(v, sectionOf(part).id, sideOf(part)); } turned(1); wrapped = null; }, 700); // so that the first turn starts at once
  const wiping = swap && K > 1 && !calm(); swap = false;
  const still = sides.map((v) => make(v, alive)), old = wiping ? sides.map((v) => make(v, !alive)) : null; // old: what the scan is wiping away
  const places = PARTS.flatMap((part) => (exact ? [view] : ['front', 'back']).map((v) => ({ part, view: v, place: map.bodyPlace(v, sectionOf(part).id, sideOf(part)) }))).filter((p) => p.place);
  const dots = w >= 1 ? places.filter(({ part }) => now[part]) : []; // every section with a level, also after a session that week
  const shiny = places.filter(({ part }) => Body.sessionsIn(now[part], w) > 1);
  const finished = brain(store.events).finished, woke = waking; waking = false;
  const spots = dots.map(({ part, view: v, place }) => ({ part, id: sectionOf(part).id, side: sideOf(part), view: v, at: place.marker }));
  const copyOf = (c) => Object.assign(Object.create(Object.getPrototypeOf(c)), c, { data: c.data.slice() });
  let kept = null, seconds = 0; // kept: the finished front and back pictures, so that turning only has to wrap them around the body
  const sources = () => sides.map((v, n) => {
    const c = copyOf(still[n]);
    if (alive) figure.drawAlive(c, v, step, calm() ? 0.3 : (seconds / 3) % 1);
    if (old && seconds < WIPE) wipe(c, old[n], seconds / WIPE);
    drawNerves(c, seconds, finished, { moving: !calm(), fine: K }); if (woke) wave(c, (seconds - 0.4) / 3.2, K);
    for (const { view: from, place } of shiny) if (from === v) twinkle(c, place.pixels, Math.floor(seconds * 7), K > 1 ? 6 : 2);
    return c;
  });
  const finish = () => {
    const bright = Math.floor(seconds * 7) % 8 < 5; let c = kept[0], at;
    if (exact) at = Object.fromEntries(spots.map((d) => [d.part, d.at])); else { const now = look3d(); c = paintTurned(copyOf(kept[0]), now, ...kept); at = dotsOf(now, spots, ownersNow()); }
    for (const [x, y] of Object.values(at)) marker(c, x, y, bright, K);
    blit(canvas, c);
  };
  const paintOn = (frame, time = 0) => { seconds = time; kept = sources(); finish(); };
  repaint = exact ? null : finish;
  paintOn(0);
  if (calm()) return;
  // The dots blink slowly, so they need few pictures. Everything that moves smoothly gets more. Nothing is drawn behind an open screen.
  const rate = alive ? 16 : finished.length || woke ? 14 : 7, fps = old ? 32 : rate, skip = Math.round(fps / rate);
  if (old || alive || dots.length || shiny.length || finished.length) stopBody = loop((frame, seconds) => { if (!turning && !document.querySelector('dialog[open]') && (seconds < WIPE + 0.1 || frame % skip === 0)) paintOn(frame, seconds); return true; }, fps);
}
// Finished drawings of the front and the back, kept until a level changes.
let ready; const drawings = new Map();
function drawn(v, step, living) {
  const key = `${v}/${living}/${PARTS.map((part) => step(sectionOf(part).id, sideOf(part)) ?? '-')}`; let c = drawings.get(key);
  if (!c) { c = figure.drawFigure(v, step, { real: living }); drawings.set(key, c); if (drawings.size > 4) drawings.delete(drawings.keys().next().value); }
  return c;
}
// The body at the present angle, worked out once for every new angle.
let repaint = null, wrapped = null;
function look3d() { if (wrapped !== angle) { turned(angle); wrapped = angle; owners = null; } return turned.now; }
let owners = null; const ownersNow = () => { look3d(); return (owners ??= ownersOf(turned.now)); };
const flat = () => fine() === 1 || angle % 180 === 0;
const outlineOf = (id, side) => (flat() ? body().bodyOutline(view, ...(id ? [id, side] : [])) : figure.traceOwner(ownersNow(), figure.PIECES, id, side));
const hitAt = (x, y) => (flat() ? body().bodyHit(view, x, y) : figure.hitOwner(ownersNow(), figure.PIECES, x, y));
function areaAt(id, side) { if (flat()) return body().bodyArea(view, id, side); const n = figure.PIECES.findIndex((q) => q.section === id && q.side === side), out = []; ownersNow().forEach((v, i) => { if (v === n) out.push([i % figure.W, (i / figure.W) | 0]); }); return out; }

// Turning: drag to the side anywhere around the body. It keeps rolling a little after you let go, and settles when it ends close to the front or back.
const SPEED = 0.95, SETTLE = 12; let stopRoll = () => {};
function turnTo(to) {
  const was = angle, whole = ((to % 360) + 360) % 360, before = view; angle = Math.abs(whole - 360) < 0.01 ? 0 : Math.round(whole * 100) / 100; view = angle > 90 && angle < 270 ? 'back' : 'front';
  if (turning && angle % 180 === 0) angle += 0.01; // stays in the turning view while it moves
  if (angle === was) return;
  if (fine() === 1) { if (view !== before) renderBody(); } else if (repaint && angle % 180) { repaint(); drawLines(); } else renderBody();
  renderLeads();
}
function renderLeads() { const c = fine() === 1 ? (view === 'front' ? 1 : -1) : Math.cos((angle * Math.PI) / 180); $('lead-left').textContent = c >= 0 ? 'R' : 'L'; $('lead-right').textContent = c >= 0 ? 'L' : 'R'; for (const id of ['lead-left', 'lead-right']) $(id).style.opacity = Math.min(1, Math.abs(c) * 1.6); $('body').setAttribute('aria-label', `Body map, seen from the ${view}. Use the list of sections to open one.`); }
// speed: degrees per second at the moment the finger lets go.
function roll(speed) {
  stopRoll(); if (calm()) speed = 0;
  let last = performance.now(), on = true; stopRoll = () => { on = false; stopRoll = () => {}; };
  const go = (now) => {
    if (!on) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; speed *= Math.exp(-dt * 3.2);
    const home = Math.round(angle / 180) * 180, off = home - angle;
    if (Math.abs(speed) > 25) turnTo(angle + speed * dt);
    else if (Math.abs(off) < 0.6 || calm() || Math.abs(off) > SETTLE) { stopRoll(); turning = false; if (Math.abs(off) <= SETTLE) turnTo(home); renderBody(); return; }
    else turnTo(angle + off * Math.min(1, dt * 9));
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}
// The window and the table, drawn again only when the sizes change.
let around = '';
const starsBehind = shootingStars($('stars'), () => !document.querySelector('dialog[open]'));
function drawAround(scale) {
  const home = $('home').getBoundingClientRect(), at = (id) => $(id).getBoundingClientRect(), stage = at('stage');
  const pads = [...$('table').querySelectorAll('canvas')].map((c) => { const b = c.parentNode.getBoundingClientRect(); return [b.left + b.width / 2 - home.left, c.offsetTop + c.offsetHeight - 1]; });
  const table = at('table').top - home.top + 6, sill = Math.round(table - Math.min(78, 24.7 * scale)); // the window ends at the shins
  const sizes = { width: home.width, height: home.height, table, sill, feet: stage.bottom - home.top - 4, stand: 28 * scale, pads, big: tablet() ? 1.5 : 1 }, key = JSON.stringify(sizes);
  if (key === around || !home.width) return;
  around = key;
  const c = drawRoom(sizes);
  const room = $('room'); room.width = c.w; room.height = c.h; room.getContext('2d').putImageData(new ImageData(c.rgba, c.w, c.h), 0, 0);
  const large = tablet(), [wide, tall] = large ? [1400, 1200] : [560, 760], grow = Math.max(1, sill / tall, large ? home.width / wide : 0), sky = `art/space${large ? '-wide' : ''}.png`; // the picture of space stands on the sill
  if ($('space').getAttribute('src') !== sky) $('space').src = sky;
  Object.assign($('space').style, { width: `${wide * grow}px`, height: `${tall * grow}px`, left: `${(home.width - wide * grow) / 2}px`, top: `${sill - tall * grow}px` });
  starsBehind(home.width, sill, large ? 1.5 * grow : 1);
  $('room').style.width = `${c.w * POINT}px`; $('room').style.height = `${c.h * POINT}px`;
}
const [DARK, BONE, DIMMED] = ['#070c18', '#ffffff', '#b9c4da'].map(hex);
// A bright line runs from head to toe. Above it is the new look, below it still the old one.
const WIPE = 1.1, SCAN = hex('#bff6ff');
function wipe(c, old, p) {
  const line = Math.round((1 - (1 - p) ** 1.6) * (c.h + 24)); if (line < c.h) c.data.set(old.data.subarray(line * c.w), line * c.w);
  for (let y = Math.max(0, line - 22); y < Math.min(c.h, line + 2); y++) { const k = y > line - 3 ? 0.95 : 0.6 * (1 - (line - y) / 22) ** 2; for (let i = y * c.w; i < (y + 1) * c.w; i++) if (c.data[i] >= 0) c.data[i] = mix(c.data[i], SCAN, k); }
}
// The button that takes the level colors off and shows the living body, and puts them back on. The choice stays on this phone.
const LOOK = 'body-app.look'; let swap = false, real = (() => { try { return localStorage.getItem(LOOK) === 'real'; } catch { return false; } })();
$('look').onclick = () => { real = !real; swap = true; try { localStorage.setItem(LOOK, real ? 'real' : 'colors'); } catch { /* only the choice is lost */ } renderLook(); renderBody(); };
function renderLook() { $('look').hidden = !sharp(); $('look').textContent = real ? 'Colors' : 'Real body'; }
function marker(c, x, y, bright, K = 1) { // a small diamond that blinks on every section
  if (K > 1) { for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const d = Math.abs(i) + Math.abs(j); if (d <= 10) c.set(x + i, y + j, d > 7 ? DARK : bright ? BONE : d > 4 ? DIMMED : DARK); } return; }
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
  const K = fine(), bare = K > 1 && real, area = (...of) => outlineOf(...of).map((l) => l.map((v) => v / K)), all = area(), thin = Math.max(1, Math.round(dpr * 0.9));
  ctx.fillStyle = '#070c18'; // a dark edge keeps the line visible where it crosses yellow muscle
  if (!bare) trace(all, thin + 2 * Math.max(1, Math.round(dpr * 0.6)));
  ctx.fillStyle = '#ffe94a';
  if (!bare) trace(all, thin);
  if (!touched) return;
  const { id } = sectionOf(touched), side = sideOf(touched);
  ctx.globalAlpha = 0.28;
  const row = (x0, x1, y) => { const a = Math.round((x0 * s) / K), b = Math.round((y * s) / K); ctx.fillRect(a, b, Math.round((x1 * s) / K) - a, Math.round(((y + 1) * s) / K) - b); }; let from = null; // pixels in one row become one bar
  for (const [x, y] of [...areaAt(id, side)].sort((a, b) => a[1] - b[1] || a[0] - b[0])) { if (from && from[2] === y && from[1] === x) from[1] = x + 1; else { if (from) row(...from); from = [x, x + 1, y]; } } if (from) row(...from);
  ctx.globalAlpha = 1;
  trace(area(id, side), Math.round(dpr * 2.4));
}
function touch(e) {
  const box = $('body').getBoundingClientRect(), stage = $('stage').getBoundingClientRect(), name = $('touch-name');
  const K = fine(), hit = e && hitAt(((e.clientX - box.left) / box.width) * BODY_W * K, ((e.clientY - box.top) / box.height) * BODY_H * K), part = hit ? (hit.side ? `${hit.section}.${hit.side}` : hit.section) : null;
  if (part !== touched) { touched = part; drawLines(); }
  name.hidden = !part;
  if (!part) return;
  name.textContent = partName(part);
  const half = name.offsetWidth / 2 + 8;
  name.style.left = `${Math.max(half, Math.min(stage.width - half, e.clientX - stage.left))}px`;
  name.style.top = `${Math.max(name.offsetHeight + 4, e.clientY - stage.top - (e.pointerType === 'mouse' ? 18 : 52))}px`;
}
let finger = null; // where the finger went down, and how fast it moves
$('stage').addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || !e.isPrimary || (e.pointerType === 'mouse' && e.button)) return;
  const rolling = turning; stopRoll(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, from: angle, drag: rolling, speed: 0, last: e.clientX, time: e.timeStamp };
  if (!rolling && e.target === $('body')) touch(e);
});
addEventListener('pointermove', (e) => {
  if (!finger) { if (e.pointerType === 'mouse' && e.target === $('body') && !turning) touch(e); return; }
  if (e.pointerId !== finger.id) return;
  const dx = e.clientX - finger.x, dy = e.clientY - finger.y;
  if (!finger.drag && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy)) { finger.drag = turning = true; finger.x = e.clientX; finger.last = e.clientX; finger.time = e.timeStamp; touch(null); return; }
  if (!finger.drag) { if (e.target === $('body')) touch(e); return; }
  const dt = Math.max(1, e.timeStamp - finger.time) / 1000; finger.speed = finger.speed * 0.6 + (((e.clientX - finger.last) * SPEED) / dt) * 0.4; finger.last = e.clientX; finger.time = e.timeStamp; finger.to = finger.from + (e.clientX - finger.x) * SPEED;
  finger.frame ??= requestAnimationFrame(() => { if (finger) { finger.frame = null; turnTo(finger.to); } });
});
const letGo = (e) => {
  if (!finger || e.pointerId !== finger.id) return; const f = finger; finger = null;
  if (f.drag) { if (f.to != null) turnTo(f.to); turning = true; roll(e.timeStamp - f.time > 80 ? 0 : Math.max(-900, Math.min(900, f.speed))); return; }
  if (e.type === 'pointercancel') return touch(null);
  if (e.target !== $('body')) return touch(null);
  touch(e);
  const part = touched;
  if (part) setTimeout(() => { touch(null); openSection(part); }, 160); // long enough to see what was picked
};
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
$('body').addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !finger) touch(null); });

function render() {
  const now = progress(), w = week(), started = w >= 1, set = PARTS.filter((p) => now[p]);
  $('test-bar').hidden = !store.testing;
  const wait = Log.daysUntilStart(store.today());
  $('week').textContent = started ? `Week ${w}` : count(wait, 'day');
  $('dates').textContent = started ? range(w) : `until ${day(Log.WEEK_ONE)}`;
  renderLeads();

  const last = Log.lastEntered(store.events), today = started && last?.date === store.today();
  const left = SECTIONS.filter((s) => partsOf(s).some((p) => now[p] && !Body.sessionsIn(now[p], w))).length, unset = SECTIONS.filter((s) => partsOf(s).some((p) => !now[p])).length;
  $('status').textContent = !started ? (unset ? `${unset} to set` : 'All set') : !set.length ? 'Not set' : left ? `${left} to go` : 'All done';
  $('undo').hidden = !today;
  renderLook();
  if (today) $('undo').setAttribute('aria-label', `Undo today's session: ${describe(last)}`);
  $('main-action').textContent = started && set.length ? 'Log a session' : 'Set your levels';

  checkinArea.button(started && set.length > 0);

  $('section-list').replaceChildren(...PARTS.map((part) => {
    const p = now[part], b = el('button', { type: 'button', textContent: `${partName(part)}: ${p ? `${stepName(p.step)}${started ? (Body.sessionsIn(p, w) ? ', done this week' : ', needs a session') : ''}` : 'level not set'}` });
    b.onclick = () => openSection(part);
    return b;
  }));
  renderBody();
  if ($('section').open) renderSection();
  renderLungsButton(); sportsArea.renderButton(); gutArea.renderButton(); brainArea.renderButton(); brainArea.resume(); liverArea.renderButton(); liverArea.resume(); kidneysArea.renderButton(); kidneysArea.resume(); heartArea.renderButton(); heartArea.resume();
  for (const id of ['gut', 'brain', 'lungs']) goalsArea.button($(`${id}-goals`), id);
  goalsArea.resume();
  resumeLungs(); sportsArea.resume(); gutArea.resume();
  if ($('settings').open) renderSettings();
  if ($('sessions').open) renderSessions();
}
$('main-action').onclick = () => (week() >= 1 && Object.keys(progress()).length ? openLog() : openSettings());
$('open-settings').onclick = () => openSettings();
$('open-checkin').onclick = () => checkinArea.open();
$('undo').onclick = () => { const last = Log.lastEntered(store.events); if (last) change(Log.deleteSession(store.events, last.id)); };

// ---- one section --------------------------------------------------------------

let open = null, stopCloseup = () => {}, scanNext = false; // scanNext: the section was just opened, so scan it once
function openSection(part) {
  open = part; scanNext = true; $('section').showModal(); $('section').querySelector('.scroll').scrollTop = 0; renderSection();
  const { id } = sectionOf(part); if (!hasArt(id)) loadOne(id).then(() => { if (open && sectionOf(open).id === id) { scanNext = true; renderSection(); } }); // opened before its picture had arrived
}
whenClosed('section', () => { stopCloseup(); stopCloseup = () => {}; open = null; scanNext = false; });

function bars(box, step, fresh) {
  box.replaceChildren(...[0, Body.HEAL].map((base) => el('div', {}, ...Array.from({ length: 24 }, (_, i) => {
    const n = base + i + 1, cell = el('i', { className: `${n <= step ? 'on' : ''}${n === fresh ? ' new' : ''}` });
    cell.style.setProperty('--c', css(stepColors(n)[3]));
    return cell;
  }))));
}
const artRoom = (extra) => [column() - 40, Math.max(180, window.innerHeight - extra)];
// The picture of a section. Detailed ones may use the full width of the phone, and never get smaller than one point for every art pixel.
function place(canvas, pic, extra) {
  fit(canvas, pic.w, pic.h, ...(pic.fine ? [Math.max(pic.w, column() + 6), Math.max(pic.h, innerHeight - extra)] : artRoom(extra)));
  canvas.classList.toggle('fine', Boolean(pic.fine));
}
// Keeps a detailed picture moving: 3 seconds, over and over. Extra sessions this week make it sparkle.
function alive(canvas, pic, step, shine = 0) {
  canvas.classList.toggle('mirror', pic.mirror);
  return cycle(canvas, 36, (t) => { const c = pic.draw(step, { t }); if (shine) { const lit = []; c.data.forEach((v, i) => { if (v >= 0) lit.push([i % c.w, (i / c.w) | 0]); }); twinkle(c, lit, Math.round(t * 36), Math.min(12, 4 * shine)); } return c; }, 12);
}

function renderSection() {
  const part = open, section = sectionOf(part), side = sideOf(part), p = progress()[part], w = week(), canvas = $('closeup'), pic = picture(part);
  $('section-name').textContent = section.name;
  $('sides').hidden = !section.paired;
  for (const b of $('sides').children) b.setAttribute('aria-pressed', b.dataset.side === side);
  stopCloseup();
  place(canvas, pic, 430);
  canvas.setAttribute('aria-label', `${partName(part)}, ${p ? stepName(p.step) : 'level not set'}`);
  const settle = () => {
    if (pic.fine) stopCloseup = alive(canvas, pic, p.step, Math.max(0, Body.sessionsIn(p, w) - 1));
    else if (pic.moves?.(p.step)) { canvas.classList.toggle('mirror', pic.mirror); stopCloseup = cycle(canvas, 24, (t) => pic.draw(p.step, { t }), 9); }
    else stopCloseup = idle(canvas, pic, p.step, { shine: Math.max(0, Body.sessionsIn(p, w) - 1) });
  };
  if (!hasArt(section.id)) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); // its picture arrives in a moment, see openSection
  else if (!p) { canvas.classList.toggle('mirror', pic.mirror); show(canvas, pic.draw(section.art ? Body.HEAL : null)); }
  else if (scanNext && pic.surface) stopCloseup = scanIn(canvas, pic, p.step, stepColors(p.step), settle);
  else settle();
  scanNext = false;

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
  $('section-moves').replaceChildren('Moves', el('small', { textContent: 'for your level' })); $('section-moves').onclick = () => openMoves(part);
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

// ---- lungs ------------------------------------------------------------------------

const lungsNow = () => Lungs.lungs(store.events, store.today());
const breathe = (canvas, pic, level) => { canvas.classList.remove('mirror'); return cycle(canvas, pic.frames, (t) => pic.draw(level, { t }), pic.fps); };
let stopLungs = () => {}, seenLevel = null;
const TANKS = 13, LUNGS_PART = [36, 20, 262, 290]; // the lungs fill the screen until the oxygen tanks need the sides
blit($('lungs-logo'), drawTableLungs());
function renderLungsButton() {
  const l = lungsNow(), b = $('open-lungs');
  b.style.setProperty('--part', `${Math.min(100, (l.minutes / l.goal) * 100)}%`);
  b.setAttribute('aria-label', `Lungs: level ${l.level} of ${Lungs.TOP}, ${l.minutes} of ${l.goal} minutes this week`);
}
$('open-lungs').onclick = async () => { await loadLungs(); if ($('lungs').open) return; seenLevel = store.lungsSeen(); lungsNear = 0; lungNames.clear(); learnLungs.off(); $('lungs').showModal(); $('lungs').querySelector('.scroll').scrollTop = 0; renderLungs(); };
whenClosed('lungs', () => { stopLungs(); lungsZoom = false; learnLungs.off(); });
const resumeLungs = () => { if ($('lungs').open && !document.querySelector('#log[open], #reveal[open]')) renderLungs(); };
whenClosed('log', () => { resumeLungs(); sportsArea.resume(); });

// The microscope: from the lungs to a bronchus with its alveoli, then to one alveolus, and from there back out.
let lungsNear = 0, lungsZoom = false, lungArt = null; // lungsNear: 0 the lungs, 1 the airways, 2 one alveolus
const LUNG_VIEWS = [null, 'airways', 'alveolus'], lungNames = microNames({ $, el, id: 'lungs' });
const learnLungs = learnMode({ $, el, id: 'lungs', places: ['organ', 'near', 'cell'], load: () => import('../data/learn-lungs.js'), at: () => (lungsZoom ? null : lungsNear), stop: () => { stopLungs(); stopLungs = () => {}; }, back: (n) => { lungsNear = n; lungNames.clear(); renderLungs(); } });
const loadLungArt = () => (lungArt ??= Promise.all([import('../art/airways.js'), import('../art/alveolus.js'), import('../art/micro-kit.js')]).then(([airways, alveolus, { lens }]) => ({ airways, alveolus, lens })).catch((e) => { lungArt = null; throw e; }));
function lungWords(art, level) {
  const id = LUNG_VIEWS[lungsNear], text = id && MICRO[id].findLast(([from]) => level >= from)[1];
  learnLungs.zoomed(lungsNear > 0); $('lungs-lens').textContent = ['Microscope', 'One alveolus', 'Zoom out'][lungsNear];
  $('lungs-text').textContent = !id ? LEVEL_TEXT[level] : lungsNear === 1 ? `Here ${art.airways.blood(level)}% of the capillaries carry blood.` : `Here ${art.alveolus.crossing(level)} bits of oxygen cross with each breath.`;
  if (id) $('lungs-art').setAttribute('aria-label', `${lungsNear === 1 ? 'A bronchus and its alveoli' : 'One alveolus'} at level ${level}. ${text}`);
  lungNames.show(id ? { key: id, list: LUNG_PARTS[id], at: art[id].parts(), text, W: art.airways.W, H: art.airways.H } : null);
}
async function lungMicro(level) {
  const art = await loadLungArt(), id = LUNG_VIEWS[lungsNear]; if (!$('lungs').open || !id || lungsZoom || learnLungs.on) return;
  stopLungs(); fitPart($('lungs-art'), art.airways, [0, 0, art.airways.W, art.airways.H]); lungWords(art, level);
  stopLungs = cycle($('lungs-art'), 72, (t) => art[id].draw(level, { t }), 14, 0);
}
$('lungs-lens').onclick = async () => {
  if (lungsZoom) return; lungsZoom = true;
  const art = await loadLungArt(), l = lungsNow(), { W, H } = art.airways, from = lungsNear, to = (from + 1) % 3, pic = lungPicture(l.air, l.extra), canvas = $('lungs-art');
  const whole = () => { // the lungs, cut to the same frame as the microscope views, so nothing jumps
    const all = glowing(pic.draw(l.level, { t: 0 })), [left, top, right] = l.level < TANKS && pic.fine ? LUNGS_PART : [0, 0, all.w], k = (right - left) / W, out = new Canvas(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out.data[y * W + x] = all.data[Math.min(all.h - 1, Math.floor(top + y * k)) * all.w + Math.min(all.w - 1, Math.floor(left + x * k))]; return out;
  }, shown = (n) => (n ? art[LUNG_VIEWS[n]].draw(l.level) : whole()), a = shown(from), b = shown(to), spot = from === 1 ? art.airways.SAC_SPOT : [90, 150];
  lungsNear = to; lungNames.clear(); stopLungs(); fitPart(canvas, art.airways, [0, 0, W, H]); lungWords(art, l.level);
  const end = () => { lungsZoom = false; if ($('lungs').open) renderLungs(); }; if (calm()) return end();
  stopLungs = loop((_, sec) => { if (!$('lungs').open) { lungsZoom = false; return false; } const p = Math.min(1, sec / 1.1); blit(canvas, to ? art.lens(a, b, p, spot) : art.lens(b, a, 1 - p, spot)); if (p < 1) return true; end(); return false; }, 24);
};

function lungBar(box, level, fresh) {
  const row = el('div', { className: 'stages' }, ...Array.from({ length: Lungs.TOP }, (_, i) => {
    const cell = el('i', { className: `${i < level ? 'on' : ''}${i + 1 === fresh ? ' new' : ''}` });
    cell.style.setProperty('--c', STAGES[Math.floor(i / 4)].color);
    return cell;
  }));
  box.replaceChildren(row);
}
function renderLungs() {
  if (learnLungs.on) return; // drawn again when the lessons close
  const l = lungsNow(), w = week(), canvas = $('lungs-art'), left = l.goal - l.minutes, pic = lungPicture(l.air, l.extra);
  if (!lungsZoom) stopLungs();
  if (lungsZoom) ; else if (lungsNear) lungMicro(l.level);
  else if (pic.fine) fitPart(canvas, { W: pic.w, H: pic.h }, l.level < TANKS ? LUNGS_PART : [0, 0, pic.w, pic.h]); else { unfitPart(canvas); place(canvas, pic, 520); }
  if (!lungsNear) canvas.setAttribute('aria-label', `Lungs at level ${l.level}: ${stageOf(l.level).name}`);
  if (lungsNear || lungsZoom) ; else if (seenLevel !== null && seenLevel > l.level && !calm()) { // they slipped since the last visit: show it, gently
    const from = seenLevel;
    stopLungs = loop((_, t) => { const p = Math.min(1, t / 2.4); show(canvas, pic.draw(from + (l.level - from) * p)); if (p === 1) { stopLungs = breathe(canvas, pic, l.level); return false; } }, 12);
  } else stopLungs = breathe(canvas, pic, l.level);
  seenLevel = null; store.noteLungsSeen(l.level);

  $('lungs-level').textContent = l.level ? `Level ${l.level}: ${stageOf(l.level).name}` : stageOf(0).name;
  lungBar($('lungs-bar'), l.level);
  if (!lungsNear) $('lungs-text').textContent = LEVEL_TEXT[l.level];
  $('lungs-minutes').textContent = `${l.minutes} of ${l.goal} minutes this week`;
  $('lungs-meter').style.setProperty('--part', `${Math.min(100, (l.minutes / l.goal) * 100)}%`);
  $('lungs-meter').parentElement.classList.toggle('full', l.reached);
  const slipped = l.last?.change < 0 ? `${count(l.quiet, 'week')} in a row without cardio, so the lungs slipped one level. ` : '', spare = l.quiet < Lungs.REST; // spare: this week may stay empty
  $('lungs-week').textContent = w < 1 ? `Week 1 starts ${day(Log.WEEK_ONE)}.`
    : l.reached ? (l.level >= Lungs.TOP ? 'Target reached. The lungs are at their best.' : 'Target reached. The next level opens on Monday.')
    : l.minutes ? `${count(left, 'minute')} more to move up. What you have done already keeps your level.`
    : l.frozen ? 'Frozen: empty weeks will not cost a level.'
    : `${slipped}${l.level ? `${spare ? `One week without cardio keeps level ${l.level}` : `Any cardio this week keeps level ${l.level}`}, and ${l.goal} minutes moves you up.` : `Reach ${l.goal} minutes to move up.`}`;
  const freeze = $('lungs-freeze');
  freeze.setAttribute('aria-pressed', l.frozen);
  freeze.textContent = l.frozen ? 'Frozen. Tap to unfreeze' : 'Freeze for illness or injury';
  freeze.onclick = async () => {
    if (l.frozen || await ask({ title: 'Freeze your levels?', text: 'Your lungs and sports will not lose levels, for as long as you need. Training still counts, and you can unfreeze at any time.', yes: 'Freeze', no: 'Cancel' })) change(Lungs.setFreeze(store.events, !l.frozen, store.today()));
  };
  $('lungs-jump').hidden = !store.testing;
  $('lungs-jump-range').value = l.level; $('lungs-jump-value').textContent = l.level;
  $('lungs-log').textContent = w < 1 ? `Starts ${day(Log.WEEK_ONE)}` : 'Log cardio';
  $('lungs-log').disabled = w < 1;
}
$('lungs-log').onclick = () => openLog();
$('lungs-jump-range').addEventListener('input', (e) => { $('lungs-jump-value').textContent = e.target.value; });
$('lungs-jump-range').addEventListener('change', (e) => change(Lungs.jumpLungs(store.events, Number(e.target.value), store.today())));

// ---- sports ------------------------------------------------------------------------

const sportsArea = sportsScreen({ $, el, store, change, whenClosed, count, day, choices, artRoom, frozen: () => lungsNow().frozen, openLog: (...of) => openLog(...of), goalsButton: (...of) => goalsArea.button(...of) }), { lookOf } = sportsArea;

// ---- gut ------------------------------------------------------------------------------

const { openMoves } = movesScreen({ $, el, progress, whenClosed });
const gutArea = gutScreen({ $, el, store, change, ask, whenClosed, count, day, range, longDay });

// ---- brain ----------------------------------------------------------------------------

const brainArea = brainScreens({ $, el, store, change, whenClosed, count, day, range, wake: () => { waking = true; renderBody(); } });

// ---- liver ----------------------------------------------------------------------------

const liverArea = liverScreen({ $, el, store, change, ask, whenClosed, count, day, longDay });

// ---- kidneys --------------------------------------------------------------------------

const kidneysArea = kidneysScreen({ $, el, store, change, ask, whenClosed, day, longDay });

// ---- heart ----------------------------------------------------------------------------

const heartArea = heartScreen({ $, el, store, change, ask, whenClosed, count, day, longDay });

// ---- achievements ---------------------------------------------------------------------

const goalsArea = goalsScreen({ $, el, store, count, day, whenClosed, loadGut, loadBrain, gutName, lookOf });

// ---- weekly check-in --------------------------------------------------------------------

const checkinArea = checkinScreen({ $, el, store, change, range, async celebrate(before, after, parts, w) {
  const result = Gut.compareGut(before, after, store.today()), slept = compareBrain(before, after), brainMoved = slept.from !== slept.to;
  if (parts.length && !(await reveal(Body.compare(before, after, parts, w), w === week(), null, null, result.earned || brainMoved))) return;
  if (result.earned) await gutArea.reveal(result);
  if (brainMoved) await brainArea.reveal(before, after);
} });

// ---- logging and editing ----------------------------------------------------------

let editing = null; // the session being changed, or null while logging a new one
function openLog(picked = [], session = null, sport = session?.sport) {
  stopLungs(); lungsZoom = false; sportsArea.stop();
  editing = session;
  const day = $('log-date');
  day.min = Log.WEEK_ONE; day.max = store.today(); day.value = session?.date ?? store.today();
  $('log-title').textContent = session ? 'Edit session' : 'Log a session';
  $('log-delete').hidden = !session;
  $('log-sports').replaceChildren(...SPORTS.map(({ id, name }) => el('label', {}, el('input', { type: 'checkbox', name: 'sport', value: id, checked: sport === id }), name)));
  $('log-distance').value = session?.distance ? Sports.fromKm(session.distance, choices().unit) : ''; $('log-notes').value = session?.notes ?? ''; listKinds(session?.kind);
  $('log-minutes').value = session?.minutes ?? ''; $('log-heart').value = session?.heartRate ?? '';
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
// The kinds of session depend on the sport.
function listKinds(picked) {
  const id = $('log-form').querySelector('input[name=sport]:checked')?.value, about = id && sportById(id);
  $('log-kinds').replaceChildren(...(about?.kinds ?? []).map(([k, name]) => el('label', {}, el('input', { type: 'checkbox', name: 'kind', value: k, checked: k === picked }), name)));
  $('log-far').hidden = !about || id === 'jiujitsu';
  $('log-distance-name').textContent = `Distance in ${choices().unit === 'mi' ? 'miles' : 'kilometers'}`;
}
const number = (id) => ($(id).value.trim() === '' ? null : Number($(id).value));
// The cardio part of the form: null when no sport is picked, otherwise what was typed and whether it makes sense.
function pickedCardio() {
  const sport = $('log-form').querySelector('input[name=sport]:checked')?.value;
  if (!sport) return null;
  const minutes = number('log-minutes'), heartRate = number('log-heart'), typed = sport === 'jiujitsu' ? null : number('log-distance'), distance = typed === null ? undefined : Sports.typedKm(typed, choices().unit, editing?.distance);
  return { sport, minutes, heartRate: heartRate ?? undefined, distance, kind: $('log-form').querySelector('input[name=kind]:checked')?.value, problem: minutes === null ? 'Enter the minutes' : !Log.goodMinutes(minutes) ? 'Check the minutes' : heartRate !== null && !Log.goodHeartRate(heartRate) ? 'Check the heart rate' : distance !== undefined && !Log.goodDistance(distance) ? 'Check the distance' : null };
}
function countPicked() {
  const n = SECTIONS.filter((s) => partsOf(s).some((p) => picks().includes(p))).length, date = goodDay(), cardio = pickedCardio();
  $('log-effort').hidden = !cardio;
  const notes = $('log-notes').parentElement, home = cardio ? $('log-effort') : $('log-form'); // notes sit with the cardio details when there are any
  if (notes.parentElement !== home) home.insertBefore(notes, cardio ? null : $('log-delete'));
  $('log-hint').textContent = date ? 'Both sides are picked together.' : `Pick a day from ${day(Log.WEEK_ONE)} until today.`;
  $('log-save').disabled = !date || Boolean(cardio?.problem) || (!n && !cardio);
  const what = [...(cardio ? [cardio.sport === 'other' ? 'cardio' : sportName(cardio.sport).toLowerCase()] : []), ...(n ? [count(n, 'section')] : [])];
  const label = !date ? 'Pick a day' : cardio?.problem ?? (!what.length ? 'Pick what you did' : editing ? 'Save changes' : `Log ${listed(what)}`);
  if ($('log-save').textContent !== label) $('log-save').textContent = label; // leaving a field also ends up here, in the middle of the tap on this button. A new text would swallow the tap
}
$('log-form').addEventListener('change', (e) => {
  if (e.target.name === 'sport') { // one sport at a time, and tapping it again takes it off
    for (const x of $('log-form').querySelectorAll('input[name=sport]')) if (x !== e.target) x.checked = false;
    listKinds(); countPicked();
    if (e.target.checked && !$('log-minutes').value) $('log-minutes').focus();
  } else if (e.target.name === 'kind') { for (const x of $('log-form').querySelectorAll('input[name=kind]')) if (x !== e.target) x.checked = false; }
  else if (e.target.id === 'log-date') listSections(picks()); else countPicked();
});
$('log-form').addEventListener('input', (e) => { if (e.target.type === 'number') countPicked(); });
$('log-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const parts = picks(), date = goodDay(), before = store.events, cardio = pickedCardio();
  if ($('log-save').disabled) return;
  const { sport, minutes, heartRate, distance, kind } = cardio ?? {}, what = { parts, date, sport, minutes, heartRate, distance, kind, notes: $('log-notes').value };
  const after = editing ? Log.editSession(before, editing.id, what) : Log.addSession(before, what);
  if (!change(after)) return;
  $('log').close();
  if (editing) return;
  const w = Log.weekOf(date);
  reveal(Body.compare(before, after, parts, w), w === week(), cardio && { ...Lungs.compareLungs(before, after, store.today(), w), air: Lungs.airOf(heartRate, lungsNow().zones) },
    sport && sport !== 'other' ? { about: sportById(sport), from: lookOf(Sports.sport(before, sport, store.today())), to: lookOf(Sports.sport(after, sport, store.today())) } : null);
});
$('log-delete').onclick = async () => {
  if (!(await ask({ title: 'Delete this session?', text: `${longDay(editing.date)}: ${describe(editing)}. Anything it earned goes away.`, yes: 'Delete', no: 'Keep it' }))) return;
  if (change(Log.deleteSession(store.events, editing.id))) $('log').close();
};

function renderSessions() {
  const all = Log.sessions(store.events), weeks = [...new Set(all.map((s) => Log.weekOf(s.date)))];
  $('session-weeks').replaceChildren(...(all.length ? weeks.map((w) => el('section', { className: 'week-group' }, el('h3', {}, `Week ${w}`, el('span', { textContent: range(w) })),
    ...all.filter((s) => Log.weekOf(s.date) === w).map((s) => {
      const what = describe(s), b = el('button', { type: 'button', className: 'entry' }, el('span', { textContent: what[0].toUpperCase() + what.slice(1) }), el('small', { textContent: [longDay(s.date), s.kind && sportById(s.sport).kinds.find(([k]) => k === s.kind)[1].toLowerCase()].filter(Boolean).join(', ') }), ...(s.notes ? [el('span', { className: 'note', textContent: s.notes })] : []), el('b', { textContent: 'Edit' }));
      b.onclick = () => openLog(s.parts, s);
      return b;
    }))) : [el('p', { textContent: 'Nothing logged yet. Every session you log shows up here, and you can change or delete it.' })]));
}

// ---- the reveal -------------------------------------------------------------------

let stopReveal = () => {};
async function reveal(results, thisWeek = true, cardio = null, sport = null, more = false) { // more: another reveal follows. Returns false when the rest was skipped
  // Left and right share one reveal when they are at the same step.
  const shows = [];
  for (const r of results) {
    const twin = shows.find((s) => sectionOf(s.part) === sectionOf(r.part) && s.from === r.from && s.to === r.to && s.earned === r.earned);
    if (twin) twin.both = true; else shows.push({ ...r });
  }
  shows.sort((a, b) => Boolean(sectionOf(b.part).art) - Boolean(sectionOf(a.part).art) || b.earned - a.earned);
  const grew = sport ? ['tank', 'parts'].filter((k) => sport.to[k] > sport.from[k]).map((k) => ({ name: sport.about[k].name, size: sport.to[k] })) : [];
  if (sport && (sport.to.level > sport.from.level || grew.length)) shows.push({ sport });
  if (cardio) shows.push({ cardio, earned: cardio.earned });
  stopLungs(); sportsArea.stop();
  const box = $('reveal'), next = $('reveal-next'), skip = $('reveal-skip'); let finished = true;
  box.showModal();
  for (const [i, s] of shows.entries()) {
    skip.hidden = i === shows.length - 1 && !more; skip.onclick = () => box.oncancel();
    if (s.sport) {
      stopReveal();
      const { about, from, to } = s.sport, up = to.level > from.level, stage = stageName(about, to.level), big = up && (to.level % 6 === 1 || to.level === Sports.TOP), sizes = grew.map((g) => `${g.name} is now size ${g.size} of 3.`).join(' ');
      $('reveal-who').textContent = `${about.name}${shows.length > 1 ? `, ${i + 1} of ${shows.length}` : ''}`;
      $('reveal-title').textContent = !up ? `${grew[0].name} grows` : big ? stage : `Level ${to.level} of ${Sports.TOP}`;
      $('reveal-text').textContent = [up ? `${about.steps[to.level - 1]}.` : '', sizes].filter(Boolean).join(' ');
      box.classList.toggle('big-moment', big); box.classList.add('wait');
      sportsArea.bar($('reveal-bar'), from.level);
      fit($('reveal-art'), W, H, ...artRoom(360));
      next.textContent = i < shows.length - 1 || more ? 'Next' : 'Done';
      stopReveal = playUpgrade($('reveal-art'), sportChange(about.id, from, to), { from: 0, to: 1, big, onDone: () => { box.classList.remove('wait'); sportsArea.bar($('reveal-bar'), to.level, up ? to.level : 0); } });
      if (!await new Promise((resolve) => { next.onclick = () => resolve(true); box.oncancel = () => resolve(false); })) { finished = false; break; }
      continue;
    }
    if (s.cardio) {
      await loadLungs(); stopReveal();
      const c = s.cardio, pic = lungPicture(c.air, c.extra), big = c.earned && c.to % 4 === 1, when = thisWeek ? 'this week' : 'that week';
      $('reveal-who').textContent = `Lungs${shows.length > 1 ? `, ${i + 1} of ${shows.length}` : ''}`;
      $('reveal-title').textContent = !c.earned ? `${c.minutes} of ${c.goal} minutes` : big ? stageOf(c.to).name : c.to === Lungs.TOP ? 'Full power' : `Level ${c.to} of ${Lungs.TOP}`;
      $('reveal-text').textContent = c.earned ? `${LEVEL_TEXT[c.to]}. ${c.minutes} minutes ${when}.`
        : c.reached ? `The target was already reached ${when}, so this is a bonus.${thisWeek && c.to < Lungs.TOP ? ' The next level opens on Monday.' : ''}` : `${count(c.goal - c.minutes, 'minute')} more ${when} ${thisWeek ? 'to move up a level' : 'would have moved you up'}.`;
      box.classList.toggle('big-moment', big || (c.earned && c.to === Lungs.TOP)); box.classList.add('wait');
      lungBar($('reveal-bar'), c.from);
      place($('reveal-art'), pic, 360);
      next.textContent = i < shows.length - 1 || more ? 'Next' : 'Done';
      const done = () => { box.classList.remove('wait'); lungBar($('reveal-bar'), c.to, c.earned ? c.to : 0); };
      if (c.earned) stopReveal = playUpgrade($('reveal-art'), pic, { from: c.from, to: c.to, big, onDone: done, rest: pic.fine ? () => { stopReveal = breathe($('reveal-art'), pic, c.to); } : undefined });
      else { done(); stopReveal = breathe($('reveal-art'), pic, c.to); }
      if (!await new Promise((resolve) => { next.onclick = () => resolve(true); box.oncancel = () => resolve(false); })) { finished = false; break; }
      continue;
    }
    await loadOne(sectionOf(s.part).id);
    const section = sectionOf(s.part), pic = picture(s.part), unlocked = s.earned && s.to === Body.HEAL, big = unlocked || (s.earned && s.to === Body.TOTAL);
    stopReveal();
    $('reveal-who').textContent = `${s.both ? section.name : partName(s.part)}${shows.length > 1 ? `, ${i + 1} of ${shows.length}` : ''}`;
    $('reveal-title').textContent = !s.earned ? (s.to >= Body.TOTAL ? 'Fully evolved' : s.sessions > 1 ? 'Bonus shine' : 'Logged') : unlocked ? 'Upgrade mode unlocked' : s.to === Body.TOTAL ? 'Full power' : stepName(s.to);
    $('reveal-text').textContent = !s.earned ? (s.to >= Body.TOTAL ? 'Nothing left to upgrade. It just shines.' : s.sessions < 2 ? 'That was before the reinjury, so healing stays where it is.' : thisWeek ? `Session ${s.sessions} this week. The next upgrade opens on Monday.` : `Session ${s.sessions} that week, which already earned its upgrade.`) : unlocked ? `${stepText(section, s.to)}. Titanium starts next week.` : stepText(section, s.to);
    box.classList.toggle('big-moment', big); box.classList.add('wait');
    bars($('reveal-bar'), s.from);
    place($('reveal-art'), pic, 360);
    next.textContent = i < shows.length - 1 || more ? 'Next' : 'Done';
    stopReveal = playUpgrade($('reveal-art'), pic, { from: s.from, to: s.to, bonus: !s.earned, big, onDone: () => { box.classList.remove('wait'); bars($('reveal-bar'), s.to, s.earned ? s.to : 0); }, rest: pic.fine && s.earned && !big ? () => { stopReveal = alive($('reveal-art'), pic, s.to); } : undefined });
    if (!await new Promise((resolve) => { next.onclick = () => resolve(true); box.oncancel = () => resolve(false); })) { finished = false; break; }
  }
  stopReveal();
  skip.hidden = true;
  box.close();
  resumeLungs(); sportsArea.resume();
  return finished;
}

// ---- settings ------------------------------------------------------------------------

function openSettings() { renderSettings(); $('settings').showModal(); $('settings').querySelector('.scroll').scrollTop = 0; }
// The lists are built once and then only marked. Rebuilding them when a number field is left would swallow the tap that left it.
function renderSettings() {
  const now = progress();
  const row = (part, label) => el('div', { className: 'level-row' }, el('span', { className: label ? 'side-name' : '', textContent: label ?? '' }), ...Body.LEVELS.map((l) => {
    const input = el('input', { type: 'radio', name: `level-${part}`, value: l.id, ariaLabel: `${partName(part)}: ${l.name}` });
    input.style.setProperty('--c', css(stepColors(l.start)[3]));
    input.onchange = async () => {
      if (Body.isReinjury(store.events, part, l.id) && !(await ask(injuryQuestion(part, progress()[part])))) return renderSettings();
      change(Body.setLevel(store.events, part, l.id, store.today()));
      $('levels').querySelector(`input[name="level-${part}"]:checked`)?.focus({ preventScroll: true });
    };
    return el('label', {}, input);
  }));
  if (!$('levels').children.length) $('levels').replaceChildren(...SECTIONS.map((s) => {
    if (s.paired) return el('fieldset', { className: 'level-group' }, el('legend', { textContent: s.name }), ...SIDES.map((side) => row(`${s.id}.${side}`, side === 'left' ? 'Left' : 'Right')));
    const only = row(s.id); only.firstChild.textContent = s.name;
    return el('div', { className: 'level-group', role: 'group', ariaLabel: s.name }, only);
  }));
  for (const x of $('levels').querySelectorAll('input')) x.checked = Body.levelOf(now[x.name.slice('level-'.length)]) === x.value;
  const all = Log.sessions(store.events);
  $('last-session').textContent = all.length ? `${count(all.length, 'session')} logged. Latest: ${day(all[0].date)}, ${describe(all[0])}.` : 'Nothing logged yet.';
  const l = lungsNow();
  $('set-target').value = l.target; $('set-easy').value = l.zones.easy; $('set-hard').value = l.zones.hard;
  $('set-target-note').hidden = l.target === l.goal || week() < 1;
  $('set-target-note').textContent = `The higher target starts on Monday. This week it is still ${l.goal}.`;
  const mine = choices(), pick = (box, name, list, now, save) => { if (!$(box).children.length) $(box).replaceChildren(...list.map(([value, label, color]) => {
    const input = el('input', { type: 'radio', name, value, ariaLabel: label }); input.onchange = () => change(save(value));
    const chip = el('label', {}, input); if (color) { const s = el('i', { className: 'swatch' }); s.style.setProperty('--c', color); chip.append(s); } chip.append(el('span', { textContent: label })); return chip;
  })); for (const x of $(box).querySelectorAll('input')) x.checked = x.value === String(now); };
  pick('set-belt', 'belt', BELT_NAMES.map(([id, name]) => [id, name, css(BELTS[id][2])]), mine.belt, (v) => Sports.setBelt(store.events, v, v === choices().belt ? choices().stripes : 0, store.today()));
  pick('set-stripes', 'stripes', [0, 1, 2, 3, 4].map((n) => [n, String(n)]), mine.stripes, (v) => Sports.setBelt(store.events, choices().belt, v, store.today()));
  pick('set-unit', 'unit', [['km', 'Kilometers'], ['mi', 'Miles']], mine.unit, (v) => Sports.setUnit(store.events, v, store.today()));
  pick('set-pictures', 'pictures', [['detailed', 'Detailed'], ['original', 'Original']], detailed() ? 'detailed' : 'original', () => null);
  for (const input of $('set-pictures').querySelectorAll('input')) input.onchange = () => { chooseDetailed(input.value === 'detailed'); loadArt(); render(); };
  const saved = store.lastBackup();
  $('last-backup').textContent = saved ? `Last backup: ${day(saved)}` : 'No backup saved yet.';
  $('backup-save').disabled = $('backup-load').disabled = store.testing;
  $('test-start').disabled = store.testing;
  if (store.testing) $('test-section').hidden = false;
  renderLink();
  $('screen-info').textContent = `Screen ${screen.width} x ${screen.height}, window ${innerWidth} x ${innerHeight}, app ends at ${Math.round($('home').getBoundingClientRect().bottom)}${standalone ? ', Home Screen' : ', browser'}`;
}
$('set-target').onchange = () => {
  const n = number('set-target');
  if (Log.goodMinutes(n) && n !== lungsNow().target) change(Lungs.setTarget(store.events, n, store.today())); else renderSettings();
};
for (const id of ['set-easy', 'set-hard']) $(id).onchange = () => {
  const easy = number('set-easy'), hard = number('set-hard');
  if (Log.goodHeartRate(easy) && Log.goodHeartRate(hard) && easy < hard) change(Lungs.setZones(store.events, easy, hard, store.today()));
  else ask({ title: 'Check the heart rates', text: 'Both should be between 30 and 240, and easy has to be lower than hard.', yes: 'OK' }).then(renderSettings);
};
$('open-sessions').onclick = () => { renderSessions(); $('sessions').showModal(); $('session-weeks').scrollTop = 0; };

$('backup-save').onclick = async () => {
  const name = `body-backup-${store.today()}.json`, file = new File([makeBackup(store.events)], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const url = URL.createObjectURL(file); el('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
    store.noteBackup(); renderSettings();
  } catch (e) { if (e.name !== 'AbortError') ask({ title: 'Backup not saved', text: 'The app could not make the file. Try again.', yes: 'OK' }); }
};
$('backup-load').onclick = () => $('backup-file').click();
$('backup-file').onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  let data;
  try { data = readBackup(await file.text(), PARTS); } catch (err) { return ask({ title: 'Could not restore', text: err.message, yes: 'OK' }); }
  const n = data.events.filter((x) => x.type === 'session').length, points = data.events.filter((x) => x.type === 'point').length, nights = data.events.filter((x) => x.type === 'sleep').length, drinks = data.events.filter((x) => x.type === 'drink').length, sodium = data.events.filter((x) => x.type === 'sodium').length, meals = data.events.filter((x) => x.type === 'fat').length, when = data.savedAt ? ` from ${day(Log.localDate(new Date(data.savedAt)))}` : '';
  if (await ask({ title: 'Replace your progress?', text: `This backup${when} has ${listed([count(n, 'session'), ...(points ? [count(points, 'gut point')] : []), ...(nights ? [count(nights, 'sleep rating')] : []), ...(drinks ? [count(drinks, 'drink')] : []), ...(sodium ? [`${sodium} sodium ${sodium === 1 ? 'entry' : 'entries'}`] : []), ...(meals ? [count(meals, 'meal')] : [])])}. It replaces everything on this device.`, yes: 'Replace', no: 'Cancel' }) && change(data.events)) { try { link.forgetGot(); } catch { /* only recent workouts would be missing */ } link.sync(true); }
};

function renderLink(trouble = link.trouble) {
  $('link-off').hidden = link.on; $('link-on').hidden = !link.on;
  $('link-sent').textContent = link.sentAt ? `Last sent: ${day(Log.localDate(new Date(link.sentAt)))}, ${new Date(link.sentAt).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}` : '';
  $('link-trouble').textContent = trouble; $('link-trouble').hidden = !trouble;
}
$('link-connect').onclick = async () => {
  const b = $('link-connect'); b.disabled = true; b.textContent = 'Connecting'; let trouble = ''; renderLink('');
  try { await link.connect($('link-code').value); $('link-code').value = ''; link.sync(true); } catch (e) { trouble = e.message; }
  b.disabled = false; b.textContent = 'Connect'; renderLink(trouble);
};
$('link-stop').onclick = async () => {
  if (!(await ask({ title: 'Disconnect the workout app?', text: 'Your levels and workouts are taken out of the private storage. Your progress here stays as it is.', yes: 'Disconnect', no: 'Stay connected' }))) return;
  $('link-stop').disabled = true; const gone = await link.disconnect(); $('link-stop').disabled = false;
  if (!gone) ask({ title: 'Disconnected', text: 'Nothing new is sent. The last levels could not be removed from the storage right now, but they stay locked.', yes: 'OK' });
};
addEventListener('online', () => link.sync(true));

// Five taps on the version number bring up test mode.
let taps = 0;
$('version').onclick = () => { taps += 1; if (taps >= 5) { $('test-section').hidden = false; $('test-section').scrollIntoView({ block: 'center' }); } };
$('test-start').onclick = () => { try { store.startTest(); } catch { return noRoom(); } $('settings').close(); render(); };
$('test-stop').onclick = () => { store.stopTest(); render(); };
$('week-back').onclick = () => { store.setWeek(store.week - 1); render(); };
$('week-on').onclick = () => { store.setWeek(store.week + 1); render(); };

// ---- start ------------------------------------------------------------------------------

for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();

const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone, iphone = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // iPads say they are a Mac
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) { remeasure(); render(); link.sync(true); } }); // the week may have changed while the app was asleep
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
setTimeout(() => link.sync(true), 1500);
setTimeout(loadArt, 1000); // the section pictures come in quietly. One that is opened earlier jumps the line
loadGut().catch((e) => console.error('Could not load the gut pictures', e));
loadBrain().catch((e) => console.error('Could not load the brain pictures', e));
loadLiver().catch((e) => console.error('Could not load the liver pictures', e));
loadKidneys().catch((e) => console.error('Could not load the kidney pictures', e));
loadHeart().catch((e) => console.error('Could not load the heart pictures', e));
if (store.split) { // said once, right after the update that split the sections
  let kept = true; try { store.keepUpgrade(); } catch { kept = false; }
  if (kept && !document.querySelector('dialog[open]')) ask({ title: 'Your body has 16 sections now', text: 'Biceps, elbows, quads, hamstrings, glutes and calves each have their own. They start at the level the old section had, with this week\'s sessions included. You can change them in Settings.', yes: 'OK' });
}
