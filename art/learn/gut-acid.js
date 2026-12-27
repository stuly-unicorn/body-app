// Level 3: how the stomach makes acid. A parietal cell in a gland of the stomach wall, between a mucous neck cell above and a chief cell below. Left the gland, right the blood.
//
//   draw({ sec, drug, pick }) -> Canvas, W x H.   drug: null, 'ppi' (proton pump inhibitor) or 'h2' (H2 blocker)
//   parts: { id: [x, y] }, hit(x, y).   WORK[drug]  how many of the PUMPS pumps give off acid
//
// Real anatomy and physiology: the cell folds its upper membrane deep into itself (canaliculi). There the H+/K+-ATPase trades hydrogen for potassium with ATP from many mitochondria. Pumps that are
// not needed wait in small vesicles. Bicarbonate leaves toward the blood. Three signals start the pumps: acetylcholine, gastrin and, most of all, histamine from the ECL cell beside it.
// Omeprazole and its relatives bind to the working pumps for good; an H2 blocker only takes the histamine signal away. Not to scale, and the numbers show the direction, not measured values.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, tone, pen, orb, oval, disc, tube, curve, field, clamp, lerp, TAU, SEED, KA } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const W = 332, H = 352; // not as high as the others on purpose: this place is not deeper inside them, so there is no lens between them
const PINK = shades('#4a1430', '#80304c', '#b45c6c', '#d88a88', '#f4b8a8', '#ffe4d4'), CHIEF = shades('#1c1444', '#382c74', '#5c4c9c', '#8474bc', '#b0a4d8', '#dcd4f0'), NECK = shades('#2c2440', '#544868', '#84789c', '#b0a4c0', '#d8cee0', '#f6f0f8'), MUCIN = shades('#1c4a5a', '#3a8494', '#6cc0c8', '#a8e6e6', '#e4ffff');
const CAVE = shades('#1c1004', '#38240a', '#5c3c10', '#84581c', '#ac7c30', '#d0a454'), RIM = shades('#4a1630', '#8a3450', '#c4607a', '#ec9a9c', '#ffc9ba', '#ffe9dc'), LOOSE = shades('#2c1028', '#4c2440', '#704058', '#945c6c', '#b87c80'), PLASMA = shades('#5a1420', '#7e2430', '#a43c40', '#c45c54', '#e08a74'), BEAN = shades('#4a1c04', '#94420c', '#d8782a', '#ffae5c', '#ffe2b0');
const ACID = shades('#7a3400', '#c86408', '#ffa424', '#ffd878', '#fffbe0'), PUMP = shades('#0a4a44', '#128478', '#26c4ac', '#7cf0d8', '#e0fff8'), GRAY = shades('#2c2c34', '#50505c', '#787886', '#a0a0ac', '#ccccd4'), DRUG = shades('#5a0808', '#a81c14', '#f04c34', '#ff9c80', '#ffe4d8'), BASE = shades('#0c2c6a', '#1c58b4', '#4490f0', '#98c8ff', '#eaf4ff');
const HIST = shades('#4a0a5a', '#8c249c', '#d058d8', '#f0a4f4', '#ffe8ff'), GASTRIN = shades('#4a3a04', '#94780c', '#dcc02c', '#f8ec84', '#ffffe0'), ACH = shades('#0c4434', '#1c7c5c', '#40bc8c', '#98ecc8', '#ecfff6'), NERVE = shades('#4a3c14', '#8c7430', '#ccb058', '#f0dc94', '#fffbe0'), ECL = shades('#143044', '#24546c', '#3c8098', '#6cb0c0', '#a8dce0'), GRAIN = shades('#1c1444', '#4c3c94', '#8474d4', '#bcb0f4', '#f0ecff');

