// Steps 34 to 43: high-rises go up until the city is packed, then sky lanes, trains and flying cars fill the gut.
import { mix, noise, hex, curve } from './pixel.js';
import { done, lerp } from './tissue.js';
import { W, H, TAU, FAR, MID, RAIL, FRONT, STREET, turn, clamp, glow, base, DECK } from './gut-kit.js';
import { building, lamp, SK, N, WARM } from './gut-towers.js';

export const FROM = 34;
// How strongly the villi of the small intestine glow, used by gut.js. Most of it comes with the two sky lanes.
export const neon = (step) => 0.46 * done(step, 39, 39) + 0.16 * done(step, 40, 40);

const SKINS = ['indigo', 'plum', 'teal', 'glass', 'rose', 'indigo', 'gold', 'teal'], NEONS = ['cyan', 'pink', 'lime', 'amber', 'violet', 'cyan', 'pink'];
const SKYLINE = [ // the middle part, from left to right: x, width, height, kind, skin, neon
  [77, 12, 31, 'capsule', 'teal', 'lime'], [90, 14, 41, 'block', 'indigo', 'pink'], [105, 13, 31, 'stack', 'rose', 'amber'], [118, 12, 44, 'spire', 'glass', 'cyan'], [131, 17, 31, 'terrace', 'plum', 'lime'], [148, 13, 42, 'twist', 'teal', 'lime'], [161, 18, 45, 'fork', 'plum', 'cyan'],
  [180, 13, 35, 'cells', 'gold', 'amber'], [193, 13, 43, 'glass', 'indigo', 'cyan'], [206, 19, 25, 'ring', 'glass', 'pink'], [221, 11, 42, 'spire', 'rose', 'amber'], [231, 13, 35, 'block', 'teal', 'lime'], [243, 13, 38, 'twist', 'rose', 'pink'], [254, 11, 26, 'capsule', 'indigo', 'cyan'],
];
const LOWER = [[196, 13, 32, 'block', 'plum', 'pink'], [209, 13, 40, 'spire', 'teal', 'lime'], [220, 15, 34, 'stack', 'gold', 'amber'], [235, 16, 40, 'fork', 'indigo', 'cyan'], [250, 12, 32, 'twist', 'rose', 'pink'], [261, 11, 24, 'cells', 'glass', 'cyan']];
const LEFT = [
  { x: 27, w: 12, h: 84, kind: 'capsule', skin: 'teal', neon: 'lime', step: 35 }, { x: 60, w: 14, h: 104, kind: 'glass', skin: 'plum', neon: 'pink', step: 35 }, { x: 41, w: 16, h: 76, kind: 'spire', skin: 'indigo', neon: 'cyan', step: 35, until: 44 },
  { x: 29, w: 13, h: 45, kind: 'stack', skin: 'rose', neon: 'amber', step: 38 }, { x: 60, w: 12, h: 40, kind: 'slant', skin: 'gold', neon: 'cyan', step: 38 },
];
const RIGHT = [{ x: 261, w: 12, h: 70, kind: 'block', skin: 'indigo', neon: 'cyan', step: 36 }, { x: 296, w: 12, h: 86, kind: 'capsule', skin: 'rose', neon: 'amber', step: 36 }, { x: 275, w: 19, h: 78, kind: 'fork', skin: 'teal', neon: 'lime', step: 36, until: 45 }];
const PODS = [{ x: 273, w: 9, h: 7, kind: 'pod', skin: 'glass', neon: 'cyan', step: 38 }, { x: 285, w: 9, h: 7, kind: 'pod', skin: 'gold', neon: 'pink', step: 38 }];

