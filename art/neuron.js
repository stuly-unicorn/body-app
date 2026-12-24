// One course, close up: a single neuron. The first test grows its branches, the second wraps the long wire in insulation,
// and every further test adds a small neuron beside it. Every result grows the same amount. The grade sets color, light and speed.
import { Canvas, mix, noise, hex, ellipse, ramp } from './pixel.js';
import { TAU, ball, clamp, fine, glow, soft, tubeLine, turn } from './gut-kit.js';
import { lerp } from './tissue.js';
import { along, bow, bright, pearl, point, shades, speed, star } from './brain-cells.js';

export const W = 332, H = 188;
const X = 106, Y = 94, WHITE = hex('#ffffff'), NIGHT = ramp('#04060b', '#080a1e', '#0f1030', '#1a1746');
const WIRE = [[X + 14, Y + 2], [140, 104], [172, 108], [204, 100], [236, 88], [264, 88], [282, 92]];
const SMALL = [[196, 42], [236, 146], [176, 154], [262, 40], [288, 146], [146, 164], [222, 24], [306, 60], [158, 34], [300, 116]];
const wire = (() => { const out = []; for (let i = 0; i + 1 < WIRE.length; i++) { const p0 = WIRE[Math.max(0, i - 1)], p1 = WIRE[i], p2 = WIRE[i + 1], p3 = WIRE[Math.min(WIRE.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8; out.push([0, 1].map((n) => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * t + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * t * t + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * t ** 3))); } } out.push(WIRE.at(-1)); return out; })();
const ENDS = [-0.95, -0.35, 0.25, 0.85].map((a) => bow([282, 92], [282 + Math.cos(a) * 30, 92 + Math.sin(a) * 34], a * 0.2, 6)); // where it hands its signals on

const grown = new Map();
function branches(seed) { // the large tree: every piece knows when it starts and ends growing
  if (grown.has(seed)) return grown.get(seed);
  const out = []; let n = 0; const rnd = () => noise(n++, seed, 101);
  const grow = (x, y, a, len, level, from) => {
    const to = Math.min(1, from + 0.34 - level * 0.04), pts = [[x, y]], steps = Math.max(3, Math.round(len / 4)); let turned = a;
    for (let k = 0; k < steps; k++) { turned += (rnd() - 0.5) * 0.42; x += Math.cos(turned) * (len / steps); y += Math.sin(turned) * (len / steps) * 0.92; pts.push([x, y]); }
    out.push({ pts, level, from, to, spines: Array.from({ length: Math.round(len / 4) }, () => [rnd(), rnd() < 0.5 ? -1 : 1, 1.5 + rnd() * 2]) });
    if (level < 3) for (const s of [-1, 1]) grow(x, y, turned + s * (0.28 + rnd() * 0.42), len * (0.66 + rnd() * 0.18), level + 1, to);
  };
  for (const a of [-2.75, -2.05, -1.32, -0.62, 0.78, 1.5, 2.3, 3.05]) grow(X + Math.cos(a) * 11, Y + Math.sin(a) * 10, a + (rnd() - 0.5) * 0.3, 21 + rnd() * 6, 0, 0);
  grown.set(seed, out); return out;
}
const WIDE = [2.9, 2, 1.25, 0.7];
const get = (course, part) => { const t = course.tests.find((q) => q.part === part && q.shine); return t ? { shine: t.shine, grow: t.grow ?? 1 } : null; };
const pen = (c) => (x, y, color, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || k <= 0) return; const i = y * W + x; c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); };

let night = null;
function room() { // the dark around it, with other neurons far away
  if (night) return night;
  const c = new Canvas(W, H), p = pen(c);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const edge = Math.min(1, Math.min(x, y, W - 1 - x, H - 1 - y) / 34) ** 1.4, v = (0.35 + soft(x, y, 44, 111) * 0.9 + soft(x, y, 15, 112) * 0.35) * edge * (NIGHT.length - 1) * 0.7; c.data[y * W + x] = NIGHT[clamp(Math.floor(v + ((x + y) % 2 ? 0.2 : -0.2) + 0.3), 0, 3)]; }
  for (let k = 0; k < 9; k++) { const x = 20 + noise(k, 1, 113) * 292, y = 18 + noise(k, 2, 113) * 152, col = mix(NIGHT[3], hex('#3a4aa0'), 0.35); for (let a = 0; a < 6; a++) { const v = (a / 6) * TAU + k; along(bow([x, y], [x + Math.cos(v) * 24, y + Math.sin(v) * 22], 0.25, 8), (i, j, u) => p(i, j, col, 0.55 * (1 - u))); } ellipse(W, H, x, y, 3.4, 3.4).each((i, j) => p(i, j, col, 0.8)); }
  return (night = c);
}

