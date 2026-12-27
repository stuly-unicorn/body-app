// The microscope view of the gut: a slice through the lining of the small intestine.
//
//   draw(step, { t, guests }) -> Canvas, W x H, with its own background
//     step    0 to 48. Up to 8 the inflammation goes, up to 16 the villi grow back, up to 24 the cells and vessels recover, then it absorbs better and better
//     t       0 to 1, one loop without a seam
//     guests  the microbes of this week's points
//     lesson  for the lessons: no germs, and sugar and amino acids in the colors that all lessons share. lift raises the foot of the villi by so many pixels, which makes the crypts that much deeper
//   caught(step)  how many of the MEAL particles in the picture get absorbed
//   parts(step)   where the things are that can be named: { id: [x, y] }
//
// Real anatomy: villi with one layer of cells (enterocytes with a brush border, goblet cells), a lacteal and capillaries inside each one, crypts with Paneth cells
// between them, then the thin muscle layer and the submucosa. A healthy villus is about three times as tall as a crypt is deep. Sugar and amino acids leave with
// the blood, fat leaves through the lacteal, and fiber passes by to the large intestine.
import { Canvas, hex, mix, noise, ramp } from './pixel.js';
import { lerp, done } from './tissue.js';
import { W, H, TAU, turn, clamp, fine, soft, KINDS } from './gut-kit.js';