let town = null;
function plan({ floor, roof, lower, cave, pitRow, deckRow }) { // looks up the ground under every building once
  if (town) return town;
  const place = (row, list, step) => list.map(([x, w, h, kind, skin, neon]) => ({ x, w, h, kind, skin, neon, step, y: base(row, x, w) }));
  const crowd = (row, from, to, seed, step) => { const out = []; for (let x = from, i = 0; x < to - 7; i++) { const w = 8 + Math.floor(noise(i, 1, seed) * 5), kind = ['shop', 'block', 'dome', 'shop', 'capsule', 'slant', 'terrace'][Math.floor(noise(i, 2, seed) * 7)], tall = kind === 'shop' ? 10 : kind === 'dome' ? 7 : 11 + Math.floor(noise(i, 3, seed) * 9); out.push({ x, w, h: tall, kind, skin: SKINS[(i * 3 + 1) % 8], neon: NEONS[(i * 2) % 7], step: i % 2 ? 38 : step, y: base(row, x, w) }); x += w + 1 + Math.floor(noise(i, 4, seed) * 6); } return out; };
  const distant = (row, from, to, seed, min, max) => { const out = []; for (let x = from, i = 0; x < to; i++) { const w = 6 + Math.floor(noise(i, 1, seed) * 8); out.push({ x, w, h: min + Math.floor(noise(i, 2, seed) * (max - min)), roof: Math.floor(noise(i, 3, seed) * 5), y: base(row, Math.min(x, to - w), w), id: i }); x += w - 1; } return out; };
  const hang = [[100, 12, 14, 'block'], [128, 10, 17, 'spire'], [152, 11, 12, 'capsule'], [182, 11, 16, 'spire'], [208, 13, 13, 'block'], [236, 11, 15, 'capsule']].map(([x, w, h, kind], i) => ({ x, w, h, kind, skin: SKINS[i + 1], neon: NEONS[i], down: true, step: 38, y: Math.min(roof[x], roof[x + w - 1]) }));
  const lowHang = [[180, 12, 15, 'capsule'], [204, 13, 14, 'block'], [228, 11, 18, 'spire']].map(([x, w, h, kind], i) => ({ x, w, h, kind, skin: SKINS[i * 2 + 1], neon: NEONS[i + 3], down: true, step: 38, y: Math.max(cave[x], cave[x + w - 1], cave[x + (w >> 1)]) + 1 }));
  const stand = (list, row) => list.map((b) => ({ ...b, y: base(row, b.x, b.w) }));
  return (town = {
    hang, lowHang, skyline: place(floor, SKYLINE, 34), lowline: place(lower, LOWER, 37), left: stand(LEFT, pitRow), right: stand(RIGHT, deckRow), pods: stand(PODS, deckRow), crowd: crowd(floor, 78, 262, 92, 34), lowCrowd: crowd(lower, 190, 272, 97, 37),
    far: [[distant(floor, 74, 266, 91, 30, 46), 34], [distant(pitRow, 24, 78, 93, 90, 132), 35], [distant(deckRow, 256, 312, 94, 76, 112), 36], [distant(lower, 188, 276, 95, 28, 42), 37]], near: [[distant(floor, 76, 264, 81, 20, 38), 34], [distant(pitRow, 26, 76, 83, 60, 104), 35], [distant(deckRow, 258, 310, 84, 48, 88), 36], [distant(lower, 190, 274, 85, 18, 34), 37]],
  });
}
function distantTower(p, { x, y, w, h, roof, id }, k, power, tone, haze) { // far-away towers: flat and dim, with tiny lights
  const body = mix(hex('#33217a'), hex('#7a3fd0'), haze), shade = mix(body, hex('#0c0730'), 0.35), H = Math.round(h * k);
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) {
    const up = H - 1 - j; if (roof === 1 && up < w - 1 - i) continue; if (roof === 2 && up < 6 && Math.abs(i - (w - 1) / 2) > up / 2 + 0.5) continue; if (roof === 3 && up < 7 && (i < 2 || i > w - 3)) continue; if (roof === 4 && up < w / 2 && Math.hypot(i - (w - 1) / 2, w / 2 - up) > w / 2) continue;
    p(x + i, y - j, i > w * 0.62 ? shade : body, tone);
    if (i % 2 && j % 3 === 1 && i < w - 1 && up > 3 && noise(x + i, j, 81) < 0.1 + 0.36 * power) p(x + i, y - j, [N.cyan, N.pink, N.amber][Math.floor(noise(x, j, 82) * 3)], (0.4 + 0.25 * tone) * (1 - haze * 0.4));
  }
  if (roof === 2 || roof === 3) for (let j = 0; j < 4; j++) p(x + w / 2, y - H - j, j === 3 ? N.red : body, 0.8);
}

// ---- the sky lanes ---------------------------------------------------------------------

const INK = hex('#070314'), BEAM = hex('#fff3c0'), TYPES = 3; // every lane repeats three kinds of cars and moves on by three places each loop, so the loop never jumps
const LANES = [{ rail: N.cyan, road: hex('#0f3a8c'), dir: 1 }, { rail: N.pink, road: hex('#7a1878'), dir: -1 }]; // the first direction is blue, the second pink
const TOP = { // cars seen from above, driving to the right: digits are shades of the paint, c glass, W white, H headlight, R tail light
  car: ['R7777777H', '7c888cc78', '6c777cc67', 'R5555555H'], bus: ['R77777777777777H', '7888888888888cc8', '6555555555555cc7', 'R55555555555555H'],
};
const letter = (col, ch) => (ch === 'c' ? hex('#0c1f5c') : ch === 'W' ? N.white : ch === 'H' ? N.white : ch === 'R' ? N.red : ch === 'w' ? WARM[2] : ch === 'b' ? hex('#8ff0ff') : ch === 'm' ? N.lime : ch === '~' ? N.cyan : col[+ch]);

