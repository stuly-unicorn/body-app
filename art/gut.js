// The gut from the front, cut open so we look inside. The person faces us, so their stomach is on our right.
// Its pixels are half the size of the other pictures, so the city inside has room for detail.
//
//   draw(step, { t }) -> Canvas, W x H, transparent background
//     step  0 to 48, fractions allowed. 1-8 calm down, 9-16 the lining repairs, 17-24 microbes return, 25-48 the city
//     t     0 to 1, one loop of the moving parts
import { Canvas, Mask, blob, limb, depth, shade, paint, path, curve, ramp, hex, mix, noise } from './pixel.js';
import { C, done, amount, lerp, mixRamp, skinEdge } from './tissue.js';
import { W, H, at, within, fine, soft, pick, critter, homes, turn } from './gut-kit.js';
import { night as nightAt, sea as seaAt, shine as shineAt } from './gut-settle.js';
import { neon as neonAt } from './gut-rise.js';
import { buildStages, runStages } from './gut-city.js';

export { W, H };
export const HEAL = 24;
const WALL = ramp('#3a1226', '#94435a', '#c96f76', '#ea9a92', '#ffd2c0'), WALL_SICK = ramp('#2e0614', '#7d1228', '#bb2638', '#ea4c45', '#ff9f7c');
const LINING = ramp('#4c1b35', '#a04e66', '#cc7c86', '#eaa9a2', '#ffdccd'), LINING_SICK = ramp('#1c030c', '#570a1b', '#8c1628', '#c93236', '#fb7354');
const RAW = ramp('#331e2f', '#5a394b', '#785263', '#92707c', '#ad9097'), BALD = ramp('#2d1f31', '#4f384a', '#6d5264', '#87707c', '#a5919a'), WALL_RAW = ramp('#2f1a2c', '#5d3d4f', '#7b5868', '#92717d', '#a0848c'); // worn, dull lining before it heals
const NIGHT = ramp('#060314', '#0e0829', '#190d3f', '#281458', '#3e1f7c');
const PUS = ramp('#3d3a10', '#7d7a1e', '#b0ad35', '#dcd968', '#f7f3b0'), ACID = ramp('#5f3a08', '#b87a14', '#e8b32c', '#ffdc62', '#fff6c0'), GRAY = hex('#5a5068'), WET = hex('#fff0e8'), BLOOD = hex('#c2435a');
const PLASMA = ramp('#14074a', '#3a17a0', '#7430e0', '#c069ff', '#ffe3ff');
const gray = (colors, k) => (k > 0 ? colors.map((v) => mix(v, GRAY, k)) : colors);
const big = (pts) => pts.map(([x, y]) => [x * 2, y * 2]), B = (pts) => blob(W, H, big(pts));

// ---- the two tubes ---------------------------------------------------------

// Works out, for every pixel near a curved line, how far along the line it is (s) and how far to its side (o).
function tube(points, reach) {
  const p = curve(points, false, 16), X = [], Y = [], S = new Float32Array(W * H).fill(-1), O = new Float32Array(W * H), D = new Float32Array(W * H).fill(1e9);
  for (let i = 0; i + 1 < p.length; i++) { const n = Math.max(1, Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) * 1.4)); for (let k = 0; k < n; k++) { X.push(lerp(p[i][0], p[i + 1][0], k / n)); Y.push(lerp(p[i][1], p[i + 1][1], k / n)); } }
  const along = [0], way = X.map((_, i) => { const a = Math.max(0, i - 4), b = Math.min(X.length - 1, i + 4), n = Math.hypot(X[b] - X[a], Y[b] - Y[a]) || 1; return [(X[b] - X[a]) / n, (Y[b] - Y[a]) / n]; });
  for (let i = 1; i < X.length; i++) along.push(along[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]));
  for (let i = 0; i < X.length; i++) for (let y = Math.max(0, Math.floor(Y[i] - reach)); y <= Math.min(H - 1, Y[i] + reach); y++) for (let x = Math.max(0, Math.floor(X[i] - reach)); x <= Math.min(W - 1, X[i] + reach); x++) {
    const dx = x + 0.5 - X[i], dy = y + 0.5 - Y[i], d = dx * dx + dy * dy, k = at(x, y);
    if (d < D[k]) { D[k] = d; S[k] = along[i]; O[k] = Math.sqrt(d) * (dy * way[i][0] - dx * way[i][1] < 0 ? -1 : 1); }
  }
  const spot = (s) => { let a = 0, b = along.length - 1; while (a < b) { const m = (a + b) >> 1; if (along[m] < s) a = m + 1; else b = m; } return a; };
  return { S, O, len: along.at(-1), point: (s, o = 0) => { const i = spot(Math.max(0, Math.min(along.at(-1), s))); return [X[i] - way[i][1] * o, Y[i] + way[i][0] * o]; }, way: (s) => way[spot(Math.max(0, Math.min(along.at(-1), s)))] };
}
const COLON = tube(big([[25, 147], [25, 128], [24, 110], [26, 94], [38, 81], [58, 79], [83, 83], [106, 81], [123, 73], [137, 72], [142, 86], [142, 104], [142, 124], [140, 143], [129, 158], [112, 161], [97, 157], [86, 165], [84, 190]]), 44);
const SMALL = tube(big([[52, 84], [52, 97], [62, 103], [74, 100], [86, 104], [99, 103], [110, 98], [119, 103], [116, 112], [104, 115], [92, 118], [80, 114], [68, 116], [57, 111], [48, 116], [50, 126], [62, 129], [74, 127], [86, 132], [98, 129], [110, 125], [119, 131], [114, 140], [102, 142], [90, 146], [78, 141], [66, 143], [54, 140], [40, 138]]), 19);
const STOMACH = B([[99, 12], [106, 7], [118, 3], [131, 4], [142, 12], [146, 26], [142, 40], [131, 51], [115, 58], [98, 62], [82, 61], [69, 57], [62, 49], [66, 42], [76, 41], [87, 42], [95, 38], [99, 30], [98, 20]]);
const FOLD = 34, RECTUM = COLON.len - 64; // a fold in the large intestine every FOLD pixels

