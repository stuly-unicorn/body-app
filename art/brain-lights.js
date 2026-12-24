// What finished regions do: each one has its own show. Also the lightning between them, the streams down the spine, and the galaxy.
import { Mask, depth, mix, noise, hex, limb, ellipse } from './pixel.js';
import { TAU, clamp, glow, soft, turn, ball, fine } from './gut-kit.js';
import { lerp } from './tissue.js';
import { W, H, cortex, cerebellum, stem, lobe } from './brain-shape.js';
import { groove, cavity } from './brain-tissue.js';
import { along, bow, point, star } from './brain-cells.js';

const WHITE = hex('#ffffff');
// ---- the two parts that lie deep inside ------------------------------------------------

export const COIL = [[122, 199], [117, 190], [122, 181], [134, 177], [149, 180], [165, 181], [181, 177], [194, 169], [202, 158], [201, 146], [191, 140]]; // the hippocampus, curled like the seahorse it is named after
const width = (u) => lerp(8.4, 3.4, u ** 1.2);
export const memory = (() => { let m = new Mask(W, H); for (let i = 0; i + 1 < COIL.length; i++) limb(W, H, COIL[i], COIL[i + 1], width(i / (COIL.length - 1)), width((i + 1) / (COIL.length - 1)), m); return m; })();
const loopAt = (a) => [166 + Math.cos(a) * 45, 114 + Math.sin(a) * 27];
export const ARC = Array.from({ length: 25 }, (_, i) => loopAt(lerp(2.5, 6.75, i / 24))); // the limbic ring around the middle of the brain
export const ring = (() => { let m = ellipse(W, H, 168, 118, 13, 9); for (let i = 0; i + 1 < ARC.length; i++) limb(W, H, ARC[i], ARC[i + 1], 6, 6, m); return m; })();

const round = (() => { const a = depth(memory, 8), b = depth(ring, 6), out = new Float32Array(W * H); for (let i = 0; i < out.length; i++) out[i] = memory.d[i] ? Math.min(1, a[i] / 6.5) : ring.d[i] ? Math.min(1, b[i] / 5) : 0; return out; })(); // 0 at the edge, 1 in the middle, so they look round
const rounded = (x, y) => round[y * W + x];

// ---- one show per region: (p, t, how far it has lit up, color, brightness) ----------------

const pixels = (mask) => { const list = []; mask.each((x, y) => list.push([x, y])); return list; }, part = (n) => pixels(new Mask(W, H).map((i) => lobe[i] === n));
let lists = null; const area = (n) => (lists ??= { 1: part(1), 2: part(2), 4: part(4), memory: pixels(memory), ring: pixels(ring), leaf: pixels(cerebellum) })[n];

const WEB = [[202, 50], [234, 58], [200, 84], [226, 88], [246, 86], [212, 112], [238, 118], [224, 140]];
const LINKS = WEB.flatMap((a, i) => WEB.map((b, j) => [i, j, Math.hypot(a[0] - b[0], a[1] - b[1])]).filter(([, j, d]) => j > i && d < 38));
// Choices: a tree that splits again and again. best marks the path that shines.
const CHOICES = (() => { const out = []; const go = (x, y, a, len, level, best) => { const x2 = x - Math.cos(a) * len, y2 = y + Math.sin(a) * len; out.push({ pts: bow([x, y], [x2, y2], level % 2 ? 0.12 : -0.12, 8), level, best }); if (level < 3) { const pick = noise(level, 4, 90) < 0.5 ? 1 : -1; for (const s of [-1, 1]) go(x2, y2, a + s * (0.62 - level * 0.1), len * 0.76, level + 1, best && s === pick); } }; go(140, 108, 0.05, 28, 0, true); return out; })();
const TREE = (() => { const out = []; const go = (x, y, a, len, level) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.8; out.push({ pts: bow([x, y], [x2, y2], 0.06, 6), level }); if (level < 4) for (const s of level < 2 ? [-1, 0, 1] : [-1, 1]) go(x2, y2, a + s * (0.62 - level * 0.08), len * 0.66, level + 1); }; go(212, 222, 0, 22, 0); return out; })(); // the tree of life, as doctors call it

