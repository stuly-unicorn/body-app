// X-ray view of the neck from the side, facing right. The head is cropped at the top.
// Steps 1-6 calm it down, 7-18 re-knit four muscles, 19-22 click the vertebrae back into their curve, 23-24 bring the color back.
import { Canvas, fill, paint, curve, line, mix, noise } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, O, join, done, amount, lerp, layer, skinFill, skinEdge, heat, bruise, bone, fan, tearPoints } from './tissue.js';

// ---- skin ----------------------------------------------------------------

const SKIN = [[15, -20], [11, 0], [14, 12], [21, 26], [27, 39], [29, 54], [28, 71], [24, 87], [15, 101], [1, 112], [-14, 120], [-20, 170], [150, 170], [141, 152],
  [127, 139], [113, 129], [105, 119], [101, 106], [100, 92], [102, 80], [101, 68], [106, 58], [119, 53], [132, 50], [139, 44], [141, 36], [139, 27], [141, 14], [141, -20]];
const PUFFY_THROAT = { 16: [111, 121], 17: [111, 108], 18: [112, 93], 19: [114, 80], 20: [112, 68], 21: [114, 59] };
const PUFFY_NAPE = { 3: [17, 26], 4: [18, 39], 5: [18, 57], 6: [14, 74], 7: [10, 90], 8: [5, 101] };
const skinShape = (throat, nape) => B(SKIN.map((p, i) => {
  const [to, k] = PUFFY_THROAT[i] ? [PUFFY_THROAT[i], throat] : PUFFY_NAPE[i] ? [PUFFY_NAPE[i], nape] : [p, 0];
  return [lerp(p[0], to[0], k), lerp(p[1], to[1], k)];
}));

// ---- bones -----------------------------------------------------------------

const SKULL = B([[18, -20], [16, -2], [20, 8], [29, 17], [41, 22], [52, 24], [59, 26], [63, 32], [68, 33], [72, 27], [76, 19], [84, 12], [92, 5], [96, -20]]);
const UPPER_JAW = B([[98, -20], [97, -2], [103, 6], [116, 8.5], [129, 8.5], [133, 3], [133, -20]]);
const JAW = B([[82, -20], [94, -20], [95, -2], [98, 14], [107, 19.5], [120, 20], [131, 20], [134.5, 29], [131, 39], [122, 42], [108, 39.5], [95, 38], [87, 31], [84, 18], [83, 0]]);
const COLLARBONE = join(L([107, 129], [90, 133], 4, 3), L([90, 133], [70, 141], 3, 3.2), L([70, 141], [54, 156], 3.2, 4));

// Each vertebra is a list of outlines around the middle of its body, front to the right.
const body = [[-7, -4.4], [0, -3.8], [7, -4.6], [7.4, 0], [7.4, 4], [0, 3.8], [-7, 4.4]];
const pillar = [[-6, -4], [-10, -5.6], [-13.5, -2], [-14.5, 4], [-11, 5.4], [-6, 2]];
const spike = (len, drop, r = 1.6) => [[-10, -1.6], [-13, -1.4], [-len, drop - r - 0.4], [-len - 1.6, drop], [-len, drop + r + 0.6], [-13, 3], [-10, 3]];
const SPINE = [ // parts, healthy [x, y, turn], out of line [x, y, turn], step that clicks it back
  { parts: [[[4, -3], [8, -3], [9.6, 0], [8, 3], [4, 3], [2, 0]], [[3, -3], [3, 2], [-6, 3.4], [-12, 1.4], [-19, 2.4], [-22, 0], [-19, -3], [-12, -1.6], [-7, -4], [-2, -4.4]]], good: [71, 37, -6], bad: [74, 37, 5], step: 22 },
  { parts: [[[-6, -5], [-3, -6], [-2.6, -13], [0, -15], [2.8, -13], [3, -5.4], [6, -4], [7.4, 4], [0, 3.8], [-7, 4.4]], pillar, spike(19, 4, 2.6)], good: [72.5, 49.5, -8], bad: [68.5, 49.5, 6], step: 22 },
  { parts: [body, pillar, spike(18, 5)], good: [75.5, 61.5, -5], bad: [74, 61.5, -5], step: 21 },
  { parts: [body, pillar, spike(18.5, 5.4)], good: [77.5, 73.5, 0], bad: [67, 73.5, 9], step: 21 },
  { parts: [body, pillar, spike(19.5, 6.4)], good: [77, 85.5, 6], bad: [70.5, 85.5, -1], step: 20 },
  { parts: [body, pillar, spike(23, 8.4)], good: [74, 97.5, 11], bad: [63.5, 97.5, 10], step: 19 },
  { parts: [body, pillar, spike(27, 11, 2)], good: [69, 109, 16], bad: [66.5, 109.5, 2], step: 19 },
  { parts: [body, pillar, spike(27, 14, 2)], good: [62.5, 120.5, 20] },
  { parts: [body, pillar, spike(26, 15, 2)], good: [56, 132, 22] },
  { parts: [body, pillar, spike(26, 15, 2)], good: [50, 143.5, 24] },
];
const place = ([x, y, turn], pts) => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180);
  return pts.map(([i, j]) => [x + i * c - j * s, y + i * s + j * c]);
};
const snap = (t) => (t >= 1 ? 1 : t < 0.75 ? 1.12 * (1 - (1 - t / 0.75) ** 2) : 1.12 - 0.12 * ((t - 0.75) / 0.25)); // overshoots a little, then settles
const poseOf = (v, step) => { const k = v.bad ? snap(amount(step, v.step)) : 1; return v.bad ? v.bad.map((n, i) => lerp(n, v.good[i], k)) : v.good; };

