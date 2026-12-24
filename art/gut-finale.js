// Steps 44 to 48: landmark towers, new sources of energy, and the night the whole city lights up.
import { Mask, limb, depth, line, mix, noise, hex, ramp } from './pixel.js';
import { lerp } from './tissue.js';
import { W, H, TAU, FAR, MID, RAIL, FRONT, STREET, turn, clamp, fine, glow, ball, tubeLine, base, DECK } from './gut-kit.js';
import { SK, N, WARM } from './gut-towers.js';

export const FROM = 44;
const HELIX = [49, 101], GEM = [284, DECK - 101], RING = [276, 143], STAR = [238, 48], MOTOR = [170, 331]; // the five reactors of the city
const NEON = fine([N.cyan, hex('#3f9bff'), N.violet, N.pink, N.amber, hex('#ff8f6a'), N.pink, N.violet, N.cyan], 48), hue = (u) => NEON[Math.floor(turn(u) * 48)];
const wave = (v) => 0.5 + 0.5 * Math.sin(v * TAU), steps = (v, n, x, y) => Math.floor(clamp(v) * n + ((x + y) % 2 ? 0.75 : 0.25)) / n; // flat bands with a checkered edge
const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], misty = (v, n, x, y) => Math.floor(clamp(v) * n + (GRAIN[(y % 4) * 4 + (x % 4)] + 0.5) / 16) / n; // a finer grain, for soft beams

// ---- light --------------------------------------------------------------------------

// Light that keeps what it falls on: bright things get brighter, dark things only take on a little color.
function lit(c, i, color, k) {
  const v = c.data[i]; if (v < 0 || k <= 0) return;
  const f = (s) => { const a = (v >> s) & 255; return Math.min(255, Math.round(a + (a * 0.66 + 17) * (((color >> s) & 255) / 255) * k)); };
  c.data[i] = (f(16) << 16) | (f(8) << 8) | f(0);
}
let known = null;
function places({ COLON, SMALL, HOLLOW, POUCH }) { // worked out once: the inner rim of the walls, the small intestine and the dark around the gut
  if (known) return known;
  const hole = HOLLOW.or(POUCH), near = depth(hole.map((i) => !hole.d[i]), 7), rim = [], out = [], villi = [], wall = new Float32Array(W * H).fill(9), belly = depth(POUCH.map((i) => !POUCH.d[i]), 10);
  const wide = (s) => lerp(26.8 + 5.6 * Math.abs(Math.sin((Math.PI * s) / 34)) ** 0.5, 24, clamp((s - COLON.len + 64) / 28)) + 1.3, duct = limb(W, H, [136, 98], [118, 94], 11.8).or(limb(W, H, [118, 94], [106, 110], 11.8)).or(limb(W, H, [106, 110], [108, 152], 11.6));
  const tubes = new Mask(W, H).map((i) => (COLON.S[i] >= 0 && Math.abs(COLON.O[i]) <= wide(COLON.S[i])) || belly[i] < 8.4), small = new Mask(W, H).map((i) => SMALL.S[i] >= 0 && Math.abs(SMALL.O[i]) < 14.4 && !tubes.d[i]);
  const gut = tubes.or(small).or(duct).or(limb(W, H, [192, -12], [204, 26], 12)).or(limb(W, H, [60, 310], [66, 330], 7)).or(limb(W, H, [66, 330], [62, 342], 6)).or(limb(W, H, [62, 342], [72, 350], 6)), away = depth(gut.map((i) => !gut.d[i]), 58);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = near[i];
    if (d > 0 && d < 5.4) { const inGut = COLON.S[i] >= 0 && belly[i] > 9; wall[i] = d; rim.push([i, d, inGut ? COLON.S[i] / 116 : (Math.atan2(y - 64, x - 224) / TAU) * 3, x, y]); }
    if (small.d[i]) villi.push([i, SMALL.S[i], Math.abs(SMALL.O[i]), x, y]);
    if (!gut.d[i] && away[i] < 57) { const a = Math.atan2(y - 195, x - 166) / TAU; out.push([i, away[i], a, x, y, Math.floor(turn(a * 11 + 0.14 * Math.sin(a * TAU * 3)) * 96)]); }
  }
  const flow = []; duct.minus(tubes).minus(small).each((x, y) => { const s = y < 100 && x > 112 ? 136 - x : y < 112 ? 22 + (y - 92) * 0.9 : y - 72; if (Math.abs(near[y * W + x]) > 5) flow.push([y * W + x, s, y < 104 && x > 110 ? Math.abs(y - 95 - (x - 118) * 0.2) : Math.abs(x - 107), x, y]); });
  const sky = gut.map((i) => !gut.d[i]); return (known = { rim, out, villi, wall, flow, sky });
}
// A strong lamp: it colors the air, lights the sides of towers that face it, and falls on the walls.
function lamp(k, [x0, y0], r, color, amount, tall = 1) {
  const { c, z, place } = k, { wall } = places(place);
  for (let y = Math.max(0, Math.floor(y0 - r * tall)); y <= Math.min(H - 1, y0 + r * tall); y++) for (let x = Math.max(1, Math.floor(x0 - r)); x <= Math.min(W - 2, x0 + r); x++) {
    const i = y * W + x, near = 1 - Math.hypot(x + 0.5 - x0, (y + 0.5 - y0) / tall) / r; if (near <= 0) continue; const v = steps(near, 8, x, y);
    if (place.HOLLOW.d[i]) { lit(c, i, color, amount * v * (z[i] >= MID ? 0.7 : 1.7)); const side = Math.sign(x0 - x); if (z[i] >= MID && side && z[i + side] < z[i]) c.data[i] = mix(c.data[i], color, Math.min(0.8, amount * near * 1.3)); }
    else if (wall[i] < 6) lit(c, i, color, amount * v * 1.1 * (1 - wall[i] / 7));
  }
}
const circles = new Map();
function rays(p, shape, [x0, y0], from, to, n, spin, colors, k, thick = 0.4) { // soft beams that turn around a point. Where every pixel lies is worked out once
  const key = `${x0} ${y0}`; if (!circles.has(key)) { const all = []; for (let y = Math.floor(y0 - to); y <= y0 + to; y++) for (let x = Math.floor(x0 - to); x <= x0 + to; x++) { const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0); if (d >= from && d <= to && shape.has(x, y)) all.push([x, y, Math.atan2(y + 0.5 - y0, x + 0.5 - x0) / TAU + 3, steps(1 - d / to, 6, x, y)]); } circles.set(key, all); }
  for (const [x, y, a, near] of circles.get(key)) { const f = ((a + spin) % 1) * n, b = Math.floor(f); if (near > 0 && f - b < thick * (b % 2 ? 1 : 0.6)) p(x, y, colors[b % colors.length], k * near); }
}
function beam(p, x, y, a, len, spread, color, k) { // a searchlight
  for (let j = 3; j < len; j += 0.6) { const half = 0.8 + j * spread; for (let o = -half; o <= half; o += 0.6) p(x + Math.cos(a) * j - Math.sin(a) * o, y + Math.sin(a) * j + Math.cos(a) * o, Math.abs(o) < half * 0.45 ? N.white : color, k * (1 - j / len) * 0.4); }
}
function hoop(p, x, y, rx, ry, color, run, front, k = 1) { // half of a ring of light, lying flat, with a spark running around it
  const n = Math.ceil(rx * 6); for (let q = 0; q < n; q++) { const u = q / n, s = Math.sin(u * TAU); if (s >= 0 !== front) continue; const hot = turn(u * 2 - run) < 0.16; p(x + Math.cos(u * TAU) * rx, y + s * ry, hot ? N.white : color, k); p(x + Math.cos(u * TAU) * rx, y + s * ry + 1, color, k * 0.4); }
}

