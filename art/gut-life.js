// Steps 17 to 24: the microbes come back, one kind at a time. Every kind brings a garden that grows in the pockets of the wall
// and a line of little travelers in the small intestine. In step 24 they gather around a seed of light: the city is founded.
// The founding stone stays. From step 33 to 38 most microbes and all gardens make room for the high-rises.
import { Mask, depth, mix, noise, hex, ramp } from './pixel.js';
import { done, amount, lerp } from './tissue.js';
import { KINDS, W, H, TAU, FAR, MID, FRONT, STREET, turn, clamp, fine, glow } from './gut-kit.js';

export const FROM = 17;
const SEED = { x: 166, y: 167 }; // the middle of the seed of light
const GOLD = ramp('#ff9d2e', '#ffc53d', '#ffe680', '#fff8d0', '#ffffff'), STONE = fine(ramp('#120a2a', '#35276e', '#6a50b6', '#ab8ce4', '#f3e8ff'));
const FOLD = 34, bump = (s) => Math.abs(Math.sin((Math.PI * s) / FOLD)) ** 0.5, last = (COLON, s) => clamp((s - COLON.len + 64) / 28); // the tube gets narrower at its end
const wide = (COLON, s) => lerp(20.6 + 5.8 * bump(s), 18, last(COLON, s)), outer = (COLON, s) => lerp(26.8 + 5.6 * bump(s), 24, last(COLON, s)) + 1; // from the middle of the tube to the inside and the outside of the wall
const leaving = (step) => done(step, 33, 38) / 6, party = (step) => amount(step, 24) * (1 - 0.75 * amount(step, 25)) * (1 - amount(step, 26)); // the celebration lasts one week
const wave = (t, id) => TAU * (t + noise(id, 4, 2));

// ---- soft bodies -------------------------------------------------------------

// Draws lines of points as one soft body with a dark edge, lit from the top left. Things nearer than the layer hide it.
const away = new Float32Array(W * H).fill(99), tilt = new Float32Array(W * H), along = new Int16Array(W * H);
function body(k, clip, layer, lines, r, colors, spots = 0) {
  const { c, z } = k, hit = [], R = r + 1.1;
  for (const pts of lines) for (let i = 0; i < Math.max(1, pts.length - 1); i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)), yb = Math.min(H - 1, Math.max(ay, by) + R); y <= yb; y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(W - 1, Math.max(ax, bx) + R); x <= xb; x++) {
      const q = clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / len), ox = x + 0.5 - ax - dx * q, oy = y + 0.5 - ay - dy * q, d = Math.sqrt(ox * ox + oy * oy), n = y * W + x;
      if (d > R || d >= away[n]) continue;
      if (away[n] === 99) hit.push(n); away[n] = d; tilt[n] = (ox * 0.65 + oy * 0.8) / r; along[n] = Math.floor(q * 9) + i * 9;
    }
  }
  for (const n of hit) {
    const d = away[n], lean = tilt[n]; away[n] = 99; if (!clip.d[n] || z[n] > layer) continue;
    if (d > r) { c.data[n] = mix(c.data[n], colors[0], 0.85); continue; }
    let v = 4.6 - lean * 3.4; if (d > r - 1 && lean > 0.2) v -= 1; if (spots && along[n] % spots === 1 && d < r * 0.55) v -= 2.4;
    c.data[n] = colors[clamp(Math.round(v), 1, 8)];
  }
}