// Paints a small shape on its own little canvas, which is much faster than a full-size mask.
function stamp(canvas, outlines, colors, round, speckle = false) {
  const all = outlines.flat(), x0 = Math.floor(Math.min(...all.map((p) => p[0]))) - 4, y0 = Math.floor(Math.min(...all.map((p) => p[1]))) - 4;
  const w = Math.ceil(Math.max(...all.map((p) => p[0]))) + 4 - x0, h = Math.ceil(Math.max(...all.map((p) => p[1]))) + 4 - y0;
  const m = join(...outlines.map((o) => fill(w, h, curve(o.map(([x, y]) => [x - x0, y - y0]))))), small = new Canvas(w, h);
  paint(small, m, colors, { round });
  if (speckle) m.shrink(2).each((x, y) => { if (noise(x, y, 11) > 0.965) small.blend(x, y, colors[1], 0.45); });
  canvas.draw(small, x0, y0);
}

function spine(canvas, step) {
  const poses = SPINE.map((v) => poseOf(v, step));
  for (let i = 1; i + 1 < SPINE.length; i++) { // discs, squeezed and sheared while the bones are out of line
    const [a, b] = place(poses[i], [[-6.5, 2], [7.6, 2]]), [d, c] = place(poses[i + 1], [[-6.5, -2], [7.6, -2]]);
    stamp(canvas, [[a, b, c, d]], C.cartilage, 2.5);
  }
  SPINE.forEach((v, i) => {
    stamp(canvas, v.parts.map((p) => place(poses[i], p)), C.bone, 3.4, true);
    if (i > 1) for (const [x, y] of place(poses[i], [[-7.4, -2], [-7.8, 0], [-8, 1.6]])) canvas.blend(x, y, C.bone[0], 0.5); // where the body meets the joint
  });
}

// ---- muscles that tear -------------------------------------------------------

