// Level 3: the wall of the filter. Blood above, the three layers of the barrier, and the space of Bowman's capsule below.
//
//   draw({ sec, drug, pick }) -> Canvas, W x H.   drug: null, 'nsaid' or 'ace'.   hit(x, y, drug), spots(drug) -> { id: [x, y] }
//   bores(drug)  how wide the vessel in (afferent) and the vessel out (efferent) are, in pixels from the middle
//
// Real anatomy: endothelium with open pores (fenestrae), the basement membrane, and the feet of the podocytes, which interlock with those of their neighbors. The slits
// between them are bridged by the slit diaphragm. Water and small solutes pass, blood cells and nearly all albumin stay. Not to scale: the pores and slits are drawn large.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, oval, disc, clamp, lerp, RED, SEED } from '../micro-kit.js';
import { NA, WATER } from './nephron.js';

export const W = 296, H = 304;
const MID = 60, TOP = 112, EN = 13, GBM = [128, 146], FEET = [149, 174], STEP = 26, SLIT = 8, L = 62, RR = 234; // heights of the layers, and where the narrow vessels end
const PLASMA = shades('#5a1420', '#7e2430', '#a43c40', '#c45c54', '#e08a74'), LINING = shades('#5a2030', '#94404a', '#cc6c64', '#f0a088', '#ffd8c0'), BASE = shades('#5a4a18', '#8c7830', '#bca650', '#e0d084', '#fff6c8');
const SPACE = shades('#12343c', '#1c4a52', '#2c666c', '#44868a', '#68a8a8'), POD = [shades('#2c1450', '#50308c', '#7c58bc', '#ac8ce0', '#dcc8ff'), shades('#1c2458', '#38488c', '#5c74bc', '#90a8e0', '#ccdcff')], MUSCLE = shades('#3c1420', '#6c2834', '#9c4848', '#c87468', '#eaa890');
export const ALB = shades('#5a4a3a', '#a08a6c', '#d8c4a0', '#f4e8cc', '#ffffff');
export const bores = (drug) => ({ in: drug === 'nsaid' ? 15 : 27, out: drug === 'ace' ? 27 : 17 });
export const RATE = { null: 26, nsaid: 15, ace: 15 }; // how many drops are under way

const half = (x, b) => { const wide = TOP - MID; return x < L ? lerp(b.in, wide, smooth((x - 34) / (L - 34))) : x > RR ? lerp(b.out, wide, smooth((262 - x) / (262 - RR))) : wide; };
const foot = (x) => { const n = Math.floor(x / STEP), f = x - n * STEP; return { n, f, slit: f < SLIT }; }, pore = (x) => { const f = turn((x + 9) / 19) * 19; return f < 6; };
const kept = new Map();
function still(drug, pick) {
  const key = `${drug}${pick}`; if (kept.has(key)) return kept.get(key); const c = new Canvas(W, H), b = bores(drug), set = (id, x, y, v) => { const i = y * W + x; c.data[i] = pick && pick !== id ? mix(v, hex('#0c1220'), 0.58) : v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = half(x, b), d = Math.abs(y + 0.5 - MID), end = x < 48 ? 'afferent' : x > 248 ? 'efferent' : 'blood', bar = x >= 40 && x < 256 && y > MID; let id = 'space', v = tone(SPACE, 4 + (soft(x, y, 30, 3) - 0.5) * 4 - (y - 180) / 90, x, y);
    if (d < h) { id = end; v = tone(PLASMA, 6.4 - (d / h) ** 2 * 2.2 + (soft(x * 0.7, y, 12, 4) - 0.5) * 2, x, y); }
    else if (d < h + EN && !(bar && x >= L - 4 && x <= RR + 4 && y >= TOP - 1)) { id = end === 'blood' ? 'endo' : end; const o = d - h; v = o < 3 ? tone(LINING, 9 - o, x, y) : end === 'blood' && y < MID ? tone(LINING, 5 + (soft(x, y, 6, 5) - 0.5) * 2, x, y) : turn((x + (o > 8 ? 7 : 0)) / 14) < 0.12 ? MUSCLE[2] : tone(MUSCLE, 8 - o * 0.32, x, y); }
    if (x >= L - 4 && x <= RR + 4) {
      if (y >= TOP - 1 && y < TOP + EN) { id = 'endo'; const f = turn((x + 9) / 19) * 19, edge = f < 7.4 || f > 17.6, o = y - TOP; v = pore(x) ? tone(PLASMA, 5.2 - o * 0.12, x, y) : edge || o < 1 || o > EN - 2 ? LINING[10] : tone(LINING, 7.4 - o * 0.24 + (soft(x, y, 5, 6) - 0.5) * 1.6, x, y); }
      else if (y >= TOP + EN && y < GBM[1] + 2) { id = 'gbm'; const o = (y - GBM[0]) / (GBM[1] - GBM[0]); v = tone(BASE, 8.4 - Math.abs(o - 0.5) * 7 + Math.sin(x * 0.9 + soft(x, y, 9, 7) * 9 + y * 0.9) * 0.6, x, y); }
      else if (y >= GBM[1] + 2 && y <= FEET[1]) { const { n, f, slit } = foot(x), low = (y - FEET[0]) / (FEET[1] - FEET[0]), e = Math.min(f - SLIT, STEP - 1 - f), round = clamp((3 - e) / 3) ** 2 * 5; id = 'feet';
        if (slit || y < FEET[0] + round - 1 || y > FEET[1] - round) { id = slit ? 'slit' : 'space'; if (slit && (y === 157 || y === 158)) { v = hex(y === 157 ? '#fff4b0' : '#c8a83c'); if ((f | 0) === 4) v = SPACE[2]; } }
        else v = e < 1 || y < FEET[0] + round + 0.6 || y > FEET[1] - round - 1 ? POD[n & 1][10] : tone(POD[n & 1], 8 - low * 3 - (f - SLIT) * 0.1 + (soft(x, y, 5, 8) - 0.5), x, y); }
    }
    set(id, x, y, v);
  }
  // two podocytes, each holding every second foot
  const p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; set('feet', x, y, k < 1 ? mix(c.data[y * W + x], v, k) : v); };
  const arm = (n, bx, by) => { const x0 = n * STEP + SLIT + (STEP - SLIT) / 2, col = POD[n & 1]; for (let j = 0; j <= 1; j += 0.004) { const y = lerp(FEET[1] - 3, by, j), x = lerp(x0, bx, smooth(j ** 1.4)), r = 3.2 + 5 * j ** 2; for (let o = -r; o <= r; o += 0.5) p(x + o, y, Math.abs(o) > r - 1 ? col[2] : col[Math.round(clamp(7 - (o / r) * 2.6, 1, 11))]); } };
  for (const n of [3, 5, 7]) arm(n, 214, 236); for (const n of [2, 4, 6, 8]) arm(n, n === 8 ? 304 : 92, n === 8 ? 226 : 240) /* the last one belongs to the next cell */;
  for (const [x, y, k] of [[214, 252, 1], [90, 256, 0]]) { oval(p, x, y, 40, 25, k ? 0.08 : -0.08, (d, u, v, dx, dy) => (d > 0.95 ? POD[k][1] : d > 0.9 ? POD[k][9] : POD[k][Math.round(clamp(6.6 - (dx * 0.4 + dy) * 0.11 + (soft(dx + 60, dy + 60, 6, 9) - 0.5) * 2, 2, 11))])); oval(p, x + 4, y + 2, 15, 13, 0, (d, u, v, dx, dy) => (d > 0.9 ? SEED[1] : SEED[Math.round(clamp(6 - (dx + dy) * 0.14 + (soft(dx + 40, dy + 40, 5, 10) - 0.5) * 4, 2, 11))])); }
  kept.set(key, c); if (kept.size > 14) kept.delete(kept.keys().next().value); return c;
}

