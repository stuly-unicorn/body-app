// The brush for the detailed body on the main screen. Everything is drawn for ONE half of the body, in the units of
// art/body.js: [distance from the midline, height]. One unit is K = 4 art pixels, so 0.25 is the smallest step. The other
// half is mirrored, but the light always comes from the top left.
//
// Muscles (front(p) and back(p) in a section file) are drawn once and only store light and material, so the same drawing
// serves every level color and the real flesh color:
//   Points at distance 0 continue into the other half without a seam; start at 0.6 for a furrow on the midline.
//   p.belly(A, B, opts)   a muscle between two edges. A and B are lists of points that run the same way, from origin to
//                         insertion. Fibers run between them and gather where the edges meet.
//                         n: fiber bundles (8), round: how bulging (0.6), tendon: [start, end] share that is white tendon,
//                         tone: lighter or darker (-0.3 to 0.3), grain: strength of the fibers (1)
//   p.lump(points, opts)  a rounded closed shape. kind: 'muscle' | 'tendon' | 'bone' | 'nail', round in units (2), tone,
//                         fiber: angle in degrees or null, step: distance between fibers in units (0.9)
//   p.line(points, opts)  a thin tube: a vein, a tendon cord, an edge of bone. kind, width in units (0.5), tone, k: strength
//   p.groove(points, { width, k })   a dark furrow. p.ridge is the same but light.
//   p.auto(opts)          a plain drawing from the old shapes, as a starting point
// Drawing never leaves the area of the section. Later shapes lie on top and throw a small shadow.
import { Mask, curve, fill, limb, ramp, hex, mix, noise, depth } from '../pixel.js';
import { BONE } from '../body.js';

