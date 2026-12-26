// Jiu-jitsu: a horned viper that hatches, grows, and wraps up bigger and bigger opponents until they tap.
// It is meant to look menacing: slit eyes, fangs, horns and a flared hood. It wears your belt.
//   draw(level, { t, belt, stripes }) with level 1 to 24, t = 0 to 1 through a loop of idle movement
import { line, curve, path, ramp, hex, mix, noise } from './pixel.js';
import { W, H, BG, C, B, L, O, join } from './tissue.js';
import { tally } from './extras.js';
import { M, poly, put, ring, tubeAlong, stroke, glowLine, halo, sparkle, bolt, ribbon, once } from './kit.js';

export const BELTS = {
  white: M.white, blue: M.blue, purple: ramp('#1a0833', '#4a1f8a', '#7238c4', '#a06aea', '#dcc4ff'),
  brown: M.brown, black: ramp('#030408', '#11141c', '#1d222e', '#343c4e', '#6a748a'),
};
const BAR = ramp('#030408', '#0b0e16', '#131824', '#1e2534', '#343d50');
const SCALE = ramp('#010606', '#062522', '#0a3d37', '#126356', '#3fa58a'), BELLY = ramp('#1d1810', '#6f6146', '#9c8b66', '#c9b98e', '#efe5c2'), DIAMOND = ramp('#200307', '#6e0c18', '#a81a26', '#e0402f', '#ff9a5c');
const BONE = ramp('#1f1a14', '#8d8168', '#c8bc9c', '#ece4cc', '#fffdf2'), MOUTH = ramp('#14020a', '#4a0716', '#7c1024', '#b02436', '#e05a5a');
const NIGHT = ramp('#000000', '#07090f', '#10151f', '#1d2634', '#46566e'), DARK = ramp('#04050a', '#171c2a', '#2b3446', '#47536a', '#8c9bb2'), EYE = ramp('#3a1200', '#c95a00', '#ffb000', '#ffe45c', '#fffbd0'), RAGE = ramp('#2a0006', '#a8001c', '#ff2038', '#ff7a5c', '#ffe0c0');

function mats(c, stage) { // a dim training room: wall, then mats in perspective, with a red glow behind the snake
  for (let y = 0; y < 108; y++) for (let x = 0; x < W; x++) c.set(x, y, y < 78 ? hex('#05080e') : hex('#0a1220'));
  for (let x = 0; x < W; x++) { c.set(x, 78, hex('#1c2f55')); c.set(x, 107, hex('#060b16')); }
  for (let x = 6; x < W; x += 34) for (let y = 79; y < 107; y++) c.set(x, y, hex('#0a1226'));
  const a = [hex('#1d2f58'), hex('#22386a'), hex('#5a1624'), hex('#2a0d18')][stage - 1], b = mix(a, 0, 0.25);
  for (let y = 108; y < H; y++) for (let x = 0; x < W; x++) { const d = (y - 100) / 26, u = Math.floor((x - 74) / (22 * d) + 100), v = Math.floor(Math.log2((y - 104) / 4) * 2); c.set(x, y, (u + v) % 2 ? a : b); }
  halo(c, stage === 1 ? 74 : 62, stage === 1 ? 92 : 66, 40 + stage * 11, hex('#c01028'), 0.1 + stage * 0.06);
}
const shadow = (c, x, y, rx, ry) => O(x, y, rx, ry).each((px, py) => c.blend(px, py, 0x000000, (px + py) % 2 ? 0.5 : 0.3));

// Skin of the snake: teal back with gold diamonds, cream belly on one side, later titanium bands.
const hide = (r, { belly = -1, armor = 0, belt = null, burn = true } = {}) => (s, v, tone) => {
  if (belt && s > belt.at && s < belt.at + belt.wide) return belt.colors[tone];
  const side = v * belly;
  if (side > 0.55) return BELLY[Math.floor(s / 3) % 2 ? tone : Math.max(1, tone - 1)];
  const cell = (s % (r * 2.6)) / (r * 2.6) - 0.5;
  if (armor && Math.abs(cell) > 0.5 - 0.24 * armor) return DARK[tone];
  if (armor && Math.abs(Math.abs(cell) - (0.5 - 0.24 * armor)) < 0.05) return burn ? RAGE[2] : DARK[0];
  if (Math.abs(cell) * 2.2 + Math.abs(v + 0.12 * belly) * 1.15 < 0.62) return DIAMOND[tone];
  return (Math.floor(s) + Math.floor(v * r)) % 4 === 0 ? SCALE[Math.max(1, tone - 1)] : SCALE[tone];
};