export const effects = [
  function hippocampus(p, t, k, color, power) { // rows of cells that light up one after another
    for (const [x, y] of area('memory')) p(x, y, mix(hex('#14062e'), color, 0.2 + 0.45 * rounded(x, y)), 0.95 * k);
    const len = 128, rows = 5; for (let s = 0; s < len; s += 3.1) { const u = s / len, [x, y] = point(COIL, u), [x2, y2] = point(COIL, Math.min(1, u + 0.02)), a = Math.atan2(y2 - y, x2 - x), wide = width(u) - 1.4; for (let r = 0; r < rows; r++) { const o = lerp(-wide, wide, r / (rows - 1)), wave = Math.max(0, Math.cos((u * 2 - t + r * 0.03) * TAU)) ** 5; p(x - Math.sin(a) * o, y + Math.cos(a) * o, mix(color, WHITE, 0.25 + 0.75 * wave), k * (0.6 + 0.4 * Math.max(wave, power * 0.7))); } }
    const [x, y] = point(COIL, turn(t * 0.5) * 2 % 1); glow(p, x, y, 13, mix(color, WHITE, 0.4), 0.6 * k * power);
  },
  function temporal(p, t, k, color, power) { // waves of sound
    for (const [x, y] of area(1)) { const d = Math.hypot(x - 172, (y - 164) * 1.25), v = Math.cos((d / 27 - t * 2) * TAU); if (v > 0.8 && d > 8 && groove[y * W + x] < 0.25 && !memory.has(x, y)) p(x, y, mix(color, WHITE, v > 0.95 ? 0.55 : 0), k * (0.35 + 0.65 * power) * clamp(1.2 - d / 105) * (v > 0.95 ? 0.95 : 0.6)); }
    for (let i = 0; i < 9; i++) { const x = 98 + i * 11, h = 2 + 5 * Math.abs(Math.sin(t * TAU + i * 1.3)) * power; for (let j = -h; j <= h; j++) p(x, 206 + Math.sin(i * 0.4) * 3 + j, WHITE, 0.75 * k * (1 - Math.abs(j) / (h + 1))); }
  },
  function occipital(p, t, k, color, power) { // a lens that scans
    const x0 = 268, y0 = 134, beam = t * TAU;
    for (const [x, y] of area(2)) { const dx = (x + 0.5 - x0) * 1.25, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), a = turn((beam - Math.atan2(dy, dx)) / TAU); const fade = clamp((78 - d) / 40), line = d < 40 && Math.abs((d % 10) - 5) < 0.55 ? 0.7 : 0; p(x, y, mix(color, WHITE, 0.2), k * fade * Math.max(line * (0.45 + 0.4 * power), Math.floor((1 - a) ** 6 * 6) / 6 * 0.7 * power * (d > 9 ? 1 : 0))); }
    glow(p, x0, y0, 13, mix(color, WHITE, 0.5), 0.8 * k * power); for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i * 1.25, j); if (d <= 5) p(x0 + i, y0 + j, d < 2.2 ? hex('#04121e') : d < 3.4 ? WHITE : color, k); }
  },
  function parietal(p, t, k, color, power) { // ideas that find each other
    LINKS.forEach(([a, b, d], n) => { const v = 0.5 + 0.5 * Math.sin(t * TAU + n * 1.7); along([WEB[a], WEB[b]], (x, y, u) => p(x, y, mix(color, WHITE, Math.abs(u - turn(t + n * 0.31)) < 0.08 ? 1 : 0.1), k * (0.35 + 0.5 * v * power))); });
    WEB.forEach(([x, y], n) => { const v = 0.5 + 0.5 * Math.sin(t * TAU + n * 2.1); glow(p, x, y, 5 + 3 * v, color, 0.7 * k * power); p(x, y, WHITE, k); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(x + i, y + j, mix(color, WHITE, 0.4), k * 0.9); });
  },
  function motor(p, t, k, color, power) { // orders for the muscles, and the tree of light that keeps them smooth
    for (const [x, y] of area(4)) { const v = Math.max(0, Math.cos((y / 44 - t * 2) * TAU)) ** 6; if (v > 0.1 && !ring.has(x, y)) p(x, y, mix(color, WHITE, clamp(v - 0.55) * 1.4), k * v * 0.85 * power); }
    for (const b of TREE) along(b.pts, (x, y, u) => { const v = Math.max(0, Math.cos(((b.level + u) / 5 - t) * TAU)) ** 4; p(x, y, mix(mix(color, hex('#ffe9a8'), 0.6), WHITE, v), k * (0.75 + 0.25 * v)); if (b.level < 2) p(x, y + 1, hex('#ffe9a8'), 0.7 * k); });
    glow(p, 214, 222, 12, color, 0.6 * k * power);
  },
  function limbic(p, t, k, color, power) { // a calm warm pulse, once in every loop
    const beat = Math.max(0, Math.sin(t * TAU)) ** 2; for (const [x, y] of area('ring')) { const a = Math.atan2((y - 114) / 27, (x - 166) / 45), flow = Math.max(0, Math.cos(a * 2 - t * TAU)) ** 3; p(x, y, mix(mix(hex('#3a0614'), color, (0.15 + 0.85 * rounded(x, y)) * (0.6 + 0.4 * power)), hex('#ffd9b8'), Math.floor(flow * 4) / 4 * 0.8 * power * rounded(x, y)), 0.96 * k); }
    ARC.forEach((q, i) => { if (i % 2) { p(q[0], q[1], WHITE, 0.8 * k); p(q[0] + 1, q[1], color, 0.8 * k); } }); glow(p, 168, 118, 17 + beat * 5, mix(color, hex('#ffd0a0'), 0.5), (0.45 + 0.4 * beat) * k * power); for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) { const X = i / 4.4, Y = -j / 4.2 + 0.15; if ((X * X + Y * Y - 0.8) ** 3 - X * X * Y * Y * Y < 0) p(168 + i, 118 + j, j < -1 && i < 0 ? WHITE : mix(hex('#ffd9c8'), color, 0.25), k); } // a small heart in the middle
  },
  function frontal(p, t, k, color, power) { // choices
    for (const b of CHOICES) { along(b.pts, (x, y, u) => { const v = b.best ? Math.max(0, Math.cos(((b.level + u) / 4 - t) * TAU)) ** 3 : 0; p(x, y, b.best ? mix(hex('#ffe27a'), WHITE, v) : mix(color, WHITE, 0.2), k * (b.best ? 0.95 : 0.4 + 0.3 * power)); if (b.best) p(x, y + 1, hex('#ffb93c'), 0.7 * k); }); const [x, y] = b.pts.at(-1); if (b.best) glow(p, x, y, 8, hex('#ffd65e'), 0.6 * k * power); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) p(x + i, y + j, i || j ? (b.best ? hex('#ffd65e') : color) : WHITE, k); }
    const end = CHOICES.filter((b) => b.best).at(-1).pts.at(-1); star(p, ...end, 5 + 2 * Math.sin(t * TAU), 0.9 * k);
  },
];

