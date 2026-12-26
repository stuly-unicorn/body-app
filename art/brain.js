// The brain. Eight regions, one for each semester. It starts healthy and plain. Every result clears a window into the tissue where
// a neuron grows, a finished semester lights its whole region, and all eight together switch on the currents of brain-storm.js.
import { Canvas, Mask, mix, noise, hex } from './pixel.js';
import { TAU, clamp, glow } from './gut-kit.js';
import { W, H, cortex, cerebellum, stem, lobe, all } from './brain-shape.js';
import { skull, tissue } from './brain-tissue.js';
import { bow, bright, drawCell, pearl, runCell, shades } from './brain-cells.js';
import { effects, memory, ring, lightning, streams, strand } from './brain-lights.js';
import { storm, S as SIZE } from './brain-storm.js';
import { REGIONS } from '../data/brain.js';

export { W, H };
const HUES = REGIONS.map((r) => hex(r.color)), LINE = hex('#ffe94a');
// The middle of every region: wires run to it, and lightning starts from it.
export const HUBS = [[166, 178], [140, 200], [268, 134], [222, 84], [168, 62], [168, 118], [92, 104], [166, 118]];
const strip = new Mask(W, H).map((i) => lobe[i] === 4), deep = memory.or(ring);
const area = [memory.grow(5), ...[1, 2, 3].map((n) => new Mask(W, H).map((i) => lobe[i] === n)), strip.or(cerebellum), ring.grow(4), new Mask(W, H).map((i) => lobe[i] === 6), cortex.or(cerebellum)];
export const AREAS = area;

// Places for up to 12 courses in every region, as far from each other as possible.
const spots = (() => {
  const spread = (mask, taken, many, far = () => 0) => { const free = []; mask.each((x, y) => { if (x % 2 === 0 && y % 2 === 0) free.push([x, y]); }); const out = [], known = [...taken]; for (let k = 0; k < many; k++) { let best = null, most = -1; for (const q of free) { let d = 60; for (const o of known) d = Math.min(d, Math.hypot(o[0] - q[0], o[1] - q[1])); d += far(q); if (d > most) { most = d; best = q; } } out.push(best); known.push(best); } return out; };
  const list = area.map((m, i) => { if (i === 7) return []; const room = i === 0 ? memory.shrink(3) : i === 5 ? ring.shrink(2) : m.shrink(9).minus(deep.grow(7)); return spread(room, [HUBS[i]], 12); });
  list[4] = (() => { const top = spread(strip.shrink(6).minus(ring.grow(6)), [], 6), low = spread(cerebellum.shrink(8), [], 6); return top.flatMap((p, i) => [p, low[i]]); })();
  list[7] = spread(cortex.shrink(12), list.flatMap((l) => l.slice(0, 5)), 12);
  return list;
})();
export const spotOf = (semester, spot) => spots[semester - 1][spot % 12];

// ---- the still part ------------------------------------------------------------------

const near = (x, y, size) => clamp((size - Math.hypot(x, y)) / 5);
const average = (s) => { const list = s.courses.flatMap((c) => c.tests.map((t) => t.shine).filter(Boolean)); return { pass: list.length > 0 && list.every((x) => x.pass), power: list.length ? list.reduce((a, b) => a + b.power, 0) / list.length : 0 }; };
const wire = ([x, y], [a, b], n) => { const d = Math.hypot(a - x, b - y) || 1, k = clamp(24, 14, d - 3) / d; return bow([x, y], [x + (a - x) * k, y + (b - y) * k], (n % 2 ? 1 : -1) * 0.2, 10); }; // toward the middle of the region
function cells(s) {
  const hub = HUBS[s.semester - 1];
  return s.courses.map((c) => {
    const [x, y] = spotOf(s.semester, c.spot), get = (part) => { const t = c.tests.find((q) => q.part === part && q.shine); return t ? { shine: t.shine, grow: t.grow ?? 1 } : null; }, end = s.semester === 5 && y > 190 ? [214, 222] : hub;
    return { id: c.id, x, y, seed: s.semester * 31 + c.spot * 7, wire: wire([x, y], end, c.spot), branches: get('branches'), wiring: get('wiring'), extras: c.tests.filter((t) => t.part === 'extra').map((t) => ({ shine: t.shine, grow: t.grow ?? 1 })) };
  });
}
const lit = (s) => s.lit ?? (s.complete ? 1 : 0);
export const pen = (c, clip = all) => (x, y, color, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (!clip.has(x, y) || k <= 0) return; const i = y * W + x; c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); };
const key = (list) => JSON.stringify(list.map((s) => [lit(s), s.courses.map((c) => [c.spot, c.tests.map((t) => [t.part, t.shine, t.grow])])]));
const kept = new Map();
function still(list) {
  const name = key(list); if (kept.has(name)) return kept.get(name);
  const c = new Canvas(W, H); c.data.set(skull().c.data);
  const groups = list.map(cells), full = list.map(lit), mean = list.map(average), any = Math.max(...full);
  const tint = list.map((s, i) => (mean[i].pass ? null : mix(HUES[i], shades(mean[i])[2], 0.12)));
  const clear = new Float32Array(W * H), color = new Int32Array(W * H), power = new Float32Array(W * H);
  list.forEach((s, n) => {
    const grownBy = s.courses.map((q) => q.tests.reduce((sum, t) => sum + (t.shine ? t.grow ?? 1 : 0), 0)), hub = HUBS[n], strength = 0.4 + 0.6 * mean[n].power;
    if (!s.courses.length && !full[n]) return;
    area[n].each((x, y) => {
      const i = y * W + x; let v = 0; groups[n].forEach((q, k) => { v = Math.max(v, near(x - q.x, y - q.y, 9 + Math.min(3, grownBy[k]) * 4.5)); });
      const wave = full[n] ? clamp((full[n] * 210 - Math.hypot(x - hub[0], y - hub[1])) / 16) : 0, k = Math.max(v, wave); if (k <= 0) return;
      if (n === 7 && !full[7]) { clear[i] = Math.max(clear[i], v); if (!power[i]) { color[i] = HUES[7]; power[i] = 0.12; } return; }
      if ((n === 0 || n === 5) && clear[i] > 0.99 && power[i] > 0.5) { clear[i] = 1; return; }
      if (n === 7 && power[i] > 0.2) { clear[i] = Math.max(clear[i], k); return; } // the lobes keep their own colors
      clear[i] = Math.max(clear[i], k); color[i] = tint[n] ?? pearl((x + y) / 120); power[i] = Math.max(v * 0.16, wave * strength);
    });
  });
  const lanes = full.reduce((a, b) => a + b, 0); // the cord opens up a little more with every region
  if (any) stem.each((x, y) => { const i = y * W + x; clear[i] = Math.max(clear[i], clamp(((lanes > 7 ? 21 + (lanes - 7) * 40 : 3 + lanes * 2.6) - Math.abs(x + 0.5 - strand(y))) / 2.5) * clamp((any * 190 - (y - 206)) / 20) * clamp((y - 203) / 9)); if (!power[i]) { color[i] = hex('#5a78ff'); power[i] = 0.25; } });
  tissue(c, (i) => clear[i], (i) => [color[i], power[i]]);
  const made = { c, groups, full, mean, tint };
  kept.set(name, made); if (kept.size > 4) kept.delete(kept.keys().next().value);
  return made;
}

