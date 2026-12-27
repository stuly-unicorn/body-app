// Inside the heart muscle: one cell on the left, its neighbor on the right, and the calcium that makes them contract.
//
//   draw({ sec, drug, pick }) -> Canvas, W x H.   drug: null, 'adrenaline', 'beta' (a beta-blocker) or 'digoxin'
//   view(map, parts)  the picture for one lesson: map gives the name of every place in that lesson, or null
//   PLAN[drug]  { beat, enter, release, short, relax }: seconds for a beat, calcium dots that come in from outside and from the store at every T-tubule, how much shorter the sarcomeres get, when the relaxing ends
//   tally(drug) what crosses each protein in one beat. As much calcium leaves the cell as came in, and the store takes back what it gave.
//
// The filaments slide: myosin and actin keep their length, only the overlap grows. The surface, a T-tubule and the store (sarcoplasmic reticulum) are drawn around the upper fibril only.
// Not to scale: the proteins and the calcium are drawn far too large. A beat is slowed down. The switch shows directions, not measured sizes.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, tone, pen, orb, oval, tube, clamp, lerp, NA, KA, SEED } from '../micro-kit.js';
import { around, dimmer } from './map.js';

export const W = 332, H = 288;
export const PLAN = { null: { beat: 3, enter: 2, release: 8, short: 0.11, relax: 0.82 }, adrenaline: { beat: 2.2, enter: 3, release: 12, short: 0.16, relax: 0.68 }, beta: { beat: 3.7, enter: 1, release: 5, short: 0.07, relax: 0.84 }, digoxin: { beat: 3.3, enter: 2, release: 11, short: 0.14, relax: 0.82 } };
export const tally = (drug) => { const { enter, release } = PLAN[drug]; return { ltype: enter, ryr: release, serca: release, ncx: enter }; };
const Z0 = 18, L = 84, MID = 144, THICK = 30, THIN = 33, SKIN = [36, 43], ONE = [114, 160], STEP = 190, TWO = [200, 246], END = Z0 + 3 * L, LOW = Z0 + 2 * L; // Z-lines at Z0 + n * L. The disc between the cells stands at END above, and at LOW below
const FLUID = shades('#0e2c38', '#164450', '#226068', '#388088', '#5ca4a6'), SAP = shades('#4a1a2c', '#6c2a3e', '#8c3e50', '#aa5866', '#c87c84'), SAP2 = shades('#40204a', '#5c3260', '#7a4a78', '#986894', '#b88cb0'), COAT = shades('#5a3a20', '#a07848', '#d8b078', '#f4dcac', '#fff8e4');
const BANDA = shades('#3c0c28', '#5e1a3a', '#80304c', '#a04c62', '#c0707c'), BANDI = shades('#6a2c40', '#924a58', '#b86c74', '#d89494', '#f0bcb4'), MYO = shades('#4c1040', '#8a2c68', '#c45490', '#ec8cb8', '#ffd0e4'), ACT = shades('#5a4a5c', '#948498', '#c8bccc', '#ece4ee', '#ffffff'), ZED = shades('#1c1030', '#3a2a58', '#5c4a84', '#8878b0', '#c0b4dc');
const SR = shades('#2c2060', '#4c3c94', '#7464c4', '#a498e8', '#d8d0ff'), STORE = shades('#1e1a48', '#2c2864', '#403a80', '#5a54a0', '#8078c0'), MITO = shades('#5a2408', '#94481a', '#c87434', '#eca460', '#ffd8a0');
const CA = shades('#7a5200', '#d09010', '#ffcc30', '#ffe880', '#fffce8'), GATE = shades('#6a2000', '#b8481a', '#f07c3c', '#ffb080', '#ffe4d0'), RYR = shades('#0c4a3c', '#148068', '#28bc98', '#78e8cc', '#dcfff4'), PUMPC = shades('#123c6c', '#2468b0', '#4c9ce8', '#98ccff', '#e4f4ff'), SWAP = shades('#4a5008', '#80881a', '#b8c038', '#e0e880', '#fafcdc'), NAK = shades('#4c1c5c', '#803c98', '#b468cc', '#dca0ec', '#f8e0ff'), JOIN = shades('#063c4c', '#107890', '#28b8d0', '#84e8f4', '#e0fdff'), HOOK = shades('#5c1010', '#a02c2c', '#dc5c54', '#ff9c90', '#ffe0d8'), LEAFY = shades('#0c4a10', '#249030', '#58d060', '#a8f4a4', '#ecffe8'), STOP = shades('#141418', '#38383f', '#66666f', '#a0a0aa', '#e8e8f0'), NIGHT = hex('#12060e'), SEAM = hex('#3c1c1c'), SPARK = hex('#ffe890');