// Which step calms each area, in the order the areas lie along the tube.
const AREAS = [[156, 5], [270, 4], [380, 3], [524, 2], [9999, 1]];
const smooth = (list, s) => { let v = 0; for (let k = -2; k <= 2; k++) v += list(s + k * 7) / 5; return v; };
const sickAt = (step, s) => smooth((q) => 1 - amount(step, AREAS.find(([end]) => q < end)[1]), s);
const sickSmall = (step, s) => smooth((q) => 1 - amount(step, q < SMALL.len / 2 ? 7 : 6), s);

function colonShape(step) { // how wide the wall and the hollow are at every point along the large intestine
  const wide = [], hollow = [], sick = [];
  for (let s = 0; s <= COLON.len + 1; s++) {
    const k = sickAt(step, s), rect = Math.max(0, Math.min(1, (s - RECTUM) / 28)), bump = Math.abs(Math.sin((Math.PI * s) / FOLD)) ** 0.5;
    sick.push(k); wide.push(lerp(26.8 + 5.6 * bump, 24, rect) + 2.8 * k); hollow.push(lerp(20.6 + 5.8 * bump, 18, rect) - 5 * k);
  }
  return { wide, hollow, sick };
}
const maskOf = (tube, radius) => new Mask(W, H).map((i) => tube.S[i] >= 0 && Math.abs(tube.O[i]) <= radius[Math.round(tube.S[i])]);

// The hollow of the finished gut, for the city.
const HEALTHY = colonShape(24), PIPE = limb(W, H, [192, -12], [204, 26], 10.6), POUCH = new Mask(W, H).map(((d) => (i) => d[i] > 6.6)(depth(STOMACH, 9))), BORE = limb(W, H, [192, -12], [208, 32], 5);
const HOLLOW = maskOf(COLON, HEALTHY.hollow).minus(STOMACH.grow(2)), LUMEN = new Mask(W, H).map((i) => SMALL.S[i] >= 0 && Math.abs(SMALL.O[i]) < 8).minus(maskOf(COLON, HEALTHY.wide).grow(2));
export const LAKE = 90; // the height of the acid
const PLACE = { W, H, COLON, SMALL, HOLLOW, POUCH, BORE, LUMEN, RECTUM, FOLD, LAKE, soft };

// ---- behind the gut ----------------------------------------------------------

const TORSO = B([[9, -20], [8, 20], [8, 50], [5, 85], [3, 120], [1, 150], [0, 200], [166, 200], [165, 150], [163, 120], [161, 85], [158, 50], [158, 20], [157, -20]]);
const LIVER = B([[10, 16], [18, 4], [36, -4], [70, -4], [96, 2], [101, 10], [88, 21], [72, 32], [54, 44], [34, 54], [18, 58], [11, 44]]);
function backdrop(c) {
  const rim = depth(TORSO, 7);
  TORSO.each((x, y) => c.set(x, y, mix(C.flesh, C.fleshIn, rim[at(x, y)] < 6 && (rim[at(x, y)] < 3.5 || (x + y) % 2) ? 0.85 : 0)));
  const dim = fine(ramp('#142546', '#213b66', '#2b4a79', '#385c8e', '#4a72a6'), 7), faint = dim.map((v) => mix(v, C.flesh, 0.45));
  for (let y = 120; y < 352; y += 30) { paint(c, limb(W, H, [156, y], [176, y], 10), dim, { round: 9 }); paint(c, limb(W, H, [134, y + 10], [198, y + 10], 3), dim, { round: 4 }); paint(c, limb(W, H, [158, y + 14], [174, y + 14], 2.4), dim, { round: 3 }); }
  for (const s of [-1, 1]) {
    const wing = B([[83 + s * 12, 160], [83 + s * 30, 140], [83 + s * 52, 126], [83 + s * 70, 128], [83 + s * 76, 142], [83 + s * 66, 160], [83 + s * 46, 176], [83 + s * 22, 190]]); paint(c, wing, faint, { round: 12 });
    path(curve(big([[83 + s * 28, 146], [83 + s * 50, 132], [83 + s * 68, 134]]), false, 8), (x, y) => { if (wing.has(x, y)) c.blend(x, y, dim[6], 0.3); });
  }
  const meat = fine(ramp('#2a1020', '#5a2430', '#77343a', '#8f4a48', '#b0706a').map((v) => mix(v, C.flesh, 0.4)), 8);
  paint(c, LIVER, meat, { round: 26 });
  LIVER.shrink(3).each((x, y) => { const n = soft(x, y, 7, 14) + noise(x, y, 15) * 0.25; if (n > 0.86) c.blend(x, y, meat[6], 0.3); else if (n < 0.24) c.blend(x, y, meat[1], 0.35); });
  path(curve(big([[70, 0], [68, 14], [66, 34]]), false, 8), (x, y) => { if (LIVER.has(x, y)) { c.set(x, y, meat[0]); c.set(x + 1, y, meat[1]); c.blend(x + 2, y, meat[7], 0.5); } });
  paint(c, B([[46, 42], [53, 43], [57, 52], [54, 61], [47, 60], [44, 51]]), fine(ramp('#0f2a24', '#1d4a3a', '#2c6b4c', '#4a8d62', '#8fc79a').map((v) => mix(v, C.flesh, 0.35)), 7), { round: 10 });
  skinEdge(c, TORSO);
}