// ---- the shape ---------------------------------------------------------------------------------------------------------------------------------------
const side = (y) => 46 + Math.sin(y / 23) * 2.5, top = (x) => lerp(108, 40, smooth((x - 40) / 130)) + Math.sin(x / 19) * 1.6, low = (x) => lerp(186, 254, smooth((x - 40) / 130)) + Math.sin(x / 17 + 1) * 1.6; // the edge toward the gland, and the upper and lower edge of the parietal cell
const ECLAT = [272, 202], back = (y) => 247 + 47 * smooth(1.6 * (1 - Math.abs(y - ECLAT[1]) / 72)), RIGHT = 242, VESSEL = 302; // the sheet behind the cells bends around the ECL cell
const LINES = [[[36, 147], [74, 146], [104, 140], [128, 118], [158, 92], [196, 84]], [[96, 142], [124, 156], [142, 184], [172, 206], [202, 204]], [[124, 122], [116, 98], [128, 78]], [[136, 174], [118, 196], [96, 196]]].map(curve), HALF = 8.5;
const CANAL = (() => { const d = new Float32Array(W * H).fill(1e9); for (const l of LINES) { const f = field(l, W, H, 22); for (let i = 0; i < d.length; i++) d[i] = Math.min(d[i], f.d[i]); } return d; })(), canal = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 1e9 : CANAL[Math.floor(y) * W + Math.floor(x)]);
export const WORK = { null: 14, ppi: 2, h2: 6 };
// where the pumps sit: along the walls of the canals, never inside another branch
const SEATS = []; for (const [n, l] of LINES.entries()) for (let s = n ? 16 : 40, k = 0; s < l.len - 2; s += 21, k++) { const [x, y, dx, dy] = l.at(s), e = k % 2 ? 1 : -1, px = x - dy * e * (HALF + 1.5), py = y + dx * e * (HALF + 1.5); if (canal(px, py) > HALF - 0.6) SEATS.push({ x: px, y: py, nx: dy * e, ny: -dx * e, l: n, s }); }
const ORDER = SEATS.map((q, i) => ({ q, r: noise(i, 5, 71) })).sort((a, b) => a.r - b.r).map(({ q }) => q).slice(0, WORK.null); export const PUMPS = ORDER.length;
const CORE = [206, 146], DOORS = { nerve: [RIGHT, 76], gastrin: [RIGHT, 122], h2: [RIGHT, 196] };