// A road along a tube. spots are its pixels, each with its place along the road (s) and to the side (o, -1 to 1 = rail to rail).
function road(spots, len, half) { const rows = Array.from({ length: Math.ceil(len) + 1 }, () => []); for (const v of spots) if (v[1] >= 0 && v[1] <= len) rows[Math.floor(v[1])].push(v); return { spots, rows, len, half }; }
let roads = null;
function roadsOf({ SMALL, LUMEN, BORE }) {
  if (roads) return roads;
  const small = [], bore = [], dx = 16 / 46.8, dy = 44 / 46.8;
  LUMEN.each((x, y) => { const i = y * W + x; small.push([i, SMALL.S[i], SMALL.O[i]]); });
  BORE.each((x, y) => { const u = x + 0.5 - 192, v = y + 0.5 + 12; bore.push([y * W + x, 54 + u * dx + v * dy, v * dx - u * dy]); });
  return (roads = { small: road(small, SMALL.len, 5.4), bore: road(bore, 100, 4.4) });
}
function pave(c, z, { spots, len, half }, open) { // the glowing road: open[0] and open[1] say how much of each direction is ready
  for (const [i, s, o] of spots) {
    const a = Math.abs(o), side = o < 0 ? 0 : 1, { rail, road, dir } = LANES[side], ready = side ? s > len * (1 - open[1]) : s < len * open[0]; if (s > len * open[0] || a > half + 1.6) continue;
    let v;
    if (a > half + 0.7) v = mix(c.data[i], INK, 0.8); // a dark gap keeps the rail apart from the villi
    else if (a > half - 0.6) v = ready ? (s % 24 < 2 ? N.white : rail) : s % 6 < 3 ? N.amber : SK.gold[2]; // light rail, or warning lights while a lane is closed
    else if (a < 0.7) v = open[1] < 1 ? (s % 7 < 4 ? N.amber : SK.indigo[1]) : hex('#b9a2ff'); // the line in the middle
    else if (!ready) v = mix(hex('#0b0720'), SK.indigo[2], s % 18 < 1 ? 0.6 : 0);
    else { const w = (((s * dir) % 30) + 30) % 30, arrow = Math.abs(w + Math.abs(a - half / 2 - 0.2) * 1.1 - 15) < 1; v = mix(mix(road, hex('#0a0626'), 0.45 - 0.45 * Math.max(0, a - 2) / half), rail, arrow ? 0.6 : a > half - 1.7 ? 0.42 : 0); }
    c.data[i] = v;
  }
}
function drive(c, { rows, len, half }, side, cars, t, open = 1) { // cars seen from above. They bend with the road because they are drawn in its own directions
  const { dir } = LANES[side], gap = 38, n = Math.max(1, Math.round(len / gap / TYPES)) * TYPES, middle = (side ? 1 : -1) * (half / 2 + 0.15);
  for (let i = 0; i < n; i++) {
    const [rowsOf, col] = cars[i % TYPES], shape = TOP[rowsOf], L = shape[0].length, s0 = Math.floor(turn((i + t * TYPES * dir) / n) * len); if (side ? s0 < len * (1 - open) : s0 > len * open) continue;
    for (let a = -L / 2 - 9; a < L / 2 + 9; a++) for (const [k, s, o] of rows[Math.floor(s0 + a * dir)] ?? []) {
      const u = Math.floor((s - s0) * dir + L / 2), v = Math.floor((o - middle) * dir + 2); if (v < -1 || v > 4) continue; const inside = v >= 0 && v < 4;
      if (u >= 0 && u < L) c.data[k] = inside ? letter(col, shape[v][u]) : mix(c.data[k], INK, 0.75);
      else if (u >= L && inside) c.data[k] = mix(c.data[k], BEAM, u === L && v % 3 === 0 ? 1 : 0.42 * Math.max(0, 1 - (u - L) / 7)); // headlights on the road
      else if (u < 0 && inside && (v === 0 || v === 3)) c.data[k] = mix(c.data[k], N.red, 0.8 * Math.max(0, 1 + (u + 1) / 5));
    }
  }
}
function gates(c, { spots, len }, grown, t) { // arches of light over the road
  for (const [i, s, o] of spots) { const q = ((s + 20) % 57) - 28.5, a = Math.abs(q), n = Math.floor((s + 20) / 57); if (a > 3.4 || s < 8 || s > len - 6 || s < len * (1 - grown)) continue; const post = Math.abs(o) > 6.2; if (a < 1) c.data[i] = N.white; else if (a < 2.1 || (post && a < 3)) c.data[i] = n % 2 ? N.cyan : N.pink; else c.data[i] = mix(c.data[i], q > 0 ? INK : n % 2 ? N.cyan : N.pink, 0.45); }
}

// ---- flying cars -----------------------------------------------------------------------

const SIDE = { // cars seen from the side, facing right. m is the little microbe at the wheel, ~ the glow that keeps them in the air
  near: ['....88888......', '...8bccccb7....', '..8bccmmccb7...', '7777777777777766', 'R666666666666WWH', 'R555555555555555', '.33~~~3333~~~33.', '...~~~....~~~...'],
  van: ['.888888888888...', '87cbc7cbc7ccb8..', '77cmc7cmc7cmcc8.', '7777777777777777', 'R66666666666WWWH', 'R555555555555555', '.33~~~3333~~~33.', '...~~~....~~~...'],
  bus: ['.888888888888888888888..', '8777777777777777777777b7', '7wwc7wwc7wwc7wwc7wwc7ccb', '7wwc7wmc7wwc7mwc7wwc7cmc', '777777777777777777777777', 'R6666666666666666666WWWH', 'R55555555555555555555555', '.33~~~~3333333333~~~~33.', '...~~~~..........~~~~...'],
  far: ['..8888...', '.7bccb7..', '77777776H', 'R5555555H', '.~~.3.~~.'],
  front: ['...8888...', '..7bccb7..', '.77cmmc77.', '7777777777', 'HH666666HH', 'HH555555HH', '.33~~~~33.', '..~~..~~..'],
  back: ['...8888...', '..7cccc7..', '.77cccc77.', '7777777777', 'RR666666RR', 'RR555555RR', '.33~~~~33.', '..~~..~~..'],
  farEnd: ['..88..', '.7cc7.', '777777', 'W5555W', '.~..~.'],
};
const cut = new Map();
function sprite(kind, skin, haze = 0) { // turns a drawing into a list of pixels with a dark outline, once
  const key = kind + skin + haze; if (cut.has(key)) return cut.get(key);
  const rows = SIDE[kind], w = rows[0].length, h = rows.length, out = [], has = (i, j) => (rows[j]?.[i] ?? '.') !== '.';
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const x = i - (w >> 1), y = j - (h >> 1); if (has(i, j)) out.push([x, y, mix(letter(SK[skin], rows[j][i]), hex('#24105a'), haze), 1]); else if (has(i - 1, j) || has(i + 1, j) || has(i, j - 1) || has(i, j + 1)) out.push([x, y, INK, 0.8 - haze]); }
  cut.set(key, out); return out;
}
const stamp = (p, list, x, y, dir = 1, lean = 0) => { for (const [i, j, v, k] of list) p(x + dir * i, y + j + Math.round(i * lean), v, k); };

