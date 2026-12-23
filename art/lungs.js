// The lungs from the front, breathing. The person faces us, so their right lung (three lobes) is on our left.
//
//   draw(level, { breath, air, spin }) -> Canvas, W x H
//     level   0 to 24, fractions allowed: 3.4 means "level 4 is 40% done"
//     breath  0 (empty) to 1 (full)
//     air     'calm', 'easy' or 'hard': the color of the breath
//     spin    turns of the turbines, any number. Lightning changes about twice a second, never faster
//   focus(level) -> { kind, points } where the change for a whole level happens, for the sparks
import { Canvas, paint, path, line, curve, ramp, hex, mix, noise } from './pixel.js';
import { W, H, C, B, L, O, join, done, amount, lerp, layer, skinFill, skinEdge, bone, muscle } from './tissue.js';

export const LEVELS = 24;
const LUNG = ramp('#4a1a2c', '#a5505f', '#cf7f85', '#e8aba7', '#ffd9cd');
const STORM = ramp('#050818', '#151b4a', '#27347c', '#3f55b4', '#86a8ff');
const AIR = { calm: ramp('#2b5068', '#6fa6bd', '#a9d3df', '#d8f0f3', '#ffffff'), easy: ramp('#0e2f78', '#1f62d0', '#3f8ff5', '#6db4ff', '#cfe8ff'), hard: ramp('#6b2406', '#c9560f', '#f58a2b', '#ffc070', '#fff0d8') };
const ARTERY = hex('#ff4d5e'), VEIN = hex('#5b8cff');

// ---- anatomy -----------------------------------------------------------

const RIGHT = { root: [62, 66], pts: [[48, 31], [57, 35], [63, 46], [66, 60], [66, 78], [67, 98], [65, 114], [56, 113], [42, 117], [30, 126], [23, 132], [21, 118], [21, 96], [24, 74], [30, 54], [38, 39]] };
const LEFT = { root: [86, 67], pts: [[100, 31], [91, 35], [85, 46], [82, 60], [83, 74], [89, 86], [94, 97], [93, 108], [88, 115], [96, 116], [108, 119], [118, 126], [125, 132], [127, 118], [127, 96], [124, 74], [118, 54], [110, 39]] };
const FISSURES = [[RIGHT, [[23, 80], [38, 82], [54, 78], [66, 77]]], [RIGHT, [[21, 96], [36, 104], [50, 111], [58, 114]]], [LEFT, [[125, 76], [116, 92], [104, 106], [92, 113]]]];
const TORSO = B([[57, -12], [57, 10], [46, 19], [20, 25], [-12, 33], [-12, 170], [160, 170], [160, 33], [128, 25], [102, 19], [91, 10], [91, -12]]);

// Everything in a lung swells away from its root as it fills, a little more sideways and downward.
const swell = ({ root: [rx, ry] }, b) => ([x, y]) => [rx + (x - rx) * (1 + 0.055 * b), ry + (y - ry) * (1 + (y > ry ? 0.06 : 0.02) * b)];