// ---- one beat: b runs from 0 to 1 -------------------------------------------------------------------------------------------------------------------------
export const tight = (b, drug) => { const { short, relax } = PLAN[drug]; return short * smooth((b - 0.16) / 0.2) * (1 - smooth((b - 0.42) / (relax - 0.42))); }; // how much shorter the sarcomeres are now
const at = (x, s) => MID + (x - MID) * (1 - s);

function still(s) { // the picture for one amount of shortening
  const c = new Canvas(W, H), p = pen(c), k = 1 - s, X = (x) => at(x, s), half = (L / 2) * k, right = X(END), low = X(LOW);
  const fibril = (x, y, [top, end]) => {
    const n = Math.floor(((x - MID) / k + MID - Z0) / L), mid = X(Z0 + (n + 0.5) * L), d = Math.abs(x + 0.5 - mid), z = half - d, row = turn((y - top) / 15.4) * 15.4, thick = d < THICK, thin = z < THIN;
    if (z < 1.7 + (Math.floor(y / 3) % 2) * 0.9) return tone(ZED, 8 - z * 1.4, x, y); if (y < top + 1 || y > end - 1) return SAP[2];
    if (thick && row >= 6 && row < 9.6) return tone(MYO, 9.6 - (row - 6) * 1.6 - (d < 5 ? 1.4 : 0), x, y);
    if (thin && ((row >= 0.6 && row < 2.6) || (row >= 13 && row < 15))) return tone(ACT, (Math.floor(z / 3) % 2 ? 8.4 : 6) - (row > 2 && row < 14 ? 1.4 : 0), x, y);
    if (thick && d > 6) { const h = turn((THICK - d) / 5.8), up = row < 6 ? 6 - row : row - 9.6, lean = 0.32 + (up / 3.6) * (0.16 - s * 2.4); if (up > 0 && up < 3.6 && Math.abs(h - lean) < (up > 2 ? 0.27 : 0.15)) return MYO[up > 2 ? 10 : 7]; } // the myosin heads
    return tone(thick ? BANDA : BANDI, 5.4 + (soft(x, y, 5, 5) - 0.5) * 1.6, x, y);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const next = y < STEP ? x >= right : x >= low; let v; if (y < SKIN[0]) v = tone(FLUID, 5 + (soft(x, y, 22, 1) - 0.5) * 3 - (y / 36) * 1, x, y);
    else if (y < SKIN[1]) { const o = y - SKIN[0]; v = o < 2 ? COAT[10] : o > 4 ? COAT[8] : COAT[4 + (x % 3 ? 0 : 1)]; }
    else if (y >= ONE[0] && y < ONE[1]) v = fibril(x, y, ONE); else if (y >= TWO[0] && y < TWO[1]) v = fibril(x, y, TWO);
    else v = tone(next ? SAP2 : SAP, 5 + (soft(x / k, y, 9, 2) - 0.5) * 3, x, y); c.data[y * W + x] = v;
  }
  // mitochondria and the core
  const mito = (x, y, rx, ry, a) => { x = X(x); rx *= 0.5 + 0.5 * k; oval(p, x, y, rx + 1, ry + 1, a, () => MITO[0]); oval(p, x, y, rx, ry, a, (d, u, v, dx, dy) => { const fold = Math.sin(u * rx * 0.85 + Math.sin(v * 3) * 0.8); return d > 0.88 ? MITO[10] : d > 0.78 ? MITO[3] : fold > 0.35 && Math.abs(v) < 0.8 ? MITO[Math.round(clamp(8.6 - (dx * 0.05 + dy * 0.24), 4, 12))] : MITO[Math.round(clamp(4.4 - dy * 0.12, 2, 6))]; }); };
  for (const [x, y, rx, ry, a] of [[-24, 175, 30, 10, 0], [58, 174, 34, 10.4, 0.03], [143, 175, 35, 10.4, -0.03], [226, 174, 32, 10, 0.02], [318, 176, 34, 10.4, 0], [150, 268, 30, 11, 0.05], [228, 268, 32, 11, -0.05], [306, 267, 34, 11, 0.04]]) mito(x, y, rx, ry, a);
  oval(p, X(58), 269, 49, 17.5, 0, () => SEED[1]); oval(p, X(58), 269, 47.5, 16, 0, (d, u, v, dx, dy) => (d > 0.93 ? SEED[10] : SEED[Math.round(clamp(6 - (dx * 0.04 + dy * 0.2) + (soft(dx + 80, dy + 80, 6, 7) - 0.5) * 6, 2, 11))])); orb(p, X(68), 266, 5, SEED);
  // the border between the two cells: across the fibers it holds them together, along them it carries the signal
  const wallX = (x, a, z) => { for (let y = a; y < z; y++) { const w = x + Math.sin(y * 0.36) * 1.8; for (let o = -4; o <= 4; o++) p(w + o, y, Math.abs(o) < 1.1 ? SEAM : COAT[Math.abs(o) > 3 ? 4 : 9]); } for (let y = a + 6; y < z - 5; y += 13) for (let j = 0; j < 7; j++) for (const o of [-7, -6, -5, 5, 6, 7]) p(x + o + Math.sin((y + j) * 0.36) * 1.8, y + j, ZED[Math.abs(o) > 6 ? 5 : 8]); };
  wallX(right, SKIN[0], STEP + 3); wallX(low, STEP - 3, H); for (let x = Math.floor(low) - 3; x <= right + 3; x++) for (let o = -4; o <= 4; o++) p(x, STEP + o, Math.abs(o) < 1.1 ? SEAM : COAT[Math.abs(o) > 3 ? 4 : 9]);
  for (let j = 0; j < 6; j++) { const x = lerp(low, right, 0.19 + j * 0.124); for (const o of [-2.6, 2.6]) for (let y = -6; y <= 6; y += 0.5) for (let q = -1.3; q <= 1.3; q += 0.5) p(x + o * 0.75 + q, STEP + y, JOIN[Math.round(clamp(8 - q * 2 - Math.abs(y) * 0.2, 2, 11))]); for (let y = -6; y <= 6; y++) p(x, STEP + y, NIGHT); }
  // T-tubules, and the store beside each of them
  for (const n of [-1, 0, 1, 2, 3, 4]) {
    const z = X(Z0 + n * L); if (n >= 0 && n !== 3) for (let y = SKIN[0]; y < 111; y++) { const r = y < 47 ? 5 + (47 - y) * 0.45 : 5, round = y > 105 ? (y - 105) * 0.8 : 0; for (let o = -r - 3; o <= r + 3; o++) { const e = Math.abs(o) - r + round; if (e > 3) continue; p(z + o, y, e > 0 ? COAT[e > 2 ? 5 : e > 1 ? 8 : 10] : tone(FLUID, 5.4 - o * 0.3, Math.floor(z + o), y)); } }
    const a = z + 16, e = X(Z0 + (n + 1) * L) - 13, bag = (x, y) => { const dx = Math.max(Math.abs(x - (a + 8.5)) - 4.5, 0), dy = Math.max(Math.abs(y - 82) - 18, 0); return Math.hypot(dx, dy) - 4.5; };
    const pipe = (x, y) => { if (x < a + 8 || x > e) return 9; const w = Math.sin(x * 0.22) * 1.6, rung = Math.abs(turn((x - a - 24) / 17) - 0.5) * 17; return Math.min(Math.abs(y - 68 - w) - 3.4, Math.abs(y - 98 + w * 0.6) - 4, y > 66 && y < 98 ? 5.8 - rung : 9); };
    for (let y = 56; y < 108; y++) for (let x = Math.floor(a - 2); x < e + 1; x++) { const d = Math.min(bag(x + 0.5, y + 0.5), pipe(x + 0.5, y + 0.5)); if (d < 0 && !(y >= SKIN[1] && x > right - 6 && x < right + 6)) p(x, y, d > -1.7 ? tone(SR, 8.6 - (y - 80) * 0.03, x, y) : tone(STORE, 6 + (soft(x, y, 6, 8) - 0.5) * 2, x, y)); else if (d < 1) p(x, y, NIGHT, 0.5); }
  }
  return c;
}
const kept = new Map(), scene = (s) => { const key = Math.round(s * 125); if (!kept.has(key)) kept.set(key, still(key / 125)); return kept.get(key); };

