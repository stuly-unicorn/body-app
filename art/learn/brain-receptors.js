// Level 3: one neuron listens to two synapses. On the left a glutamate synapse with AMPA and NMDA receptors, on the right a GABA synapse with GABA-A receptors.
//
//   draw({ sec, mode, pick }) -> Canvas, W x H.   mode: null (a weak signal), 'strong' (many signals at once) or 'benzo' (a weak signal with a benzodiazepine)
//   hit(x, y) -> id or null.   parts: { id: [x, y] }.   openings(mode) -> when the GABA-A channels are open, [from, to] in parts of the loop.   flow(mode) -> how many ions of each kind come in
//
// With a weak signal glutamate opens AMPA receptors, sodium flows in, and magnesium still plugs the NMDA receptors. A strong signal lifts the voltage so much that magnesium
// leaves, and calcium follows. A benzodiazepine makes the GABA-A channels open more often, not longer. Not to scale: the receptors are drawn far too large, and one stands for many.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn, glow } from '../gut-kit.js';
import { shades, smooth, tone, pen, orb, oval, clamp, lerp } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const W = 332, H = 296; const LOOP = 12, FACE = 178, FLOOR = 128, SKIN = 13; // the surface of the next cell, the underside of the two endings, and how thick the membrane is drawn
const A = shades('#1c2c5c', '#345090', '#5c80c4', '#90b0e4', '#cce0fc', '#f4faff'), V = shades('#2a2058', '#4c3c90', '#7864c0', '#a898e0', '#dcd4fa', '#f8f4ff'), B = shades('#3c1c44', '#68386c', '#985c94', '#c48cb8', '#ecc4dc', '#fff0f8'), G = shades('#143428', '#28604a', '#48906e', '#80c09c', '#c4ecd0', '#f0fff4'), OUT = shades('#0a1020', '#121b32', '#1c2946', '#2a3a5c', '#3c5074');
const SAC = shades('#4a3c14', '#8c7428', '#ccb050', '#f0dc94', '#fffae0'), GLU = shades('#7a2008', '#cc4c1c', '#ff8848', '#ffbc90', '#fff0e4'), GABA = shades('#241878', '#4c3cc0', '#8474f0', '#b8acff', '#eeeaff'), CA = shades('#205a50', '#3c9c88', '#7ce0c8', '#b8f8e8', '#ffffff'), NA = shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4'), CL = shades('#2c5a10', '#549c24', '#90dc50', '#c4f49c', '#f8ffec');
const MG = shades('#5a5a68', '#9a9aac', '#d4d4e0', '#f0f0f8', '#ffffff'), DRUG = shades('#083c54', '#1478a0', '#3cc4ec', '#9ce8ff', '#f0fcff'), AMPA = shades('#5a2408', '#a04c18', '#d87c34', '#f4b070', '#ffe4c4'), NMDA = shades('#5a0c30', '#a01c58', '#dc4484', '#f88cb4', '#ffe0ec'), GA = shades('#1c1858', '#4038a0', '#6c64dc', '#a8a4f8', '#e8e8ff');
const BEAN = shades('#4a1c10', '#8c3c1c', '#c86c34', '#f0a45c', '#ffe0b0');