// ---- the landmarks ----------------------------------------------------------------------

function phage(p, x, y, grown) { // the biggest tower: shaped like a virus that hunts bacteria, with a reactor for a head
  const col = SK.plum, hot = SK.rose, leg = [col[1], col[4], col[5], col[6], col[7], col[7], col[8], N.white, N.white], up = y - 28, q = (k) => clamp(grown * 3 - k), legs = q(0), body = q(1), head = q(2);
  for (const [kx, ky, fx] of [[-19, -20, -21], [19, -20, 21], [-13, -13, -14], [13, -13, 14], [-7, -7, -8], [7, -7, 8]]) { // six legs with glowing knees
    const s = Math.sign(kx); tubeLine(p, x + s * 5, up + 1, lerp(x, x + kx, legs), lerp(up, up + ky + 12, legs), 1.5, leg); if (legs < 0.6) continue;
    tubeLine(p, x + kx, up + ky + 12, x + fx, y - 2, 1.5, leg); ball(p, x + kx, up + ky + 12, 2.6, SK.glass); p(x + kx, up + ky + 12, N.white); for (let i = -3; i <= 3; i++) { p(x + fx + i, y - 1, col[Math.abs(i) > 2 ? 3 : 7]); p(x + fx + i, y, i % 2 ? N.cyan : col[2]); }
  }
  for (const [j, half, tone] of [[-3, 7, 3], [-2, 9, 5], [-1, 11, 7], [0, 11, 5], [1, 10, 3], [2, 7, 2], [3, 5, 1]]) for (let i = -half; i <= half; i++) p(x + i, up + j, j === 0 && i % 3 === 0 ? N.cyan : col[tone]); // the round plate the legs hang from
  for (const i of [-8, -4, 0, 4, 8]) for (let j = 4; j < 8; j++) p(x + i, up + j, j === 7 ? N.pink : col[5]);
  for (let j = 0; j < 46 * body; j++) for (let i = -7; i <= 7; i++) { // a ribbed tube with a spiral of light around it
    const rib = j % 5, wide = rib === 4 ? 5 : 6; if (Math.abs(i) > wide) { if (Math.abs(i) === wide + 1) p(x + i, up - 4 - j, col[0], 0.8); continue; }
    const v = i / 6, spiral = turn((j + Math.asin(clamp(v, -1, 1)) * 5) / 15) < 0.16; p(x + i, up - 4 - j, spiral ? (Math.abs(i) < 3 ? N.white : N.cyan) : rib === 4 ? col[1] : col[clamp(Math.round(5.4 - v * 3.2 + (rib === 0 ? -1 : rib === 3 ? 1 : 0)), 1, 8)]);
    if (rib === 2 && !spiral && (i + 12) % 3 === 0 && Math.abs(i) < 5) p(x + i, up - 4 - j, WARM[(j + i + 12) % 3]);
  }
  if (body >= 1) { for (const [j, half, tone] of [[-50, 7, 3], [-51, 10, 7], [-52, 10, 5], [-53, 6, 2], [-54, 8, 6]]) for (let i = -half; i <= half; i++) p(x + i, up + j, j === -52 && i % 2 ? N.pink : col[tone]); for (const s of [-1, 1]) for (let k = 0; k < 14; k++) p(x + s * (9 + k * 0.8), up - 51 + (k / 4) ** 2, k > 12 ? N.white : k > 11 ? N.pink : col[6]); }
  if (head <= 0) return;
  const hy = up - 73, r = 18 * head, V = [[0, -1.06], [0.88, -0.52], [0.88, 0.52], [0, 1.06], [-0.88, 0.52], [-0.88, -0.52]].map(([a, b]) => [x + 0.5 + a * r, hy + b * r]), [A, D, E] = [1, 3, 5].map((k) => [lerp(x + 0.5, V[k][0], 0.6), lerp(hy, V[k][1], 0.6)]);
  const faces = [[A, D, E, 6], [E, A, V[0], 7.4], [A, D, V[2], 4], [D, E, V[4], 5], [A, V[0], V[1], 5.6], [A, V[1], V[2], 3.2], [D, V[2], V[3], 2.4], [D, V[3], V[4], 3], [E, V[4], V[5], 6.2], [E, V[5], V[0], 8]], cross = ([ax, ay], [bx, by], px, py) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
  for (let py = Math.floor(hy - r - 2); py <= hy + r + 2; py++) for (let px = Math.floor(x - r); px <= x + r + 1; px++) for (const [a, b, d, tone] of faces) {
    const u = cross(a, b, px + 0.5, py + 0.5), v = cross(b, d, px + 0.5, py + 0.5), w = cross(d, a, px + 0.5, py + 0.5); if (!((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0))) continue;
    p(px, py, hot[clamp(Math.round(tone - 1.8 + ((px + py * 2) % 4 === 0 ? 1 : 0)), 1, 8)]); break; // twenty flat sides, with a fine grain
  }
  const ink = (color, k) => (px, py) => p(px, py, color, k); for (const [a, b, d] of faces) { line(...a, ...b, ink(hex('#ffd9ee'), 0.85)); line(...b, ...d, ink(hex('#ffd9ee'), 0.85)); line(...d, ...a, ink(hex('#ffd9ee'), 0.85)); }
  for (const [px, py] of [...V, A, D, E]) { p(px, py, N.white); p(px + 1, py, N.white, 0.7); p(px - 1, py, N.white, 0.7); }
}

