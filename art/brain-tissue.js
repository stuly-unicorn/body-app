// The parts of the brain picture that do not move: the skull around it, the folds, the cerebellum and the stem.
// Every lobe can be plain healthy tissue, clear dark glass with light in its grooves, or anything in between.
import { Canvas, Mask, blob, curve, depth, limb, mix, noise, ramp, hex } from './pixel.js';
import { clamp, fine, soft } from './gut-kit.js';
import { lerp } from './tissue.js';
import { FOLDS } from './brain-folds.js';
import { W, H, cortex, cerebellum, stem, lobe, all } from './brain-shape.js';

export const PINK = fine(ramp('#250a1e', '#5c2342', '#9a4660', '#d57f80', '#f9bfa9', '#ffeadb'), 12);
export const GLASS = fine(ramp('#04040f', '#0b0c28', '#191b4c', '#30387e', '#6d7cc4', '#c8d4ff'), 12);
const BONE = fine(ramp('#060c1c', '#0d1a36', '#1a3158', '#2f5488', '#5c8fc6', '#a9d2f4'), 12);

// ---- height and light -------------------------------------------------------------

const fold = (() => { // the height of the folds, smooth between the saved cells: 0 in a groove, 1 on top
  const { x, y, w, h, letters, rows } = FOLDS, grid = new Float32Array(w * h).fill(-1), out = new Float32Array(W * H);
  rows.forEach((row, j) => [...row].forEach((ch, i) => { grid[j * w + i] = letters.indexOf(ch) / 63; }));
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? -1 : grid[j * w + i]);
  cortex.each((X, Y) => { const a = (X + 0.5 - x - 1) / 2, b = (Y + 0.5 - y - 1) / 2, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j; let s = 0, n = 0; for (const [u, v, k] of [[i, j, (1 - p) * (1 - q)], [i + 1, j, p * (1 - q)], [i, j + 1, (1 - p) * q], [i + 1, j + 1, p * q]]) { const g = at(u, v); if (g >= 0) { s += g * k; n += k; } } out[Y * W + X] = n ? s / n : 0.5; });
  return out;
})();
export const foldAt = (x, y) => { const a = clamp(x, 0, W - 1.01), b = clamp(y, 0, H - 1.01), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, n = j * W + i; return lerp(lerp(fold[n], fold[n + 1], p), lerp(fold[n + W], fold[n + W + 1], p), q); }; // between the pixels too
export const groove = new Float32Array(W * H); // 1 at the bottom of a groove, 0 on top of a fold
cortex.each((x, y) => { groove[y * W + x] = clamp(1 - fold[y * W + x] / 0.42) ** 1.3; });

