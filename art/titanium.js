// Titanium upgrades for the body: steps 25 to 48, drawn on top of the healed picture.
//   titanium[section](canvas, step, { t })   t = 0 to 1 through a loop of idle movement
//
// Steps 25-32  titanium plates, always on bones and never across a joint
// Steps 33-40  muscles and ligaments turn into carbon fiber, which can still bend
// Steps 41-47  the power system of that section is installed
// Step  48     full power
import { Canvas, curve, line, path, ramp, hex, mix, noise } from './pixel.js';
import { W, H, C, B, L, O, join, fan, layer } from './tissue.js';
import { M, poly, put, ring, tubeAlong, stroke, glowLine, halo, tint, bolt } from './kit.js';
import { shapes as chestShapes } from './chest.js';
import { shapes as coreShapes } from './core.js';
import { shapes as backShapes } from './upperBack.js';
import { shapes as handShapes } from './hands.js';

const MID = 74, CARBON = ramp('#04060b', '#141b29', '#253046', '#3d4f6b', '#7d95b8');

// ---- shared pieces -----------------------------------------------------------

const plate = (c, mask, bolts = [], round = 3) => { put(c, mask, C.titan, round); for (const [x, y] of bolts) bolt(c, Math.round(x), Math.round(y)); };
// Part of a curved bone wrapped in metal, from f to g along its length.
function sleeve(c, pts, r, f = 0.08, g = 0.92, bolts = true) {
  const p = curve(pts, false, 10), a = Math.round(f * (p.length - 1)), b = Math.round(g * (p.length - 1)), cut = p.slice(a, b + 1);
  tubeAlong(c, [cut[0], cut[Math.floor(cut.length / 3)], cut[Math.floor((cut.length * 2) / 3)], cut.at(-1)], r, C.titan, r + 0.6);
  if (bolts) for (const q of [cut[2], cut.at(-3)]) bolt(c, Math.round(q[0]), Math.round(q[1]));
}
// A muscle rebuilt from carbon fiber, with metal where its tendon was.
function carbon(c, def, seed = 0) {
  const own = new Canvas(W, H); fan(own, def, 3, seed, { colors: CARBON });
  own.data.forEach((v, i) => {
    if (v < 0) return;
    const metal = C.tendon.indexOf(v), x = i % W, y = (i / W) | 0;
    c.data[i] = metal >= 0 ? C.titan[metal] : v !== CARBON[0] && (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? mix(v, CARBON[0], 0.28) : v; // woven look
  });
}
function reactor(c, x, y, r, power, t) { // a round power core
  if (power) halo(c, x, y, r * 2.1, C.cyan[2], 0.3 + 0.25 * power);
  put(c, O(x, y, r), C.titan, 4); put(c, ring(x, y, r - 2, 2.4), C.armor, 2, { outline: false });
  for (let k = 0; k < 8; k++) { const a = ((k + t) / 8) * Math.PI * 2; bolt(c, Math.round(x + Math.cos(a) * (r - 2.6)), Math.round(y + Math.sin(a) * (r - 2.6))); }
  O(x, y, r - 5).each((px, py) => {
    const d = Math.hypot(px + 0.5 - x, py + 0.5 - y) / (r - 5), a = Math.atan2(py + 0.5 - y, px + 0.5 - x) / Math.PI / 2, blade = ((a * 6 + d * 0.9 - t * 2) % 1 + 1) % 1;
    c.set(px, py, !power ? (blade < 0.5 ? C.carbon[1] : C.carbon[2]) : d < 0.36 ? C.cyan[4] : blade < 0.35 ? C.cyan[3] : d > 0.86 ? C.cyan[1] : C.cyan[2]);
  });
}
function flame(c, x, y, wide, long, t) { for (let j = 0; j < long; j++) { const f = j / long, half = wide * (1 - f) ** 0.7 * (0.85 + 0.15 * Math.sin(j * 1.7 + t * 12.6)); for (let i = -Math.ceil(half); i <= half; i++) { const d = Math.abs(i) / (half || 1); if (d <= 1) c.set(x + i, y + j, C.cyan[d < 0.35 && f < 0.6 ? 4 : d < 0.65 && f < 0.8 ? 3 : d < 0.9 ? 2 : 1]); } } }

// ---- chest: a reactor core ---------------------------------------------------

function chest(c, step, t) {
  const n = step - 24, { side, RIBS, COLLARBONE, STERNUM, PECS } = chestShapes;
  // 1-8: breastbone, collarbones, then the ribs from the bottom up. The top five hide behind the muscles.
  const from = [10, 10, 10, 10, 10, 8, 7, 6, 0][Math.min(8, n)];
  const under = new Canvas(W, H), over = layer('titanium-pecs', (k) => PECS.forEach((def) => fan(k, def, 3)));
  for (let i = RIBS.length - 1; i >= 0; i--) if (i >= from) for (const s of [-1, 1]) sleeve(under, side(s, RIBS[i][0]), 2.2, 0.1, 0.92, i > 4);
  under.data.forEach((v, i) => { if (v >= 0 && over.data[i] < 0) c.data[i] = v; });
  for (const [k, s] of [[3, -1], [4, 1]]) if (n >= k) sleeve(c, side(s, COLLARBONE), 2.4, 0.08, 0.92);
  // 9-16: each chest muscle takes two steps, first the fiber, then its anchor plate.
  PECS.forEach((def, i) => { if (n >= 9 + i * 2) carbon(c, def, i); if (n >= 10 + i * 2) { const s = i < 2 ? -1 : 1, [x, y] = i % 2 ? [MID + s * 64, 64] : [MID + s * 62, 46]; put(c, B([[x - 6, y - 5], [x + 5, y - 5], [x + 6, y + 4], [x - 5, y + 5]]), C.titan, 3); bolt(c, x - 1, y - 1); } });
  if (n >= 1) plate(c, STERNUM[0].shrink(1), [[MID - 4, 31], [MID + 3, 31]]);
  if (n >= 2) plate(c, STERNUM[1].shrink(1), [[MID - 1, 48], [MID - 1, 74]]);
  // 17-24: the reactor in the breastbone, energy lines, shoulder armor.
  if (n >= 20) for (const s of [-1, 1]) glowLine(c, side(s, [[14, 60], [26, 62], [34, 72], [46, 74]]));
  if (n >= 21) for (const s of [-1, 1]) { glowLine(c, side(s, [[10, 48], [20, 38], [38, 36], [54, 42]])); glowLine(c, side(s, [[8, 72], [16, 90], [30, 104], [38, 112]])); }
  if (n >= 22) for (const s of [-1, 1]) { put(c, B(side(s, [[56, 12], [70, 16], [80, 28], [84, 44], [78, 50], [70, 40], [58, 30], [52, 20]])), C.armor, 5); glowLine(c, side(s, [[58, 18], [70, 24], [78, 38]])); }
  if (n >= 24) for (let k = 0; k < 16; k++) { const a = ((k + t * 2) / 16) * Math.PI * 2, r0 = 19, r1 = 27 + (k % 2 ? 6 : 16); line(MID + Math.cos(a) * r0, 60 + Math.sin(a) * r0, MID + Math.cos(a) * r1, 60 + Math.sin(a) * r1, (x, y, f) => tint(c, x, y, C.cyan[3], 0.85 * (1 - f))); }
  if (n >= 17) reactor(c, MID, 60, n >= 18 ? 16 : 13, n >= 24 ? 1.6 : n >= 19 ? 1 : 0, t);
  if (n >= 23) { for (let k = 0; k < 4; k++) { const a = (k / 4 - t) * Math.PI * 2 + 0.4; put(c, L([MID + Math.cos(a) * 24, 60 + Math.sin(a) * 24], [MID + Math.cos(a + 0.42) * 24, 60 + Math.sin(a + 0.42) * 24], 1.7), C.titan, 2); } ring(MID, 60, 19.5, 1.4).each((x, y) => { const a = Math.atan2(y + 0.5 - 60, x + 0.5 - MID) / Math.PI / 2; if ((((a * 5 + t) % 1) + 1) % 1 < 0.72) c.set(x, y, C.cyan[3]); }); }
}

// ---- core: an energy shield ----------------------------------------------------

// Honeycomb: how close a point is to a cell wall (0 = on it), and which cell it is in.
function honeycomb(x, y, size) {
  const q = (x * 0.5774 - y / 3) / size, r = (y * 0.6667) / size, s = -q - r; let a = Math.round(q), b = Math.round(r), d = Math.round(s);
  const da = Math.abs(a - q), db = Math.abs(b - r), dd = Math.abs(d - s); if (da > db && da > dd) a = -b - d; else if (db > dd) b = -a - d;
  const cx = size * 1.732 * (a + b / 2), cy = size * 1.5 * b, dx = Math.abs(x - cx), dy = Math.abs(y - cy);
  return { wall: Math.min(size * 0.866 - dx, (size * 1.732 - (dx + dy * 1.732)) / 2), id: a * 31 + b * 17 };
}
function shield(c, x0, y0, rx, ry, strength, t) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x + 0.5 - x0) / rx, (y + 0.5 - y0) / ry); if (d > 1) continue;
    const { wall, id } = honeycomb(x - x0, y - y0, 9), wave = Math.max(0, 1 - Math.abs(d - ((t * 1.3) % 1.3)) * 7);
    if (d > 0.965) tint(c, x, y, C.cyan[4], 0.85 * strength); else if (d > 0.93) tint(c, x, y, C.cyan[2], 0.7 * strength);
    else if (wall < 0.75) tint(c, x, y, C.cyan[3], (0.34 + 0.5 * wave) * strength); else tint(c, x, y, C.cyan[2], (0.07 + 0.12 * wave + (noise(id, 1, 3) > 0.8 ? 0.13 : 0)) * strength);
  }
}
function core(c, step, t) {
  const n = step - 24, { side, RIBS, HIP, HOLLOW, ABS, OBLIQUES, CREASES } = coreShapes;
  // 1-8: lower ribs two at a time, then the hip bones.
  RIBS.forEach((r, i) => { if (n >= 1 + i) for (const s of [-1, 1]) sleeve(c, side(s, r[0]), 2.1, 0.1, 0.9, true); });
  for (const [k, s] of [[6, -1], [7, 1]]) if (n >= k) { plate(c, B(side(s, HIP)).minus(B(side(s, HOLLOW))).shrink(1), side(s, [[30, 106], [44, 105], [57, 116]])); if (n >= 8) put(c, B(side(s, HOLLOW)).shrink(3), C.armor, 5); }
  // 9-12: side muscles become cables. 13-16: the six-pack becomes armor, row by row; the gaps between rows still bend.
  if (n >= 9) carbon(c, OBLIQUES[0], 2); if (n >= 11) carbon(c, OBLIQUES[1], 5);
  if (n >= 10) for (const s of n >= 12 ? [1, -1] : [1]) for (const [x, y] of [[50, 58], [51, 78], [50, 94]]) { put(c, O(MID + s * x, y, 3.4), C.titan, 3); bolt(c, MID + s * x - 1, y - 1); }
  const rows = [[14, CREASES[0]], [CREASES[0], CREASES[1]], [CREASES[1], CREASES[2]], [CREASES[2], 126]];
  rows.forEach(([a, b], i) => { if (n >= 13 + i) for (const s of [-1, 1]) {
    const w = i === 3 ? 21 : 22.5, m = B(side(s, [[2.4, a + 2.5], [w * 0.55, a + 1.8], [w - 0.5, a + 3.5], [w, (a + b) / 2], [w - 1.5, b - 3], [w * 0.55, b - 1.8], [2.4, b - 2.5]])); put(c, m, C.titan, 6);
    m.shrink(3).each((x, y) => { if (honeycomb(x - MID, y - 60, 4).wall < 0.55) c.blend(x, y, C.titan[1], 0.5); });
    for (const [x, y] of [[5, a + 5], [w - 4, b - 6]]) bolt(c, Math.round(MID + s * x), Math.round(y));
  } });
  // 17-24: an emitter at the navel, energy lines, and a honeycomb shield that grows outward.
  if (n >= 19) { glowLine(c, [[MID, 84], [MID, 16]]); if (n >= 20) for (const s of [-1, 1]) glowLine(c, side(s, [[9, 98], [26, 94], [40, 84], [51, 62]])); }
  if (n >= 17) reactor(c, MID, 98, n >= 18 ? 12.5 : 10, n >= 19 ? 1 : 0, t);
  const grown = [0, 0.42, 0.62, 0.84, 1][Math.max(0, Math.min(4, n - 20))]; if (grown) shield(c, MID, 74, 71 * grown, 72 * grown, n >= 24 ? 1 : 0.75, t);
  if (n >= 24) { const [x, y] = [122, 34]; halo(c, x, y, 17, C.cyan[4], 0.65); for (let k = 0; k < 9; k++) { const a = -0.95 + (k - 4) * 0.42, r = 9 + noise(k, 1, 4) * 9; line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, (px, py, f) => tint(c, px, py, f < 0.6 ? C.cyan[4] : C.cyan[3], 0.95 - f * 0.4)); } } // something bounces off
}

