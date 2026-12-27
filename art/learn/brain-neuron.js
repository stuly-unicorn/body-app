// One neuron of the central nervous system with its helpers: a myelinated axon, an oligodendrocyte, an astrocyte and a capillary. The next neuron waits below.
//
//   draw({ sec, state, pick }) -> Canvas, W x H.   state: 'well', 'bare' (two sheaths are lost, as in multiple sclerosis) or 'block' (a drug holds the sodium channels shut)
//   hit(x, y) -> id or null.   parts: { id: [x, y] }.   trip(age, state, n) -> where signal n is, or null.   arrivals(state) -> how many of the three signals reach the end
//
// Real anatomy: the sheaths are cut open lengthwise, so the axon shows inside. The nodes of Ranvier between them are packed with sodium channels. One oligodendrocyte
// wraps several pieces, and an axon is served by more than one. Feet of the astrocyte cover the capillary. Not to scale: a real sheath is up to a millimeter or two long and the
// gaps are tiny. The round window shows the axon cut across.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn, glow } from '../gut-kit.js';
import { shades, smooth, tone, orb, oval, disc, curve, field, clamp, lerp, TAU, WHITE } from '../micro-kit.js';
import { around } from './map.js';

export const W = 332, H = 296;
const NIGHT = shades('#070a18', '#0c1226', '#141c36', '#1e2a4a', '#2a3a5e'), CELL = shades('#1c2c5c', '#345090', '#5c80c4', '#90b0e4', '#cce0fc', '#f4faff'), NEXT = shades('#3c1c44', '#68386c', '#985c94', '#c48cb8', '#ecc4dc', '#fff0f8');
const FAT = shades('#5a4420', '#94763c', '#ccb070', '#ecdcaa', '#fdf6dc'), OLIGO = shades('#5a3010', '#96581c', '#d08a38', '#f0b868', '#ffe4b0'), STAR = shades('#143428', '#28604a', '#48906e', '#80c09c', '#c4ecd0', '#f0fff4');
const CORE = shades('#141c48', '#28387c', '#4658a8', '#7488d0', '#b0c0f0'), RED = shades('#3c0810', '#701820', '#a83434', '#d8685c', '#f8b0a0'), PLASMA = shades('#481018', '#6c1c26', '#8c2c34', '#a84448', '#c86864'), GATE = shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4'), DRUG = shades('#4a1060', '#8428a8', '#c45ce8', '#e8a4fc', '#fce8ff');
const LIT = hex('#fff0a8'), HOT = hex('#ffc850');

// ---- the axon: s runs from the cell body to the end --------------------------------------------------------------------------------------------------
const X = 76, Y = 86, AXON = curve([[92, 96], [114, 110], [148, 116], [188, 104], [228, 88], [268, 96], [292, 128], [284, 166], [252, 192], [220, 202]]), START = 30, GAP = 9, SHEATHS = 5, LONG = (AXON.len - START - 8 - GAP * (SHEATHS - 1)) / SHEATHS;
const sheath = (n) => [START + n * (LONG + GAP), START + n * (LONG + GAP) + LONG], NODES = [START - 6, ...Array.from({ length: SHEATHS - 1 }, (_, n) => sheath(n)[1] + GAP / 2), AXON.len - 4], NEAR = field(AXON, W, H, 14);
export const BARE = [1, 2]; // the sheaths that are lost
const LAST = AXON.at(AXON.len), ENDS = [[[196, 200], [178, 208]], [[204, 212], [193, 225]], [[220, 214], [217, 236]]].map((q) => curve([LAST.slice(0, 2), ...q])), LIMB = curve([[262, 300], [238, 268], [206, 247], [176, 228], [150, 204], [138, 190]]);
const VESSEL = curve([[-12, 232], [30, 262], [84, 276], [140, 284], [184, 304]]), WALL = field(VESSEL, W, H, 26), STARX = 88, STARY = 220;

