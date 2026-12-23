// X-ray view of the right arm from the outer side, flexed: upper arm level, elbow at the lower right, fist up.
// (An elbow bent the other way, with the forearm level, looks just like an ankle.)
import { Canvas, paint, mix } from './pixel.js';
import { W, H, C, B, L, O, join, done, amount, lerp, dull, layer, skinFill, skinEdge, heat, bruise, bone, muscle, strap, band, fan, tearPoints, crack, wrap } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

// The arm is described with the upper arm hanging down and the forearm pointing right, then turned into the flex by T.
const SIZE = 0.75, X0 = 35, Y0 = 150;
const T = ([x, y]) => [X0 + SIZE * y, Y0 - SIZE * x], turn = (pts) => pts.map(T);
const before = (x, y) => [(Y0 - y) / SIZE, (x - X0) / SIZE]; // the way back, for rules about places
const A = (pts) => B(turn(pts)), S = (a, b, r1, r2 = r1) => L(T(a), T(b), r1 * SIZE, r2 * SIZE);

// Each point: healthy, then swollen. Front = crease and forearm, back = elbow point.
const SKIN = [
  ...[
    [[10, -70]], [[9, -20]], [[9, 13]], [[11, 37]], [[15.5, 59], [14, 59], 'back'], [[18.5, 77], [12, 77], 'back'], [[20, 93], [9, 94], 'back'], [[19, 107], [7, 109], 'back'], [[21, 120], [10, 124], 'back'],
    [[29, 129.5], [22, 137], 'back'], [[42, 133.5], [38, 142], 'back'], [[62, 134.5], [60, 142], 'back'], [[90, 133], [90, 137.5], 'back'], [[122, 128]], [[142, 122.5]],
  ].map(([p, q, side]) => (q ? [T(p), T(q), side] : [T(p)])),
  ...[[128.5, 37], [132, 30], [134, 20], [132, 10], [125, 5], [113, 4], [103, 5.5], [97.5, 11], [94, 19], [95.5, 27], [100.5, 34]].map((p) => [p]), // fist
  ...[
    [[143, 90]], [[134, 81]], [[118, 74], [119, 71], 'front'], [[103, 72.5], [106, 63], 'front'], [[94.5, 70], [97, 56.5], 'front'], [[89.5, 63], [93, 48], 'front'], [[91, 50], [93, 40], 'front'], [[97, 33]], [[105, 15]], [[108, -6]], [[104, -28]], [[96, -48]], [[91, -70]],
  ].map(([p, q, side]) => (q ? [T(p), T(q), side] : [T(p)])),
];
const skins = new Map();
function armSkin(front, back) { // each 0 (healthy) to 1 (swollen)
  const key = settled(front, back);
  if (key && skins.has(key)) return skins.get(key);
  const m = B(SKIN.map(([p, q, side]) => {
    const t = side === 'front' ? front : side === 'back' ? back : 0;
    return t ? [lerp(p[0], q[0], t), lerp(p[1], q[1], t)] : p;
  }));
  if (key) skins.set(key, m);
  return m;
}
// A name for a swelling state that is not changing right now, or nothing while it is moving.
export const settled = (a, b) => ([a, b].every((n) => n === 0 || n === 1) ? `${a}${b}` : '');

const HUMERUS = join(S([47, -70], [47, 69], 7.4, 7), A([[40, 59], [54, 59], [55.5, 72], [59, 82], [64.5, 89.5], [64.3, 94.5], [67, 101], [65, 109], [58.5, 114], [51, 112.5], [46, 106], [42.5, 98], [37.5, 91], [37, 82], [39.5, 71]]));
const BUMP = O(...T([49.5, 97]), 4, 4.3);          // outer bump of the humerus, where the forearm muscles start
const WHEEL = O(...T([56, 103.5]), 8.3, 8.6);      // rounded end that the radius and ulna turn on
const ULNA = join(
  A([[25.5, 98], [30, 93.5], [36, 93], [40.5, 96.5], [40.5, 103], [44, 111], [50, 117.5], [58, 118.5], [65, 114], [69, 111.5], [72, 116], [80, 118.5], [92, 118.5], [92, 127], [70, 128.5], [48, 129.5], [34, 127], [26, 119], [24, 107]]),
  S([88, 122.8], [146, 117.5], 4.3, 3.6), S([145, 117.5], [147, 117.3], 4.4),
);
const RADIUS = join(A([[74, 99], [79, 100.3], [86, 99.3], [92, 99.3], [93, 108.2], [87, 109.4], [80, 108.2], [74, 108]]), S([88, 104.2], [122, 99.5], 4.5, 4), S([122, 99.5], [147, 101], 4, 6));
const RADIUS_HEAD = A([[69, 95.5], [72.5, 94.5], [76, 95.8], [77, 99], [76.8, 107], [75.5, 110.5], [72, 111.6], [69.3, 110.5], [68.8, 103]]);