const kept = new Map();
function still(drug) {
  if (kept.has(drug)) return kept.get(drug); const c = new Canvas(W, H), p = pen(c), calm = drug === 'ppi' ? 1 : drug === 'h2' ? 0.6 : 0;
  const cave = CAVE.map((v, i) => mix(v, shades('#120c1c', '#241a34', '#3c2e50', '#5a4a70', '#7e6c90', '#a898b4')[i], calm * 0.8)); // less acid, less yellow
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = side(y), b = back(y), t = top(x), u = low(x), d = CANAL[y * W + x]; let v;
    if (x < s) { v = tone(cave, 5 + (soft(x * 1.4, y * 0.7, 18, 11) - 0.5) * 5 + (soft(x, y, 7, 12) - 0.5) * 1.4 - (s - x) / 40, x, y); if (s - x < 5 && y < t) v = mix(v, MUCIN[8], 0.3); }
    else if (x < RIGHT) {
      const up = y < t, down = y > u, seam = Math.min(Math.abs(y - t), Math.abs(y - u)), edge = Math.min(x - s, RIGHT - x);
      if (up) v = tone(NECK, 6.6 - (x - s) / 60 + (soft(x, y, 8, 13) - 0.5) * 2.4, x, y); else if (down) { v = tone(CHIEF, 6 + (soft(x, y, 8, 14) - 0.5) * 2.2, x, y); if (x > 150 + (soft(x, y, 10, 23) - 0.5) * 44) v = Math.sin(y * 1.1 + Math.sin(x / 9) * 1.6 + soft(x, y, 13, 15) * 4) > 0.25 ? CHIEF[4] : mix(v, CHIEF[8], 0.35); } // the folded membranes at the foot of the chief cell make enzymes
      else if (d < HALF) v = tone(cave, 5.4 - (d / HALF) * 1.4 + (soft(x, y, 9, 16) - 0.5) * 3, x, y); else if (d < HALF + 1.2) v = RIM[11]; else if (d < HALF + 2.4) v = RIM[7]; else if (d < HALF + 3.4) v = RIM[3];
      else v = tone(PINK, 6.4 + (soft(x, y, 9, 17) - 0.5) * 2.6 + (soft(x, y, 3, 18) - 0.5) * 1.4 - (y - 60) / 130, x, y);
      if (seam < 1.1 && !(d < HALF)) v = LOOSE[1]; else if (seam < 2.6 && d > HALF + 2) v = up ? NECK[9] : down ? CHIEF[9] : RIM[9];
      if (edge < 3 && d >= HALF) v = RIM[Math.round(clamp(11 - edge * 1.6, 4, 12))];
    } else if (x < b) v = tone(LOOSE, 4.4 + (soft(x, y, 5, 19) - 0.5) * 4, x, y); else if (x < b + 4) v = RIM[[10, 11, 8, 5][Math.min(3, Math.floor(x - b))]]; // the thin sheet under all cells
    else if (x < VESSEL) v = tone(LOOSE, 6 + (soft(x, y * 1.5, 7, 20) - 0.5) * 5 + Math.sin(y * 0.4 + x * 0.3) * 0.8, x, y);
    else { const o = x - VESSEL; v = o < 3 ? tone(RIM, 8.6 - o * 1.7 - (turn(y / 46) < 0.07 ? 5 : 0), x, y) : tone(PLASMA, 5.6 + (soft(x, y, 11, 21) - 0.5) * 2, x, y); }
    c.data[y * W + x] = v;
  }
  // short microvilli in the canals
  for (const l of LINES) for (let s = 4; s < l.len; s += 5) { const [x, y, dx, dy] = l.at(s); for (const e of [-1, 1]) if (canal(x - dy * e * (HALF + 1), y + dx * e * (HALF + 1)) > HALF - 0.4) for (let o = HALF; o > HALF - 3.6; o -= 0.5) p(x - dy * e * o, y + dx * e * o, RIM[o > HALF - 1 ? 8 : 10]); }
  for (let y = 12; y < H; y += 6) { const x = side(y); if (Math.abs(y - 147) > 12) for (let o = 0; o < 4; o++) p(x - o, y, RIM[o > 2 ? 11 : 9]); }
  const core = (x0, y0, rx, ry, a) => oval(p, x0, y0, rx, ry, a, (d, u, v, dx, dy) => (d > 0.92 ? SEED[2] : d > 0.84 ? SEED[8] : Math.hypot(dx - 5, dy + 3) < 4.4 ? SEED[2] : SEED[Math.round(clamp(6.4 - (dx * 0.4 + dy) * 0.12 + (soft(dx + 60, dy + 60, 5, 42) - 0.5) * 4, 2, 11))]));
  core(...CORE, 22, 19, 0.1); core(196, 304, 24, 17, 0); core(212, 14, 22, 13, 0);
  const free = (x, y, r) => x > side(y) + r && x < RIGHT - r && y > top(x) + r && y < low(x) - r && canal(x, y) > HALF + 3 + r && Math.hypot((x - CORE[0]) / (24 + r), (y - CORE[1]) / (21 + r)) > 1, taken = [];
  for (let n = 0; n < 3000 && taken.length < 17; n++) { const x = lerp(56, 236, noise(n, 1, 31)), y = lerp(48, 246, noise(n, 2, 31)); if (free(x, y, 7) && taken.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.4) > 21)) { taken.push([x, y]); oval(p, x, y, 10.5, 5.8, noise(n, 3, 31) * 3, (d, u, v, dx, dy) => (d > 0.86 ? BEAN[2] : d > 0.72 ? BEAN[9] : Math.abs(Math.sin(u * 7)) > 0.72 && Math.abs(v) < 0.62 ? BEAN[10] : BEAN[Math.round(clamp(5 - (dx * 0.4 + dy) * 0.25, 2, 8))])); } } // very many mitochondria
  const rest = drug === 'h2' ? 34 : 12; for (let n = 0, k = 0; n < 4000 && k < rest; n++) { const x = lerp(56, 236, noise(n, 4, 32)), y = lerp(48, 246, noise(n, 5, 32)); if (free(x, y, 1.5) && canal(x, y) < HALF + 24 && taken.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) > 12)) { taken.push([x, y]); k++; oval(p, x, y, 5, 3.2, noise(n, 6, 32) * 3, (d) => (d > 0.72 ? RIM[10] : d > 0.45 ? RIM[4] : PUMP[7])); } } // vesicles with pumps that wait
  for (let n = 0, k = 0; n < 900 && k < 26; n++) { const x = lerp(54, 142, noise(n, 7, 33)), y = lerp(214, 344, noise(n, 8, 33)); if (y > low(x) + 9 && taken.every(([a, b]) => Math.hypot(a - x, b - y) > 11)) { taken.push([x, y]); k++; orb(p, x, y, 4.6, GRAIN); } } // the chief cell is full of pepsinogen
  for (let n = 0, k = 0; n < 900 && k < 22; n++) { const x = lerp(54, 168, noise(n, 9, 34)), y = lerp(4, 96, noise(n, 10, 34)); if (y < top(x) - 8 && taken.every(([a, b]) => Math.hypot(a - x, b - y) > 11)) { taken.push([x, y]); k++; orb(p, x, y, 4.8, MUCIN); } }
  // the ECL cell, and the end of a nerve fiber
  oval(p, ...ECLAT, 19, 27, 0, (d, u, v, dx, dy) => (d > 0.95 ? ECL[1] : d > 0.88 ? ECL[10] : ECL[Math.round(clamp(6.6 - (dx * 0.5 + dy) * 0.12 + (soft(dx + 40, dy + 40, 6, 22) - 0.5) * 2.4, 3, 10))])); core(276, 211, 10, 9, 0); for (let n = 0; n < 15; n++) { const a = noise(n, 1, 35) * TAU, r = 0.45 + 0.4 * noise(n, 2, 35), x = ECLAT[0] + Math.cos(a) * 17 * r, y = ECLAT[1] + Math.sin(a) * 25 * r; if (Math.hypot(x - 276, y - 211) > 12) { orb(p, x, y, 2.4, HIST); } }
  tube(p, Array.from({ length: 24 }, (_, i) => [299 - i * 1.3 + Math.sin(i / 3) * 1.5, i * 3 - 4]), 3.2, NERVE); for (const [x, y, r] of [[291, 22, 5.4], [279, 48, 5.8], [268, 72, 8.6]]) orb(p, x, y, r, NERVE); for (let n = 0; n < 9; n++) orb(p, 264 + 9 * noise(n, 1, 36), 66 + 12 * noise(n, 2, 36), 1.6, ACH);
  kept.set(drug, c); return c;
}

