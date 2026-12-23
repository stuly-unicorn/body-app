// Shared building blocks for the close-up X-ray pictures, so every body section looks like one set.
//
// Every close-up file (ankle.js, shoulders.js, ...) exports:
//   draw(step, { pulse }) -> Canvas, W x H, transparent background
//        step can be a fraction: 3.4 means "step 4 is 40% done". That is what makes the animations.
//        pulse (about 0.8 to 1.2) makes sore areas throb while the picture is idle.
//   focus(step) -> { kind, points }  where the change for a whole step happens, for the sparks
//        kind is one of: cool, knit, gold, free, move, color
import { Canvas, Mask, blob, limb, ellipse, shade, paint, path, line, curve, ramp, hex, mix, noise } from './pixel.js';

export const W = 148, H = 152, BG = hex('#04060b');

export const C = {
  bone: ramp('#2c3350', '#8f8a94', '#c6bda9', '#e8e0c8', '#fdf9e9'),
  titan: ramp('#101828', '#3b4c67', '#667d9d', '#9fb6ce', '#eef7ff'),
  muscle: ramp('#3b1024', '#7f2638', '#b4444a', '#d86d62', '#f0a08a'),
  tendon: ramp('#4a1d38', '#b0586e', '#df8c92', '#f6bcb2', '#ffe6da'),
  torn: ramp('#33071a', '#8c1030', '#d0203c', '#ff5050', '#ffa088'),
  carbon: ramp('#05070c', '#161b25', '#2b3443', '#51617a', '#a3b8d0'),
  armor: ramp('#060a14', '#172238', '#263a5c', '#3d5a86', '#7fa3d0'),
  cyan: ramp('#0a3a50', '#0e86a8', '#25cdea', '#93f5ff', '#ffffff'),
  gold: ramp('#6b4206', '#b9790f', '#f2b824', '#ffe06a', '#fff7cf'),
  gauze: ramp('#5d5a6b', '#a59fa3', '#cfc8bd', '#ece6d8', '#fffdf5'),
  cartilage: ramp('#1f3b58', '#5d8fb0', '#8fc0d6', '#bfe2ec', '#ecfbff'),
  flesh: hex('#15284c'), fleshIn: hex('#20406f'), rim: hex('#4f86c6'), hotRim: hex('#e2506a'), hot: hex('#e02038'), bruise: hex('#6a2a9c'),
};
const DULL = hex('#4d4a68');

// ---- shapes and steps ----------------------------------------------------

export const B = (pts) => blob(W, H, pts);                        // smooth blob through points
export const L = (a, b, r1, r2) => limb(W, H, a, b, r1, r2);      // thick line, radius r1 to r2
export const O = (cx, cy, rx, ry = rx) => ellipse(W, H, cx, cy, rx, ry);
export const join = (...masks) => masks.reduce((a, b) => a.or(b));

// How many of steps a..b are done, counting fractions: done(9.5, 7, 18) is 3.5.
export const done = (step, a, b) => Math.max(0, Math.min(b - a + 1, step - a + 1));
export const amount = (step, n) => done(step, n, n); // 0 to 1 for a single step
export const lerp = (a, b, t) => a + (b - a) * t;
export const mixRamp = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
export const dull = (colors, t) => (t > 0 ? colors.map((c) => mix(c, DULL, t)) : colors);

// Remembers a layer that does not change, so animation frames stay fast. Use a unique key.
const cache = new Map();
export function layer(key, drawIt) {
  if (!cache.has(key)) { const c = new Canvas(W, H); drawIt(c); cache.set(key, c); }
  return cache.get(key);
}

// ---- skin, heat, bruises ---------------------------------------------------