const GEMS = [SK.glass, SK.rose, SK.gold, SK.teal];
function ringFrame(p, [x, y], k) { // the ring reactor: a gold ring set with twelve glowing stones
  for (const [a, bow] of [[-2.55, 5], [-0.5, -5], [2.3, -4]]) for (let j = 17; j < 44; j += 0.5) { const o = Math.sin(((j - 17) / 27) * Math.PI) * bow; for (const w of [-1, 0, 1]) p(x + Math.cos(a) * j - Math.sin(a) * (o + w), y + Math.sin(a) * j + Math.cos(a) * (o + w), SK.plum[w < 0 ? 7 : w ? 2 : 5]); } // soft arms that hold it
  for (let yy = y - 21; yy <= y + 21; yy++) for (let xx = x - 21; xx <= x + 21; xx++) { const dx = xx + 0.5 - x, dy = yy + 0.5 - y, d = Math.hypot(dx, dy) / k; if (d > 19.6 || d < 11.6) continue; if (d > 18.6 || d < 12.4) { p(xx, yy, SK.gold[0]); continue; } const v = (d - 15.5) / 3.1, tone = 5 - ((dx * 0.7 + dy * 0.8) / (d * k)) * v * 3.6; p(xx, yy, SK.gold[clamp(Math.round(tone), 2, 8)]); }
  if (k > 0.8) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.26; ball(p, x + 0.5 + Math.cos(a) * 15.5, y + 0.5 + Math.sin(a) * 15.5, 2.3, GEMS[i % 4]); p(x + Math.cos(a) * 15.5, y + Math.sin(a) * 15.5 - 1, N.white); }
}
function helixTower(p, x, y, h, grown, t) { // a tower built like DNA, slowly turning. Its rungs light up one after another
  const n = Math.round(h * grown), at = (j, side) => j * 0.105 + side * Math.PI + t * TAU, pairs = [[N.amber, N.lime], [N.cyan, N.pink]];
  const strand = (j, side) => { const a = at(j, side), o = Math.sin(a) * 11, deep = Math.cos(a), col = side ? SK.rose : SK.glass, run = turn(j / 56 - t * 2) > 0.88 ? 1.6 : 0; for (let i = -4; i <= 4; i++) p(x + o + i, y - j, Math.abs(i) === 4 ? col[0] : col[clamp(Math.round(4.8 - i * 0.9 + deep * 1.6 + run), 1, 8)], Math.abs(i) === 4 ? 0.85 : 1); if (j % 4 < 2) for (const i of [-1, 1]) p(x + o + i, y - j, deep > 0 ? (j % 8 < 4 ? N.white : WARM[0]) : col[5]); };
  for (let j = 0; j < n; j++) for (const side of [0, 1]) if (Math.cos(at(j, side)) < 0) strand(j, side);
  for (let j = 3; j < n; j++) { const q = j % 8; if (q > 2) continue; const a = Math.sin(at(j, 0)) * 11, b = Math.sin(at(j, 1)) * 11, lo = Math.min(a, b) + 3, hi = Math.max(a, b) - 3, [one, two] = pairs[Math.floor(j / 8) % 2], on = clamp(1.5 - turn(t * 2 - Math.floor(j / 8) / 7) * 3); for (let i = lo; i <= hi; i++) { const m = (i - lo) / (hi - lo); if (Math.abs(m - 0.5) < 0.06) continue; const v = m < 0.5 ? one : two; p(x + i, y - j, q === 2 ? mix(v, 0, 0.45) : mix(v, N.white, on * 0.85)); } }
  for (let j = 0; j < n; j++) for (const side of [0, 1]) if (Math.cos(at(j, side)) >= 0) strand(j, side);
}
function crown(back, front, x, y, t) { // the glowing crown on the DNA tower
  for (let i = -11; i <= 11; i++) { front(x + i, y, i % 3 ? SK.gold[7] : N.white); front(x + i, y + 1, SK.gold[4]); if (Math.abs(i) < 9) front(x + i, y + 2, SK.gold[1]); }
  hoop(back, x + 0.5, y - 5, 13, 3.4, N.amber, t * 2, false);
  for (const [i, tall] of [[-10, 7], [-5, 11], [0, 15], [5, 11], [10, 7]]) for (let j = 0; j < tall; j++) { const half = j < tall - 4 ? 1 : 0, lean = (i / 10) * j * 0.18; for (let q = -half; q <= half; q++) front(x + i + lean + q, y - 1 - j, j > tall - 2 ? N.white : q < 0 ? SK.gold[8] : q ? SK.gold[4] : i % 2 ? N.pink : N.cyan); }
  ball(front, x + 0.5, y - 5, 4.4, SK.glass); front(x - 1, y - 7, N.white); front(x, y - 7, N.white); hoop(front, x + 0.5, y - 5, 13, 3.4, N.amber, t * 2, true);
}