// The head: a horned viper, seen from the side. open 0..1 = how wide the jaws are.
function head(c, x, y, k, face, { armor = false, open = 1, tongue = 0, young = false, fangs = true, horns = 3, venom = true, crown = armor, blaze = armor } = {}) {
  const drop = open * 6, P = ([a, b]) => [x + a * k * face, y + b * k], S = (pts) => B(pts.map(P)), J = (pts) => S(pts.map(([a, b]) => [a, b + drop * Math.max(0, (a + 12) / 30)])), eye = blaze ? RAGE : EYE;
  const spike = (a, b, r) => { const n = 6, bend = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 2.4]; for (let i = 0; i < n; i++) put(c, L(P(bend(i / n)), P(bend((i + 1) / n)), r * k * (1 - i / n), Math.max(0.4, r * k * (1 - (i + 1) / n))), crown ? DARK : BONE, 3); };
  // Horns sweeping back: more of them with age.
  if (horns >= 3) spike([-10, 4], [-25, 11], 2.4); if (horns >= 2) spike([-13, -1], [-30, -1], 2.8);
  if (horns >= 1) spike([-9, -8], young ? [-22, -16] : [-27, -19], young ? 2.8 : 3.4); if (crown) { spike([-2, -12], [-15, -29], 3.4); spike([5, -11], [-1, -24], 2.4); }
  // Lower jaw and the inside of the mouth.
  put(c, J([[-10, 3], [0, 4], [12, 4], [19, 3], [17, 9], [6, 10], [-6, 9], [-12, 7]]), MOUTH, 5);
  if (tongue) { const p = [[8, 7], [18, 8], [27, 6], [33, 8]].map(([a, b]) => P([a, b + drop * 0.5])); for (const o of [0, 1]) { path(curve(p, false, 5), (px, py) => c.set(px, py + o, RAGE[1 + o])); } stroke(c, [p[3], P([38, 5 + drop * 0.5])], RAGE[2]); stroke(c, [p[3], P([38, 11 + drop * 0.5])], RAGE[2]); }
  put(c, J([[-13, 5], [-6, 9], [6, 9.5], [16, 7], [19.5, 6.5], [18, 10.5], [8, 14], [-4, 13], [-12, 10]]), SCALE, 4);
  put(c, J([[-8, 11], [4, 12.4], [15, 10], [8, 14.4], [-3, 13.6]]), BELLY, 2, { outline: false });
  for (const a of [13, 16.5]) put(c, poly([[a - 1.4, 8 + drop * 0.85], [a + 1.4, 8 + drop * 0.85], [a + 0.6, 3.6 + drop * 0.85]].map(P)), BONE, 1);
  // Skull: flat, broad at the back, with a heavy brow.
  const skull = S([[-15, 6], [-17, -1], [-12, -9], [-3, -12.5], [6, -10], [13, -6], [20, -3], [22.5, 1], [20, 4], [10, 3.4], [2, 4.6], [-7, 7.4]]);
  put(c, skull, armor ? NIGHT : SCALE, 7 * k);
  if (!armor) put(c, S([[-13, -3], [-6, -10], [1, -10], [-3, -5], [-9, -1]]).and(skull), DIAMOND, 3, { outline: false });
  if (armor) { put(c, S([[-16, -1], [-12, -9], [-3, -13], [6, -11], [2, -8], [-5, -6], [-10, 0], [-14, 5]]), DARK, 3); put(c, S([[2, -11.5], [9, -9], [17, -5], [22, -1.6], [13, -4.4], [5, -7.4]]), DARK, 3); put(c, S([[-14, 5], [-9, 0], [-2, 2], [-5, 6.5], [-11, 8]]), DARK, 3); glowLine(c, [[-11, 4], [-5, 3.4]].map(P), RAGE[2], RAGE[1]); }
  for (let i = 0; i < 5; i++) { const [px, py] = P([-11 + i * 5, 1.6 - (i % 2) * 1.4]); if (!armor) c.blend(px, py, SCALE[4], 0.7); } // scale glints along the lip
  // Fangs.
  if (fangs) for (const [a, len, w] of [[17, 11, 2], [11.5, 8, 1.6]]) { const f = young ? 0.75 : 1; put(c, B([[a - w, 1.5], [a + w, 1.5], [a + w * 0.4, 1.5 + len * 0.6 * f], [a - 0.8, 1.5 + len * f], [a - w * 0.7, 1.5 + len * 0.5 * f]].map(P)), armor ? C.titan : BONE, 2); }
  for (const a of [6, 1.5]) put(c, poly([[a - 1.3, 3], [a + 1.3, 3], [a, 6.4]].map(P)), BONE, 1);
  if (venom && open > 0.6) { for (const [va, vb] of [[11.2, 12], [16.4, 21]]) { const [vx, vy] = P([va, vb]); for (const [i, j, q] of [[0, 0, 4], [0, 1, 4], [0, 2, 3], [1, 2, 3], [0, 3, 3], [1, 3, 2], [0, 4, 2], [-1, 3, 2]]) c.set(vx + i, vy + j, M.green[q]); } const [vx, vy] = P([16.4, 14]); for (const [i, j, q] of [[0, 0, 4], [0, 1, 3], [0, 2, 2], [1, 1, 2]]) c.set(vx + i, vy + j, M.green[q]); } // venom
  // The eye: a narrow, glowing slit under the brow.
  const [ex, ey] = P([6, -3.4]); halo(c, ex + 2 * face, ey, (blaze ? 11 : 9) * k, eye[2], blaze ? 0.6 : 0.5);
  const slit = S([[0.5, -6.4], [6, -5.2], [12, -2], [8, -0.8], [3, -1.6]]); slit.grow(1).minus(slit).each((px, py) => c.set(px, py, SCALE[0])); slit.each((px, py) => c.set(px, py, eye[py < ey ? 3 : 2]));
  stroke(c, [P([6.6, -5.4]), P([6.2, -0.8])], 0x000000); if (k > 1.2) stroke(c, [P([7.3, -5]), P([7, -1])], 0x000000);
  const brow = [P([-2, -9]), P([6, -7]), P([14, -2.6])]; stroke(c, brow, SCALE[0]); stroke(c, brow.map(([a, b]) => [a, b - 1]), armor ? DARK[4] : SCALE[4]); stroke(c, brow.map(([a, b]) => [a, b - 2]), armor ? DARK[3] : SCALE[3]);
  c.set(...P([20, -0.6]).map(Math.round), 0x000000); c.set(...P([19, -0.6]).map(Math.round), 0x000000); // nostril
}
function knot(c, x, y, colors, stripes = 0, k = 1) { // belt knot with two tails, black bar at the ends
  for (const s of [-1, 1]) {
    const end = [x + s * 9 * k, y + 13 * k], tail = L([x, y], end, 2.3 * k); put(c, tail, colors, 2);
    const from = [x + s * 5.4 * k, y + 7.8 * k], bar = L(from, end, 2.3 * k); if (s === 1) { put(c, bar, colors === BELTS.black ? M.red : BAR, 2, { outline: false }); for (let i = 0; i < stripes; i++) { const f = 0.15 + i * 0.22, p = [from[0] + (end[0] - from[0]) * f, from[1] + (end[1] - from[1]) * f]; line(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 1, (px, py) => c.set(px, py, 0xffffff)); } }
  }
  put(c, O(x, y, 3.6 * k, 3 * k), colors, 3);
}

