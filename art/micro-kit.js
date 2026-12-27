// Shared tools for the microscope views of the liver and the kidneys: shading, small round things, tubes, and the lens that opens between two views.
import { Canvas, hex, mix, noise, ramp } from './pixel.js';
import { lerp } from './tissue.js';
import { fine, clamp, TAU } from './gut-kit.js';

export const N = 13, shades = (...c) => fine(ramp(...c), N), WHITE = hex('#ffffff'), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], clamp(k)));
export const tone = (list, v, x, y) => list[Math.round(clamp(v + ((x + y) % 2 ? 0.22 : -0.22), 0, N - 1))];
export const pen = (c) => (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= c.w || y >= c.h) return; const i = y * c.w + x; c.data[i] = k >= 1 ? v : mix(c.data[i], v, k); };
export const orb = (p, x0, y0, r, col, k = 1) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) p(x, y, col[Math.round(clamp(8 - ((dx * 0.62 + dy * 0.78) / r) * 4.6, 1, N - 1))], k); else if (d < r + 0.8) p(x, y, col[0], 0.6 * k); } };
// Any oval: fn(d, u, v, dx, dy) gives the color, d runs 0 in the middle to 1 at the edge.
export const oval = (p, x0, y0, rx, ry, a, fn) => { const m = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a); for (let y = Math.floor(y0 - m); y <= y0 + m; y++) for (let x = Math.floor(x0 - m); x <= x0 + m; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = Math.hypot(u, v); if (d <= 1) p(x, y, fn(d, u, v, dx, dy)); } };
export const tube = (p, pts, r, col, k = 1) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l; for (let j = 0; j <= l; j += 0.6) for (let o = -r - 0.8; o <= r + 0.8; o += 0.6) { const lit = (o * (nx * 0.6 + ny * 0.8)) / r; p(lerp(ax, bx, j / l) + nx * o, lerp(ay, by, j / l) + ny * o, Math.abs(o) > r ? col[0] : col[Math.round(clamp(7.4 - lit * 4, 1, N - 1))], Math.abs(o) > r ? 0.55 * k : k); } } };

// A smooth line through points, with at(s) for the place after s pixels: [x, y, dx, dy].
export function curve(pts) {
  const out = [], P = (i) => pts[clamp(i, 0, pts.length - 1)], q = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); let len = 0;
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 60; k++) { const u = k / 60, x = q(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0], u), y = q(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], u), last = out.at(-1); if (last) len += Math.hypot(x - last[0], y - last[1]); out.push([x, y, len]); }
  const [ex, ey] = pts.at(-1), z = out.at(-1); len += Math.hypot(ex - z[0], ey - z[1]); out.push([ex, ey, len]);
  const at = (s) => { s = clamp(s, 0, len); let a = 0, b = out.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (out[m][2] <= s) a = m; else b = m; } const [x1, y1, l1] = out[a], [x2, y2, l2] = out[b], l = l2 - l1 || 1, u = (s - l1) / l, n = Math.hypot(x2 - x1, y2 - y1) || 1; return [lerp(x1, x2, u), lerp(y1, y2, u), (x2 - x1) / n, (y2 - y1) / n]; };
  return { len, at };
}
// For every pixel near a line: how far away it is (d), how far along (s), and on which side (e).
export function field(line, W, H, reach) {
  const d = new Float32Array(W * H).fill(1e9), s = new Float32Array(W * H), e = new Int8Array(W * H);
  for (let l = 0; l <= line.len; l += 0.5) { const [x0, y0, dx, dy] = line.at(l); for (let y = Math.max(0, Math.floor(y0 - reach)); y <= Math.min(H - 1, y0 + reach); y++) for (let x = Math.max(0, Math.floor(x0 - reach)); x <= Math.min(W - 1, x0 + reach); x++) { const ox = x + 0.5 - x0, oy = y + 0.5 - y0, n = Math.hypot(ox, oy), i = y * W + x; if (n < d[i]) { d[i] = n; s[i] = l; e[i] = ox * -dy + oy * dx < 0 ? -1 : 1; } } }
  return { d, s, e };
}

// Zooming in from one picture (a) to a closer one (b) of the same size. p runs 0 to 1: a round window opens at the spot x, y and the picture inside it grows.
export function lens(a, b, p, [fx, fy]) {
  if (p <= 0) return a; if (p >= 1) return b;
  const { w: W, h: H } = a, out = new Canvas(W, H), ease = smooth(p), big = 1 + ease * 6, r = 6 + Math.hypot(W, H) * 0.52 * ease ** 0.9, over = clamp((p - 0.45) / 0.4), mx = lerp(fx, W / 2, ease), my = lerp(fy, H / 2, ease), line = [hex('#d8fbff'), hex('#3cc4f0'), hex('#38488c')];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = Math.hypot(x + 0.5 - mx, y + 0.5 - my);
    if (d > r + 4) out.data[i] = a.data[i]; else if (d > r) out.data[i] = line[d < r + 1.4 ? 0 : d < r + 2.8 ? 1 : 2];
    else out.data[i] = noise(x >> 1, y >> 1, 6) < over ? b.data[i] : a.data[clamp(Math.floor(fy + (y - my) / big), 0, H - 1) * W + clamp(Math.floor(fx + (x - mx) / big), 0, W - 1)];
  }
  return out;
}

// ---- things that show up in more than one view --------------------------------------------------------------------------------------------
export const RED = shades('#4a0410', '#8c101c', '#cc2a2c', '#f05a48', '#ffa890'), BLUE = shades('#140c44', '#2c2484', '#4a4cc0', '#7c88e8', '#c0ccff'), SEED = shades('#1e0c3e', '#3c2070', '#6440a4', '#9068cc', '#c0a0ea'), GUARD = shades('#241452', '#5040a0', '#8c80d8', '#c4bcf4', '#f0ecff');
export const SCAR = shades('#5a4a50', '#8a767a', '#b8a4a2', '#dccdc6', '#f6eee6'), DISC = shades('#30040c', '#7a0c1c', '#bc1e2c', '#e8483c', '#ff8a6c', '#ffd0b8'), SUGAR = shades('#7a4a00', '#c88810', '#ffc52e', '#ffe680', '#fffbe0'), NA = shades('#063c6a', '#1070b8', '#30a8f0', '#8cd8ff', '#e6f8ff'), KA = shades('#3a5a08', '#6c9c14', '#a8d83c', '#d8f890', '#f8ffe0'), PUMP = shades('#0a4a44', '#128478', '#26c4ac', '#7cf0d8', '#e0fff8');
export const sugar = (p, x, y, k = 1, size = 1, col = SUGAR) => { const m = Math.ceil(5 * size); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const d = Math.max(Math.abs(i) * 0.87 + Math.abs(j) * 0.5, Math.abs(j)) / size; if (d <= 4.4) p(x + i, y + j, d > 3.3 ? col[2] : col[Math.round(clamp(9 - ((i + j) * 0.7) / size, 5, 12))], k); } };
export const disc = (p, x, y, r, flat, a, k = 1) => oval((X, Y, v) => p(X, Y, v, k), x, y, r, r * flat, a, (d, u, v, dx, dy) => (d > 0.86 ? DISC[2] : DISC[Math.round(clamp((d < 0.5 ? 4.4 : 7.4) - ((dx + dy) / r) * 1.3, 2, 10))])); // a red blood cell
export { clamp, lerp, TAU };
