// Running: a car with its hood open. The engine grows from a rusty four to a turbo V12.
// We stand in front of the car and look down into the engine bay.
//   draw(level, { t, tank, parts }) with level 1 to 24, t = 0 to 1 through a loop of idle movement
//   tank 0 to 3 grows with long runs, parts 0 to 3 (turbo parts) with fast ones
import { line, curve, path, ramp, hex, mix, noise } from './pixel.js';
import { W, H, BG, C, B, L, O, join } from './tissue.js';
import { lights } from './extras.js';
import { M, poly, put, ring, tubeAlong, stroke, glowLine, halo, sparkle, bolt, once } from './kit.js';

const PAINT = [M.rust, M.blue, M.red, ramp('#05070f', '#141a2c', '#222c48', '#3a4a74', '#7f97cc')];

function car(c, stage, n) {
  const body = PAINT[stage - 1], fancy = stage === 4;
  // Hood, propped open: we see its underside. The front edge, at the top, is nearest and so the widest.
  const under = body.map((x, i) => mix(x, i ? hex('#0a0f1c') : 0, 0.42));
  put(c, B([[8, 6], [22, 2], [74, 0], [126, 2], [140, 6], [139, 14], [122, 47], [26, 47], [9, 14]]), body, 4);
  put(c, poly([[16, 10], [132, 10], [118, 44], [30, 44]]), under, 5);
  for (const s of [-1, 1]) for (const hole of [[[4, 15], [24, 15], [20, 27], [4, 27]], [[30, 15], [51, 15], [45, 27], [26, 27]], [[4, 32], [18, 32], [14, 41], [4, 41]], [[24, 32], [41, 32], [37, 41], [20, 41]]]) {
    const m = B(hole.map(([x, y]) => [74 + s * x, y])); m.each((x, y) => c.set(x, y, under[1])); m.edge().each((x, y) => c.set(x, y, y < 24 || (y > 30 && y < 36) ? under[0] : under[4]));
  }
  put(c, L([70, 7], [78, 7], 1.6), M.steel, 2); ring(74, 9, 3.4, 1.4).each((x, y) => c.set(x, y, M.chrome[3])); // latch
  if (fancy) glowLine(c, [[17, 10], [131, 10], [118, 43], [30, 43], [17, 10]]);
  put(c, L([24, 60], [34, 22], 0.9), M.steel, 2); // prop
  // Fenders and the dark engine bay.
  put(c, poly([[6, 56], [20, 47], [128, 47], [142, 56], [146, 112], [2, 112]]), body, 8);
  const bay = poly([[24, 50], [124, 50], [131, 104], [17, 104]]); bay.each((x, y) => c.set(x, y, y < 54 ? hex('#04070e') : (x + y) % 11 === 0 ? hex('#141d30') : hex('#0a101c')));
  for (const [x, y] of [[20, 58], [18, 74], [17, 90], [128, 58], [130, 74], [131, 90]]) bolt(c, x, y);
  // Front: bumper, lights, grille.
  put(c, poly([[4, 106], [144, 106], [147, 122], [142, 140], [6, 140], [1, 122]]), body, 8);
  put(c, poly([[44, 112], [104, 112], [100, 130], [48, 130]]), M.black, 4); for (let y = 114; y < 130; y += 3) line(48, y, 100, y, (x, yy) => c.set(x, yy, (stage === 1 ? M.rust : M.chrome)[stage === 1 ? 2 : 2]));
  put(c, poly([[8, 133], [140, 133], [136, 141], [12, 141]]), stage === 1 ? M.rust : M.chrome, 4);
  for (const s of [-1, 1]) {
    if (stage < 3) { put(c, O(74 + s * 50, 119, 10), stage === 1 ? M.steel : M.chrome, 5); O(74 + s * 50, 119, 7).each((x, y) => c.set(x, y, stage === 1 && (s < 0 && n < 3) ? M.black[2] : (x + y) % 5 ? M.yellow[3] : M.yellow[4])); }
    else { const lamp = poly([[74 + s * 36, 116], [74 + s * 66, 111], [74 + s * 67, 119], [74 + s * 42, 124]]); put(c, lamp, M.black, 2); lamp.shrink(2).each((x, y) => c.set(x, y, fancy ? C.cyan[3] : M.yellow[4])); }
    halo(c, 74 + s * 52, 119, 17, fancy ? C.cyan[2] : M.yellow[3], stage === 1 ? 0.12 : 0.25);
  }
  for (const s of [-1, 1]) for (let y = 140; y < 149; y++) for (let x = 0; x < 22; x++) c.set(74 + s * (44 + x), y, y > 147 ? M.rubber[0] : M.rubber[1 + ((x + y) % 4 === 0 ? 1 : 0)]); // tires
  for (let x = 0; x < W; x++) { c.set(x, 149, C.rim); for (let y = 150; y < H; y++) c.set(x, y, hex('#13233f')); }
  if (stage === 1) for (const [x, y] of [[12, 66], [139, 80], [20, 128], [112, 126], [40, 6], [100, 44]]) { c.blend(x, y, M.rust[4], 0.8); c.blend(x + 1, y, M.rust[0], 0.7); c.blend(x, y + 1, M.rust[0], 0.5); }
  if (stage === 3 && n >= 5) for (const s of [-1, 1]) for (const pts of [[[74 + s * 5, 106], [74 + s * 5, 112]], [[74 + s * 5, 131], [74 + s * 5, 140]], [[74 + s * 6, 2], [74 + s * 5, 6]]]) for (let w = 0; w < 6; w++) stroke(c, pts.map(([x, y]) => [x + s * w, y]), M.white[w === 5 ? 2 : 4]); // racing stripes
  if (stage > 1) for (const [x, y] of [[10, 60], [138, 112]]) sparkle(c, x, y, body[4]);
}
const radiator = (c, metal) => { put(c, poly([[30, 97], [118, 97], [119, 104], [29, 104]]), metal, 2); for (let x = 33; x < 117; x += 3) line(x, 99, x, 102, (px, py) => c.set(px, py, metal[0])); put(c, O(110, 96, 3), M.steel, 2); };
const battery = (c, x, y) => { put(c, poly([[x, y], [x + 17, y], [x + 17, y + 12], [x, y + 12]]), M.black, 3); put(c, O(x + 4, y, 1.6), M.red, 2); put(c, O(x + 13, y, 1.6), M.steel, 2); stroke(c, [[x + 3, y + 7], [x + 14, y + 7]], M.yellow[2]); };
function pulleys(c, y, list, belt, t) { // belt drive at the front of the engine
  for (let i = 0; i + 1 < list.length; i++) put(c, L([list[i][0], y + list[i][1] - list[i][2]], [list[i + 1][0], y + list[i + 1][1] - list[i + 1][2]], 0.7), belt, 1, { outline: false });
  for (const [x, dy, r] of list) { put(c, O(x, y + dy, r), M.chrome, 3); c.set(x + Math.cos(t * 6.28) * (r - 2), y + dy + Math.sin(t * 6.28) * (r - 2), M.steel[0]); }
}