// An opponent, sitting and facing us. Ears, colors and snout make the animal.
function opponent(c, x, y, k, { fur, light, ears, snout = 'short', horn = false, brow = false, tusks = false, big = false }) {
  const P = ([a, b]) => [x + a * k, y + b * k], S = (pts) => B(pts.map(P)), E = (a, b, rx, ry = rx) => O(...P([a, b]), rx * k, ry * k);
  for (const s of [-1, 1]) { put(c, S([[s * 10, 30], [s * 26, 30], [s * 32, 38], [s * 28, 44], [s * 10, 43]]), fur, 5); put(c, E(s * 29, 41, 5, 4), light, 3); } // legs
  put(c, S([[-17, -6], [0, -10], [17, -6], [23, 16], [19, 38], [0, 42], [-19, 38], [-23, 16]]), fur, 12 * k); put(c, S([[-10, 4], [0, 0], [10, 4], [13, 20], [9, 34], [0, 37], [-9, 34], [-13, 20]]), light, 8, { outline: false });
  if (ears === 'round') for (const s of [-1, 1]) { put(c, E(s * 13, -31, 6), fur, 4); E(s * 13, -31, 3).each((a, b) => c.set(a, b, light[2])); }
  if (ears === 'point') for (const s of [-1, 1]) put(c, S([[s * 6, -30], [s * 15, -43], [s * 18, -26]]), fur, 3);
  if (ears === 'eyes') for (const s of [-1, 1]) put(c, E(s * 9, -32, 7), fur, 4);
  put(c, S([[-17, -22], [-10, -32], [0, -34], [10, -32], [17, -22], [16, -9], [8, -3], [0, -2], [-8, -3], [-16, -9]]), fur, 9 * k);
  if (big) { put(c, S([[-9, -31], [-4, -39], [0, -40], [4, -39], [9, -31]]), fur, 5, { outline: false }); put(c, S([[-13, -26], [-7, -29], [0, -27], [7, -29], [13, -26], [13, -17], [11, -6], [5, -1], [-5, -1], [-11, -6], [-13, -17]]), light, 6); } // tall skull, bare face
  if (snout === 'short' && !tusks) { put(c, E(0, -10, big ? 10 : 8.5, 6.5), light, 5, { outline: !big }); if (big) for (const s of [-1, 1]) put(c, E(s * 3, -13, 2.2, 1.6), M.black, 2, { outline: false }); else put(c, E(0, -14, 3, 2), M.black, 2); }
  if (tusks) { put(c, E(0, -10, 9.5, 7.5), light, 4); for (const s of [-1, 1]) put(c, E(s * 3.4, -12, 1.9, 2.4), M.black, 2, { outline: false }); } // a flat snout with two big nostrils
  if (snout === 'long') {
    for (const s of [-1, 1]) for (const b of [-13, -8, -3, 2]) put(c, poly([P([s * 8, b - 2]), P([s * 14.5, b + 1.5]), P([s * 8, b + 2.5])]), M.white, 1);
    put(c, S([[-9, -21], [0, -23], [9, -21], [8, -11], [10, -1], [8, 6], [0, 8], [-8, 6], [-10, -1], [-8, -11]]), fur, 7);
    for (const b of [-16, -10, -4]) for (const s of [-1, 1]) put(c, E(s * 3, b, 1.6, 1.3), fur, 2, { outline: false });
    for (const s of [-1, 1]) { put(c, E(s * 3.6, 2, 3, 2.4), fur, 3); E(s * 3.6, 1.6, 1.2, 1).each((a, b) => c.set(a, b, fur[0])); }
  }
  if (snout === 'wide') for (const s of [-1, 1]) c.set(...P([s * 2, -15]).map(Math.round), fur[0]);
  // Dizzy eyes and a wobbly mouth: time to tap.
  const ey = ears === 'eyes' ? -33 : -21, ex = ears === 'eyes' ? 9 : 7;
  for (const s of [-1, 1]) { E(s * ex, ey, 4.2).each((a, b) => c.set(a, b, 0xffffff)); const [cx, cy] = P([s * ex, ey]); for (let a = 0; a < 11; a += 0.25) c.set(cx + Math.cos(a) * a * 0.33 * k, cy + Math.sin(a) * a * 0.33 * k, hex('#10203a')); }
  if (brow) for (const s of [-1, 1]) stroke(c, [P([s * 3, -27]), P([s * 11, -28])], fur[0]);
  const my = snout === 'wide' ? -9 : tusks ? -5 : -7; if (snout !== 'long') stroke(c, [[-5, my], [-2.5, my - 1.6], [0, my], [2.5, my - 1.6], [5, my]].map(P), fur[0]);
  if (tusks) for (const s of [-1, 1]) put(c, B([[s * 6, -6], [s * 9, -5], [s * 12, -14], [s * 8, -9]].map(P)), M.cream, 2);
  if (big) for (const s of [-1, 1]) put(c, L(P([s * 2, -27]), P([s * 13, -27.5]), 2 * k), fur, 2); // heavy brow
  if (horn) for (const s of [-1, 1]) put(c, L(P([s * 9, -31]), P([s * 17, -44]), 2.6 * k, 0.6), M.cream, 3);
}
function tapping(c, x, y, k, fur, light, t) { // the free arm, patting the mat
  const up = Math.abs(Math.sin(t * Math.PI * 4)) * 5, end = [x + 13 * k, y - up];
  put(c, L([x, y - 26 * k], [x + 9 * k, y - 11 * k], 4.6 * k), fur, 4); put(c, L([x + 9 * k, y - 11 * k], end, 4.2 * k), fur, 4); put(c, O(end[0], end[1], 5 * k, 3.8 * k), light, 3);
  if (up < 2.5) for (const [a, b] of [[-9, -2], [9, -3], [-6, -7], [7, -8]]) line(end[0] + a * k, end[1] + b * k, end[0] + a * 1.6 * k, end[1] + b * 1.7 * k, (px, py) => c.set(px, py, M.yellow[3]));
}