const PORES = Array.from({ length: W }, (_, x) => x).filter((x) => x > L + 4 && x < RR - 4 && pore(x) && Math.abs(turn((x + 9) / 19) * 19 - 3) < 0.5), SLITS = [3, 4, 5, 6, 7, 8].map((n) => n * STEP + SLIT / 2);
export function draw({ sec = 0, drug = null, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(drug, pick).data); const p = pen(c), b = bores(drug), dim = (id) => (!pick || pick === id ? 1 : 0.35);
  for (let j = 0; j < 9; j++) { const u = turn(j / 9 + sec / 16), x = u * 340 - 22, y = MID - 8 + (noise(j, 1, 21) - 0.5) * 1.3 * Math.min(half(x, b), 30) * 1; disc(p, x, y, 8.5, 0.66, 0.4 + Math.sin(sec * 0.5 + j) * 0.5, dim('blood')); }
  for (let j = 0; j < 8; j++) { const u = turn(j / 8 + 0.06 + sec / 19), x = u * 330 - 16, h = half(x, b); oval((X, Y, v) => p(X, Y, v, dim('blood')), x, MID + Math.min(h - 7, 26 + 14 * noise(j, 2, 22) + Math.sin(sec * 0.8 + j * 2) * 3), 6, 3.8, 0.3 + j, (d, u2, v2, dx, dy) => (d > 0.84 ? ALB[2] : ALB[Math.round(clamp(8.4 - (dx + dy) * 0.7, 4, 12))])); } // albumin stays in the blood
  const n = RATE[drug]; for (let j = 0; j < n; j++) {
    const u = turn(j * 0.618034 + sec / 7), col = j % 4 === 3 ? NA : WATER, a = PORES[(j * 5) % PORES.length], s = SLITS.reduce((m, q) => (Math.abs(q - a) < Math.abs(m - a) ? q : m)), way = [[a - 20, 88], [a, TOP - 2], [a, TOP + EN + 2], [s, GBM[1] + 1], [s, FEET[1] + 3], [s + (noise(j, 3, 23) - 0.5) * 16, 214]], t = u * 5, i = Math.min(4, Math.floor(t)), k = t - i;
    orb(p, lerp(way[i][0], way[i + 1][0], k), lerp(way[i][1], way[i + 1][1], k), 2.3, col, clamp(u * 8) * clamp((1 - u) * 6) * (pick ? 0.75 : 1));
  }
  return c;
}
export const parts = { afferent: [18, MID], efferent: [278, MID], blood: [148, 44], endo: [167, 118], gbm: [120, 137], slit: [6 * STEP + 4, 158], feet: [214, 252], space: [150, 288] };
export const spots = () => parts;
export function hit(x, y) {
  if (y < TOP - 1) return x < 48 ? 'afferent' : x > 248 ? 'efferent' : 'blood'; if (x < L - 4 || x > RR + 4) return y > 190 ? 'space' : x < L ? 'afferent' : 'efferent';
  if (y < TOP + EN) return 'endo'; if (y < GBM[1] + 2) return 'gbm'; if (y <= FEET[1] + 4) return foot(x).slit || foot(x).f > STEP - 3 || foot(x).f < SLIT + 3 ? 'slit' : 'feet'; return Math.hypot((x - 214) / 44, (y - 252) / 32) < 1 || Math.hypot((x - 90) / 44, (y - 256) / 32) < 1 ? 'feet' : 'space';
}