export function skinFill(canvas, skin) {
  skin.each((x, y) => canvas.set(x, y, C.flesh));
  skin.shrink(1).edge().each((x, y) => canvas.set(x, y, C.fleshIn));
  skin.shrink(2).edge().each((x, y) => { if ((x + y) % 2) canvas.set(x, y, C.fleshIn); });
}
// isHot(x, y) turns part of the outline angry red.
export function skinEdge(canvas, skin, isHot = () => false) {
  skin.edge().each((x, y) => canvas.set(x, y, isHot(x, y) ? C.hotRim : C.rim));
}
// spots: [{ x, y, r, k }], k = strength 0..1. Draw once under the bones (strength 1) and once over them (0.34).
export function heat(canvas, skin, spots, strength = 1) {
  for (const { x: cx, y: cy, r, k = 1 } of spots) if (k > 0)
    skin.each((x, y) => {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
      if (d >= 1 || (d >= 0.8 && (x + y) % 2 === 0)) return;
      canvas.blend(x, y, C.hot, (d < 0.4 ? 0.6 : d < 0.7 ? 0.42 : 0.22) * strength * k);
    });
}
// spots: [{ x, y, rx, ry, k }]
export function bruise(canvas, skin, spots) {
  for (const s of spots) if ((s.k ?? 1) > 0)
    O(s.x, s.y, s.rx, s.ry).and(skin).each((x, y) => {
      const d = Math.hypot((x - s.x) / s.rx, (y - s.y) / s.ry) + (noise(x >> 1, y >> 1, 7) - 0.5) * 0.5;
      if (d < 0.9) canvas.blend(x, y, C.bruise, (d < 0.5 ? 0.75 : 0.45) * (s.k ?? 1));
    });
}

// ---- solid tissue ------------------------------------------------------------

export function bone(canvas, mask, round = 5) {
  paint(canvas, mask, C.bone, { round });
  mask.shrink(2).each((x, y) => { if (noise(x, y, 11) > 0.965) canvas.blend(x, y, C.bone[1], 0.45); });
}
// A healthy muscle that never tears. angle = direction of the fibers in degrees (0 = level, 90 = up and down).
export function muscle(canvas, mask, { angle = 76, round = 7, colors = C.muscle, gap = 4 } = {}) {
  const a = (angle * Math.PI) / 180;
  paint(canvas, mask, colors, { round });
  mask.shrink(1).each((x, y) => { if (((Math.floor(x * Math.sin(a) - y * Math.cos(a)) % gap) + gap) % gap === 0) canvas.blend(x, y, colors[1], 0.55); });
}
// A tendon or fascia that never tears, following a curved line.
export function strap(canvas, pts, r, colors = C.tendon, seed = 0) {
  let m = new Mask(W, H);
  const c = curve(pts, false, 6);
  for (let i = 0; i + 1 < c.length; i++) m = m.or(L(c[i], c[i + 1], r));
  paint(canvas, m, colors, { round: r + 0.8 });
  const [a, b] = [pts[0], pts[pts.length - 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  for (const off of [-0.9, 1.1]) path(c.map(([x, y]) => [x + nx * off, y + ny * off]), (x, y) => {
    if (m.has(x, y) && noise(x, y, seed) > 0.35) canvas.set(x, y, colors[off < 0 ? 4 : 2]);
  });
  return m;
}

// ---- tissue that tears and re-knits --------------------------------------------
// progress runs 0 to 3: 0 torn, 1 first threads across, 2 half joined, 3 whole.

const STAGE = [C.torn, ramp('#3a0b22', '#96304a', '#d2505e', '#f27a72', '#ffb8a4'), ramp('#40102a', '#a84a62', '#dc7480', '#f5a39c', '#ffd8ca'), C.tendon];
const between = (list, p, f) => { const i = Math.min(list.length - 2, Math.floor(p)); return f(list[i], list[i + 1], p - i); };
const stageColors = (p, last = C.tendon) => between([STAGE[0], STAGE[1], STAGE[2], last], p, mixRamp);

// A ligament: a flat fibrous band between two bones.
export function band(canvas, { from, to, r }, progress = 3, seed = 0) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy);
  const gap = between([0.17, 0.14, 0.09, 0], progress, lerp), colors = stageColors(progress);
  const m = new Mask(W, H), tone = new Map(), pad = r * 2 + 3;
  const x0 = Math.floor(Math.min(from[0], to[0]) - pad), x1 = Math.max(from[0], to[0]) + pad, y0 = Math.floor(Math.min(from[1], to[1]) - pad), y1 = Math.max(from[1], to[1]) + pad;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const px = x + 0.5 - from[0], py = y + 0.5 - from[1], t = (px * dx + py * dy) / (len * len), off = (-px * dy + py * dx) / len;
    if (t < -0.06 || t > 1.06) continue;
    const half = r * (0.85 + 0.75 * Math.abs(2 * t - 1) ** 3), strand = Math.floor(((off / half + 1) / 2) * 5);
    if (Math.abs(off) > half) continue;
    if ((t < 0 || t > 1) && noise(strand, t < 0 ? 1 : 2, seed) > 0.55) continue; // uneven roots gripping the bone
    if (gap > 0.004 && Math.abs(t - 0.5) < gap + (noise(strand, t < 0.5 ? 5 : 6, seed) - 0.6) * 0.16 * Math.min(1, gap / 0.09)) continue;
    m.add(x, y);
    tone.set(y * W + x, [3, 4, 2, 3, 1][Math.max(0, Math.min(4, strand))]);
  }
  m.grow(1).minus(m).each((x, y) => {
    const t = ((x + 0.5 - from[0]) * dx + (y + 0.5 - from[1]) * dy) / (len * len);
    if (t > 0.02 && t < 0.98) canvas.set(x, y, colors[0]);
  });
  m.each((x, y) => canvas.set(x, y, colors[tone.get(y * W + x)]));
  if (progress >= 3) return;
  const at = (t, o) => [from[0] + dx * t - (dy / len) * o, from[1] + dy * t + (dx / len) * o];
  threads(canvas, progress, (o, t) => at(0.5 + (t - 0.5) * 0.42, o * r));
}