function egg(c, n, t, belt, stripes) {
  shadow(c, 74, 134, 40, 7);
  for (let i = 0; i < 34; i++) { const a = noise(i, 1, 3) * Math.PI, x = 74 + Math.cos(a) * 33, y = 130 + Math.sin(a) * 6 - noise(i, 2, 3) * 5; put(c, L([x - 11, y + (noise(i, 4, 3) - 0.5) * 9], [x + 11, y + (noise(i, 5, 3) - 0.5) * 9], 1.1), M.brown.map((v) => mix(v, 0x05060c, 0.35 + noise(i, 6, 3) * 0.3)), 2); } // nest of thorns
  if (n >= 4) for (const [x, y, a] of [[34, 137, 0.3], [112, 139, -0.4], [98, 143, 0.15]]) { const p = [x - Math.cos(a) * 7, y - Math.sin(a) * 7], q = [x + Math.cos(a) * 7, y + Math.sin(a) * 7]; put(c, L(p, q, 1.1), BONE, 2); for (const [u, v] of [p, q]) for (const s of [-1, 1]) put(c, O(u, v + s * 1.4, 1.7), BONE, 2); } // old bones
  const tilt = Math.sin(t * Math.PI * 4) * (n >= 4 ? 2 : 0.6), E = (pts) => B(pts.map(([x, y]) => [x + (tilt * (132 - y)) / 70, y])), shell = E([[74, 42], [94, 54], [108, 82], [108, 108], [94, 128], [74, 133], [54, 128], [40, 108], [40, 82], [54, 54]]);
  put(c, shell, ramp('#05080a', '#1c3230', '#2f4b46', '#4d6d62', '#86a390'), 22);
  shell.each((x, y) => { const cell = (Math.floor(y / 7) % 2 ? x + 5 : x) % 10, d = Math.abs(cell - 5) + Math.abs((y % 7) - 3.5); if (d > 5.6) c.blend(x, y, 0x05080a, 0.5); }); // scaly shell
  const veins = [[[74, 44], [70, 56], [78, 64], [72, 74]], [[52, 60], [58, 70], [54, 78]], [[98, 62], [92, 70], [97, 79]], [[60, 128], [64, 120]], [[96, 124], [90, 119]]].slice(0, 1 + Math.floor(n * 0.8));
  if (n >= 2) for (const v of veins) { for (const [i, j] of [[1, 0], [-1, 0]]) path(v, (x, y) => c.blend(x + i, y + j, RAGE[2], 0.4)); path(v, (x, y) => c.set(x, y, RAGE[3])); } // light leaking through the cracks
  put(c, E([[38, 103], [74, 109], [110, 103], [110, 113], [74, 120], [38, 113]]).and(shell), belt, 5, { outline: false }); for (const dy of [0, 10]) path(curve([[40, 103.5 + dy], [74, 109 + dy], [108, 103.5 + dy]], false, 8), (x, y) => { if (shell.has(x, y)) c.set(x, y, belt[0]); });
  if (n >= 3) {
    const wide = Math.min(1, (n - 2) / 4), gap = poly([[44, 82], [54, 88], [62, 76], [71, 86], [79, 75], [88, 87], [96, 77], [105, 84], [97, 96], [87, 92], [79, 100], [70, 93], [61, 100], [52, 93]].map(([x, y]) => [x, 87 + (y - 87) * wide]));
    gap.each((x, y) => c.set(x, y, 0x020308)); gap.edge().each((x, y) => c.set(x, y, RAGE[1]));
    if (n >= 5) for (const s of [-1, 1]) { const ex = 75 + s * 11; halo(c, ex, 87, 9, EYE[2], 0.7); const m = poly([[ex - s * 7, 90], [ex + s * 7, 83], [ex + s * 5, 90], [ex - s * 1, 92]]).and(gap); m.each((x, y) => c.set(x, y, EYE[y < 87 ? 3 : 2])); stroke(c, [[ex, 84], [ex, 91]], 0x000000, m); }
  }
  knot(c, 74, 114, belt, stripes, 1.15);
}

