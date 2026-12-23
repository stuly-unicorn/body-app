// X-ray view of the right arm from the outer side, elbow bent, forearm pointing right.
import { Canvas, paint, mix } from './pixel.js';
import { W, H, C, B, L, O, join, done, amount, lerp, dull, layer, skinFill, skinEdge, heat, bruise, bone, muscle, strap, band, fan, tearPoints, crack, wrap } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

// Each point: [x, y] healthy, then [x, y] swollen. Front = crease and forearm, back = elbow point.
const SKIN = [
  [[12, -20]], [[10.5, 13]], [[12, 37]], [[15.5, 59], [14, 59], 'back'], [[18.5, 77], [12, 77], 'back'], [[20, 93], [9, 94], 'back'], [[19, 107], [7, 109], 'back'], [[21, 120], [10, 124], 'back'],
  [[29, 129.5], [22, 137], 'back'], [[42, 133.5], [38, 142], 'back'], [[62, 134.5], [60, 142], 'back'], [[90, 134], [90, 137.5], 'back'], [[122, 132]], [[170, 128]],
  [[170, 85]], [[136, 80.5]], [[118, 76], [119, 72.5], 'front'], [[103, 74], [106, 64], 'front'], [[94.5, 72], [97, 57.5], 'front'], [[88.8, 65.5], [93, 49], 'front'], [[86, 53], [88.5, 39], 'front'], [[87, 33]], [[87, 13]], [[85, -20]],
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

const HUMERUS = join(L([47, -3], [47, 69], 7.4, 7), B([[40, 59], [54, 59], [55.5, 72], [59, 82], [64.5, 89.5], [64.3, 94.5], [67, 101], [65, 109], [58.5, 114], [51, 112.5], [46, 106], [42.5, 98], [37.5, 91], [37, 82], [39.5, 71]]));
const BUMP = O(49.5, 97, 5.6, 5.2);          // outer bump of the humerus, where the forearm muscles start
const WHEEL = O(56, 103.5, 11.5, 11);        // rounded end that the radius and ulna turn on
const ULNA = join(
  B([[25.5, 98], [30, 93.5], [36, 93], [40.5, 96.5], [40.5, 103], [44, 111], [50, 117.5], [58, 118.5], [65, 114], [69, 111.5], [72, 116], [80, 118.5], [92, 118.5], [92, 127], [70, 128.5], [48, 129.5], [34, 127], [26, 119], [24, 107]]),
  L([88, 122.8], [170, 119.5], 4.3, 4),
);
const RADIUS = join(B([[74, 99], [79, 100.3], [86, 99.3], [92, 99.3], [93, 108.2], [87, 109.4], [80, 108.2], [74, 108]]), L([88, 104.2], [122, 100.5], 4.5, 4), L([122, 100.5], [170, 103], 4, 4.8));
const RADIUS_HEAD = B([[69, 95.5], [72.5, 94.5], [76, 95.8], [77, 99], [76.8, 107], [75.5, 110.5], [72, 111.6], [69.3, 110.5], [68.8, 103]]);

const BRACHIALIS = B([[55, 25], [62, 31], [68, 53], [71, 77], [70, 97], [64, 108], [60, 91], [56, 73], [53, 51]]);
const DEEP = B([[74, 110], [96, 107], [124, 105], [170, 106], [170, 119], [124, 119], [92, 121], [78, 119]]);
const UNDER = B([[44, 129], [62, 127], [92, 126], [128, 123], [170, 120], [170, 126], [128, 129.5], [92, 132], [62, 132.5]]);

// Torn, then re-knit during steps 7-18, three steps each.
const BICEPS = { a: [[58, -20], [56.5, 13], [59, 35], [66, 55], [73.5, 70], [78.5, 86], [82, 101]], b: [[84, -20], [85, 13], [84.5, 31], [81.5, 50], [78.5, 67], [82.3, 84], [88.5, 101]], tendon: 0.62, tear: 0.76, strands: 7 };
const TRICEPS = { a: [[15, -20], [14, 13], [16, 37], [20.5, 59], [25, 75], [27, 87], [28, 98]], b: [[38, -20], [38.5, 13], [38, 37], [36.5, 57], [34.5, 73], [34, 86], [35.5, 97]], tendon: 0.68, tear: 0.82, strands: 7 };
const EXTENSOR = { a: [[170, 87], [140, 83], [118, 79], [102, 78], [87, 82.5], [68, 89.5], [46, 93.5]], b: [[170, 98], [140, 97], [118, 97.5], [102, 98], [87, 94], [69, 94], [51, 100.5]], tendon: 0.77, tear: 0.84, strands: 6 };
const LIGAMENT = { from: [51, 101], to: [61, 121], r: 2.7 };
const TORN = [BICEPS, TRICEPS, EXTENSOR, LIGAMENT];

// Sealed with gold one at a time during steps 19-22.
const CRACKS = [
  [[43, 67], [46, 69], [45, 72], [49, 74], [48, 77], [52, 80]],
  [[29, 108], [32, 111], [30, 114], [35, 117], [34, 121], [37, 124]],
  [[97, 100], [96, 103], [99, 104], [97, 106], [98, 108]],
  [[80, 119], [79, 122], [82, 123], [80, 125], [81, 127]],
];

// Sore areas, cleared one per step during steps 1-6.
const SORE = [
  { kind: 'heat', x: 80, y: 85, r: 21 }, { kind: 'bruise', x: 76, y: 131, rx: 36, ry: 10 },
  { kind: 'heat', x: 26, y: 82, r: 21 }, { kind: 'bruise', x: 91, y: 62, rx: 14, ry: 17 },
  { kind: 'swell', x: 102, y: 72, r: 18 }, { kind: 'swell', x: 25, y: 116, r: 23 },
];

const WRAPS = [ // [from, to, step that removes it]
  [[9, 30], [90, 23], 24], [[9, 37], [90, 30], 24], [[10, 44], [90, 37], 23],
  [[111, 73], [116, 136], 23], [[118, 74], [123, 135], 24], [[125, 75], [130, 135], 24],
];

// ---- drawing --------------------------------------------------------------

const WEAK = 0.38;
const muscles = (gray) => (c) => {
  const colors = dull(C.muscle, gray), deep = dull(C.muscle, gray).map((x) => mix(x, C.flesh, 0.38));
  muscle(c, DEEP, { angle: 3, colors: deep, round: 5 });
  muscle(c, UNDER, { angle: -3, colors, round: 4, gap: 3 });
  muscle(c, BRACHIALIS, { angle: 80, colors: deep, round: 6 });
};
function bones(c) {
  bone(c, ULNA, 6);
  bone(c, HUMERUS, 8);
  WHEEL.edge().and(HUMERUS.shrink(1)).each((x, y) => { if (y > 96 && x > 51) c.blend(x, y, C.bone[1], 0.35); });
  rind(c, HUMERUS, (x, y) => y > 98 && x > 47);
  BUMP.grow(1).minus(BUMP).each((x, y) => { if (x + y > 146) c.blend(x, y, C.bone[1], 0.75); });
  paint(c, BUMP, C.bone, { round: 5, outline: false });
  rind(c, ULNA, (x, y) => x > 39 && x < 70 && y > 98 && y < 121);
  bone(c, RADIUS, 5);
  bone(c, RADIUS_HEAD, 4);
  rind(c, RADIUS_HEAD, (x) => x < 71);
}
// Pale blue cartilage on the part of a bone's rim that rubs against another bone.
function rind(c, mask, where) {
  mask.edge().each((x, y) => { if (where(x, y)) c.set(x, y, C.cartilage[3]); });
  mask.shrink(1).edge().each((x, y) => { if (where(x, y)) c.set(x, y, C.cartilage[2]); });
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
  fan(canvas, EXTENSOR, knit(2), 3, { dull: gray });
  grip(canvas, EXTENSOR);
  fan(canvas, BICEPS, knit(0), 1, { dull: gray });
  grip(canvas, BICEPS);
  band(canvas, LIGAMENT, knit(3), 4);

  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise').map((s) => ({ ...s, k: s.k * 0.4 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (left(5) > 0.1 && x > 80 && x < 122 && y > 36 && y < 88) || (left(6) > 0.1 && y > 62 && x < 92 && (x < 40 || y > 107)));

  const still = settled(left(5), left(6));
  WRAPS.forEach(([a, b, off], i) => bandage(canvas, skin, still && `arms${i}-${still}`, a, b, 3.6, left(off)));
  // The loose end hangs from wherever the last turn has unwound to.
  const tail = amount(step, 23) * Math.min(1, left(24) * 2.5), [x, y] = [lerp(9, 90, left(24)), lerp(37, 30, left(24))];
  if (tail > 0.2) strap(canvas, [[x - 1, y], [x + 6 * tail, y + 6 * tail], [x + 4 * tail, y + 17 * tail], [x + 10 * tail, y + 27 * tail]], 2.6, C.gauze, 9);
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(TORN[Math.floor((step - 7) / 3)]) };
  if (step <= 22) return { kind: 'gold', points: CRACKS[step - 19] };
  if (step <= 23) return { kind: 'free', points: WRAPS.filter((w) => w[2] === 23).map(([a, b]) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)]) };
  return { kind: 'color', points: [[70, 26], [26, 30], [112, 88]] };
}