// ---- upper back: a jetpack --------------------------------------------------------

function thruster(c, s, n, t) {
  const x = MID + s * 25;
  if (n >= 21) for (const y of [62, 88]) put(c, L([MID + s * 6, y], [x - s * 6, y + 2], 2.4), C.titan, 3);
  put(c, B([[x - 9, 48], [x, 40], [x + 9, 48], [x + 10, 80], [x + 8, 104], [x - 8, 104], [x - 10, 80]]), C.titan, 8);
  for (const y of [54, 96]) line(x - 9, y, x + 9, y, (px, py) => { c.set(px, py, C.titan[1]); c.set(px, py + 1, C.titan[4]); });
  put(c, B([[x - 4, 60], [x + 4, 60], [x + 5, 76], [x + 4, 90], [x - 4, 90], [x - 5, 76]]), C.armor, 4);
  for (const [i, j] of [[-6, 50], [5, 50], [-6, 100], [5, 100]]) bolt(c, x + i, j);
  if (n >= 20) { put(c, poly([[x - 7, 105], [x + 7, 105], [x + 11, 116], [x - 11, 116]]), C.armor, 3); line(x - 9, 115, x + 9, 115, (px, py) => c.set(px, py, n >= 23 ? C.cyan[3] : C.armor[4])); }
  if (n >= 23) glowLine(c, [[x, 62], [x, 88]]);
}
function wing(c, s, open) { // three blades that fold out from behind the thruster
  for (let k = 2; k >= 0; k--) {
    const root = [MID + s * 32, 56 + k * 9], a = [[-1.15, -0.5], [-0.8, -0.12], [-0.45, 0.28]][k][open ? 0 : 1], len = open ? 44 - k * 5 : 26 - k * 3, tip = [root[0] + s * Math.cos(a) * len, root[1] + Math.sin(a) * len], nx = -Math.sin(a) * s, ny = Math.cos(a);
    put(c, poly([[root[0] - nx * 5, root[1] - ny * 5], [tip[0] - nx * 2, tip[1] - ny * 2], [tip[0] + s * 3, tip[1] + 2], [root[0] + s * len * 0.5 + nx * 6, root[1] + Math.sin(a) * len * 0.5 + ny * 7], [root[0] + nx * 6, root[1] + ny * 6]]), k ? C.armor : C.titan, 4);
    if (open) glowLine(c, [[root[0] + s * 3, root[1]], tip]);
  }
}
function upperBack(c, step, t) {
  const n = step - 24, { onSide, LEVELS, BLADE, RIDGE, ARCH, muscles } = backShapes;
  // 1-4: shoulder blades and their ridges. 5-8: the spine from the bottom up, one plate per bone.
  // 9-16: muscles in carbon fiber. They lie over the ribs, under the blades and spine.
  [0, 1, 2, 3, 4, 5].forEach((i) => { if (n >= [9, 10, 11, 12, 13, 15][i]) carbon(c, muscles[i], i); });
  for (const [k, s] of [[1, -1], [2, 1]]) if (n >= k) { const m = B(onSide(s, BLADE)); plate(c, m.shrink(2), onSide(s, [[116, 60], [120, 90], [138, 54]]), 5); const inner = m.shrink(8); inner.edge().each((x, y) => c.set(x, y, C.titan[1])); }
  for (const [k, s] of [[3, -1], [4, 1]]) if (n >= k) plate(c, B(onSide(s, RIDGE)), onSide(s, [[114, 51], [134, 44]]), 3);
  for (const [k, s] of [[14, -1], [16, 1]]) if (n >= k) put(c, B(onSide(s, [[102, 33], [112, 27], [122, 36], [111, 44]])), C.titan, 4);
  LEVELS.slice().reverse().forEach((y, i) => { if (n >= 5 + Math.floor(i / 3.5)) plate(c, B(ARCH.map(([a, b]) => [MID + a * 0.86, y + b * 0.9])), [[MID - 6, y - 2], [MID + 5, y - 2]], 3); });
  // 17-24: the jetpack, with wings behind it.
  if (n >= 22) for (const s of [-1, 1]) wing(c, s, n >= 24);
  if (n >= 17) { put(c, B([[MID - 9, 44], [MID + 9, 44], [MID + 11, 70], [MID + 9, 104], [MID - 9, 104], [MID - 11, 70]]), C.armor, 6); for (const [x, y] of [[-6, 48], [5, 48], [-6, 98], [5, 98]]) bolt(c, MID + x, y); }
  for (const [k, s] of [[18, -1], [19, 1]]) if (n >= k) thruster(c, s, n, t);
  if (n >= 17) reactor(c, MID, 74, 9.5, n >= 23 ? 1 : 0, t);
  if (n >= 24) for (const s of [-1, 1]) { halo(c, MID + s * 25, 130, 24, C.cyan[2], 0.55); flame(c, MID + s * 25, 117, 9, 34, t); }
}

