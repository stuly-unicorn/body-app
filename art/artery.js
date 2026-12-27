// Inside the coronary artery of the heart picture, cut open lengthwise, with a slice across it in the corner.
//
//   draw(part, { t, slug, hit }) -> Canvas, W x H, with its own background
//     part   0 clean to 1 torn and closed. The steps are data/heart.js, one for every seventh
//     t      0 to 1, one loop of the flowing blood
//     slug   0 to 1 while the fat of a meal floats past, otherwise null
//     hit    0 to 1, a soft light on the plaque while it grows
//
// Blood runs from left to right. The plaque sits in the lower wall, between the lining and the muscle layer, and first pushes the wall outward.
import { Canvas, hex, mix, noise, ramp } from './pixel.js';
import { lerp } from './tissue.js';
import { fine, soft, clamp, turn, TAU } from './gut-kit.js';
import { W, H } from './heart.js';

export { W, H };
const N = 13, shades = (...c) => fine(ramp(...c), N), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, WHITE = hex('#ffffff'), NIGHT = hex('#12040c');
const MEAT = shades('#22040c', '#4e0e1a', '#7e1c26', '#a83236', '#cc544c', '#ea8a74', '#ffd0b8'), COAT = shades('#3a1c20', '#74443c', '#a87860', '#d0a884', '#e8ccaa', '#f8e8d0', '#ffffff'), LAYER = shades('#3a0a1c', '#741c34', '#a83450', '#cc5468', '#e68488', '#f8b8ac', '#ffe8dc');
const LINING = shades('#6a2030', '#a84450', '#d8747a', '#f2a09a', '#ffc8b8', '#ffe8dc', '#ffffff'), LUMEN = shades('#1e040c', '#3c0a14', '#5e121c', '#821e26', '#a83230', '#c84c40', '#e87a60'), DISC = shades('#30040c', '#7a0c1c', '#bc1e2c', '#e8483c', '#ff8a6c', '#ffd0b8');
const FAT = shades('#5a3a08', '#94681a', '#c89a34', '#ecc85c', '#fbe294', '#fff6cc', '#ffffff'), FOAM = shades('#7a5a20', '#b89040', '#e0c070', '#f6e2a4', '#fff4d0', '#ffffff'), LDL = shades('#8a5200', '#d08c10', '#ffc02c', '#ffe070', '#fff8d0'), CORE = shades('#3a2408', '#6a4814', '#9a7024', '#c49a40', '#e2c270', '#f4e2a8');
const CELL = shades('#1c1440', '#4a3c8c', '#8878cc', '#bcb0f0', '#e4defc', '#ffffff'), CAP = shades('#4a2c30', '#8a6460', '#c0a090', '#e0ccb8', '#f4e8d8', '#ffffff'), ROCK = shades('#2c3040', '#565c70', '#888ea0', '#b4b8c4', '#dcdee4', '#ffffff'), SPINDLE = shades('#5a1030', '#a03050', '#dc607a', '#ff9aa0', '#ffd8d0');
const CLOT = shades('#1a0208', '#3e0610', '#660c18', '#8e1820', '#b22c2c', '#d2544a', '#f09a84'), THREAD = hex('#f4d8c0'), PLATE = shades('#5a3a6a', '#9a78b0', '#ccb0dc', '#f0e0f8', '#ffffff');