// How each kind is built. w is the moment in its own loop, split 0 to 1 = how far it has divided in two.
const FORMS = [
  (w, split) => split ? { r: 3, lines: [[[-6 - split * 2.6, 0], [-1.6 - split * 2.6, 0]], [[1.6 + split * 2.6, 0], [6 + split * 2.6, 0]]], spots: 3, tail: true } : { r: 3, lines: [[[-5.4, 0], [5.4, 0]]], spots: 3, tail: true },
  (w) => ({ r: 2.7, lines: [[2.2, -5], [-3, -4.8], [5.2, 0.2], [-5, 0.4], [0.2, -0.4], [-2.4, 4.8], [2.8, 4.8]].map(([a, b]) => [[a + Math.sin(w + b) * 0.4, b]]) }),
  (w) => ({ r: 1.9, lines: [Array.from({ length: 21 }, (_, i) => [(i - 10) * 1.4, Math.sin(i * 0.72 - w * 2) * 3.3])] }),
  (w) => ({ r: 2.4, lines: [[[-7, 0], [0.8, 0]], [[0.8, 0], [6, -4.8 + Math.sin(w) * 0.8]], [[0.8, 0], [6, 4.8 + Math.sin(w) * 0.8]]], spots: 4 }),
  (w) => ({ r: 2.6, lines: [-12, -7.2, -2.4, 2.4, 7.2, 12].map((x, i) => [[x, Math.sin(i * 1.05 - w) * 3]]) }),
  (w, split) => split ? { r: 4, lines: [[[-4.6 - split * 2, 0], [-2.6 - split * 2, 0]], [[2.6 + split * 2, 0], [4.6 + split * 2, 0]]], spots: 3, hairs: true } : { r: 4.3, lines: [[[-3.2, 0], [3.2, 0]]], hairs: true, spots: 3 },
];
let tint = [null];
function shades(step) { // far away the colors sink into the haze of the gut, so there are three sets
  const night = done(step, 25, 30) / 6; if (tint[0] === night) return tint[1];
  const haze = mix(hex('#8a3a5c'), hex('#26124e'), night); tint = [night, [1, 0, 0].map((k) => KINDS.map(({ colors }) => colors.map((v, i) => mix(mix(v, colors[3], i > 3 ? 0.42 * k : 0), haze, 0.22 * k))))];
  return tint[1];
}
function microbe(k, clip, layer, { x, y, a, kind, size, id, split }, colors) {
  const w = wave(k.t, id), ca = Math.cos(a) * size, sa = Math.sin(a) * size, to = ([u, v]) => [x + u * ca - v * sa, y + u * sa + v * ca], { r, lines, tail, hairs, spots } = FORMS[kind](w, split ? 0.5 - 0.5 * Math.cos(w) : 0), { c, z } = k;
  const dot = (u, v, color, amt) => { const px = Math.floor(x + u * ca - v * sa), py = Math.floor(y + u * sa + v * ca), n = py * W + px; if (clip.has(px, py) && z[n] <= layer) c.data[n] = mix(c.data[n], color, amt); };
  if (tail) for (let q = 0, n = size < 0.7 ? 1 : 3; q < n; q++) for (let i = 0, end = size < 0.7 ? 16 : 34; i < end; i++) dot(-8.4 - i * 0.6 - (split ? 2 : 0), (n === 1 ? 0 : (q - 1) * (0.9 + i * 0.09)) + Math.sin(i * 0.36 - w * 3 + q * 0.8) * (0.5 + i * 0.07), colors[q === 1 ? 7 : 5], 0.95 - i * 0.018); // long tails beat behind a swimming rod
  if (hairs) for (let q = 0; q < 26; q++) for (let j = 0; j < 5; j += 0.8) { const b = (q / 26) * TAU + Math.sin(w * 2 - q * 0.7) * 0.06 * j; dot(Math.cos(b) * ((split ? 9 : 7.6) + j), Math.sin(b) * (4.9 + j), colors[j > 3 ? 8 : 6], 0.95 - j * 0.09); } // hairs row in a wave
  body(k, clip, layer, lines.map((l) => l.map(to)), r * size, colors, spots);
}

// ---- where they live -----------------------------------------------------------

