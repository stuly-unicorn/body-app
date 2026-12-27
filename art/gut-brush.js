// The strongest view of the gut microscope: one absorbing cell (enterocyte) of a villus and its brush border.
//
//   draw(step, { t }) -> Canvas, W x H, with its own background. step 0 to 48, t 0 to 1 is one loop without a seam
//          lesson: true gives sodium, sugar and amino acids the colors that all lessons share. sodium: false leaves the sodium out of the gut, so that SGLT1 stands still
//   parts(step)   where the things are that can be named: { id: [x, y] }
//   PUMPS(step), DOORS(step)   how many sodium pumps and transporters work in the middle cell
//
// Real physiology: the sodium pump at the bottom pushes three sodium out for every two potassium it lets in, and pays with ATP from the mitochondria. That keeps sodium low
// inside. At the top SGLT1 lets two sodium flow in and pulls one sugar along, and PEPT1 does the same for short pieces of protein with hydrogen. Sugar leaves through GLUT2
// into the blood, amino acids through doors of their own. Fat slips through the membrane, is packed into chylomicrons and leaves through the lacteal.
import { Canvas, hex, mix, noise, ramp } from './pixel.js';
import { lerp, done } from './tissue.js';
import { W, H, TAU, turn, clamp, fine, soft } from './gut-kit.js';

export { W, H };
const N = 13, shades = (...c) => fine(ramp(...c), N), WHITE = hex('#ffffff'), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const SKIN = shades('#4a1630', '#8a3450', '#c4607a', '#ec9a9c', '#ffc9ba', '#ffe9dc'), SORE = shades('#3a0610', '#7a1420', '#b83030', '#e05a48', '#f28c70', '#ffc0a4'), BODY = shades('#3c1230', '#5e2244', '#86405c', '#a85c70', '#c87e84', '#e4a49c');
const LUMEN = shades('#100612', '#1e0c1e', '#321628', '#4a2432', '#683a3c', '#84523e'), SEED = shades('#1e0c3e', '#3c2070', '#6440a4', '#9068cc', '#c0a0ea'), BEAN = shades('#4a1c04', '#94420c', '#d8782a', '#ffae5c', '#ffe2b0');
const RED = shades('#4a0410', '#8c101c', '#cc2a2c', '#f05a48', '#ffa890'), PLASMA = shades('#5a1420', '#7e2430', '#a43c40', '#c45c54', '#e08a74'), LYMPH = shades('#6a5a1c', '#a8943c', '#dcca74', '#f6ecb0', '#fffce6');
const SUGAR = shades('#7a4a00', '#c88810', '#ffc52e', '#ffe680', '#fffbe0'), AMINO = shades('#6a0a4a', '#b82484', '#f054b4', '#ff9ad6', '#ffe0f4'), FAT = shades('#8a7440', '#c8b070', '#f0dea0', '#fdf4cc', '#ffffff');
const TAUGHT = { SUGAR: shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa'), AMINO: shades('#241878', '#4c3cc0', '#8474f0', '#b8acff', '#eeeaff'), NA: shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4') };
const NA = shades('#063c6a', '#1070b8', '#30a8f0', '#8cd8ff', '#e6f8ff'), K = shades('#3a5a08', '#6c9c14', '#a8d83c', '#d8f890', '#f8ffe0'), PUMP = shades('#0a4a44', '#128478', '#26c4ac', '#7cf0d8', '#e0fff8'), DOOR = shades('#1a2a7a', '#3450c4', '#5c80f4', '#a4bcff', '#e8f0ff'), GATE = shades('#5a0a5a', '#9c249c', '#d850d0', '#f4a0ec', '#ffe4fc');
const ATP = hex('#fff27a');

const TOP = 142, FOOT = 296, LEFT = 62, RIGHT = 270, PITCH = 13; // the cell: from its top to its foot, and its two sides
const shape = (step) => { const calm = done(step, 1, 8) / 8, grow = done(step, 9, 16) / 8, life = done(step, 17, 24) / 8, more = done(step, 25, 48) / 24; return { calm, grow, life, more, hair: 16 + 6 * calm + 34 * grow + 8 * life + 22 * more, thick: 3.2 + 0.7 * grow + 0.5 * more }; };
export const PUMPS = (step) => Math.round(1 + 2 * (done(step, 1, 24) / 24) + 3 * (done(step, 25, 48) / 24));
export const DOORS = (step) => Math.round(2 + 5 * (done(step, 1, 24) / 24) + 7 * (done(step, 25, 48) / 24));
const hairs = Array.from({ length: Math.ceil(W / PITCH) + 1 }, (_, i) => ({ i, x: i * PITCH + 3 + (noise(i, 1, 7) - 0.5) * 2, k: 0.9 + 0.16 * noise(i, 2, 7) }));
const tallOf = (s, h) => s.hair * h.k * (noise(h.i, 3, 7) < 0.34 * (1 - s.calm * 0.5 - s.grow * 0.5) ? 0.35 : 1); // broken ones, while the lining is sick
const bend = (h, y, t) => Math.sin(t * TAU + h.i * 0.5) * 1.6 * clamp((TOP - y) / 60) ** 1.5;

const orb = (p, x0, y0, r, col, k = 1) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) p(x, y, col[Math.round(clamp(8 - ((dx * 0.62 + dy * 0.78) / r) * 4.6, 1, N - 1))], k); else if (d < r + 0.8) p(x, y, col[0], 0.6 * k); } };
const oval = (p, x0, y0, rx, ry, a, fn) => { const m = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a); for (let y = Math.floor(y0 - m); y <= y0 + m; y++) for (let x = Math.floor(x0 - m); x <= x0 + m; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = Math.hypot(u, v); if (d <= 1) p(x, y, fn(d, u, v, dx, dy)); } };
const sugar = (p, x, y, k = 1, col = SUGAR) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.max(Math.abs(i) * 0.87 + Math.abs(j) * 0.5, Math.abs(j)); if (d <= 4.4) p(x + i, y + j, d > 3.4 ? col[2] : col[Math.round(clamp(9 - (i + j) * 0.7, 5, 12))], k); } };
const amino = (p, x, y, k = 1, a = 0.5, col = AMINO) => { for (const i of [-1, 0, 1]) orb(p, x + Math.cos(a) * i * 4.2, y + Math.sin(a) * i * 4.2, 2.5, col, k); };