// ---- the walls ---------------------------------------------------------------------------------
const MID = 150, TOP = 42, LOW = 160, LINE = 5, THICK = 19, SKIN = 9; // the clean opening runs from TOP to LOW
const step = (part, n) => clamp(part * 7 - n + 1); // how far step n is done
const hump = (x, wide) => { const d = Math.abs(x - MID - (x > MID ? 6 : 0)) / wide; return d >= 1 ? 0 : (0.5 + 0.5 * Math.cos(d * Math.PI)) ** 0.8; };
// How tall the plaque is, how much of that pushes the wall outward, and how much is left of the opening.
const KEYS = [[0, 0, 0], [1, 9, 7], [2, 22, 18], [3, 35, 26], [4, 51, 32], [5, 73, 34], [6, 94, 34], [7, 114, 34]];
const grown = (part) => { const v = clamp(part, 0, 1) * 7, i = Math.min(6, Math.floor(v)), k = v - i; return [lerp(KEYS[i][1], KEYS[i + 1][1], k), lerp(KEYS[i][2], KEYS[i + 1][2], k)]; };
export function walls(part) {
  const [tall, out] = grown(part), wide = 62 + 62 * smooth(part * 1.5), top = new Float32Array(W), face = new Float32Array(W), floor = new Float32Array(W), above = 9 * smooth((part - 0.5) / 0.5);
  for (let x = 0; x < W; x++) { const bend = 4 * Math.sin(x / 64 + 0.5), h = hump(x, wide), bump = (soft(x, 3, 17, 5) - 0.5) * 9 * h * clamp(part * 2);
    top[x] = TOP + bend + above * hump(x + 8, wide * 0.9); floor[x] = LOW + bend + out * h; face[x] = Math.max(top[x] + 5, floor[x] - tall * h + bump); }
  return { top, face, floor, wide, tall };
}
// How much of the opening is gone at its narrowest place, 0 to 1.
const squeezed = (part) => { const { top, face } = walls(part); let least = 1e9; for (let x = 0; x < W; x++) least = Math.min(least, face[x] - top[x]); return Math.round(clamp(1 - least / (LOW - TOP)) * 1000) / 1000; };
export const narrowing = (part) => (part >= 1 ? 1 : squeezed(part));

const orb = (p, x0, y0, r, col, k = 1) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) p(x, y, col[Math.round(clamp(8.4 - ((dx * 0.62 + dy * 0.78) / r) * 5 - (d / r) ** 3 * 2, 0, N - 1))], k); else if (d < r + 0.8) p(x, y, col[0], 0.55 * k); } };
const strand = (p, pts, r, col, k = 1) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5) || 1, l = n / 1.5, ox = -(by - ay) / l, oy = (bx - ax) / l; for (let j = 0; j <= n; j++) for (let o = -r; o <= r; o += 0.6) { const u = j / n, lit = o * (ox * 0.5 + oy * 0.85) / r; p(ax + (bx - ax) * u + ox * o, ay + (by - ay) * u + oy * o, col[Math.round(clamp(8 - lit * 4, 0, N - 1))], k); } } };
// A foam cell: a white blood cell stuffed with drops of fat.
function foam(p, x, y, r, seed, wob = 0) {
  orb(p, x, y, r, FOAM); for (let i = 0; i < 9; i++) { const a = noise(seed, i, 11) * TAU + wob * 0.2, d = Math.sqrt(noise(seed, i, 12)) * r * 0.74; orb(p, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.17 + 0.13 * noise(seed, i, 13)), FAT.slice(1).concat(WHITE), 0.85); }
  orb(p, x + r * 0.42, y + r * 0.34, r * 0.32, CELL, 0.95);
}
function guard(p, x, y, r, wob, seed) { // a white blood cell on patrol, with a lobed core
  const list = CELL.slice(3).concat(WHITE, WHITE, WHITE);
  for (let j = Math.floor(-r - 3); j <= r + 3; j++) for (let i = Math.floor(-r - 3); i <= r + 3; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j), edge = r * (1 + 0.1 * Math.sin(a * 5 + seed * 2 + wob * TAU)); if (d < edge) { const v = 8.6 - ((i * 0.6 + j * 0.8) / r) * 3.4 - (d / edge) ** 4 * 2 + (noise(i + 9, j + 9, seed + 60) - 0.5) * 2; p(x + i, y + j, list[Math.round(clamp(v, 0, N - 1))]); } else if (d < edge + 1) p(x + i, y + j, CELL[1], 0.7); }
  const core = CELL.slice(0, 8), dark = core.concat(core.slice(-1), core.slice(-1), core.slice(-1), core.slice(-1), core.slice(-1)); orb(p, x - r * 0.3, y - r * 0.12, r * 0.36, dark); orb(p, x + r * 0.08, y + r * 0.26, r * 0.34, dark); orb(p, x + r * 0.36, y - r * 0.1, r * 0.3, dark);
}

