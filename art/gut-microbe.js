// The little microbes with faces that this week's points bring into the stomach.
import { hex, noise } from './pixel.js';
import { lerp } from './tissue.js';
import { TAU, KINDS, clamp } from './gut-kit.js';
import { N } from './gut-towers.js';

const INK = hex('#12081f');
const box = (p, x, y, w, h, color, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, color, k); };
const oval = (p, x, y, rx, ry, color, k) => { for (let j = Math.floor(-ry); j <= ry; j++) for (let i = Math.floor(-rx); i <= rx; i++) if ((i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2 <= 1) p(x + i, y + j, color, k); };

function flesh(p, lines, r, col, { spots = 0 } = {}) { // a soft round body along lines of points
  const segs = lines.flatMap((q) => (q.length < 2 ? [[...q[0], ...q[0]]] : q.slice(1).map((b, i) => [...q[i], ...b]))); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [a, b, d, e] of segs) { x0 = Math.min(x0, a, d); x1 = Math.max(x1, a, d); y0 = Math.min(y0, b, e); y1 = Math.max(y1, b, e); }
  for (let y = Math.floor(y0 - r - 2); y <= y1 + r + 1; y++) for (let x = Math.floor(x0 - r - 2); x <= x1 + r + 1; x++) {
    let best = 1e9, ox = 0, oy = 0; for (const [ax, ay, bx, by] of segs) { const dx = bx - ax, dy = by - ay, k = clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), u = x + 0.5 - ax - dx * k, v = y + 0.5 - ay - dy * k, d = u * u + v * v; if (d < best) { best = d; ox = u; oy = v; } }
    const d = Math.sqrt(best) / r; if (d > 1 + 1.15 / r) continue; if (d > 1) { p(x, y, col[0]); continue; }
    const nx = ox / r, ny = oy / r, nz = Math.sqrt(1 - d * d); let v = 1.6 + 6.4 * clamp(0.34 - nx * 0.42 - ny * 0.5 + nz * 0.3, 0, 1); if (nx > 0.55 && ny > -0.3 && d > 0.78) v += 1.6; if (spots && d < 0.75 && noise(Math.floor((x - x0) / 2.4), Math.floor((y - y0) / 2.4), spots) > 0.86) v -= 1.7; p(x, y, col[clamp(Math.round(v + ((x + y) % 2 ? 0.12 : -0.12)), 1, 8)]);
  }
}
const thread = (p, x, y, n, dx, dy, wave, color) => { for (let j = 0; j < n; j += 0.5) { const w = Math.sin(j * 0.45 - wave) * Math.min(3, j * 0.22); p(x + dx * j + dy * w, y + dy * j - dx * w, color, 1 - (j / n) * 0.4); } };
function face(p, x, y, s, look = 0, shut = false, mouth = 1) { // two eyes, a smile and rosy cheeks
  if (s < 0.95) { for (const m of [-1, 1]) { const ex = Math.round(x + m * 1.7 + look); box(p, ex - 1, y - 2, 3, 3, N.white, 0.85); box(p, ex, y - 1, 1, 2, INK); } return; }
  const r = 1.25 * s, gap = 2.3 * s; for (const m of [-1, 1]) { const ex = x + m * gap; if (shut) { for (let i = -r; i <= r; i++) p(ex + i, y, INK); continue; } oval(p, ex, y, r, r * 1.2, N.white); oval(p, ex + look * s * 0.5, y + 0.3 * s, r * 0.55, r * 0.7, INK); p(ex + look * s * 0.5 - (s > 1.4 ? 1 : 0), y - (s > 1.4 ? 1 : 0), N.white); if (s > 1.2) for (let i = 0; i < s; i++) p(ex + m * r * 1.1 + i - s / 2, y + r * 1.9, N.pink, 0.55); }
  const w = Math.max(1, s * 1.1); for (let i = -w; i <= w; i++) { const v = y + s * 2.5 + (1 - (i / (w + 0.01)) ** 2) * mouth * s * 0.6; p(x + i, v, INK); if (mouth > 1 && Math.abs(i) < w) p(x + i, v - 1, hex('#c0305a')); }
}
const arm = (p, x1, y1, x2, y2, col, s) => { const bx = (x1 + x2) / 2 + (y2 - y1) * 0.15, by = (y1 + y2) / 2 + 2 * s; for (let u = 0; u <= 1; u += 0.04) { const x = lerp(lerp(x1, bx, u), lerp(bx, x2, u), u), y = lerp(lerp(y1, by, u), lerp(by, y2, u), u); p(x, y, col[4]); p(x, y + 1, col[2]); if (s > 1.5) p(x + 1, y, col[5]); } oval(p, x2, y2, s * 0.9, s * 0.9, col[6]); };
// x, y: where it stands. s: size, 1 is about 16 pixels. wave: -1 to 1, a slow swing. Kinds as in the city: 0 rod, 1 balls, 2 spiral, 3 fork, 4 chain, 5 hairy.
export function citizen(p, kind, x, y, s, w, { look = 0, shut = false, mouth = 1, wave = 0, legs = true, back = false } = {}) {
  const col = KINDS[kind].colors, bob = Math.sin(w) * 0.8 * s, foot = (dx) => { if (!legs) return; for (let j = 0; j < 4.8 * s; j++) { p(x + dx * s, y - j, col[2]); p(x + dx * s + 1, y - j, col[3]); } oval(p, x + dx * s + 0.5, y, s * 0.9, s * 0.4, col[3]); }; let fx = x, fy = y;
  if (legs) oval(p, x, y + s * 0.4, 5.4 * s, 1.2 * s, INK, 0.38);
  if (kind === 0) { const top = y - 14.6 * s + bob; thread(p, x + 3 * s, y - 4 * s, 12 * s, 0.85, 0.32, w * 2, col[6]); thread(p, x + 3 * s, y - 5 * s, 10 * s, 0.95, 0.1, w * 2 + 2, col[5]); foot(-2); foot(1.6); flesh(p, [[[x, y - 6.6 * s + bob * 0.4], [x + Math.sin(w) * 0.4 * s, top + 3 * s]]], 4.3 * s, col, { spots: 3 }); fx = x + look * 0.6 * s; fy = top + 3.4 * s; arm(p, x - 4 * s, y - 7.5 * s + bob, x - (7.5 + 0.8 * wave) * s, y - (wave ? 13 + 1.5 * wave : 4) * s + bob, col, s); arm(p, x + 4 * s, y - 7 * s + bob, x + 6.6 * s, y - 4.4 * s + bob, col, s); }
  else if (kind === 1) { foot(-2.4); foot(2); for (const [a, b] of [[-3.6, -11.5], [3.4, -12], [0, -15], [-4.6, -6.4], [4.8, -6.8], [0.2, -8.4]]) flesh(p, [[[x + a * s, y + b * s + bob * (1 + Math.sin(w + a) * 0.3)]]], (a === 0.2 ? 4.3 : 3.4) * s, col); fx = x + 0.2 * s; fy = y - 9.2 * s + bob; }
  else if (kind === 2) { const n = 26, pts = Array.from({ length: n }, (_, i) => [x + Math.sin(i * 0.56 + w) * 3.5 * s * (1 - (i / n) * 0.3), y - 2 * s - (i / (n - 1)) * (12 * s + bob * 1.6)]); foot(0); flesh(p, [pts], 1.55 * s, col); const [a, b] = pts.at(-1); flesh(p, [[[x, b - 1 * s]]], 3.6 * s, col); fx = x; fy = b - 1.6 * s; }
  else if (kind === 3) { foot(-1.6); foot(1.4); const q = Math.sin(w) * 0.9 * s; flesh(p, [[[x, y - 4 * s], [x, y - 9 * s + bob]], [[x, y - 9 * s + bob], [x - 5 * s, y - 15.5 * s + bob + q]], [[x, y - 9 * s + bob], [x + 5 * s, y - 15.5 * s + bob - q]]], 3 * s, col, { spots: 4 }); fx = x; fy = y - 8.6 * s + bob; }
  else if (kind === 4) { for (let i = 4; i >= 0; i--) { const a = x + (i - 2) * 4.3 * s, b = y - 3.6 * s - Math.max(0, Math.sin(w + i * 1.25)) * 1.8 * s - (i ? 0 : 1.4 * s); if (legs) for (let j = 0; j < 2 * s; j++) p(a + Math.sin(w + i) * s * 0.7, y - j, col[2]); flesh(p, [[[a, b]]], (i ? 2.7 : 3.5) * s, col); if (!i) { fx = a; fy = b - 0.6 * s; for (const m of [-1, 1]) { p(a + m * s * 1.5, b - 4.2 * s, col[5]); p(a + m * s * 1.8, b - 5 * s, N.white); } } } }
  else { const m = y - 9.4 * s + bob; foot(-3); foot(2.6); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, far = (8.6 + 1.2 * Math.sin(k * 2.3) + 0.5 * Math.sin(w * 1 + k)) * s, bend = Math.sin(w + k * 0.6) * 0.09; for (let j = 5.5 * s; j < far; j += 0.5) p(x + Math.cos(a + bend * (j / far)) * j * 1.08, m + Math.sin(a + bend * (j / far)) * j * 0.94, col[j > far - 1.4 ? 7 : 4]); } flesh(p, [[[x - 1.2 * s, m], [x + 1.2 * s, m]]], 6.1 * s, col, { spots: 6 }); fx = x + look * 0.8 * s; fy = m - 0.8 * s; if (wave) arm(p, x + 6.5 * s, m + s, x + (10 + wave) * s, m - (5 + 1.5 * wave) * s, col, s); }
  if (!back) face(p, fx, fy, s, look, shut, mouth); return [fx, fy];
}