export { W, H };
const N = 13, shades = (...c) => fine(ramp(...c), N), WHITE = hex('#ffffff'), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const CELL = shades('#4a1630', '#8a3450', '#c4607a', '#ec9a9c', '#ffc9ba', '#ffe9dc'), SORE = shades('#3a0610', '#7a1420', '#b83030', '#e05a48', '#f28c70', '#ffc0a4');
const CORE = shades('#3a1026', '#6e2a44', '#a04c60', '#cc7a80', '#e8a8a0', '#fbd4c6'), RAW = shades('#34060e', '#6a1018', '#a02428', '#cc443c', '#e87860', '#ffb096');
const SEED = shades('#1e0c3e', '#3c2070', '#6440a4', '#9068cc', '#c0a0ea'), MUCUS = shades('#1c4a5a', '#3a8494', '#6cc0c8', '#a8e6e6', '#e4ffff'), LYMPH = shades('#6a5a1c', '#a8943c', '#dcca74', '#f6ecb0', '#fffce6');
const RED = shades('#4a0410', '#8c101c', '#cc2a2c', '#f05a48', '#ffa890'), BLUE = shades('#140c44', '#2c2484', '#4a4cc0', '#7c88e8', '#c0ccff'), MUSCLE = shades('#3a0a1c', '#7a2438', '#b04c58', '#dc8480', '#f8bcae');
const PANETH = shades('#7a1c04', '#c04010', '#f07028', '#ffa860', '#ffe0b8'), GUARD = shades('#241452', '#5040a0', '#8c80d8', '#c4bcf4', '#f0ecff'), LUMEN = shades('#100612', '#1e0c1e', '#321628', '#4a2432', '#683a3c', '#84523e');
const SUGAR = shades('#7a4a00', '#c88810', '#ffc52e', '#ffe680', '#fffbe0'), AMINO = shades('#6a0a4a', '#b82484', '#f054b4', '#ff9ad6', '#ffe0f4'), FAT = shades('#8a7440', '#c8b070', '#f0dea0', '#fdf4cc', '#ffffff'), ION = shades('#0a5a4a', '#1ca484', '#4ce8b8', '#a4ffe0', '#ffffff'), FIBER = shades('#2e3a10', '#5a7020', '#8ca83c', '#bcd46c', '#e8f4b0');
const TAUGHT = { SUGAR: shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa'), AMINO: shades('#241878', '#4c3cc0', '#8474f0', '#b8acff', '#eeeaff') }, OWN = { SUGAR, AMINO };
const GERM = shades('#1c2a08', '#46600e', '#7c981e', '#b0c84a', '#e4f09c');

// ---- the shape -----------------------------------------------------------------------------------
const FLOOR = 288, GAP = 78, SKIN = 13, SLIT = 2.6, FIRST = -48; // where the villi stand, how far apart, how thick the layer of cells is, the opening of a crypt
export const MEAL = 36;
function shape(step, lift = 0) {
  const calm = done(step, 1, 8) / 8, grow = done(step, 9, 16) / 8, life = done(step, 17, 24) / 8, more = done(step, 25, 48) / 24;
  return { step, foot: FLOOR - lift, calm, grow, life, more, tall: 34 + 6 * calm + 98 * grow + 8 * life + 26 * more, deep: 52 - 6 * smooth(grow) + lift, brush: 0.4 + 2 * grow + 0.8 * life + 2.8 * more }; // sick crypts are deeper, because they work overtime
}
const middle = (i) => FIRST + i * GAP, axis = (i, y) => middle(i) + Math.sin((FLOOR - y) / 46 + i * 2.1) * 3.4 * clamp((FLOOR - y) / 90), tallOf = (s, i) => s.tall * (0.93 + 0.11 * noise(i, 3, 5));
const capR = 26, halfAt = (y, capY = 0, foot = FLOOR) => { const from = Math.max(foot - 30, capY); return capR + (GAP / 2 - SLIT - capR) * smooth((y - from) / 30); };
// For a point: how deep it lies below the surface of the cells (negative = in the open), and how far along the surface.
function place(s, x, y) {
  const i = Math.round((x - FIRST) / GAP), ax = axis(i, y), top = s.foot - tallOf(s, i), capY = top + capR, side = x < ax ? -1 : 1; let d, along;
  if (y < capY) { const r = Math.hypot(x - ax, y - capY); d = capR - r; along = -Math.atan2(capY - y, Math.abs(x - ax)) * capR; } else { d = halfAt(y, capY, s.foot) - Math.abs(x - ax); along = y - capY; }
  const bottom = s.foot + s.deep - SKIN - 3; // a crypt is a finger that points down
  if (y > bottom) { const gx = middle(i) + side * GAP / 2, r = Math.hypot(x - gx, y - bottom); d = r - SLIT; along = bottom - capY + (Math.PI / 2 - Math.atan2(y - bottom, Math.abs(x - gx))) * 0 + Math.atan2(y - bottom, Math.abs(x - gx)) * 8; }
  return { i, side, d, along, ax, capY, top, bottom, gx: middle(i) + side * GAP / 2 };
}

// ---- small things ----------------------------------------------------------------------------------
const orb = (p, x0, y0, r, col, k = 1) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) p(x, y, col[Math.round(clamp(8 - ((dx * 0.62 + dy * 0.78) / r) * 4.6, 1, N - 1))], k); else if (d < r + 0.8) p(x, y, col[0], 0.6 * k); } };
const tube = (p, pts, r, col, k = 1) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l; for (let j = 0; j <= l; j += 0.6) for (let o = -r - 0.8; o <= r + 0.8; o += 0.6) { const lit = (o * (nx * 0.6 + ny * 0.8)) / r; p(lerp(ax, bx, j / l) + nx * o, lerp(ay, by, j / l) + ny * o, Math.abs(o) > r ? col[0] : col[Math.round(clamp(7.4 - lit * 4, 1, N - 1))], Math.abs(o) > r ? 0.55 * k : k); } } };
const rod = (p, x1, y1, x2, y2, r, col) => { tube(p, [[x1, y1], [x2, y2]], r, col); orb(p, x1, y1, r, col); orb(p, x2, y2, r, col); };
function food(p, kind, x, y, k = 1, size = 1, spin = 0, { SUGAR, AMINO } = OWN) { // 0 sugar, a six-sided ring. 1 amino acids, a short chain. 2 fat, a droplet. 3 salts and vitamins
  if (kind === 0) { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.max(Math.abs(i) * 0.87 + Math.abs(j) * 0.5, Math.abs(j)) / size; if (d <= 3.2) p(x + i, y + j, SUGAR[d > 2.3 ? 3 : Math.round(clamp(9 - i - j, 6, 12))], k); } }
  else if (kind === 1) for (let i = -1; i <= 1; i++) orb(p, x + Math.cos(spin) * i * 3.1 * size, y + Math.sin(spin) * i * 3.1 * size + (i ? 0 : -1), 1.9 * size, AMINO, k);
  else if (kind === 2) { orb(p, x, y, 3.3 * size, FAT, k); p(x - 1, y - 1, WHITE, k); }
  else { orb(p, x, y, 1.7 * size, ION, k); p(x, y - 3 * size, ION[9], 0.7 * k); p(x, y + 2 * size, ION[9], 0.7 * k); p(x - 3 * size, y, ION[9], 0.7 * k); p(x + 2 * size, y, ION[9], 0.7 * k); }
}