// ---- signals -------------------------------------------------------------------------------------------------------------------------------------------
const LOOP = 7.5, STARTS = [0, 2.5, 5], stops = (state, n) => (state === 'block' && n > 0 ? 1 : 0);
const WAY = (state) => { // [time, place, brightness], step by step
  const list = [[0, 0, 0], [0.5, NODES[0], 0.9], [0.8, NODES[0], 0.9]]; let t = 0.8;
  for (let n = 0; n < SHEATHS; n++) {
    if (state === 'bare' && n === BARE[0]) { t += 1.9; list.push([t, NODES[n + 1], 0.55]); continue; }
    if (state === 'bare' && n === BARE[1]) { list.push([t + 1.3, lerp(NODES[n], NODES[n + 1], 0.62), 0]); return list; }
    list.push([t + 0.07, lerp(NODES[n], NODES[n + 1], 0.3), 0.4], [t + 0.17, lerp(NODES[n], NODES[n + 1], 0.75), 0.4]); t += 0.26; list.push([t, NODES[n + 1], 1]); t += 0.26; list.push([t, NODES[n + 1], 1]);
  }
  list.push([t + 0.6, AXON.len + 26, 1], [t + 1.1, AXON.len + 26, 0]); return list;
};
const WAYS = { well: WAY('well'), bare: WAY('bare'), block: WAY('block') };
export function trip(age, state = 'well', n = 0) {
  if (stops(state, n)) return age < 0 || age > 1.1 ? null : { s: lerp(0, NODES[0], smooth(age / 0.5)), k: 0.6 * Math.sin((age / 1.1) * Math.PI) };
  const way = WAYS[state], i = way.findIndex(([t]) => t > age); if (age < 0 || i < 1) return null; const [t0, s0, k0] = way[i - 1], [t1, s1, k1] = way[i], u = (age - t0) / (t1 - t0); return { s: lerp(s0, s1, u), k: lerp(k0, k1, u) };
}
export const arrivals = (state) => STARTS.filter((_, n) => !stops(state, n) && WAYS[state].some(([, s, k]) => s >= AXON.len && k > 0)).length;