function rusty(c, n, t) {
  const metal = n >= 4 ? M.steel : M.rust;
  radiator(c, n >= 5 ? M.steel : M.rust);
  put(c, poly([[58, 54], [94, 54], [96, 94], [56, 94]]), M.rust, 5); // block
  put(c, B([[64, 54], [84, 54], [86, 74], [85, 92], [63, 92], [62, 74]]), metal, 5); // valve cover
  for (const y of [59, 68, 77, 86]) { // four cylinders with wires
    if (n >= 2) { const w = curve([[88, y], [96, y - 3], [103, 70 + (y - 72) * 0.2]], false, 6); path(w, (x, yy) => { c.set(x, yy, M.red[3]); c.set(x, yy + 1, M.red[1]); }); sparkle(c, 90, y - 3, M.yellow[4], 2); }
    put(c, O(88, y, n >= 2 ? 2.8 : 1.8), n >= 2 ? M.cream : M.rust, 2); stroke(c, [[66, y], [82, y]], metal[0]);
  }
  put(c, O(105, 71, 5), M.black, 4); battery(c, 104, 82);
  put(c, L([50, 70], [62, 70], 3), M.steel, 3); put(c, O(41, 71, 13), n >= 3 ? M.steel : M.rust, 5); put(c, O(41, 71, 8), n >= 3 ? M.yellow : M.brown, 4); put(c, O(41, 71, 2.4), M.steel, 2); // air cleaner
  tubeAlong(c, [[36, 97], [32, 90], [46, 88], [58, 90]], 2, M.black);
  pulleys(c, 94, [[66, 0, 4], [80, 1, 5]], M.black, t);
  if (n < 6) for (const [x, y] of [[60, 80], [70, 64], [78, 84], [92, 58]]) { c.blend(x, y, M.rust[4], 0.8); c.blend(x, y + 1, M.rust[0], 0.7); }
  for (let k = 0; k < (n >= 6 ? 1 : 3); k++) { const p = (t + k / 3) % 1; for (const [i, j] of [[0, 0], [2, -1], [-2, 1], [1, 2]]) put(c, O(74 + Math.sin(k * 9 + p * 5) * 5 + i * 1.6, 54 - p * 26 + j * 1.6, 2 + p * 3), ramp('#0a1122', '#5a6478', '#6e788c', '#8490a4', '#9aa6b8').map((x) => mix(x, BG, p * 0.75)), 3, { outline: false }); } // smoke
}