// ---- all that stands still -----------------------------------------------------------------------------
const kept = new Map();
function still(step, lift = 0) {
  const at = Math.round(clamp(step, 0, 48) * 20), key = at + lift * 10000; if (kept.has(key)) return kept.get(key);
  const s = shape(at / 20, lift), { calm, grow, life, more } = s, c = new Canvas(W, H), open = new Uint8Array(W * H), p = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
  const shade = (list, v, x, y) => list[Math.round(clamp(v + ((x + y) % 2 ? 0.22 : -0.22), 0, N - 1))], blendOf = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const skin = blendOf(SORE, CELL, 0.25 * calm + 0.4 * grow + 0.35 * life), core = blendOf(RAW, CORE, 0.6 * calm + 0.4 * grow), brushC = mix(hex('#e8a090'), hex('#fff4d8'), grow);
  const goblet = (i, side, k) => noise(k + 40, i * 2 + (side > 0 ? 1 : 0), 21) < 0.02 + 0.13 * life + 0.05 * grow + 0.03 * more, lost = (i, side, k) => noise(k + 40, i * 2 + (side > 0 ? 1 : 0), 22) < 0.3 * (1 - done(step, 1, 12) / 12);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = place(s, x + 0.5, y + 0.5), { d } = q; let v;
    if (y > FLOOR + 54) { // below the lining: a thin sheet of muscle, then the loose layer with the larger vessels
      const w = y + Math.sin(x / 30) * 2; if (w < FLOOR + 61) v = shade(MUSCLE, 7 + Math.sin(x * 0.5 + w * 1.6 + soft(x, y, 9, 31) * 6) * 1.7 - Math.abs(w - FLOOR - 57.5) * 0.9, x, y); else v = shade(core, 4 + (soft(x, y * 2, 8, 32) - 0.5) * 4 + Math.sin(x * 0.2 + y * 0.9 + soft(x, y, 14, 33) * 8), x, y);
    } else if (d < 0) { // the open space, with more villi far behind, out of focus
      open[y * W + x] = 1; const far = place({ ...s, tall: s.tall * 0.97 + 6 }, x + 0.5 + GAP / 2 + 6, y + 0.5 + 6), deep = clamp((y - 20) / 300);
      v = shade(LUMEN, 3.4 + deep * 1.6 + (soft(x + y * 0.5, y * 1.7, 40, 34) - 0.5) * 6 + (soft(x, y * 1.5, 13, 35) - 0.5) * 2.2, x, y); if (far.d > 0 && y < s.foot) v = mix(v, skin[far.d < SKIN ? 4 : 2], (far.d < 2 ? 0.2 : 0.34) * (0.4 + 0.6 * grow)); if (d > -5) v = mix(v, LUMEN[0], 0.3 * (1 + d / 5));
      const hair = -d; if (hair < s.brush) v = mix(brushC, skin[5], (Math.floor(q.along + 400) % 2 ? 0.62 : 0) + (hair / s.brush) * 0.1); // the brush border
      else if (hair < s.brush + 1.6 && life > 0.3) v = mix(v, MUCUS[8], 0.2 * life); // a thin film of mucus
    } else if (d < SKIN) { // one layer of tall cells, all with their core near the bottom
      const wide = 8.6, k = Math.floor(q.along / wide), f = q.along / wide - k, crypt = y > s.foot + 6, edge = Math.min(f, 1 - f) * wide, gone = !crypt && lost(q.i, q.side, k), tone = 8.6 - d * 0.32 - (q.side > 0 ? 1.1 : 0) + (noise(k, q.i, 23) - 0.5) * 1.1;
      if (gone) v = shade(RAW, 6 + (soft(x, y, 4, 24) - 0.5) * 6 - (d < 3 ? 2 : 0), x, y);
      else {
        v = edge < 0.62 ? skin[3] : shade(crypt ? blendOf(skin, SEED, 0.16) : skin, tone, x, y); if (d < 1) v = skin[11];
        const n = Math.hypot((f - 0.5) * wide * 1.05, (d - (crypt ? 8.2 : 9)) * 0.82); if (n < 2.9) v = SEED[Math.round(clamp(7.6 - n * 1.1 + (f < 0.45 ? 1.4 : 0), 2, 11))]; // the core of the cell
        if (crypt && y > q.bottom + 1 && life > 0 && k % 2 === 0) { if (n > 2.4 && d < 9) v = noise(x, y, 25) < 0.5 + 0.2 * life ? PANETH[Math.round(6 + noise(x, y, 26) * 5)] : mix(v, PANETH[4], 0.4 * life); } // Paneth cells guard the stem cells
        else if (!crypt && goblet(q.i, q.side, k)) { const g = Math.hypot((f - 0.5) * wide / 3.7, (d - 4) / 4.6); if (g < 1) v = MUCUS[Math.round(clamp(8.6 - g * 2.4 + (noise(x >> 1, y >> 1, 27) - 0.5) * 3.4, 3, 12))]; else if (d < 8.5 && g < 1.25) v = MUCUS[2]; }
      }
      if (d > SKIN - 1) v = mix(v, core[2], 0.8);
    } else v = shade(core, 6.2 + (soft(x, y, 5, 28) - 0.5) * 4.4 + Math.sin(y * 0.35 + x * 0.6 + soft(x, y, 10, 29) * 7) * 0.7 - clamp((y - FLOOR) / 60) * 1.4, x, y); // the loose core of the villus
    c.data[y * W + x] = v;
  }
  // vessels: bright blood comes up one side, dark blood goes down the other, with a net of capillaries right under the cells. The lacteal in the middle is blind at its tip
  const inside = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || open[y * W + x]) return; if (place(s, x + 0.5, y + 0.5).d > SKIN - 0.4 || y > FLOOR + 54) p(x, y, v, k); };
  const vein = 0.35 + 0.3 * life + 0.35 * more, w = 1.1 + 0.5 * grow + 0.6 * more, nets = [];
  for (let i = 0; i < 6; i++) {
    const top = s.foot - tallOf(s, i) + SKIN + 3, foot = FLOOR + 66, room = capR - SKIN - 2.4, line = (o, from, to) => { const out = []; for (let y = from; y <= to; y += 4) out.push([axis(i, y) + o * (y < top + 9 ? Math.sqrt(clamp(1 - ((top + 9 - y) / 9) ** 2)) : 1) * (y > s.foot - 24 ? 1 + 0.5 * smooth((y - s.foot + 24) / 30) : 1), y]); return out; };
    const up = line(-room, top, foot), down = line(room, top, foot), lact = line(0, top + 7, foot);
    for (let y = top + 12; y < s.foot + 10; y += lerp(24, 9, vein)) { const a = axis(i, y), k = 0.75 * (0.4 + vein * 0.6); tube(inside, [[a - room, y], [a - room * 0.4, y - 4], [a + room * 0.3, y + 1], [a + room, y - 2]], 0.7, blendOf(RED, BLUE, 0.4), k); }
    tube(inside, lact, 1.9 + 0.7 * grow + 0.9 * more, blendOf(core, LYMPH, 0.35 + 0.4 * grow + 0.25 * life)); orb(inside, lact[0][0], lact[0][1], 2 + 0.7 * grow + 0.9 * more, blendOf(core, LYMPH, 0.4 + 0.6 * life));
    tube(inside, up, w, RED); tube(inside, down, w, BLUE); tube(inside, [up[0], [axis(i, top), top - 1], down[0]], w * 0.8, blendOf(RED, BLUE, 0.5)); nets.push({ up, down, lact });
  }
  tube(p, Array.from({ length: 30 }, (_, i) => [i * 12 - 4, FLOOR + 65 + Math.sin(i / 3) * 0.8]), 1.6, RED); tube(p, Array.from({ length: 30 }, (_, i) => [i * 12 - 4, FLOOR + 70 + Math.sin(i / 3 + 1) * 0.6]), 1.7, BLUE);
  // white blood cells crowd the lining while it is inflamed. A few always stay on guard
  const guards = Math.round(lerp(120, 26, calm) - 10 * grow); for (let n = 0; n < guards; n++) { const x = noise(n, 1, 41) * W, y = lerp(s.foot - s.tall * 0.9, FLOOR + 48, noise(n, 2, 41)), q = place(s, x, y); if (q.d > SKIN + 2.5 || (calm < 1 && n % 4 === 0 && q.d > 4)) orb((a, b, v, k) => { a = Math.floor(a); b = Math.floor(b); if (a >= 0 && b >= 0 && a < W && b < H && !open[b * W + a]) p(a, b, v, k); }, x, y, 2.3, GUARD, 0.95); }
  const made = { c, s, open, nets }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}

