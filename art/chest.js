// X-ray view of the chest from the front: collarbones, breastbone, ribs and the two chest muscles on each side.
// Points are written as [distance from the middle, y] and placed on either side with side().
import { Canvas, Mask, paint, curve, mix, noise } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, O, join, done, amount, lerp, layer, mixRamp, skinFill, skinEdge, heat, bruise, bone, fan, tearPoints, crack } from './tissue.js';

const MID = 74;
const side = (s, pts) => pts.map(([d, y]) => [MID + s * d, y]); // s = -1 left of the picture, 1 right
const BOTH = [-1, 1];
const tube = (pts, r1, r2 = r1) => { // thick smooth line that can taper
  const c = curve(pts, false, 6), n = c.length - 1;
  let m = new Mask(W, H);
  for (let i = 0; i < n; i++) m = m.or(L(c[i], c[i + 1], lerp(r1, r2, i / n), lerp(r1, r2, (i + 1) / n)));
  return m;
};

// ---- anatomy -----------------------------------------------------------

// Half of the body outline, from the neck down to the waist. Swelling pushes some points outward.
const HALF = [[17, -20], [17, -6], [21, 3], [32, 8.5], [46, 11.5], [60, 14.5], [73, 22], [90, 46], [94, 90], [80, 106], [69, 94], [60, 79], [59.5, 92], [59, 106], [57.5, 122], [55, 138], [53, 175]];
const PUFFED = {
  top: { 2: [22, 1], 3: [33, 3.5], 4: [48, 4], 5: [63, 7.5], 6: [77, 17] },
  ribs: { 10: [71, 90], 11: [65, 81], 12: [67.5, 93], 13: [68.5, 107], 14: [66, 123], 15: [59, 139] },
};
const half = (s, puffed, k) => side(s, HALF.map(([d, y], i) => (puffed[i] ? [lerp(d, puffed[i][0], k), lerp(y, puffed[i][1], k)] : [d, y])));
const bodyShape = (top, ribs) => B([...half(1, PUFFED.top, top), ...half(-1, PUFFED.ribs, ribs).reverse()]);

// Ribs 1-10: bone from the back edge round to the front, then cartilage on to the breastbone or the rib above.
const RIBS = [
  [[[14, 29], [17, 32], [15, 36], [10, 37]], [[10, 36], [5, 34]]],
  [[[23, 27], [29, 34], [26, 42], [17, 46]], [[17, 46], [5, 43.5]]],
  [[[32, 35], [37.5, 44], [34, 53], [22, 57.5]], [[22, 57.5], [13, 56], [5, 52]]],
  [[[38, 45], [43.5, 55], [40, 65], [26, 69.5]], [[26, 69.5], [15, 66.5], [5, 60]]],
  [[[43, 56], [48, 67], [44.5, 77], [29.5, 82]], [[29.5, 82], [17, 77.5], [5, 67.5]]],
  [[[46, 68], [51, 79], [47.5, 89], [33, 94.5]], [[33, 94.5], [24, 91], [14, 81], [5, 74]]],
  [[[48, 80], [53, 91], [49.5, 101], [36.5, 107]], [[36.5, 107], [28, 104], [17, 91], [5, 80]]],
  [[[49, 92], [53.5, 103], [50.5, 113], [41, 118.5]], [[41, 118.5], [34, 116], [26, 105]]],
  [[[49, 104], [53, 114], [50.5, 123.5], [44.5, 129]], [[44.5, 129], [39, 127], [33, 118]]],
  [[[47, 116], [50.5, 125], [49, 133.5], [46.5, 138]], [[46.5, 138], [42, 136], [38.5, 129.5]]],
];
const BACK_RIBS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [[5, 30 + i * 11.5], [18 + i * 1.4, 29 + i * 11.6], [Math.min(47, 30 + i * 3.4), 36 + i * 11.6]]);
const COLLARBONE = [[7, 27.5], [18, 26.5], [30, 25], [42, 21], [55, 22]];
const STERNUM = [
  B([[MID - 8, 29], [MID - 4, 27.5], [MID, 29], [MID + 4, 27.5], [MID + 8, 29], [MID + 8, 35], [MID + 5.5, 42.5], [MID - 5.5, 42.5], [MID - 8, 35]]),
  B([[MID - 5, 45], [MID + 5, 45], [MID + 5.5, 56], [MID + 6.5, 68], [MID + 5.5, 78], [MID + 2, 82], [MID - 2, 82], [MID - 5.5, 78], [MID - 6.5, 68], [MID - 5.5, 56]]),
  B([[MID - 2.6, 84], [MID + 2.6, 84], [MID + 2, 90], [MID, 94], [MID - 2, 90]]),
];