const VATS = [[107, 13, 27], [122, 8, 17], [182, 13, 30], [197, 8, 18], [235, 13, 26], [208, 12, 25, 1], [253, 12, 23, 1], [243, 8, 15, 1]]; // x, width, height, 1 = lower part
const vats = (G) => VATS.map(([x, w, h, low]) => [x, w, h, base(low ? G.lower : G.floor, x, w)]);
function vat(p, x, y, w, h, k) { // a tall glass of glowing algae
  const mid = (w - 1) / 2, n = Math.round(h * k); for (let j = 0; j < n; j++) for (let i = -1; i <= w; i++) { const v = (i - mid) / (w / 2), cap = j < 3 || j > n - 4, half = j > n - 3 ? 0.72 : 1.02; if (Math.abs(v) > half) { if (Math.abs(v) < half + 0.26) p(x + i, y - j, SK.glass[0], 0.75); continue; } p(x + i, y - j, cap ? (j === 2 || j === n - 4 ? SK.glass[1] : SK.glass[clamp(Math.round(5.6 - v * 3), 1, 8)]) : i === 0 ? SK.glass[8] : i === w - 1 ? SK.glass[4] : hex('#123f2a')); }
}
const ALGAE = fine(ramp('#0f5a2c', '#2fa036', '#7fe84a', '#d6ff7a', '#fbffe0'));
function algae(p, x, y, w, h, t, id) { // what moves in the glass: a green swirl, a spiral microbe and bubbles
  for (let j = 3; j < h - 4; j++) { const s = Math.sin(j * 0.55 + t * TAU + id) * (w / 2 - 3); for (let i = 1; i < w - 1; i++) { const u = i - (w - 1) / 2, v = 4.4 - u * (4.4 / w) + Math.sin(j * 0.32 + u * 0.5 - t * TAU * 2 + id) * 1.5 + (j / h) * 1.4; p(x + i, y - j, Math.abs(u - s) < 0.9 ? N.white : ALGAE[clamp(Math.round(v), 1, 7)]); } p(x + 2, y - j, N.white, 0.6); }
  for (let q = 0; q < 4; q++) { const u = turn(noise(q, id, 8) + t * (1 + (q % 2))); p(x + 2 + noise(q, id, 9) * (w - 4), y - 4 - u * (h - 9), N.white); }
}
function mill(p, x, y, r, t, dir, foot) { // a flagella motor on a mast: long tails that whip around in the flow
  for (let j = y; j <= foot; j++) { const half = 1 + Math.floor((j - y) / 15); for (let i = -half; i <= half; i++) { if (Math.abs(i) === half || (j + i) % 4 === 0) p(x + i, j, i < 0 ? SK.teal[8] : SK.teal[4]); if (!i && turn((j - y) / 14 - t * 3) < 0.4) p(x, j, N.lime); } }
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r || d < 3) continue; const a = turn((dir * Math.atan2(j, i)) / TAU * 3 - t * 3); if (a > 0.5) p(x + i, y + j, N.lime, 0.42 * (a - 0.5) * (d / r) * 2); } // the blur behind each tail
  for (let k = 0; k < 3; k++) for (let j = 2; j <= r; j += 0.3) { const a = dir * (t + k / 3) * TAU, o0 = Math.sin((j / r) * 8 - t * TAU * 2) * (j / r) * 2.4, bend = -dir * (j / r) ** 2 * 4, wide = 1.8 * (1 - j / r) + 0.9; for (let o = -wide; o <= wide; o += 0.5) p(x + 0.5 + Math.cos(a) * j - Math.sin(a) * (o + o0 + bend), y + 0.5 + Math.sin(a) * j + Math.cos(a) * (o + o0 + bend), j > r - 3 ? N.white : o < 0 ? hex('#eaffb8') : o > wide - 0.6 ? hex('#4f9a2a') : N.lime); }
  ball(p, x + 0.5, y + 0.5, 3.2, SK.glass); p(x, y, N.white); p(x - 1, y - 1, N.white);
}
const CELLS = [[176, 114, 9, 4.4, 0.1], [204, 107, 11, 5.6, 0.14], [229, 103, 12, 6, -0.14], [254, 98, 9, 4.6, -0.2]]; // power cells in the sea, beside the harbor: x, y, half length, half height, tilt
function cell(c, p, x, y, a, b, tilt, t, id) { // a power cell, like the ones inside every living cell, with glowing folds
  const X = x + Math.sin((t + id / 4) * TAU) * 1.2, Y = y + Math.sin((t * 2 + id / 3) * TAU) * 1.1, beat = wave(t * 2 - id / 4), co = Math.cos(tilt), si = Math.sin(tilt);
  glow(p, X, Y, a * 1.9, hex('#ff9a4a'), 0.5 + 0.2 * beat);
  for (let j = -b - 2; j <= b + 2; j++) for (let i = -a - 2; i <= a + 2; i++) { const u = i * co + j * si, v = -i * si + j * co, e = Math.hypot(Math.max(0, Math.abs(u) - (a - b)), v) / b; if (e > 1.2) continue; const n = Math.floor((u + 40) / 2.6), fold = turn((u + 40) / 2.6) < 0.5 && (n % 2 ? v > -b * 0.3 : v < b * 0.3), run = wave(u / 16 - t * 2 + id / 4);
    p(X + i, Y + j, e > 1 ? hex('#5a1030') : e > 0.76 ? (v < 0 ? hex('#ffe2b0') : hex('#f58a3c')) : fold ? mix(N.amber, N.white, run) : mix(hex('#b42a4c'), hex('#ff6a3c'), run * 0.7)); }
}
function motor(back, p, [x, y], t) { // the smallest motor in nature: a wheel that turns and packs energy
  const top = y + 21; for (let i = -22; i <= 22; i++) for (const [j, v] of [[0, 7], [1, 5], [5, 5], [6, 3]]) p(x + i, top + j, (i + 40) % 3 === 2 ? SK.rose[1] : SK.rose[v]); for (let i = -22; i <= 22; i++) for (let j = 2; j < 5; j++) p(x + i, top + j, (i + 40) % 3 === 2 ? SK.rose[3] : SK.rose[1]); // the skin it sits in
  for (let j = -3; j < 9; j++) for (let i = -9; i <= 9; i++) { const v = i / 9.5, a = turn((Math.asin(v) / TAU) * 10 - t * 5), e = j < -1 || j > 6 ? 1 : 0; if (e && Math.abs(i) > 8) continue; p(x + i, top + j, a < 0.2 ? SK.teal[1] : SK.teal[clamp(Math.round(6 - v * 2.4 - Math.abs(a - 0.6) * 3), 2, 8)]); }
  for (let j = 0; j < 13; j++) { const o = Math.sin(t * TAU * 2 + j * 0.25) * 1.2; for (let i = -2; i <= 2; i++) p(x + o + i, top - 4 - j, SK.glass[clamp(6 - i, 2, 8)]); }
  for (const front of [false, true]) for (let n = 0; n < 6; n++) { const a = (n / 6 + t / 3) * TAU, s = Math.sin(a); if (s >= 0 !== front) continue; const hot = turn(n / 2 + t) < 0.5, X = x + 0.5 + Math.cos(a) * 8, Y = y + 3 + s * 2; ball(p, X, Y + 1.5, 5, n % 2 ? SK.gold : SK.rose); ball(p, X, Y - 2.5, 4.6, n % 2 ? SK.gold : SK.rose); if (hot && front) { p(X - 1, Y - 3, N.white); p(X, Y - 3, N.white); p(X, Y - 2, N.white); } }
  for (let n = 0; n < 7; n++) { const u = turn(t + n / 7), a = -0.75 + noise(n, 3, 12) * 0.9, X = x + 10 + u * 46 * Math.cos(a), Y = y + u * 30 * Math.sin(a) + u * u * 14; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) back(X + i, Y + j, i || j ? N.amber : N.white, 1 - u * 0.6); } // packs of energy fly into the city
}
function hologram(p, x, y, foot, t, k) { // a floating picture of a microbe, made of light: a rod with its DNA inside and waving tails
  for (let j = y; j < foot; j++) for (let i = -15; i <= 15; i++) { const half = 3 + ((foot - j) / (foot - y)) * 12; if (Math.abs(i) <= half) p(x + i, j, N.cyan, 0.24 * k * (1 - Math.abs(i) / half) + 0.06); }
  const Y = y + Math.sin(t * TAU) * 1.5, rows = Math.floor(t * 24) + 60;
  for (const o of [-3, 0, 3]) for (let q = 0; q < 12; q += 0.5) p(x + 8 + q, Y + o * (1 - q / 40) + 3 + Math.sin(q * 0.75 - t * TAU * 2 + o) * (0.6 + q * 0.12), N.cyan, 0.95 - q * 0.05);
  for (let q = 0; q < 12; q++) { const a = (q / 12) * TAU, i = Math.cos(a) * 6 + Math.sign(Math.cos(a)) * 5, j = Math.sin(a) * 6; for (const w of [1.1, 1.3]) p(x - 3 + i * w, Y + j * w, N.cyan, 0.7); }
  for (let j = -7; j <= 7; j++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(Math.max(0, Math.abs(i) - 6), j); if (d > 6.4) continue; const turnBy = i * 0.42 + t * TAU, dna = Math.min(Math.abs(j - Math.sin(turnBy) * 2.8), Math.abs(j + Math.sin(turnBy) * 2.8)); p(x - 3 + i, Y + j, d > 5.3 ? N.white : dna < 0.8 && Math.abs(i) < 10 ? N.pink : (j + rows) % 4 === 0 ? hex('#2bb4e0') : hex('#0f5f9c'), (d > 5.3 || dna < 0.8 ? 1 : 0.85) * k); }
  hoop(p, x + 0.5, foot - 9, 13, 2.6, N.cyan, t * 2, false, 0.6 * k); hoop(p, x + 0.5, foot - 9, 13, 2.6, N.cyan, t * 2, true, k);
}