// A V engine from above: two rows of cylinders with intake pipes crossing between them.
function vee(c, { count, top, bottom, spread, half, cover, head, pipe, plenum }) {
  const at = (i) => top + 5 + ((bottom - top - 10) * i) / (count - 1);
  put(c, poly([[74 - spread - half, top + 2], [74 + spread + half, top + 2], [74 + spread + half + 3, bottom], [74 - spread - half - 3, bottom]]), head, 6);
  for (const s of [-1, 1]) {
    const x = 74 + s * spread;
    put(c, B([[x - half + 2, top], [x + half - 2, top], [x + half, top + 5], [x + half, bottom - 5], [x + half - 2, bottom], [x - half + 2, bottom], [x - half, bottom - 5], [x - half, top + 5]]), cover, 5);
    for (let i = 0; i < count; i++) { stroke(c, [[x - half + 3, at(i)], [x + half - 3, at(i)]], cover[1]); stroke(c, [[x - half + 3, at(i) + 1], [x + half - 3, at(i) + 1]], cover[4]); }
    for (const y of [top + 2, bottom - 3]) bolt(c, x, y);
  }
  for (let i = 0; i < count; i++) for (const s of [-1, 1]) put(c, L([74 + s * (spread - half + 2), at(i)], [74 + s * 4, at(i) + (i % 2 ? 1 : -1)], Math.min(2.6, 9 / count + 0.7)), pipe, 3);
  if (plenum) put(c, B([[68, top + 3], [80, top + 3], [82, (top + bottom) / 2], [80, bottom - 4], [68, bottom - 4], [66, (top + bottom) / 2]]), plenum, 5);
}

function six(c, n, t) {
  radiator(c, M.steel); battery(c, 109, 58);
  vee(c, { count: 3, top: 55, bottom: 92, spread: 22, half: 9, cover: n >= 3 ? M.red : M.steel, head: M.steel, pipe: n >= 2 ? M.chrome : M.steel, plenum: M.steel });
  if (n >= 4) for (const x of [70, 71, 72, 76, 77, 78]) stroke(c, [[x, 60], [x, 86]], M.red[x % 3 ? 3 : 2]);
  tubeAlong(c, [[74, 56], [60, 51], [38, 53], [32, 60]], 3.2, M.black); put(c, B([[22, 60], [38, 58], [41, 74], [24, 77]]), M.black, 5); for (let y = 62; y < 74; y += 3) line(25, y, 38, y - 1, (x, yy) => c.set(x, yy, M.black[3])); // air box
  tubeAlong(c, [[98, 92], [106, 92], [110, 97]], 2, M.red);
  pulleys(c, 93, [[60, 0, 4.5], [74, 2, 6], [88, 0, 4.5]], M.black, t);
  if (n >= 5) { put(c, L([22, 54], [126, 54], 1.8), M.chrome, 3); for (const x of [22, 126]) put(c, O(x, 54, 4), M.chrome, 3); } // brace
  if (n >= 6) for (const [x, y] of [[46, 60], [99, 62], [76, 64], [58, 74], [92, 84], [30, 54], [112, 54], [48, 86], [102, 78], [74, 95]]) sparkle(c, x, y, 0xffffff, 4);
}