// A lane through the air is a line of points [x, y, how near: 1 in front of the towers, -1 behind them].
function lane(points) {
  const all = [points[0]], along = [0]; for (const q of points) { const [x, y] = all.at(-1), d = Math.hypot(q[0] - x, q[1] - y); if (d > 0) { all.push(q); along.push(along.at(-1) + d); } }
  const len = along.at(-1), spot = (d) => { let a = 1, b = along.length - 1; while (a < b) { const m = (a + b) >> 1; if (along[m] < d) a = m + 1; else b = m; } const k = (d - along[a - 1]) / (along[a] - along[a - 1]), p = all[a - 1], q = all[a]; return [0, 1, 2].map((n) => p[n] + (q[n] - p[n]) * k); };
  return { len, at: (d) => spot(Math.max(0, Math.min(len, d))) };
}
const bend = (points, near) => curve(points, false, 8).map(([x, y]) => [x, y, near]);
const spiral = (x, r, a0, a1, y0, y1) => Array.from({ length: 91 }, (_, i) => { const a = lerp(a0, a1, i / 90) * Math.PI; return [x + Math.cos(a) * r, lerp(y0, y1, i / 90), Math.sin(a)]; }); // around a tower, seen from the side
let ways = null;
function waysOf({ COLON }) {
  if (ways) return ways;
  const along = (o, from, to) => { const out = []; for (let s = from; from < to ? s <= to : s >= to; s += from < to ? 10 : -10) out.push(COLON.point(s, o)); return out; };
  return (ways = {
    // out of the small intestine, up around the left towers, through the middle, down around the right towers and away
    out: lane([...spiral(49, 16, 0, -3.5, 274, 190), ...bend([[52, 188], [66, 172], ...along(-9, 160, 340), [284, 146], [300, 158]], 1), ...spiral(284, 17, 0, -4.5, 172, 292), ...bend([[280, 296], [262, 306], [238, 308], [206, 306], [180, 314], [168, 336], [166, 376]], 1)]),
    // the other way around, deeper in the city
    home: lane([...bend([[158, 376], [160, 344], [172, 328], [200, 322], [236, 320], [262, 312], [276, 298]], 0), ...spiral(284, 15, 0.5, -4.5, 292, 166), ...bend([[280, 162], [262, 150], ...along(4, 316, 160), [66, 178]], 0), ...spiral(49, 15, -0.5, -4, 184, 272)]),
    star: lane(bend([[205, 22], [212, 30], [224, 20], [244, 14], [264, 18], [279, 34], [281, 54], [270, 72], [246, 80], [222, 76], [209, 62], [205, 40], [203, 22]], 1)), // around the captured star
  });
}
function fly(at, shape, way, gap, cars, t) {
  const n = Math.max(1, Math.round(way.len / gap / TYPES)) * TYPES, list = [];
  for (let i = 0; i < n; i++) { const d = turn((i + t * TYPES) / n) * way.len, [x, y, near] = way.at(d), [x2, y2] = way.at(d + 3), [x1, y1] = way.at(d - 3); list.push({ x, y, near, car: cars[i % TYPES], dx: (x2 - x1) / 6, dy: (y2 - y1) / 6, dz: way.at(d + 3)[2] - way.at(d - 3)[2] }); }
  list.sort((a, b) => a.near - b.near);
  for (const { x, y, near, car: [kind, skin], dx, dy, dz } of list) {
    const big = near > 0.25, p = at(near > 0.25 ? STREET : near > -0.3 ? MID : FAR, shape), haze = near < -0.3 ? 0.35 : 0, X = Math.round(x), Y = Math.round(y);
    if (Math.abs(dx) < 0.42) { stamp(p, sprite(big ? (dz < -0.02 ? 'back' : 'front') : 'farEnd', skin, haze), X, Y); continue; } // turning: we see its nose or its tail
    const dir = Math.sign(dx), lean = Math.max(-0.3, Math.min(0.3, dy / Math.abs(dx))), list = sprite(big ? kind : 'far', skin, haze), L = big ? (kind === 'bus' ? 12 : 8) : 5;
    for (let q = 1; q < (big ? 13 : 8); q++) { const k = 1 - q / (big ? 13 : 8), y0 = Y + Math.round(-(L + q) * lean); p(X - dir * (L + q), y0 + (big ? 1 : 0), N.pink, 0.85 * k); if (big) p(X - dir * (L + q), y0 + 2, N.red, 0.6 * k); const y1 = Y + Math.round((L + q) * lean); for (let b = 0; b <= (big ? q * 0.3 : 0); b++) p(X + dir * (L + q - 1), y1 + b, BEAM, (big ? 0.6 : 0.4) * k); }
    stamp(p, list, X, Y, dir, lean);
  }
}