// ---- wrists and hands: a grappling grip ---------------------------------------------

function claw(c, x, y, k, open) { // three-pronged hook, pointing up
  put(c, L([x, y + 9 * k], [x, y - 1], 2.6 * k), C.titan, 3);
  for (const s of [-1, 0, 1]) { const w = s * (open ? 10 : 4) * k; tubeAlong(c, [[x, y], [x + w * 0.9, y - 5 * k], [x + w, y - 11 * k], [x + w * 0.45, y - 16 * k]], 1.5 * k, s ? C.titan : C.armor); }
  O(x, y + 1, 2 * k).each((px, py) => c.set(px, py, C.cyan[3]));
}
function hands(out, step, t) {
  const c = new Canvas(W, H), S = handShapes.SHIFT; // the healed hand sits a few pixels to the right of its own coordinates
  for (let y = 0; y < H; y++) for (let x = 0; x < W - S; x++) c.data[y * W + x] = out.data[y * W + x + S];
  handParts(c, step, t);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x >= S) out.data[y * W + x] = c.data[y * W + x - S];
}
function handParts(c, step, t) {
  const n = step - 24, { DIGITS, LONG, RADIUS, ULNA, WRIST, TORN, MUSCLES } = handShapes;
  // 9-16 lie underneath: small hand muscles, then wrist ligaments and finger cords, in carbon fiber.
  if (n >= 15) MUSCLES.slice(0, n >= 16 ? 9 : 5).forEach(([m]) => { put(c, m, CARBON, 4); m.shrink(1).each((x, y) => { if ((Math.floor(x / 2) + Math.floor(y / 2)) % 2) c.blend(x, y, CARBON[0], 0.3); }); });
  // 1-8: forearm, wrist, palm, then the fingers from the thumb across. One plate per bone, so every joint still moves.
  const metal = (m, r = 3) => plate(c, m.shrink(m.d.reduce((a, b) => a + b, 0) > 60 ? 1 : 0), [], r);
  metal(RADIUS, 5); metal(ULNA, 4); for (const [x, y] of [[71, 130], [71, 146], [92, 134], [92, 148]]) bolt(c, x, y);
  if (n >= 2) WRIST.forEach((m) => metal(m));
  let i = 0; Object.values(DIGITS).forEach(({ bones }, d) => bones.forEach((_, j) => { const m = LONG[i++]; if (n >= (j === 0 ? 3 : 4 + d)) metal(m, 2.5); }));
  if (n >= 9) TORN[0].concat(n >= 10 ? TORN[1] : []).forEach(({ from, to, r }) => { put(c, L(from, to, r + 0.3), C.carbon, 3); for (const p of [from, to]) put(c, O(p[0], p[1], 3), C.titan, 3); });
  TORN[2].concat(TORN[3]).forEach((def, k) => { if (n >= 11 + k) carbon(c, def, k); });
  // 17-24: a launcher on the wrist, claws on the fingertips, a power core, and the hook itself.
  if (n >= 20) for (const { bones } of Object.values(DIGITS)) { const p = bones.flat(); glowLine(c, [p[1], p[2], p[3], p.at(-2)]); }
  if (n >= 21) for (const { bones } of Object.values(DIGITS)) { const [a, b] = bones.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [b[0] + u[0] * 7, b[1] + u[1] * 7]; put(c, poly([[b[0] - u[1] * 3.2 - u[0] * 4, b[1] + u[0] * 3.2 - u[1] * 4], q, [b[0] + u[1] * 3.2 - u[0] * 4, b[1] - u[0] * 3.2 - u[1] * 4]]), C.titan, 2); }
  if (n >= 17) {
    put(c, B([[54, 128], [80, 124], [106, 128], [108, 140], [107, 158], [54, 158], [52, 140]]), C.armor, 7); for (const y of [134, 150]) line(54, y, 106, y - 1, (x, yy) => { c.set(x, yy, C.armor[0]); c.set(x, yy + 1, C.armor[4]); }); for (const [x, y] of [[58, 130], [101, 130], [58, 146], [101, 146]]) bolt(c, x, y);
    if (n >= 19) for (const y of [138, 143]) glowLine(c, [[60, y], [70, y]]);
  }
  if (n >= 18) { put(c, B([[108, 118], [122, 118], [125, 128], [124, 148], [106, 148], [105, 128]]), C.titan, 5); put(c, poly([[109, 113], [121, 113], [123, 120], [107, 120]]), C.armor, 3); bolt(c, 109, 142); bolt(c, 120, 142); }
  if (n >= 19) { put(c, B([[66, 92], [78, 88], [92, 90], [98, 98], [95, 111], [82, 115], [68, 111], [63, 101]]), C.titan, 6); put(c, B([[71, 97], [80, 94], [90, 96], [92, 101], [90, 107], [81, 109], [72, 107], [69, 102]]), C.armor, 4); for (const [x, y] of [[69, 94], [92, 94], [69, 107], [91, 107]]) bolt(c, x, y); if (n >= 20) glowLine(c, [[74, 102], [87, 102]]); }
  if (n >= 22) reactor(c, 80, 142, 9.5, n >= 23 ? 1 : 0, t);
  if (n >= 18 && n < 24) claw(c, 115, 108, 0.75, false);
  if (n >= 24) { // the hook fires
    const cable = curve([[115, 112], [118, 88], [113, 62], [121, 34]], false, 10); for (const o of [0, 1]) path(cable, (x, y) => c.set(x + o, y, (Math.round(x + y) % 4 < 2) ? C.carbon[4] : C.carbon[2]));
    halo(c, 115, 108, 15, C.cyan[3], 0.7); flame(c, 115, 104, 4, 9, t); claw(c, 122, 24, 1.15, true); halo(c, 122, 22, 16, C.cyan[2], 0.35);
    for (let k = 0; k < 5; k++) line(110 + k * 5, 58 + (k % 2) * 8, 110 + k * 5, 72 + (k % 3) * 7, (x, y, f) => tint(c, x, y, 0xffffff, 0.5 * (1 - f)));
  }
}

// Where a level changes the picture, for the sparks: a handful of the pixels that are different.
export function changes(a, b, many = 9) {
  const spots = []; b.data.forEach((v, i) => { if (v !== a.data[i]) spots.push([i % W, Math.floor(i / W)]); });
  return spots.length ? Array.from({ length: many }, (_, i) => spots[Math.floor(((i + 0.5) / many) * spots.length)]) : [[W / 2, H / 2]];
}
export const titanium = Object.fromEntries(Object.entries({ chest, core, upperBack, hands }).map(([id, drawIt]) => [id, (c, step, { t = 0 } = {}) => { drawIt(c, step, t); return c; }]));