// ---- shapes: above 0 is inside, in pixels from the edge ----------------------------------------------------------------------------------------------------
const sup = (x, y, cx, cy, rx, ry, n = 3) => (1 - (Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n) ** (1 / n)) * Math.min(rx, ry);
const L = 88, R = 256, left = (x, y) => Math.max(sup(x, y, L, 80, 72, FLOOR - 80), y < 60 ? 13 - Math.abs(x - L - 8 + y * 0.12) : -9), right = (x, y) => Math.max(sup(x, y, R, 80, 62, FLOOR - 80), y < 60 ? 12 - Math.abs(x - R + 10 - y * 0.16) : -9);
const face = (x) => FACE + 12 * smooth((Math.abs(x - 172) < 26 ? 1 - Math.abs(x - 172) / 26 : 0)) + (x < 14 ? (14 - x) * 0.5 : 0) + (x > 320 ? (x - 320) * 0.5 : 0), next = (x, y) => y - face(x);
const glia = (x, y) => { const mid = 178 + Math.sin(y / 17) * 2, wide = y < 40 ? 20 - y * 0.2 : y < 128 ? 10.5 : y < 152 ? 10.5 - (y - 128) * 0.1 : 8 - (y - 152) * 0.6; return wide - Math.abs(x - mid) - (left(x, y) > -3 || right(x, y) > -3 ? 9 : 0); };
const DOORS = [[52, 'ampa'], [88, 'nmda'], [124, 'ampa'], [228, 'gaba'], [280, 'gaba']], GATES = [[70, FLOOR - 1], [106, FLOOR - 1], [246, FLOOR - 1]], TAKE = [172, 134], GAT = [212, 118];
const STORE = [...[[38, 74], [54, 58], [58, 90], [76, 74], [78, 48], [94, 92], [102, 62], [120, 80], [136, 64], [126, 100], [40, 96]].map((q) => [...q, 0]), ...[[214, 76], [230, 58], [234, 92], [252, 74], [276, 56], [274, 90], [290, 72], [300, 94]].map((q) => [...q, 1])], DOCK = [[88, 0], [124, 0], [52, 0], [226, 1], [272, 1]];
const STILL = (() => { const c = new Canvas(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const a = left(x, y), b = right(x, y), n = next(x, y), g = glia(x, y), grain = (soft(x, y, 9, 81) - 0.5) * 1.8 + (soft(x, y, 4, 82) - 0.5) * 0.9; let v;
  const skin = (list, d) => (d < 1.3 || (d >= 3.9 && d < 5.2) ? list[10] : d < 3.9 ? list[(x + (d | 0)) % 2 ? 5 : 6] : null); // a membrane has two layers
  if (a > 0) v = skin(A, a) ?? tone(A, 4.2 + grain - clamp((a - 5) / 40) - (y > FLOOR - 13 && Math.abs(x - L) < 48 ? 1.2 : 0), x, y); else if (b > 0) v = skin(V, b) ?? tone(V, 4 + grain - clamp((b - 5) / 40) - (y > FLOOR - 13 && Math.abs(x - R) < 40 ? 1.2 : 0), x, y);
  else if (n > 0) { const o = n; v = o < 1.6 || (o > SKIN - 2 && o < SKIN) ? B[10] : o < 4.4 || (o > SKIN - 4.6 && o < SKIN) ? B[8] : o < SKIN ? (x % 3 === 0 ? B[4] : B[6]) : tone(B, (Math.abs(x - 172) > 42 && o < SKIN + 9 ? 2.2 : 3.8) + grain - (y - 200) / 90, x, y); }
  else if (g > 0) v = g < 1.6 ? G[9] : tone(G, 5 + grain, x, y); else v = tone(OUT, 4.4 + (soft(x, y, 30, 83) - 0.5) * 3.4 + (y > FLOOR && y < FACE ? 0.8 : 0), x, y);
  c.data[y * W + x] = v;
} const p = pen(c); // threads of the skeleton and a few organelles inside the next cell
  for (let k = 0; k < 9; k++) for (let i = 0; i < 70; i++) { const x = 12 + k * 38 + Math.sin(i / 14 + k) * 9 + i * 0.3, y = 208 + i * 1.25; if (next(x, y) > SKIN + 8) p(x, y, B[7], 0.28); }
  for (const [x, y, a, s] of [[166, 232, 0.5, 1.15], [40, 264, -0.3, 1.1], [300, 262, 0.35, 1.1], [66, 38, 0, 0], [122, 46, 0.1, 0.8], [250, 49, -0.1, 0.75]]) if (s) oval(p, x, y, 13 * s, 6.6 * s, a, (d, u, v, dx, dy) => (d > 0.86 ? BEAN[2] : d > 0.72 ? BEAN[9] : Math.abs(Math.sin(u * 7.5)) > 0.72 && Math.abs(v) < 0.62 ? BEAN[10] : BEAN[Math.round(clamp(5 - (dx * 0.4 + dy) * 0.25, 2, 8))]));
  return c; })();

// ---- the course of one loop, in parts of 1 -------------------------------------------------------------------------------------------------------------------
const OPEN = 0.075, spread = (n, a, b) => Array.from({ length: n }, (_, i) => { const s = lerp(a, b, n > 1 ? i / (n - 1) : 0.5); return [s, s + OPEN]; });
export const openings = (mode) => spread(mode === 'benzo' ? 5 : 2, 0.36, 0.76);
const RUSH = { sodium: (m) => (m === 'strong' ? 9 : 3), calcium: (m) => (m === 'strong' ? 8 : 0), chloride: (m) => 3 * openings(m).length };
export const flow = (mode) => ({ sodium: 2 * RUSH.sodium(mode), calcium: RUSH.calcium(mode), chloride: 2 * RUSH.chloride(mode) });
const part = (u, a, b) => clamp((u - a) / (b - a)), near = (u, a, b, soft = 0.03) => smooth(part(u, a, a + soft)) * (1 - smooth(part(u, b - soft, b)));
const gapOf = (kind, u, mode) => (kind === 'ampa' ? 3.2 * near(u, 0.32, mode === 'strong' ? 0.68 : 0.52) : kind === 'nmda' ? 1.6 + 2 * (mode === 'strong' ? near(u, 0.4, 0.78) : 0) : 3.2 * Math.max(0, ...openings(mode).map(([a, b]) => near(u, a - 0.02, b + 0.02, 0.02))));