// ---- the train line --------------------------------------------------------------------

const STOPS = [91, 163, 246], LINE = [91, 246]; // the first and the last stop are halls where the trains drive in and disappear
let track = null;
function trackOf({ COLON }) { if (track) return track; const sum = Array.from({ length: W }, () => [0, 0]); for (let s = 120; s < 400; s += 0.25) { const [x, y] = COLON.point(s, 5), q = sum[Math.floor(x)]; if (s < 366) { q[0] += y; q[1]++; } } return (track = sum.map(([a, n]) => (n ? Math.round(a / n) : 0))); }
function railway(p, over, Y, floor, k) { // a lit bridge on slim legs, with stations and a tunnel at each end
  const end = lerp(LINE[0], LINE[1], k);
  for (let x = LINE[0]; x < end; x++) {
    const y = Y[x]; p(x, y, SK.glass[8]); p(x, y + 1, x % 8 < 5 ? N.cyan : N.white); p(x, y + 2, SK.indigo[5]); p(x, y + 3, x % 6 < 3 ? N.amber : SK.indigo[2]); p(x, y + 4, SK.indigo[3]);
const q = Math.abs(((x - LINE[0]) % 24) - 12), deep = q < 2 ? floor[x] - y - 1 : 5 + Math.round(8 * Math.max(0, 1 - q / 9) ** 2); for (let j = 5; j < deep; j++) p(x, y + j, j === deep - 1 ? SK.indigo[7] : q < 2 ? SK.indigo[(x - LINE[0]) % 24 < 12 ? 6 : 4] : SK.indigo[3]); // arches
  }
  for (const m of STOPS) if (m < end + 2) { // a glass roof over warm light, with passengers waiting
    const y = Y[m], hall = m !== STOPS[1], wall = hall ? over : p, R = hall ? 14 : 15;
    for (let i = -R; i <= R; i++) {
      const top = Math.round((hall ? 17 : 14) * Math.sqrt(1 - (i / (R + 2)) ** 2)), ray = Math.abs(((Math.atan2(i, 15) * 6) % 1) + (i < 0 ? 1 : 0) - 0.5) < 0.1; for (let j = 1; j < top; j++) wall(m + i, y - j, hall && j < 9 && Math.hypot(i / 9, Math.max(0, j - 3) / 5.5) < 1 ? mix(INK, hex('#ff8a3c'), Math.hypot(i / 9, j / 10) * 0.7) : ray || j === 9 ? SK.gold[4] : mix(hall ? hex('#ffc45a') : hex('#fff0b0'), hex(hall ? '#ff5fae' : '#8a5cf0'), j / 14));
      for (let j = 0; j < 3; j++) over(m + i, y - top - j, j === 1 ? (i % 4 ? SK.glass[7] : N.white) : SK.glass[j ? 8 : 3]); over(m + i, y - top - 3, INK, 0.7);
    }
    for (let i = -R - 2; i <= R + 2; i++) { over(m + i, y + 1, i % 3 ? N.white : N.pink); over(m + i, y + 2, SK.glass[5]); over(m + i, y + 3, SK.glass[2]); }
    if (!hall) for (const [i, v] of [[-10, N.lime], [-5, N.pink], [4, N.lime], [9, N.pink]]) for (const [a, b] of [[0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3]]) p(m + i + a, y - b, b === 2 ? INK : v);
    for (let j = 0; j < 6; j++) over(m, y - (hall ? 19 : 16) - j, j > 4 ? N.red : SK.glass[6]);
  }
}
function trains(p, Y, t) { // two trains, half a line apart. Each takes the place of the other at the end of a loop
  const car = 17, long = car * 4, way = LINE[1] - LINE[0] + long;
  for (const n of [0, 0.5]) { const nose = Math.round(LINE[0] + turn(t / 2 + n + 0.24) * way);
    for (let q = 0; q < long; q++) { const x = nose - q, y = Y[x]; if (x < LINE[0] || x >= LINE[1]) continue; const u = q % car, slope = q < 5 ? 5 - q : 0, glass = u > 2 && u < car - 2 && u % 4 !== 2; if (u === car - 1) { p(x, y - 2, INK); p(x, y - 3, SK.indigo[3]); continue; }
      for (let j = 1; j < 9 - slope; j++) p(x, y - j, j === 8 - slope ? N.white : j === 1 ? SK.indigo[3] : j === 2 ? N.pink : j > 3 && j < 7 && (glass || q < 5) ? (q < 6 ? hex('#8ff0ff') : WARM[(q >> 2) % 3]) : SK.glass[j > 6 ? 8 : j > 3 ? 7 : 6]); p(x, y - 9 + slope, INK, 0.7); if (!q) for (let b = 1; b < 14; b++) for (let e = 0; e <= b * 0.3; e++) p(x + b, y - 3 + e, BEAM, 0.7 * (1 - b / 14)); }
  }
}