// Threads reaching across a gap from both ends. at(offset -1..1, t 0..1) gives a point.
function threads(canvas, progress, at) {
  const list = [[-0.75, 0], [0, 0], [0.75, 0], [-0.4, 1], [0.4, 1]];
  list.forEach(([o, from], i) => {
    const reach = Math.max(0, Math.min(1, progress - from)) / 2;
    if (!reach) return;
    for (const [a, b] of [[0, reach], [1, 1 - reach]]) line(...at(o, a), ...at(o, b), (x, y) => canvas.set(x, y, C.tendon[i % 2 ? 4 : 3]));
    if (reach < 0.5) for (const t of [reach, 1 - reach]) canvas.set(...at(o, t), C.tendon[4]);
  });
}

// A muscle whose fibers sweep from a wide origin to a narrow tendon.
//   a, b     its two edges, each listed from origin to insertion. Light falls on edge a.
//   tendon   0..1, where red muscle turns into pale tendon (1 = no tendon)
//   tear     0..1, where it is torn
//   strands  number of fiber bundles
// options.dull 0..1 grays the muscle out while it is still weak.
const maps = new WeakMap();
function fanMap(def) {
  if (maps.has(def)) return maps.get(def);
  const even = (pts, n) => { // evenly spaced points along a smooth edge
    const c = curve(pts, false, 10), d = [0];
    for (let i = 1; i < c.length; i++) d.push(d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    let i = 0;
    return { len: d.at(-1), pts: Array.from({ length: n + 1 }, (_, k) => {
      const want = (d.at(-1) * k) / n;
      while (i < d.length - 2 && d[i + 1] < want) i++;
      const t = (want - d[i]) / (d[i + 1] - d[i] || 1);
      return [lerp(c[i][0], c[i + 1][0], t), lerp(c[i][1], c[i + 1][1], t)];
    }) };
  };
  const N = 260, a = even(def.a, N), b = even(def.b, N), at = new Map();
  for (let k = 0; k <= N; k++) {
    const [ax, ay] = a.pts[k], [bx, by] = b.pts[k], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) + 1;
    for (let j = 0; j <= n; j++) {
      const u = j / n, x = Math.floor(lerp(ax, bx, u)), y = Math.floor(lerp(ay, by, u));
      if (x >= 0 && y >= 0 && x < W && y < H) at.set(y * W + x, [k / N, u]);
    }
  }
  const map = { at, len: (a.len + b.len) / 2, point: (u, t) => { const k = Math.round(Math.max(0, Math.min(1, t)) * N); return [lerp(a.pts[k][0], b.pts[k][0], u), lerp(a.pts[k][1], b.pts[k][1], u)]; } };
  maps.set(def, map);
  return map;
}
export function fan(canvas, def, progress = 3, seed = 0, { dull: gray = 0, colors = C.muscle } = {}) {
  const { tear = 0.7, tendon = 0.78, strands = 9 } = def, map = fanMap(def), red = dull(colors, gray), pale = dull(C.tendon, gray * 0.6);
  const gap = between([5.5, 4.5, 2.8, 0], progress, lerp) / map.len, sore = stageColors(progress, C.muscle), m = new Mask(W, H), color = new Map();
  for (const [i, [t, u]] of map.at) {
    const strand = Math.min(strands - 1, Math.floor(u * strands)), edge = (u * strands) % 1;
    const rag = (noise(strand, t < tear ? 5 : 6, seed) - 0.5) * 7 / map.len, off = Math.abs(t - tear);
    if (gap > 0 && off < gap + rag * Math.min(1, gap * map.len / 2.8)) continue;
    let tone = u < 0.14 ? 4 : u < 0.5 ? 3 : u < 0.84 ? 2 : 1;
    if (edge < 0.3 && tone > 1) tone -= 1;
    if (edge > 0.72 && noise(strand, Math.floor(t * 9), seed + 3) > 0.62 && tone < 4) tone += 1;
    const isTendon = t > tendon + (noise(strand, 9, seed) - 0.5) * 0.12, isSore = progress < 3 && off < gap + 6.5 / map.len + rag;
    m.d[i] = 1;
    color.set(i, (isSore ? sore : isTendon ? pale : red)[tone]);
  }
  m.grow(1).minus(m).each((x, y) => canvas.set(x, y, red[0]));
  m.each((x, y) => canvas.set(x, y, color.get(y * W + x)));
  if (progress < 3) threads(canvas, progress, (o, t) => map.point(0.5 + o * 0.42, tear + (t - 0.5) * (gap * 2 + 5 / map.len)));
}
// Points along the tear of a fan or band, for focus().
export const tearPoints = (def) => (def.a ? [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => fanMap(def).point(u, def.tear ?? 0.7)) : [0.35, 0.5, 0.65].map((t) => [lerp(def.from[0], def.to[0], t), lerp(def.from[1], def.to[1], t)]));