// ---- walls ---------------------------------------------------------------------

// A wall sliced open shows its layers: pale lining, a thin dark line, then the outside muscle. in = pixels from the inner edge.
function slice(c, x, y, inner, light, colors, stripe) {
  if (inner < 1.3) c.set(x, y, colors[8]); else if (inner < 2.4) c.set(x, y, colors[6]); else if (inner < 3.3) c.set(x, y, colors[3]);
  else c.set(x, y, colors[Math.max(1, Math.min(8, 1 + light - (stripe ? 1 : 0)))]);
}
const fresh = (step) => 1 - done(step, 17, 24) / 8; // the shine of a lining that has just healed. It melts into the full color of steps 17 to 24
const paleness = (step) => 0.34 * fresh(step);
const worn = (healthy, raw, k) => (k < 1 ? mixRamp(raw, healthy, k) : healthy); // k: 0 still worn and gray, 1 healed
const VEINS = (() => { // fine blood vessels in the lining
  const out = [];
  for (let k = 0; k < 74; k++) { let s = noise(k, 1, 71) * COLON.len, o = (noise(k, 2, 71) - 0.5) * 40, a = noise(k, 3, 71) * 6.28; for (let j = 0, n = 14 + noise(k, 4, 71) * 26; j < n; j++) { a += (noise(k, j, 72) - 0.5) * 0.9; s += Math.cos(a); o += Math.sin(a); const [x, y] = COLON.point(s, o); out.push([Math.floor(x), Math.floor(y), j / n]); } }
  return out;
})();

const ULCERS = [[22, 3, 3.6, 13], [46, -5, 3.2, 13], [66, 5, 2.8, 13], [98, 4, 3.8, 11], [122, -4, 3.2, 11], [146, 5, 3.6, 11], [172, -3, 3, 9], [205, 4, 3.6, 9], [232, -4, 3.4, 9], [252, 3, 2.8, 15], [286, -3, 3.6, 15], [312, 4, 3, 15]].map(([s, o, r, step]) => ({ at: COLON.point(s * 2, o * 2), r: r * 2, step }));
const SORES = [{ at: [248, 56], r: 8.4, step: 14 }, { at: [218, 80], r: 6.6, step: 12 }, { at: [270, 36], r: 5.6, step: 10 }];
function sore(c, { at: [x0, y0], r, step: heals }, step, clip) { // an open sore that closes from its edge inward
  const k = 1 - amount(step, heals), size = r * (0.45 + 0.55 * k);
  if (k <= 0) return;
  for (let y = Math.floor(y0 - r - 4); y <= y0 + r + 4; y++) for (let x = Math.floor(x0 - r - 4); x <= x0 + r + 4; x++) {
    if (!within(x, y) || !clip.has(x, y)) continue;
    const d = Math.hypot(x + 0.5 - x0, (y + 0.5 - y0) * 1.15) + (soft(x, y, 3, 4) - 0.5) * 4, lean = (x - x0 + y - y0) / r;
    if (d < size * 0.62) c.set(x, y, PUS[Math.max(1, Math.min(4, Math.round(3 - lean * 0.7 + (noise(x, y, 8) - 0.5) * 1.6)))]); else if (d < size * 0.78) c.set(x, y, PUS[1]); else if (d < size) c.set(x, y, C.torn[1]); else if (d < size + 1.4) c.set(x, y, C.torn[0]); else if (d < size + 3) c.blend(x, y, lean < 0 ? C.torn[2] : C.torn[4], 0.55);
  }
}