// The fist from behind: wrist bones, hand bones, folded fingers, thumb on the near side.
const FIST = [
  O(108.5, 35.6, 3.6, 2.7), O(115, 35, 3.2, 2.7), O(121.5, 35.8, 3.2, 2.6), O(107, 30.8, 2.8, 2.5), O(112.3, 30, 2.6, 2.5), O(117.6, 30, 2.6, 2.5), O(123.2, 31, 2.7, 2.4),
  ...[[[107.5, 27], [105, 15.5]], [[112.7, 26.5], [112.2, 14]], [[118, 26.5], [119.3, 14.5]], [[123, 27.5], [126, 17.5]]].map(([a, b]) => join(L(a, b, 1.7), L(b, b, 2.4), L(a, a, 2))),
  O(104.2, 10.4, 2.9, 2.5), O(112, 8.8, 3, 2.6), O(119.8, 9.3, 3, 2.6), O(127, 12.6, 2.7, 2.6),
  join(L([103, 29], [99, 22], 1.8), L([99, 22], [99, 22], 2.3)), L([98.6, 17.6], [100.6, 13.6], 1.9),
];

const BRACHIALIS = A([[55, 25], [62, 31], [68, 53], [71, 77], [70, 97], [64, 108], [60, 91], [56, 73], [53, 51]]);
const DEEP = A([[74, 110], [96, 106], [124, 103], [146, 105], [146, 114], [124, 118], [92, 121], [78, 119]]);
const UNDER = A([[44, 129], [62, 127], [92, 126], [124, 121], [144, 119], [144, 121], [124, 126], [92, 131], [62, 132.5]]);

// Torn, then re-knit during steps 7-18, three steps each.
const BICEPS = { a: turn([[88, -70], [93, -48], [101, -28], [104.5, -6], [101.5, 14], [93, 33], [84, 50], [79, 67], [82.3, 84], [89, 101]]), b: turn([[56, -70], [56.5, -20], [56.5, 13], [59, 35], [65, 55], [71.5, 70], [77, 86], [81, 101]]), tendon: 0.73, tear: 0.835, strands: 8 };
const TRICEPS = { a: turn([[39, -70], [38, -20], [38.5, 13], [38, 37], [37, 57], [35.5, 73], [35, 86], [36, 97]]), b: turn([[12, -70], [12, -20], [12, 13], [14.5, 37], [19.5, 59], [23.5, 75], [26, 87], [27, 98]]), tendon: 0.77, tear: 0.87, strands: 7 };
const EXTENSOR = { a: turn([[142, 95], [130, 85], [116, 78], [102, 77], [87, 81], [68, 88.5], [46, 92.5]]), b: turn([[142, 100], [130, 98], [116, 97.5], [102, 98], [87, 94.5], [69, 95], [51, 101.5]]), tendon: 0.74, tear: 0.8, strands: 6 };
const LIGAMENT = { from: T([50, 101]), to: T([61, 123]), r: 2.4 };
const TORN = [BICEPS, TRICEPS, EXTENSOR, LIGAMENT];