// Upper and lower chest muscle. They sweep to one spot on the upper arm bone. The gap between them shows the ribs.
const upper = (s) => ({ a: side(s, [[41, 26], [51, 30], [61, 38], [68.5, 49]]), b: side(s, [[9, 33.5], [24, 41], [44, 48.5], [68, 58.5]]), tear: 0.55, tendon: 0.8, strands: 6 });
const lower = (s) => ({ a: side(s, [[7.5, 41.5], [22, 47.5], [42, 50], [67.5, 57]]), b: side(s, [[8.5, 75], [21, 79.5], [36, 79.5], [53, 74], [69, 66.5]]), tear: 0.5, tendon: 0.8, strands: 7 });
const PECS = [upper(-1), lower(-1), upper(1), lower(1)];

// Sealed with gold one at a time during steps 19-22.
const CRACKS = [
  [[68, 62], [71, 64], [73, 62], [76, 66], [80, 65]],
  [[MID - 45, 98], [MID - 43, 101], [MID - 45, 103], [MID - 42, 107]],
  [[MID + 46, 109], [MID + 44, 112], [MID + 47, 114], [MID + 45, 119]],
  [[MID - 49, 118], [MID - 47, 121], [MID - 50, 123], [MID - 48, 127]],
];

const SORE = [
  { kind: 'heat', x: 34, y: 46, r: 22 }, { kind: 'bruise', x: 112, y: 112, rx: 22, ry: 15 },
  { kind: 'heat', x: 116, y: 60, r: 21 }, { kind: 'bruise', x: 60, y: 113, rx: 19, ry: 15 },
  { kind: 'swell', x: 112, y: 22, r: 22 }, { kind: 'swell', x: 22, y: 106, r: 25 },
];

const TAPES = [ // [from, to, step that removes it]
  [[25, 2], [16, 34], 23], [[123, 2], [132, 34], 23],
  [[14, 137], [62, 144], 24], [[134, 137], [86, 144], 24],
];

// ---- drawing helpers ---------------------------------------------------

const far = (colors, t = 0.62) => mixRamp(colors, colors.map(() => C.flesh), t); // bones deep behind the rib cage

// A flat strip of tape with square ends. keep 0..1 = how much is still stuck; the peeled part curls up.
function tape(canvas, skin, a, b, keep) {
  if (keep <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), R = 4, m = new Mask(W, H), at = new Map();
  skin.each((x, y) => {
    const px = x + 0.5 - a[0], py = y + 0.5 - a[1], u = (px * dx + py * dy) / len, v = (-px * dy + py * dx) / len;
    if (Math.abs(v) > R || u < 0 || u > len * keep) return;
    m.add(x, y); at.set(y * W + x, [u, v]);
  });
  m.grow(1).minus(m).and(skin).each((x, y) => canvas.set(x, y, C.gauze[0]));
  m.each((x, y) => {
    const [u, v] = at.get(y * W + x), tone = (v > R - 1.2 ? 2 : v < 1.2 - R ? 4 : 3) - (Math.floor(u) % 4 === 0 && noise(x, y, 3) > 0.45 ? 1 : 0);
    canvas.set(x, y, mix(canvas.get(x, y), C.gauze[tone], 0.9));
  });
  if (keep < 1) {
    const e = [a[0] + dx * keep, a[1] + dy * keep], n = [-dy / len, dx / len];
    paint(canvas, L([e[0] - n[0] * 4, e[1] - n[1] * 4], [e[0] + n[0] * 4, e[1] + n[1] * 4], 2.2), C.gauze, { round: 2.6 });
  }
}

function skeleton(c) {
  // Far away: spine, back half of the ribs, shoulder blades.
  for (let i = 0; i < 14; i++) {
    const y = -4 + i * 11.4;
    paint(c, join(B([[MID - 6, y], [MID + 6, y], [MID + 5.5, y + 4.5], [MID + 6, y + 9], [MID - 6, y + 9], [MID - 5.5, y + 4.5]]), L([MID - 9, y + 3], [MID + 9, y + 3], 1.6)), far(C.bone, 0.5), { round: 4 });
  }
  for (const s of BOTH) {
    for (const r of BACK_RIBS) paint(c, tube(side(s, r), 2), far(C.bone, 0.72), { round: 3 });
    paint(c, B(side(s, [[47, 30], [56, 33], [58, 44], [54, 56], [46, 84], [41, 78], [38, 50]])), far(C.bone, 0.6), { round: 4 });
  }
  // Front.
  for (const s of BOTH) {
    for (const [b, k] of [...RIBS].reverse()) {
      paint(c, tube(side(s, k), 2.6), C.cartilage, { round: 3.4 });
      bone(c, tube(side(s, b), 2.6, 3.1), 3.8);
    }
    bone(c, join(O(MID + s * 61.5, 37.5, 7.6, 8), O(MID + s * 67, 40, 5.5, 7.5), L([MID + s * 66, 46], [MID + s * 69, 58], 6, 4.4), L([MID + s * 69, 58], [MID + s * 82, 102], 4.4, 4.2)), 6);
    bone(c, B(side(s, [[52, 19], [59, 18.5], [67, 22], [71, 28], [67, 29.5], [60, 26]])), 4);
  }
  for (const m of STERNUM) bone(c, m, 5);
  for (const s of BOTH) bone(c, join(tube(side(s, COLLARBONE), 3.3, 3), O(MID + s * 9, 27.5, 4, 4)), 4.4);
}