// Everything that settles in the plaque: a place across (-1 to 1), a height (0 at the muscle layer, 1 at the lining), and the part of the way at which it appears.
const seeds = (n, from, to, s) => Array.from({ length: n }, (_, i) => ({ i, u: noise(i, 1, s) * 2 - 1, v: noise(i, 2, s), born: from + (to - from) * ((i + noise(i, 3, s) * 0.8) / n), s: noise(i, 4, s) }));
const STUCK = seeds(130, 0.002, 0.95, 101), FOAMS = seeds(46, 0.1, 0.8, 102), POOLS = seeds(26, 0.24, 0.62, 103), NEEDLES = seeds(54, 0.42, 0.98, 104), CRUMBS = seeds(60, 0.4, 0.95, 105), ROPES = seeds(30, 0.54, 0.86, 106), CRAWL = seeds(16, 0.5, 0.9, 107), ROCKS = seeds(30, 0.7, 0.99, 108);

const kept = new Map();
function still(part) {
  const key = Math.round(part * 420); if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H), { top, face, floor, wide, tall } = walls(part), zone = new Uint8Array(W * H), sore = clamp(part * 5), p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  const pick = (list, v, x, y) => list[Math.round(clamp(v + ((x + y) % 2 ? 0.24 : -0.24), 0, N - 1))];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const i = y * W + x, t = top[x], f = face[x], b = floor[x], up = t - y, down = y - b; let v;
    if (y >= t && y < f) { // the far wall of the tube, seen through the blood: curved, with the tiles of its lining
      zone[i] = 1; const h = (y - t) / Math.max(1, f - t), round = Math.sqrt(Math.max(0, 1 - (h * 2 - 1) ** 2)), row = Math.floor(h * 9), tile = Math.abs(turn(x / 21 + (row % 2) * 0.5 + soft(x, y, 11, 6) * 0.3) - 0.5) > 0.46 || Math.abs(turn(h * 9 + Math.sin(x / 13 + row) * 0.12) - 0.5) > 0.44;
      v = pick(LUMEN, 1.6 + round * 5.2 - (h > 0.5 ? (h - 0.5) * 4 : 0) - (tile ? 1.1 : 0) + (soft(x, y, 14, 7) - 0.5) * 1.2 - 2.4 * clamp(part - 0.55) * smooth((x - MID) / 70), x, y);
    } else if (up > 0 ? up <= LINE : y - f < LINE) { // the lining: flat tiles, each with a small core
      zone[i] = 2; const d = up > 0 ? up : y - f, w = 25, s = turn((x + (up > 0 ? 9 : 0)) / w), gap = s < 0.05 || s > 0.96, core = Math.abs(s - 0.5) < 0.16 && d > 1.2 && d < 4, hurt = up > 0 ? 0 : sore * hump(x, wide * 1.05);
      v = pick(LINING, 9.4 - d * 1.15 - (gap ? 5 : 0), x, y); if (core) v = mix(v, CELL[4], 0.75); if (hurt) v = mix(v, hex('#e23c34'), hurt * (gap ? 0.85 : 0.42));
    } else if (up > 0 ? up <= LINE + THICK : down >= 0 && down < THICK) { // the muscle layer, wound around the tube
      zone[i] = 3; const d = up > 0 ? up - LINE : down, w = Math.sin(x * 0.17 + Math.sin(d * 0.5) * 1.2 + soft(x, y, 8, 8) * 5), ring = Math.abs(turn(d / 5.2 + Math.sin(x / 30) * 0.12) - 0.5);
      v = pick(LAYER, 5.6 + w * 1.4 + (ring - 0.25) * 5 - Math.abs(d / THICK - 0.42) * 2.6, x, y); if (d < 1.6) v = mix(v, COAT[9], 0.75); if (d > THICK - 1.6) v = mix(v, COAT[8], 0.55);
    } else if (up > 0 ? up <= LINE + THICK + SKIN : down >= THICK && down < THICK + SKIN) { zone[i] = 4; const d = up > 0 ? up - LINE - THICK : down - THICK; v = pick(COAT, 7.4 - d * 0.5 + Math.sin(x * 0.32 + d * 1.5 + soft(x, y, 7, 9) * 7) * 1.5, x, y); } // the outer coat
    else if (y >= f && y < b) { zone[i] = 5; const h = clamp((b - y) / Math.max(1, b - f)); v = pick(mixedList(LINING, FAT, clamp(part * 3)), 5.4 + (soft(x, y, 7, 10) - 0.5) * 3 + h * 1.4 - 1.4 * (1 - h), x, y); } // room for the plaque
    else { zone[i] = 6; const d = up > 0 ? up - 33 : down - 28, w = (y + (x * 0.12)) * 0.34 + soft(x, y, 16, 12) * 5; v = pick(MEAT, 4.4 + Math.sin(w * 2) * 1.5 + (soft(x + y, y, 5, 13) - 0.5) * 1.6 - d * 0.024 + (Math.abs(turn(w / 3.1) - 0.5) > 0.44 ? -2 : 0), x, y); const pale = clamp((part - 0.7) / 0.3) * smooth((x - MID) / 60); if (pale) v = mix(v, ROCK[Math.round(clamp(4 + Math.sin(w * 2), 0, 12))], pale * 0.6); }
    c.data[i] = v;
  }
  for (let x = 0; x < W; x++) for (const [y, k] of [[top[x] - 1, 0.7], [face[x], 0.6]]) p(x, y, WHITE, k * 0.4); // wet edges

  // ---- the plaque ----
  const inside = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < W && y >= 0 && y < H && zone[y * W + x] === 5) p(x, y, v, k); }, over = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < W && y >= 0 && y < H && (zone[y * W + x] === 5 || zone[y * W + x] === 2)) p(x, y, v, k); };
  const place = (e, spread = 0.8, low = 0.08, high = 0.92) => { const x = MID + e.u * wide * spread, X = clamp(Math.round(x), 0, W - 1); return [x, lerp(floor[X], face[X] + LINE, lerp(low, high, e.v)), floor[X] - face[X] - LINE]; }, age = (e, slow = 0.08) => clamp((part - e.born) / slow);
  const core = smooth((part - 0.36) / 0.3);
  for (const e of POOLS) { const k = age(e); if (!k) continue; const [x, y, room] = place(e, 0.62, 0.15, 0.7); if (room > 5) for (let a = 0; a < 3; a++) orb(inside, x + (a - 1) * 6, y + Math.sin(a * 2 + e.i) * 2, Math.min(room * 0.42, (4 + 6 * e.s) * k), FAT, 0.9); }
  if (core > 0) { const [X, Y] = [MID, lerp(floor[MID], face[MID], 0.42)], rx = wide * 0.56 * core, ry = tall * 0.33 * core; for (let y = Math.floor(Y - ry * 1.3); y < Y + ry * 1.3; y++) for (let x = Math.floor(X - rx); x < X + rx; x++) { const d = Math.hypot((x - X) / rx, (y - Y) / ry) + (soft(x, y, 9, 15) - 0.5) * 0.4; if (d < 1) inside(x, y, pick(CORE, 8 - d * 3 - (y - Y) / ry * 1.6 + (soft(x, y, 4, 16) - 0.5) * 4, x, y), clamp((1 - d) * 6)); } }
  for (const e of CRUMBS) { const k = age(e); if (!k) continue; const [x, y] = place(e, 0.5, 0.18, 0.66); orb(inside, x, y, 0.8 + e.s * 1.7 * k, e.i % 3 ? CORE : CELL, 0.7); }
  for (const e of NEEDLES) { const k = age(e); if (!k) continue; const [x, y] = place(e, 0.48, 0.16, 0.68), a = e.s * Math.PI, l = (3 + 7 * noise(e.i, 5, 104)) * k; for (let j = -l; j <= l; j += 0.5) { inside(x + Math.cos(a) * j, y + Math.sin(a) * j * 0.8, WHITE, 0.9 - Math.abs(j / l) * 0.4); if (Math.abs(j) < l * 0.6) inside(x + Math.cos(a) * j, y + 1 + Math.sin(a) * j * 0.8, FOAM[7], 0.8); } }
  for (const e of [...FOAMS].sort((a, b) => a.v - b.v)) { const k = age(e) * (1 - 0.75 * core * (Math.abs(e.u) < 0.6 ? 1 : 0)); if (k < 0.1) continue; const [x, y, room] = place(e, 0.86, 0.2, 0.86), r = Math.min(room * 0.56, (6 + 4.5 * e.s) * k); if (r > 1.6) foam(inside, x, y, r, e.i); }
  for (const e of STUCK) { const k = age(e, 0.02); if (!k) continue; const [x, y, room] = place(e, 0.92, 0.1, 0.97), r = Math.min(2.5, 1.2 + e.s * 1.5) * k; orb(room < 4 ? over : inside, x, room < 4 ? face[clamp(Math.round(x), 0, W - 1)] + 1.5 + e.v * 4 : y, r, LDL); }
  for (const e of ROCKS) { const k = age(e, 0.05); if (!k) continue; const [x, y] = place({ ...e, v: e.v ** 2 }, 0.72, 0.06, 0.62), r = (3 + e.s * 7) * k; for (let j = -r; j <= r; j++) for (let q = -r * 1.5; q <= r * 1.5; q++) { const d = Math.max(Math.abs(q) * 0.62 + Math.abs(j) * 0.5, Math.abs(j)) + (noise(Math.floor(q / 3) + e.i, Math.floor(j / 3), 17) - 0.5) * 3; if (d < r) inside(x + q, y + j, pick(ROCK, 7 - (q * 0.4 + j) / r * 3.6 + (noise(Math.floor((q + j) / 3), Math.floor((q - j) / 4) + e.i, 18) - 0.5) * 3, Math.floor(x + q), Math.floor(y + j)), d > r - 1 ? 0.7 : 1); } }
  // The cap: ropes woven right below the lining, and muscle cells climbing up to it.
  for (const e of ROPES) { const k = age(e, 0.1); if (!k) continue; const pts = [], deep = e.v * (5 + 9 * smooth((part - 0.55) / 0.3)), from = MID - wide * 0.86 + e.s * wide * 0.5, l = wide * (0.7 + 0.5 * noise(e.i, 6, 106)) * k; for (let j = 0; j <= 14; j++) { const x = from + (l * j) / 14, X = clamp(Math.round(x), 0, W - 1); pts.push([x, face[X] + LINE + deep + Math.sin(j * 0.9 + e.i) * 1.6]); } strand(inside, pts, 1.1, CAP, 0.92); }
  for (const e of CRAWL) { const k = age(e, 0.12); if (!k) continue; const [x] = place(e, 0.8), X = clamp(Math.round(x), 0, W - 1), y = lerp(floor[X] + 3, face[X] + LINE + 4, k * (0.35 + 0.6 * e.v)), a = e.u * 0.5; strand(inside, [[x - 6, y + 2 - a * 3], [x - 2, y - 0.4], [x + 2, y - 0.6], [x + 6, y - 2 + a * 3]], 1.7, SPINDLE); orb(inside, x, y - 0.4, 1.3, CELL); }
  if (part >= 1) torn(p, inside, top, face, zone);
  const made = { c, top, face, floor, wide, zone, flow: flowOf(top, face) }; kept.set(key, made); if (kept.size > 5) kept.delete(kept.keys().next().value); return made;
}
const lists = new Map(), mixedList = (a, b, k) => { const n = Math.round(k * 12); return lists.get(n) ?? lists.set(n, a.map((v, i) => mix(v, b[i], n / 12))).get(n); };
// The last step: the cap splits, and a clot of platelets, threads and trapped cells fills what was left of the opening.
function torn(p, inside, top, face, zone) {
  const X = MID + 8, clip = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < W && y >= 0 && y < H && zone[y * W + x] === 1) p(x, y, v, k); };
  for (let x = MID - 78; x < MID + 92; x++) { const e = Math.min(1, (x - MID + 78 + soft(x, 1, 6, 19) * 16) / 26, (MID + 92 - x + soft(x, 2, 6, 19) * 16) / 26); for (let y = Math.floor(top[x]); y < face[x]; y++) if (soft(x, y, 7, 20) < e * 1.5) clip(x, y, CLOT[Math.round(clamp(5 + (soft(x, y, 5, 21) - 0.5) * 7 - (y - top[x]) / (face[x] - top[x]) * 2 + ((x + y) % 2 ? 0.3 : -0.3), 1, 11))]); }
  for (let i = 0; i < 90; i++) { const x = MID - 70 + noise(i, 1, 22) * 154, y = lerp(top[Math.floor(x)] + 3, face[Math.floor(x)] - 3, noise(i, 2, 22)); if (i % 3) disc(clip, x, y, 4.4, 0.4 + 0.5 * noise(i, 3, 22), noise(i, 4, 22) * 3, 0.62); else orb(clip, x, y, 1.9, PLATE); }
  for (let i = 0; i < 40; i++) { const x = MID - 80 + noise(i, 1, 23) * 164, a = (noise(i, 2, 23) - 0.5) * 2.4, l = 10 + noise(i, 3, 23) * 20, y = lerp(top[clamp(Math.floor(x), 0, W - 1)], face[clamp(Math.floor(x), 0, W - 1)], noise(i, 4, 23)); for (let j = -l; j <= l; j += 0.7) clip(x + Math.cos(a) * j, y + Math.sin(a) * j + Math.sin(j / 5 + i) * 1.4, THREAD, 0.42); }
  for (let j = -2; j < 34; j++) { const w = Math.max(0.6, 5.4 - j * 0.15), y = face[X] + j; for (let q = -w; q <= w; q++) p(X + q + Math.sin(j * 0.45) * 3, y, CLOT[Math.round(clamp(4 + (Math.abs(q) > w - 1.2 ? 5 : 0) + (noise(j, q + 9, 24) - 0.5) * 2, 0, 12))], 0.95); } // the tear
}