function bean(p, x, y, a, size) { oval(p, x, y, 13 * size, 6.6 * size, a, (d, u, v, dx, dy) => d > 0.86 ? BEAN[2] : d > 0.72 ? BEAN[9] : Math.abs(Math.sin(u * 7.5)) > 0.72 && Math.abs(v) < 0.62 ? BEAN[10] : BEAN[Math.round(clamp(5 - (dx * 0.4 + dy) * 0.25, 2, 8))]); } // a mitochondrion, with its folds
const spots = (step) => { // where the pumps and doors sit
  const s = shape(step), mine = hairs.filter((h) => h.x > LEFT + 8 && h.x < RIGHT - 8), doors = Array.from({ length: DOORS(step) }, (_, i) => { const h = mine[(i * 5 + 2) % mine.length]; return { i, h, kind: i % 5 === 1 || i % 5 === 3 ? 1 : 0, y: TOP - 6 - (tallOf(s, h) - 14) * (0.3 + 0.55 * noise(i, 4, 8)), side: i % 2 ? 1 : -1 }; });
  return { s, doors, pumps: Array.from({ length: PUMPS(step) }, (_, i) => ({ i, x: [90, 174, 108, 192, 72, 156][i] })), exits: [126, 140].slice(0, 1 + (step > 20 ? 1 : 0)), way: 209 };
};