const kept = new Map();
function still(course) {
  const seed = course.spot * 7 + course.semester * 31, key = JSON.stringify([seed, course.tests.map((t) => [t.part, t.shine, t.grow])]); if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H), p = pen(c), hue = seed * 0.137, tree = get(course, 'branches'), cover = get(course, 'wiring'), best = tree ?? cover; c.data.set(room().data);
  const col = fine(shades(best?.shine, hue)), w = fine(shades(cover?.shine, hue + 0.2)), extras = course.tests.filter((t) => t.part === 'extra').slice(0, SMALL.length);
  if (best) { glow(p, X, Y, 96, col[4], 0.4 * bright(best.shine) * (best.grow ?? 1)); glow(p, X, Y, 46, col[6], 0.35 * bright(best.shine)); }
  extras.forEach((e, k) => { const [x, y] = SMALL[k], s = fine(shades(e.shine, hue + k * 0.17)), g = e.shine ? e.grow ?? 1 : 0.4, home = point(wire, clamp((x - X - 20) / 176)); if (e.shine) glow(p, x, y, 26, s[5], 0.55 * bright(e.shine) * g); along(bow([x, y], home, 0.18, 10), (a, b, u) => { if (u < g || (u * 40) % 2 < 1) p(a, b, s[4], e.shine ? 0.9 : 0.5); }); for (let a = 0; a < 7; a++) { const v = (a / 7) * TAU + k * 1.3, q = bow([x, y], [x + Math.cos(v) * 17 * g, y + Math.sin(v) * 15 * g], 0.25, 6); along(q, (i, j, u) => { p(i, j, s[u < 0.5 ? 6 : 4]); if (u < 0.4) p(i + 1, j, s[4]); }); if (g > 0.9) p(...q.at(-1), s[8]); } ball(p, x, y, 5.4, s); p(x - 1, y - 2, WHITE); });
  // the wire, bare at first
  along(wire, (x, y, u) => { for (let o = -1; o <= 1; o++) p(x, y + o, cover || tree ? (o ? col[3] : col[6]) : col[2], cover || tree ? 1 : 0.7); if (!cover && Math.floor(u * 40) % 4 === 0) p(x, y, col[8], 0.7); });
  ENDS.forEach((q) => { along(q, (x, y) => { p(x, y, col[5]); p(x, y + 1, col[3]); }); ball(p, ...q.at(-1), 3.2, cover ? w : col); });
  if (cover) { const many = 6; glow(p, 204, 100, 60, w[5], 0.28 * bright(cover.shine) * cover.grow); for (let k = 0; k < many; k++) { const size = clamp(cover.grow * many - k); if (!size) continue; const from = (k + 0.12) / many, to = lerp(from, (k + 0.9) / many, size); for (let q = 0; q <= 60; q++) { const u = q / 60, [x, y] = point(wire, lerp(from, to, u)), [x2, y2] = point(wire, lerp(from, to, u) + 0.01), a = Math.atan2(y2 - y, x2 - x), r = 7 * Math.sin(clamp(u * 1.08 - 0.04, 0.02, 0.98) * Math.PI) ** 0.34; for (let o = -r; o <= r; o += 0.5) { const v = o / r; p(x - Math.sin(a) * o, y + Math.cos(a) * o, Math.abs(v) > 0.86 ? w[1] : w[clamp(Math.round(5.4 - v * 3 + (Math.abs(v + 0.35) < 0.14 ? 1.6 : 0) - (Math.floor((o + 20) / 2) % 2 ? 0.5 : 0)), 1, 8)]); } } } }
  // the branches
  const g = tree ? 0.3 + 0.7 * clamp(tree.grow) : 0.3;
  for (const b of branches(seed)) { const until = clamp((g - b.from) / (b.to - b.from)); if (until <= 0) continue; const n = b.pts.length - 1; for (let k = 0; k < n * until; k++) { const end = Math.min(1, n * until - k), [ax, ay] = b.pts[k], [bx, by] = b.pts[k + 1]; tubeLine(p, ax, ay, lerp(ax, bx, end), lerp(ay, by, end), lerp(WIDE[b.level], WIDE[b.level + 1] ?? 0.4, k / n), col); }
    if (tree && b.level) for (const [u, side, len] of b.spines) if (u < until) { const [x, y] = point(b.pts, u), [x2, y2] = point(b.pts, Math.min(1, u + 0.05)), a = Math.atan2(y2 - y, x2 - x) + side * 1.4; for (let d = 1; d <= len; d++) p(x + Math.cos(a) * d, y + Math.sin(a) * d, d + 1 > len ? col[8] : col[5]); }
    if (tree && until >= 1 && b.level === 3) { const [x, y] = b.pts.at(-1); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) p(x + i, y + j, i || j ? col[6] : WHITE); }
  }
  ball(p, X, Y, 15, col); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d <= 6) p(X + i + 1, Y + j + 1, d > 5 ? col[2] : d < 2.4 ? col[8] : col[d < 4 ? 4 : 3]); }
  const made = { c, seed, hue, tree, cover, best, extras, g }; kept.set(key, made); if (kept.size > 4) kept.delete(kept.keys().next().value);
  return made;
}

