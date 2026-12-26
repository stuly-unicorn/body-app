// Swimming: an orca that grows from a newborn calf to an armored titan. Seen from the side, heading right.
//   draw(level, { t, tank, parts }) with level 1 to 24, t = 0 to 1 through a loop of idle movement
//   tank 0 to 3: bigger with distance. parts 0 to 3: sleeker with technique sessions
import { Canvas, line, curve, path, ramp, hex, mix, noise } from './pixel.js';
import { W, H, BG, C, B, L, O, join } from './tissue.js';
import { fish as followers } from './extras.js';
import { M, poly, put, ring, tubeAlong, stroke, glowLine, halo, bolt } from './kit.js';

const SKIN = ramp('#02040a', '#070b16', '#0e1526', '#18233c', '#3c4e74');
const WHITE = ramp('#26344f', '#8ea2bd', '#c4d2e0', '#eaf1f7', '#ffffff');
const CALF = ramp('#4a3320', '#b98a62', '#e2b98c', '#f3d8b2', '#fdeedd'); // newborn calves have peach-colored patches
const GRAY = ramp('#1b2436', '#3d4a63', '#5d6c88', '#8695b0', '#b4c0d4');

function sea(c, stage, t) {
  const top = [hex('#1c6f93'), hex('#175c85'), hex('#114672'), hex('#0c2f58')][stage - 1], deep = hex('#081a33');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = Math.min(1, (y / H) * 1.15), band = Math.floor(f * 7 + ((x + y) % 2) * 0.45) / 7; c.set(x, y, mix(top, deep, Math.min(1, band))); }
  for (let k = 0; k < 5; k++) { const x0 = 12 + k * 31 + Math.sin(t * 6.28 + k) * 3; for (let y = 0; y < 96; y++) for (let i = 0; i < 6 + y * 0.09; i++) { const x = Math.round(x0 - y * 0.34 + i); if (x >= 0 && x < W && (x + y) % 2) c.blend(x, y, hex('#bfeaf5'), 0.24 * (1 - y / 96)); } } // light from above
  for (let x = 0; x < W; x++) { const y = 3 + Math.round(Math.sin(x / 7 + t * 6.28) * 1.4); c.set(x, y, hex('#d8f6ff')); c.blend(x, y + 1, hex('#d8f6ff'), 0.4); for (let k = 0; k < y; k++) c.set(x, k, hex('#7fd0e6')); }
  for (let x = 0; x < W; x++) { const h = 10 + Math.sin(x / 15) * 4 + Math.sin(x / 5.1) * 1.3; for (let y = H - h; y < H; y++) c.set(x, y, y < H - h + 1 ? hex('#1d4468') : hex('#0f2a49')); } // sea floor
  for (const [x, h] of [[8, 26], [14, 18], [132, 30], [140, 20]]) for (let k = 0; k < h; k++) { const px = x + Math.sin(k / 4 + t * 6.28) * 2; c.set(px, H - 8 - k, hex('#1c6a5c')); c.set(px + 1, H - 8 - k, hex('#2b8f74')); if (k % 5 === 0) for (let i = 1; i < 4; i++) c.set(px + (k % 10 ? i + 1 : -i), H - 8 - k - i * 0.6, hex('#2b8f74')); }
}
function bubbles(c, list, t) { for (const [x, y, r] of list) { const yy = y - ((t * 14) % 14); ring(x, yy, r, 1).each((px, py) => c.set(px, py, hex('#9fe0f2'))); c.set(x - r / 2, yy - r / 2, 0xffffff); } }
function fish(c, x, y, s, color) { put(c, B([[x - 4 * s, y], [x, y - 2.4], [x + 4 * s, y - 0.4], [x + 5 * s, y], [x + 4 * s, y + 0.8], [x, y + 2.4]]), color, 2); put(c, poly([[x - 3 * s, y], [x - 7 * s, y - 3], [x - 7 * s, y + 3]]), color, 2); c.set(x + 3 * s, y - 1, 0xffffff); }