const FRONT = {
  good: { a: [[80, 22], [82, 38], [85, 54], [87, 72], [86, 88], [83, 102], [78, 115], [70, 129], [60, 145]], b: [[84, 20], [89, 36], [93.5, 54], [95, 72], [94, 90], [90, 106], [84, 119], [75, 134], [63, 149]] },
  bad: { a: [[80, 22], [82, 38], [85, 54], [83, 72], [80, 88], [78, 102], [75, 115], [69, 129], [60, 145]], b: [[84, 20], [89, 36], [93.5, 54], [91, 72], [88, 90], [86, 106], [81, 119], [74, 134], [63, 149]] },
  tear: 0.23, tendon: 1, strands: 3,
};
const BACK = {
  good: { a: [[37, 20], [41, 38], [43, 54], [44, 72], [42, 90], [36, 106], [24, 124]], b: [[49, 23], [51, 38], [55, 54], [56, 72], [54, 90], [48, 106], [36, 126]] },
  bad: { a: [[37, 20], [38.5, 38], [39, 54], [38.5, 72], [37, 90], [33, 106], [24, 124]], b: [[49, 23], [49, 38], [49, 54], [48.5, 72], [48, 90], [44, 106], [36, 126]] },
  tear: 0.36, tendon: 1, strands: 4,
};
const STRAP = { a: [[62, 29], [70, 43], [79.5, 60], [86.5, 80], [93, 104], [100, 125]], b: [[69, 28], [80, 41], [89, 58], [94.5, 79], [99, 102], [105, 125]], tear: 0.73, tendon: 0.88, strands: 3 };
const NAPE = { a: [[26, 18], [30, 34], [32, 52], [31, 71], [27, 88], [17, 104], [2, 115], [-14, 122], [-40, 150], [-50, 190]], b: [[33, 20], [36.5, 36], [38.5, 54], [38.5, 73], [37, 92], [35, 112], [35, 134], [38, 160], [40, 190]], tear: 0.38, tendon: 1, strands: 7 };

const defs = new Map();
function bent(muscle, t) { // the deep muscles follow the vertebrae
  const key = `${muscle.tear}:${t}`;
  if (!defs.has(key)) {
    const side = (k) => muscle.good[k].map((p, i) => p.map((n, j) => lerp(muscle.bad[k][i][j], n, t))), def = { a: side('a'), b: side('b'), tear: muscle.tear, tendon: muscle.tendon, strands: muscle.strands };
    if ((t * 4) % 1) return def; // on the move: used for one frame, so do not keep it
    defs.set(key, def);
  }
  return defs.get(key);
}
// Lets the bones show through a muscle that lies on top of them.
function seeThrough(canvas, solid, drawIt) {
  const top = new Canvas(W, H); drawIt(top);
  top.data.forEach((c, i) => { if (c >= 0) canvas.data[i] = canvas.data[i] < 0 ? c : mix(canvas.data[i], c, solid); });
}

// ---- sore areas, cleared one per step during steps 1-6 ---------------------------

const SORE = [
  { kind: 'heat', x: 106, y: 57, r: 17 }, { kind: 'bruise', x: 84, y: 121, rx: 17, ry: 12 },
  { kind: 'heat', x: 22, y: 112, r: 21 }, { kind: 'bruise', x: 116, y: 142, rx: 17, ry: 10 },
  { kind: 'swell', x: 102, y: 90, r: 22 }, { kind: 'swell', x: 32, y: 66, r: 26 },
];

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H), straight = done(step, 19, 22) / 4;
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const throat = 1 - amount(step, 5), nape = 1 - amount(step, 6), skin = skinShape(throat, nape);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) }));
  const knit = (i) => done(step, 7 + i * 3, 9 + i * 3), deep = { dull: 0.35 * (1 - amount(step, 23)) }, outer = { dull: 0.35 * (1 - amount(step, 24)) };

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise'));

  fan(canvas, bent(BACK, straight), knit(1), 3, deep);
  fan(canvas, bent(FRONT, straight), knit(0), 1, deep);
  if (step <= 18 || step >= 22) canvas.draw(layer(`neck-spine-${step >= 22}`, (c) => spine(c, step >= 22 ? 24 : 0)), 0, 0);
  else spine(canvas, step);
  fan(canvas, NAPE, knit(3), 8, outer);
  canvas.draw(layer('neck-skull', skull), 0, 0);
  canvas.draw(layer('neck-collarbone', (c) => bone(c, COLLARBONE, 4)), 0, 0);
  seeThrough(canvas, 0.88, (c) => fan(c, STRAP, knit(2), 5, outer));

  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (x > 90 ? throat > 0.1 && y > 56 && y < 126 : nape > 0.1 && y > 26 && y < 112));
  return canvas;
}