const kept = new Map();
function still(step) {
  const key = Math.round(clamp(step, 0, 48) * 20); if (kept.has(key)) return kept.get(key);
  const s = shape(key / 20), c = new Canvas(W, H), p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  const shade = (list, v, x, y) => list[Math.round(clamp(v + ((x + y) % 2 ? 0.22 : -0.22), 0, N - 1))], well = 0.25 * s.calm + 0.4 * s.grow + 0.35 * s.life, skin = SORE.map((v, i) => mix(v, SKIN[i], well)), flesh = BODY.map((v, i) => mix(mix(v, SORE[Math.max(0, i - 2)], 0.6), v, well)), leak = 1 - done(step, 1, 10) / 10;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wall = Math.min(Math.abs(x - LEFT - Math.sin(y / 17) * 2.4), Math.abs(x - RIGHT - Math.sin(y / 19 + 1) * 2.4)), hole = 0.8 + 3.4 * leak; let v;
    if (y < TOP) v = shade(LUMEN, 4 + (soft(x + y * 0.5, y * 1.6, 46, 34) - 0.5) * 6 + (soft(x, y, 13, 35) - 0.5) * 1.6 + y / 90, x, y);
    else if (y < FOOT) {
      if (wall < hole) v = LUMEN[2]; // the narrow space between two cells. It stands open while the lining is sick
      else { v = shade(flesh, 6.4 - (y - TOP) / 90 + (soft(x, y, 9, 36) - 0.5) * 2.4 + (soft(x, y, 3, 37) - 0.5) * 1.2, x, y); if (wall < hole + 1.8) v = skin[9]; else if (wall < hole + 3) v = skin[4]; if (y < TOP + 3) v = skin[11 - (y - TOP) * 2]; else if (y < TOP + 13) v = mix(v, skin[9], Math.abs(Math.sin(x * 0.9 + y * 1.7)) > 0.66 ? 0.55 : 0.1); if (y > FOOT - 3) v = skin[8]; } // the web of threads that holds the hairs
    } else if (y < FOOT + 5) v = shade(SKIN, 9.4 + Math.sin(x * 0.4 + y) * 1.2, x, y); // the thin sheet the cell stands on
    else if (y < FOOT + 14) v = shade(BODY, 4.4 + (soft(x, y * 1.4, 7, 38) - 0.5) * 5, x, y);
    else if (x < 214) { const d = y - FOOT - 14; v = d < 3 ? shade(SKIN, 8 - d * 1.6 - (turn(x / 34) < 0.05 ? 4 : 0), x, y) : shade(PLASMA, 5.4 + (soft(x, y, 12, 39) - 0.5) * 2 - d * 0.02, x, y); } // a capillary
    else if (x < 222) v = shade(BODY, 4 + (soft(x, y, 5, 38) - 0.5) * 5, x, y);
    else { const d = Math.min(y - FOOT - 14, x - 222); v = d < 3 ? shade(LYMPH, 5 - d - (turn(x / 26) < 0.08 ? 3 : 0), x, y) : shade(LYMPH, 5.6 + (soft(x, y, 14, 40) - 0.5) * 2, x, y); v = mix(v, BODY[5], 0.42 - 0.24 * s.life); } // the lacteal
    c.data[y * W + x] = v;
  }
  // tight junctions: the zips that close the gap right under the hairs
  for (const x of [LEFT, RIGHT]) for (let j = 0; j < 4; j++) if (noise(j, x, 41) > leak * 1.1) { const y = TOP + 5 + j * 5; for (let i = -4; i <= 4; i++) { p(x + i, y, NA[Math.abs(i) > 2 ? 5 : 9]); p(x + i, y + 1, NA[3]); } }
  // inside the cell: the core, folded membranes that pack the fat, and the power plants
  for (let k = 0; k < 5; k++) for (let x = 212; x < 260; x++) { const y = 192 + k * 7 + Math.sin(x / 7 + k) * 2.4; p(x, y, SEED[8], 0.75); p(x, y + 1, SEED[3], 0.6); if ((x + k * 3) % 5 === 0) p(x, y - 1, SEED[11], 0.7); }
  oval(p, 170, 240, 36, 21, 0.06, (d, u, v, dx, dy) => d > 0.93 ? SEED[2] : d > 0.86 ? SEED[8] : Math.hypot(dx - 9, dy + 3) < 6.4 ? SEED[2] : SEED[Math.round(clamp(6.4 - (dx * 0.4 + dy) * 0.11 + (soft(dx + 60, dy + 60, 5, 42) - 0.5) * 4, 2, 11))]);
  for (const x0 of [16, 318]) oval(p, x0, 244, 30, 20, 0, (d, u, v, dx, dy) => d > 0.92 ? SEED[2] : SEED[Math.round(clamp(6 - dy * 0.1 + (soft(dx + 60, dy + 60, 5, 43) - 0.5) * 4, 2, 10))]);
  [[92, 262, 0.2], [236, 264, -0.25], [86, 196, 1.2], [112, 232, -0.5], [238, 240, 0.5], [130, 184, 0.3], [82, 230, 1.4], [194, 180, -0.3]].slice(0, 2 + Math.round(2 * s.life + s.grow + 3 * s.more)).forEach(([x, y, a]) => bean(p, x, y, a, 1));
  const made = { c, s, skin }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}