// ---- plasma ------------------------------------------------------------------------------

function braid(k, from, to, middle, t, dir) { // two twisted streams of plasma along the large intestine, from one reactor to the next
  const { at, S, place: { COLON } } = k, p = at(RAIL), soft = at(MID), way = (q) => [COLON.S[q[1] * W + q[0]], COLON.O[q[1] * W + q[0]]], [s0, o0] = way(from), [s1, o1] = way(to), len = (s1 - s0) * S(47);
  for (let d = 0; d < len; d += 0.7) {
    const s = s0 + d, end = Math.min(d, s1 - s), calm = clamp(end / 40), ease = calm * calm * (3 - 2 * calm), o = lerp(d < s1 - s ? o0 : o1, middle, ease), w = s * 0.13 - dir * t * TAU * 2, swing = Math.sin(w) * 3.4 * clamp(end / 14), hot = turn(s / 58 - dir * t * 3), burst = hot > 0.82 ? 1 : 0;
    for (let q = -6; q <= 6; q += 1) soft(...COLON.point(s, o + q), N.violet, 0.34 * (1 - Math.abs(q) / 7));
    for (const side of Math.cos(w) > 0 ? [1, -1] : [-1, 1]) for (const [q, v] of [[-1, 0.9], [1, 0.9], [0, 1]]) p(...COLON.point(s, o + side * swing + q), q ? (side > 0 ? N.cyan : N.pink) : burst ? N.white : side > 0 ? hex('#c8fbff') : hex('#ffc4ea'), v);
    if (burst) for (const q of [-3, -2, 2, 3]) p(...COLON.point(s, o + q), N.white, 0.45);
  }
}
function arc(p, pts, t, seed, k, colors) { // a jumping thread of plasma between two points
  for (let n = 0; n + 1 < pts.length; n++) { const [ax, ay] = pts[n], [bx, by] = pts[n + 1], len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len; for (let j = 0; j < len; j += 0.6) { const u = (n + j / len) / (pts.length - 1), hold = Math.sin(u * Math.PI), o = (Math.sin(u * 17 + t * TAU * 2 + seed) * 1.7 + Math.sin(u * 31 - t * TAU * 3 + seed) * 1.1) * hold, hot = turn(u * 2 - t * 3 + seed) < 0.3; for (const [q, v] of [[-2, 0.3], [2, 0.3], [-1, 0.75], [1, 0.75], [0, 1]]) p(lerp(ax, bx, j / len) + nx * (o + q), lerp(ay, by, j / len) + ny * (o + q), q ? colors[hot ? 0 : 1] : N.white, v * k); } }
}

