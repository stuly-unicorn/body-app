// Level 3: how the small intestine loses and saves water. Left a cell from a villus, which absorbs. Right a cell from a crypt, which secretes. Gut above, blood below.
//
//   draw({ sec, state, pick }) -> Canvas, W x H.   state: null normal, 'cholera', or 'ors' (cholera, and the person drinks oral rehydration solution)
//   parts: { id: [x, y] }, hit(x, y).   FLOW[state]  how many dots of each kind are under way: chloride and water out, sodium and water in
//
// Real physiology: in the crypt cell NKCC1 brings one sodium, one potassium and two chloride in from the blood side, and CFTR lets the chloride out into the gut. Sodium and water follow
// between the cells. Cholera toxin locks a G protein, adenylyl cyclase makes cAMP without end, CFTR stays open, and in the villus cell NHE3 is held back. SGLT1 does not care about cAMP:
// it still takes sodium with glucose, and water follows. That is why a drink with sugar and salt works. The two cells are drawn side by side; in life the crypt lies deeper. Not to scale.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, tone, pen, orb, oval, disc, sugar, clamp, lerp, TAU, SEED, PUMP, KA } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const W = 332, H = 360;
const FOOT = 288, MID = 166, TOPS = [112, 134], CAP = 310, WALL = 5; // where the cells stand, the gap between them, their upper edges, the capillary, and how thick a membrane is
const CELL = shades('#3c1230', '#5e2244', '#86405c', '#a85c70', '#c87e84', '#e4a49c'), CRYPT = shades('#2c1440', '#4a2860', '#6e4680', '#94689c', '#b88cb4', '#dcb8d0'), RIM = shades('#4a1630', '#8a3450', '#c4607a', '#ec9a9c', '#ffc9ba', '#ffe9dc');
const LUMEN = shades('#100612', '#1e0c1e', '#321628', '#4a2432', '#683a3c', '#84523e'), WET = shades('#081424', '#102844', '#1c4468', '#2c648c', '#4688ac', '#74b0c8'), PLASMA = shades('#5a1420', '#7e2430', '#a43c40', '#c45c54', '#e08a74'), BEAN = shades('#4a1c04', '#94420c', '#d8782a', '#ffae5c', '#ffe2b0');
const NA = shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4'), WATER = shades('#0c3a78', '#1c70c0', '#50b8f8', '#a4e0ff', '#f0fbff'), CL = shades('#0a4a3c', '#14866c', '#3cdca8', '#a0ffdc', '#f0fffa'), PINK = shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa');
const DOOR = shades('#1a2a7a', '#3450c4', '#5c80f4', '#a4bcff', '#e8f0ff'), SWAP = shades('#5a2a04', '#a8580c', '#f0943c', '#ffc88c', '#fff0d8'), GATE = shades('#0c4434', '#1c7c5c', '#40bc8c', '#98ecc8', '#ecfff6'), TRIO = shades('#4a0a3c', '#90246c', '#d850a4', '#f8a0d0', '#ffe4f4'), MAKER = shades('#3a1478', '#6434b8', '#9464ec', '#c8a8ff', '#f4ecff'), TOXIN = shades('#5a0808', '#a81c14', '#f04c34', '#ff9c80', '#ffe4d8'), GERM = shades('#1c2a08', '#46600e', '#7c981e', '#b0c84a', '#e4f09c');
export const FLOW = { null: { chloride: 4, out: 4, nhe: 7, sglt: 2, in: 12, camp: 3 }, cholera: { chloride: 18, out: 22, nhe: 0, sglt: 0, in: 0, camp: 24 }, ors: { chloride: 18, out: 22, nhe: 0, sglt: 7, in: 13, camp: 24 } };
const AT = { nhe: [52, TOPS[0]], sglt: [112, TOPS[0]], cftr: [250, TOPS[1]], pumps: [[62, FOOT], [220, FOOT]], glut: [116, FOOT], nkcc: [290, FOOT], maker: [184, 238], maker2: [146, 222] };
const gap = (y) => MID + Math.sin(y / 17) * 2.2, topAt = (x) => (x < MID ? TOPS[0] : TOPS[1]);