// ---- proteins --------------------------------------------------------------------------------------------------------------------------------------------------
const UNITS = [0, 1, 2]; // one for every T-tubule of the left cell
const place = { ltype: [7, 84], ryr: [13.4, 84], serca: [52, 104], serca2: [35, 104], beta: [21, 38], pump: [37, 39], ncx: [57, 39] }; // from the Z-line, at rest
const spotOf = (id, u, s) => { const [dx, y] = place[id], z = at(Z0 + u * L, s); return id === 'ltype' || id === 'ryr' ? [z + dx, y] : [at(Z0 + u * L + dx, s), y]; };
const barrel = (p, x, y, w, h, col) => { for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const e = Math.max(Math.abs(i) - w, Math.abs(j) - h) > -1, corner = Math.abs(i) === w && Math.abs(j) === h; if (!corner) p(x + i, y + j, e ? col[2] : col[Math.round(clamp(8.4 - i * 0.9 - j * 0.5, 3, 12))]); } };
function proteins(p, s, b, drug) {
  const busy = (a, z) => smooth((b - a) / 0.03) * (1 - smooth((b - z) / 0.05)), gate = busy(0.07, 0.17), leak = busy(0.11, 0.27);
  for (const u of UNITS) {
    const l = spotOf('ltype', u, s), r = spotOf('ryr', u, s), n = spotOf('ncx', u, s), q = spotOf('pump', u, s), v = spotOf('beta', u, s);
    for (const j of [-13, 5]) { const o = 1 + gate * 1.6; barrel(p, l[0], l[1] + j - o - 2, 3, 2, GATE); barrel(p, l[0], l[1] + j + o + 2, 3, 2, GATE); p(l[0], l[1] + j, gate > 0.5 ? CA[8] : NIGHT); }
    for (const j of [-13, 5]) { const o = 1 + leak * 1.8; barrel(p, r[0] + 2, r[1] + j - o - 3, 3, 3, RYR); barrel(p, r[0] + 2, r[1] + j + o + 3, 3, 3, RYR); }
    for (const id of ['serca', 'serca2']) { const [x, y] = spotOf(id, u, s); barrel(p, x, y, 5, 3, PUMPC); orb(p, x, y + 4, 3.4, PUMPC); }
    barrel(p, n[0] - 3, n[1], 2, 6, SWAP); barrel(p, n[0] + 3, n[1], 2, 6, SWAP);
    barrel(p, q[0], q[1], 5, 5, NAK); orb(p, q[0], q[1] + 6, 4, NAK); if (drug === 'digoxin') { orb(p, q[0], q[1] - 7, 4.4, STOP); orb(p, q[0] - 4, q[1] - 10, 2.6, STOP); }
    for (const o of [-3, 0, 3]) barrel(p, v[0] + o, v[1] + 1, 1, 5, HOOK); for (const d of [-1, 1]) for (let j = 0; j < 5; j++) p(v[0] + d * (2 + j * 0.7), v[1] - 5 - j, HOOK[9]);
    if (drug === 'adrenaline') { orb(p, v[0], v[1] - 8, 3.4, LEAFY); orb(p, v[0] + 3, v[1] - 10.5, 1.8, LEAFY); } if (drug === 'beta') { barrel(p, v[0], v[1] - 9, 5, 3, STOP); }
  }
}
function glow(c, b, s) { // the signal runs along the surface, down the T-tubules and through the gap junctions into the next cell
  const front = (d) => { const t = b - d / 4200 - 0.01; return t < 0 ? 0 : clamp(t / 0.015) * clamp(1 - (t - 0.03) / 0.16); }, put = (x, y, k) => { x = Math.floor(x); y = Math.floor(y); if (k > 0.02 && x >= 0 && x < W && y < H) { const i = y * W + x; c.data[i] = mix(c.data[i], SPARK, k); } };
  for (let x = 0; x < W; x++) for (let y = SKIN[0] - 2; y < SKIN[1] + 1; y++) put(x, y, front(x) * (y < SKIN[0] ? 0.3 : 0.75));
  for (const u of [...UNITS, 4]) { const z = at(Z0 + u * L, s); for (let y = SKIN[1]; y < 109; y++) for (const o of [-8, -7, -6, 6, 7, 8]) put(z + o, y, front(z + y - 40) * 0.7); }
  const a = at(LOW, s), e = at(END, s); for (let x = Math.floor(a); x < e; x++) for (let y = STEP - 5; y <= STEP + 5; y++) put(x, y, front(x + 60) * 0.6); for (let y = STEP; y < H; y++) for (const o of [3, 4, 5]) put(a + o + Math.sin(y * 0.36) * 1.8, y, front(a + 90 + y - STEP) * 0.6);
}