function eight(c, n, t) {
  radiator(c, M.chrome); battery(c, 111, 56);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tubeAlong(c, [[74 + s * 36, 60 + i * 9], [74 + s * (44 + i), 63 + i * 9], [74 + s * 48, 96]], 1.7, n >= 2 ? M.cream : M.steel); // headers
  vee(c, { count: 4, top: 54, bottom: 94, spread: 27, half: 9.5, cover: n >= 1 ? M.chrome : M.steel, head: M.black, pipe: M.steel });
  if (n < 3) { put(c, poly([[64, 58], [84, 58], [84, 88], [64, 88]]), M.black, 4); put(c, O(74, 72, 8), M.steel, 4); O(74, 72, 5).each((x, y) => c.set(x, y, M.black[0])); }
  if (n >= 3) put(c, poly([[60, 56], [88, 56], [90, 90], [58, 90]]), M.steel, 5); if (n >= 3) for (let x = 63; x < 88; x += 3) line(x, 60, x, 86, (px, py) => c.set(px, py, px % 2 ? M.steel[1] : M.steel[4])); // supercharger
  if (n >= 4) { put(c, poly([[56, 58], [92, 58], [96, 76], [52, 76]]), M.red, 5); for (const x of [63, 74, 85]) { put(c, O(x, 67, 5), M.chrome, 3); O(x, 67, 3.2).each((px, py) => c.set(px, py, M.black[0])); } } // scoop with three throats
  put(c, poly([[61, 88], [87, 88], [86, 93], [62, 93]]), M.black, 2); for (let x = 63; x < 86; x += 2) c.set(x, 90, M.black[3]);
  pulleys(c, 95, [[57, 0, 4.5], [74, 1, 7], [91, 0, 4.5]], M.black, t);
  if (n >= 6) for (const s of [-1, 1]) { halo(c, 74 + s * 50, 100, 10, hex('#ff8a2a'), 0.6); for (let k = 0; k < 4; k++) line(74 + s * (47 + k * 1.6), 99, 74 + s * (48 + k * 2.2), 92 - noise(k, 5, Math.floor(t * 8)) * 8, (x, y, f) => c.set(x, y, f < 0.4 ? M.yellow[4] : f < 0.75 ? M.yellow[2] : M.red[3])); sparkle(c, 74 + s * 28, 57, 0xffffff, 3); } // exhaust pops
}