function skull(canvas) {
  bone(canvas, SKULL, 10);
  SKULL.shrink(1).each((x, y) => { // darker towards the base, where the skull curves under
    const low = (y + x * 0.12 - 17 + (x < 40 ? (40 - x) * 0.45 : 0)) / 9;
    if (low > 0.5 || (low > 0 && (x + y) % 2)) canvas.blend(x, y, C.bone[2], 0.55);
  });
  const seam = [[52, -2], [50, 2], [53, 5], [49, 8], [52, 11], [48, 14], [50, 18], [47, 21]];
  for (let i = 0; i + 1 < seam.length; i++) line(...seam[i], ...seam[i + 1], (x, y) => canvas.blend(x, y, C.bone[1], 0.7));
  O(75.5, 9.5, 2.6, 3.2).each((x, y) => canvas.set(x, y, C.bone[0])); // ear canal
  for (const [x, y] of [[74, 13], [75, 13], [76, 13], [77, 12]]) canvas.set(x, y, C.bone[4]);
  bone(canvas, UPPER_JAW, 6);
  const tooth = (x, w, y, h, up) => { for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) {
    const rim = i < 0 || i === w, tip = up ? j === h : j < 0;
    if (rim && tip) continue;
    canvas.set(x + i, y + j, C.bone[rim || tip ? 0 : i === 0 ? 4 : 3]);
  } };
  let x = 105;
  for (const w of [5, 5, 4, 3, 3, 3]) { tooth(x, w, 8, 4, true); x += w + 1; }
  x = 104;
  for (const w of [5, 5, 4, 3, 3, 3]) { tooth(x, w, 15, 5, false); x += w + 1; }
  bone(canvas, JAW, 6);
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints([bent(FRONT, 0), bent(BACK, 0), STRAP, NAPE][Math.floor((step - 7) / 3)]) };
  if (step <= 22) return { kind: 'move', points: SPINE.filter((v) => v.step === step).flatMap((v) => place(v.good, [[6, 0], [-14, 2]])) };
  return { kind: 'color', points: step === 23 ? [[88, 62], [90, 86], [48, 64], [48, 84]] : [[74, 50], [91, 92], [35, 60], [30, 96]] };
}

// What the titanium pictures need, all in its healed place.
export const shapes = {
  skin: () => skinShape(0, 0), muscles: { FRONT: bent(FRONT, 1), BACK: bent(BACK, 1), STRAP, NAPE }, SKULL, JAW, COLLARBONE, skull, seeThrough, count: SPINE.length,
  vertebra: (c, i, colors) => stamp(c, SPINE[i].parts.map((p) => place(SPINE[i].good, p)), colors, 3.4, colors === C.bone),
  disc(c, i, colors) { const [a, b] = place(SPINE[i].good, [[-6.5, 2], [7.6, 2]]), [e, d] = place(SPINE[i + 1].good, [[-6.5, -2], [7.6, -2]]); stamp(c, [[a, b, d, e]], colors, 2.5); },
  on: (i, x, y) => place(SPINE[i].good, [[x, y]])[0],
};

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => skinShape(1 - amount(step, 5), 1 - amount(step, 6)),
  muscles(c, m) {
    m.flesh(B([[34, 22], [92, 38], [103, 60], [99, 90], [106, 124], [66, 146], [30, 140], [34, 90]]), 82, m.deep);
    m.flesh(B([[52, 158], [72, 146], [94, 138], [112, 134], [128, 142], [146, 160], [150, 176], [40, 176]]), 24);
    m.flesh(B([[36, 20], [52, 24], [62, 32], [70, 54], [74, 82], [68, 108], [54, 132], [42, 130], [40, 92], [40, 54]]), 78);
    m.flesh(B([[58, 60], [68, 64], [80, 88], [82, 112], [76, 132], [62, 140], [64, 116], [64, 86]]), 74);
    m.flesh(B([[25, 16], [36, 19], [40, 54], [39, 92], [42, 126], [54, 150], [58, 190], [-40, 190], [-14, 121], [2, 113], [17, 102], [26, 87], [30, 70], [30, 52], [28, 34]]), 80);
    m.flesh(B([[92, 40], [105, 44], [101, 58], [99, 74], [97, 92], [100, 108], [107, 122], [101, 124], [94, 104], [91, 82], [92, 62]]), 88);
    m.bone(COLLARBONE, 4);
    m.flesh(B([[58, 27], [71, 26], [84, 42], [93, 62], [98, 90], [106, 122], [107, 128], [99, 128], [90, 106], [81, 82], [71, 60], [62, 43]]), 62);
    skull(c);
    m.flesh(B([[86, -20], [100, -20], [101, 4], [107, 22], [104, 36], [93, 35], [86, 22]]), 74); // jaw muscle
  },
});
