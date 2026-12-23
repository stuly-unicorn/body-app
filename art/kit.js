// Extra building blocks for the sports pictures: hard-edged panels, wheels, snake-like bodies, glows and materials.
import { Canvas, limb, fill, curve, paint, path, line, ramp, hex, mix, noise } from './pixel.js';
import { W, H, BG, C, L, O } from './tissue.js';

export const M = {
  rust: ramp('#1d0f0c', '#5a2a1a', '#8a4526', '#b0683a', '#d39a5e'),
  steel: ramp('#10151f', '#3a4352', '#626d7e', '#8f9aab', '#c9d2de'),
  chrome: ramp('#0d1422', '#4a5a72', '#92a5bd', '#d3dfea', '#ffffff'),
  black: ramp('#04060b', '#12161f', '#212735', '#38415a', '#6a7694'),
  rubber: ramp('#030408', '#0f1219', '#1b202b', '#2b3240', '#4a5467'),
  brown: ramp('#1c0f0a', '#4a2c1c', '#6f4529', '#96653d', '#c39560'),
  red: ramp('#2a0610', '#8c1226', '#cf2636', '#f2564f', '#ffa08a'),
  mint: ramp('#0c2a2a', '#2f7f74', '#5bb8a4', '#94dcc6', '#d8faec'),
  blue: ramp('#071330', '#1b3f9c', '#2f6be0', '#6ba4ff', '#c8e0ff'),
  yellow: ramp('#3a2606', '#b9790f', '#f2b824', '#ffe06a', '#fff7cf'),
  white: ramp('#36425e', '#98a8c0', '#cdd8e4', '#eef3f8', '#ffffff'),
  green: ramp('#06231c', '#146b4f', '#23a06f', '#5ccf93', '#b5f2c4'),
  cream: ramp('#4a3824', '#c39a62', '#e8c98c', '#f8e6b8', '#fffbe6'),
};

// Remembers a picture that does not move, so only the moving parts are drawn for every frame.
const still = new Map();
export function once(key, drawIt) {
  if (!still.has(key)) { const c = new Canvas(W, H); drawIt(c); still.set(key, c); }
  const c = new Canvas(W, H); c.data.set(still.get(key).data);
  return c;
}
export const poly = (pts) => fill(W, H, pts); // straight edges, unlike the soft blobs of the body
export const put = (c, mask, colors, round = 4, options = {}) => { paint(c, mask, colors, { round, ...options }); return mask; };
export const ring = (x, y, r, thick) => O(x, y, r).minus(O(x, y, r - thick));
export function tubeAlong(c, pts, r, colors, round = r + 0.8) { // a bent pipe
  const p = curve(pts, false, 8), m = L(p[0], p[1], r);
  for (let i = 1; i + 1 < p.length; i++) limb(W, H, p[i], p[i + 1], r, r, m);
  return put(c, m, colors, round);
}
export const stroke = (c, pts, color, inside = null) => path(pts, (x, y) => { if (!inside || inside.has(x, y)) c.set(x, y, color); });
export function glowLine(c, pts, bright = C.cyan[3], soft = C.cyan[2]) {
  path(pts, (x, y) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.blend(x + i, y + j, soft, 0.5); });
  path(pts, (x, y) => c.set(x, y, bright));
}
// Colors a pixel a little. Outside the picture it glows against the dark film.
export const tint = (c, x, y, color, amount) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; if (c.get(x, y) < 0) c.set(x, y, mix(BG, color, amount)); else c.blend(x, y, color, amount); };
export function halo(c, x0, y0, r, color, strength, everywhere = true) {
  for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) {
    const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r;
    if (d < 1 && x >= 0 && y >= 0 && x < W && y < H && (d < 0.75 || (x + y) % 2) && (everywhere || c.get(x, y) >= 0)) tint(c, x, y, color, strength * (d < 0.4 ? 1 : d < 0.7 ? 0.6 : 0.3));
  }
}
export function sparkle(c, x, y, color = 0xffffff, size = 2) {
  c.set(x, y, color);
  for (let k = 1; k <= size; k++) for (const [i, j] of [[k, 0], [-k, 0], [0, k], [0, -k]]) c.blend(x + i, y + j, color, 1 - k / (size + 1));
}
export function bolt(c, x, y) { for (const [i, j, k] of [[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 2], [0, -1, 4], [-1, 0, 4]]) c.set(x + i, y + j, C.titan[k]); }