// ---- lightning --------------------------------------------------------------------------------

const JUMP = 8; // a bolt holds its shape for 8 frames and fades softly into the next one, so nothing blinks fast
export function lightning(p, t, full, hubs, tint) {
  const on = full.map((k, n) => [k, n]).filter(([k, n]) => k > 0.55 && n < 7).map(([, n]) => n), links = [];
  on.forEach((n, i) => { const others = on.slice(0, i).map((m) => [m, Math.hypot(hubs[m][0] - hubs[n][0], hubs[m][1] - hubs[n][1])]).sort((a, b) => a[1] - b[1]); for (const [m] of others.slice(0, i % 3 === 2 ? 2 : 1)) links.push([n, m]); });
  const now = t * 24 / JUMP, turnNo = Math.floor(now + 1e-6) % 3, age = now - Math.floor(now + 1e-6);
  links.forEach(([a, b], i) => { for (const [round, k] of [[turnNo, 1 - 0.35 * age], [(turnNo + 1) % 3, 0.65 * age]]) bolt(p, hubs[a], hubs[b], i * 9 + round, k, tint[a] ?? hex('#d9c4ff')); });
  on.forEach((n) => { glow(p, ...hubs[n], 10, tint[n] ?? hex('#d9c4ff'), 0.5); star(p, ...hubs[n], 4, 0.8); });
}
function bolt(p, a, b, seed, k, color) {
  const n = 12, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, o = (noise(i, seed, 95) - 0.5) * len * 0.2 * Math.sin(u * Math.PI) ** 0.6 + Math.sin(u * Math.PI) * len * 0.1 * (seed % 2 ? 1 : -1); return [a[0] + dx * u - (dy / len) * o, a[1] + dy * u + (dx / len) * o]; });
  along(pts, (x, y) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(x + i, y + j, color, 0.5 * k); });
  along(pts, (x, y) => p(x, y, mix(color, WHITE, 0.85), k)); along(pts, (x, y, u) => { if (Math.sin(u * Math.PI) > 0.3) p(x + 1, y, mix(color, WHITE, 0.6), 0.8 * k); });
  for (const m of [4, 8]) { const [x, y] = pts[m], v = noise(m, seed, 96) * TAU; let q = [x, y]; for (let s = 0; s < 4; s++) { const e = [q[0] + Math.cos(v + (noise(s, seed + m, 97) - 0.5) * 2) * 4, q[1] + Math.sin(v + (noise(s, seed + m, 97) - 0.5) * 2) * 4]; along([q, e], (i, j) => p(i, j, mix(color, WHITE, 0.4), 0.6 * k * (1 - s / 5))); q = e; } }
}