// ---- blood ----------------------------------------------------------------------------------------
// Where a cell is after a share of its way: the same blood has to pass everywhere, so it hurries where it is narrow.
function flowOf(top, face) { const at = [0]; for (let x = -20; x < W + 20; x++) { const X = clamp(x, 0, W - 1); at.push(at[at.length - 1] + (face[X] - top[X] + 10) / 100); } const all = at[at.length - 1], out = new Float32Array(401); for (let i = 0, k = 0; i <= 400; i++) { while (k < at.length - 2 && at[k + 1] < (all * i) / 400) k++; out[i] = -20 + k + ((all * i) / 400 - at[k]) / (at[k + 1] - at[k]); } return out; }
const where = (flow, s) => { const f = clamp(s) * 400, i = Math.min(399, Math.floor(f)); return lerp(flow[i], flow[i + 1], f - i); };
function disc(p, x0, y0, r, flat, a, k = 1) { // a red blood cell: a coin with a dip in the middle
  const cos = Math.cos(a), sin = Math.sin(a); for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = (dx * cos + dy * sin) / r, v = (dy * cos - dx * sin) / (r * flat), d = Math.hypot(u, v); if (d <= 1) { const dip = d < 0.52 ? -2.6 * (1 - d / 0.52) * flat : 0; p(x, y, DISC[Math.round(clamp(7.4 - (dx * 0.55 + dy * 0.8) / r * 3 + dip * (dx + dy > -1 ? 1 : 0.5) - (d > 0.84 ? 1.8 : 0), 0, N - 1))], k); } else if (d < 1 + 0.9 / r) p(x, y, DISC[0], 0.6 * k); }
}
const LANES = Array.from({ length: 84 }, (_, i) => ({ s: (i + noise(i, 1, 31) * 0.7) / 84, v: 0.05 + 0.9 * ((i * 0.618034 + noise(i, 2, 31) * 0.12) % 1), r: 6.8 + noise(i, 3, 31) * 2, a: noise(i, 4, 31) * TAU, near: noise(i, 5, 31) })).sort((a, b) => a.near - b.near);
export function draw(part, { t = 0, slug = null, hit = 0 } = {}) {
  const made = still(part), { top, face, flow, zone, wide } = made, c = new Canvas(W, H); c.data.set(made.c.data);
  const clip = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (zone[i] === 1) c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); }, wall = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (zone[i] === 1 || zone[i] === 2) c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  const shut = part >= 1, ease = t + Math.sin(t * TAU * 3) * 0.012, yAt = (x, v) => { const X = clamp(Math.round(x), 0, W - 1); return lerp(top[X] + 3, face[X] - 2, v); }, fits = (x) => { const X = clamp(Math.round(x), 0, W - 1); return clamp((face[X] - top[X] - 2) / 34, 0.34, 1); };
  // Cholesterol in the blood: always a little, much more after a meal.
  const drift = (e, s, k) => { const x = shut ? s * (MID - 84) : where(flow, s); orb(clip, x, yAt(x, 0.08 + 0.86 * e.v), 1.5 + e.s * 1.1, LDL, k); };
  LANES.forEach((l, i) => {
    if (shut) { const x = -6 + l.s * (MID - 66) + Math.sin(t * TAU + l.a) * 1.6, y = yAt(x, l.v) + Math.cos(t * TAU + l.a * 2) * 1.2; disc(clip, x, y, l.r, 0.62 + 0.3 * Math.sin(l.a * 3), l.a + Math.sin(t * TAU + i) * 0.12, 0.96); return; }
    const x = where(flow, turn(l.s + ease)), k = fits(x), tumble = l.a + t * TAU * (i % 2 ? 1 : -1); disc(clip, x, yAt(x, l.v), l.r * (0.62 + 0.38 * k), 0.5 + 0.38 * Math.abs(Math.sin(tumble)), (1 - k) * 0.2 + Math.sin(tumble) * 0.6, 0.5 + 0.5 * l.near);
  });
  for (let i = 0; i < 14; i++) { const e = { v: noise(i, 1, 32), s: noise(i, 2, 32) }; drift(e, shut ? noise(i, 3, 32) + Math.sin(t * TAU + i) * 0.01 : turn(i / 14 + ease), 0.95); }
  // White blood cells roll along the sore lining and squeeze in.
  const calls = Math.round(4 * clamp(part * 7) * clamp(1.5 - part));
  for (let i = 0; i < calls; i++) { const s = turn(i / calls + t), x = MID - wide * 0.95 + s * wide * (0.6 + 0.25 * noise(i, 1, 33)), X = clamp(Math.round(x), 0, W - 1), sink = smooth((s - 0.7) / 0.3), k = Math.min(1, s * 8, (1 - s) * 7); if (shut) continue; guard((a, b, v, q = 1) => wall(a, b, v, q * k), x, face[X] - 6 + sink * 11, 7.4 * (1 - sink * 0.35), t * 2, i); }
  // After a meal: a cloud of cholesterol floats in, and much of it dives into the wall.
  if (slug !== null) for (let i = 0; i < 90; i++) {
    const e = { v: noise(i, 1, 34), s: noise(i, 2, 34) }, s = slug * 1.55 - noise(i, 3, 34) * 0.55; if (s <= 0 || s >= 1) continue;
    const end = shut ? 0.42 : 1, x0 = shut ? s * (MID - 84) : where(flow, s), dive = i % 3 ? smooth((s - 0.3 - noise(i, 4, 34) * 0.25) / 0.2) * hump(x0, wide * 1.1) : 0, X = clamp(Math.round(x0), 0, W - 1), y = lerp(yAt(x0, e.v), face[X] + LINE + 3, dive); if (s < end || !shut) orb(dive > 0.05 ? wall : clip, x0, y, 1.8 + e.s * 1.3, LDL);
  }
  if (hit > 0) for (let i = 0; i < c.data.length; i++) if (zone[i] === 5 || (zone[i] === 2 && i / W > 100)) { const h = hump(i % W, wide); if (h > 0.02) c.data[i] = mix(c.data[i], FAT[10], hit * h * 0.6); }
  slice(c, part, t); return c;
}