const healsAt = (s) => (s < 164 ? 13 : s < 316 ? 11 : s < 484 ? 9 : 15); // the step that closes the sores in each stretch
// The wet shine of a healthy lining: a long highlight in every pouch, a dot beside it, and a thin clear film along the wall. 0 to 1.
function gloss(s, o, half, lit, film) {
  const h = s > RECTUM ? ((s - RECTUM) % 30) - 15 : (s % FOLD) - FOLD / 2, side = Math.abs(o), rim = half - side;
  if (s < 2) return 0;
  if (film && rim >= 1 && rim < 2.4 && Math.abs(h) < 14) return (lit ? 0.7 : 0.5) * film;
  const off = Math.abs(side - half * (lit ? 0.68 : 0.74)), thick = (lit ? 1.9 : 0.9) * (1 - (h / (lit ? 10 : 7)) ** 2);
  if (off < thick) return lit ? (off < thick - 0.9 ? 0.85 : 0.5) : 0.3;
  if (lit && Math.hypot(h - 13, side - half * 0.66) < 1.1) return 0.7;
  return lit && Math.abs(side - half * 0.42) < 0.8 && Math.abs(h + 1) < 4 ? 0.3 : 0;
}
function colon(c, z, step, night, shine) {
  const { wide, hollow, sick } = colonShape(step), body = maskOf(COLON, wide), hole = maskOf(COLON, hollow), full = paleness(step), light = shade(body, { round: 7, levels: 8 });
  body.grow(1).minus(body).each((x, y) => c.set(x, y, WALL[0]));
  const wallAt = [], liningAt = [], whole = [], wet = fresh(step), film = amount(step, 16);
  for (let s = 0; s <= COLON.len + 1; s++) {
    const heal = smooth((q) => amount(step, healsAt(q)), s), k = Math.min(1, sick[s]); whole.push(heal);
    wallAt.push(fine(mixRamp(worn(gray(WALL, full), WALL_RAW, heal), WALL_SICK, k))); liningAt.push(fine(mixRamp(worn(gray(LINING, full * 0.75), RAW, heal), LINING_SICK, k).map((v, i) => mix(v, NIGHT[i], night))));
  }
  body.each((x, y) => {
    const i = at(x, y), s = COLON.S[i], o = COLON.O[i], q = Math.round(s); z[i] = 9;
    if (!hole.d[i]) { slice(c, x, y, Math.abs(o) - hollow[q], light[i], wallAt[q], q % 4 === 0); if (shine && Math.abs(o) - hollow[q] < 1.3) shine.push([i, s / 150, 0.75]); return; }
    z[i] = 0;
    const v = o / hollow[q], [wx, wy] = COLON.way(s), [px, py] = COLON.point(s), nx = s < 1 ? (x - px) / hollow[q] : -wy * v, ny = s < 1 ? (y - py) / hollow[q] : wx * v; // a hollow is dark on the side facing the light
    const heal = whole[q], lit = nx * 0.55 + ny * 0.65;
    let tone = 4 + lit * 3.6 + (soft(x, y, 9, 21) - 0.5) * 1.6;
    const f = ((s + FOLD / 2) % FOLD) - FOLD / 2 + 5 * (1 - Math.abs(v)), grip = Math.min(1, Math.max(0, Math.abs(v) - 0.22) * 4); // folds bulge in from both sides
    if (s < RECTUM + 8) tone += grip * (Math.abs(f) < 1.4 ? 3 : f >= 1.4 && f < 7 ? -2.6 * (1 - (f - 1.4) / 5.6) : f <= -1.4 && f > -5 ? 1.1 * (1 + (f + 1.4) / 3.6) : 0);
    const rim = hollow[q] - Math.abs(o); if (rim < 5 && nx + ny < 0) tone -= 2.6 * (1 - rim / 5); // shadow of the cut edge
    if (sick[q] < 0.5 && night < 0.5) { const pitX = (x + (Math.floor(y / 3) % 2) * 2) % 4, pitY = y % 3; if (!pitX && !pitY) tone -= 1.3 * heal; else if (pitX === 1 && pitY === 1) tone += 0.5 * heal; } // the tidy little pits of a healthy lining
    if (heal < 1 && sick[q] < 1) tone = lerp(tone, 3.9 + (tone - 4) * 0.6, (1 - heal) * (1 - sick[q])); // a worn lining is flat
    c.set(x, y, pick(liningAt[q], tone, x, y));
    const shiny = wet && heal ? gloss(s, o, hollow[q], lit > 0, film) : 0; if (shiny) { c.blend(x, y, WET, shiny * wet * heal); } if (shine) shine.push([i, s / 150, shiny ? 0.7 : (x + y) % 2 ? 0.26 : 0.18]);
    if (sick[q] > 0.3) { const n = soft(x, y, 5, 31); if (n > 0.66) c.blend(x, y, C.torn[noise(x, y, 5) > 0.6 ? 3 : 1], 0.6 * sick[q]); }
  });
  if (night < 0.8) for (const [x, y, k] of VEINS) if (hole.has(x, y)) { const q = sick[Math.round(COLON.S[at(x, y)])]; const heal = whole[Math.round(COLON.S[at(x, y)])]; c.blend(x, y, q > 0.4 ? C.torn[2] : BLOOD, (q > 0.05 ? 0.3 + 0.35 * q : lerp(0.05, 0.3 + 0.35 * wet, heal)) * (1 - k * 0.6) * (1 - night)); }
  for (const u of ULCERS) sore(c, u, step, hole);
  if (step < 8) hole.each((x, y) => { // murky slime while the gut is inflamed
    const i = at(x, y), v = soft(x, y, 13, 61) * 0.7 + soft(x, y, 5, 62) * 0.3; if (sick[Math.round(COLON.S[i])] < 0.4 || v < 0.61) return;
    c.blend(x, y, PUS[v > 0.72 ? 3 : v > 0.66 ? 2 : 1], v < 0.63 ? 0.45 : 0.8); if (v > 0.64 && noise(x, y, 63) > 0.965) { c.set(x, y, PUS[4]); }
  });
  return { hole, sick };
}