// The animal is described at full size and then scaled, with rounder proportions for the young.
function whale(c, { size, fat, fin, x, y, patch, t, plates = 0, scars = 0, saddle = true, sleek = 0 }) {
  const wag = Math.sin(t * Math.PI * 2), P = ([px, py]) => { const u = px - 72, v = py - 80, back = Math.max(0, -u) / 60; return [x + u * size, y + (v * fat + wag * 7 * back * back) * size]; }, S = (pts) => B(pts.map(P)), T = (pts) => pts.map(P);
  // Far fin and tail first.
  put(c, S([[102, 94], [110, 106], [118, 112], [118, 102], [112, 92]]), SKIN.map((k) => mix(k, hex('#0c2f58'), 0.3)), 4);
  put(c, S([[15, 85], [6, 76], [-5, 66], [-7, 70], [0, 84], [-6, 98], [-3, 102], [8, 95]]), SKIN, 4);
  const dorsal = [[60, 60], [60 - 5 * fin, 60 - 16 * fin], [54 - 4 * fin, 60 - 30 * fin], [60 - 2 * fin, 60 - 31 * fin], [70, 60 - 18 * fin], [84, 58]];
  put(c, S(dorsal), SKIN, 5);
  const body = S([[8, 84], [22, 78], [42, 67], [64, 58], [88, 55], [110, 60], [126, 70], [135, 81], [134, 88], [126, 93], [106, 100], [80, 104], [54, 100], [32, 92], [14, 89]]);
  put(c, body, SKIN, 13 * size + 2);
  const white = patch, on = (pts, colors, round) => { const m = S(pts).and(body); put(c, m, colors, round, { outline: false }); return m; };
  on([[135, 86], [120, 91], [102, 95], [82, 97], [66, 95], [58, 90], [46, 82], [38, 84], [46, 92], [54, 98], [66, 104], [90, 107], [120, 98], [136, 92]], white, 6); // belly and the lobe on the flank
  on([[104, 68], [112, 66], [121, 71], [122, 76], [113, 77], [105, 74]], white, 3); // eye patch
  if (saddle) on([[46, 68], [58, 61], [74, 60], [68, 68], [56, 74], [47, 76]], GRAY, 4); // saddle
  const [ex, ey] = P([124, 78]); for (const [i, j, k] of [[0, 0, SKIN[0]], [1, 0, SKIN[0]], [0, 1, SKIN[0]], [1, 1, SKIN[0]], [0, 0, 0xffffff], [-1, 0, SKIN[3]], [2, 1, SKIN[3]]]) c.set(ex + i, ey + j, k);
  path(curve(T([[135, 86], [127, 87], [118, 85.5]]), false, 6), (px, py) => { if (body.has(px, py)) c.set(px, py, SKIN[0]); }); // mouth
  body.grow(1).minus(body).each((px, py) => { if (c.get(px, py) !== undefined) c.blend(px, py, SKIN[0], 0.9); });
  if (scars) for (const pts of [[[76, 65], [90, 62]], [[78, 69], [92, 66]], [[80, 73], [94, 70]]]) for (const o of [0, 1]) stroke(c, T(pts).map(([a, b]) => [a, b + o]), o ? SKIN[0] : GRAY[4]);
  for (let i = 0; i < sleek; i++) { const y0 = 62 + i * 13; path(curve(T([[-8, y0 + 4], [30, y0 - 8 + i * 5], [80, y0 - 14 + i * 9], [124, y0 - 6 + i * 6]]), false, 8), (px, py) => { if (!body.has(px, py) && Math.floor(px / 5 - t * 8) % 3) { c.blend(px, py, 0xffffff, 0.75); c.blend(px, py + 1, 0xffffff, 0.3); } else if (body.has(px, py) && Math.floor(px / 5 - t * 8) % 3 === 0) c.blend(px, py, 0xffffff, 0.35); }); } // water streaming past

  if (plates) { // titanium, one piece per part so the body can still bend
    const metal = (pts, round = 5) => put(c, S(pts), C.titan, round);
    const metalFrom = (k, ...a) => { if (plates >= k) metal(...a); };
    metal([[108, 58], [124, 65], [136, 78], [130, 80], [122, 72], [110, 66], [100, 64], [98, 57]]); // brow
    metalFrom(2, [[74, 57], [92, 54], [96, 62], [92, 72], [76, 74], [72, 64]]); metalFrom(2, [[50, 64], [68, 58], [70, 74], [56, 78], [48, 74]]); metalFrom(2, [[28, 74], [44, 67], [50, 78], [40, 84], [28, 84]]);
    metalFrom(2, [[16, 81], [25, 77], [26, 88], [15, 88]], 3);
    if (plates >= 3) put(c, S(dorsal).shrink(2), C.titan, 4);
    if (plates >= 4) glowLine(c, T([[57 - 3 * fin, 60 - 28 * fin], [66, 60 - 15 * fin], [78, 58]])); if (plates >= 4) glowLine(c, T([[20, 85], [44, 79], [70, 77], [96, 75], [106, 80]]));
    if (plates >= 2) for (const p of [[80, 60], [90, 68], [56, 68], [64, 63], [36, 76], [114, 62]]) bolt(c, ...P(p));
    if (plates >= 5) { const [cx, cy] = P([84, 84]); halo(c, cx, cy, 13, C.cyan[2], 0.5); put(c, O(cx, cy, 7), C.titan, 4); O(cx, cy, 4.6).each((px, py) => c.set(px, py, C.cyan[Math.hypot(px + 0.5 - cx, py + 0.5 - cy) < 2.2 ? 4 : 2])); }
    if (plates >= 6) { const [jx, jy] = P([34, 94]); put(c, L([jx, jy], [jx + 13, jy + 2], 4.2), C.titan, 4); for (let k = -2; k <= 2; k++) line(jx - 4, jy + k, jx - 14 - noise(k, 3, Math.floor(t * 10)) * 8 + Math.abs(k) * 3, jy + k, (px, py, f) => c.blend(px, py, f < 0.5 ? C.cyan[4] : C.cyan[2], 0.95 - f * 0.6)); } // jets
    if (plates >= 5) { const [qx, qy] = P([121, 76]); halo(c, qx + 2, qy + 2, 6, C.cyan[3], 0.7); c.set(ex, ey, C.cyan[4]); c.set(ex + 1, ey, C.cyan[3]); }
  }
  // Near fin on top.
  const paddle = put(c, S([[90, 92], [84, 102], [76, 116], [78, 123], [86, 123], [97, 114], [104, 102], [103, 93]]), SKIN, 6);
  if (plates >= 3) { put(c, S([[89, 95], [82, 108], [79, 118], [85, 119], [94, 110], [99, 98]]), C.titan, 4); if (plates >= 4) glowLine(c, T([[93, 98], [86, 110], [82, 117]])); }
  return paddle;
}