// course: one course from js/brain-rules.js. t runs 0 to 1 and repeats.
export function draw(course, { t = 0 } = {}) {
  const s = still(course), c = new Canvas(W, H), p = pen(c), { best, tree, cover, hue } = s; c.data.set(s.c.data);
  const beat = 0.5 + 0.5 * Math.sin(t * TAU);
  if (!best) { glow(p, X, Y, 24 + beat * 4, hex('#cdb6ff'), 0.3); return c; }
  const k = bright(best.shine), all = branches(s.seed);
  if (best.shine.pass && tree) for (const b of all) { const until = clamp((s.g - b.from) / (b.to - b.from)); if (until) along(b.pts, (x, y, u) => { const v = pearl(hue + t - (b.level + u) * 0.14); p(x, y, mix(v, WHITE, 0.25), 0.85); if (b.level < 2) { p(x, y + 1, v, 0.7); p(x, y - 1, mix(v, WHITE, 0.5), 0.5); } }, until); }
  if (tree) all.forEach((b, n) => { if (b.level > 2) return; const u = 1 - turn(t * speed(tree.shine) + n * 0.31 - b.level * 0.33), until = clamp((s.g - b.from) / (b.to - b.from)); if (u > until) return; const [x, y] = point(b.pts, u); glow(p, x, y, 5 + 3 * k, shades(tree.shine, hue + t)[3], 0.7 * k); p(x, y, WHITE); p(x + 1, y, WHITE, 0.8); }); // signals come in
  glow(p, X, Y, 20 + beat * 5, shades(best.shine, hue + t)[4], 0.55 * k);
  const line = cover ?? tree, n = cover ? speed(cover.shine) : 1, q = bright(line.shine), tone = shades(line.shine, hue + 0.2 + t);
  for (let m = 0; m < (cover ? 2 : 1); m++) { const u = turn(t * n + m / 2); for (let d = 0; d < 12; d++) { const [x, y] = point(wire, u - d * 0.012); if (u - d * 0.012 < 0) break; for (let o = -1; o <= 1; o++) p(x, y + o, d < 3 ? WHITE : tone[3], (1 - d / 12) * (cover ? 0.95 : 0.6)); } const [x, y] = point(wire, u); glow(p, x, y, 8 + 9 * q * (cover ? 1 : 0.4), tone[3], 0.75 * q); } // and one goes out
  if (cover) { ENDS.forEach((e, i) => { const v = Math.max(0, Math.sin((t * n * 2 - i * 0.12) * TAU)) ** 2, [x, y] = e.at(-1); glow(p, x, y, 6 + 7 * v * q, tone[4], (0.35 + 0.5 * v) * q); }); for (let i = 1; i < 6; i++) { const [x, y] = point(wire, (i + 0.01) / 6); if (cover.grow * 6 >= i) for (let o = -2; o <= 2; o++) p(x, y + o, WHITE, 0.55 + 0.4 * beat); } }
  s.extras.forEach((e, i) => { if (!e.shine) return; const [x, y] = SMALL[i], home = point(wire, clamp((x - X - 20) / 176)), u = turn(t * speed(e.shine) + i * 0.37), [a, b] = point(bow([x, y], home, 0.18, 10), u); glow(p, a, b, 6, shades(e.shine, hue + i * 0.17 + t)[3], 0.7 * bright(e.shine)); p(a, b, WHITE); });
  if (!best.shine.pass && best.shine.power > 0.82) for (let i = 0; i < 7; i++) { const v = Math.sin((t + noise(i, 1, 114)) * TAU); if (v > 0) star(p, X + (noise(i, 2, 114) - 0.5) * 170, Y + (noise(i, 3, 114) - 0.5) * 130, 2 + 5 * v, 0.9 * v); } // the best results sparkle
  return c;
}