function snail(c, x, y, s, t) { // turbocharger
  halo(c, x, y, 18, C.cyan[2], 0.3);
  put(c, B([[x - s * 11, y - 5], [x - s * 4, y - 12], [x + s * 6, y - 11], [x + s * 12, y - 2], [x + s * 9, y + 9], [x, y + 12], [x - s * 9, y + 8]]), C.titan, 6);
  put(c, O(x, y, 7), M.black, 3);
  for (let k = 0; k < 7; k++) { const a = (k / 7 + t * s) * Math.PI * 2; line(x, y, x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, (px, py) => c.set(px, py, C.titan[3])); }
  put(c, O(x, y, 2), C.cyan, 2, { outline: false });
}
function twelve(c, n, t) {
  radiator(c, C.titan);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) tubeAlong(c, [[74 + s * 30, 56 + i * 6.6], [74 + s * 38, 57 + i * 6.6], [74 + s * 44, 66 + i * 4]], 1.2, M.yellow);
  vee(c, { count: 6, top: 52, bottom: 95, spread: 22, half: 8.5, cover: C.armor, head: C.titan, pipe: C.titan, plenum: M.black });
  for (const s of [-1, 1]) { if (n >= 4) glowLine(c, [[74 + s * 22, 55], [74 + s * 22, 92]]); if (n >= (s < 0 ? 2 : 3)) { snail(c, 74 + s * 45, 80, s, t); tubeAlong(c, [[74 + s * 44, 68], [74 + s * 40, 56], [74 + s * 18, 51], [74, 54]], 2.8, C.titan); } }
  if (n >= 4) for (let y = 60; y < 90; y += 5) { c.set(73, y, C.cyan[3]); c.set(74, y, C.cyan[4]); c.set(75, y, C.cyan[3]); }
  if (n >= 5) halo(c, 74, 74, 16, C.cyan[2], 0.55); put(c, O(74, 74, 6), C.titan, 4); O(74, 74, 3.8).each((x, y) => c.set(x, y, n >= 5 ? C.cyan[Math.hypot(x + 0.5 - 74, y + 0.5 - 74) < 1.8 ? 4 : 2] : M.black[1]));
  pulleys(c, 96, [[60, 0, 4], [74, 1, 5.5], [88, 0, 4]], M.black, t);
  if (n >= 6) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const len = 5 + noise(k, 2, Math.floor(t * 10)) * 9; for (let w = -1; w <= 1; w++) line(74 + s * (15 + k * 5), 51, 74 + s * (15 + k * 5) + w, 51 - len * (w ? 0.55 : 1), (x, y, f) => c.blend(x, y, w || f > 0.6 ? C.cyan[2] : C.cyan[4], 0.95 - f * 0.4)); } // blue flames
}

// A fuel tank strapped across the bumper, longer with every step.
function fuel(c, size, metal) {
  if (!size) return;
  const w = [0, 13, 22, 33][size], r = [0, 4, 5, 6][size], y = 133;
  put(c, L([74 - w, y], [74 + w, y], r), metal, r);
  for (const x of size > 1 ? [-0.6, 0, 0.6] : [-0.5, 0.5]) line(74 + x * w, y - r, 74 + x * w, y + r, (px, py) => { c.set(px, py, M.steel[0]); c.set(px + 1, py, M.steel[4]); });
  put(c, O(74 + w * 0.3, y - r - 1, 2.2, 1.6), M.yellow, 2);
}
// Turbo parts on the front corners: one fan, two fans, then blue flame.
function boost(c, size, t) {
  for (const [i, s] of [[0, -1], [1, 1]]) if (size > i) {
    const x = 74 + s * 62, y = 74; if (size > 2) halo(c, x, y, 13, C.cyan[2], 0.6);
    put(c, O(x, y, 7), M.chrome, 4); O(x, y, 4.8).each((px, py) => c.set(px, py, M.black[0]));
    for (let k = 0; k < 6; k++) { const a = (k / 6 + t * s) * Math.PI * 2; line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, (px, py) => c.set(px, py, size > 2 ? C.cyan[3] : M.steel[4])); }
    if (size > 2) for (let k = -1; k <= 1; k++) line(x + k * 2, y - 7, x + k * 2.5, y - 13 - noise(k + 2, 1, Math.floor(t * 8)) * 5, (px, py, f) => c.set(px, py, f < 0.5 ? C.cyan[4] : C.cyan[2]));
  }
}

export function draw(level, { t = 0, tank = 0, parts = 0, extra = 0 } = {}) {
  const stage = Math.max(1, Math.ceil(level / 6)), n = level <= 0 ? 1 : level - (stage - 1) * 6;
  const c = once(`car-${level}`, (k) => { k.data.fill(BG); car(k, stage, n); }); lights(c, extra);
  [rusty, six, eight, twelve][stage - 1](c, n, t);
  fuel(c, tank, stage === 4 ? C.titan : stage === 1 ? M.steel : M.red); boost(c, parts, t);
  return c;
}