function where(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return null; if (ORDER.some((q) => Math.hypot(q.x - x, q.y - y) < 6)) return 'pump'; if (Math.hypot(DOORS.h2[0] - x, DOORS.h2[1] - y) < 10) return 'h2'; if (Math.hypot((x - ECLAT[0]) / 20, (y - ECLAT[1]) / 28) < 1) return 'ecl';
  if (x >= VESSEL) return 'blood'; if (Math.hypot(x - 268, y - 72) < 12 || (y < 74 && x > 255 && Math.abs(x - (299 - (y + 4) * 0.433)) < 8)) return 'nerve'; if (x < side(y)) return 'acid'; if (x >= RIGHT || y < top(x)) return null; if (y > low(x)) return 'chief'; return canal(x, y) < HALF + 2 ? 'canal' : 'parietal';
}
const dim = dimmer(W, H, where); export const hit = around(where, 8);
const clear = LINES[0].at(62), P1 = ORDER.find((q) => q.x > 140 && q.y < 110) ?? ORDER[0];
export const parts = { acid: [24, 90], canal: [clear[0], clear[1]], pump: [P1.x, P1.y], parietal: CORE, chief: [104, 300], h2: DOORS.h2, ecl: [274, 212], nerve: [268, 72], blood: [318, 250] };