// ---- food on its way ---------------------------------------------------------------------------------------
export const caught = (step) => Math.round(lerp(4, MEAL, clamp(step / 48) ** 0.85));
const BITES = Array.from({ length: MEAL }, (_, i) => ({ i, rank: (i * 13 + 5) % MEAL /* which one is the next to get absorbed */, kind: [0, 1, 2, 0, 1, 3, 2, 0][i % 8], off: (i * 0.618034) % 1, i2: 1 + (i % 4), side: (i >> 2) % 2 ? 1 : -1, f: 0.12 + 0.72 * noise(i, 1, 61), lane: noise(i, 2, 61) }));
const along = (pts, u) => { const v = clamp(u) * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(v)); return [lerp(pts[a][0], pts[a + 1][0], v - a), lerp(pts[a][1], pts[a + 1][1], v - a)]; };

export { shape, place, SKIN, FLOOR, still };
export function draw(step, { t = 0, guests = [], lesson = false, lift = 0 } = {}) {
  const { c: base, s, open, nets } = still(step, lift), colors = lesson ? TAUGHT : OWN, c = new Canvas(W, H); c.data.set(base.data);
  const any = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); }, free = (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H && open[y * W + x]) any(x, y, v, k); };
  const lid = s.foot - s.tall - 8;
  // blood cells in the capillaries
  for (const [n, { up, down }] of nets.entries()) for (let j = 0; j < 5 + Math.round(4 * s.more); j++) { const u = turn(j / (5 + Math.round(4 * s.more)) + t + n * 0.13), a = along(up, 1 - u), b = along(down, u); for (const [q, col] of [[a, RED], [b, BLUE]]) { any(q[0], q[1], col[11], 0.9); any(q[0], q[1] + 1, col[8], 0.8); } }
  for (let j = 0; j < 12; j++) { const x = turn(j / 12 + t / 2 + 0.02) * W; any(x, FLOOR + 64, RED[11], 0.9); any(x + 1, FLOOR + 64, RED[9], 0.9); } // t / 2: twelve cells, so half a turn looks the same again
  // fiber is never absorbed. It feeds the microbes farther down
  for (let j = 0; j < 3; j++) { const x = turn(j / 3 + t / 3) * (W + 80) - 40, y = 20 + j * 0 + Math.sin(x / 40) * 7 + lid * 0.12; tube(free, Array.from({ length: 9 }, (_, i) => [x + (i - 4) * 5, y + Math.sin(i * 0.8 + x / 22) * 3.4]), 1.3, FIBER, 0.95); }
  // germs, as long as the lining is sick
  if (!lesson) for (let j = 0; j < Math.round(9 * (1 - done(step, 1, 14) / 14)); j++) { const x = turn(noise(j, 1, 71) + (j % 2 ? t : -t)) * (W + 20) - 10, y = lerp(40, lid + 14, noise(j, 2, 71)) + Math.sin(t * TAU + j) * 4; rod(free, x - 3.4, y, x + 3.4, y + Math.sin(j) * 2, 2.2, GERM); for (const e of [-1, 1]) for (let k = 1; k < 5; k++) free(x + e * (5 + k), y + Math.sin(k + t * TAU * 3) * 1.4, GERM[8], 0.6); }
  // food: what gets absorbed swims into a gap, passes the brush border and the cell, and leaves with the blood or, if it is fat, through the lacteal
  const count = caught(step);
  for (const b of BITES) {
    const u = turn(t + b.off), y0 = lerp(22, Math.max(60, lid + 6), b.lane);
    if (b.rank >= count) { const x = u * (W + 30) - 15; food(free, b.kind, x, y0 + Math.sin(u * TAU + b.i) * 5, 0.95, 1, u * TAU, colors); continue; }
    const top = s.foot - tallOf(s, b.i2) + capR * 0.7, y = lerp(top, s.foot - 12, b.f), ax = axis(b.i2, y), hw = halfAt(y, s.foot - tallOf(s, b.i2) + capR, s.foot), sx = ax + b.side * (hw + s.brush + 2), gx = middle(b.i2) + b.side * GAP / 2, from = [gx - 70 * (b.lane + 0.3), -8], bend = [gx, Math.min(top - 20, y - 16)];
    if (u < 0.5) { const v = smooth(u / 0.5) * 0.35 + (u / 0.5) * 0.65, w = 1 - v; food(free, b.kind, w * w * from[0] + 2 * w * v * bend[0] + v * v * sx, w * w * from[1] + 2 * w * v * bend[1] + v * v * y, 1, 1, u * 9, colors); continue; }
    if (u < 0.66) { const v = (u - 0.5) / 0.16, x = lerp(sx, ax + b.side * (capR - SKIN - 2.4), v), near = 1 - Math.abs(v - 0.3); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const r = Math.hypot(i, j); if (r < 5) any(x + i, y + j, SUGAR[10], 0.34 * near * (1 - r / 5)); } food(any, b.kind, x, y + Math.sin(v * 3) * 2, 1, 0.82, 0, colors); continue; } // through the cell
    const v = (u - 0.66) / 0.34, path = b.kind === 2 ? nets[b.i2].lact : nets[b.i2].down, y1 = lerp(y, FLOOR + 64, v * v * 0.4 + v * 0.6), k = clamp((y1 - path[0][1]) / (path[path.length - 1][1] - path[0][1])), q = along(path, k), into = clamp(v * 7), x = lerp(ax + b.side * (capR - SKIN - 2.4), q[0], into);
    food(any, b.kind, x, y1, clamp((1 - v) * 5), 0.6, 0, colors);
  }
  // this week's microbes: harmless ones that live in the mucus
  guests.slice(-8).forEach((kind, j) => { const w = t * TAU + j * 1.7, x = 34 + ((j * 97) % 262), y = 60 + ((j * 41) % 44) * clamp(lid / 130, 0.5, 1) + Math.sin(w) * 3, look = KINDS[kind % KINDS.length], col = fine(look.colors, N), g = (pts) => pts.map(([a, b]) => [x + a * 0.95 + b * 0.2, y + b * 0.95]), body = look.make(g, w); for (const pts of body.lines) if (pts.length > 1) { tube(free, pts, body.r * 0.9, col); for (const e of [pts[0], pts[pts.length - 1]]) orb(free, e[0], e[1], body.r * 0.9, col); } else orb(free, pts[0][0], pts[0][1], body.r, col); });
  return c;
}