// ---- cracks and wraps -----------------------------------------------------------

// sealed 0..1: gold flows along the crack from its first point.
export function crack(canvas, pts, sealed = 0) {
  const px = [];
  path(pts, (x, y) => { if (!px.length || px.at(-1)[0] !== x || px.at(-1)[1] !== y) px.push([x, y]); });
  const n = Math.round(px.length * sealed), gold = px.slice(0, n), open = px.slice(n);
  for (const [x, y] of open) canvas.set(x + 1, y, C.bone[1]);
  for (const [x, y] of open) canvas.set(x, y, C.torn[0]);
  if (open.length > 4) { const [x, y] = open[Math.floor(open.length / 3)]; canvas.set(x - 1, y, C.torn[0]); canvas.set(x + 2, y + 1, C.torn[0]); }
  for (const [x, y] of gold) for (const [i, j] of [[-1, 0], [2, 0], [-2, 0], [3, 0], [0, -1], [1, 1], [0, -2], [1, 2], [-1, 1], [2, -1], [-3, 0], [4, 0]]) if (canvas.get(x + i, y + j) >= 0) canvas.blend(x + i, y + j, C.gold[Math.abs(i) > 2 ? 2 : 3], 0.26);
  for (const [x, y] of gold) canvas.set(x + 1, y, C.gold[1]);
  for (const [x, y] of gold) canvas.set(x, y, C.gold[(x + y) % 3 ? 2 : 3]);
  const shine = sealed >= 1 ? px[Math.floor(px.length / 2)] : gold.at(-1);
  if (shine) for (const [i, j, k] of [[0, 0, 4], [1, 0, 3], [-1, 0, 3], [0, 1, 3], [0, -1, 3], [2, 0, 2], [-2, 0, 2], [0, -2, 2], [0, 2, 2]]) canvas.set(shine[0] + i, shine[1] + j, C.gold[k]);
}

// One turn of bandage from a to b, clipped to the skin. keep 0..1 = how much is still on.
const turns = new Map();
export function wrap(canvas, skin, a, b, r = 3.6, keep = 1, colors = C.gauze) {
  if (keep <= 0) return;
  const end = [lerp(a[0], b[0], keep), lerp(a[1], b[1], keep)], key = `${a}/${b}/${r}`;
  let turn = keep === 1 ? turns.get(key) : null; // full turns never change, so they are only worked out once
  if (!turn) { const mask = L(a, end, r); turn = { mask, light: shade(mask, { round: r, levels: 4 }) }; if (keep === 1) turns.set(key, turn); }
  const m = turn.mask.and(skin.grow(1)), s = turn.light;
  m.grow(1).minus(m).and(skin.grow(2)).each((x, y) => canvas.set(x, y, colors[0]));
  m.each((x, y) => {
    const under = canvas.get(x, y), weave = (x + y * 2) % 5 === 0 ? 1 : 0;
    canvas.set(x, y, mix(under < 0 ? C.flesh : under, colors[Math.max(1, 1 + s[y * W + x] - weave)], 0.86));
  });
}