let flock = null;
function everyone(COLON) { // size: 0 far away, 1 in the middle, 2 near us. step: when it moves in
  if (flock) return flock;
  flock = []; const gap = [[11, 12, 15], [12, 19, 23], [15, 23, 74]], room = [20, 15, 9], count = [[10], [9], [2]];
  for (const deep of [2, 1, 0]) for (let kind = 0, n = 0; n < 6 * (count[deep][0] + [3, 2, 0][deep]); n++) {
    kind = n % 6; const late = n >= 6 * count[deep][0];
    for (let i = 0; i < 160; i++) {
      const seed = 53 + deep * 7 + n, part = count[deep][0], s = 20 + turn((Math.floor(n / 6) + noise(i, 1, seed) * (late ? 10 : i < 60 ? 1 : 3) + kind * 0.41) / part) * (COLON.len - 56), o = (noise(i, 2, seed) - 0.5) * 2 * room[deep], [x, y] = COLON.point(s, o), [wx, wy] = COLON.way(s);
      if (y > H - 14 || (deep && Math.hypot(x - SEED.x, (y - SEED.y) * 0.8) < (deep > 1 ? 50 : 31)) || flock.some((m) => Math.hypot(m.x - x, m.y - y) < gap[deep][m.deep])) continue;
      flock.push({ x, y, deep, kind, id: flock.length, s, a: Math.atan2(wy, wx) + (noise(i, 3, seed) - 0.5) * 2.4 + (noise(i, 5, seed) > 0.5 ? Math.PI : 0), size: [0.52, 0.95, 1.5][deep] * (0.92 + noise(i, 6, seed) * 0.16), step: late ? 23 : 17 + kind, split: deep === 1 && (kind === 0 || kind === 5) && n % 12 < 6 }); break;
    }
  }
  // In step 24 the nearest ones gather in half rings on both sides of the founding stone, all kinds mixed, and look at it.
  for (const side of [-1, 1]) {
    const free = flock.filter((m) => m.deep === 1 && m.step < 23 && (m.x - SEED.x) * side > 0 && m.s > 100 && m.s < 390).sort((a, b) => Math.abs(a.x - SEED.x) - Math.abs(b.x - SEED.x));
    for (let i = 0; i < 9; i++) { const kind = (i * 2 + (side > 0 ? 1 : 0) + Math.floor(i / 3)) % 6, n = Math.max(0, free.findIndex((m) => m.kind === kind)), [m] = free.splice(n, 1), rx = 43 + Math.floor(i / 3) * 14, b = [-0.74, -0.18, 0.32][i % 3]; if (m) m.ring = { x: SEED.x + 0.5 + side * Math.cos(b) * rx * 1.08, y: 167 + Math.sin(b) * (19 + Math.floor(i / 3) * 2), a: Math.atan2(-Math.sin(b) * 0.7, -side * Math.cos(b)), size: 0.56 + Math.floor(i / 3) * 0.07 }; }
  }
  return flock;
}
function swarm(k, deep, layer) {
  const { step, t, place: { COLON }, clip } = k, gone = leaving(step), colors = shades(step)[deep], meet = amount(step, 24) * (1 - amount(step, 25));
  for (const m of everyone(COLON)) {
    const on = amount(step, m.step); if (m.deep !== deep || on <= 0 || noise(m.id, 10, 2) < gone * (deep === 2 ? 1.6 : 1.12)) continue;
    const w = wave(t, m.id), glide = m.kind === 0 || m.kind === 2 ? 3.4 : 1.4, a = m.a + Math.sin(w) * (m.kind === 3 ? 0.4 : 0.16), go = Math.sin(w) * glide * m.size, side = Math.cos(w) * 1.3;
    let { x, y, size } = m, turned = a, calm = 1;
    if (meet && m.ring) { x = lerp(x, m.ring.x, meet); y = lerp(y, m.ring.y, meet); size = lerp(size, m.ring.size, meet); turned = lerp(a, m.ring.a, meet); calm = 1 - meet * 0.6; } else if (meet && x > 88 && x < 246 && m.s > 150 && m.s < 330) { size *= 1 - meet; if (size < 0.1) continue; } // the others make room
    x += (Math.cos(turned) * go - Math.sin(turned) * side) * calm; y += (Math.sin(turned) * go + Math.cos(turned) * side) * calm;
    const fresh = deep ? on * (1 - amount(step, m.step + 1)) : 0; if (fresh) { glow(k.at(FAR), x, y, 22 * size, colors[m.kind][6], 0.8 * fresh); glow(k.at(FAR), x, y, 14 * size, colors[m.kind][8], 0.5 * fresh); } // newcomers carry a light in their first week
    microbe(k, clip, layer, { ...m, x, y, a: turned, size: size * on, split: m.split && !(meet && m.ring) }, colors[m.kind]);
  }
}