// Where the things are that can be named. The texts are PARTS in data/gut.js.
export function parts(step) {
  const s = shape(clamp(step, 0, 48)), at = (i, k) => { const top = FLOOR - tallOf(s, i), y = lerp(top + 20, FLOOR - 8, k); return [y, axis(i, y), halfAt(y, top + capR)]; }, [y1, a1, h1] = at(2, 0.45), [y2, a2, h2] = at(2, 0.8), [y3, a3] = at(3, 0.4), [y4, a4] = at(3, 0.75);
  return { villus: [axis(3, FLOOR - tallOf(s, 3)), FLOOR - tallOf(s, 3) + 5], brush: [a1 - h1 - 1, y1], cell: [a2 + h2 - 6, y2], lacteal: [a3, y3], capillary: [a4 + capR - SKIN - 2, y4], crypt: [middle(2) + GAP / 2, FLOOR + 30] };
}

// Zooming in from one picture (a) to a closer one (b). p runs 0 to 1: a round window opens at the spot x, y and the picture inside it grows.
export function zoom(a, b, p, [fx, fy]) {
  if (p <= 0) return a; if (p >= 1) return b;
  const out = new Canvas(W, H), ease = smooth(p), big = 1 + ease * 6, r = 6 + 250 * ease ** 0.9, over = clamp((p - 0.45) / 0.4), mx = lerp(fx, W / 2, ease), my = lerp(fy, H / 2, ease), line = [hex('#d8fbff'), hex('#3cc4f0'), hex('#38488c')];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = Math.hypot(x + 0.5 - mx, y + 0.5 - my);
    if (d > r + 4) out.data[i] = a.data[i]; else if (d > r) out.data[i] = line[d < r + 1.4 ? 0 : d < r + 2.8 ? 1 : 2];
    else out.data[i] = noise(x >> 1, y >> 1, 6) < over ? b.data[i] : a.data[clamp(Math.floor(fy + (y - my) / big), 0, H - 1) * W + clamp(Math.floor(fx + (x - mx) / big), 0, W - 1)];
  }
  return out;
}