// Branching tubes grown inside the healthy lung once, from its root to its edges.
function grow(lung, starts, { seed, reach, depth, spread }) {
  const inside = B(lung.pts).shrink(3), out = [], tips = [];
  const go = (x, y, a, len, gen, id) => {
    const bend = (noise(id, gen, seed) - 0.5) * 0.5, ex = x + Math.cos(a + bend) * len, ey = y + Math.sin(a + bend) * len;
    if (gen > 0 && !inside.has(Math.round(ex), Math.round(ey))) { if (len > 5) go(x, y, a + (noise(id, 7, seed) - 0.5) * 0.9, len * 0.6, gen, id + 31); else tips.push([x, y]); return; }
    out.push({ a: [x, y], b: [ex, ey], gen });
    if (gen >= depth) { tips.push([ex, ey]); return; }
    const open = spread * (0.75 + noise(id, gen + 20, seed) * 0.5);
    go(ex, ey, a + bend - open, len * 0.8, gen + 1, id * 2 + 1); go(ex, ey, a + bend + open, len * 0.8, gen + 1, id * 2 + 2);
  };
  starts.forEach(([a, len], i) => go(...lung.root, a, len * reach, 0, i + 1));
  return { out, tips };
}
const STARTS = { right: [[-2.15, 17], [2.75, 17], [1.95, 20]], left: [[-1.0, 17], [0.95, 20], [0.25, 15]] };
const tree = (seed, options) => [[RIGHT, STARTS.right], [LEFT, STARTS.left]].map(([lung, s]) => ({ lung, ...grow(lung, s, { seed, reach: 1, ...options }) }));
const AIRWAY = tree(3, { depth: 4, spread: 0.5, reach: 0.92 });
const BLOOD = [[ARTERY, tree(11, { depth: 5, spread: 0.6, reach: 0.92 })], [VEIN, tree(29, { depth: 5, spread: 0.66, reach: 0.88 })]];
// Air sacs sit at the ends of the smallest tubes, listed from the bottom of the lungs to the top.
const SACS = AIRWAY.flatMap(({ lung, tips, out }) => [...tips, ...out.filter((s) => s.gen >= 2).map((s) => s.b)].map((at) => ({ lung, at })))
  .filter((s, i, all) => all.findIndex((o) => Math.hypot(o.at[0] - s.at[0], o.at[1] - s.at[1]) < 8.6) === i).sort((a, b) => b.at[1] - a.at[1]);

const RINGS = Array.from({ length: 9 }, (_, i) => 1 + i * 5.2);
const TANKS = [9.5, 138.5];
const TURBINES = [[RIGHT, [44, 90]], [LEFT, [107, 90]]];
const BOLTS = [
  [RIGHT, [[60, 62], [52, 56], [55, 50], [45, 44], [47, 38]]], [LEFT, [[88, 63], [97, 57], [93, 51], [104, 45], [101, 38]]],
  [RIGHT, [[58, 76], [46, 70], [48, 64], [33, 62], [28, 70]]], [LEFT, [[91, 76], [103, 71], [101, 64], [116, 63], [120, 72]]],
  [RIGHT, [[60, 96], [52, 108], [44, 104], [34, 114], [26, 122]]], [LEFT, [[97, 100], [103, 110], [110, 106], [116, 116], [122, 124]]],
];

// All branches of one lung in a single pass, so they flow into each other without joints.
function branches(c, list, move, colors) {
  const best = new Float32Array(W * H), tone = new Uint8Array(W * H), hit = [];
  for (const s of list) {
    const a = move(s.a), b = move(s.b), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, bow = (noise(s.gen, Math.round(s.a[0]), 8) - 0.5) * n * 0.36;
    const mid = [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / n) * bow, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / n) * bow], [r1, r2] = [[2.7, 2.1], [2, 1.55], [1.4, 1.1], [1, 0.8], [0.75, 0.6]][s.gen], steps = Math.ceil(n * 1.6);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t, x = u * u * a[0] + 2 * u * t * mid[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * mid[1] + t * t * b[1], r = lerp(r1, r2, t);
      for (let py = Math.floor(y - r); py <= y + r; py++) for (let px = Math.floor(x - r); px <= x + r; px++) {
        const dx = px + 0.5 - x, dy = py + 0.5 - y, in2 = r * r - dx * dx - dy * dy;
        if (in2 <= 0 || px < 0 || py < 0 || px >= W || py >= H) continue;
        const i = py * W + px, v = (-dx * 0.65 - dy * 0.75) / r;
        if (!best[i]) hit.push(i);
        if (in2 > best[i]) { best[i] = in2; tone[i] = v > 0.3 ? 4 : v > -0.2 ? 3 : v > -0.6 ? 2 : 1; }
      }
    }
  }
  for (const i of hit) for (const o of [1, -1, W, -W]) if (!best[i + o]) c.data[i + o] = colors[0];
  for (const i of hit) c.data[i] = colors[tone[i]];
}