// ---- the gardens ------------------------------------------------------------------

// Every pocket of the wall belongs to one kind. a = along the wall, u = away from the wall.
const GARDEN = [
  (g) => [{ r: 1.4, lines: [-10.5, -7, -3.5, 0, 3.5, 7, 10.5].map((a, i) => [[a, -1], [a * 1.06, (7 + (i % 2) * 3 + (3.5 - Math.abs(i - 3)) * 1.1) * g]]) }], // a meadow of upright rods
  (g) => [{ r: 2.5, lines: [[-10, 1], [-5, 1.4], [0, 1], [5, 1.4], [10, 1], [-7.5, 5.4], [-2.5, 5.8], [2.5, 5.4], [7.5, 5.6], [-4.6, 9.8], [0.3, 10.2], [5, 9.6], [-1.8, 14]].filter(([, u]) => u < 13 * g + 1).map((p) => [p]) }], // a heap of golden balls
  (g) => [-8, 0, 8].map((a, i) => ({ r: 1.25, lines: [Array.from({ length: 9 }, (_, j) => [a + Math.sin(j * 1.15 + i) * 2, (j * (1.35 + (i % 2) * 0.35) - 1) * g])], bud: 1.9 })), // curling tendrils
  (g) => [{ r: 1.5, lines: [[[0, -1], [0, 5 * g]], [[0, 5 * g], [-4.5, 9 * g]], [[0, 5 * g], [4.5, 9 * g]], [[-4.5, 9 * g], [-7, 13 * g]], [[-4.5, 9 * g], [-2, 13 * g]], [[4.5, 9 * g], [7.4, 12.4 * g]], [[4.5, 9 * g], [2.4, 13.4 * g]], [[-10, -1], [-10, 3 * g]], [[-10, 3 * g], [-12, 6.4 * g]], [[-10, 3 * g], [-8, 6.6 * g]], [[10, -1], [10, 3 * g]], [[10, 3 * g], [8.4, 6 * g]], [[10, 3 * g], [12, 6.6 * g]]] }], // branching coral
  (g) => [{ r: 1.75, lines: [[-11, 0, 11, 6.4], [0.4, 12, 11, 5.6], [-6, 6, 13, 13]].flatMap(([a, b, n, up], q) => Array.from({ length: q === 2 ? 7 : 6 }, (_, i) => { const v = i / (q === 2 ? 6 : 5); return [[lerp(a, b, v), Math.sin(v * Math.PI) * up * g + 0.4]]; })) }], // arches of beads
  (g) => [[-9.4, 2, 2.6], [9.4, 2, 2.6], [0, 4, 4.4]].map(([a, u, r]) => ({ r: r * (0.6 + 0.4 * g), lines: [[[a, u]]], hairs: 4 })), // round ones with a crown of hairs
];
let beds = null;
function pockets({ COLON }) {
  if (beds) return beds;
  beds = [];
  for (let n = 0; (n + 0.5) * FOLD < COLON.len - 26; n++) for (const side of [-1, 1]) {
    const s = (n + 0.5) * FOLD; if ((side > 0 && ((s > 104 && s < 376) || s > 500 && s < 540)) || (side < 0 && s > 500)) continue; // the ground is kept free for the city, and tight corners stay empty
    beds.push({ s, side, kind: [0, 3, 1, 4, 2, 5][(beds.length + Math.floor(n / 3)) % 6], id: beds.length });
  }
  return beds;
}
function garden(k) {
  const { step, S, place, place: { COLON, HOLLOW }, clip } = k, gone = leaving(step), colors = shades(step)[1], grown = 0.72 + 0.28 * S(23);
  for (const { s, side, kind, id } of pockets(place)) {
    const on = S(17 + kind) * clamp((1 - gone * 1.15 - noise(id, 3, 6) * 0.3) * 4), col = colors[kind]; if (on <= 0.05) continue;
    const to = ([a, u]) => COLON.point(s + a, side * (wide(COLON, s + a) - u)), [gx, gy] = to([0, 7]), soft = k.at(FAR);
    glow(soft, gx, gy, 21 * on, col[5], 0.62); glow(soft, gx, gy, 12 * on, col[7], 0.4);
    for (const { r, lines, bud, hairs } of GARDEN[kind](grown * on)) {
      if (hairs) { const [x, y] = to(lines[0][0]); for (let q = 0; q < 20; q++) for (let j = 0; j < hairs + 1; j += 0.7) soft(x + Math.cos((q / 20) * TAU) * (r + 0.8 + j), y + Math.sin((q / 20) * TAU) * (r + 0.8 + j), col[j > 3 ? 8 : 6], 0.9); }
      body(k, clip, FAR, lines.map((l) => l.map(to)), r, col); if (bud) body(k, clip, FAR, [[to(lines[0].at(-1))]], bud * on, col);
      if (S(23)) for (const l of lines) { const [u, v] = l.at(-1); if (v > 5) { const [x, y] = to([u, v + (hairs ? 0 : 0.6)]); soft(x, y, 0xffffff, S(23)); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) soft(x + i, y + j, col[8], 0.6 * S(23)); } } // in full bloom
    }
  }
}

