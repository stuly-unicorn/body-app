// The detailed body on the main screen, front and back: four times as sharp as art/body.js, with the same sections.
// Its shapes are drawn by art/figure/shape.js from one file per section. That takes a while, so tools/make-figure.js does it
// once and stores the light and material of every pixel in art/figure/front.png and back.png. This file adds the colors.
// Sizes here are in fine art pixels: one unit of art/body.js is K of them.
import { Canvas, hex, mix } from './pixel.js';
import { stepColors, bodyPlace as firstPlace } from './body.js';
import { SECTIONS } from '../data/sections.js';
import { K, W, H, METAL, overlay, colorsOf, flesh } from './figure/kit.js';
import { drawDamage, opening, heat, HOT, BRUISE, RAW, CAVE, CARBON, ENERGY, plated, woven, powered } from './figure/damage.js';
import * as neck from './figure/neck.js'; import * as shoulders from './figure/shoulders.js'; import * as upperBack from './figure/upperBack.js'; import * as chest from './figure/chest.js';
import * as biceps from './figure/biceps.js'; import * as elbows from './figure/elbows.js'; import * as hands from './figure/hands.js'; import * as core from './figure/core.js';
import * as lowerBack from './figure/lowerBack.js'; import * as hips from './figure/hips.js'; import * as glutes from './figure/glutes.js'; import * as quads from './figure/quads.js';
import * as hamstrings from './figure/hamstrings.js'; import * as knees from './figure/knees.js'; import * as calves from './figure/calves.js'; import * as ankles from './figure/ankles.js';

export { K, W, H, stepColors };
export const MID = W / 2;
const DRAW = { neck, shoulders, upperBack, chest, biceps, elbows, hands, core, lowerBack, hips, glutes, quads, hamstrings, knees, calves, ankles };
const PAIRED = new Set(SECTIONS.filter((s) => s.paired).map((s) => s.id));
export const who = (view, side) => ((view === 'front') === (side < 0) ? 'right' : 'left'); // seen from the front, their right is on our left
export const PIECES = SECTIONS.flatMap((s) => (s.paired ? ['left', 'right'] : [null]).map((side) => ({ section: s.id, side }))); // owner is a number in this list
export const SKIN = ['#13233f', '#5b93d6', '#438', '#274d80', '#1b3558'].map((c, i) => (i === 2 ? mix(hex('#5b93d6'), hex('#274d80'), 0.6) : hex(c)));

// ---- the stored shapes ----------------------------------------------------------
// A pixel holds light in red, the section in green, and material and skin in blue, with room to spare around every number.
const views = {};
export const ready = () => Boolean(views.front && views.back);
export function pack({ owner, light, kind, skin }) { return Int32Array.from(owner, (o, i) => (Math.min(63, Math.floor(light[i] * 64)) * 4 + 2) << 16 | ((o + 1) * 8 + 4) << 8 | ((kind[i] * 7 + skin[i]) * 6 + 3)); }
export function use(view, red, green, blue, under) {
  const n = W * H, v = { parts: PIECES, owner: new Int8Array(n), light: new Float32Array(n), kind: new Uint8Array(n), base: new Canvas(W, H) };
  for (let i = 0; i < n; i++) { const b = Math.floor(blue(i) / 6), skin = b % 7; v.light[i] = (red(i) >> 2) / 63; v.owner[i] = (green(i) >> 3) - 1; v.kind[i] = Math.floor(b / 7); if (skin) v.base.data[i] = SKIN[skin - 1]; }
  // Under the muscles: the bones, and the nearest tear with the place in it. 0 is its middle, 1 its edge.
  v.bone = new Float32Array(n); v.tear = new Uint8Array(n); v.deep = new Float32Array(n);
  for (let i = 0; i < n; i++) { const [r, g, b] = under(i); v.bone[i] = g > 120 ? (r >> 2) / 63 : -1; v.tear[i] = b >> 6; v.deep[i] = (b & 63) / 20; }
  views[view] = v;
}
export const usePacked = (view, { muscles: p, under: u }) => use(view, (i) => p[i] >> 16, (i) => (p[i] >> 8) & 255, (i) => p[i] & 255, (i) => [u[i] >> 16, (u[i] >> 8) & 255, u[i] & 255]);
export async function load() { // in the browser
  await Promise.all(['front', 'back'].map(async (view) => {
    const pixels = async (name) => { const img = new Image(); img.src = new URL(`./figure/${name}.png`, import.meta.url).href; await img.decode();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, W, H).data; }, [d, u] = await Promise.all([pixels(view), pixels(`${view}-under`)]);
    use(view, (i) => d[i * 4], (i) => d[i * 4 + 1], (i) => d[i * 4 + 2], (i) => [u[i * 4], u[i * 4 + 1], u[i * 4 + 2]]);
  }));
}
export const geometry = (view) => views[view];