// Sealed with gold one at a time during steps 19-22.
const CRACKS = [
  [[42, 58], [46, 61], [44, 65], [49, 68], [46, 73], [51, 77]],
  [[27, 104], [31, 108], [28, 112], [34, 116], [31, 121], [36, 125]],
  [[98, 99], [101, 102], [104, 101], [107, 104], [111, 102], [113, 105]],
  [[78, 121], [82, 124], [85, 121], [89, 125], [93, 122]],
].map((c) => turn(c).map((p) => p.map(Math.round)));

// Sore areas, cleared one per step during steps 1-6.
const spot = (kind, x, y, size) => { const [X, Y] = T([x, y]); return { kind, x: X, y: Y, ...size }; };
const SORE = [
  spot('heat', 80, 85, { r: 17 }), spot('bruise', 76, 131, { rx: 8.5, ry: 27 }),
  spot('heat', 26, 82, { r: 17 }), spot('bruise', 91, 62, { rx: 13.5, ry: 11.5 }),
  spot('swell', 102, 72, { r: 15 }), spot('swell', 25, 116, { r: 18 }),
];

const WRAPS = [ // [from, to, step that removes it]
  [[6, 9], [111, 1], 24], [[6, 17], [111, 9], 24], [[7, 25], [110, 17], 23],
  [[110, 69], [115, 136], 23], [[118, 70], [123, 135], 24], [[126, 74], [131, 133], 24],
].map(([a, b, off]) => [T(a), T(b), off]);

// ---- drawing --------------------------------------------------------------

const WEAK = 0.38;
const muscles = (gray) => (c) => {
  const colors = dull(C.muscle, gray), deep = dull(C.muscle, gray).map((x) => mix(x, C.flesh, 0.38));
  muscle(c, DEEP, { angle: 93, colors: deep, round: 4 });
  muscle(c, UNDER, { angle: 87, colors, round: 3, gap: 3 });
  muscle(c, BRACHIALIS, { angle: 170, colors: deep, round: 5 });
};
function bones(c) {
  FIST.forEach((m) => bone(c, m, 3));
  bone(c, ULNA, 5);
  bone(c, HUMERUS, 6);
  WHEEL.edge().and(HUMERUS.shrink(1)).each((x, y) => { const [u, v] = before(x, y); if (v > 96 && u > 51) c.blend(x, y, C.bone[1], 0.35); });
  rind(c, HUMERUS, (u, v) => v > 98 && u > 47);
  BUMP.grow(1).minus(BUMP).each((x, y) => { const [u, v] = before(x, y); if (u + v > 146) c.blend(x, y, C.bone[1], 0.75); });
  paint(c, BUMP, C.bone, { round: 4, outline: false });
  rind(c, ULNA, (u, v) => u > 39 && u < 70 && v > 98 && v < 121);
  bone(c, RADIUS, 4);
  bone(c, RADIUS_HEAD, 3);
  rind(c, RADIUS_HEAD, (u) => u < 71);
}
// Pale blue cartilage on the part of a bone's rim that rubs against another bone.
function rind(c, mask, where) {
  mask.edge().each((x, y) => { if (where(...before(x, y))) c.set(x, y, C.cartilage[3]); });
}
// Frays the end of a tendon so it grips the bone instead of stopping like a cut pipe.
function grip(canvas, { a, b }) {
  const base = layer('arms-bones', bones), [p, q] = [a.at(-1), b.at(-1)], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], wide = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const across = [(q[0] - p[0]) / wide, (q[1] - p[1]) / wide], back = [(a.at(-2)[0] + b.at(-2)[0]) / 2 - mid[0], (a.at(-2)[1] + b.at(-2)[1]) / 2 - mid[1]], sign = Math.sign(-across[1] * back[0] + across[0] * back[1]);
  for (let y = Math.floor(mid[1] - 9); y < mid[1] + 9; y++) for (let x = Math.floor(mid[0] - 9); x < mid[0] + 9; x++) {
    const dx = x + 0.5 - mid[0], dy = y + 0.5 - mid[1], u = dx * across[0] + dy * across[1], v = (-dx * across[1] + dy * across[0]) * sign;
    const out = Math.abs(u) > wide / 2 - 0.3;
    if (Math.abs(u) > wide / 2 + 2.5 || v < -3 || v > (out ? 3.6 : [2.6, 0.4, 3.4, 1, 2.8][((Math.floor(u / 1.4) % 5) + 5) % 5])) continue;
    const under = base.get(x, y);
    if (under >= 0) canvas.set(x, y, under);
  }
}