function lift(p, y0, y1) { // a glass tube with lifts, from the last station down to the platform
  for (let y = y0; y < y1; y++) for (let i = 0; i < 8; i++) { const ring = (y - y0) % 14; p(260 + i, y, ring < 2 ? (ring ? SK.indigo[4] : i % 7 ? SK.gold[6] : N.white) : i === 0 ? N.white : i === 7 ? N.cyan : i === 1 ? SK.glass[6] : mix(SK.glass[i > 4 ? 2 : 4], N.cyan, 0.12), ring > 1 && i > 0 && i < 7 ? 0.85 : 1); }
}
function cabins(p, y0, y1, t, end = y1) { for (let n = 0; n < 4; n++) { const y = Math.round(lerp(y0 - 6, y1 + 6, turn(n / 4 + t / 4))); for (let j = -5; j <= 4; j++) for (let i = 2; i < 7; i++) if (y + j >= y0 && y + j < end) p(260 + i, y + j, j === -5 ? N.white : j > 2 ? SK.rose[j === 3 ? 6 : 3] : j === 0 && i === 4 ? N.lime : WARM[j < -2 ? 2 : i < 4 ? 0 : 1]); } }

// ---- airships and the sky harbor ---------------------------------------------------------

function airship(p, x, y, t, skin, dir, L = 19, R = 8) { // a rod-shaped microbe that carries passengers. Its tails push it along
  const col = SK[skin]; x = Math.round(x); y = Math.round(y);
  for (const w of [-1, 0, 1]) for (let q = 0; q < L; q += 0.5) for (const e of [0, 1]) p(x - dir * (L + q - 1), y + e + w * (1.5 + q * 0.17) + Math.sin(q * 0.75 + t * 2 * TAU + w * 0.7) * Math.min(1.7, q * 0.3), e ? col[4] : col[8], 1 - q / (L * 1.4));
  for (let i = -L - 1; i <= L + 1; i++) for (let j = -R - 1; j <= R + 1; j++) {
    const d = Math.hypot(Math.max(0, Math.abs(i) - (L - R)), j); if (d > R + 0.9) continue; if (d > R) { p(x + i, y + j, INK, 0.85); continue; }
    const u = ((i * dir + 60) % 9) - 4, tone = 5.6 - (j / R) * 3.4 - (d > R - 1.4 && j > 0 ? 1 : 0), hole = Math.hypot(u, j + 1); // rings, with a round window between them
    p(x + i, y + j, Math.abs(i) < L - 3 && hole < 1.6 ? (u + j < -1 ? N.white : WARM[0]) : Math.abs(i) < L - 3 && hole < 2.7 ? col[1] : Math.abs(u) === 4 ? (j < -R * 0.4 ? N.white : col[clamp(Math.round(tone + 2), 1, 8)]) : col[clamp(Math.round(tone), 1, 8)]);
  }
  for (let i = 4 - L; i < L - 3; i += 4) for (const s of [-1, 1]) for (let q = 0; q < 4; q++) if (s < 0 || Math.abs(i) > L * 0.55) p(x + i + Math.round(Math.sin(t * TAU + i * 0.3) * q * 0.4), y + s * (R + 1 + q), col[q > 2 ? 8 : 6], 0.95); // little hairs, like on a real microbe
  for (const [i, j, v] of [[-3, -2, N.white], [-2, -2, INK], [-3, -1, INK], [-2, -1, INK], [-4, 2, INK], [-3, 3, INK], [-2, 3, INK]]) p(x + dir * (L + i), y + j, v); // a friendly face
  const g = Math.round(L * 0.5); for (let i = -g; i <= g; i++) for (let j = 0; j < 5; j++) if (j < 4 || Math.abs(i) < g - 1) p(x + i, y + R + 1 + j, j === 0 ? INK : j === 4 ? SK.indigo[2] : j === 1 ? SK.gold[7] : Math.abs(i) % 3 === 2 ? SK.indigo[3] : WARM[2]);
}
function balloon(p, x, y, t, r = 11) { // a round one, like Volvox: a glassy ball with little green colonies turning inside
  x = Math.round(x); y = Math.round(y);
  for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const d = Math.hypot(i, j); if (d > r + 0.9) continue; if (d > r) { p(x + i, y + j, INK, 0.85); continue; } const v = (i * 0.6 + j * 0.8) / r; p(x + i, y + j, d > r - 1.2 ? SK.teal[v < 0 ? 8 : 6] : (i + j * 3 + 90) % 5 === 0 ? N.lime : SK.teal[clamp(Math.round(4 - v * 2.6), 1, 8)]); }
  for (let n = 0; n < 4; n++) { const a = (t + n / 4) * TAU, X = Math.cos(a) * r * 0.5, Y0 = Math.sin(a) * r * 0.45; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.hypot(i, j) < 2.4) p(x + X + i, y + Y0 + j, i + j < -1 ? N.white : i + j > 1 ? hex('#3f9a1e') : N.lime); }
  for (const i of [-4, 4]) for (let j = 0; j < 4; j++) p(x + i, y + r + j - 1, SK.gold[6]); for (let i = -6; i <= 6; i++) for (let j = 0; j < 5; j++) if (j < 4 || Math.abs(i) < 5) p(x + i, y + r + 3 + j, j === 0 ? SK.gold[8] : j === 4 ? SK.gold[2] : i % 3 === 0 ? SK.gold[4] : WARM[2]);
}
function pad(p, x, y, r, dir) { // a round landing pad, held by a strut on the wall side
  if (dir) for (let q = 0; q < 16; q++) for (let j = 0; j < 3; j++) p(x + dir * (r - 4 + q * 0.7), y + 5 + q * 0.8 + j, SK.indigo[j ? 3 : 6]);
  for (let j = -4; j <= 9; j++) for (let i = -r; i <= r; i++) { const top = (i / r) ** 2 + (j / 4.4) ** 2, low = (i / r) ** 2 + (Math.max(0, j - 3) / 5.6) ** 2; if (top <= 1) p(x + i, y + j, top > 0.78 ? (i & 2 ? N.white : N.amber) : top > 0.22 && top < 0.46 ? N.lime : SK.indigo[i + j * 3 < 0 ? 4 : 3]); else if (j > 0 && low <= 1) p(x + i, y + j, j === 4 ? (i % 3 ? N.cyan : N.white) : j === 5 ? SK.indigo[6] : SK.indigo[i < 0 ? 3 : 1]); }
}
function harbor(p, x, y, t) { // the floating harbor on the glowing sea: a round deck with a control tower and parked cars
  for (let j = 1; j < 15; j++) for (let i = -25; i <= 25; i++) if ((i + Math.round(Math.sin(j * 0.9 + t * TAU) * 1.4) + 60) % 5 < 2) p(x + i, y + 8 + j, i < 0 ? N.cyan : N.pink, 0.55 * (1 - j / 15) * (1 - (i / 27) ** 2)); // its lights on the water
  pad(p, x, y, 26, 0);
  building(p, { x: x + 13, y: y - 1, w: 11, h: 10, kind: 'dome', skin: 'teal', neon: 'lime' }, 1, 1, 240, []); lamp(p, x - 24, y - 1, 1);
  stamp(p, sprite('near', 'rose'), x - 3, y - 4);
}

