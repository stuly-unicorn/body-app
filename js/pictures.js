// Turns "this part at this step" into a picture, using the section's own close-up or a zoom on the body map.
import { Canvas, line, mix, hex, noise } from '../art/pixel.js';
import { W, H, C } from '../art/tissue.js';
import { drawBody, bodyPlace, stepColors, LEVELS } from '../art/body.js';
import { SECTIONS, sectionOf, sideOf } from '../data/sections.js';
import { HEAL, EVOLVE } from './body-rules.js';
import { titanium, changes } from '../art/titanium.js';
import { FILM } from '../art/scan.js';
import { FW, FH } from '../art/fine/kit.js';
import * as jiujitsu from '../art/jiujitsu.js';
import * as running from '../art/running.js';
import * as swimming from '../art/swimming.js';
import * as cycling from '../art/cycling.js';
import * as firstLungs from '../art/lungs.js';

// Every section has two pictures: the detailed one in art/fine/, and the original one in art/. Settings has a switch between them.
// The choice is kept on this phone, apart from the saved progress.
const CHOICE = 'body-app.pictures', art = {}, rich = {};
export const detailed = () => { try { return localStorage.getItem(CHOICE) !== 'original'; } catch { return true; } };
export const chooseDetailed = (yes) => localStorage.setItem(CHOICE, yes ? 'detailed' : 'original');
// Loads one close-up, once. If the detailed one is missing or broken, the original steps in, and after that the body map.
const asked = new Map(), arrived = new Set(), key = (id) => `${id}/${detailed()}`;
export const hasArt = (id) => arrived.has(key(id)); // true as soon as it is clear which picture there is
export function loadOne(id) {
  const k = key(id); if (!asked.has(k)) asked.set(k, load(id, detailed()).then(() => { arrived.add(k); })); return asked.get(k);
}
async function load(id, best) {
  const s = SECTIONS.find((x) => x.id === id);
  if (best) try { rich[id] ??= await import(`../art/fine/${id}.js`); return; } catch (e) { console.error(`Could not load the detailed ${s.name} picture`, e); }
  if (s.art) try { art[id] ??= await import(`../art/${s.art}.js`); } catch (e) { console.error(`Could not load the ${s.name} picture`, e); }
}
// All of them, one after another with a short rest in between, so the app reacts to a finger meanwhile.
export async function loadArt() { for (const s of SECTIONS) if (!hasArt(s.id)) { await loadOne(s.id); await new Promise((r) => setTimeout(r, 120)); } await loadLungs(); }

// The lungs follow the same switch. air is the color of the breath: 'calm', 'easy' or 'hard'. extra: how many good weeks came after level 24.
let richLungs = null;
export async function loadLungs() { if (detailed()) try { richLungs ??= await import('../art/fine/lungs.js'); } catch (e) { console.error('Could not load the detailed lungs', e); } }
const UNDER_WAY = 0.2; // the first breath has already begun, so there is something to see at once
export function lungs(air, extra = 0) {
  if (detailed() && richLungs) return { w: FW, h: FH, mirror: false, fine: true, slow: true, frames: richLungs.FRAMES, fps: 12, draw: (level, { t = 0 } = {}) => richLungs.draw(level, { t: (t + UNDER_WAY) % 1, air, extra }), focus: richLungs.focus };
  return { w: W, h: H, mirror: false, frames: 44, fps: 10, draw: (level, { t } = {}) => firstLungs.draw(level, t === undefined ? { air, extra } : { air, extra, breath: (1 - Math.cos(t * Math.PI * 2)) / 2, spin: t }), focus: firstLungs.focus };
}

const quiet = LEVELS.unset.map((c) => mix(c, FILM, 0.45));

export function picture(part) {
  const section = sectionOf(part), side = sideOf(part), close = art[section.id], best = detailed() && rich[section.id];
  if (best) return {
    w: FW, h: FH, mirror: side === 'left', fine: true, slow: true, surface: best.surface, moves: () => true, focus: best.focus,
    draw(step, { t = 0.1 } = {}) { const low = Math.floor(step); return step <= HEAL || step === low ? best.draw(step, { t }) : weld(best.draw(low, { t }), best.draw(low + 1, { t }), step - low); },
  };
  if (close) {
    // Titanium steps: whole steps only. While one is being earned, the old picture turns into the new one pixel by pixel.
    const metal = (step, t) => (titanium[section.id] ? titanium[section.id](close.draw(HEAL), step, { t }) : close.draw(step));
    return {
      w: W, h: H, mirror: side === 'left', surface: close.surface, moves: (step) => Boolean(titanium[section.id]) && step > HEAL + 16,
      draw(step, { t = 0.1, ...options } = {}) {
        if (step <= HEAL || (!section.titanium && Number.isInteger(step))) { const c = close.draw(Math.min(step, HEAL), options); if (step > HEAL) energize(c, (step - HEAL) / EVOLVE); return c; }
        if (!section.titanium) { const c = close.draw(HEAL, options); energize(c, (step - HEAL) / EVOLVE); return c; }
        const low = Math.floor(step), a = low <= HEAL ? close.draw(HEAL) : metal(low, t);
        return step === low ? a : dissolve(a, metal(low + 1, t), step - low);
      },
      focus: (step) => (step <= HEAL ? close.focus(step) : { kind: 'power', points: section.titanium ? changes(step - 1 <= HEAL ? close.draw(HEAL) : metal(step - 1, 0.1), metal(step, 0.1)) : [[W / 2, H / 2]] }),
    };
  }
  // Zoom on the body map: this part in its color, everything else quiet.
  const [x1, y1, x2, y2] = bodyPlace(section.view, section.id, side).box, w = 74, h = 76, cx = Math.round((x1 + x2) / 2 - w / 2), cy = Math.round((y1 + y2) / 2 - h / 2);
  return {
    w: W, h: H, mirror: false,
    draw(step) {
      const whole = drawBody(section.view, (id, s) => (id === section.id && s === side ? stepColors(step) : quiet)), canvas = new Canvas(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) canvas.data[y * W + x] = whole.get(cx + (x >> 1), cy + (y >> 1));
      return canvas;
    },
    focus: (step) => ({ kind: step > HEAL ? 'power' : step > 18 ? 'color' : step > 6 ? 'knit' : 'cool', points: [[(x1 + x2 - 2 * cx), (y1 + y2 - 2 * cy)]] }),
  };
}