export const K = 4, W = 112 * K, H = 214 * K, MID = 56;
export const KIND = { muscle: 1, tendon: 2, bone: 3, vein: 4, nail: 5 };
const L = (() => { const v = [-0.55, -0.6, 0.62], l = Math.hypot(...v); return v.map((c) => c / l); })();
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), smooth = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
export function wave(x, y, seed = 0) { // soft noise, 0 to 1
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(noise(i, j, seed), noise(i + 1, j, seed), u), lerp(noise(i, j + 1, seed), noise(i + 1, j + 1, seed), u), v);
}
const near = (x, y, c) => { // nearest place on a curve: distance and share of the length
  let best = 1e9, at = 0; for (let i = 0; i + 1 < c.length; i++) { const [ax, ay] = c[i], dx = c[i + 1][0] - ax, dy = c[i + 1][1] - ay, l = dx * dx + dy * dy || 1, t = clamp(((x - ax) * dx + (y - ay) * dy) / l), d = (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2; if (d < best) { best = d; at = (i + t) / (c.length - 1); } }
  return [Math.sqrt(best), at];
};

// light: Float32Array W x H, kind: Uint8Array W x H, mine(x, y): whether the pixel belongs to the section, shapes: its old shapes
export function painter({ light, kind, mine, side, shapes }) {
  const to = (pts) => pts.map(([d, y]) => [(MID + side * d) * K, y * K]), inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mine(x, y);
  const put = (x, y, v, k) => { if (inside(x, y)) { light[y * W + x] = clamp(v); kind[y * W + x] = k; } };
  const cast = (m) => { m.each((x, y) => { for (const [i, j, k] of [[1, 1, 0.55], [2, 3, 0.72], [3, 4, 0.88], [-1, 0, 0.75], [0, -1, 0.85]]) if (!m.has(x + i, y + j) && inside(x + i, y + j) && kind[(y + j) * W + x + i]) { const q = (y + j) * W + x + i; if (shadow[q] < 1 - k) { light[q] *= k / (1 - shadow[q]); shadow[q] = 1 - k; } } }); };
  const shadow = new Float32Array(W * H);
  const lit = (h, m, x, y, base) => { const at = (i, j) => (m.has(i, j) ? h[j * W + i] : 0), gx = (at(x + 1, y) - at(x - 1, y)) / 2, gy = (at(x, y + 1) - at(x, y - 1)) / 2, l = Math.hypot(gx, gy, 1); return ((-gx * L[0] - gy * L[1] + L[2]) / l) * 0.72 + 0.12 + base; };
  // A shape that touches the midline goes on into the other half, so the light runs through without a seam.
  const whole = (m, pts) => { if (!pts.some(([d]) => d <= 0)) return m; const out = new Mask(W, H); m.each((x, y) => { out.add(x, y); out.add(W - 1 - x, y); }); return out; };
  const even = (h, m) => { for (let n = 0; n < 2; n++) { const o = h.slice(); m.each((x, y) => { let t = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += o[(y + j) * W + x + i] || 0; h[y * W + x] = t / 9; }); } }; // smooths the bulge
  const p = {
    belly(A, B, { n = 8, round = 0.6, tendon = [0, 0], tone = 0, grain = 1, seed = 1 } = {}) {
      const a = curve(to(A), false, 6), b = curve(to(B), false, 6), m = fill(W, H, [...a, ...[...b].reverse()]), h = new Float32Array(W * H), info = new Map(); shadow.fill(0);
      m.each((x, y) => {
        const [da, ta] = near(x + 0.5, y + 0.5, a), [db, tb] = near(x + 0.5, y + 0.5, b), wide = da + db || 1, u = da / wide, t = (ta * db + tb * da) / wide;
        const bend = u * n + (wave(t * 5, u * 3, seed) - 0.5) * 0.7, strand = Math.abs(Math.sin(bend * Math.PI)), ends = Math.min(1, t * 9 + 0.35, (1 - t) * 9 + 0.35);
        h[y * W + x] = (wide / 2) * round * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * ends + strand ** 0.6 * Math.min(1.5, (wide / n) * 0.34) * grain;
        info.set(y * W + x, [u, t, da, db, strand]);
      });
      cast(m);
      m.each((x, y) => {
        const [u, t, da, db, strand] = info.get(y * W + x), fine = (wave(u * n * 3.4, t * 7, seed + 5) - 0.5) * 0.17 * grain, edge = Math.min(1, 0.45 + Math.min(da, db) * 0.32);
        const rough = (wave(u * n * 1.5, 1, seed + 9) - 0.5) * 0.14, cord = t < tendon[0] + (tendon[0] && rough) || t > 1 - tendon[1] - (tendon[1] && rough);
        put(x, y, (lit(h, m, x, y, tone) + fine - (1 - strand) ** 5 * 0.16 * grain) * edge, cord ? KIND.tendon : KIND.muscle);
      });
    },
    lump(points, { kind: what = 'muscle', round = 2, tone = 0, fiber = null, step = 0.9, seed = 1 } = {}) {
      const m = whole(fill(W, H, curve(to(points), true, 8)), points), r = round * K, d = depth(m, r), h = new Float32Array(W * H), ang = fiber === null ? 0 : ((side > 0 ? fiber : 180 - fiber) * Math.PI) / 180; shadow.fill(0);
      m.each((x, y) => { const t = Math.min(1, d[y * W + x] / r); h[y * W + x] = r * 0.8 * Math.sqrt(1 - (1 - t) ** 2); }); even(h, m);
      cast(m);
      m.each((x, y) => { let g = 0; if (fiber !== null) { const q = (x * Math.sin(ang) - y * Math.cos(ang)) / (step * K), z = x * Math.cos(ang) + y * Math.sin(ang), s = Math.abs(Math.sin((q + wave(z / 22, q / 3, seed) * 0.9) * Math.PI)); g = -((1 - s) ** 4) * 0.22 + (wave(q * 3, z / 16, seed + 3) - 0.5) * 0.15; } put(x, y, (lit(h, m, x, y, tone) + g) * Math.min(1, 0.5 + d[y * W + x] * 0.3), KIND[what]); });
    },
    line(points, { kind: what = 'vein', width = 0.5, tone = 0, k = 1 } = {}) {
      const c = curve(to(points), false, 6), m = new Mask(W, H), r = (width * K) / 2; for (let i = 0; i + 1 < c.length; i++) limb(W, H, c[i], c[i + 1], r, r, m); shadow.fill(0); if (r > 1) cast(m);
      const d = depth(m, Math.max(1, r)), h = new Float32Array(W * H); m.each((x, y) => { h[y * W + x] = Math.sqrt(Math.max(0, d[y * W + x])) * 1.3; });
      m.each((x, y) => { if (!inside(x, y)) return; const v = lit(h, m, x, y, tone), i = y * W + x; if (k < 1) light[i] = lerp(light[i], clamp(v), k); else put(x, y, v, KIND[what]); });
    },
    groove(points, { width = 0.5, k = 0.6 } = {}) { p.soft(points, width, (v) => v * (1 - k), 1); },
    ridge(points, { width = 0.5, k = 0.3 } = {}) { p.soft(points, width, (v) => v + (1 - v) * k, 1); },
    soft(points, width, change) {
      const c = curve(to(points), false, 6), r = width * K, seen = new Map(); for (let i = 0; i + 1 < c.length; i++) { const [x0, y0] = c[i], [x1, y1] = c[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1; for (let s = 0; s < n; s++) { const X = lerp(x0, x1, s / n), Y = lerp(y0, y1, s / n); for (let j = Math.floor(Y - r); j <= Y + r; j++) for (let q = Math.floor(X - r); q <= X + r; q++) { const f = 1 - Math.hypot(q + 0.5 - X, j + 0.5 - Y) / r; if (f > 0 && inside(q, j)) seen.set(j * W + q, Math.max(f, seen.get(j * W + q) ?? 0)); } } }
      for (const [i, f] of seen) if (kind[i]) light[i] = clamp(lerp(light[i], change(light[i]), Math.min(1, f * 1.6)));
    },
    auto(opts = {}) { for (const [, pts, f] of shapes) p.lump(pts, { fiber: f || null, ...opts }); },
    side, curve, wave,
  };
  return p;
}

// ---- colors -------------------------------------------------------------------
export const FLESH = {
  sick: ramp('#160a12', '#3c2430', '#6a444e', '#94686c', '#c09a96'), sore: ramp('#24141a', '#5a3a42', '#8f646a', '#bd9090', '#e4c2ba'),
  well: ramp('#2a0608', '#7a1a1c', '#b5332f', '#e05a4a', '#ffa488'), CORD: ramp('#4a4a58', '#8c8a92', '#c4bfbd', '#ece4d8', '#fffaf0'),
};
// The colors of a living muscle at a step: pale and grey while it is hurt. Full red comes back at 23 and 24, as in the big pictures.
export const flesh = (step) => (step >= 24 ? FLESH.well : FLESH.sick.map((c, i) => mix(mix(c, FLESH.sore[i], Math.min(1, step / 18)), FLESH.well[i], step > 22 ? 0.5 : (step / 22) * 0.16)));
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], STEPS = 14, tables = new Map();
const along = (colors, v) => { const q = clamp(v) * (colors.length - 1), i = Math.min(colors.length - 2, Math.floor(q)); return mix(colors[i], colors[i + 1], q - i); };
// Returns color(light, kind, x, y) for one section. real: flesh and white tendons instead of level colors.
export function colorsOf(colors, real) {
  const key = colors.join() + real; let t = tables.get(key);
  if (!t) {
    const list = (f) => Array.from({ length: STEPS + 1 }, (_, i) => f(i / STEPS)), cord = real ? FLESH.CORD : colors.map((c, i) => mix(c, BONE[i], 0.5));
    t = [null, list((v) => along(colors, v)), list((v) => along(cord, v)), list((v) => along(BONE, v)), list((v) => mix(along(colors, v), real ? hex('#4a63b8') : hex('#5a86d8'), 0.6)), list((v) => mix(along(BONE, v), hex('#ffd2c4'), 0.35))];
    tables.set(key, t); if (tables.size > 90) tables.delete(tables.keys().next().value);
  }
  return (v, k, x, y) => t[k][Math.min(STEPS, Math.floor(clamp(v) * STEPS + (DITHER[(y & 3) * 4 + (x & 3)] + 0.5) / 16))];
}

// ---- the real view: injuries, titanium and everything that moves -----------------
// real(o, { view, step, t }) in a section file draws over the flesh, for one half, at every frame. step 0 to 48, t 0 to 1 is
// one loop of 3 seconds and must close without a jump. Keep it quick: small shapes only, about 2 ms for one half.
//   o.rod(a, b, r, colors)          a round bar      o.line(points, width, colors or one color, k)   a thin line
//   o.disc([d, y], r, colors)       a ball or bolt   o.wheel([d, y], r, teeth, turn, colors)          a gear, turn in turns
//   o.plate(key, points, colors, { round, k })        a shaped plate. key: any text that is unique in this section, for the memory
//   o.glow([d, y], r, color, k)     light            o.dot([d, y], color, k)                          one art pixel
//   o.wound(points, width, k)       a torn, bleeding line. k 1 = open, 0 = gone
//   o.bruise([d, y], r, k)          a dark purple patch
// colors: METAL.steel, METAL.titan, METAL.gold, METAL.dark, METAL.cyan, or your own ramp dark to light.
export const METAL = { titan: ramp('#141c2a', '#3a4a60', '#6f8299', '#a9bccd', '#eef6fb'), steel: ramp('#10141c', '#2c3644', '#56657a', '#8a9bb0', '#d4e0ea'), dark: ramp('#05070c', '#10151f', '#1d2532', '#30394a', '#586478'), gold: ramp('#2c1804', '#7a4a10', '#c08a24', '#f0c050', '#fff0b0'), cyan: ramp('#04303f', '#0a7a98', '#22c4e4', '#8cf0ff', '#ffffff') };
const plates = new Map();
export function overlay(canvas, { mine, side, name }) {
  const X = (d) => (MID + side * d) * K, Y = (y) => y * K, one = (c) => (Array.isArray(c) ? c : null);
  const set = (x, y, c, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || k <= 0 || !mine(x, y)) return; const i = y * W + x; canvas.data[i] = k >= 1 ? c : mix(canvas.data[i], c, k); };
  const bar = (x0, y0, x1, y1, r0, r1, c, k = 1) => { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1) + 1, len = Math.sqrt(l), nx = -dy / len || 0, ny = dx / len || 0, ln = nx * L[0] + ny * L[1], many = one(c);
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) { const px = x + 0.5 - x0, py = y + 0.5 - y0, t = clamp((px * dx + py * dy) / l), q = r0 + (r1 - r0) * t, ox = px - dx * t, oy = py - dy * t, d = Math.hypot(ox, oy); if (d > q + 0.5) continue; if (!many) { set(x, y, c, k * Math.min(1, q + 0.5 - d)); continue; } const e = d / (q || 1), s = l > 1 && t > 0 && t < 1 ? ((ox * nx + oy * ny) / (q || 1)) * ln : (ox * L[0] + oy * L[1]) / (q || 1); set(x, y, e > 0.86 && q > 1.4 ? many[0] : along(many, 0.5 + s * 0.42 + (1 - e * e) * 0.2), k); } };
  const o = {
    rod(a, b, r, c, k) { bar(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), r * K, r * K, c, k); },
    line(points, width, c, k = 1) { const q = curve(points, false, 5); for (let i = 0; i + 1 < q.length; i++) bar(X(q[i][0]), Y(q[i][1]), X(q[i + 1][0]), Y(q[i + 1][1]), (width * K) / 2, (width * K) / 2, c, k); },
    disc([d, y], r, c, k) { bar(X(d), Y(y), X(d), Y(y), r * K, r * K, c, k); },
    wheel([d, y], r, teeth, turn, c) { const R = r * K, x0 = X(d), y0 = Y(y); for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { const q = Math.hypot(i, j), a = Math.atan2(j, i) / (Math.PI * 2) - turn * side, tooth = (((a * teeth) % 1) + 1) % 1 < 0.5 ? 1 : 0.8; if (q > R * tooth) continue; const spoke = (((a * 5) % 1) + 1) % 1, e = q / R; set(x0 + i, y0 + j, e > 0.36 && e < 0.62 && spoke < 0.55 ? c[0] : along(c, 0.5 - (i * 0.55 + j * 0.6) / R * 0.4 + (e < 0.2 ? 0.3 : 0))); } },
    plate(key, points, c, { round = 1, k = 1 } = {}) { const id = `${name}/${side}/${key}`; let list = plates.get(id); if (!list) { const m = fill(W, H, curve(points.map(([d, y]) => [X(d), Y(y)]), true, 6)), r = round * K, q = depth(m, r), h = (x, y) => { const t = Math.min(1, q[y * W + x] / r); return r * 0.8 * Math.sqrt(1 - (1 - t) ** 2); }; list = []; m.each((x, y) => { const gx = (h(x + 1, y) - h(x - 1, y)) / 2, gy = (h(x, y + 1) - h(x, y - 1)) / 2, l = Math.hypot(gx, gy, 1); list.push([x, y, q[y * W + x] <= 1 ? 0 : clamp(((-gx * L[0] - gy * L[1] + L[2]) / l) * 0.75 + 0.05)]); }); plates.set(id, list); } for (const [x, y, v] of list) set(x, y, along(c, v), k); },
    glow([d, y], r, c, k = 0.6) { const R = r * K, x0 = X(d), y0 = Y(y); for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) { const f = 1 - Math.hypot(i, j) / R; if (f > 0) set(x0 + i, y0 + j, c, k * f * f); } },
    dot([d, y], c, k) { set(X(d), Y(y), c, k); },
    wound(points, width, k = 1) { if (k <= 0) return; o.line(points, width * 1.9, hex('#e0304a'), 0.45 * k); o.line(points, width * k, hex('#2a0210'), 0.95 * k); o.line(points.map(([d, y]) => [d - side * 0.15, y - 0.2]), width * 0.3, hex('#ff8a7a'), 0.6 * k); },
    bruise([d, y], r, k = 1) { if (k > 0) o.glow([d, y], r, hex('#3a1050'), 0.95 * k); },
    side,
  };
  return o;
}
// Shares of time that help with movement: up and down once per loop, and n even turns.
export const swing = (t, at = 0) => 0.5 - 0.5 * Math.cos((t + at) * Math.PI * 2);
export const stage = (step, from, to = from + 1) => clamp((step - from) / (to - from)); // 0 before `from`, 1 at `to`