// a receptor cut in half: two walls with a head outside, a waist in the membrane, and the way through between them
function door(p, x, col, gap, kind) {
  const y0 = FACE - 13, y1 = FACE + SKIN + 6;
  for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), wide = t < 0.42 ? 12.5 - Math.abs(t - 0.2) * 9 : t < 0.5 ? 9 : 8 + (t - 0.5) * 4, mouth = gap + (t < 0.34 ? (0.34 - t) * 15 : t > 0.8 ? (t - 0.8) * 8 : 0);
    for (let i = -13; i <= 13; i++) { const o = Math.abs(i), end = wide - o; if (o < mouth) { if (o <= mouth && y > FACE) p(x + i, y, OUT[3]); continue; } if (end < 0) continue; const v = end < 1 || o - mouth < 1 || y === y0 || y === y1 ? 2 : 7.6 - i * 0.24 - (t - 0.3) * 2 + (soft(x + i, y, 3, 84) - 0.5) * 1.6; p(x + i, y, col[Math.round(clamp(v, 1, 12))]); } }
  for (const e of [-1, 1]) orb(p, x + e * 8.4, FACE - 9, 2.2, kind === 'gaba' ? GABA : GLU, 0.35); // where the transmitter binds
}
export function draw({ sec = 0, mode = null, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(STILL.data); const p = pen(c), u = turn(sec / LOOP), strong = mode === 'strong';
  const warm = near(u, 0.34, 0.86, 0.12) * (strong ? 0.42 : 0.13), cold = near(u, 0.36, 0.92, 0.1) * (mode === 'benzo' ? 0.42 : 0.16); // the voltage of the next cell: warm is less negative, cold is more negative
  for (let y = FACE; y < H; y++) for (let x = 0; x < W; x++) if (next(x, y) > SKIN) { const i = y * W + x, a = clamp(1.25 - Math.hypot(x - L, (y - 190) * 1.1) / 125), b = clamp(1.25 - Math.hypot(x - R, (y - 190) * 1.1) / 115); c.data[i] = mix(mix(c.data[i], hex('#ffb050'), warm * a), hex('#3870e8'), cold * b); }
  if (u < 0.14) for (const y0 of [lerp(-24, 118, u / 0.14)]) for (let y = 0; y < 126; y++) for (let x = 14; x < 320; x++) { const d = Math.abs(y - y0); if (d < 15) { const a = Math.max(left(x, y), right(x, y)); if (a > 0) p(x, y, hex('#fff0a8'), (1 - d / 15) * (a < 5 ? 0.75 : 0.28)); } }
  const sac = (x, y, r, t) => { orb(p, x, y, r, SAC); for (const [a, b] of [[-2, -1.4], [2, -0.4], [0, 2.4], [0.4, -3]]) orb(p, x + (a * r) / 6.4, y + (b * r) / 6.4, 1.2, t); };
  for (const [i, [x, y, k]] of STORE.entries()) sac(x + Math.sin(sec * 0.6 + i) * 1.1, y + Math.cos(sec * 0.5 + i * 2) * 1.1, 6.4, k ? GABA : GLU);
  for (const [x, y] of GATES) for (let j = -7; j <= 6; j++) for (const e of [-1, 1]) for (let i = 1; i < 5; i++) if (Math.hypot(i / 5.2, j / 7.4) < 1) p(x + e * (i + near(u, 0.12, 0.26) * 1.2), y - 2 + j, CA[Math.round(clamp(7 - (e * i + j) * 0.35, 3, 10))]); // calcium channels of the endings
  for (const [n, [x]] of GATES.entries()) for (let j = 0; j < 4; j++) { const v = part(u, 0.12 + j * 0.025, 0.25 + j * 0.025); if (v > 0 && v < 1) orb(p, x + (noise(n, j, 8) - 0.5) * 18 * v, lerp(FLOOR + 14, FLOOR - 20, v), 1.9, CA, clamp(v * 6) * clamp((1 - v) * 5)); }
  const busy = DOCK.filter(([, k], n) => k || strong || n === 0);
  for (const [n, [x, k]] of busy.entries()) { const late = n * 0.01, down = smooth(part(u, 0.18 + late, 0.25 + late)), open = part(u, 0.26 + late, 0.36 + late), back = part(u, 0.88, 0.98); if (open < 1) sac(x, lerp(106, FLOOR - 9, down) + open * 5, 6.8 * (1 - open * 0.6), k ? GABA : GLU); else if (back > 0) sac(x, lerp(94, 106, back), 6.8 * back, k ? GABA : GLU); }
  for (const [x, kind] of DOORS) door(p, x, { ampa: AMPA, nmda: NMDA, gaba: GA }[kind], gapOf(kind, u, mode), kind);
  { const away = strong ? smooth(part(u, 0.38, 0.45)) * (1 - smooth(part(u, 0.8, 0.88))) : 0; orb(p, 88 - away * 20, FACE + 5 - away * 23 + Math.sin(sec) * 0.3, 3.4, MG); } // magnesium in the NMDA receptor
  if (mode === 'benzo') for (const x of [228, 280]) { glow(p, x + 13, FACE - 5, 9, DRUG[6], 0.4); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.abs(i) + Math.abs(j) < 5) p(x + 13 + i, FACE - 5 + j, DRUG[Math.round(clamp(8 - (i + j) * 0.7, 2, 12))]); }
  // transporters: glutamate goes into the astrocyte, GABA back into its own ending
  for (const [[x0, y0], a, col] of [[TAKE, 0, G], [GAT, 0.9, V]]) oval(p, x0, y0, 7, 6, a, (d, i, j, dx, dy) => (Math.abs(j) < 0.2 ? OUT[2] : d > 0.84 ? col[2] : col[Math.round(clamp(10 - (dx + dy) * 0.4, 6, 12))]));
  const from = busy.filter(([, k]) => !k), many = strong ? 26 : 10;
  for (let j = 0; j < many + 14; j++) { const right2 = j >= many, s0 = right2 ? busy.filter(([, k]) => k)[j % 2][0] : from[j % from.length][0], own = DOORS.filter(([, k]) => (k === 'gaba') === right2), to = own[(j * 5 + (j >> 2)) % own.length][0] + (noise(j, 5, 9) < 0.5 ? -8.4 : 8.4);
    const a = smooth(part(u, 0.27 + noise(j, 1, 9) * 0.05, 0.38 + noise(j, 2, 9) * 0.07)), b = smooth(part(u, (strong || right2 ? 0.74 : 0.56) + noise(j, 3, 9) * 0.06, (strong || right2 ? 0.86 : 0.72) + noise(j, 4, 9) * 0.1)), home = right2 ? [GAT[0] + 6, GAT[1] - 12] : [TAKE[0] + 8, TAKE[1] - 6]; if (a <= 0 || b >= 1) continue;
    const x1 = lerp(s0, to, a) + (noise(j, 6, 9) - 0.5) * 3, y1 = lerp(FLOOR, FACE - 11 - noise(j, 7, 9) * 5, a); orb(p, lerp(x1, home[0], b), lerp(y1, home[1], b) + Math.sin(b * Math.PI) * -6, 2, right2 ? GABA : GLU, clamp((1 - b) * 5)); }
  const ion = (x, a, long, col, seed, r = 2.1) => { const v = part(u, a, a + long); if (v > 0 && v < 1) orb(p, x + (v < 0.34 ? (noise(seed, 1, 13) - 0.5) * 18 * (0.34 - v) * 3 : (noise(seed, 2, 13) - 0.5) * 44 * (v - 0.34)), lerp(FACE - 26, FACE + 62, v), r, col, clamp(v * 7) * clamp((1 - v) * 4)); };
  for (const [n, [x, kind]] of DOORS.entries()) {
    if (kind === 'ampa') for (let j = 0; j < RUSH.sodium(mode); j++) ion(x, 0.33 + (j / RUSH.sodium(mode)) * (strong ? 0.26 : 0.12), 0.11, NA, n * 20 + j);
    if (kind === 'nmda') for (let j = 0; j < RUSH.calcium(mode); j++) ion(x, 0.46 + j * 0.028, 0.11, CA, n * 20 + j, 2.3);
    if (kind === 'gaba') for (const [k, [a]] of openings(mode).entries()) for (let j = 0; j < 3; j++) ion(x, a - 0.02 + j * 0.018, 0.1, CL, n * 40 + k * 4 + j);
  }
  return dim(c, pick, 0);
}
function where(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return null; if (GATES.some(([X, Y]) => Math.hypot(X - x, Y - 2 - y) < 8.5)) return 'calcium'; if (Math.hypot(x - GAT[0], y - GAT[1]) < 9) return 'gat'; if (Math.hypot(x - TAKE[0], y - TAKE[1]) < 8) return 'glia';
  for (const [X, kind] of DOORS) if (Math.abs(X - x) < (kind === 'gaba' ? 18 : 14) && y > FACE - 15 && y < FACE + SKIN + 8) return kind; if (left(x, y) > 0 || right(x, y) > 0) return 'vesicle'; if (next(x, y) > 0) return 'post'; return glia(x, y) > 0 ? 'glia' : null;
}
const dim = dimmer(W, H, where); export const hit = around(where, 9);
export const parts = { vesicle: [78, 74], calcium: [106, 125], ampa: [52, 176], nmda: [88, 176], gaba: [280, 176], gat: GAT, glia: [178, 80], post: [166, 250] };