function appendix(c, step) {
  const k = 1 - amount(step, 5), m = new Mask(W, H), p = curve(big([[30, 156], [33, 164], [31, 171], [36, 175]]), false, 8);
  for (let i = 0; i + 1 < p.length; i++) limb(W, H, p[i], p[i + 1], 5 + 2 * k, 4.4 + 2 * k, m);
  paint(c, m, fine(mixRamp(worn(gray(WALL, paleness(step)), WALL_RAW, amount(step, 13)), WALL_SICK, k)), { round: 6 });
}
function bend(c, step) { // from the stomach down behind the large intestine
  const k = 1 - amount(step, 7), out = limb(W, H, [136, 98], [118, 94], 10.8).or(limb(W, H, [118, 94], [106, 110], 10.8)).or(limb(W, H, [106, 110], [108, 152], 10.6)), colors = fine(mixRamp(worn(gray(WALL, paleness(step)), WALL_RAW, amount(step, 10)), WALL_SICK, k));
  paint(c, out, colors, { round: 10 });
  for (let y = 112; y < 140; y += 5) for (let x = 98; x < 118; x++) if (out.has(x, y)) c.blend(x, y + Math.round(((x - 107) / 9) ** 2 * -2), colors[1], 0.25);
}

function smallGut(c, z, step, night, shine) {
  const wet = fresh(step), bald = fine(BALD), full = paleness(step), rosy = full * 0.6, neon = neonAt(step), wallAt = [], liningAt = [], sick = [], grown = [];
  for (let s = 0; s <= SMALL.len + 1; s++) {
    const k = sickSmall(step, s), hue = 0.5 + 0.5 * Math.sin(s / 44); sick.push(k); grown.push(smooth((q) => amount(step, 10 + Math.min(3, Math.floor((q / SMALL.len) * 4)) * 2), s));
    wallAt.push(fine(mixRamp(worn(gray(WALL, full), WALL_RAW, grown[s]), WALL_SICK, k)));
    liningAt.push(fine(mixRamp(worn(gray(LINING, rosy), BALD, grown[s]), LINING_SICK, k).map((v, i) => mix(v, [hex('#150838'), hex('#3c1a78'), mix(hex('#8b2fc4'), hex('#1f6fc0'), hue), mix(hex('#d656f2'), hex('#2cc3ea'), hue), mix(hex('#ffb0f4'), hex('#b8ffff'), hue)][i], neon * (i > 1 ? 1.5 : 1.1)))));
  }
  const wide = sick.map((k) => 13.2 + k), body = maskOf(SMALL, wide), light = shade(body, { round: 6, levels: 8 });
  body.grow(1).minus(body).each((x, y) => c.set(x, y, WALL[0]));
  body.each((x, y) => {
    const i = at(x, y), s = SMALL.S[i], o = SMALL.O[i], q = Math.round(s), deep = wide[q] - Math.abs(o), w = wallAt[q], lin = liningAt[q]; z[i] = 9;
    if ([1, W].some((n) => SMALL.S[i + n] >= 0 && Math.abs(SMALL.S[i + n] - s) > 24)) { c.set(x, y, WALL[0]); return; }
    if (deep < 3.6) { c.set(x, y, deep < 1.6 ? w[Math.min(7, 1 + light[i])] : deep < 2.7 ? w[8] : w[4]); return; }
    const hair = Math.floor(s / 3), col = Math.floor(s) % 3, n = noise(hair, o > 0 ? 1 : 0, 41), long = grown[q] ? 1 + (3.6 + n * 2.6) * grown[q] : n > 0.8 ? 2.6 : 0, h = deep - 3.6;
    z[i] = h < long ? 9 : 0;
    if (h < long && col < 2) c.set(x, y, h > long - 1.3 ? lin[8] : col ? lin[5] : lin[h > long - 3 ? 7 : 6]); // villi: little fingers with a bright tip
    else if (h < long) c.set(x, y, lin[neon ? 3 : 2]);
    else { const mid = Math.abs(o) < 5 - 1.5 * sick[q]; c.set(x, y, mix(lin[mid ? (Math.abs(o) < 3 ? 0 : 1) : 2 + (sick[q] > 0.4 && h < 3 ? 1 : 0)], NIGHT[mid ? 0 : 1], night * 0.95)); }
    const lost = (1 - grown[q]) * (1 - sick[q]);
    if (lost > 0) { // without villi the lining is bald: one flat gray sheet, with a few stubs
      const [wx, wy] = SMALL.way(s), lit = (o / 9) * (wx * 0.65 - wy * 0.55), stub = h < 1.8 && n > 0.8 && col < 2;
      c.blend(x, y, bald[stub ? 7 : Math.max(2, Math.min(7, Math.floor(4.6 + lit * 1.5 + (soft(x, y, 6, 35) - 0.5) * 1.5 + ((x + y) % 2 ? 0.15 : -0.15))))], h < long && !stub ? lost * 0.4 : lost);
    }
    if (wet && grown[q] && h < long && col < 2 && h > long - 2) { c.blend(x, y, WET, 0.6 * wet * grown[q]); if (shine) shine.push([i, s / 150, 0.7]); }
    if (sick[q] > 0.3 && soft(x, y, 3, 33) > 0.74) c.blend(x, y, C.torn[noise(x, y, 6) > 0.5 ? 3 : 2], 0.7 * sick[q]);
  });
}