// ---- streams down the spine: one strand for every finished region ----------------------------------

export function streams(p, t, list) {
  const on = list.filter(([k]) => k > 0); on.forEach(([k, color], n) => {
    const o = on.length > 1 ? lerp(-5.5, 5.5, n / (on.length - 1)) : 0; for (let y = 204; y < H; y += 0.5) { const x = strand(y) + o * lerp(1.25, 1, clamp((y - 204) / 60)) + Math.sin(y * 0.09 + n) * 1.1; if ((y - 204) / 160 > k) break; const v = Math.max(0, Math.cos(((y / 52) - t * 2 + n * 0.37) * TAU)) ** 5; p(x, y, mix(color, WHITE, v), 0.45 + 0.55 * v); if (v > 0.85) { p(x - 1, y, color, 0.5); p(x + 1, y, color, 0.5); } }
  });
}
export const strand = (y) => (y < 232 ? lerp(196, 202, (y - 204) / 28) : y < 290 ? lerp(202, 212, (y - 232) / 58) : lerp(212, 218, (y - 290) / 70));

// ---- the galaxy --------------------------------------------------------------------------------------

const CORE = [166, 117], ARMS = 2, STARS = 150, HEAT = ['#fffdf2', '#ffe9a0', '#ffb347', '#ff4f9a', '#c43cff', '#6a4cff', '#2a8cff', '#25d8f0'].map(hex), SUNS = ['#ffffff', '#bfe4ff', '#ffe9b0', '#ffc4e8', '#c8b8ff', '#aaffe8'].map(hex);
const TURNS = 5.6, REACH = 146, FLAT = 0.72, arm = (u, n) => { const a = u * TURNS + (n / ARMS) * TAU + 0.9, r = 9 + u * REACH; return [CORE[0] + Math.cos(a) * r, CORE[1] + Math.sin(a) * r * FLAT]; };
const away = depth(cortex.or(cerebellum).or(stem).map((i) => !(cortex.d[i] || cerebellum.d[i] || stem.d[i])), 16);
export const galaxy = {
  still(c, k) { // the tissue becomes deep space with glowing clouds. The folds stay visible as fine lines of light
    away.forEach((d, i) => { if (d > 0 && d < 15 && cavity.d[i]) c.data[i] = mix(c.data[i], hex('#3a9cff'), clamp(Math.floor(k * (1 - d / 15) ** 1.4 * 6 + ((i + Math.floor(i / W)) % 2 ? 0.25 : -0.25)) / 6) * 0.62); }); // light on the inside of the skull
    cortex.each((x, y) => {
      const i = y * W + x, dx = x - CORE[0], dy = (y - CORE[1]) / FLAT, r = Math.hypot(dx, dy); if (r > k * 190) return;
      const swirl = Math.cos(ARMS * (Math.atan2(dy, dx) - 0.9 - ((r - 9) / REACH) * TURNS)), n = soft(x + 60, y, 18, 81) * 0.6 + soft(x, y + 90, 7, 82) * 0.4, dither = (x + y) % 2 ? 0.05 : -0.05;
      const v = clamp((swirl * 0.5 + 0.5) ** 1.6 * 1.25 + (n - 0.5) * 1.1 - r / 600 + clamp(1 - r / 58) * 0.9), q = clamp(Math.floor((v + dither) * 9) / 8), heat = r / 150 + (n - 0.5) * 0.35;
      const at = clamp(heat) * (HEAT.length - 1), a = Math.min(HEAT.length - 2, Math.floor(at)), cloud = mix(HEAT[a], HEAT[a + 1], at - a);
      let out = mix(mix(hex('#07031a'), c.data[i], 0.55), mix(cloud, hex('#0a0428'), 0.55), clamp(q * 2)); if (q > 0.35) out = mix(out, cloud, clamp((q - 0.35) * 1.9)); if (q > 0.86) out = mix(out, WHITE, 0.35);
      c.data[i] = mix(out, c.data[i], clamp((groove[i] - 0.25) * 2) * (0.75 - 0.45 * q));
    });
  },
  run(p, t, k) {
    const beat = Math.sin(t * TAU); glow(p, ...CORE, 40 + beat * 3, hex('#ffe08a'), 0.55 * k); glow(p, ...CORE, 22 + beat * 2, WHITE, 0.95 * k);
    for (const [a, far] of [[0, 62], [Math.PI / 2, 40]]) for (let d = -far; d <= far; d++) { const v = (1 - Math.abs(d) / far) ** 1.6 * k; p(CORE[0] + Math.cos(a) * d, CORE[1] + Math.sin(a) * d, WHITE, v); } // the center shines
    for (let n = 0; n < ARMS; n++) for (let m = 0; m < STARS; m++) { const u = (m + t) / STARS; if (u > k) continue; const [x, y] = arm(u, n), o = (noise(m, n, 86) + noise(m, n, 87) - 1) * (5 + u * 13), a = noise(m, n, 88) * TAU, big = noise(m, n, 89), sun = SUNS[Math.floor(noise(m, n, 85) * SUNS.length)], tw = 0.72 + 0.28 * Math.sin(t * TAU + a), edge = clamp(u * 12) * clamp((1 - u) * 8), X = x + Math.cos(a) * o, Y = y + Math.sin(a) * o; if (big > 0.9) { glow(p, X, Y, 7, sun, 0.8 * tw * edge); star(p, X, Y, 4, tw * edge); } else if (big > 0.55) { p(X, Y, WHITE, tw * edge); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(X + i, Y + j, sun, 0.5 * tw * edge); } else p(X, Y, sun, tw * edge); }
    for (let m = 0; m < 150; m++) { const x = 34 + noise(m, 1, 91) * 262, y = 28 + noise(m, 2, 91) * 224; p(x, y, SUNS[m % 6], (0.35 + 0.4 * Math.sin(t * TAU + m)) * k); }
  },
};