// ---- pieces ------------------------------------------------------------

function halo(c, x0, y0, r, color, strength) {
  for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) {
    const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r;
    if (d < 1 && c.get(x, y) >= 0 && (d < 0.75 || (x + y) % 2)) c.blend(x, y, color, strength * (d < 0.4 ? 1 : d < 0.7 ? 0.6 : 0.3));
  }
}
function tube(c, a, b, r1, r2, colors) { paint(c, L(a, b, r1, r2), colors, { round: r1 + 0.8 }); }
function part(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }

function backdrop(c) { // the chest behind the lungs: skin, spine, ribs, collarbones
  skinFill(c, TORSO);
  const dim = ramp('#1a2f55', '#2f4a78', '#3f5e90', '#5474a6', '#6d8cbb');
  for (let y = 4; y < 150; y += 9) { paint(c, L([70, y + 3], [78, y + 3], 3.4), dim, { round: 3 }); paint(c, L([64, y + 4], [84, y + 4], 1.2), dim, { round: 2 }); }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const y = 34 + i * 13, w = [34, 45, 53, 58, 61, 63, 64, 64][i], pts = curve([[74 + s * 6, y], [74 + s * w * 0.5, y - 5], [74 + s * w * 0.9, y + 3], [74 + s * w, y + 15]], false, 6);
    for (let k = 0; k + 1 < pts.length; k++) L(pts[k], pts[k + 1], 1.7).each((x, yy) => c.set(x, yy, dim[(yy + x) % 9 ? 1 : 2]));
  }
  for (const s of [-1, 1]) paint(c, join(L([74 + s * 10, 29], [74 + s * 36, 25], 2.3), L([74 + s * 36, 25], [74 + s * 66, 28], 2.3, 2.8)), dim, { round: 3 });
  skinEdge(c, TORSO);
}
function heart(c) {
  const m = B([[72, 74], [80, 72], [88, 80], [94, 93], [95, 104], [89, 114], [80, 115], [72, 108], [68, 94], [68, 82]]);
  const tone = C.muscle.map((x) => mix(x, C.flesh, 0.3));
  for (const [a, b, r, color] of [[[70, 80], [70, 58], 3, '#4f76c9'], [[79, 76], [80, 62], 3.6, '#c8505a'], [[80, 62], [73, 57], 3.2, '#c8505a']]) paint(c, L(a, b, r), ramp('#1a1838', '#33306a', '#6a4a7a', color, '#e8b0b8').map((x) => mix(x, C.flesh, 0.35)), { round: 3 });
  paint(c, m, tone, { round: 9 });
  for (const pts of [[[76, 78], [79, 88], [85, 98], [89, 109]], [[80, 90], [74, 98], [76, 107]], [[82, 95], [89, 94]]]) path(curve(pts, false, 5), (x, y) => { if (m.has(x, y)) { c.set(x, y, tone[1]); if (m.has(x + 1, y)) c.blend(x + 1, y, tone[4], 0.5); } });
}
const SAC = ramp('#7a2a5c', '#d873b0', '#f7b0d8', '#fff0fb'), SAC_STORM = ramp('#1a1a5e', '#5b5fe0', '#9fb4ff', '#f4fbff');
function cluster(c, x, y, k, id, storm) { // one bunch of air sacs, like grapes
  const list = [[0, 0], [3, 1], [-3, 1], [1, 3], [-2, -2], [2, -2], [0, 5]], n = Math.ceil(list.length * k);
  halo(c, x, y + 1, 8, mix(hex('#ffb3e6'), C.cyan[2], storm), 0.5 * k);
  for (let i = 0; i < n; i++) {
    const [dx, dy] = list[(i + id) % list.length], px = Math.round(x + dx), py = Math.round(y + dy);
    for (const [i2, j2, q] of [[0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 1], [-1, 0, 0], [0, -1, 0], [2, 0, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [1, -1, 0], [-1, 1, 0]]) {
      const color = mix(SAC[q], SAC_STORM[q], storm);
      if (q || c.get(px + i2, py + j2) >= 0) c.set(px + i2, py + j2, color);
    }
  }
}
function tank(c, x, k, side, hose, gauge) {
  const top = lerp(170, 80, k), body = L([x, top + 9], [x, top + 43], 6.8);
  paint(c, body, C.titan, { round: 6 });
  for (let y = 0; y < 5; y++) for (let i = -6; i <= 6; i++) if (body.has(Math.round(x + i), Math.round(top + 16 + y))) c.set(x + i, top + 16 + y, C.cyan[y === 0 || y === 4 ? 1 : i < -1 ? 3 : 2]);
  paint(c, L([x, top], [x, top + 2], 2.3), C.titan, { round: 2 });
  paint(c, L([x - 3, top - 2], [x + 3, top - 2], 1.2), C.armor, { round: 2 });
  if (hose > 0) {
    const pts = curve([[x, top - 3], [x - side * 1, top - 13], [x - side * 9, top - 16], [x - side * 17, top - 9], [x - side * 22, top - 2]], false, 8), n = Math.ceil((pts.length - 1) * hose);
    for (let i = 0; i < n; i++) L(pts[i], pts[i + 1], 1.7).each((px, py) => c.set(px, py, C.carbon[(px + py) % 3 ? 2 : 4]));
    if (hose >= 1) paint(c, O(...pts.at(-1), 3), C.titan, { round: 3 });
  }
  if (gauge > 0) {
    paint(c, O(x, top + 31, 4.2), C.titan, { round: 2 });
    O(x, top + 31, 3).each((px, py) => c.set(px, py, mix(C.carbon[1], C.cyan[0], gauge)));
    line(x, top + 31, x + Math.cos(-2.4 + 2.2 * gauge) * 3, top + 31 + Math.sin(-2.4 + 2.2 * gauge) * 3, (px, py) => c.set(px, py, C.cyan[4]));
    halo(c, x, top + 31, 8, C.cyan[2], 0.35 * gauge);
  }
}
function turbine(c, [x, y], k, spin, glow) {
  const r = 13.5 * k;
  if (r < 2) return;
  if (glow) halo(c, x, y, 21, C.cyan[2], 0.5 * glow);
  paint(c, O(x, y, r), C.titan, { round: 3 });
  O(x, y, r - 2.6).each((px, py) => c.set(px, py, C.carbon[0]));
  O(x, y, r - 3.2).each((px, py) => {
    const dx = px + 0.5 - x, dy = py + 0.5 - y, d = Math.hypot(dx, dy), t = ((((Math.atan2(dy, dx) / (Math.PI * 2) + spin + d * 0.018) * 7) % 1) + 1) % 1;
    c.set(px, py, t < 0.3 ? C.titan[4] : t < 0.55 ? C.titan[3] : t < 0.72 ? C.titan[1] : glow ? mix(C.carbon[0], C.cyan[1], 0.55 * glow) : C.carbon[0]);
  });
  paint(c, O(x, y, 3.4 * k), C.titan, { round: 3 });
  c.set(x, y, C.cyan[4]); c.set(x - 1, y, C.cyan[3]); c.set(x, y - 1, C.cyan[3]); c.set(x - 1, y - 1, C.cyan[4]);
}
function bolt(c, pts, k, flicker) {
  if (k <= 0) return;
  const all = []; path(pts, (x, y) => all.push([x, y]));
  const n = Math.ceil(all.length * k);
  for (const [x, y] of all.slice(0, n)) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]]) c.blend(x + i, y + j, C.cyan[2], Math.abs(i) > 1 ? 0.25 : 0.55); }
  for (const [x, y] of all.slice(0, n)) c.set(x, y, flicker ? C.cyan[4] : C.cyan[3]);
}