// ---- travelers in the small intestine, visitors in the stomach -----------------------

const GAP = 68;
function travelers(k) { // little ones swim through the small intestine, one behind the other
  const { step, t, S, place: { SMALL, LUMEN } } = k, colors = shades(step)[1], fade = 1 - done(step, 36, 39) / 4;
  for (let kind = 0; kind < 6; kind++) { const on = S(17 + kind) * fade; if (on <= 0) continue;
    for (let n = 0; n * GAP < SMALL.len; n++) { const s = n * GAP + turn(t + kind / 6) * GAP, end = clamp(Math.min(s, SMALL.len - s) / 14), [x, y] = SMALL.point(s, Math.sin(t * TAU + kind * 2) * 1.3), [wx, wy] = SMALL.way(s); microbe(k, LUMEN, FAR, { x, y, a: Math.atan2(wy, wx), kind, size: 0.58 * on * end, id: kind }, colors[kind]); } }
}
const VISITORS = [[214, 66, 2, 1], [258, 58, 0, 1.05], [238, 34, 5, 1.05], [268, 32, 3, 0.8], [180, 80, 4, 0.8], [226, 16, 1, 0.8], [246, 78, 1, 0.55], [222, 48, 0, 0.5], [262, 76, 2, 0.5], [252, 18, 4, 0.5], [204, 78, 5, 0.5]];
function visitors(k) { // a few brave ones float above the acid until the first homes stand there
  const { step, t, S, place: { POUCH } } = k, on = S(23) * (1 - S(28)); if (on <= 0) return;
  VISITORS.forEach(([x, y, kind, size], i) => { const w = wave(t, i + 300); microbe(k, POUCH, FAR, { x: x + Math.cos(w) * 2.4, y: y + Math.sin(w) * 1.8, a: noise(i, 2, 77) * TAU + Math.sin(w) * 0.2, kind, size: size * on, id: i + 300 }, shades(step)[size < 0.6 ? 0 : 1][kind]); });
}

// ---- the founding -----------------------------------------------------------------------

