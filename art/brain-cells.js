// The neurons: one cluster for every course. The first test grows the branches, the second one insulates the wiring,
// and every further test adds a small neuron. Everything grows to the same size: a grade sets only color, light and speed.
import { mix, noise, ramp, hex } from './pixel.js';
import { TAU, clamp, fine, glow, turn } from './gut-kit.js';
import { lerp } from './tissue.js';

const WHITE = hex('#ffffff');
const COLORS = [[0, ramp('#12164a', '#2f3f9c', '#5a70d0', '#93a6ea', '#cdd8ff')], [0.35, ramp('#0a2a66', '#1c62c8', '#3c9af2', '#8ccaff', '#dcf0ff')], [0.6, ramp('#04404a', '#0e9aaa', '#25dadf', '#90f7ec', '#ecffff')], [0.74, ramp('#23506e', '#7cc6dc', '#c9f2fa', '#ecfdff', '#ffffff')], [0.86, ramp('#5a3404', '#cf8a1c', '#ffc640', '#ffe88e', '#fffbe0')], [1, ramp('#7a3a08', '#ffa02e', '#ffd84e', '#fff3ae', '#ffffff')]];
const PEARL = ['#ff9fe2', '#c4a4ff', '#8fdcff', '#a4ffd6', '#fff0a8'].map(hex);
export const pearl = (v) => { const p = turn(v) * PEARL.length, i = Math.floor(p); return mix(PEARL[i % PEARL.length], PEARL[(i + 1) % PEARL.length], p - i); }; // pass: the colors of a pearl, always moving
const SLEEP = ramp('#33204a', '#6d5488', '#a58cbc', '#d3bfe0', '#f4eaff'); // waiting for its first result
// Five shades for one result, from dark to light. at: a number that says where in the pearl we are.
export function shades(shine, at = 0) {
  if (!shine) return SLEEP;
  if (shine.pass) { const c = pearl(at); return [mix(c, hex('#2a1a4a'), 0.72), mix(c, hex('#5a4a9a'), 0.35), c, mix(c, WHITE, 0.45), WHITE]; }
  let i = 0; while (i < COLORS.length - 2 && shine.power > COLORS[i + 1][0]) i++;
  const [a, one] = COLORS[i], [b, two] = COLORS[i + 1], k = clamp((shine.power - a) / (b - a)); return one.map((c, n) => mix(c, two[n], k));
}
export const bright = (shine) => (shine ? 0.35 + 0.65 * shine.power : 0.18);
export const speed = (shine) => (shine ? 1 + Math.round(shine.power * 2) : 1); // whole rounds in one loop, so the loop closes

// The branches of a neuron: lines from the middle outward, each with the moment it starts and ends growing.
const trees = new Map();
export function tree(seed, size, arms = 6) {
  const key = `${seed}/${size}/${arms}`; if (trees.has(key)) return trees.get(key);
  const out = []; let n = 0; const rnd = () => noise(n++, seed, 61);
  const grow = (x, y, a, len, level, from) => {
    const to = from + len / (size * 1.7), pts = [[x, y]], bend = (rnd() - 0.5) * 0.5, steps = Math.max(2, Math.round(len / 2));
    for (let k = 0; k < steps; k++) { a += bend / steps * 2 + (rnd() - 0.5) * 0.45; x += Math.cos(a) * (len / steps); y += Math.sin(a) * (len / steps); pts.push([x, y]); }
    out.push({ pts, level, from, to: Math.min(1, to) });
    if (level < (size > 20 ? 3 : 2) && len > 2) for (const side of level === 2 && rnd() < 0.4 ? [1] : [-1, 1]) grow(x, y, a + side * (0.35 + rnd() * 0.5), len * (0.62 + rnd() * 0.2), level + 1, to);
  };
  const first = rnd() * TAU; for (let k = 0; k < arms; k++) grow(0, 0, first + (k / arms) * TAU + (rnd() - 0.5) * 0.5, size * (0.36 + rnd() * 0.12), 0, 0);
  trees.set(key, out); return out;
}
// Walks along a line of points and calls fn(x, y, part) for every half pixel, up to the part that has grown.
export function along(pts, fn, until = 1) {
  const n = pts.length - 1; for (let i = 0; i < n * until; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2)); for (let k = 0; k < m; k++) { const u = (i + k / m) / n; if (u > until) return; fn(lerp(ax, bx, k / m), lerp(ay, by, k / m), u); } }
}
export const point = (pts, u) => { const v = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(v)); return [lerp(pts[i][0], pts[i + 1][0], v - i), lerp(pts[i][1], pts[i + 1][1], v - i)]; };
export const bow = (a, b, lift, n = 14) => { // a gentle curve from a to b
  const dx = b[0] - a[0], dy = b[1] - a[1], mx = (a[0] + b[0]) / 2 - dy * lift, my = (a[1] + b[1]) / 2 + dx * lift; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1]]; });
};