// A long round body, such as a snake, painted from its tail to its head so that later coils lie on top.
//   radius(t)            thickness at t = 0 (tail) to 1 (head)
//   color(s, v, tone)    s = distance along in pixels, v = -1..1 across, tone = 1..4 from dark to light
export function ribbon(c, pts, radius, color, dark) {
  const p = curve(pts, false, 14), d = [0];
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const len = d.at(-1); let k = 0;
  for (let s = 0; s <= len; s += 0.35) {
    while (k < d.length - 2 && d[k + 1] < s) k++;
    const f = (s - d[k]) / (d[k + 1] - d[k] || 1), x = p[k][0] + (p[k + 1][0] - p[k][0]) * f, y = p[k][1] + (p[k + 1][1] - p[k][1]) * f;
    const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 2)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n, r = radius(s / len);
    for (let o = -r - 1.1; o <= r + 1.1; o += 0.45) {
      const px = Math.floor(x + nx * o), py = Math.floor(y + ny * o), v = o / r;
      if (Math.abs(o) > r) { c.set(px, py, dark); continue; }
      const lift = Math.sqrt(Math.max(0, 1 - v * v)), light = -(nx * v * 0.55 + ny * v * 0.7) + lift * 0.62;
      c.set(px, py, color(s, v, light > 0.86 ? 4 : light > 0.5 ? 3 : light > 0.1 ? 2 : 1));
    }
  }
  return len;
}

export function wheel(c, x, y, r, { tire = 5, spokes = 10, rim = M.chrome, spin = 0, disc = false } = {}) {
  const inner = r - tire;
  for (let i = 0; i < spokes; i++) { const a = ((i / spokes) + spin) * Math.PI * 2; line(x, y, x + Math.cos(a) * inner, y + Math.sin(a) * inner, (px, py) => c.set(px, py, rim[i % 2 ? 2 : 3])); }
  put(c, ring(x, y, inner + 0.6, 1.8), rim, 2, { outline: false });
  put(c, ring(x, y, r, tire), M.rubber, 3);
  for (let i = 0; i < 28; i++) { const a = ((i / 28) + spin) * Math.PI * 2; c.set(x + Math.cos(a) * (r - 0.7), y + Math.sin(a) * (r - 0.7), M.rubber[4]); }
  if (disc) { put(c, ring(x, y, inner * 0.66, 2.2), M.steel, 2, { outline: false }); for (let i = 0; i < 8; i++) { const a = (i / 8 + spin) * Math.PI * 2; c.set(x + Math.cos(a) * inner * 0.55, y + Math.sin(a) * inner * 0.55, M.steel[0]); } }
  put(c, O(x, y, 2.8), rim, 2);
}

// The small picture for the sports button: a trophy, 20 x 18.
const LOGO = `...kkkkkkkkkkkkkk...
...kYYyyyyyyyyook...
.kkkkYyyyyyyyyokkkk.
kyykkYyyyyyyyyokkyyk
kykkkYyyywyyyyokkkyk
kyk.kYyywwwyyyok.kyk
kyykkYywwwwwyyokkyyk
.kyykYyywwwyyyokyyk.
..kkkkYyywyyyokkkk..
.....kYyyyyyyok.....
......kYyyyyok......
.......kYyyok.......
........kyok........
........kyok........
.......kYyyok.......
.....kkkkkkkkkk.....
.....kbbbbbbbbk.....
.....kkkkkkkkkk.....`.split('\n');
export function drawSportsLogo() {
  const c = new Canvas(20, 18), key = { k: M.yellow[0], y: M.yellow[2], Y: M.yellow[4], o: M.yellow[1], w: 0xffffff, b: M.brown[2] };
  LOGO.forEach((row, y) => [...row].forEach((ch, x) => { if (key[ch] !== undefined) c.set(x, y, key[ch]); }));
  return c;
}