// ---- the still picture -----------------------------------------------------------------------------------------------------------------------------------
const NAMES = [null, 'dendrite', 'soma', 'nucleus', 'hillock', 'myelin', 'node', 'terminal', 'oligo', 'astro', 'capillary'], ID = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const line = (p, pts, r0, r1, col, end = 1) => { const l = curve(pts); for (let s = 0; s <= l.len * end; s += 0.5) { const [x, y, dx, dy] = l.at(s), r = lerp(r0, r1, (s / l.len) ** 0.8); for (let o = -r - 0.9; o <= r + 0.9; o += 0.5) { const v = (o * (-dy * 0.6 + dx * 0.8)) / Math.max(r, 0.6); p(x - dy * o, y + dx * o, Math.abs(o) > r ? col[1] : col[Math.round(clamp(7.4 - v * 3, 2, 12))], Math.abs(o) > r ? 0.7 : 1); } } };
const TREE = (() => { // the dendrites: [points, thick, thin, level]
  const out = []; let n = 0; const rnd = () => noise(n++, 7, 101);
  const grow = (x, y, a, len, level) => { const pts = [[x, y]], bent = (rnd() - 0.5) * 0.5; for (let k = 1; k <= 4; k++) { const v = a + bent * (k / 4) + (rnd() - 0.5) * 0.36; x += (Math.cos(v) * len) / 4; y += (Math.sin(v) * len) / 4; pts.push([x, y]); } const wide = [5.2, 2.7, 1.7, 1, 0.6]; out.push([pts, wide[level], wide[level + 1], level]); if (level < 3) for (const s of [-1, 1]) grow(x, y, a + bent + s * (0.3 + rnd() * 0.36), len * (0.68 + rnd() * 0.16), level + 1); };
  for (const [a, len] of [[-1.42, 26], [-0.72, 23], [-2.2, 25], [3.05, 24], [2.3, 25], [1.62, 26]]) grow(X + Math.cos(a) * 15, Y + Math.sin(a) * 14, a, len, 0); return out;
})();
const bodyAt = (x, y) => { const a = Math.atan2(y - Y, x - X); return Math.hypot(x - X, (y - Y) * 1.06) / (20 + Math.sin(a * 3 + 0.6) * 1.5 + Math.sin(a * 5) * 0.8); };
const kept = new Map(), WIN = [294, 40, 25];
function still(state) {
  if (kept.has(state)) return kept.get(state); const c = new Canvas(W, H), own = new Uint8Array(W * H), bare = (n) => state === 'bare' && BARE.includes(n);
  const as = (id) => (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || k <= 0) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); if (id !== null && k >= 0.5) own[i] = ID[id]; }, none = as(null), other = (x, y, v, k = 1) => { none(x, y, v, k); x = Math.floor(x); y = Math.floor(y); if (k >= 0.5 && x >= 0 && y >= 0 && x < W && y < H) own[y * W + x] = 0; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.data[y * W + x] = tone(NIGHT, 2.4 + soft(x, y, 46, 111) * 4 + soft(x, y, 14, 112) * 1.8 - Math.hypot(x - 166, y - 140) / 130, x, y);
  for (let k = 0; k < 26; k++) { const x = noise(k, 1, 113) * W, y = noise(k, 2, 113) * H, a = noise(k, 3, 113) * TAU, l = curve([[x, y], [x + Math.cos(a) * 26, y + Math.sin(a) * 26], [x + Math.cos(a + 0.5) * 54, y + Math.sin(a + 0.5) * 54]]); for (let s = 0; s < l.len; s += 0.7) { const [i, j] = l.at(s); none(i, j, NIGHT[10], 0.4 * Math.sin((s / l.len) * Math.PI)); } if (k % 3 === 0) oval(none, x, y, 6, 5, a, () => NIGHT[8]); } // the felt of fibers behind it
  // the capillary: plasma inside, a thin wall of flat cells, then the feet of the astrocyte
  const q = as('capillary'); for (let i = 0; i < W * H; i++) { const d = WALL.d[i], x = i % W, y = (i / W) | 0; if (d > 16.5) continue; const s = WALL.s[i], seam = turn(s / 58 + 0.3) * 58 < 1.6; q(x, y, d < 11 ? tone(PLASMA, 7 - (d / 11) ** 2 * 3 + (soft(x, y, 10, 114) - 0.5) * 2, x, y) : d < 15 ? (seam ? RED[1] : tone(RED, 8.6 - (d - 11) * 0.9 + WALL.e[i] * 0.8, x, y)) : FAT[4]); }
  for (const [s, e] of [[60, -1], [120, 1], [176, -1]]) { const [x, y, dx, dy] = VESSEL.at(s); oval(q, x + dy * 12.6 * -e, y + dx * 12.6 * e, 8, 2.9, Math.atan2(dy, dx), (d) => RED[d > 0.8 ? 2 : 6]); }
  // the astrocyte
  const g = as('astro'), feet = [[34, -1], [62, -1], [92, -1], [122, -1], [152, -1]];
  glow(none, STARX, STARY, 44, STAR[5], 0.28);
  for (const [s] of feet) { const [x, y, dx, dy] = VESSEL.at(s), fx = x + dy * 17, fy = y - dx * 17; line(g, [[STARX, STARY], [lerp(STARX, fx, 0.5) + (s - 92) * 0.06, lerp(STARY, fy, 0.5) - 3], [fx, fy]], 3.4, 2.2, STAR); for (let u = -14; u <= 14; u += 0.4) { const [a, b, ex, ey] = VESSEL.at(s + u), up = 16 + 3.6 * Math.sqrt(1 - (u / 14.2) ** 2); for (let o = 15.4; o <= up; o += 0.4) g(a + ey * o, b - ex * o, STAR[Math.round(clamp(5 + (o - 15) * 1.5, 3, 11))]); } }
  for (const [pts, r] of [[[[STARX, STARY], [70, 200], [52, 190], [36, 194]], 2.6], [[[STARX, STARY], [84, 196], [92, 178], [88, 162]], 2.6], [[[STARX, STARY], [106, 204], [118, 188], [132, 178]], 2.6], [[[STARX, STARY], [112, 220], [134, 224], [154, 218]], 2.8], [[[STARX, STARY], [108, 236], [130, 246], [152, 248]], 2.4], [[[STARX, STARY], [64, 222], [40, 220], [18, 210]], 2.4], [[[52, 190], [44, 178], [40, 166]], 1.2], [[[92, 178], [104, 168], [106, 158]], 1.2], [[[118, 188], [130, 192], [136, 200]], 1], [[[40, 220], [28, 228], [14, 228]], 1.1], [[[130, 246], [140, 256], [156, 262]], 1.1], [[[70, 200], [62, 184], [64, 172]], 1.1]]) line(g, pts, r, 0.7, STAR);
  oval(g, STARX, STARY, 13, 11.4, 0.2, (d, u, v, dx, dy) => (d > 0.92 ? STAR[1] : STAR[Math.round(clamp(6.6 - (dx * 0.6 + dy * 0.8) * 0.32 + (soft(dx + 40, dy + 40, 4, 115) - 0.5) * 2, 2, 11))])); oval(g, STARX + 1, STARY + 1, 6.2, 5.4, 0.3, (d, u, v, dx, dy) => (d > 0.86 ? STAR[1] : STAR[Math.round(clamp(4.4 - dy * 0.3 + (soft(dx + 40, dy + 40, 3, 116) - 0.5) * 3, 2, 8))]));
  // the next neuron
  oval(other, 276, 306, 34, 30, 0, (d, u, v, dx, dy) => (d > 0.95 ? NEXT[1] : tone(NEXT, 6.4 - (dx * 0.6 + dy * 0.8) * 0.12 + (soft(dx + 60, dy + 60, 6, 117) - 0.5) * 2, dx | 0, dy | 0))); line(other, [[262, 300], [238, 268], [206, 247], [176, 228], [150, 204], [138, 190]], 9, 2.6, NEXT); line(other, [[206, 247], [186, 256], [172, 276]], 3.6, 1.4, NEXT); line(other, [[288, 292], [306, 262], [326, 246]], 7, 3, NEXT);
  for (let k = 0; k < 20; k++) { const s = 26 + k * 7, [x, y, dx, dy] = LIMB.at(s), e = k % 2 ? 1 : -1, r = lerp(9, 2.6, (s / LIMB.len) ** 0.8); if (s < LIMB.len - 4) orb(other, x - dy * e * (r + 2), y + dx * e * (r + 2), 1.6, NEXT); }
  // dendrites, thin ones first, and their spines
  const t = as('dendrite'); glow(none, X, Y, 78, CELL[4], 0.3);
  for (const [pts, a, b, level] of [...TREE].reverse()) { line(t, pts, a, b, CELL); const l = curve(pts); if (level) for (let s = 3; s < l.len; s += 4.4) { const [x, y, dx, dy] = l.at(s), e = noise(s | 0, level, 118) < 0.5 ? 1 : -1, r = lerp(a, b, s / l.len); for (let o = r; o < r + 2.4; o += 0.5) t(x - dy * e * o, y + dx * e * o, CELL[6]); t(x - dy * e * (r + 2.6), y + dx * e * (r + 2.6), CELL[10]); } }
  // the axon with its sheaths, cut open lengthwise
  const m = as('myelin'), axon = (x, y, d, e) => tone(CELL, 8 - d * 0.7 + e * 0.9 + (soft(x, y, 5, 119) - 0.5) * 1.4, x, y);
  for (let i = 0; i < W * H; i++) {
    const d = NEAR.d[i]; if (d > 11) continue; const s = NEAR.s[i], e = NEAR.e[i], x = i % W, y = (i / W) | 0; let n = -1; for (let k = 0; k < SHEATHS; k++) { const [a, b] = sheath(k); if (s >= a && s <= b) n = k; }
    if (n < 0 || bare(n)) { const r = s < START ? lerp(6.4, 3.2, smooth(s / START)) : 3.2; if (s < 1 || s > AXON.len - 0.5) continue; if (d < r) { (s < START ? as('hillock') : m)(x, y, axon(x, y, d, e)); } else if (d < r + 0.9) none(x, y, CELL[0], 0.8); if (n >= 0 && d > 4 && d < 9.5 && soft(x, y, 5, 120) > 0.73) m(x, y, FAT[Math.round(3 + soft(x, y, 2, 121) * 5)]); continue; }
    const [a, b] = sheath(n), end = Math.min(s - a, b - s), R = 4 + 5.4 * clamp(end / 7) ** 0.5; if (d > R + 0.9) continue; if (d > R) { none(x, y, FAT[0], 0.75); continue; }
    if (d < 3) m(x, y, mix(axon(x, y, d, e), CORE[5], 0.42)); else { const o = (d - 3) / (R - 3), loops = end < 7 && Math.abs(turn(end / 2.4) - 0.5) < 0.16; m(x, y, d < 3.7 || loops ? FAT[2] : Math.abs(turn((d - 3.7) / 1.9) - 0.5) < 0.19 ? FAT[6] : FAT[Math.round(clamp(10.6 - o * 1.6 + e * -0.9 + ((x + y) % 2 ? 0.3 : -0.3), 5, 12))]); }
  }
  // the endings, each a small bulb over the next neuron
  const z = as('terminal'); for (const l of ENDS) { line(z, Array.from({ length: 9 }, (_, i) => l.at((l.len * i) / 8).slice(0, 2)), 2.2, 1.6, CELL); const [x, y] = l.at(l.len); orb(z, x, y, 6.2, CELL); for (const [a, b] of [[-2, 1], [1.6, 2.4], [2, -1.4], [-1.4, -2.6]]) orb(z, x + a, y + b, 0.9, GATE); }
  // two oligodendrocytes: arms that end as sheaths
  const o = as('oligo'), arm = (from, n, u, lean) => { const [x, y, dx, dy] = AXON.at(lerp(...sheath(n), u)), side = (from[0] - x) * -dy + (from[1] - y) * dx > 0 ? 1 : -1, ex = x - dy * side * 9, ey = y + dx * side * 9; line(o, [from, [lerp(from[0], ex, 0.5) + lean, lerp(from[1], ey, 0.5) - lean * 0.6], [ex, ey]], 3, 2, OLIGO, bare(n) ? 0.42 : 1); if (!bare(n)) for (let v = -5; v <= 5; v += 0.5) for (let w = 0; w < 2.4 - Math.abs(v) * 0.36; w += 0.5) o(ex + dx * v - dy * side * w, ey + dy * v + dx * side * w, OLIGO[8]); };
  for (const [from, arms, r] of [[[214, 144], [[1, 0.42, 3], [2, 0.5, -3], [3, 0.42, 3], [4, 0.5, -4]], 11.5], [[168, 58], [[0, 0.62, -4]], 9.5]]) {
    const ill = state === 'bare' && r > 10; glow(none, ...from, r * 2.6, OLIGO[6], ill ? 0.12 : 0.3); for (const [n, u, lean] of arms) arm(from, n, u, lean); if (r < 10) line(o, [from, [176, 34], [196, 14], [206, -4]], 2.6, 1.8, OLIGO), line(o, [from, [148, 44], [140, 22], [146, -4]], 2.4, 1.6, OLIGO);
    oval(o, ...from, r, r * 0.92, 0, (d, u, v, dx, dy) => { const w = d > 0.92 ? OLIGO[1] : OLIGO[Math.round(clamp(7.4 - (dx * 0.6 + dy * 0.8) * 0.4 + (soft(dx + 40, dy + 40, 4, 122) - 0.5) * 1.6, 3, 12))]; return ill ? mix(w, hex('#6a6070'), 0.45) : w; }); oval(o, from[0] + 0.6, from[1] + 0.6, r * 0.56, r * 0.54, 0, (d, u, v, dx, dy) => (d > 0.88 ? OLIGO[0] : OLIGO[Math.round(clamp(3 + (soft(dx + 40, dy + 40, 3, 123) - 0.5) * 4 - dy * 0.12, 1, 6))]));
  }
  if (state === 'bare') { const [x, y] = [262, 124]; oval(other, x, y, 11, 9.6, 0.3, (d, u, v, dx, dy) => (d > 0.92 ? RED[2] : mix(RED[8], FAT[9], 0.4 + (soft(dx + 40, dy + 40, 4, 124) - 0.5) * 0.9))); for (const [a, b] of [[-5, -2], [0, -5], [4, -3], [5, 2], [-3, 4], [1, 5]]) orb(other, x + a, y + b, 1.7, FAT); oval(other, x - 1, y + 0.5, 3.6, 2.8, 0.5, (d) => (d > 0.8 ? RED[0] : RED[3])); } // a scavenger cell full of old myelin
  // sodium channels crowd at the gaps, and at the start of the axon
  for (const [n, s] of NODES.entries()) { const [x0, y0] = AXON.at(s); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const x = Math.floor(x0 + i), y = Math.floor(y0 + j), k = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && Math.hypot(i, j) < 7 && NEAR.d[k] < 7 && Math.abs(NEAR.s[k] - s) < 5) own[k] = n ? ID.node : ID.hillock; } for (const u of [-2.4, 0, 2.4]) { const [x, y, dx, dy] = AXON.at(s + u); for (const e of [-1, 1]) { orb(none, x - dy * e * 3.6, y + dx * e * 3.6, 1.35, GATE); if (state === 'block') orb(none, x - dy * e * 5.8, y + dx * e * 5.8, 1.5, DRUG); } } }
  // the cell body on top
  const b = as('soma'), k = as('nucleus'), h = as('hillock');
  for (let s = 0; s < 14; s += 0.4) { const [x, y, dx, dy] = AXON.at(s), r = 7.4 - s * 0.24; for (let w = -r; w <= r; w += 0.4) h(x - dy * w, y + dx * w, CELL[Math.round(clamp(7 - (w / r) * 2.4, 2, 11))]); }
  for (let y = Y - 24; y <= Y + 24; y++) for (let x = X - 25; x <= X + 25; x++) { const d = bodyAt(x + 0.5, y + 0.5); if (d < 1) b(x, y, d > 0.95 && x < X + 12 ? CELL[2] : tone(CELL, 7.6 - ((x - X) * 0.6 + (y - Y) * 0.8) * 0.17 + (soft(x, y, 4, 125) - 0.5) * 2.6, x, y)); }
  oval(k, X - 1, Y - 1, 9.6, 9, 0, (d, u, v, dx, dy) => (d > 0.88 ? CORE[1] : d > 0.78 ? CORE[9] : tone(CORE, 5.4 - (dx + dy) * 0.16 + (soft(dx + 40, dy + 40, 4, 126) - 0.5) * 3.4, dx | 0, dy | 0))); orb(k, X + 1, Y, 2.7, CELL);
  // the round window
  const [wx, wy, wr] = WIN, [cx, cy] = AXON.at(lerp(...sheath(2), 0.2)), stripped = state === 'bare', far = Math.hypot(wx - cx, wy - cy); for (let s = 5; s < far - wr; s += 0.5) if (Math.floor(s / 3) % 2) none(lerp(cx, wx, s / far), lerp(cy, wy, s / far), hex('#a8c0e8'), 0.8);
  oval(m, wx, wy, wr, wr, 0, (d, u, v, dx, dy) => { const r = d * wr, a = Math.atan2(dy, dx); if (r > wr - 1.4) return hex('#a8c0e8'); if (r > 20) return NIGHT[5]; if (r < 8.6) { const f = Math.hypot(turn((dx + 40) / 4) * 4 - 2, turn((dy + 40) / 4) * 4 - 2); return f < 0.8 ? CELL[11] : tone(CELL, 6.4 - (dx + dy) * 0.14, dx | 0, dy | 0); } if (r < 9.6) return CELL[1]; if (stripped) return noise(Math.floor(a * 4), Math.floor(r / 3), 127) > 0.86 && r < 18 ? FAT[6] : NIGHT[4]; const ring = turn((r - 9.6) / 2.6 + a / TAU); return ring < 0.3 ? FAT[3] : FAT[Math.round(clamp(9.6 - (dx + dy) * 0.08, 7, 12))]; });
  const made = { c, own }; kept.set(state, made); return made;
}