// Same as wrap(), but a turn that is fully on is remembered by key, which keeps frames fast.
const turns = new Map();
export function bandage(canvas, skin, key, a, b, r, keep) {
  if (!key || keep < 1) { wrap(canvas, skin, a, b, r, keep); return; }
  if (!turns.has(key)) { // wrap a black and a white sheet: where both agree, nothing shines through
    const [dark, light] = [0, 0xffffff].map((sheet) => { const c = new Canvas(W, H); c.data.fill(sheet); wrap(c, skin, a, b, r); return c.data; }), list = [];
    dark.forEach((c, i) => { if (c !== 0 || light[i] !== 0xffffff) list.push([i, c, c === light[i]]); });
    turns.set(key, list);
  }
  for (const [i, c, solid] of turns.get(key)) canvas.data[i] = solid ? c : c + mix(0, canvas.data[i] < 0 ? C.flesh : canvas.data[i], 0.14);
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H), left = (n) => 1 - amount(step, n), color = amount(step, 24), gray = WEAK * (1 - color);
  const sore = SORE.map((s, i) => ({ ...s, k: left(i + 1) })).filter((s) => s.k > 0), skin = armSkin(left(5), left(6));
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) }));

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise'));

  const weak = layer('arms-weak', muscles(WEAK)), strong = layer('arms-strong', muscles(0));
  if (color <= 0) canvas.draw(weak, 0, 0); else if (color >= 1) canvas.draw(strong, 0, 0);
  else weak.data.forEach((c, i) => { if (c >= 0) canvas.data[i] = mix(c, strong.data[i], color); });

  const knit = (i) => done(step, 7 + i * 3, 9 + i * 3);
  fan(canvas, TRICEPS, knit(1), 2, { dull: gray });
  canvas.draw(layer('arms-bones', bones), 0, 0);
  CRACKS.forEach((c, i) => crack(canvas, c, amount(step, 19 + i)));
  canvas.draw(layer('arms-cords', (c) => { for (const [x, y] of [[106, 22], [112.5, 20], [119, 21]]) strap(c, [T([139, 98]), [lerp(110, x, 0.4), 38], [x, y]], 0.7, C.tendon, x); }), 0, 0);
  fan(canvas, EXTENSOR, knit(2), 3, { dull: gray });
  grip(canvas, EXTENSOR);
  fan(canvas, BICEPS, knit(0), 1, { dull: gray });
  grip(canvas, BICEPS);
  band(canvas, LIGAMENT, knit(3), 4);

  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise').map((s) => ({ ...s, k: s.k * 0.4 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => {
    const [u, v] = before(x, y);
    return (left(5) > 0.1 && u > 80 && u < 122 && v > 36 && v < 88) || (left(6) > 0.1 && v > 62 && u < 92 && (u < 40 || v > 107));
  });

  const still = settled(left(5), left(6));
  WRAPS.forEach(([a, b, off], i) => bandage(canvas, skin, still && `arms${i}-${still}`, a, b, 3, left(off)));
  // The loose end hangs from wherever the last turn has unwound to.
  const tail = amount(step, 23) * Math.min(1, left(24) * 2.5), [x, y] = T([lerp(6, 111, left(24)), 13]);
  if (tail > 0.2) strap(canvas, [[x, y], [x - 5 * tail, y - 3 * tail], [x - 12 * tail, y + 1 * tail], [x - 19 * tail, y - 2 * tail]], 2.3, C.gauze, 9);
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(TORN[Math.floor((step - 7) / 3)]) };
  if (step <= 22) return { kind: 'gold', points: CRACKS[step - 19] };
  if (step <= 23) return { kind: 'free', points: WRAPS.filter((w) => w[2] === 23).map(([a, b]) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)]) };
  return { kind: 'color', points: turn([[74, 5], [26, 20], [112, 88]]) };
}
