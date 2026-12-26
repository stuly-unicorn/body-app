// Something small that keeps growing after level 24: one more for every further good week, and never lost.
// A golden air sac in the lungs, a tally mark on the wall behind the snake, a light under the hood, a fish that joins the orca, a star over the bike.
// There is room for two years. After that each one shines a little brighter, from the first to the last.
import { hex, mix, noise, line } from './pixel.js';
import { C } from './tissue.js';
import { M } from './kit.js';

export const ROOM = 104;
// Calls fn(place, number, bright) for each one there is.
export function drawEach(places, extra, fn) { const all = places(); for (let i = 0; i < Math.min(extra, ROOM); i++) fn(all[i], i, extra - ROOM > i); }
const once = (make) => { let kept; return () => (kept ??= make()); };
// Scattered evenly, but not in rows: every place keeps its distance from the ones before. They only move closer when nothing else fits.
export function scatter([left, top, right, bottom], gap, seed, free = () => true) {
  const out = [];
  for (let i = 0; out.length < ROOM; i++) {
    const at = [left + noise(i, 1, seed) * (right - left), top + noise(i, 2, seed) * (bottom - top)], near = gap * 0.9995 ** i;
    if (free(...at) && out.every(([x, y]) => Math.hypot(x - at[0], y - at[1]) >= near)) out.push(at);
  }
  return out;
}

// ---- lungs: one more air sac, in gold ------------------------------------------------
// free says where there is room. Both pictures of the lungs bring their own.
export const goldSacs = (box, gap, free) => once(() => scatter(box, gap, 71, free));

// ---- jiu-jitsu: the snake keeps score on the wall, in bundles of five -----------------
const CHALK = hex('#a8a3b4'), PROUD = hex('#ffe06a');
const marks = once(() => Array.from({ length: ROOM }, (_, i) => { const n = Math.floor(i / 5), k = i % 5; return [75 + (n % 6) * 12, 5 + Math.floor(n / 6) * 9, k, n]; }));
export const tally = (c, extra) => drawEach(marks, extra, ([x, y, k, n], i, bright) => {
  const wobble = (q) => Math.round((noise(i, q, 73) - 0.5) * 1.2), from = k < 4 ? [x + k * 2, y + wobble(1)] : [x - 1, y + 5], to = k < 4 ? [x + k * 2, y + 5 + wobble(2)] : [x + 7, y + (n % 2)];
  line(...from, ...to, (px, py) => c.blend(px, py, bright ? PROUD : CHALK, 0.5 + 0.2 * noise(px, py, 74)));
});

// ---- running: small lights in the hollows under the hood, from the middle outward -----
const HOLLOWS = [[[5, 17], [23, 17], [20, 26]], [[31, 17], [48, 17], [44, 26]], [[5, 34], [17, 34], [14, 40]], [[25, 34], [39, 34], [36, 40]]]; // top left, top right, lowest right
const lamps = once(() => HOLLOWS.flatMap(([[left, top], [right], [low, bottom]]) => {
  const side = []; for (let y = top; y <= bottom; y += 3) for (let x = left; x <= right - ((right - low) * (y - top)) / (bottom - top); x += 3) side.push([x, y]);
  return side.flatMap(([x, y]) => [[74 + x, y], [73 - x, y]]);
}));
export const lights = (c, extra) => drawEach(lamps, extra, ([x, y], _, bright) => {
  c.set(x, y, bright ? 0xffffff : M.yellow[3]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.blend(x + i, y + j, M.yellow[2], bright ? 0.6 : 0.28);
});

// ---- swimming: a school that follows the orca -------------------------------------------
// Clear of the orca, also when it is at its biggest.
const water = (x, y) => (y < 52 ? !(x > 43 && x < 80 && y > 18) && !(x > 80 && y > 46) && !(x < 14 && y > 46) : y > (x > 84 ? 129 : 121) && !(x > 68 && x < 102) && x > 20 && x < 126);
const school = once(() => scatter([6, 13, 141, 134], 9, 75, water));
export const fish = (c, extra, t) => drawEach(school, extra, ([x, y], i, bright) => {
  const sway = Math.sin((t + noise(i, 3, 75)) * Math.PI * 2), px = Math.round(x + sway * 0.8), py = Math.round(y), body = bright ? M.cream : M.yellow, deep = i % 3 ? 0 : 0.35;
  const dot = (a, b, color) => c.set(px + a, py + b, mix(color, hex('#114672'), deep));
  dot(2, 0, body[4]); dot(1, 0, body[3]); dot(0, 0, body[3]); dot(-1, 0, body[2]); dot(0, 1, body[1]); dot(1, 1, body[1]); dot(-2, sway > 0 ? -1 : 0, body[2]); dot(-2, sway > 0 ? 0 : 1, body[1]);
});

// ---- cycling: stars over the road ---------------------------------------------------------
const sky = once(() => scatter([3, 3, 144, 48], 8.5, 77, (x, y) => !(y > 34 && x > 39 && x < 57) && !(y > 42 && x > 81)));
export const stars = (c, extra, t) => drawEach(sky, extra, ([x, y], i, bright) => {
  const color = [0xffffff, C.cyan[4], M.cream[3], C.cyan[3]][i % 4], glow = 0.75 + 0.22 * Math.sin((t + noise(i, 4, 77)) * Math.PI * 2), big = i % 5 === 0 || bright;
  // Never a full cross: glowing() in art/scan.js puts a wide glow around those, and a hundred of them would turn the night into fog.
  c.blend(x, y, color, big ? 1 : glow); if (big) for (const [a, b, k] of [[1, 0, 0.5], [0, 1, 0.5], [1, 1, 0.25]]) c.blend(x + a, y + b, color, k * glow);
  if (bright && i % 5 === 0) for (const a of [-1, 2]) c.blend(x + a, y, color, 0.3 * glow); // the big ones reach further
});