// ---- moving ------------------------------------------------------------------------------------------------------------------------------------------------
const ALSO = { soma: ['nucleus', 'hillock'], myelin: ['node'] }, SHADE = hex('#0a0f1e');
const CELLS = Array.from({ length: 5 }, (_, j) => j / 5);
export function draw({ sec = 0, state = 'well', pick = null } = {}) {
  const { c: base, own } = still(state), c = new Canvas(W, H); c.data.set(base.data);
  const p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || k <= 0) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  for (const j of CELLS) { const [x, y, dx, dy] = VESSEL.at(turn(j + sec / 22) * VESSEL.len); disc(p, x, y, 8, 0.5, Math.atan2(dy, dx)); }
  for (const [j, l] of [...TREE.entries()].filter(([, l]) => l[3] < 3)) { const u = turn(sec / 3.2 + j * 0.37 + l[3] * 0.3), q = curve(l[0]), [x, y] = q.at((1 - u) * q.len); glow(p, x, y, 5, HOT, 0.42 * Math.sin(u * Math.PI)); } // what comes in from other neurons
  for (const [n, s] of STARTS.entries()) {
    const age = turn((sec - s) / LOOP) * LOOP, a = trip(age, state, n); if (!a || a.k <= 0) continue;
    if (a.s > AXON.len) { for (const l of ENDS) { const [x, y] = l.at(((a.s - AXON.len) / 26) * l.len); glow(p, x, y, 11, HOT, 0.7 * a.k); orb(p, x, y, 1.6, GATE, a.k); } continue; }
    const [x, y] = AXON.at(a.s); glow(p, x, y, 8 + 8 * a.k, HOT, 0.75 * a.k); for (let d = 0; d < 13; d++) { const [i, j, dx, dy] = AXON.at(a.s - d); if (a.s - d < 0) break; for (let o = -2.4; o <= 2.4; o += 0.6) p(i - dy * o, j + dx * o, d < 4 ? WHITE : LIT, a.k * (1 - d / 13) * 0.9); }
  }
  const beat = Math.max(0, ...STARTS.map((s) => 1 - Math.abs(turn((sec - s + 0.5) / LOOP) * LOOP - 0.5) / 0.5)); glow(p, X, Y, 24, HOT, 0.3 * beat);
  if (pick) { const on = new Set([pick, ...(ALSO[pick] ?? [])].map((n) => ID[n])); for (let i = 0; i < W * H; i++) if (!on.has(own[i])) c.data[i] = mix(c.data[i], SHADE, 0.6); } return c;
}
const where = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= W || y >= H ? null : NAMES[still('well').own[y * W + x]]; };
export const hit = around(where, 9);
const on = (s) => AXON.at(s).slice(0, 2).map(Math.round);
export const parts = { dendrite: TREE[0][0][2].map(Math.round), soma: [X - 14, Y + 8], nucleus: [X, Y], hillock: on(12), myelin: on(lerp(...sheath(2), 0.5)), node: on(NODES[2]), terminal: ENDS[1].at(ENDS[1].len).slice(0, 2).map(Math.round), oligo: [214, 144], astro: [STARX, STARY], capillary: VESSEL.at(76).slice(0, 2).map(Math.round) };