// microvilli: long ones on the villus cell, short and few on the crypt cell. None where a transporter stands, so that it can be seen
const HAIRS = Array.from({ length: 34 }, (_, i) => ({ i, x: 4 + i * 10 + (noise(i, 1, 7) - 0.5) * 2 })).filter(({ x }) => Math.abs(x - MID) > 5 && [AT.nhe, AT.sglt, AT.cftr].every(([a]) => Math.abs(a - x) > 11)).map((h) => ({ ...h, foot: topAt(h.x), tall: h.x < MID ? 44 * (0.9 + 0.16 * noise(h.i, 2, 7)) : 13 * (0.8 + 0.4 * noise(h.i, 2, 7)) }));
const kept = new Map();
function still(state) {
  if (kept.has(state)) return kept.get(state); const c = new Canvas(W, H), p = pen(c), sick = state !== null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const right = x >= gap(y), top = topAt(right ? MID + 1 : 0), wall = Math.abs(x - gap(y)); let v;
    if (y < top) { v = tone(LUMEN, 4 + (soft(x + y * 0.5, y * 1.6, 46, 34) - 0.5) * 6 + (soft(x, y, 13, 35) - 0.5) * 1.6 + y / 90, x, y); if (sick) v = mix(v, tone(WET, 5 + (soft(x + y, y * 1.5, 38, 36) - 0.5) * 6 + y / 70, x, y), 0.72); }
    else if (y < FOOT) {
      const list = right ? CRYPT : CELL; v = tone(list, 6.2 - (y - top) / 90 + (soft(x, y, 9, 37) - 0.5) * 2.4 + (soft(x, y, 3, 38) - 0.5) * 1.2, x, y);
      if (wall < 2) v = LUMEN[2]; else if (wall < 4) v = RIM[wall < 3 ? 9 : 5]; if (y < top + WALL && wall >= 2) v = RIM[Math.round(clamp(11 - (y - top) * 1.4, 4, 12))]; else if (y < top + 13 && !right && wall >= 4) v = mix(v, RIM[9], Math.abs(Math.sin(x * 0.9 + y * 1.7)) > 0.66 ? 0.5 : 0.1); if (y > FOOT - WALL && wall >= 2) v = RIM[Math.round(clamp(6 + (y - FOOT + WALL), 4, 11))];
    } else if (y < FOOT + 6) v = tone(RIM, 9.2 + Math.sin(x * 0.4 + y) * 1.2 - (y - FOOT) * 0.4, x, y); // the thin sheet the cells stand on
    else if (y < CAP) v = tone(CELL, 4.2 + (soft(x, y * 1.4, 7, 39) - 0.5) * 5, x, y);
    else { const d = y - CAP; v = d < 4 ? tone(RIM, 8.4 - d * 1.5 - (turn((x + 12) / 58) < 0.06 ? 5 : 0), x, y) : tone(PLASMA, 5.6 + (soft(x, y, 12, 40) - 0.5) * 2 - d * 0.02, x, y); }
    c.data[y * W + x] = v;
  }
  // the crypt cell starts lower, so the side of the villus cell shows above it
  for (let y = TOPS[0]; y < TOPS[1]; y++) { const x0 = Math.floor(gap(y)); for (let o = 0; o < 4; o++) p(x0 - o, y, RIM[[11, 9, 7, 5][o]]); }
  for (let j = 0; j < 4; j++) { const y = TOPS[1] + 5 + j * 5, x = gap(y); for (let i = -5; i <= 5; i++) { p(x + i, y, DOOR[Math.abs(i) > 3 ? 5 : 9]); p(x + i, y + 1, DOOR[3]); } } // the tight junction
  oval(p, 96, 226, 34, 20, 0.05, nucleus); oval(p, 272, 228, 30, 20, -0.06, nucleus);
  for (const [x, y, a] of [[34, 200, 1.2], [36, 254, -0.2], [142, 254, 0.5], [146, 186, 1.3], [24, 168, 0.4], [312, 186, 1.2], [214, 262, 0.2], [264, 266, -0.2], [208, 196, 1]]) bean(p, x, y, a);
  for (const h of HAIRS) { const r = 3.7, tip = h.foot - h.tall + r; for (let y = Math.floor(tip - r - 2); y <= h.foot; y++) { const hw = y < tip ? Math.sqrt(Math.max(0, r * r - (tip - y) ** 2)) : r + clamp((y - h.foot + 5) / 5) * 1.6; for (let x = Math.floor(h.x - hw - 2); x <= h.x + hw + 2; x++) { const o = x + 0.5 - h.x, a = Math.abs(o); if (a <= hw) p(x, y, a > hw - 1.1 ? RIM[o < 0 ? 12 : 7] : a < 1 && y % 3 ? RIM[6] : RIM[Math.round(clamp(9.6 - (o / r) * 1.6, 4, 12))]); else if (a <= hw + 1.6 && noise(x, y, h.i) > 0.5) p(x, y, RIM[11], 0.35); } } }
  kept.set(state, c); return c;
}
function nucleus(d, u, v, dx, dy) { return d > 0.93 ? SEED[2] : d > 0.85 ? SEED[8] : Math.hypot(dx - 8, dy + 3) < 5.6 ? SEED[2] : SEED[Math.round(clamp(6.4 - (dx * 0.4 + dy) * 0.11 + (soft(dx + 60, dy + 60, 5, 42) - 0.5) * 4, 2, 11))]; }
function bean(p, x, y, a) { oval(p, x, y, 12, 6.2, a, (d, u, v, dx, dy) => (d > 0.86 ? BEAN[2] : d > 0.72 ? BEAN[9] : Math.abs(Math.sin(u * 7.5)) > 0.72 && Math.abs(v) < 0.62 ? BEAN[10] : BEAN[Math.round(clamp(5 - (dx * 0.4 + dy) * 0.25, 2, 8))])); }
// a protein in a membrane: two halves with a way through. open: how wide, in pixels
function door(p, [x0, y0], col, open, wide = 8, high = 11) { for (let j = -high; j <= high; j++) for (let i = -wide - 3; i <= wide + 3; i++) { const slit = open * (0.75 + 0.35 * Math.abs(j / high)), a = Math.abs(i), r = Math.hypot(Math.max(0, a - slit) / wide, j / high); if (a > slit && r <= 1) p(x0 + i, y0 + 2 + j, r > 0.86 || a < slit + 1 ? col[r > 0.86 ? 2 : 11] : col[Math.round(clamp(8 - (i + j) * 0.24, 3, 11))]); } }
const way = (pts, u) => { let len = 0; const l = pts.slice(1).map((q, i) => { const d = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); len += d; return d; }); let s = clamp(u) * len, i = 0; while (i < l.length - 1 && s > l[i]) s -= l[i++]; const k = clamp(s / l[i]); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; };