export function still(k) {
  const { c, z, step, S, on, at, blinks, ground: G, power, place: { COLON, SMALL, HOLLOW, POUCH, LUMEN, LAKE } } = k, T = plan(G);
  const far = on(HOLLOW, FAR), mid = on(HOLLOW, MID), rail = on(HOLLOW, RAIL), front = on(HOLLOW, FRONT);
  for (const [list, n] of T.far) if (S(n)) for (const b of list) distantTower(far, b, S(n), power, 0.5, 0.45);
  for (const [list, n] of T.near) if (S(n)) for (const b of list) distantTower(far, { ...b, id: b.id + 50 }, S(n), power, 0.92, 0.08);
  const all = (p, list, shift) => list.forEach((b, i) => { const k = S(b.step) * (b.until ? 1 - S(b.until) : 1); if (k > 0) building(p, b, k, power, i + shift, blinks); });
  all(mid, T.hang, 40); all(mid, T.lowHang, 50);
  if (S(38)) for (const [row, from, to] of [[G.roof, 84, 262], [G.cave, 172, 262]]) for (let x = from, i = from; x < to; x += 7 + Math.floor(noise(i, 1, 66) * 9), i++) { const y = row[x], n = 5 + Math.floor(noise(i, 2, 66) * 11); if (!y) continue; for (let j = 0; j < n; j++) mid(x, y + j, SK.indigo[4]); mid(x, y + n, N.white); for (const [a, b] of [[-1, 0], [1, 0], [0, 1]]) mid(x + a, y + n + b, [N.amber, N.pink, N.cyan][i % 3]); glow(at(FAR), x, y + n, 5, [N.amber, N.pink, N.cyan][i % 3], 0.5); } // lamps on cables
  if (S(38)) for (const [a, b, up] of [[104, 120, 27], [130, 150, 24], [174, 194, 25], [204, 224, 31], [230, 246, 23]]) for (let x = a; x < b; x++) { const y = G.floor[x] - up; mid(x, y, SK.glass[7]); mid(x, y + 1, x % 3 ? WARM[2] : SK.glass[3]); mid(x, y + 2, SK.glass[2]); } // bridges between towers
  all(mid, T.skyline, 0); all(mid, T.lowline, 20); all(mid, T.left, 60); all(mid, T.right, 70);
  const dusk = (row, from, to) => { for (let x = from; x < to; x++) for (let j = 0; j < 24; j++) { const i = (row[x] - j) * W + x; if (row[x] && z[i] === MID) c.data[i] = mix(c.data[i], hex('#1a0a44'), 0.55 * (1 - j / 24)); } }; // the foot of the tall towers lies in shadow, so the street in front stands out
  dusk(G.floor, 74, 266); dusk(G.lower, 188, 276); dusk(G.pit, 24, 76); dusk(Array(W).fill(DECK), 250, 316);
  if (S(35) && step < 38) for (const [x, y, dir] of [[96, G.floor[96] - 40, 1], [198, G.floor[198] - 42, -1], [66, G.pit[66] - 104, -1], [301, DECK - 86, -1]]) { // cranes while the towers go up
    for (let j = 0; j < 15; j++) { mid(x, y - j, j % 3 ? SK.gold[6] : SK.gold[3]); mid(x + 2, y - j, j % 3 === 1 ? SK.gold[6] : SK.gold[4]); if (j % 3 === 2) mid(x + 1, y - j, SK.gold[5]); } for (let i = -6; i < 19; i++) { mid(x + dir * i, y - 13, SK.gold[7]); if (i % 3) mid(x + dir * i, y - 14, SK.gold[4]); } for (let j = 0; j < 7; j++) mid(x + dir * 16, y - 12 + j, SK.indigo[6]); mid(x + dir * 16, y - 5, N.white); mid(x, y - 16, N.red);
  }
  if (S(41)) { const Y = trackOf(k.place); for (const m of STOPS) glow(at(FAR), m, Y[m] - 8, (m === STOPS[1] ? 30 : 48) * S(41), N.pink, 0.75); railway(rail, front, Y, G.floor, S(41)); lift(rail, 158, 158 + (DECK - 158) * S(41)); } // the stations light up the sky behind the towers
  if (S(43)) pad(front, 47, 184, 19, -1);
  all(front, T.pods, 92); all(front, T.crowd, 110); all(front, T.lowCrowd, 140);
  if (S(38)) [{ x: 200, w: 13, h: 52, kind: 'spire', skin: 'glass', neon: 'cyan' }, { x: 214, w: 11, h: 31, kind: 'capsule', skin: 'plum', neon: 'pink' }, { x: 266, w: 12, h: 42, kind: 'twist', skin: 'teal', neon: 'lime' }, { x: 254, w: 12, h: 23, kind: 'terrace', skin: 'indigo', neon: 'cyan' }].forEach((b, i) => building(on(POUCH, MID), { ...b, y: LAKE + 1 }, S(38), power, i + 200, blinks));
  if (S(39)) pave(c, z, roadsOf(k.place).small, [S(39), S(40)]); // the sky lanes through the small intestine
  if (S(43)) pave(c, z, roadsOf(k.place).bore, [S(43), S(43)]);
}