const PLINTH = [ // the founding stone: a cup for the seed of light, a lit window, and steps with one gem for every kind
  '..oo...............oo..', '.o87o.............o65o.', '.o876o...........o543o.', '.o8765o.........o5432o.', '..o8765o.......o5432o..', '..oo8765oo...oo5432oo..', '...oo87655ooo44432oo...', '....oogggggggggggoo....',
  '......oo7654332oo......', '.......o7654332o.......', '.......o7ooooo2o.......', '......o87owWwo32o......', '......o87owWwo32o......', '......o87owwwo32o......', '......o87owwwo32o......', '.....oo87owwwo32oo.....',
  '...oogggggggggggggoo...', '...o777666555444333o...', '.ooogggggggggggggggooo.', '.o7766655544443333222o.', 'oogggggggggggggggggggoo', 'o87a76b65c54d43e32f221o',
], RISE = 22; // the seed floats this high above the ground
function stone(k, p) {
  const { S, ground } = k, up = S(24), foot = ground.floor[SEED.x] - 2, rows = Math.round(PLINTH.length * up);
  for (let x = SEED.x - 11; x <= SEED.x + 11; x++) for (let y = foot + 1; y <= ground.floor[x]; y++) p(x, y, STONE[y === foot + 1 ? 3 : 1]);
  PLINTH.slice(0, rows).forEach((row, j) => [...row].forEach((v, i) => { if (v !== '.') p(SEED.x - 11 + i, foot - rows + 1 + j, v === 'o' ? STONE[0] : v === 'g' ? GOLD[i < 9 ? 2 : i < 15 ? 1 : 0] : v === 'w' ? hex('#ffbf5c') : v === 'W' ? hex('#fff4d2') : v >= 'a' ? KINDS['abcdef'.indexOf(v)].colors[6] : STONE[+v]); }));
  if (up > 0.6) for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y), lit = Math.hypot(x + 1.8, y + 2); if (d <= 6.4) p(SEED.x + x, foot - RISE + y, lit < 2.6 ? GOLD[4] : lit < 4.6 ? GOLD[3] : lit < 6.6 ? GOLD[2] : GOLD[1]); else if (d < 7.3) p(SEED.x + x, foot - RISE + y, hex('#c25a10')); }
}
let rim = null;
function halo({ COLON, SMALL, POUCH, BORE }) { // the pixels around the gut, and how near they are
  if (rim) return rim;
  const belly = depth(POUCH.map((i) => !POUCH.d[i]), 9), gut = new Mask(W, H).map((i) => belly[i] < 7.9 || (COLON.S[i] >= 0 && Math.abs(COLON.O[i]) <= outer(COLON, COLON.S[i]))), hide = gut.or(BORE.grow(6)), d = depth(gut.map((i) => !gut.d[i]), 24); rim = [];
  for (let i = 0; i < d.length; i++) if (!hide.d[i] && d[i] < 24 && !(SMALL.S[i] >= 0 && Math.abs(SMALL.O[i]) < 15)) { const b = Math.floor((1 - d[i] / 24) ** 1.5 * 7 + ((i % W + Math.floor(i / W)) % 2) * 0.5) / 7; if (b > 0) rim.push([i, b]); }
  return rim;
}
function golden(k) { // a stream of golden light runs through the whole gut
  const { c, z, step, place: { COLON, SMALL, HOLLOW, LUMEN, POUCH } } = k, on = party(step); if (on <= 0) return;
  const lay = (i, x, y, v, most) => { const b = Math.floor(clamp(v) * 6 + ((x + y) % 2 ? 0.3 : -0.3) + 0.2) / 6; if (b > 0 && z[i] < 9) c.data[i] = mix(c.data[i], b > 0.75 ? hex('#ffe58c') : hex('#ffb52e'), clamp(b * most * on)); };
  for (const [i, b] of halo(k.place)) if (c.data[i] >= 0) c.data[i] = mix(c.data[i], hex('#ffb63c'), b * 0.85 * on);
  HOLLOW.each((x, y) => { const i = y * W + x, s = COLON.S[i], o = COLON.O[i], near = 1 - Math.hypot(x - SEED.x, (y - SEED.y) * 1.5) / 92; lay(i, x, y, Math.max(near * 1.15, 1.1 - Math.abs(o + Math.sin(s / 15) * 7) / 12), 0.7); });
  LUMEN.each((x, y) => { const i = y * W + x; lay(i, x, y, 1 - Math.abs(SMALL.O[i]) / 6.5, 0.7); });
  POUCH.each((x, y) => { const i = y * W + x; lay(i, x, y, (1 - Math.hypot(x - 224, (y - 94) * 1.3) / 74) * 0.8, 0.6); });
}
function star(p, x, y, r, color, k) { // a small four-pointed sparkle
  p(x, y, 0xffffff, k); for (let i = 1; i <= r; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) p(x + a, y + b, i === 1 ? GOLD[3] : color, k * (1 - (i - 1) / (r + 0.5)));
}
function seedLight(k, part) { // the seed glows, and six little lights, one for every kind, circle it for good
  const { t, S, at, ground, step } = k, up = S(24), x0 = SEED.x + 0.5, y0 = ground.floor[SEED.x] - 2 - RISE + 0.5, beat = 0.5 + 0.5 * Math.sin(t * TAU); if (up < 0.6) return;
  if (part === 'back') { glow(at(FAR), x0, y0, 20 + beat * 2, GOLD[1], 0.6); return; }
  if (done(step, 25, 30)) stone(k, at(STREET)); // the light of the streets must not wash it out
  for (let i = 0; i < 6; i++) { const b = (i / 6 + t) * TAU, front = Math.sin(b) > 0, p = at(front ? STREET : MID), x = Math.floor(x0 + Math.cos(b) * 13), y = Math.floor(y0 + Math.sin(b) * 3.8 - Math.cos(b) * 2), { colors } = KINDS[i]; for (const [a, d, v] of [[0, 0, 8], [1, 0, 6], [0, 1, 6], [1, 1, 4]]) p(x + a, y + d, colors[v]); for (const [a, d] of [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) p(x + a, y + d, colors[0], 0.45); }
  star(at(STREET), x0, y0 - 1, 2 + Math.round(beat * 2), GOLD[2], 0.95);
}
function celebrate(k, part) {
  const { step, t, at, ground, edge, c, place: { COLON, SMALL, LUMEN, POUCH } } = k, on = party(step); if (on <= 0) return;
  const x0 = SEED.x + 0.5, y0 = ground.floor[SEED.x] - 2 - RISE + 0.5;
  if (part === 'back') { // slow beams of light fan out from the seed
    const p = at(FAR); for (let y = 134; y < 194; y++) for (let x = 84; x < 249; x++) { const dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy * 1.3); if (d < 7 || d > 82) continue; const v = turn((Math.atan2(dy, dx) / TAU) * 14 + t); if (v < 0.42) p(x, y, hex('#fff6c8'), on * 0.62 * (1 - Math.floor(d / 14) / 6) * (v < 0.07 || v > 0.35 ? 0.5 : 1)); }
    for (let i = 0; i < 3; i++) { const v = turn(t + i / 3), r = 14 + v * 66, k = on * Math.sin(v * Math.PI) ** 0.7 * 0.8; for (let a = 0, n = Math.round(r * 5); a < n; a++) { const b = (a / n) * TAU, x = x0 + Math.cos(b) * r, y = y0 + Math.sin(b) * r * 0.72; if (y > 134 && y < 196) { p(x, y, 0xffffff, k * 0.8); p(x, y + 1, GOLD[2], k * 0.6); } } } // rings of light spread from it
  } else if (part === 'front') {
    for (let i = 0; i < 10; i++) { // the little ones cheer on the ground
      const side = i % 2 ? 1 : -1, x = SEED.x + side * (26 + (i >> 1) * 9 + Math.floor(noise(i, 1, 78) * 3)), v = turn(t * 2 + noise(i, 2, 78)), y = ground.floor[x] - Math.round(Math.abs(Math.sin(v * TAU)) * 3), { colors } = KINDS[(i * 5 + 1) % 6], p = at(FRONT); if (on < 0.5) break;
      ['..ooo..', '.o887o.', 'o8e7e6o', 'o77665o', '.o654o.', '..ooo..'].forEach((row, j) => [...row].forEach((q, a) => { if (q !== '.') p(x - 3 + a, y - 6 + j, q === 'o' ? colors[0] : q === 'e' ? 0x0a0618 : colors[+q]); }));
    }
    const flag = at(FRONT); for (const side of [-1, 1]) { // two banners with the colors of all six kinds
      const x = SEED.x + side * 17, foot = ground.floor[x], tall = Math.round(28 * on); if (tall < 14) continue;
      for (let j = 0; j < tall; j++) { flag(x - 1, foot - j, STONE[0]); flag(x, foot - j, STONE[7]); flag(x + 1, foot - j, STONE[3]); flag(x + 2, foot - j, STONE[0]); } for (const [i, j, v] of [[0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 1]]) flag(x + i, foot - tall + j - 1, GOLD[v]);
      for (let a = 1; a <= 13; a++) { const bend = Math.sin(a * 0.55 - t * TAU * 2 + side), dy = Math.round(bend * 1.1 * (a / 9)), end = a > 10 ? a - 10 : 0; for (let b = -1; b <= 9; b++) { const cut = Math.abs(b - 4) < end, line = b < 0 || b > 8 || a === 13; if (!cut) flag(x + side * a + (side > 0 ? 1 : 0), foot - tall + 2 + b + dy, line ? STONE[0] : KINDS[Math.floor(b / 3) + (side > 0 ? 3 : 0)].colors[bend > 0.35 ? 6 : bend < -0.5 ? 4 : 5]); } }
    }
  } else if (part === 'top') {
    for (const [i, u] of edge) { const v = turn(u * 3 - t); c.data[i] = mix(c.data[i], v < 0.12 ? 0xffffff : GOLD[2], on * (v < 0.3 ? 0.95 : 0.7)); } // the rim of the gut shines
    const air = at(STREET), pouch = at(STREET, POUCH); // sparkles rise everywhere
    for (let i = 0; i < 64; i++) { const v = turn(t + noise(i, 1, 91)), s = 14 + ((i + noise(i, 2, 91)) / 64) * (COLON.len - 40), [x, y] = COLON.point(s, (noise(i, 3, 91) - 0.5) * 38), k = Math.sin(v * Math.PI) * on; if (k > 0.12) star(air, x + Math.sin(v * TAU + i) * 2, y + 12 - v * 26, i % 3 ? Math.round(k * 2) : Math.round(k * 4), GOLD[2], k); }
    for (let i = 0; i < 12; i++) { const v = turn(t + noise(i, 4, 91)), k = Math.sin(v * Math.PI) * on; star(pouch, 160 + noise(i, 5, 91) * 116, 84 - noise(i, 6, 91) * 50 - v * 20, Math.round(k * (i % 3 ? 2 : 4)), GOLD[2], k); }
    for (let n = 0; n * 34 < SMALL.len; n++) { const [x, y] = SMALL.point(n * 34 + t * 34, Math.sin(t * TAU + n * 0) * 2); star(at(FAR, LUMEN), x, y, 2, GOLD[1], 0.9 * on); }
  }
}