// cell: { x, y, seed, wire (points to the middle of the region), branches, wiring, extras } and each of those is null or { shine, grow }.
export const cellSize = 12;
const extraSpot = (cell, k) => { const a = noise(cell.seed, k, 62) * TAU + k * 2.4, r = 9 + (k % 3) * 1.5; return [cell.x + Math.cos(a) * r, cell.y + Math.sin(a) * r]; };
// far: 0 to 1, how much the whole brain has become a galaxy. Then a neuron turns into a star, and its branches into fine light.
export function drawCell(p, cell, far = 0) { // everything that stands still
  const { x, y, seed, wire, branches, wiring, extras } = cell, hue = seed * 0.137, best = branches ?? wiring, col = shades(best?.shine, hue), w = wiring ? shades(wiring.shine, hue + 0.2) : SLEEP;
  if (best) { glow(p, x, y, 15, hex('#05040f'), 0.75 - 0.45 * far); }
  if (best) glow(p, x, y, 7 + 8 * bright(best.shine) * (best.grow ?? 1), col[2], 0.5 * bright(best.shine));
  // wiring: a thin thread at first, then a row of insulating beads
  const thin = 1 - 0.55 * far;
  along(wire, (a, b, u) => { if (u * 30 % 3 < 1.6 || wiring) p(a, b, wiring ? w[1] : col[1], (wiring ? 0.9 : 0.6) * thin); });
  if (wiring) { const len = wire.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - wire[i - 1][0], q[1] - wire[i - 1][1]) : 0), 0), beads = Math.max(2, Math.round(len / 6.2)); for (let k = 0; k < beads; k++) if (far < 0.5 && (k + 1) / beads <= (wiring.grow ?? 1) + 0.001) { const from = (k + 0.24) / beads, to = (k + 0.86) / beads; for (let q = 0; q <= 8; q++) { const [a, b] = point(wire, lerp(from, to, q / 8)), r = q === 0 || q === 8 ? 0.8 : 1.1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const d = Math.hypot(i, j); if (d <= r) p(a + i, b + j, j < 0 || i < 0 ? w[3] : j + i > 0 ? w[1] : w[2]); } } } const [ea, eb] = wire.at(-1); if ((wiring.grow ?? 1) >= 1) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) p(ea + i, eb + j, i || j ? w[2] : w[4], thin); }
  // branches
  const size = branches ? cellSize : 6, g = branches ? clamp(branches.grow ?? 1) * 0.6 + 0.4 : 1;
  for (const b of tree(seed, size, branches ? 6 : 5)) { if (!branches && b.level > 0) continue; const until = clamp((g - b.from) / (b.to - b.from || 1)); if (!until) continue; along(b.pts, (a, c, u) => { p(x + a, y + c, b.level === 0 ? col[3] : b.level === 1 ? col[2] : mix(col[2], col[1], 0.4), thin); if (b.level === 0 && u < 0.6 && far < 0.5) p(x + a + 1, y + c, col[2], 0.7); }, until); if (branches && until >= 1 && b.level >= 2) { const [a, c] = b.pts.at(-1); p(x + a, y + c, col[4], (0.5 + 0.5 * bright(branches.shine)) * thin); } }
  for (const [k, e] of extras.entries()) { const [a, b] = extraSpot(cell, k), s = shades(e.shine, hue + k * 0.17), r = (e.shine ? 2.5 : 1.6) * (e.grow ?? 1); if (e.shine) glow(p, a, b, 7 * bright(e.shine) + 2, s[2], 0.5 * bright(e.shine)); along([[a, b], [x, y]], (i, j) => p(i, j, s[1], 0.8)); for (const t of tree(seed + 40 + k, 4.5, 5)) if (e.shine && t.level < 1) along(t.pts, (i, j) => p(a + i, b + j, s[2], 0.9), e.grow ?? 1); body(p, a, b, r, s); }
  body(p, x, y, best ? lerp(3.6, 2.6, far) : 3, col); if (far && best?.shine) star(p, x, y, 5 + 4 * bright(best.shine), far, mix(col[3], WHITE, 0.4));
}
function body(p, x, y, r, col) { for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) { const d = Math.hypot(i, j); if (d > r + 0.8) continue; const v = Math.hypot(i + r * 0.35, j + r * 0.4) / r; p(x + i, y + j, d > r - 0.2 ? col[0] : v < 0.45 ? col[4] : v < 0.85 ? col[3] : v < 1.2 ? col[2] : col[1]); } }