// step(section, side) gives the step, or null when no level is set. real: the living body instead of the level colors.
export function drawFigure(view, step, { real = false } = {}) {
  const { owner, parts, light, kind, base } = geometry(view), c = new Canvas(W, H), colors = parts.map((q) => { const s = step(q.section, q.side); return colorsOf(real && s != null ? flesh(s) : stepColors(s), real); }), plain = colorsOf(stepColors(null), real); c.data.set(base.data);
  for (let i = 0; i < c.data.length; i++) if (kind[i]) c.data[i] = (colors[owner[i]] ?? plain)(light[i], kind[i], i % W, (i / W) | 0);
  if (real) { wounds(c, view, step); evolve(c, view, step); }
  return c;
}
// The torn muscles of the real body: bone and darkness in the gap, raw edges, and heat and bruises around it.
const BONES = colorsOf(stepColors(null), true), DEEP = CAVE;
function wounds(c, view, step) {
  const { owner, parts, light, kind, bone, tear, deep } = geometry(view), looks = parts.map((q) => { const s = step(q.section, q.side); return s == null || s >= 24 ? null : [0, 1, 2, 3].map((z) => ({ open: opening(s, z), hot: heat(s, z), tint: z % 2 ? BRUISE : HOT })); });
  for (let i = 0; i < c.data.length; i++) {
    const look = looks[owner[i]]; if (!look || !kind[i]) continue; const { open, hot, tint } = look[tear[i]], d = deep[i], x = i % W, y = (i / W) | 0;
    if (d < open && kind[i] !== 3) { c.data[i] = bone[i] >= 0 ? BONES(bone[i] * 0.92, 3, x, y) : DEEP[Math.min(2, Math.floor(light[i] * 2.2 + ((x + y) & 1) * 0.5))]; if (open - d < 0.16) c.data[i] = mix(c.data[i], RAW, 0.55); }
    else if (open > 0 && d < open + 0.3 && kind[i] !== 3) c.data[i] = mix(c.data[i], RAW, 0.75 * (1 - (d - open) / 0.3));
    if (hot && d < 3) c.data[i] = mix(c.data[i], tint, hot * (d < open ? 0.22 : 0.62) * (1 - d / 3));
  }
}
// The evolution of the real body: bones become titanium, then one muscle after the other turns to carbon fiber.
const TITAN = colorsOf(METAL.titan, true), FIBER = colorsOf(CARBON, true);
function evolve(c, view, step) {
  const { owner, parts, light, kind, tear } = geometry(view), looks = parts.map((q) => { const s = step(q.section, q.side); return s > 24 ? [0, 1, 2, 3].map((z) => [plated(s, z), woven(s, z), powered(s, z)]) : null; });
  for (let i = 0; i < c.data.length; i++) {
    const look = looks[owner[i]]; if (!look || !kind[i] || kind[i] === 4) continue; const [bone, fiber, power] = look[tear[i]], x = i % W, y = (i / W) | 0;
    if (kind[i] === 1) { if (fiber) c.data[i] = mix(c.data[i], FIBER(light[i] * 0.96 + ((x >> 1) + (y >> 1)) % 2 * 0.05, 1, x, y), fiber); } else if (bone) c.data[i] = mix(c.data[i], TITAN(light[i], 1, x, y), bone);
    if (power && light[i] > 0.45) c.data[i] = mix(c.data[i], ENERGY, power * Math.min(1, (light[i] - 0.45) * 3.4));
  }
}
// Injuries, titanium and moving parts of the real view, drawn over a copy of drawFigure(..., { real: true }).
export function drawAlive(c, view, step, t) {
  const { owner, parts } = geometry(view);
  parts.forEach(({ section: id, side }, n) => { const s = step(id, side); if (s != null && s < 24) drawDamage(overlay(c, { side: side && who(view, 1) !== side ? -1 : 1, name: `hurt/${id}/${side}/${view}`, mine: (x, y) => owner[y * W + x] === n }), c, { id, view, step: s, t, area: bodyArea(view, id, side), K, MID: MID / K, side: side && who(view, 1) !== side ? -1 : 1 }); });
  for (const side of [-1, 1]) for (const [id, d] of Object.entries(DRAW)) {
    if (!d.real) continue; const mine = PAIRED.has(id) ? who(view, side) : null, n = parts.findIndex((q) => q.section === id && q.side === mine), s = step(id, mine); if (n < 0 || s == null || s < 24) continue;
    d.real(overlay(c, { side, name: `${id}/${view}`, mine: (x, y) => owner[y * W + x] === n }), { view, step: s, t });
  }
  return c;
}