// ---- the picture -------------------------------------------------------

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const top = 1 - amount(step, 5), ribs = 1 - amount(step, 6), skin = bodyShape(top, ribs);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), bruises = sore.filter((s) => s.kind === 'bruise');
  const weak = 0.38 * (1 - done(step, 23, 24) / 2);

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, bruises);
  canvas.draw(layer('chest-bones', skeleton), 0, 0);
  CRACKS.forEach((c, i) => crack(canvas, c, amount(step, 19 + i)));
  for (const i of [1, 0, 3, 2]) fan(canvas, PECS[i], done(step, 7 + i * 3, 9 + i * 3), i + 1, { dull: weak });
  bruise(canvas, skin, bruises.map((s) => ({ ...s, k: s.k * 0.5 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (top > 0.1 && x > 88 && y < 34) || (ribs > 0.1 && x < 30 && y > 74));
  for (const [a, b, off] of TAPES) tape(canvas, skin, a, b, 1 - amount(step, off));
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(PECS[Math.floor((step - 7) / 3)]) };
  if (step <= 22) return { kind: 'gold', points: CRACKS[step - 19] };
  if (step === 23) return { kind: 'free', points: TAPES.filter((t) => t[2] === 23).map(([a, b]) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)]) };
  return { kind: 'color', points: [[40, 44], [44, 66], [108, 44], [104, 66], [74, 60]] };
}

// Shapes other pictures build on, such as the titanium upgrades.
export const shapes = { side, tube, RIBS, COLLARBONE, STERNUM, PECS, skin: () => bodyShape(0, 0) };

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => bodyShape(1 - amount(step, 5), 1 - amount(step, 6)),
  dress(c, step) { const skin = bodyShape(1 - amount(step, 5), 1 - amount(step, 6)); for (const [a, b, off] of TAPES) tape(c, skin, a, b, 1 - amount(step, off)); },
  muscles(c, m) {
    const both = (pts, angle, look) => BOTH.forEach((s) => m.flesh(B(side(s, pts)), s > 0 ? angle : 180 - angle, look));
    m.flesh(B([[56, -30], [92, -30], [92, 24], [84, 32], [64, 32], [56, 24]]), 90, m.deep);
    both([[10, -30], [20, -30], [24, 4], [40, 12], [60, 18], [44, 22], [22, 26], [12, 22]], 26); // slope of the neck
    both([[2, 28], [4, 12], [9, -30], [16, -30], [14, 4], [9, 28]], 100);
    both([[74, 76], [82, 84], [92, 96], [98, 60], [92, 50], [84, 66]], 86);
    both([[26, 88], [44, 86], [56, 104], [56, 128], [52, 180], [24, 180], [24, 130]], 62);
    for (let i = 0; i < 4; i++) both([[45 - i, 85 + i * 12.5], [54, 77 + i * 12.5], [60, 80 + i * 12.5], [57, 90 + i * 12.5], [48 - i, 96 + i * 12.5]], 148); // the finger-like muscles over the ribs
    for (const [y, h] of [[84, 22], [108, 20], [130, 22]]) both([[1.5, y], [22, y - 2], [24, y + h / 2], [22, y + h], [1.5, y + h]], 90);
    both([[54, 24], [66, 17], [78, 25], [89, 42], [92, 66], [84, 84], [77, 72], [70, 50], [63, 34]], 72);
    both([[1.5, 32], [14, 30], [34, 28], [52, 27], [63, 35], [72, 51], [66, 66], [54, 77], [36, 83], [16, 81], [4, 76], [1.5, 62]], 14);
    both([[14, 31], [34, 28], [52, 27], [63, 35], [70, 49], [52, 46], [32, 40]], 32); // upper part of the chest muscle
    m.bone(B([[MID - 3, 30], [MID + 3, 30], [MID + 2, 60], [MID + 1, 82], [MID - 1, 82], [MID - 2, 60]]), 3);
    BOTH.forEach((s) => m.bone(tube(side(s, COLLARBONE), 3, 2.6), 4));
  },
});