// ---- the finale -----------------------------------------------------------------------------

function firework(p, x, y, r, t, [a, b], rise = 24) { // a spark climbs, opens like a flower, and rains down
  const k = turn(t); if (k < 0.2) { const u = k / 0.2; for (let q = 0; q < 8; q++) p(x + Math.sin((u * rise - q) * 0.4) * 0.8, y + (1 - u) * rise + q, q ? a : N.white, (1 - q / 8) * 0.9); return; }
  const u = (k - 0.2) / 0.8, open = 1 - (1 - u) ** 3, fade = clamp((1 - u) * 2.4); const air = Math.ceil(fade * (1 - u) * 4) / 4; glow(p, x, y, r * (0.75 + 0.1 * Math.floor(open * 4)), a, 0.5 * air);
  for (const [n, size, color, tail] of [[22, 1, a, 8], [14, 0.62, b, 5]]) for (let i = 0; i < n; i++) { const w = ((i + (size < 1 ? 0.5 : 0)) / n) * TAU, far = r * size * open * (0.88 + 0.12 * noise(i, n, 21)); for (let q = 0; q < tail; q++) { const d = far - q * 1.1; if (d < 0) break; const X = x + Math.cos(w) * d, Y = y + Math.sin(w) * d + u * u * r * 0.4 - q * u * 0.4; p(X, Y, q > 1 ? color : N.white, fade * (1 - (q / tail) ** 2)); if (q < 3) { p(X + 1, Y, color, fade * 0.8); p(X, Y + 1, color, fade * 0.5); } } }
}
// In the gut (layer FAR) and in the dark around it: x, y, size, start, colors.
const INSIDE = [[56, 160, 17, 0, [N.amber, N.pink]], [104, 147, 15, 0.42, [N.cyan, N.violet]], [186, 146, 14, 0.2, [N.pink, N.amber]], [286, 312, 14, 0.5, [N.pink, N.cyan]], [160, 318, 14, 0.8, [N.amber, N.lime]]];
const AROUND = [[62, 56, 34, 0.12, [N.pink, N.amber]], [122, 34, 23, 0.52, [N.cyan, N.violet]], [32, 104, 20, 0.78, [N.amber, N.lime]], [104, 82, 16, 0.94, [N.violet, N.pink]], [106, 330, 22, 0.34, [N.cyan, N.lime]], [308, 82, 17, 0.6, [N.cyan, N.pink]], [40, 20, 18, 0.4, [N.lime, N.cyan]], [156, 62, 17, 0.7, [N.amber, N.pink]]];

export function still(k) {
  const { c, S, on, at, ground: G, place, fire } = k, { HOLLOW, POUCH, COLON, LAKE } = place;
  if (S(44)) { const y = G.pit[49]; lamp(k, [49, 200], 58, N.amber, 0.55 * S(44)); lamp(k, [40, 258], 36, N.cyan, 0.65 * S(44), 2.1); lamp(k, [60, 258], 34, N.pink, 0.55 * S(44), 2.1); for (let i = -20; i <= 20; i++) { on(HOLLOW, STREET)(49 + i, y - 1 + Math.round((i / 20) ** 2 * -9), i % 4 ? SK.gold[7] : N.white, S(44)); on(HOLLOW, STREET)(49 + i, y + Math.round((i / 20) ** 2 * -9), SK.gold[4], S(44)); } }
  if (S(45)) { lamp(k, GEM, 66, N.pink, 0.95 * S(45)); lamp(k, [284, 262], 40, N.cyan, 0.7 * S(45)); phage(on(HOLLOW, RAIL), 284, DECK, S(45)); }
  if (S(46)) { for (const [x, w, h, y] of vats(G)) { lamp(k, [x + w / 2, y - h / 2], h * 0.95, N.lime, 0.6 * S(46)); vat(on(HOLLOW, STREET), x, y, w, h, S(46)); } lamp(k, MOTOR, 34, N.amber, 0.5 * S(46)); }
  if (S(47)) { lamp(k, RING, 60, N.violet, 0.9 * S(47)); lamp(k, RING, 34, N.pink, 0.6 * S(47)); ringFrame(on(HOLLOW, MID), RING, S(47)); }
  if (fire) { // all lights at full power: the city shines, the walls glow, and light pours out around the gut
    const { rim, out, villi } = places(place);
    for (const m of [HOLLOW, POUCH]) m.each((x, y) => { const i = y * W + x; lit(c, i, m === POUCH ? N.amber : hue(COLON.S[i] / 260), 0.28 * fire); });
    for (const [i, d, u] of rim) lit(c, i, hue(u * 0.45), fire * 0.6 * (1 - d / 6.4));
    for (const [i, s] of villi) lit(c, i, hue(s / 300), 0.2 * fire);
    for (const [i, d, a, x, y] of out) if (c.data[i] >= 0) { const v = steps((1 - d / 58) ** 3.2, 10, x, y); c.data[i] = mix(c.data[i], mix(hue(a + 0.62), N.amber, clamp((135 - y) / 50) * clamp((x - 90) / 60)), 0.78 * v * fire); }
  }
}