// ---- the picture ---------------------------------------------------------

export function draw(level, { breath = 0.4, air = 'calm', spin = 0.06 } = {}) {
  const c = new Canvas(W, H), blow = AIR[air], storm = done(level, 21, 24) / 4;
  c.draw(layer('lungs-back', backdrop), 0, 0);

  // Diaphragm: pulls down as the lungs fill.
  const drop = 4 * breath;
  muscle(c, B([[6, 150], [22, 136], [42, 121], [57, 117], [74, 121], [91, 118], [108, 122], [126, 136], [142, 150], [142, 175], [6, 175]].map(([x, y]) => [x, y + drop])), { angle: 90, round: 6, gap: 5, colors: C.muscle.map((x) => mix(x, C.flesh, 0.42)) });
  c.draw(layer('lungs-heart', heart), 0, 0);

  // The lungs themselves, see-through enough to show the tubes.
  const flesh = LUNG.map((x, i) => mix(x, STORM[i], Math.min(1, storm * 1.2) * 0.96)), masks = new Map();
  for (const lung of [RIGHT, LEFT]) {
    const m = B(lung.pts.map(swell(lung, breath))); masks.set(lung, m);
    paint(c, m, flesh, { round: 11 });
    m.shrink(1).each((x, y) => { const n = noise(x >> 1, y >> 1, 5); if (n > 0.86) c.blend(x, y, flesh[4], 0.28); else if (n < 0.12) c.blend(x, y, flesh[1], 0.3); });
    if (storm) m.shrink(2).each((x, y) => { // clouds turning inside
      const [rx, ry] = [lung === RIGHT ? 43 : 107, 86], d = Math.hypot(x - rx, (y - ry) * 0.7), t = Math.atan2((y - ry) * 0.7, x - rx) + d * 0.16 - spin * 6.28, v = Math.sin(t * 2) + noise(x >> 2, y >> 2, 9) * 0.7;
      if (v > 0.75) c.blend(x, y, STORM[4], 0.4 * storm); else if (v < -0.5) c.blend(x, y, STORM[0], 0.45 * storm);
    });
  }
  for (const [lung, pts] of FISSURES) path(curve(pts.map(swell(lung, breath)), false, 6), (x, y) => { if (masks.get(lung).has(x, y)) { c.set(x, y, flesh[0]); if (masks.get(lung).has(x, y + 1)) c.blend(x, y + 1, flesh[4], 0.5); } });

  // Levels 1-4: blood vessels light up, branch by branch.
  const lit = done(level, 1, 4), shown = lit ? 1 + lit * 1.25 : 0;
  for (const [color, sides] of BLOOD) for (const { lung, out } of sides) {
    const move = swell(lung, breath), m = masks.get(lung);
    for (const s of out) {
      const k = Math.max(0, Math.min(1, shown - s.gen + 0.25)), a = move(s.a), b = move(s.b);
      if (s.gen <= 2) line(...a, ...b, (x, y) => { if (m.has(x, y)) c.blend(x, y, flesh[1], 0.55); });
      if (k > 0) {
        const to = part(a, b, k);
        if (lit > 2 && s.gen < 4) line(...a, ...to, (x, y) => { for (const [i, j] of [[1, 0], [0, 1]]) if (m.has(x + i, y + j)) c.blend(x + i, y + j, color, 0.28 * (lit - 2)); });
        line(...a, ...to, (x, y) => { if (m.has(x, y)) c.set(x, y, s.gen > 3 ? mix(color, 0xffffff, 0.25) : color); });
      }
    }
  }

  // Airways, filled with the color of the breath.
  const inner = blow.map((x, i) => (i ? mix(flesh[Math.min(4, i + 1)], x, 0.6) : mix(flesh[0], flesh[1], 0.45)));
  for (const { lung, out } of AIRWAY) branches(c, out, swell(lung, breath), inner);

  // Levels 5-8: clusters of air sacs bloom, from the bottom up.
  const bloom = (done(level, 5, 8) / 4) * SACS.length;
  SACS.forEach(({ lung, at }, i) => { const k = Math.max(0, Math.min(1, bloom - i)); if (k > 0) cluster(c, ...swell(lung, breath)(at), k, i, storm); });

  // Windpipe and the two main branches. Levels 9-12 turn them to titanium, top to bottom.
  const metal = done(level, 9, 10) / 2, sleeve = amount(level, 11), hub = amount(level, 12), wall = ramp('#3b2036', '#b0707c', '#dfa3a3', '#f6cdc4', '#ffeae0');
  for (const [to, r] of [[RIGHT.root, 4.2], [LEFT.root, 3.9]]) {
    tube(c, [74, 49], to, r + 0.4, r - 0.6, wall);
    line(74, 49, ...to, (x, y) => { c.blend(x, y, blow[3], 0.75); c.blend(x, y + 1, blow[2], 0.6); });
    if (sleeve > 0) { for (const t of [0.42, 0.68, 0.94]) if (sleeve >= t - 0.4) { const p = part([74, 49], to, t), dx = to[0] - 74, dy = to[1] - 49, n = Math.hypot(dx, dy); paint(c, L([p[0] - (dy / n) * 4.4, p[1] + (dx / n) * 4.4], [p[0] + (dy / n) * 4.4, p[1] - (dx / n) * 4.4], 1.7), C.titan, { round: 2 }); } }
  }
  const pipe = L([74, -6], [74, 48], 5.6);
  paint(c, pipe, wall, { round: 5 });
  pipe.shrink(2).each((x, y) => c.blend(x, y, blow[x < 73 ? 4 : 3], 0.6));
  RINGS.forEach((y, i) => {
    const k = Math.max(0, Math.min(1, metal * RINGS.length - i)), solid = k >= 0.5;
    const ring = L([68.2, y], [79.8, y], solid ? 1.9 : 1.3);
    paint(c, ring, solid ? C.titan : C.cartilage, { round: 2 });
    if (solid && hub) for (const x of [70, 74, 78]) c.set(x, y, mix(C.titan[2], C.cyan[3], hub));
  });
  if (hub > 0) { halo(c, 74, 50, 12 * hub, C.cyan[2], 0.5); paint(c, O(74, 50, 6.2 * hub), C.titan, { round: 3 }); O(74, 50, 3.2 * hub).each((x, y) => c.set(x, y, C.cyan[Math.hypot(x + 0.5 - 74, y + 0.5 - 50) < 1.6 ? 4 : 2])); }

  // Levels 13-16: an oxygen tank for each lung, then hoses, then pressure.
  TANKS.forEach((x, i) => { const k = amount(level, 13 + i); if (k > 0) tank(c, x, k * k * (3 - 2 * k), i ? 1 : -1, amount(level, 15), amount(level, 16)); });

  // Levels 17-20: a turbine for each lung, then ducts, then full speed.
  const duct = amount(level, 19), speed = amount(level, 20);
  TURBINES.forEach(([lung, at], i) => {
    const k = amount(level, 17 + i), move = swell(lung, breath);
    if (duct > 0) { const from = lung.root, to = part(from, move(at), duct); tube(c, from, to, 3.4, 3.4, C.titan); for (const t of [0.25, 0.5, 0.75]) if (t < duct) { const [x, y] = part(from, move(at), t); c.set(x, y, C.cyan[3]); c.set(x + 1, y, C.cyan[2]); } }
    if (k > 0) turbine(c, move(at), k, spin * (i ? -1 : 1), speed);
  });

  // Levels 21-24: storm. Clouds (above), lightning, wind, and the crown.
  const wind = amount(level, 23), crown = amount(level, 24);
  BOLTS.forEach(([lung, pts], i) => bolt(c, pts.map(swell(lung, breath)), i < 2 ? amount(level, 21) : amount(level, 22), Math.floor(spin * 9 + i) % 3 > 0));
  if (wind > 0) for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, phase = (spin * 2 + noise(i, 1, 6)) % 1, x0 = 74 + s * lerp(12, 66, noise(i, 2, 6)), y0 = 4 + noise(i, 3, 6) * 26, len = 7 + noise(i, 4, 6) * 9;
    line(x0 - s * phase * 10, y0, x0 - s * (phase * 10 + len * wind), y0 + 3, (x, y, t) => c.blend(x, y, t > 0.6 ? C.cyan[4] : C.cyan[3], 0.35 + 0.5 * t));
  }
  if (crown > 0) for (const [lung, m] of masks) {
    m.grow(1).edge().each((x, y) => { if (noise(x, y, 2) < crown) c.set(x, y, noise(x, y, Math.floor(spin * 9)) > 0.7 ? C.cyan[4] : C.cyan[2]); });
    const s = lung === RIGHT ? -1 : 1;
    for (const pts of [[[74 + s * 26, 31], [74 + s * 30, 24], [74 + s * 26, 20], [74 + s * 33, 10]], [[74 + s * 45, 52], [74 + s * 54, 47], [74 + s * 53, 40], [74 + s * 63, 33]]]) bolt(c, pts, crown, Math.floor(spin * 9) % 2);
  }
  return c;
}