// ---- the stomach ------------------------------------------------------------------

const RUGAE = [[[107, 12], [111, 24], [110, 36], [100, 46], [84, 50]], [[112, 9], [116, 23], [114, 37], [104, 48]], [[117, 8], [122, 22], [119, 37], [108, 49], [92, 54]], [[123, 7], [127, 22], [124, 37], [113, 49]], [[128, 9], [132, 22], [129, 37], [118, 49]], [[134, 13], [137, 25], [134, 37]], [[139, 18], [141, 28], [138, 37]]].map((line) => curve(big(line), false, 10));
// The stomach heals around one sore at a time. How whole it is at a place, 0 to 1.
const bellyWhole = (() => {
  const near = Array.from({ length: W * H }, (_, i) => { const x = i % W, y = Math.floor(i / W), k = SORES.map(({ at: [a, b] }) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / 420) + 1e-9), sum = k[0] + k[1] + k[2]; return k.map((v) => v / sum); });
  return (step) => { const on = SORES.map((u) => amount(step, u.step)); return (i) => (on.every((v) => v === 1) ? 1 : near[i][0] * on[0] + near[i][1] * on[1] + near[i][2] * on[2]); };
})();
let folds = null;
function plump() { // for every pixel near a stomach fold: how far to its side, how far along, how far from its ends
  if (folds) return folds; folds = new Map();
  for (const [n, line] of RUGAE.entries()) { let j = n * 11, from = j; const pts = []; for (let q = 0; q + 1 < line.length; q++) { const [ax, ay] = line[q], [bx, by] = line[q + 1], len = Math.hypot(bx - ax, by - ay); for (let v = 0; v < len; v += 0.5) pts.push([lerp(ax, bx, v / len), lerp(ay, by, v / len), (by - ay) / len, -(bx - ax) / len, j + v]); j += len; }
    for (const [px, py, nx, ny, along] of pts) for (let y = Math.floor(py - 6); y <= py + 6; y++) for (let x = Math.floor(px - 6); x <= px + 6; x++) { if (!within(x, y)) continue; const dx = x + 0.5 - px, dy = y + 0.5 - py, d = Math.hypot(dx, dy), old = folds.get(at(x, y)); if (d < 6 && (!old || d < Math.abs(old[0]))) folds.set(at(x, y), [dx * nx + dy * ny < 0 ? -d : d, Math.floor(along), Math.min(along - from, j - along)]); } }
  return folds;
}
function stomach(c, z, step, night, sea, shine) {
  const k = 1 - amount(step, 8), full = paleness(step), raw = 1 - done(step, 10, 14) / 5, whole = bellyWhole(step), wet = fresh(step);
  const LEVELS = 12, tones = Array.from({ length: LEVELS + 1 }, (_, n) => ({ wall: fine(mixRamp(worn(gray(WALL, full), WALL_RAW, n / LEVELS), WALL_SICK, k)), lin: fine(mixRamp(worn(gray(LINING, full * 0.75), BALD, n / LEVELS), LINING_SICK, k).map((v, i) => mix(v, NIGHT[i], night))) })), tone = (i) => tones[Math.round(whole(i) * LEVELS)];
  const outer = (k > 0.5 ? STOMACH.grow(1) : STOMACH), body = outer.or(PIPE), far = depth(outer, 9), hole = k > 0.5 ? new Mask(W, H).map((i) => far[i] > 8.6) : POUCH, open = hole.or(BORE), light = shade(body, { round: 8, levels: 8 }), away = depth(open.map((i) => !open.d[i]), 5);
  body.grow(1).minus(body).each((x, y) => c.set(x, y, WALL[0]));
  body.minus(open).each((x, y) => { const i = at(x, y); z[i] = 9; slice(c, x, y, away[i] - 1, light[i], tone(i).wall, (x + y * 2) % 5 === 0); });
  const inside = shade(hole, { round: 26, levels: 9, bias: -0.05 }), edge = depth(hole, 6);
  open.each((x, y) => {
    const i = at(x, y); z[i] = 0; let v = hole.d[i] ? 7.4 - inside[i] + (soft(x, y, 8, 9) - 0.5) * 2 : 1.5; if (hole.d[i] && edge[i] < 5 && !hole.has(x - 5, y - 5)) v -= 2.5 * (1 - edge[i] / 5);
    if (wet && hole.d[i]) v += (1.9 * whole(i) - 0.5) * wet * (1 - k); // brighter once it has healed
    c.set(x, y, pick(tone(i).lin, Math.max(0, v), x, y));
    if (wet && hole.d[i] && edge[i] >= 2 && edge[i] < 4.6 && hole.has(x - 6, y - 6)) { const k = whole(i) * wet * (edge[i] < 3 ? 0.3 : 0.6) * (Math.floor(Math.atan2(y - 60, x - 218) * 7) % 3 ? 1 : 0.15); c.blend(x, y, WET, k); if (shine) shine.push([i, (y + x * 0.4) / 60, 0.6]); } // a clear wet film along the wall
  });
  for (const line of RUGAE) path(line, (x, y) => { if (!within(x, y)) return; const { lin } = tone(at(x, y)), full = lerp(0.3, 0.7, whole(at(x, y))); for (const [i, n, a] of [[-2, 5, 0.4], [-1, 7, 0.8], [0, 8, 0.9], [1, 6, 0.8], [2, 4, 0.5], [3, 1, 0.55], [4, 1, 0.4], [5, 0, 0.25]]) if (hole.has(x + i, y)) c.blend(x + i, y, lin[n], a * full); });
  if (wet) for (const [i, [d, j, end]] of plump()) { // healthy folds are plump, soft and wet
    if (!hole.d[i]) continue; const k = whole(i) * wet * Math.min(1, end / 7), x = i % W, y = (i - x) / W, { lin } = tone(i), fat = 3.4 * Math.min(1, 0.1 + end / 22);
    if (d > fat) { if (d < fat + 2.4 && d > 0) c.blend(x, y, lin[1], 0.55 * k); continue; } if (d < -fat) continue;
    c.blend(x, y, lin[Math.max(3, Math.min(8, Math.round(7.4 - Math.abs(d / fat + 0.3) * (d > 0 ? 3.2 : 2.6))))], 0.92 * k);
    const on = j % 34; if (d > -1.9 && d < -0.5 && (on < 20 || (on > 24 && on < 27))) { c.blend(x, y, WET, 0.8 * k); if (shine) shine.push([i, (y + x * 0.4) / 60, 0.8]); }
  }
  for (const u of SORES) sore(c, u, step, hole);
  const pool = fine(mixRamp(mixRamp(ACID, PUS, Math.max(k, raw * 0.35)), PLASMA, sea));
  return { hole, pool, angry: k > 0 || raw > 0.5 ? k + 0.35 : 0 };
}
function lake(c, { hole, pool, angry }, sea, t) { // the acid, later the glowing sea, which mirrors what stands above it
  const from = c.data;
  for (let y = LAKE - 2; y < 124; y++) for (let x = 124; x < 292; x++) {
    if (!hole.has(x, y)) continue;
    const top = LAKE + Math.round(Math.sin((x / 18 + t * 2) * Math.PI) * 0.7 + Math.sin((x / 7 - t * 2) * Math.PI) * 0.4), d = y - top; if (d < 0) continue;
    const shine = d > 2 && noise(Math.floor((x + Math.sin(t * Math.PI * 2 + d) * 3) / 6), d, 3) > 0.86, wave = Math.sin(x * 0.21 + d * 0.9 + t * Math.PI * 2);
    let v = d === 0 ? pool[8] : d === 1 ? pool[7] : shine ? pool[6] : pick(pool, 5.4 - d * 0.16 + wave * 0.4, x, y);
    if (sea && d > 1) { const my = Math.round(top - 1 - d * 1.25), mx = Math.round(x + Math.sin(d * 1.1 + t * Math.PI * 4) * (0.6 + d * 0.06)); if (hole.has(mx, my) && my < top) v = mix(v, from[at(mx, my)], 0.42 * sea * (1 - d / 46)); }
    c.data[at(x, y)] = v;
  }
  if (angry) for (let i = 0; i < 16; i++) { // bubbles of an upset stomach
    const p = (noise(i, 1, 6) + t * (1 + (i % 2))) % 1, x = Math.round(146 + noise(i, 2, 6) * 108), y = Math.round(LAKE + 3 - p * 20), r = i % 3 ? 1 : 2;
    if (hole.has(x, y) && noise(i, 5, 6) < angry) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.hypot(a, b) <= r + 0.3 && hole.has(x + a, y + b)) c.set(x + a, y + b, pool[a + b < -r + 1 ? 8 : a + b > 0 ? 4 : 6]);
  }
}