const BLUE_LANE = [['car', SK.gold], ['bus', SK.rose], ['car', SK.teal]], PINK_LANE = [['car', SK.glass], ['car', SK.gold], ['bus', SK.teal]];
export function live(k, part) {
  const { c, step, t, S, at, ground: G, place: { HOLLOW, POUCH } } = k, sway = (n) => Math.sin((t + n) * TAU);
  // Around the landmark towers all traffic flies behind them, so it is drawn before them.
  const behind = (x, y) => (S(44) > 0 && x < 78 && y > 194) || (S(45) > 0 && x > 255 && y > (S(47) ? 122 : 158)), air = (far) => (layer, shape) => { const p = at(far ? Math.min(layer, MID) : layer, shape); return (x, y, v, a) => { if (behind(x, y) === far) p(x, y, v, a); }; };
  const traffic = (far) => { const way = waysOf(k.place); fly(air(far), HOLLOW, way.home, 33, [['near', 'teal'], ['van', 'plum'], ['near', 'gold']], t); return () => fly(air(far), HOLLOW, way.out, 43, [['near', 'rose'], ['bus', 'gold'], ['near', 'glass']], t); };
  if (part === 'back') { if (S(44)) traffic(true)(); }
  else if (part === 'front') {
    if (S(39)) for (const [row, a, b, dir] of [[G.floor, 82, 256, 1], [G.lower, 196, 268, -1]]) for (let i = 0; i < 4; i++) { const x = Math.round(a + turn((i + t * dir * 2) / 4) * (b - a)), y = row[x]; if (y) stamp(at(STREET), sprite('far', ['gold', 'rose'][i % 2]), x, y - 3, dir); } // little cars on the streets
    const way = waysOf(k.place), nearLane = S(42) ? traffic(false) : null;
    if (S(41) >= 1) { trains(at(RAIL), trackOf(k.place), t); cabins(at(RAIL), 158, DECK, t, S(45) ? 236 : DECK); }
    if (S(43)) { for (let j = 0; j < 9; j++) for (let i = -9 - j * 0.5; i <= 9 + j * 0.5; i++) at(STREET)(49 + i, 177 + j, N.lime, (Math.floor(j - t * 12 + 24) % 4 ? 0.22 : 0.6) * S(43)); // light shows the airship where to land
      airship(at(STREET), 51 + sway(0) * 2, 165 + sway(0.25) * 1.5, t, 'rose', -1, 19); }
    if (nearLane) nearLane();
    if (S(43)) { if (S(46) < 1) balloon(at(MID), 166 + sway(0.6) * 2, 318 + sway(0.1) * 3, t, 13); fly(at, POUCH, way.star, 50, [['near', 'rose'], ['near', 'teal'], ['near', 'gold']], t); airship(at(STREET, POUCH), 256 + sway(0.5) * 3, 21 + sway(0.2), t, 'teal', -1, 17, 7); }
  } else if (part === 'top') {
    const { small, bore } = roadsOf(k.place);
    if (S(39)) drive(c, small, 0, BLUE_LANE, t, S(39)); if (S(40)) { drive(c, small, 1, PINK_LANE, t, S(40)); gates(c, small, S(40), t); }
    if (S(43)) { harbor(at(9, POUCH), 163, 101 + Math.round(sway(0) * 0.6), t); drive(c, bore, 0, BLUE_LANE, t); drive(c, bore, 1, PINK_LANE, t); }
  }
}