// ---- the moving part ---------------------------------------------------------------------

// list: the eight semesters from js/brain-rules.js. focus: the semester with a thin yellow line around it.
// The finished brain comes out twice as large. sharp: makes every other brain that size too, for the step from one to the other.
export function draw(list, { t = 0, focus = 0, sharp = false } = {}) {
  const done = lit(list[7]); if (done >= 1) return storm(key(list), list.flatMap(cells), HUBS, t);
  if (done > 0) { // the currents spread from the middle outward
    const before = draw(list.map((s, i) => (i === 7 ? { ...s, lit: 0 } : s)), { t, sharp: true }), after = draw(list.map((s, i) => (i === 7 ? { ...s, lit: 1 } : s)), { t });
    for (let i = 0; i < after.data.length; i++) { const x = i % after.w, y = Math.floor(i / after.w); if (Math.hypot(x - 334, (y - 236) * 1.1) + noise(x >> 2, y >> 2, 99) * 70 > done * 560) after.data[i] = before.data[i]; }
    return after;
  }
  if (sharp) { const small = draw(list, { t, focus }), c = new Canvas(W * SIZE, H * SIZE); c.draw(small, 0, 0, SIZE); c.k = SIZE; return c; }
  const s = still(list), c = new Canvas(W, H); c.data.set(s.c.data);
  const p = pen(c), w = t * TAU;
  for (let k = 0; k < 26; k++) { // a healthy brain is never silent: small calm signals come and go
    const x = 40 + noise(k, 1, 71) * 250, y = 34 + noise(k, 2, 71) * 180, v = Math.sin(w + noise(k, 3, 71) * TAU); if (v > 0.2 && cortex.has(x | 0, y | 0)) { glow(p, x, y, 5, hex('#fff2e0'), 0.35 * v); p(x, y, hex('#ffffff'), 0.7 * v); }
  }
  s.full.forEach((k, n) => { if (k) effects[n]?.(p, t, Math.min(1, k), s.tint[n] ?? pearl(t + n * 0.2), 0.45 + 0.55 * s.mean[n].power); });
  streams(p, t, s.full.map((k, n) => [k, s.tint[n] ?? pearl(t + n * 0.2)]));
  lightning(p, t, s.full, HUBS, s.tint);
  s.groups.flat().forEach((q) => drawCell(p, q)); s.groups.flat().forEach((q) => runCell(p, q, t));
  if (focus) area[focus - 1].edge().each((x, y) => { c.data[y * W + x] = LINE; });
  return c;
}

// The course nearest to a touch, or null. x and y are in pixels of the picture.
export function hit(list, x, y) {
  let best = null, least = 18;
  list.forEach((s) => s.courses.forEach((c) => { const [a, b] = spotOf(s.semester, c.spot), d = Math.hypot(a - x, b - y); if (d < least) { least = d; best = c.id; } }));
  return best;
}
// The region under a touch, 1 to 8, or 0.
export const regionAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); for (const n of [0, 5, 4, 1, 2, 3, 6]) if (area[n].has(x, y)) return n + 1; return stem.has(x, y) ? 8 : 0; };

// For the last region: the view starts close to one neuron and pulls back until the whole brain is there. p runs 0 to 1.
export function farther(pic, [sx, sy], p) {
  if (p >= 1) return pic;
  const { w, h } = pic, k = w / W, c = new Canvas(w, h), ease = p * p * (3 - 2 * p), big = 9 ** (1 - ease), cx = sx * k + (w / 2 - sx * k) * ease, cy = sy * k + (h / 2 - sy * k) * ease; c.k = pic.k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.data[y * w + x] = pic.data[clamp(Math.floor(cy + (y + 0.5 - h / 2) / big), 0, h - 1) * w + clamp(Math.floor(cx + (x + 0.5 - w / 2) / big), 0, w - 1)];
  return c;
}