function where(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return null; const near = ([a, b], r = 13) => Math.hypot(a - x, b + 2 - y) < r;
  if (near(AT.nhe)) return 'nhe'; if (near(AT.sglt)) return 'sglt'; if (near(AT.cftr, 14)) return 'cftr'; if (near(AT.nkcc)) return 'nkcc'; if (AT.pumps.some((q) => near(q))) return 'pump'; if (near(AT.maker, 15) || near(AT.maker2, 13)) return 'maker';
  if (Math.abs(x - gap(y)) < 7 && y >= TOPS[1] && y < TOPS[1] + 24) return 'junction'; if (y >= CAP) return 'blood'; if (y < (x < MID ? TOPS[0] - 46 : TOPS[1] - 16)) return 'lumen'; return null;
}
const dim = dimmer(W, H, where); export const hit = around(where, 8);
export const parts = { lumen: [236, 40], nhe: AT.nhe, sglt: AT.sglt, junction: [MID, TOPS[1] + 12], cftr: AT.cftr, maker: AT.maker, nkcc: AT.nkcc, pump: AT.pumps[1], blood: [150, 340] };

export function draw({ sec = 0, state = null, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(state).data); const p = pen(c), f = FLOW[state], sick = state !== null, fade = (u, a = 9) => clamp(u * a) * clamp((1 - u) * a);
  for (let j = 0; j < 7; j++) { const u = turn(j / 7 + sec / 26); disc((x, y, v, k) => { if (y > CAP + 4) p(x, y, v, k); }, u * (W + 40) - 20, 338 + Math.sin(u * 15) * 5, 13, 0.6, 0.3 + Math.sin(sec * 0.4 + j) * 0.4); }
  // cAMP spreads through both cells
  for (let j = 0; j < f.camp; j++) { const u = turn(j * 0.618034 + sec / 9), left = sick && j % 3 === 0, a = noise(j, 1, 61), b = noise(j, 2, 61), to = left ? [lerp(26, 130, a), lerp(136, 176, b)] : [lerp(216, 296, a), lerp(156, 196, b)], from = left ? [134, 216] : [196, 234]; if (left && Math.hypot((to[0] - 96) / 40, (to[1] - 226) / 26) < 1) continue; const x = lerp(from[0], to[0], smooth(u)) + Math.sin(sec + j) * 1.5, y = lerp(from[1], to[1], smooth(u)) + Math.cos(sec * 0.8 + j) * 1.5; orb(p, x, y, 1.9, MAKER, fade(u, 7)); }
  // the proteins
  door(p, AT.nhe, SWAP, sick ? 0.6 : 2.6); door(p, AT.sglt, DOOR, f.sglt ? 3.2 : 1); door(p, AT.cftr, GATE, sick ? 4.6 : 2, 9, 12); door(p, AT.nkcc, TRIO, 3); door(p, AT.glut, KA, 2.4, 6, 9);
  if (sick) for (let i = -6; i <= 6; i++) for (const e of [0, 1]) { p(AT.nhe[0] + i, AT.nhe[1] - 16 + e, TOXIN[e ? 5 : 8]); } // a bar over NHE3: held back
  for (const [k, [x, y]] of AT.pumps.entries()) { door(p, [x, y], PUMP, 2.4 + Math.sin(sec * 1.4 + k * 2) * 1, 9, 11); const u = turn(sec / 3.2 + k * 0.4); if (u < 0.5) for (const e of [-1, 0, 1]) orb(p, x + e * lerp(2, 6, u * 2), lerp(y - 6, CAP + 12, u * 2) + Math.abs(e) * 2, 2, NA, fade(u * 2, 6)); else for (const e of [-1, 1]) orb(p, x + e * 3, lerp(CAP + 8, y - 14, (u - 0.5) * 2), 2, KA, fade((u - 0.5) * 2, 6)); }
  // adenylyl cyclase with its G protein, on the inner side of the lower membrane
  for (const [[x, y], e] of [[AT.maker, 1], [AT.maker2, -1]]) { for (const [j, r] of [[-4, 6.4], [7, 5.8]]) orb(p, x - 7 * e, y + j, r, MAKER); orb(p, x + 5 * e, y + 3, 5.2, sick ? TOXIN : SEED); } // red: the toxin has locked the G protein
  // what gets absorbed on the left: sodium for hydrogen, sodium with glucose, and water with both
  const base = [[96, CAP + 26]];
  for (let j = 0; j < f.nhe; j++) { const u = turn(j / f.nhe + sec / 10), [x, y] = way([[30 + 40 * noise(j, 3, 62), 28], [AT.nhe[0], 88], [AT.nhe[0], 132], [44, 200], [58, 262], [AT.pumps[0][0], FOOT + 6], [50, 334]], u); orb(p, x, y, 2.2, NA, fade(u)); if (j % 2) { const v = turn(u * 1 + 0.5), [hx, hy] = way([[62, 168], [AT.nhe[0], 130], [AT.nhe[0], 92], [40, 50]], v); orb(p, hx, hy, 1.4, SWAP, fade(v, 6)); } }
  for (let j = 0; j < f.sglt; j++) { const u = turn(j / f.sglt + sec / 11), [x, y] = way([[80 + 60 * noise(j, 4, 62), 20], [AT.sglt[0], 86], [AT.sglt[0], 130], [126, 204], [132, 262], [AT.glut[0], FOOT + 4], [126, 336]], u); sugar(p, x, y, fade(u), 1, PINK); if (u < 0.45) for (const e of [0, 1]) orb(p, x + 6 + e * 4, y - 4 - e * 3, 1.9, NA, fade(u)); }
  for (let j = 0; j < f.in; j++) { const u = turn(j * 0.618034 + sec / 10), a = noise(j, 5, 62), lane = j % 2 ? lerp(74, 90, a) : lerp(134, 150, a), [x, y] = way([[lane - 20 + 40 * a, 18], [lane, 74], [lane, 128], [j % 2 ? 54 : 133, 222], [lane, FOOT], [lane + 8, 338]], u); orb(p, x, y, 2.4, WATER, fade(u)); }
  if (state === 'ors') { for (let j = 0; j < 7; j++) { const u = turn(j / 7 + sec / 30), x = u * (W + 20) - 10, y = 16 + 46 * noise(j, 6, 62) + Math.sin(sec * 0.6 + j) * 3; sugar(p, x, y, 0.95, 1, PINK); orb(p, x + 9, y - 4, 2.1, NA); orb(p, x + 12, y + 2, 2.1, NA); } }
  // what is lost on the right: chloride through the cell, sodium and water between the cells
  for (let j = 0; j < f.chloride; j++) { const u = turn(j / f.chloride + sec / 11), end = 190 + 130 * noise(j, 7, 62), [x, y] = way([[300 - 24 * noise(j, 8, 62), 336], [AT.nkcc[0], FOOT + 14], [AT.nkcc[0], FOOT - 14], [312, 222], [262, 176], [AT.cftr[0], TOPS[1] + 16], [AT.cftr[0], TOPS[1] - 16], [end, 60], [end + 10, 14]], u); orb(p, x, y, 2.3, CL, fade(u)); if (u < 0.24 && j % 2 === 0) { orb(p, x - 5, y + 3, 1.9, NA, fade(u)); orb(p, x + 5, y + 3, 1.9, KA, fade(u)); } }
  for (let j = 0; j < f.out; j++) { const u = turn(j * 0.618034 + sec / 10), end = 160 + 150 * noise(j, 9, 62), s = (noise(j, 10, 62) - 0.5) * 1.6, [x, y] = way([[150 + 40 * noise(j, 11, 62), 338], [MID, FOOT + 4], [MID, 230], [MID, 150], [MID + 5, 118], [end, 64], [end + 8, 10]], u), k = y < FOOT && y > TOPS[1] ? gap(y) - MID : 0; orb(p, x + k + s, y, y < FOOT + 4 && y > TOPS[1] - 4 ? 1.9 : 2.5, j % 4 === 3 ? NA : WATER, fade(u)); }
  if (sick) { // the bacteria stay in the gut. Their toxin, five parts in a ring and one in the middle, holds on to the cells
    for (const [n, x0, y0] of [[0, 206, 34], [1, 40, 30], [2, 290, 58]]) { const x = x0 + Math.sin(sec * 0.35 + n * 2) * 7, y = y0 + Math.cos(sec * 0.3 + n) * 4; for (let i = -8; i <= 8; i++) orb(p, x + i, y + (i / 8) ** 2 * 5, 3.3, GERM); for (let i = 1; i < 16; i++) { p(x + 10 + i, y + 5 + Math.sin(i * 0.6 - sec * 2) * 2, GERM[8]); } }
    for (const [x, y] of [[212, TOPS[1] - 18], [292, TOPS[1] - 18], [86, 56]]) { for (let a = 0; a < 5; a++) orb(p, x + Math.cos(a * TAU / 5 + 0.3) * 4, y + Math.sin(a * TAU / 5 + 0.3) * 2.6 + 2, 2.1, TOXIN); orb(p, x, y - 1, 2.4, GERM); }
  }
  return dim(c, pick, 0);
}