// ---- tapping, dots and outlines, the same as in art/body.js -----------------------
export function bodyHit(view, x, y, reach = 7 * K) {
  const { owner, parts } = geometry(view); return hitOwner(owner, parts, x, y, reach);
}
export function hitOwner(owner, parts, x, y, reach = 7 * K) {
  const X = Math.floor(x), Y = Math.floor(y); let best = null, near = reach + 1;
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) { const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= W || b >= H) continue; const id = owner[b * W + a]; if (id < 0) continue; const d = Math.hypot(i, j); if (d < near) { near = d; best = parts[id]; } }
  return best && { section: best.section, side: best.side };
}
const areas = new Map();
export function bodyArea(view, section, side = null) {
  const key = `${view}/${section}/${side}`; if (areas.has(key)) return areas.get(key);
  const { owner, parts } = geometry(view), n = parts.findIndex((q) => q.section === section && q.side === side), out = []; if (n >= 0) owner.forEach((v, i) => { if (v === n) out.push([i % W, (i / W) | 0]); });
  areas.set(key, out); return out;
}
// Where a section is: its pixels and a good spot for its dot, the same spot as on the first body map. Null when not visible.
const places = new Map();
export function bodyPlace(view, section, side) {
  const key = `${view}/${section}/${side}`, first = firstPlace(view, section, side); if (places.has(key) || !first) return places.get(key) ?? null;
  const pixels = bodyArea(view, section, side), [x, y] = first.marker.map((v, i) => (i === 0 && v === MID / K ? MID : v * K + K / 2));
  let marker = [x, y], near = Infinity; for (const [a, b] of pixels) { const d = (a - x) ** 2 + (b - y) ** 2; if (d < near) { near = d; if (d > 40) marker = [a, b]; else marker = [x, y]; } }
  const place = { pixels, marker }; places.set(key, place); return place;
}
const outlines = new Map();
export function bodyOutline(view, section, side = null) { const key = `${view}/${section}/${side}`; if (!outlines.has(key)) outlines.set(key, trace(view, section, side)); return outlines.get(key); }
function trace(view, section, side) { const { owner, parts } = geometry(view); return traceOwner(owner, parts, section, side); }
export function traceOwner(owner, parts, section, side = null) {
  const only = section ? parts.findIndex((q) => q.section === section && q.side === side) : null, lines = [];
  const at = (x, y) => { const v = x < 0 || y < 0 || x >= W || y >= H ? -1 : owner[y * W + x]; return only === null ? v : v === only ? 1 : 0; };
  for (let y = 0; y <= H; y++) for (let x = 0, from = -1; x <= W; x++) { const edge = x < W && at(x, y - 1) !== at(x, y); if (edge && from < 0) from = x; else if (!edge && from >= 0) { lines.push([from, y, x, y]); from = -1; } }
  for (let x = 0; x <= W; x++) for (let y = 0, from = -1; y <= H; y++) { const edge = y < H && at(x - 1, y) !== at(x, y); if (edge && from < 0) from = y; else if (!edge && from >= 0) { lines.push([x, from, x, y]); from = -1; } }
  return lines;
}
export function bodyRows(view) { const { base } = geometry(view); let a = H, b = 0; base.data.forEach((c, i) => { if (c >= 0) { const y = (i / W) | 0; if (y < a) a = y; if (y > b) b = y; } }); return [a, b + 1]; }