export { spots, TOP, FOOT, LEFT, RIGHT, hairs };
export function draw(step, { t = 0, lesson = false, sodium = true } = {}) {
  const ION = lesson ? TAUGHT.NA : NA, sweet = lesson ? TAUGHT.SUGAR : SUGAR, meat = lesson ? TAUGHT.AMINO : AMINO;
  const { c: base, s, skin } = still(step), { doors, pumps, exits, way } = spots(clamp(step, 0, 48)), c = new Canvas(W, H); c.data.set(base.data);
  const p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  // red blood cells roll along the capillary
  for (let j = 0; j < 6; j++) { const u = turn(j / 6 + t / 3), x = u * 268 - 26, y = 338 + Math.sin(u * 15) * 5; if (x < 226) oval((a, b, v) => { if (a < 211 && b > FOOT + 17) p(a, b, v); }, x, y, 14, 8.4, 0.3 + u * 7, (d) => d > 0.9 ? RED[2] : RED[Math.round(d < 0.5 ? 4.6 : 7.6)]); }
  // food that nobody caught floats by
  for (let j = 0; j < 10; j++) { const x = turn(noise(j, 1, 51) + t) * (W + 30) - 15, y = 14 + noise(j, 2, 51) * Math.max(24, TOP - s.hair - 40) + Math.sin(t * TAU + j) * 3; if (j % 5 < 2) sugar(p, x, y, 1, sweet); else if (j % 5 === 2) amino(p, x, y, 1, j, meat); else if (j % 5 === 3) orb(p, x, y, 5, FAT); else if (sodium) orb(p, x, y, 2, ION); }
  // the hairs of the brush border, each with threads inside and a fuzzy coat
  for (const h of hairs) { const tall = tallOf(s, h), r = s.thick, tip = TOP - tall + r; for (let y = Math.floor(tip - r - 3); y <= TOP; y++) { const x0 = h.x + bend(h, y, t), hw = y < tip ? Math.sqrt(Math.max(0, r * r - (tip - y) ** 2)) : r + clamp((y - TOP + 5) / 5) * 1.6; for (let x = Math.floor(x0 - hw - 2); x <= x0 + hw + 2; x++) { const o = x + 0.5 - x0, a = Math.abs(o); if (a <= hw) p(x, y, a > hw - 1.1 ? skin[o < 0 ? 12 : 7] : a < 1 && y % 3 ? skin[6] : skin[Math.round(clamp(9.6 - (o / r) * 1.6, 4, 12))]); else if (s.grow > 0.3 && a <= hw + 1.6 && noise(x, y, h.i) > 0.45) p(x, y, skin[11], 0.4); } } }
  // doors in the hairs: SGLT1 (blue) takes a sugar with two sodium, PEPT1 (violet) takes a piece of protein
  for (const d of doors) {
    const x0 = d.h.x + bend(d.h, d.y, t), x = x0 + d.side * s.thick, col = d.kind ? GATE : DOOR, u = turn(t + d.i * 0.381966), from = x + d.side * PITCH * 0.3;
    for (let j = -4; j <= 4; j++) for (const e of [-1, 1]) { p(x + e * 1.9, d.y + j, col[Math.abs(j) > 3 ? 3 : e < 0 ? 10 : 6]); p(x + e * 2.8, d.y + j * 0.8, col[4]); } p(x, d.y, col[1]); if (!sodium && !d.kind) continue;
    const what = d.kind ? (a, b, k) => amino(p, a, b, k, 1.3, meat) : (a, b, k) => { sugar(p, a, b, k, sweet); };
    if (u < 0.36) { const v = smooth(u / 0.36), y = lerp(TOP - s.hair - 26, d.y, v), xx = lerp(from + (noise(d.i, 6, 8) - 0.5) * 70, from, v); what(xx, y, clamp(u * 12)); if (!d.kind) for (const e of [0, 1]) orb(p, xx + 5 + e * 4, y - 5 - e * 3, 1.7, ION); }
    else { const v = (u - 0.36) / 0.64, exit = d.kind ? way : exits[d.i % exits.length], lane = d.kind ? 211 : 124, up = clamp(v / 0.16), down = clamp((v - 0.16) / 0.5), out = clamp((v - 0.66) / 0.34); let xx = lerp(x, x0, up), y = lerp(d.y, TOP + 14, smooth(up) * 0.35); if (down > 0) { const a = lerp(d.y, TOP + 14, 0.35); y = lerp(a, FOOT - 6, down); xx = down < 0.36 ? lerp(x0, lane, smooth(down / 0.36)) : lerp(lane, exit, smooth((down - 0.78) / 0.22)); } /* around the core of the cell */ if (out > 0) { y = lerp(FOOT - 6, 332, Math.min(1, out * 2)); xx = exit - Math.max(0, out - 0.4) * 60; } what(xx, y, clamp((1 - v) * 9)); }
  }
  // the ways out into the blood: GLUT2 for sugar (green), and one for amino acids (violet)
  for (const x of [...exits, way]) for (let j = -3; j <= 6; j++) for (const e of [-1, 1]) { const col = x === way ? GATE : K; p(x + e * 5, FOOT + j, col[e < 0 ? 8 : 5]); p(x + e * 6, FOOT + j, col[3]); p(x + e * 4, FOOT + j, col[10], 0.6); }
  // the sodium pump: three sodium out, then two potassium in, one ATP each time
  for (const q of pumps) {
    const u = turn(t * 2 + q.i * 0.37), open = u < 0.5 ? 1 : -1, x = q.x, lit = 0.5 + 0.5 * s.more; // open: 1 to the blood, -1 to the cell
    for (let j = -8; j <= 9; j++) for (let i = -8; i <= 8; i++) { const slit = 1 + 3 * clamp((open > 0 ? j + 2 : -j + 2) / 9), r = Math.hypot(i / 8, j / 10); if (r <= 1 && Math.abs(i) > slit) p(x + i, FOOT + j, r > 0.88 ? PUMP[2] : PUMP[Math.round(clamp(6 + lit * 2 - (i + j) * 0.24, 3, 12))]); }
    if (u < 0.5) { const v = u / 0.5; for (const e of [-1, 0, 1]) orb(p, x + e * lerp(2, 7, v), lerp(FOOT - 4, FOOT + 26, v) + Math.abs(e) * 2, 2.2, ION, clamp((1 - v) * 5)); const a = clamp(1 - v * 3); if (a) { for (let j = -4; j <= 4; j++) p(x + (j < 0 ? 1 : -1) + j * -0.4, FOOT - 15 + j, ATP, a); for (let i = -2; i <= 2; i++) p(x + i, FOOT - 15, ATP, a); } }
    else { const v = (u - 0.5) / 0.5; for (const e of [-1, 1]) orb(p, x + e * lerp(6, 2.4, Math.min(1, v * 2)), lerp(FOOT + 22, FOOT - 24, v), 2.2, K, clamp((1 - v) * 5)); }
  }
  // fat: slips in through the top, gets packed, leaves as a large chylomicron through the lacteal
  const loads = 1 + Math.round(s.life + 2 * s.more); for (let j = 0; j < loads; j++) { const u = turn(t + j / loads + 0.2); if (u < 0.4) { const v = u / 0.4; for (const e of [-1, 0, 1]) orb(p, 244 + e * 5 + Math.sin(v * 6 + e) * 2, lerp(TOP - s.hair - 14, 192, v), 2.5, FAT, clamp(v * 8)); } else { const v = (u - 0.4) / 0.6; orb(p, lerp(240, 262, smooth(v)), lerp(206, 342, v), 7, FAT, clamp((1 - v) * 6)); orb(p, lerp(240, 262, smooth(v)) - 2, lerp(206, 342, v) - 2, 2, FAT.map(() => WHITE), 0.8 * clamp((1 - v) * 6)); } }
  return c;
}

// Where the things are that can be named. The texts are PARTS in data/gut.js.
export function parts(step) {
  const at = clamp(step, 0, 48), { s, doors, pumps, exits } = spots(at), sugar = doors.find((d) => !d.kind), gate = doors.find((d) => d.kind);
  return { hairs: [hairs[3].x, TOP - tallOf(s, hairs[3]) / 2], sglt: [sugar.h.x + sugar.side * s.thick, sugar.y], pept: [gate.h.x + gate.side * s.thick, gate.y], junction: [RIGHT, TOP + 14], power: [92, 262], pump: [pumps[0].x, FOOT], glut: [exits[0], FOOT + 2], blood: [40, 338], lymph: [280, 338] };
}