// Another orca far away: just a shape in the blue.
function distant(c, x, y, k, tone) { const S = (pts) => B(pts.map(([a, b]) => [x + a * k, y + b * k])); for (const m of [S([[-30, 2], [-20, -4], [0, -10], [20, -7], [31, 1], [20, 8], [0, 10], [-20, 6]]), S([[-6, -8], [-10, -26], [-4, -24], [6, -9]]), S([[-28, 2], [-38, -7], [-35, 2], [-38, 11]])]) m.each((px, py) => c.blend(px, py, hex('#020814'), tone)); }

export function draw(level, { t = 0, tank = 0, parts = 0, extra = 0 } = {}) {
  const c = new Canvas(W, H); c.data.fill(BG);
  const stage = Math.max(1, Math.ceil(level / 6)), n = level <= 0 ? 1 : level - (stage - 1) * 6, bob = Math.sin(t * Math.PI * 2) * 1.5, far = 1 + tank * [0, 0.035, 0.035, 0.024, 0.016][stage], slim = 1 - parts * 0.035, school = (list, k) => list.slice(0, k).forEach(([x, y, s]) => fish(c, x, y, s, M.yellow));
  sea(c, stage, t); followers(c, extra, t);
  if (stage === 1) {
    whale(c, { size: (0.5 + n * 0.02) * far, fat: 1.28 * slim, fin: n >= 5 ? 0.52 : 0.36, x: 74, y: 84 + bob, patch: n >= 6 ? CALF.map((v, i) => mix(v, WHITE[i], 0.45)) : CALF, t, saddle: false, sleek: parts });
    if (n >= 2) bubbles(c, [[112, 74, 2.5], [117, 64, 1.8], [111, 52, 3]], t);
    school([[118, 56, 1.1], [130, 66, 0.9]], n >= 4 ? 2 : n >= 3 ? 1 : 0);
  }
  if (stage === 2) {
    whale(c, { size: (0.72 + n * 0.02) * far, fat: (n >= 5 ? 1.17 : 1.12) * slim, fin: n >= 4 ? 0.76 : 0.6, x: 72, y: 84 + bob, patch: WHITE, t, saddle: false, sleek: parts });
    school([[20, 44, 1], [32, 38, 0.8], [34, 50, 0.8], [44, 43, 0.7], [16, 54, 0.7]], [0, 0, 2, 5, 5, 5, 5][n]); bubbles(c, [[130, 66, 2.5], [134, 54, 1.8]], t);
  }
  if (stage === 3) {
    if (n >= 5) distant(c, 26, 42, 0.5, 0.45); if (n >= 6) { distant(c, 122, 32, 0.38, 0.4); distant(c, 104, 46, 0.24, 0.35); }
    whale(c, { size: (0.98 + n * 0.006) * far, fat: 1.02 * slim, fin: n >= 4 ? 1.24 : 0.98, x: 76, y: 88 + bob, patch: WHITE, t, scars: n >= 3, saddle: n >= 2, sleek: parts });
    school([[14, 60, 0.7], [112, 20, 0.7], [122, 26, 0.7]], 3);
  }
  if (stage === 4) {
    halo(c, 74, 86, 74, C.cyan[1], 0.08 + n * 0.025);
    whale(c, { size: 1.03 * far, fat: 1.04 * slim, fin: 1.3, x: 78, y: 90 + bob, patch: WHITE, t, plates: n, sleek: parts }); bubbles(c, [[16, 70, 2], [10, 58, 3], [20, 50, 1.6]], t);
  }
  return c;
}