export function live(k, part) {
  const { c, t, S, at, edge, ground: G, fire, place } = k, { COLON, SMALL, HOLLOW, POUCH, LAKE } = place, low = at(FAR, POUCH);
  if (part === 'back') {
    if (S(44)) { // the DNA tower with rings of light that climb it, and searchlights from its crown
      const y = G.pit[49], [x, h] = HELIX, top = y - h, done = S(44), sway = Math.sin(t * TAU) * 0.22;
      if (done >= 1) { for (const [a, color] of [[-Math.PI / 2 - 0.42 + sway, N.cyan], [-Math.PI / 2 + 0.34 - sway, N.amber], [-Math.PI / 2 + 0.95 + sway, N.pink]]) beam(at(FAR), x, top - 8, a, 66, 0.13, color, 1); glow(at(FAR), x, top - 6, 24 + wave(t) * 3, N.amber, 0.7); }
      const loops = done >= 1 ? [0, 1, 2].map((n) => turn(t + n / 3)) : []; for (const u of loops) hoop(at(MID), x + 0.5, y - 14 - u * (h - 18), 17, 4, u % 0.66 < 0.33 ? N.cyan : N.pink, t * 3, false, Math.min(1, 6 * u, 6 * (1 - u)));
      helixTower(at(RAIL), x, y, h, done, t); if (done >= 1) crown(at(MID), at(RAIL), x, top, t);
      for (const u of loops) hoop(at(FRONT), x + 0.5, y - 14 - u * (h - 18), 17, 4, u % 0.66 < 0.33 ? N.cyan : N.pink, t * 3, true, Math.min(1, 6 * u, 6 * (1 - u)));
      if (done >= 1) { hoop(at(STREET), x + 0.5, y - 14, 20, 4.5, N.amber, t * 2, true); hoop(at(MID), x + 0.5, y - 14, 20, 4.5, N.amber, t * 2, false); }
    }
    if (S(45) >= 1) { // the biggest tower: its crystal throws colored beams through the whole right part
      const p = at(RAIL), beat = wave(t), [x, y] = GEM; rays(at(FAR), HOLLOW, GEM, 17, 74, 12, t / 6, [N.pink, N.cyan], 0.95, 0.3); hoop(at(MID), x + 0.5, y, 25, 6, N.cyan, t * 2, false);
      glow(p, x, y, 16 + beat * 2, hex('#ffc2e6'), 0.9); glow(p, x, y, 8 + beat * 2 + fire * 5, N.white, 1); if (fire) glow(at(FAR), x, y, 34 + Math.round(beat * 2) * 2, N.violet, 0.4 * fire); hoop(at(FRONT), x + 0.5, y, 25, 6, N.cyan, t * 2, true); for (const n of [0, 0.5]) { const a = (t + n) * TAU; if (Math.sin(a) > -0.1) ball(at(FRONT), x + 0.5 + Math.cos(a) * 25, y + Math.sin(a) * 6, 2.2, SK.gold); }
      for (const n of [0, 0.5]) { const j = turn(t * 2 + n) * 46; for (let i = -6; i <= 6; i++) for (let q = 0; q < 6; q++) p(x + i, DECK - 78 + j - q, N.white, 0.85 - q * 0.14); } // power runs down the neck and out through the legs
      for (let i = -11; i <= 11; i++) for (let j = 0; j < 24; j++) at(MID)(x + i, DECK - 24 + j, N.violet, 0.6 * (1 - Math.abs(i) / 13) * (0.75 + 0.25 * wave(j / 8 - t * 2)));
      for (const [kx, fx] of [[-19, -21], [19, 21], [-13, -14], [13, 14], [-7, -8], [7, 8]]) { const u = turn(t * 2 + Math.abs(kx) / 40); for (let q = 0; q < 5; q++) p(x + lerp(kx, fx, u), DECK - 28 + u * 24 - q, N.white, 0.9 - q * 0.18); for (let i = -4; i <= 4; i++) at(STREET)(x + fx + i, DECK, i % 2 ? N.pink : N.white, 0.5 + 0.5 * wave(t * 2)); }
    }
    if (S(47)) { // the jewel: plasma turns inside the ring
      const p = at(MID), [x, y] = RING, k = S(47); rays(at(FAR), HOLLOW, RING, 19, 58, 10, -t / 5, [N.amber, N.pink], 0.75 * k, 0.24); glow(at(FAR), x, y, 30 + fire * 8, N.pink, (0.5 + 0.3 * fire) * k);
      for (let yy = y - 13; yy <= y + 13; yy++) for (let xx = x - 13; xx <= x + 13; xx++) { const d = Math.hypot(xx + 0.5 - x, yy + 0.5 - y), a = turn(Math.atan2(yy + 0.5 - y, xx + 0.5 - x) / TAU - t), v = turn(a * 3 + d * 0.07); if (d < 12 * k) p(xx, yy, d < 3 ? N.white : d < 4.4 ? hex('#ffe6ff') : v < 0.36 ? (d < 8 ? hex('#ffd0f2') : N.pink) : v < 0.5 ? N.violet : v < 0.8 ? hex('#3a1290') : N.cyan); }
      for (let q = 0; q < 34; q++) for (const n of [0, 1, 2]) { const a = (t + q / 110 + n / 3) * TAU; p(x + 0.5 + Math.cos(a) * 18, y + 0.5 + Math.sin(a) * 18, N.white, q / 34); }
    }
    if (S(47)) { braid(k, [49, 188], [258, 143], -13, t, 1); braid(k, [262, 298], [183, 332], 8, t, 1); } // behind the trains and the airships
    if (fire) { // waves of light roll through the whole large intestine, and fireworks open between the towers
      HOLLOW.each((x, y) => { const i = y * W + x, u = turn(COLON.S[i] / 170 - t); if (u > 0.7) lit(c, i, hue(COLON.S[i] / 260 + 0.2), fire * 0.62 * steps(Math.sin(((u - 0.7) / 0.3) * Math.PI), 3, x, y)); });
      for (const [x, y, r, n, col] of INSIDE) firework(at(FAR), x, y, r, t + n, col);
      rays(low, POUCH, STAR, 14, 96, 20, t / 10, [hex('#ff9a2e'), hex('#ffc452')], 1.1 * fire, 0.36);
    }
  } else if (part === 'front') {
    if (S(46)) { // new sources of energy, and the light that flows from them along the streets
      const grown = S(46), road = at(STREET); for (const [row, a, b, dir] of [[G.floor, 76, 264, 1], [G.lower, 190, 276, -1]]) for (let x = a; x < b; x++) if (row[x] && turn(x / 16 - dir * t * 3) < 0.45) { road(x, row[x], N.lime, grown); road(x, row[x] - 1, turn(x / 16 - dir * t * 3) > 0.32 ? N.white : hex('#8bf052'), grown); }
      if (grown >= 1) { vats(G).forEach(([x, w, h, y], n) => algae(at(STREET), x, y, w, h, t, n)); mill(at(FRONT), 280, 308, 17, t, -1, 334); hologram(at(RAIL), 175, 307, 327, t, 1); motor(at(RAIL), at(FRONT), MOTOR, t); }
    }
    if (S(47)) { if (S(47) >= 1) { glow(at(RAIL), 262, 298, 7, N.violet, 0.8); ball(at(RAIL), 262, 297, 2.6, SK.glass); } arc(at(RAIL), [[279, 162], [284, 167]], t, 1, S(47), [N.white, N.pink]); }
    if (fire) for (let y = 60; y < LAKE; y++) for (let i = -9; i <= 9; i++) { const half = 4 + wave(y / 14 - t * 3) * 2.4; if (Math.abs(i) <= half) at(MID, POUCH)(STAR[0] + i, y, Math.abs(i) < 2.4 ? N.white : Math.abs(i) < 4 ? hex('#fff0b8') : N.amber, Math.abs(i) < 2.4 ? 1 : 0.75); } // the beam into the sea
  } else if (part === 'top') {
    const { rim, out, villi, flow, sky: dark } = places(place), over = at(9, POUCH), any = at(9, { has: (x, y) => x >= 0 && y >= 0 && x < W && y < H && c.data[y * W + x] >= 0 });
    if (S(46)) { // power cells float in the sea, and their energy runs down into the gut
      const up = at(FRONT, POUCH); CELLS.forEach(([x, y, a, b, tilt], n) => { if (S(46) * 4 > n) cell(c, up, x, y, a, b, tilt, t, n); for (let q = 0; q < 3; q++) { const u = turn(t + n / 4 + q / 3); up(x + Math.sin(u * 9 + n) * 2, y - b - u * 14, u < 0.6 ? N.white : N.amber, 1 - u); } });
      for (const [i, s, o, x, y] of flow) { const u = turn(s / 26 - t * 2); if (o < 8 && u > 0.4) c.data[i] = mix(c.data[i], u > 0.85 ? hex('#fff2b0') : N.amber, S(46) * steps((u - 0.4) / 0.6, 5, x, y) * (1 - o / 10) * 0.9); }
    }
    if (S(47)) { arc(any, [[250, 60], [270, 84], [268, 104], [272, 124]], t, 0, S(47), [N.amber, N.pink]); glow(any, 268, 107, 9 + wave(t * 2) * 2, N.pink, 0.5 * S(47)); }
    if (!fire) return;
    for (let y = LAKE; y < 124; y++) for (let x = 126; x < 290; x++) { // the sea shines: a path of light under the star, and rings that spread from the beam
      if (!POUCH.has(x, y)) continue; const i = y * W + x, dx = x - STAR[0], dy = y - LAKE, near = Math.abs(dx) / (6 + dy * 0.9), ring = turn(Math.hypot(dx, dy * 3.4) / 30 - t * 2), v = near < 1 ? (1 - near) * 0.9 : 0;
      if (v && noise(Math.floor((dx + Math.sin(dy + t * TAU) * 2) / 4), dy, 6) < 0.72) c.data[i] = mix(c.data[i], near < 0.4 ? N.white : N.amber, steps(v, 5, x, y) * fire); else if (ring < 0.16) c.data[i] = mix(c.data[i], dy < 3 ? N.white : hex('#ffc2f4'), 0.6 * fire * (1 - Math.abs(dx) / 125)); else lit(c, i, N.pink, 0.3 * fire);
    }
    for (const [i, s, o, x, y] of villi) { const u = turn(s / 150 - t * 1); if (u > 0.7) lit(c, i, mix(hue(s / 300 + 0.3), N.white, 0.3), fire * 1.1 * steps(Math.sin(((u - 0.7) / 0.3) * Math.PI), 3, x, y)); } // and through the small intestine
    for (let n = 0, now = Math.floor(t * 96); n < out.length; n++) { const [i, d, a, x, y, turnAt] = out[n], v = RAY[(turnAt - now + 96) % 96]; if (v > 0.1 && d > 7 && c.data[i] >= 0) { const q = misty(v * (1 - d / 57) ** 1.2, 2, x, y); if (q > 0) c.data[i] = mix(c.data[i], mix(hue(a + 0.62), N.white, 0.15), 0.55 * q * fire); } } // beams that turn around the gut
    for (const [i, d, u] of rim) { const run = turn(u - t * 2); if (run > 0.5 && d < 5) { const v = Math.ceil((run - 0.5) * 10) / 5; c.data[i] = mix(c.data[i], v > 0.86 ? N.white : hue(u * 0.45 + 0.1), fire * v * (d < 1.5 ? 1 : d < 2.6 ? 0.8 : 0.5 - d * 0.06)); } } // light races around every wall
    const sky = at(9, { has: (x, y) => dark.has(x, y) && c.data[y * W + x] >= 0 });
    for (const [x, y, r, n, col] of AROUND) firework(sky, x, y, r * fire, t + n, col, 30);
    for (let n = 0; n < 46; n++) { const u = turn(noise(n, 1, 33) + t), X = noise(n, 2, 33) * W + Math.sin((u + noise(n, 3, 33)) * TAU) * 3, Y = noise(n, 4, 33) * (H + 20) - u * 30; sky(X, Y, hue(noise(n, 5, 33)), Math.sin(u * Math.PI)); sky(X, Y - 1, N.white, Math.sin(u * Math.PI)); } // sparks drift up
  }
}
const RAY = Array.from({ length: 96 }, (_, n) => clamp((Math.sin((n / 96) * TAU) - 0.3) / 0.6));