// The same place cut straight across, bottom right: the wall as a ring, the plaque as a half moon, and the opening that is left.
const SX = 286, SY = 242, SR = 36;
function slice(c, part, t) {
  const gone = squeezed(part), beat = part >= 1 ? 0 : Math.sin(t * TAU * 3) * 0.4, inner = SR - 11, hole = inner * Math.max(0.1, 1 - gone * 0.94), shift = (inner - hole) * 0.92, core = smooth((part - 0.36) / 0.3), cap = smooth((part - 0.55) / 0.2), rock = smooth((part - 0.7) / 0.2);
  for (let y = SY - SR - 5; y <= SY + SR + 5; y++) for (let x = SX - SR - 5; x <= SX + SR + 5; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue; const dx = x + 0.5 - SX, dy = y + 0.5 - SY, d = Math.hypot(dx, dy), i = y * W + x, a = Math.atan2(dy, dx), lit = -(dx * 0.5 + dy * 0.6) / SR; let v = null;
    if (d > SR + 4.4) continue; if (d > SR) { c.data[i] = d > SR + 3.2 ? hex('#3cc4f0') : NIGHT; continue; }
    const e = Math.hypot(dx, dy + shift), s = (l, q) => l[Math.round(clamp(q + ((x + y) % 2 ? 0.25 : -0.25), 0, N - 1))];
    if (d > SR - 4) v = s(COAT, 6 + Math.sin(a * 26 + d) * 1.4 + lit * 2.5); else if (d > inner + 1) v = s(LAYER, 6 + Math.sin(a * 34 + d * 1.6) * 1.2 + lit * 3);
    else if (e < hole + beat - 1.6) v = part >= 1 ? s(CLOT, 5 + (soft(x, y, 4, 41) - 0.5) * 6) : s(DISC, 4.6 + (soft(x + Math.sin(t * TAU) * 3, y + Math.cos(t * TAU) * 3, 4, 42) - 0.5) * 4 - e / hole * 1.6); else if (e < hole + beat + 0.4) v = s(LINING, 9);
    else { const deep = e - hole; v = s(mixedList(LINING, FAT, clamp(part * 3)), 7 + (soft(x, y, 4, 43) - 0.5) * 4 + lit * 2); if (core && deep > 4 + 3 * cap && d < inner - 2 && dy > -4) v = mix(v, s(CORE, 6 + (soft(x, y, 3, 44) - 0.5) * 6), core); if (cap && deep < 4.5) v = mix(v, s(CAP, 8 + Math.sin(a * 22 + deep * 2) * 1.6), cap); if (rock && soft(x, y, 4.5, 45) > 1 - rock * 0.42 && deep > 5) v = s(ROCK, 7.5 + lit * 3 + (soft(x, y, 2, 46) - 0.5) * 3); }
    c.data[i] = v;
  }
}