// ---- together ------------------------------------------------------------------------------

export function still(k) { golden(k); garden(k); if (k.S(24)) stone(k, k.on(k.place.HOLLOW, STREET)); } // things that stand still
export function live(k, part) { // things that move
  const { step, t, S, at, place, place: { COLON } } = k;
  if (part === 'back') { celebrate(k, part); seedLight(k, part); swarm(k, 0, FAR); travelers(k); visitors(k); }
  else if (part === 'life') {
    const air = at(FAR); for (const { s, side, kind, id } of pockets(place)) if (S(17 + kind) && leaving(step) < 0.5) for (let j = 0; j < 2; j++) { // little bubbles drift out of the gardens
      const v = turn(t + noise(id, j, 8)), [x, y] = COLON.point(s + (noise(id, j, 9) - 0.5) * 16 + Math.sin(v * TAU) * 1.5, side * (wide(COLON, s) - 9 - v * 15)), m = Math.sin(v * Math.PI) * S(17 + kind), col = KINDS[kind].colors;
      for (const [a, b, q] of [[0, -1, 8], [-1, 0, 8], [1, 0, 6], [0, 1, 6]]) air(x + a, y + b, col[q], m * 0.9);
    }
    swarm(k, 1, step < 25 ? FRONT : MID); swarm(k, 2, step < 25 ? FRONT : MID);
  } else if (part === 'front') { celebrate(k, part); seedLight(k, part); } else celebrate(k, part);
}