const rim = depth(all, 16), LIGHT = [-0.5, -0.66, 0.56];
const tone = new Float32Array(W * H), leaf = new Float32Array(W * H); // brightness 0 to 1; leaf: the thin leaves of the cerebellum
{
  const up = new Float32Array(W * H), edge = depth(cortex, 12), low = depth(cerebellum, 14), thin = depth(stem, 9);
  cortex.each((x, y) => { const i = y * W + x, e = Math.min(1, edge[i] / 7); up[i] = (1 - (1 - Math.min(1, fold[i] / 0.8)) ** 2) * 4.6 * (0.35 + 0.65 * e); });
  const H2 = (x, y) => up[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];
  cortex.each((x, y) => {
    const i = y * W + x, gx = (H2(x + 1, y) - H2(x - 1, y)) / 2, gy = (H2(x, y + 1) - H2(x, y - 1)) / 2, nx = -gx * 1.25 + (x - 160) / 175, ny = -gy * 1.25 + (y - 118) / 125, l = Math.hypot(nx, ny, 1);
    const lit = (nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / l;
    tone[i] = clamp(0.3 + lit * 0.62 - groove[i] * 0.42 - (1 - Math.min(1, edge[i] / 6)) * 0.16 + (soft(x, y, 26, 5) - 0.5) * 0.08);
  });
  cerebellum.each((x, y) => {
    const i = y * W + x, a = Math.atan2(y - 206, x - 206), r = Math.hypot((x - 206) * 0.8, (y - 206) * 1.5), v = Math.sin((r + soft(x, y, 14, 6) * 5 + Math.sin(a * 5) * 2) * 1.05); leaf[i] = v;
    const nx = (x - 250) / 52, ny = (y - 220) / 34, l = Math.hypot(nx, ny, 1); tone[i] = clamp(0.4 + ((nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / l) * 0.42 + v * 0.17 - (1 - Math.min(1, low[i] / 6)) * 0.22);
  });
  stem.each((x, y) => { const i = y * W + x; if (cortex.has(x, y) || cerebellum.has(x, y)) return; tone[i] = clamp(0.74 - (1 - Math.min(1, thin[i] / 7)) * 0.34 - (y > 246 ? 0 : Math.max(0, Math.sin(y * 0.9)) * 0.05) + (soft(x * 3, y, 9, 8) - 0.5) * 0.14 - clamp((214 - y) / 14) * 0.4); });
}
const step = (colors, v, x, y) => colors[clamp(Math.floor(v * (colors.length - 1) + 0.5 + ((x + y) % 2 ? 0.24 : -0.24)), 0, colors.length - 1)];

// ---- the skull ----------------------------------------------------------------------

// size: 1, or 2 for the finished brain, which is twice as sharp. Returns the picture and the room for the brain inside it.
const heads = {};
export const skull = (size = 1) => (heads[size] ??= makeSkull(size));
function makeSkull(S) {
  const w = W * S, h = H * S, big = ([x, y]) => [x * S, y * S], grain = (x, y, n, seed) => soft(x / S, y / S, n, seed) + (S > 1 ? (soft(x, y, 5, seed + 1) - 0.5) * 0.5 : 0);
  const c = new Canvas(w, h), m = (points) => blob(w, h, points.map(big)), bar = (a, b, r1, r2) => limb(w, h, big(a), big(b), r1 * S, r2 * S);
  const outer = m([[17, 160], [14, 132], [18, 98], [35, 62], [64, 35], [104, 18], [154, 11], [206, 14], [250, 30], [286, 60], [308, 98], [317, 140], [313, 182], [301, 216], [284, 244], [262, 262], [238, 268], [216, 262], [196, 252], [182, 262], [174, 250], [166, 238], [140, 236], [108, 234], [84, 226], [70, 214], [60, 178], [36, 172]]);
  const hollow = m([[27, 150], [25, 130], [29, 102], [44, 71], [71, 46], [108, 29], [154, 22], [204, 25], [244, 40], [276, 67], [296, 102], [304, 140], [301, 178], [292, 210], [277, 236], [256, 252], [232, 256], [205, 246], [184, 236], [150, 229], [110, 224], [84, 212], [72, 190], [62, 176], [42, 166]]);
  const face = m([[17, 158], [10, 178], [5, 196], [13, 204], [18, 222], [15, 240], [20, 262], [50, 268], [86, 266], [100, 250], [118, 238], [104, 220], [78, 212], [62, 176], [36, 168]]), jaw = m([[164, 236], [174, 240], [172, 262], [164, 292], [148, 312], [112, 326], [70, 338], [36, 338], [24, 324], [27, 300], [52, 298], [92, 294], [124, 284], [142, 266], [150, 244]]);
  const orbit = m([[28, 184], [38, 176], [54, 178], [64, 190], [60, 206], [46, 212], [32, 206], [25, 196]]), nose = m([[10, 206], [18, 212], [30, 230], [26, 240], [16, 236]]), arch = bar([72, 218], [116, 228], 5, 4).or(bar([116, 228], [162, 232], 4, 4));
  const bone = (mask, bias = 0, near = 9) => { const round = near * S, d = depth(mask, round); mask.each((x, y) => { const i = y * w + x, e = 1 - Math.min(1, d[i] / round), v = 0.2 + e ** 1.6 * 0.42 + (x < 160 * S ? 0.05 : 0) + (grain(x, y, 11, 31) - 0.5) * 0.12 + bias; c.data[i] = step(BONE, clamp(v), x, y); }); mask.edge().each((x, y) => { if (d[y * w + x]) c.data[y * w + x] = BONE[8]; }); };
  bone(jaw, 0.02); bone(face, 0.02);
  for (const [a, b, r, high] of [[[165, 232], [168, 246], 6]]) bone(bar(a, b, r, r), 0.05, 5);
  bone(outer.minus(hollow), 0.1, 6); bone(arch, 0.08, 4);
  hollow.each((x, y) => { const v = 0.1 + (grain(x, y, 20, 33) - 0.5) * 0.08 + clamp((y / S - 150) / 300) * 0.1; c.data[y * w + x] = step(BONE, v, x, y); }); hollow.edge().each((x, y) => { c.data[y * w + x] = BONE[6]; });
  for (const hole of [orbit, nose]) { hole.each((x, y) => { c.data[y * w + x] = BONE[0]; }); hole.grow(1).minus(hole).each((x, y) => { c.data[y * w + x] = BONE[7]; }); }
  for (let k = 0; k < 9; k++) { const x = 20 + k * 8.4, wide = k < 4 ? 6 : 7.6; for (const [y, up] of [[266, 1], [283, 0]]) { const y0 = y + (k > 3 ? -k * 0.5 : 0), t = m([[x, y0], [x + wide, y0], [x + wide + 0.4, y0 + 9], [x + wide * 0.7, y0 + (up ? 15 : 13)], [x + wide * 0.3, y0 + (up ? 15 : 13)], [x - 0.4, y0 + 9]]); t.each((a, b) => { c.data[b * w + a] = BONE[8 + ((a + b) % 2 && a / S - x < wide * 0.6 ? 1 : 0)]; }); t.grow(1).minus(t).each((a, b) => { c.data[b * w + a] = BONE[2]; }); } }
  for (const [x0, y0, x1, y1, r] of [[238, 24, 226, 52, 0], [150, 11, 158, 22, 0]]) for (let k = 0; k < 30 * S; k++) { const x = lerp(x0, x1, k / 30 / S) * S, y = lerp(y0, y1, k / 30 / S) * S; if (outer.has(x | 0, y | 0) && !hollow.has(x | 0, y | 0)) c.set(x + Math.sin(k) * 1.2, y, BONE[2]); } // seams of the skull
  for (let k = 0; k < 5; k++) { // the neck: a block in front of the cord, a spike behind it
    const y = 274 + k * 20, x = 191 + k * 2.6; bone(m([[x - 14, y - 6], [x + 11, y - 7], [x + 13, y], [x + 11, y + 8], [x - 14, y + 9], [x - 16, y + 1]]), 0.06, 5); bone(bar([x + 42, y + 1], [x + 66 - k, y + 9], 5, 3.4), 0.03, 4);
  }
  return { c, hollow };
}

// ---- tissue ----------------------------------------------------------------------------

const DEEP = hex('#0a0420'), PLUM = hex('#5a1486'), WHITE = hex('#ffffff');
// clear(i) says how much of a pixel has turned to glass, 0 to 1. light(i) gives [color, strength] for the light in its grooves.
export function tissue(c, clear, light) {
  stem.each((x, y) => paint(x, y, 0)); cerebellum.each((x, y) => paint(x, y, 1)); cortex.each((x, y) => paint(x, y, 2));
  function paint(x, y, part) {
    const i = y * W + x, g = clear(i), v = tone[i], dither = (x + y) % 2 ? 0.12 : -0.12;
    let color = step(PINK, v, x, y);
    if (g > 0) {
      const edge = 1 - Math.min(1, rim[i] / 5), inside = part === 2 ? clamp(v * 0.62 + edge * 0.3 - 0.04) : clamp(v * 0.55 + edge * 0.28 - 0.02), glass = step(GLASS, inside, x, y), [tint, k] = light(i);
      const own = inside < 0.5 ? mix(DEEP, mix(PLUM, tint, inside * 1.7), clamp(Math.floor(inside * 16 + dither * 2) / 8)) : mix(tint, WHITE, (inside - 0.5) * 0.7); // the region's own color, from dark to light
      let out = mix(glass, own, 0.62 * k);
      const line = part === 2 ? groove[i] : part === 1 ? clamp(-leaf[i] * 1.5 - 0.45) * 0.8 : 0;
      if (line > 0) out = mix(out, tint, clamp(Math.floor((line * 1.5 + dither) * 5) / 5) * k);
      const w = clamp(Math.floor((g + dither) * 7) / 6); color = w >= 1 ? out : mix(color, out, w);
    }
    c.data[i] = color;
  }
}