// ---- sick microbes -------------------------------------------------------------------

const BAD = fine(ramp('#0f1408', '#3f4a1c', '#66722c', '#94a044', '#cfd68a'));
function badMicrobes(c, step, clip, t) { // sick ones. A few leave every week, the last ones in step 16
  for (const { p: [x, y], id } of homes(COLON)) {
    if (id % 4) continue;
    const size = 1 - amount(step, 5 + ((id / 4) * 5) % 12); if (size <= 0) continue;
    const w = Math.PI * 2 * (t + noise(id, 4, 2)), sway = [Math.cos(w) * 1.8, Math.sin(w) * 1.8];
    const g = (pts) => pts.map(([a, b]) => [x + sway[0] + a * size, y + sway[1] + b * size]);
    for (let q = 0; q < 9; q++) for (let j = 3; j < 6.5; j++) { const b = (q / 9) * 6.283 + Math.sin(w + j * 0.6) * 0.15, [[hx, hy]] = g([[Math.cos(b) * j, Math.sin(b) * j]]); if (clip.has(Math.floor(hx), Math.floor(hy))) c.set(Math.floor(hx), Math.floor(hy), BAD[j > 5 ? 6 : 3]); }
    critter(c, clip, [g([[0, 0]])], 3.6 * size, BAD); for (const [a, b] of [[-1, -0.6], [1.4, 0.8], [-0.4, 1.8]]) { const [[hx, hy]] = g([[a, b]]); if (clip.has(Math.floor(hx), Math.floor(hy))) c.set(Math.floor(hx), Math.floor(hy), BAD[1]); }
  }
}