// ---- calcium -----------------------------------------------------------------------------------------------------------------------------------------------------
const SITES = (u, j) => { const n = noise(j, u, 11), side = j % 2 ? 1 : -1, row = Math.floor(noise(j, u, 12) * 3); return [Z0 + u * L + side * (5 + n * 26), ONE[0] + 1.6 + row * 15.4]; }; // on the thin filaments, on both sides of the Z-line
const go = (keys, b) => { if (b <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (b < keys[i + 1][0]) { const u = smooth((b - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); return [lerp(keys[i][1], keys[i + 1][1], u), lerp(keys[i][2], keys[i + 1][2], u)]; } return keys.at(-1).slice(1); };
function calcium(p, b, s, sec, drug) {
  const { enter, release, relax } = PLAN[drug], X = (x) => at(x, s), end = relax;
  for (const u of UNITS) {
    const z = X(Z0 + u * L), bag = (j, w) => [z + 21 + noise(j, u, 13) * 8, 64 + noise(j, u, 14) * 36 + Math.sin(sec * 0.9 + j * 2 + w) * 1.2];
    for (let j = 0; j < Math.round(release * 0.6) + 2; j++) { const [x, y] = bag(j + 40, 1); orb(p, x, y, 1.9, CA); } // always some left in the store
    for (let j = 0; j < release; j++) {
      const [sx, sy] = SITES(u, j), go1 = 0.115 + noise(j, u, 15) * 0.11, back = lerp(0.36, end - 0.12, noise(j, u, 16)), [px, py] = spotOf(j % 2 ? 'serca' : 'serca2', u, s), lane = 78 + (j % 2 ? 13 : -3), home = bag(j, 0);
      const [x, y] = go([[go1, ...home], [go1 + 0.03, z + 15, lane], [go1 + 0.05, z + 11, lane + 6], [go1 + 0.08, z + 11.5, 108], [go1 + 0.15, X(sx), sy], [back, X(sx), sy], [back + 0.07, px, py + 9], [back + 0.1, px, py - 6], [Math.min(0.99, back + 0.24), ...home]], b); orb(p, x, y, 2, CA);
    }
    for (let j = 0; j < enter; j++) {
      const [sx, sy] = SITES(u, j + 20), t = 0.075 + j * 0.02, back = 0.4 + j * 0.06, n = spotOf('ncx', u, s), lane = j % 2 ? 89 : 71, k = clamp((b - 0.01) / 0.05) * clamp((back + 0.2 - b) / 0.05);
      const [x, y] = go([[0, z - 1, 20], [t, z, lane - 4], [t + 0.03, z + 7, lane], [t + 0.05, z + 11, lane + 4], [t + 0.09, z + 11.5, 108], [t + 0.16, X(sx), sy], [back, X(sx), sy], [back + 0.1, n[0], n[1] + 12], [back + 0.14, n[0], n[1]], [back + 0.2, n[0] + 4, n[1] - 26]], b); if (k > 0) orb(p, x, y, 2, CA, k);
      for (let q = 0; q < 3; q++) { const t2 = clamp((b - back - 0.08 - q * 0.015) / 0.12); if (t2 > 0 && t2 < 1) orb(p, n[0] - 4 + q * 4 + (q - 1) * 6 * Math.abs(t2 - 0.5), lerp(16, 62, t2), 1.8, NA, clamp(Math.min(t2, 1 - t2) * 6)); } // three sodium in for each calcium out
    }
    for (let q = 0; q < 5; q++) { const stuck = drug === 'digoxin' && q > 1, t = turn(b + q / 5 + u * 0.13), out = q < 3, [x] = spotOf('pump', u, s); if (stuck) continue; orb(p, x + (out ? -2 : 3) + (q - 2), lerp(out ? 62 : 16, out ? 16 : 62, t), out ? 1.8 : 2, out ? NA : KA, clamp(Math.min(t, 1 - t) * 8) * 0.9); } // the pump: three sodium out, two potassium in
  }
  for (let j = 0; j < 12; j++) { const x = turn(noise(j, 1, 17) + sec / 90) * W, y = 5 + noise(j, 2, 17) * 24 + Math.sin(sec * 0.6 + j) * 2; orb(p, x, y, 1.9, j % 3 ? NA : CA, 0.75); }
}
function bound(p, b, s, drug) { // troponin on the thin filaments lights up while calcium sits on it
  const { release, relax } = PLAN[drug], on = smooth((b - 0.18) / 0.12) * (1 - smooth((b - 0.4) / (relax - 0.42))), many = release / 14;
  for (const [top] of [ONE, TWO]) for (let r = 0; r < 3; r++) for (let n = -1; n < 5; n++) for (const d of [-1, 1]) for (let q = 0; q < 3; q++) { const x = at(Z0 + n * L, s) + d * (7 + q * 10), y = top + 1.6 + r * 15.4, lit = noise(n * 7 + q, r * 3 + d, 18) < many ? on : 0; orb(p, x, y, 1.5, lit > 0.3 ? CA : ZED, 0.95); }
}

export function draw({ sec = 0, drug = null, pick = null } = {}, dim = null) {
  const b = turn(sec / PLAN[drug].beat), s = Math.round(tight(b, drug) * 125) / 125, c = new Canvas(W, H); c.data.set(scene(s).data); const p = pen(c);
  glow(c, b, s); bound(p, b, s, drug); proteins(p, s, b, drug); calcium(p, b, s, sec, drug); return dim ? dim(c, pick) : c;
}

// ---- which part is where --------------------------------------------------------------------------------------------------------------------------------------------
export function whereAt(x, y) {
  for (const u of UNITS) { const z = Z0 + u * L; for (const [id, rx, ry] of [['ncx', 8, 11], ['pump', 8, 12], ['beta', 7, 12]]) { const [X, Y] = spotOf(id, u, 0); if (Math.abs(x - X) < rx && Math.abs(y - Y) < ry) return id; } if (y > 62 && y < 98) { if (x > z + 4 && x < z + 10.5) return 'ltype'; if (x >= z + 10.5 && x < z + 20) return 'ryr'; } for (const id of ['serca', 'serca2']) { const [X, Y] = spotOf(id, u, 0); if (Math.abs(x - X) < 7 && y > Y - 5 && y < Y + 9) return 'serca'; } if (Math.abs(x - z) < 9 && y > 30 && y < 112) return 'ttubule'; }
  if (y > SKIN[0] - 2 && y < STEP && Math.abs(x - END) < 9 && y > 44) return 'disc'; if (y > STEP - 8 && y < STEP + 8 && x > LOW + 12 && x < END - 14) return 'gap'; if ((y > STEP - 4 && Math.abs(x - LOW) < 9) || (Math.abs(y - STEP) < 6 && x > LOW && x < END)) return 'disc';
  if (y < SKIN[0]) return 'outside'; if (y < SKIN[1]) return 'skin'; if (y > 56 && y < 109) { const q = turn((x - Z0) / L) * L; return q > 14 && q < 72 ? 'sr' : null; }
  if ((y >= ONE[0] && y < ONE[1]) || (y >= TWO[0] && y < TWO[1])) { const q = turn((x - Z0) / L) * L; return Math.min(q, L - q) < 4 ? 'zline' : 'sarcomere'; }
  if (y > 162 && y < 188 && Math.abs(turn((x - Z0) / L) - 0.5) < 0.44) return 'mito'; if (y > 254) return x < 110 ? (Math.hypot((x - 58) / 49, (y - 269) / 17.5) < 1 ? 'nucleus' : null) : 'mito'; return null;
}
export const spots = { outside: [70, 14], ttubule: [102, 58], ltype: [109, 79], ryr: [117, 79], sr: [138, 68], serca: [154, 105], ncx: [159, 39], pump: [139, 40], beta: [123, 38], sarcomere: [144, 137], zline: [186, 137], mito: [143, 175], disc: [270, 132], gap: [228, 190], nucleus: [58, 269] };
export function view(map, parts) { const own = (x, y) => { const id = whereAt(x, y); return id === null ? null : map[id] ?? null; }, dim = dimmer(W, H, own), hit = around(own, 9); return { W, H, parts, hit: (x, y) => hit(x, y), draw: (o) => draw(o, dim) }; }