export function draw({ sec = 0, drug = null, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(drug).data); const p = pen(c), fade = (u, a = 8) => clamp(u * a) * clamp((1 - u) * a), work = WORK[drug];
  for (let j = 0; j < 6; j++) { const u = turn(j / 6 + sec / 24); disc((x, y, v, k) => { if (x > VESSEL + 3) p(x, y, v, k); }, 320 + Math.sin(u * 14) * 2, H + 16 - u * (H + 32), 12, 0.62, 1.2 + Math.sin(sec * 0.4 + j) * 0.4); }
  // the pumps, and the acid they make: hydrogen out, potassium in
  for (const [i, q] of ORDER.entries()) {
    const on = i < work, shut = drug === 'ppi' && !on; if (drug === 'h2' && !on) continue; const col = shut ? GRAY : PUMP, a = Math.atan2(q.ny, q.nx);
    oval(p, q.x, q.y, 6, 5.2, a, (d, u, v) => (Math.abs(v) < 0.22 && !shut ? col[1] : d > 0.84 ? col[2] : col[Math.round(clamp(8 - u * 2 - v * 2.4, 3, 12))])); if (shut) { orb(p, q.x + q.nx * 3, q.y + q.ny * 3, 2.8, DRUG); continue; }
    for (const k of [0, 0.5]) { const u = turn(i * 0.618034 + k + sec / 9), line = LINES[q.l], join = [0, 72, 104, 116][q.l], legs = 0.16; let x, y; // through the canal to the gland, then up
      if (u < legs) { x = lerp(q.x, q.x + q.nx * HALF, u / legs); y = lerp(q.y, q.y + q.ny * HALF, u / legs); } else { const from = q.s, run = from + (q.l ? (q.l === 3 ? 150 : join) : 0) + 60; let s = ((u - legs) / (1 - legs)) * run, l = line, at = from - s; if (at < 0 && q.l) { let rest = -at; if (q.l === 3) { at = 58 - rest; l = LINES[1]; if (at < 0) { rest = -at; l = LINES[0]; at = 62 - rest; } } else { l = LINES[0]; at = (q.l === 2 ? 94 : 62) - rest; } } if (at >= 0) [x, y] = l.at(at); else { x = 36 - 14 * noise(i, 2, 37) + Math.sin(at / 9) * 3; y = 147 + at * 1.6; } x += Math.sin(s / 7 + i) * 2.4; y += Math.cos(s / 8 + i) * 2.4; }
      orb(p, x, y, 2, ACID, fade(u)); }
    const v = turn(i * 0.37 + sec / 4), away = lerp(HALF - 1, -8, v); orb(p, q.x + q.nx * away - q.ny * 2, q.y + q.ny * away + q.nx * 2, 1.5, KA, fade(v, 5) * 0.9);
  }
  // acid that is already in the gland, and what the chief cell adds
  for (let j = 0; j < Math.round(work * 1.6) + 1; j++) { const u = turn(j * 0.618034 + sec / 30); orb(p, 8 + 32 * noise(j, 3, 37) + Math.sin(sec * 0.5 + j) * 2, H - u * (H + 10), 2, ACID, fade(u, 14)); }
  for (let j = 0; j < 5; j++) { const u = turn(j / 5 + sec / 22), x = lerp(52, 14 + 18 * noise(j, 4, 37), smooth(u * 3)), y = lerp(250 + 80 * noise(j, 5, 37), -10, u); orb(p, x, y, 3, GRAIN, fade(u, 12)); }
  // bicarbonate leaves at the back, one for every hydrogen
  for (let j = 0; j < work; j++) { const u = turn(j * 0.618034 + sec / 10), y = lerp(142, 160, noise(j, 6, 37)); orb(p, lerp(230, 318, u), y + (u > 0.7 ? (u - 0.7) * -70 : 0) + Math.sin(u * 8 + j) * 2, 2.1, BASE, fade(u)); }
  // the three signals and their receptors
  for (const [id, col] of [['nerve', ACH], ['gastrin', GASTRIN], ['h2', HIST]]) { const [x, y] = DOORS[id]; for (let j = -7; j <= 7; j++) for (let i = -5; i <= 6; i++) { const cup = i > 1 && Math.abs(j) < (i - 1) * 1.1, r = Math.hypot(i / 6.4, j / 7.6); if (r <= 1 && !cup) p(x + i, y + j, r > 0.84 ? col[2] : col[Math.round(clamp(8 - (i + j) * 0.34, 3, 12))]); } }
  for (let j = 0; j < 4; j++) { const u = turn(j / 4 + sec / 7); orb(p, lerp(262, 247, u), lerp(74, 76, u) + Math.sin(j * 2 + u * 5) * 2.4, 1.7, ACH, fade(u, 5)); }
  for (let j = 0; j < 6; j++) { const u = turn(j / 6 + sec / 14), to = j % 2 ? [286, 180] : [249, 122], y = lerp(j % 2 ? 128 : 96, to[1], smooth(u)), x = lerp(320, to[0], smooth(u)); for (const e of [-2, 2]) orb(p, x + e, y, 1.9, GASTRIN, fade(u, 6)); }
  const stop = drug === 'h2'; for (let j = 0; j < 6; j++) { const u = turn(j / 6 + sec / 7), x = stop ? lerp(258, 249, Math.sin(u * Math.PI)) : lerp(260, 246, u), y = lerp(202 - 14 * noise(j, 7, 37), stop ? 184 + 26 * noise(j, 8, 37) : 196, u); orb(p, x, y, 1.9, HIST, fade(u, 5)); }
  if (stop) { orb(p, DOORS.h2[0] + 5, DOORS.h2[1], 3.8, DRUG); for (let j = 0; j < 4; j++) { const u = turn(j / 4 + sec / 16); orb(p, lerp(322, 262, u), lerp(262, 236, u), 2.6, DRUG, fade(u, 6)); } }
  if (drug === 'ppi') for (let j = 0; j < 5; j++) { const u = turn(j / 5 + sec / 15); orb(p, lerp(322, 214, u), lerp(286, 222, u) + Math.sin(u * 6 + j) * 3, 2.6, DRUG, fade(u, 6)); }
  return dim(c, pick, 0);
}