// ---- the picture -----------------------------------------------------------------------

let near = null;
function aura() { // light around the gut in flat bands: gold by the stomach, blue on one side, violet on the other
  if (near) return near;
  const reach = 27, away = [STOMACH, maskOf(COLON, HEALTHY.wide)].map((m) => ({ m, d: depth(m.map((i) => !m.d[i]), reach + 12) })), tone = [hex('#3fb4ff'), hex('#c04cff')];
  near = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y), [a, b] = away.map(({ m, d }) => (m.d[i] ? 0 : d[i])), v = Math.max(0, 1 - Math.min(a, b) / reach) ** 1.6 * 9, k = (Math.floor(v) + (v % 1 > 0.5 && (x + y) % 2 ? 1 : 0)) / 9;
    if (a && b && k) near.push([i, mix(mix(...tone, Math.max(0, Math.min(1, (x - 100) / 120))), hex('#ffab45'), Math.max(0, Math.min(1, 0.5 + (b - a) / 24))), k * 0.62]);
  }
  return near;
}
const STARS = Array.from({ length: 26 }, (_, n) => { const s = n * FOLD + 5, [wx, wy] = COLON.way(s); return COLON.point(s, 13 * (wx * 0.65 - wy * 0.55 > 0 ? 1 : -1)).map(Math.floor); });
// Everything that stands still is drawn once per step. Only the moving parts are drawn again for every frame.
const kept = new Map();
function still(step) {
  if (kept.has(step)) return kept.get(step);
  const c = new Canvas(W, H), z = new Uint8Array(W * H).fill(9), night = nightAt(step), sea = seaAt(step);
  if (!kept.has('back')) { const b = new Canvas(W, H); backdrop(b); kept.set('back', b); }
  c.data.set(kept.get('back').data);
  if (night) for (let i = 0; i < c.data.length; i++) if (c.data[i] >= 0) c.data[i] = mix(c.data[i], hex('#050818'), 0.56 * night); // the body dims as the city lights up
  const angry = done(step, 1, 8) / 8;
  if (angry < 1) TORSO.each((x, y) => { const d = Math.hypot(x - 166, (y - 200) * 0.8) / 176 + ((x + y) % 2) * 0.02; if (d < 1) c.blend(x, y, C.hot, Math.ceil((1 - d) * 7) / 7 * 0.42 * (1 - angry)); });
  const shine = shineAt(step);
  if (shine) for (const [i, color, k] of aura()) if (c.data[i] >= 0) c.data[i] = mix(c.data[i], color, k * shine);
  const glint = step > 15 && step < 24 ? [] : null; // where the slow shine of step 16 can appear
  bend(c, step); smallGut(c, z, step, night, glint); appendix(c, step);
  const { hole, sick } = colon(c, z, step, night, glint), belly = stomach(c, z, step, night, sea, glint), clip = hole.minus(STOMACH.grow(2)), sore = [];
  if (step < 8) for (let i = 0; i < W * H; i++) { const k = POUCH.d[i] ? 1 - amount(step, 8) : clip.d[i] ? sick[Math.round(COLON.S[i])] : 0; if (k > 0.05) sore.push([i, k]); }
  const city = step > 16 ? buildStages(c, z, step, PLACE, clip) : null, out = { c, z, clip, belly, sea, sore, city, glint };
  kept.set(step, out); if (kept.size > 5) kept.delete([...kept.keys()].find((k) => k !== 'back'));
  return out;
}
export function draw(step, { t = 0 } = {}) {
  const { c: base, z, clip, belly, sea, sore, city, glint } = still(step), c = new Canvas(W, H), beat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
  c.data.set(base.data);
  for (const [i, k] of sore) c.data[i] = mix(c.data[i], C.torn[3], 0.16 * beat * k);
  if (glint) { // a slow shine that travels along the whole healed gut
    const k = amount(step, 16) * fresh(step);
    for (const [i, s, a] of glint) { const d = (((s - t) % 1) + 1) % 1, v = Math.min(1, (1 - Math.abs(d * 2 - 1)) * 2.6 - 1.6); if (v > 0 && (z[i] === 0 || z[i] === 9)) c.data[i] = mix(c.data[i], WET, v * a * k); }
    for (let n = 1; n < 26; n += 2) { // little sparkles where it passes
      const s = n * FOLD + 5, d = turn(s / 150 - t), size = Math.round((1 - Math.abs(d * 2 - 1)) * 9 - 5.4), [x, y] = STARS[n]; if (size < 1) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) for (let j = 0; j <= size; j++) if (clip.has(x + a * j, y + b * j)) c.blend(x + a * j, y + b * j, WET, k * (1 - (j / (size + 1)) * 0.8));
    }
  }
  const run = (part) => { if (city) runStages(c, z, step, t, PLACE, clip, city, part); };
  run('back'); if (step < 17) badMicrobes(c, step, clip, t);
  run('life'); run('front'); lake(c, belly, sea, t); run('top');
  return c;
}