// Coils around an opponent: back halves first, then the animal, then the front halves.
function wrap(c, { x, animal, k, floor, coils, r, armor = 0, belt, stripes, t, headAt, neck, tail, headK, face, beltCoil, look = {}, flare = 1, spines = true, rattle = true, burn = true }) {
  const squeeze = 1 + Math.sin(t * Math.PI * 2) * 0.025, dark = SCALE[0];
  // Half a loop around the body, from side to side: over the back (up) or across the front (down).
  const half = (y, w, up) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (-0.06 + 1.12 * (i / 10)); return [x - Math.cos(a) * w * squeeze, y + Math.sin(a) * r * (up ? -1.5 : 1.9)]; });
  shadow(c, x, floor + 1, 52 * k + 12, 8);
  for (const [y, w] of coils) ribbon(c, half(y, w, true), () => r, hide(r, { armor, burn }), dark);
  if (animal) opponent(c, x, floor - 44 * k, k, animal);
  if (tail) { ribbon(c, tail, (f) => 1 + (r - 1) * Math.min(1, f * 1.5), hide(r, { armor, burn }), dark); if (rattle) for (let i = 0; i < 4; i++) put(c, O(tail[0][0] + (i - 1) * 2.6, tail[0][1] - i * 1.6 + Math.sin(t * 25) * 0.6, 3 - i * 0.45, 2.4 - i * 0.3), BONE, 2); }
  coils.forEach(([y, w], i) => ribbon(c, half(y, w, false), () => r, hide(r, { armor, burn, belt: i === beltCoil ? { at: w * 0.78, wide: w * 0.95, colors: belt } : null }), dark));
  const [by, bw] = coils[beltCoil]; knot(c, x + bw * 0.12, by + r * 1.9, belt, stripes, Math.max(0.8, r / 9));
  // Neck with spines down its back, flaring into a hood below the head.
  const line2 = curve(neck, false, 8), hood = (f) => r * (0.94 + (r > 6 ? 0.85 : 0.3) * flare * Math.max(0, Math.sin(Math.max(0, f - 0.32) / 0.68 * Math.PI)) ** 1.4);
  if (spines) for (let i = 3; i < line2.length - 3; i += r > 6 ? 5 : 6) { const [a, b] = [line2[i - 1], line2[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = ((b[1] - a[1]) / n) * face, ny = (-(b[0] - a[0]) / n) * face, h = hood(i / line2.length); put(c, L([line2[i][0] + nx * h * 0.8, line2[i][1] + ny * h * 0.8], [line2[i][0] + nx * (h + r * 0.95), line2[i][1] + ny * (h + r * 0.95) + 1.5], r * 0.32, 0.4), armor ? DARK : BONE, 2); }
  ribbon(c, neck, hood, hide(r, { armor, burn, belly: face }), dark);
  if (animal) tapping(c, x + 22 * k, floor, k, animal.fur, animal.light, t);
  if (animal) for (const [a, b] of [[-24, -34], [26, -30]]) { const [px, py] = [x + a * k, floor - 44 * k + b * k]; for (const [i, j, q] of [[0, 0, 4], [0, 1, 3], [1, 1, 3], [0, 2, 2], [1, 2, 2], [-1, 2, 3]]) c.set(px + i, py + j + ((t * 8) % 4), C.cyan[q]); } // cold sweat
  head(c, ...headAt, headK, face, { armor: armor > 0, open: 0.75 + Math.sin(t * Math.PI * 2) * 0.25, tongue: t % 0.5 < 0.2, young: r < 6, ...look });
}

const FROG = { fur: M.yellow, light: M.cream, ears: 'eyes', snout: 'wide' };
const CROC = { fur: ramp('#141a0a', '#3a4a1c', '#586c2a', '#7d943c', '#b4c86c'), light: M.cream, ears: 'eyes', snout: 'long' };
const BOAR = { fur: ramp('#120c0a', '#3a2a24', '#5a4238', '#7d6050', '#ae9080'), light: ramp('#3a1c1c', '#a8706a', '#cf9a90', '#ecc4b8', '#fbe6dc'), ears: 'point', snout: 'short', tusks: true };
const GORILLA = { fur: ramp('#040508', '#171a22', '#272c38', '#3c4454', '#626c80'), light: ramp('#1a1c22', '#565a66', '#7c818e', '#a2a7b2', '#ccd0d8'), ears: 'round', snout: 'short', brow: true, big: true };
const BEAR = { fur: M.brown, light: M.cream, ears: 'round', snout: 'short', brow: true };

export function draw(level, { t = 0, belt = 'white', stripes = 0, extra = 0 } = {}) {
  const stage = Math.max(1, Math.ceil(level / 6)), n = level <= 0 ? 1 : level - (stage - 1) * 6, colors = BELTS[belt], bob = Math.sin(t * Math.PI * 2);
  const c = once(`mats-${stage}`, (k) => { k.data.fill(BG); mats(k, stage); }); tally(c, extra);
  if (stage === 1) egg(c, n, t, colors, stripes);
  // Every level changes the snake or gives it someone bigger to handle.
  if (stage === 2) wrap(c, {
    x: 84, animal: n >= 3 ? FROG : null, k: 0.74, floor: 134, coils: [[116, 20 + n * 0.5], [104, 18 + n * 0.5]], r: 4.05 + n * 0.125, belt: colors, stripes, t, beltCoil: 1, tail: [[128, 138], [117, 131], [109, 122], [105, 116]],
    neck: [[63, 103], [50, 97], [43, 85], [44, 74], [51, 65 + bob]], headAt: [51, 58 + bob], headK: 0.8 + n * 0.03, face: 1, rattle: false, spines: n >= 6, look: { fangs: n >= 2, horns: n >= 4 ? 1 : 0, venom: n >= 5 },
  });
  if (stage === 3) wrap(c, {
    x: 88, animal: n >= 4 ? CROC : BOAR, k: 1.04, floor: 138, coils: [[128, 31 + n * 0.5], [114, 30 + n * 0.5], [101, 26 + n * 0.5]], r: 7 + n * 0.1, belt: colors, stripes, t, beltCoil: 1, tail: [[138, 145], [134, 141], [126, 136], [121, 128]],
    neck: [[59, 100], [42, 93], [30, 78], [30, 58], [40, 45 + bob]], headAt: [45, 35 + bob], headK: 1.26 + n * 0.02, face: 1, rattle: n >= 2, flare: n >= 3 ? 1 : 0.1, spines: n >= 5, look: { horns: n >= 6 ? 3 : 1, venom: n >= 6 },
  });
  if (stage === 4) wrap(c, {
    x: 95, animal: n >= 4 ? BEAR : GORILLA, k: 1.14, floor: 142, coils: [[129, 38], [111, 38], [94, 33]], r: 9, armor: 1, belt: colors, stripes, t, beltCoil: 1, tail: [[142, 149], [140, 145], [134, 138], [131, 130]],
    neck: [[62, 97], [42, 95], [27, 82], [26, 64], [37, 52 + bob]], headAt: [46, 45 + bob], headK: 1.42, face: 1, burn: n >= 5, look: { armor: n >= 2, crown: n >= 3, blaze: n >= 6 },
  });
  return c;
}