export function focus(level) {
  // Which vessels, sacs or parts changed.
  if (level <= 4) return { kind: 'knit', points: BLOOD[level % 2][1].flatMap(({ out }) => out.filter((s) => s.gen === level).map((s) => s.b)).slice(0, 12) };
  if (level <= 8) { const n = SACS.length / 4, i = level - 5; return { kind: 'color', points: SACS.slice(Math.floor(i * n), Math.ceil((i + 1) * n)).map((s) => s.at) }; }
  if (level <= 12) return { kind: 'gold', points: [[[74, 12]], [[74, 34]], [[64, 60], [84, 60]], [[74, 50]]][level - 9] };
  if (level <= 16) return { kind: 'power', points: [[[10, 105]], [[138, 105]], [[22, 72], [126, 72]], [[10, 111], [138, 111]]][level - 13] };
  if (level <= 20) return { kind: 'power', points: [[[44, 90]], [[107, 90]], [[53, 78], [96, 78]], [[44, 90], [107, 90]]][level - 17] };
  return { kind: 'power', points: [[[48, 48], [100, 48]], [[34, 66], [114, 66], [40, 110], [110, 110]], [[40, 16], [108, 16]], [[44, 30], [104, 30], [74, 60]]][level - 21] };
}

// The small lungs for the button beside the head, 20 x 18.
const LOGO = `.........WW.........
.........CC.........
.........WW.........
.........CC.........
....###..WW..###....
...#pp#.#WW#.#pp#...
..#hpPp##WW##pPPp#..
.#hpPWP#W##W#PWPPp#.
.#hpPPWWp##pWWPPPp#.
#hpPpPPWp##pWPPpPPp#
#hpPPPPWp##pWPPPPPp#
#hpPPWWPp##pPWWPPPp#
#hpPWPPWp##pWPPWPPd#
#hpPPPPp#..#pPPPPPd#
#hpPPPp#....#pPPPd##
#hpPP##......##PPd#.
#hp##..........##d#.
.##..............#..`.split('\n');
export function drawLogo() {
  const c = new Canvas(20, 18), key = { '#': LUNG[0], h: LUNG[4], p: LUNG[3], P: LUNG[2], d: LUNG[1], W: AIR.calm[4], C: AIR.calm[2] };
  LOGO.forEach((row, y) => [...row].forEach((ch, x) => { if (key[ch] !== undefined) c.set(x, y, key[ch]); }));
  return c;
}