// Stand-in for titanium that is not drawn yet: the outline fills with energy from the bottom up.
function energize(canvas, amount) {
  const line = H - H * amount;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (canvas.data[y * W + x] === C.rim && y >= line) canvas.data[y * W + x] = noise(x, y, 2) > 0.8 ? C.cyan[4] : C.cyan[2];
}

// Turns one picture into another, pixel by pixel. p goes from 0 to 1.
function dissolve(a, b, p) {
  const c = new Canvas(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; c.data[i] = noise(x >> 1, y >> 1, 6) < p ? b.data[i] : a.data[i]; }
  return c;
}

// The same for the detailed pictures, with a bright edge where the new metal is being welded on.
const SPARKLE = hex('#8ff0ff');
function weld(a, b, p) {
  const c = new Canvas(a.w, a.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = y * c.w + x, d = p * 1.1 - noise(x >> 1, y >> 1, 6), v = d > 0 ? b.data[i] : a.data[i]; c.data[i] = v >= 0 && a.data[i] !== b.data[i] && Math.abs(d) < 0.07 ? mix(v, SPARKLE, 0.75) : v; }
  return c;
}

// ---- sports ----------------------------------------------------------------

const sports = { jiujitsu, running, swimming, cycling };
const SHADOW = hex('#060a12'), EDGE = hex('#27557f'), GRIME = hex('#7a6a50'), RUST = hex('#8a4a26'), WEB = hex('#c4cbd6');

// A sport nobody has started yet: only its outline, waiting in the dark.
function asleep(c) {
  const light = (v) => (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11, out = new Canvas(c.w, c.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const v = light(c.get(x, y)), step = Math.max(Math.abs(v - light(c.get(Math.min(c.w - 1, x + 1), y))), Math.abs(v - light(c.get(x, Math.min(c.h - 1, y + 1)))));
    out.data[y * c.w + x] = mix(SHADOW, EDGE, Math.min(1, step / 70));
  }
  return out;
}
// A quiet spell: colors fade, dust or rust settles, and in the end a spider moves in. amount 0 to 1.
function gather(c, amount, machine) {
  if (!amount) return c;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const i = y * c.w + x, v = c.data[i], gray = Math.round((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11), n = noise(x >> 1, y >> 1, 4);
    let out = mix(v, (gray << 16) | (gray << 8) | gray, 0.5 * amount);
    if (gray > 42 && n < 0.34 * amount) out = mix(out, machine ? RUST : GRIME, 0.62); else if (gray > 42 && noise(x, y, 9) < 0.2 * amount) out = mix(out, GRIME, 0.55);
    c.data[i] = out;
  }
  if (amount > 0.7) for (const s of [0, 1]) { // cobwebs in the top corners
    const X = (x) => (s ? c.w - 1 - x : x), ends = [[34, 0], [30, 13], [21, 23], [11, 29], [0, 32]];
    for (const [x, y] of ends) line(X(0), 0, X(x), y, (a, b) => c.blend(a, b, WEB, 0.6));
    for (const k of [0.35, 0.62, 0.9]) for (let i = 0; i + 1 < ends.length; i++) line(X(ends[i][0] * k), ends[i][1] * k, X(ends[i + 1][0] * k), ends[i + 1][1] * k, (a, b) => c.blend(a, b, WEB, 0.5));
  }
  return c;
}
// look: { tank, parts, belt, stripes, dust, extra }
export function drawSport(id, level, look = {}, t = 0.06) {
  if (level <= 0) return asleep(sports[id].draw(1, { ...look, t: 0.06 }));
  return gather(sports[id].draw(level, { ...look, t }), look.dust ?? 0, id === 'running' || id === 'cycling');
}
// For the reveal: the old picture turns into the new one pixel by pixel. Goes from 0 to 1.
export function sportChange(id, from, to) {
  const a = drawSport(id, from.level, from), b = drawSport(id, to.level, to);
  return {
    w: W, h: H, mirror: false, focus: () => ({ kind: 'power', points: [[50, 70], [74, 90], [98, 70]] }),
    draw(p) {
      return p <= 0 ? a : p >= 1 ? b : dissolve(a, b, p);
    },
  };
}
