// Grows the folds of the brain and writes them to art/brain-folds.js. Only needed again if the shape of the brain changes.
// Run: node tools/brain-folds.js
//
// It lets stripes of an even width grow over the surface until they settle (the Swift-Hohenberg equation, known for making
// patterns like fingerprints and coral). The main grooves are held open, and in every lobe the stripes start out along the
// direction the real folds run.
import { writeFileSync } from 'node:fs';
import { curve, noise } from '../art/pixel.js';
import { cortex, straightLobe, bend, GROOVES } from '../art/brain-shape.js';

const X0 = 28, Y0 = 22, w = 137, h = 104; // one cell is 2 x 2 pixels
const N = w * h, inside = new Uint8Array(N), hold = new Float32Array(N), u = new Float64Array(N), WAVE = 7.4, dx = (Math.PI * 2) / WAVE, dt = 0.45 / (8 / dx ** 2) ** 2 * 1.6;
const cell = (i) => [X0 + (i % w) * 2 + 1, Y0 + Math.floor(i / w) * 2 + 1];
for (let i = 0; i < N; i++) { const [x, y] = cell(i); inside[i] = cortex.has(x, y) ? 1 : 0; }
for (const line of Object.values(GROOVES)) for (const [x, y] of curve(line, false, 40)) { // held open: strong in the middle of a groove
  for (let i = 0; i < N; i++) { const [a, b] = cell(i), d = Math.hypot(a - x, b - y); if (d < 3.4) hold[i] = Math.max(hold[i], 1 - d / 3.6); }
}
// The direction in which folds run, as the angle of the stripes, for every lobe.
const run = { 1: -0.36, 2: 1.25, 3: 1.15, 4: 1.86, 6: -0.1 };
const soft = (x, y, size, seed) => { const a = x / size, b = y / size, i = Math.floor(a), j = Math.floor(b), p = (a - i) ** 2 * (3 - 2 * (a - i)), q = (b - j) ** 2 * (3 - 2 * (b - j)), m = (s, t, k) => s + (t - s) * k; return m(m(noise(i, j, seed), noise(i + 1, j, seed), p), m(noise(i, j + 1, seed), noise(i + 1, j + 1, seed), p), q); };
for (let i = 0; i < N; i++) { const [x, y] = cell(i), a = (run[straightLobe(x, y)] ?? 0) + (soft(x, y, 40, 3) - 0.5) * 2.8, s = -Math.sin(a) * x + Math.cos(a) * y; u[i] = Math.sin((s / (WAVE * 2)) * Math.PI * 2 + (soft(x, y, 30, 4) - 0.5) * 5) * 0.4 + (noise(x, y, 7) - 0.5) * 0.9; }

const near = (i, d) => (inside[i + d] ? i + d : i), left = new Int32Array(N), right = new Int32Array(N), up = new Int32Array(N), down = new Int32Array(N), cells = [];
for (let i = 0; i < N; i++) if (inside[i]) { cells.push(i); left[i] = near(i, -1); right[i] = near(i, 1); up[i] = near(i, -w); down[i] = near(i, w); }
const lap = (f, i) => (f[left[i]] + f[right[i]] + f[up[i]] + f[down[i]] - 4 * f[i]) / dx ** 2, a = new Float64Array(N);
for (let n = 0; n < 5000; n++) {
  for (const i of cells) a[i] = u[i] + lap(u, i);
  for (const i of cells) { const v = u[i]; u[i] = v + dt * (0.55 * v - (a[i] + lap(a, i)) + 0.25 * v * v - v ** 3 - hold[i] * 3.2 * (v + 1.1)); }
}
const lowest = Math.min(...cells.map((i) => u[i])), highest = Math.max(...cells.map((i) => u[i]));
const value = (x, y) => { // read between the cells, and stay on the brain
  let a = (x - X0 - 1) / 2, b = (y - Y0 - 1) / 2; for (let k = 0; k < 40 && !inside[Math.round(b) * w + Math.round(a)]; k++) { a += (68 - a) * 0.03; b += (50 - b) * 0.03; }
  const i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, v = (c, d) => (inside[d * w + c] ? u[d * w + c] : u[Math.round(b) * w + Math.round(a)]);
  return (v(i, j) * (1 - p) + v(i + 1, j) * p) * (1 - q) + (v(i, j + 1) * (1 - p) + v(i + 1, j + 1) * p) * q;
};
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', rows = [];
for (let y = 0; y < h; y++) rows.push(Array.from({ length: w }, (_, x) => { const i = y * w + x; return inside[i] ? LETTERS[Math.round(((value(...bend(...cell(i))) - lowest) / (highest - lowest)) * 63)] : '.'; }).join(''));
writeFileSync(new URL('../art/brain-folds.js', import.meta.url), `// Made by tools/brain-folds.js, not by hand. The height of the brain's folds, one letter for every 2 x 2 pixels.
export const FOLDS = { x: ${X0}, y: ${Y0}, w: ${w}, h: ${h}, letters: '${LETTERS}', rows: \`${rows.join('\n')}\`.split('\\n') };
`);
console.log('folds from', lowest.toFixed(2), 'to', highest.toFixed(2));
