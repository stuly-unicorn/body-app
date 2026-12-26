// Shared tools for the gut pictures: fine shading, soft light, small round bodies and the microbes.
import { mix, noise, ramp } from './pixel.js';
import { lerp } from './tissue.js';

export const W = 332, H = 360, TAU = Math.PI * 2;
export const FAR = 1, MID = 2, RAIL = 3, FRONT = 4, STREET = 5; // z: how near something is. 9 is the gut itself
export const turn = (v) => ((v % 1) + 1) % 1, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const at = (x, y) => y * W + x, within = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

// Turns a few key colors into many small steps, for smooth shading with small pixels.
export const fine = (colors, n = 9) => Array.from({ length: n }, (_, i) => { const p = (i / (n - 1)) * (colors.length - 1), a = Math.min(colors.length - 2, Math.floor(p)); return mix(colors[a], colors[a + 1], p - a); });
export const soft = (x, y, size, seed) => { // smooth random patches
  const a = x / size, b = y / size, i = Math.floor(a), j = Math.floor(b), u = (a - i) ** 2 * (3 - 2 * (a - i)), v = (b - j) ** 2 * (3 - 2 * (b - j));
  return lerp(lerp(noise(i, j, seed), noise(i + 1, j, seed), u), lerp(noise(i, j + 1, seed), noise(i + 1, j + 1, seed), u), v);
};
export const pick = (colors, v, x, y) => colors[Math.max(0, Math.min(colors.length - 1, Math.floor(v + 0.5 + ((x + y) % 2 ? 0.22 : -0.22))))]; // a checkered edge between two shades

// Draws inside a shape, unless something nearer is already there. A strength below 1 mixes with what is there.
export const pen = (c, z, clip, layer, mark = false) => (x, y, color, k = 1) => {
  x = Math.floor(x); y = Math.floor(y); if (!clip.has(x, y)) return;
  const i = y * c.w + x; if (z[i] > layer) return;
  c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); if (mark && k >= 0.5) z[i] = layer;
};
const BANDS = Array.from({ length: 8 }, (_, i) => (i / 6) ** 1.4);
export function glow(p, x0, y0, r, color, k) { // soft light in flat bands
  for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const v = (1 - Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r) * 6 + ((x + y) % 2 ? 0.3 : -0.3); if (v >= 1) p(x, y, color, k * BANDS[Math.floor(v)]); }
}
export function ball(p, x0, y0, r, col) { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) p(x, y, col[clamp(Math.round(4.8 - ((dx * 0.6 + dy * 0.8) / r) * 3.6), 1, 8)]); else if (d < r + 0.9) p(x, y, col[0], 0.8); } }
export function tubeLine(p, x1, y1, x2, y2, r, col) { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) || 1, nx = -(y2 - y1) / n, ny = (x2 - x1) / n; for (let k = 0; k <= n; k += 0.5) for (let o = -r - 1; o <= r + 1; o += 0.5) { const v = (o * (nx * 0.6 + ny * 0.8)) / r; p(lerp(x1, x2, k / n) + nx * o, lerp(y1, y2, k / n) + ny * o, Math.abs(o) > r ? col[0] : col[clamp(Math.round(5 - v * 3), 1, 8)]); } }

// A soft little body along a line of points: rods, balls, spirals and branches.
export function critter(c, clip, lines, r, colors, spots = 0) {
  const near = new Map();
  for (const pts of lines) for (let i = 0; i < Math.max(1, pts.length - 1); i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1.5); y <= Math.max(ay, by) + r + 1.5; y++) for (let x = Math.floor(Math.min(ax, bx) - r - 1.5); x <= Math.max(ax, bx) + r + 1.5; x++) {
      if (!within(x, y)) continue;
      const k = Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / len)), ox = x + 0.5 - ax - dx * k, oy = y + 0.5 - ay - dy * k, d = Math.hypot(ox, oy), old = near.get(at(x, y));
      if (d <= r + 1.1 && (!old || d < old[0])) near.set(at(x, y), [d, (ox * 0.65 + oy * 0.8) / r, Math.floor(k * 9) + i * 9]);
    }
  }
  for (const [i, [d, lean, k]] of near) if (clip.d[i]) { if (d > r) c.data[i] = mix(c.data[i], colors[0], 0.85); else { let v = 4.6 - lean * 3.4; if (d > r - 1 && lean > 0.2) v -= 1; if (spots && k % spots === 1 && d < r * 0.55) v -= 2.4; c.data[i] = colors[Math.max(1, Math.min(8, Math.round(v)))]; } }
}
export const KINDS = [
  { colors: ramp('#04302e', '#0b7a72', '#17b3a0', '#4fe6c4', '#d2fff0'), make: (g) => ({ r: 3, lines: [g([[-5.4, 0], [5.4, 0]])], tail: true, spots: 3 }) }, // rods
  { colors: ramp('#4a3204', '#c08a12', '#f2c02c', '#ffe56e', '#fffbd6'), make: (g) => ({ r: 2.7, lines: g([[-3, -2.4], [3, -2.8], [0, 2.6], [6, 2.2], [-5.4, 2.4]]).map((p) => [p]) }) }, // bunches of balls
  { colors: ramp('#260a52', '#6a2fc0', '#9a5cf0', '#c79aff', '#f2e4ff'), make: (g, w) => ({ r: 1.9, lines: [g(Array.from({ length: 19 }, (_, i) => [(i - 9) * 1.4, Math.sin(i * 0.72 + w) * 3.3]))] }) }, // spirals
  { colors: ramp('#4a1c04', '#c2560f', '#f58a2b', '#ffb768', '#fff0d2'), make: (g) => ({ r: 2.4, lines: [g([[-7, 0], [0.8, 0]]), g([[0.8, 0], [6, -4.8]]), g([[0.8, 0], [6, 4.8]])], spots: 4 }) }, // forked
  { colors: ramp('#143a08', '#3f9a1e', '#74cf34', '#b4f25e', '#f0ffcc'), make: (g, w) => ({ r: 2.6, lines: g([-10, -5, 0, 5, 10].map((x, i) => [x, Math.sin(i * 1.1 + w) * 1.9])).map((p) => [p]) }) }, // chains
  { colors: ramp('#062a5a', '#1668c8', '#35a0f5', '#86d0ff', '#e6f7ff'), make: (g) => ({ r: 4.3, lines: [g([[-3.2, 0], [3.2, 0]])], hairs: true, spots: 3 }) }, // big hairy ones
].map((k) => ({ ...k, colors: fine(k.colors) }));
let list = null;
export function homes(COLON) { // where every microbe lives, spread evenly through the hollow
  if (list) return list;
  list = [];
  for (let i = 0; i < 2600 && list.length < 126; i++) {
    const s = 12 + noise(i, 1, 51) * (COLON.len - 52), o = (noise(i, 2, 51) - 0.5) * 35, p = COLON.point(s, o);
    if (p[1] < H - 8 && list.every((m) => Math.hypot(m.p[0] - p[0], m.p[1] - p[1]) > 12.4)) list.push({ p, kind: list.length % 6, turn: noise(i, 3, 51) * Math.PI * 2, id: list.length });
  }
  return list;
}

// The ground under something w wide that starts at x.
export const base = (row, x, w) => Math.max(row[x] || 0, row[x + (w >> 1)] || 0, row[x + w - 1] || 0);
export const DECK = 284; // the platform across the long part on the right, where the biggest tower stands