// Signals and light. t runs 0 to 1.
export function runCell(p, cell, t) {
  const { x, y, seed, wire, branches, wiring, extras } = cell, hue = seed * 0.137, w = t * TAU;
  const best = branches ?? wiring; if (!best?.shine) { p(x - 1, y - 1, WHITE, 0.4 + 0.3 * Math.sin(w + seed)); return; }
  const col = shades(best.shine, hue + t * (best.shine.pass ? 1 : 0)), k = bright(best.shine);
  if (best.shine.pass) { for (const b of tree(seed, cellSize, 6)) if (branches) along(b.pts, (a, c, u) => p(x + a, y + c, pearl(hue + t - (b.level + u) * 0.16), 0.85), clamp(((branches.grow ?? 1) - b.from) / (b.to - b.from || 1))); body(p, x, y, 4, col); }
  glow(p, x, y, 5 + 3.4 * k + Math.sin(w + seed) * 0.8, col[4], 0.5 * k);
  if (branches) for (const [n, b] of tree(seed, cellSize, 6).entries()) if (b.level < 2) { const u = turn(t * speed(branches.shine) + n * 0.29), until = clamp(((branches.grow ?? 1) - b.from) / (b.to - b.from || 1)); if (u < until) { const [a, c] = point(b.pts, 1 - u); p(x + a, y + c, WHITE, 0.35 + 0.65 * k); } } // signals coming in
  if (wiring) { const s = shades(wiring.shine, hue + 0.2 + t), n = speed(wiring.shine), q = bright(wiring.shine); for (let m = 0; m < 2; m++) { const u = turn(t * n + m / 2 + seed * 0.21); if (u < (wiring.grow ?? 1)) for (let d = 0; d < 5; d++) { const [a, b] = point(wire, u - d * 0.022); p(a, b, d ? s[3] : WHITE, (1 - d / 5) * (0.4 + 0.6 * q)); if (!d) { glow(p, a, b, 3 + 4 * q, s[3], 0.6 * q); } } } } // and going out
  for (const [n, e] of extras.entries()) if (e.shine) { const [a, b] = extraSpot(cell, n), u = turn(t * speed(e.shine) + n * 0.37); p(lerp(a, x, u), lerp(b, y, u), WHITE, 0.4 + 0.6 * bright(e.shine)); }
  if (!best.shine.pass && best.shine.power > 0.82) star(p, x, y, 5 + Math.sin(w * 2 + seed) * 2, 0.75); // the best results sparkle
}
export function star(p, x, y, r, k = 1, color = WHITE) { for (let i = 1; i <= r; i++) { const v = k * (1 - i / (r + 1)); for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) p(x + a, y + b, color, v); } p(x, y, WHITE, k); }
