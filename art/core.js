// X-ray view of the core from the front: lower ribs, spine, tops of the hip bones, the six-pack and the side muscles.
// Points are written as [distance from the middle, y] and placed on either side with side().
import { Canvas, Mask, paint, curve, line, mix, noise } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, done, amount, lerp, layer, mixRamp, dull, skinFill, skinEdge, heat, bruise, bone, fan, tearPoints, wrap } from './tissue.js';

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

// Half of the body outline, ribs to hips. Swelling pushes some points outward.
const HALF = [[62, -30], [62, 0], [61, 22], [58.5, 44], [55.5, 64], [55, 80], [58, 96], [63, 112], [66, 130], [67, 150], [67, 180]];
const PUFFED = {
  waist: { 3: [62, 42], 4: [65.5, 62], 5: [66.5, 80], 6: [65.5, 96], 7: [65, 112] },
  ribs: { 1: [65, 2], 2: [69, 20], 3: [68.5, 42], 4: [63, 62], 5: [57, 80] },
};
const half = (s, puffed, k) => side(s, HALF.map(([d, y], i) => (puffed[i] ? [lerp(d, puffed[i][0], k), lerp(y, puffed[i][1], k)] : [d, y])));
const bodyShape = (waist, ribs) => B([...half(1, PUFFED.waist, waist), ...half(-1, PUFFED.ribs, ribs).reverse()]);

// Ribs 6-10: bone from the back edge round to the front, then cartilage up to the breastbone or the rib above.
const RIBS = [
  [[[54, -16], [56, -6], [50, 4], [36, 8]], [[36, 8], [22, 2], [8, -10]]],
  [[[55, -4], [57.5, 8], [53, 19], [40, 24]], [[40, 24], [28, 18], [16, 6], [6, -4]]],
  [[[55, 11], [57.5, 23], [54, 34], [44, 39]], [[44, 39], [35, 35], [25, 21]]],
  [[[54, 26], [56.5, 37], [54, 47], [47, 52]], [[47, 52], [40, 49], [33, 37]]],
  [[[52, 41], [54, 50], [52.5, 58], [49, 63]], [[49, 63], [44, 60], [39, 51]]],
];
const FLOATING_RIB = [[10, 38], [24, 46], [37, 62]]; // the last rib, only its tip shows
const XIPHOID = B([[MID - 4.5, -8], [MID + 4.5, -8], [MID + 4, 4], [MID + 2, 12], [MID, 15], [MID - 2, 12], [MID - 4, 4]]);
const HIP = [[24, 175], [19, 150], [15.5, 132], [16.5, 120], [24, 109], [36, 102], [48, 103], [57, 110.5], [61.5, 121], [61.5, 132], [57.5, 140], [54.5, 150], [54, 175]];
const HOLLOW = [[27, 175], [23, 150], [20, 134], [21, 123], [28, 113], [37, 107.5], [47, 108.5], [53, 115], [56, 124], [54, 134], [50, 143], [47, 154], [45, 175]]; // inside of the wing
const SACRUM = [[-15, 128], [0, 126.5], [15, 128], [17, 138], [15, 160], [-15, 160], [-17, 138]];

// Side muscle: fibers run down and inward from the ribs to the edge of the six-pack.
const oblique = (s) => ({ a: side(s, [[53, 51], [43, 57], [25, 66]]), b: side(s, [[53.5, 98], [44, 103], [26, 116]]), tear: 0.42, tendon: 0.8, strands: 9 });
// One half of the six-pack, above and below the level of the navel.
const halfAbs = (s, inner, outer, more) => ({ a: side(s, s < 0 ? outer : inner), b: side(s, s < 0 ? inner : outer), tendon: 1.2, strands: 6, ...more });
const upper = (s) => halfAbs(s, [[3, 13], [2, 46], [2, 89]], [[22, 9], [24.5, 46], [24.5, 89]], { tear: 0.49 });
const lower = (s) => halfAbs(s, [[2, 89], [2, 122], [2, 166]], [[24.5, 89], [23.5, 122], [15, 166]], { tear: 0.25 });
const OBLIQUES = [oblique(1), oblique(-1)], ABS = [[upper(-1), upper(1)], [lower(-1), lower(1)]];
const CREASES = [36, 62, 88]; // tendon lines across the six-pack
const NAVEL = 98, NAVEL_DOTS = ['  4433  ', ' 432223 ', '43100123', '42000012', '32100122', ' 322222 ', '  2222  '];

const SEAM = [16, 123], ZIP = [-12, 42, 71, 97, 139]; // where the central gap is, and how far down it is closed after each of steps 19-22
const WRAPS = [ // [from, to, step that removes it]
  [[4, 131], [144, 129], 23], [[4, 138.5], [144, 136.5], 24], [[4, 146], [144, 144], 24],
];

const SORE = [
  { kind: 'heat', x: 108, y: 26, r: 21 }, { kind: 'bruise', x: 34, y: 100, rx: 21, ry: 18 },
  { kind: 'heat', x: 58, y: 66, r: 22 }, { kind: 'bruise', x: 104, y: 110, rx: 20, ry: 13 },
  { kind: 'swell', x: 128, y: 80, r: 25 }, { kind: 'swell', x: 18, y: 30, r: 23 },
];

// ---- drawing helpers ---------------------------------------------------

const far = (colors, t) => mixRamp(colors, colors.map(() => C.flesh), t); // bones deep behind the rest
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

// Half the width of the central gap at height y. closed 0..4 zips it shut from top to bottom.
function gapAt(y, closed) {
  const [top, end] = SEAM, open = 7.6 * smooth((y - top + 12) / 22) * smooth((end + 16 - y) / 30);
  const n = Math.min(3, Math.floor(closed)), zip = lerp(ZIP[n], ZIP[n + 1], closed - n);
  return open * smooth((y - zip) / 14);
}

function backBones(c) {
  for (const s of BOTH) paint(c, tube(side(s, FLOATING_RIB), 2.8, 2), far(C.bone, 0.6), { round: 3 });
  bone(c, B(SACRUM.map(([d, y]) => [MID + d, y])), 6);
  for (let i = 0; i < 8; i++) { // spine
    const y = -8 + i * 16.8, w = 9 + i * 0.35;
    for (const s of BOTH) paint(c, L([MID + s * 8, y + 5], [MID + s * (i > 2 ? 18 : 13), y + 4], 2.2, 1.6), far(C.bone, 0.3), { round: 3 });
    bone(c, B([[MID - w, y], [MID, y + 0.8], [MID + w, y], [MID + w - 1.6, y + 6.5], [MID + w, y + 13], [MID, y + 12.4], [MID - w, y + 13], [MID - w + 1.6, y + 6.5]]), 5);
    paint(c, B([[MID - w + 1, y + 14.6], [MID + w - 1, y + 14.6], [MID + w - 1, y + 16.2], [MID - w + 1, y + 16.2]]), C.cartilage, { round: 2 });
  }
  for (const s of BOTH) {
    bone(c, B(side(s, HIP)), 5);
    const hollow = B(side(s, HOLLOW)), deep = hollow.shrink(2), deeper = hollow.shrink(6);
    hollow.each((x, y) => { if (deep.has(x, y) || (x + y) % 2) c.set(x, y, mix(C.bone[3], C.bone[2], 0.6)); });
    deep.each((x, y) => { if (deeper.has(x, y) || (x + y) % 2) c.set(x, y, C.bone[2]); });
  }
}
function frontBones(c) {
  for (const s of BOTH) {
    for (const [b, k] of [...RIBS].reverse()) {
      paint(c, tube(side(s, k), 3), C.cartilage, { round: 3.6 });
      bone(c, tube(side(s, b), 3.1, 3.6), 4.2);
    }
  }
  bone(c, XIPHOID, 4.5);
}

// The six-pack is drawn closed, then each row slides outward by the width of the gap.
const ROWS = [8, ...CREASES, 190];
function abs(canvas, step, gray) {
  const c = new Canvas(W, H), p = [done(step, 13, 15), done(step, 16, 18)], closed = done(step, 19, 22);
  const red = dull(C.muscle, gray), pale = dull(C.tendon, gray * 0.6);
  ABS.forEach((pair, i) => pair.forEach((m, j) => fan(c, m, p[i], 3 + i * 2 + j, { dull: gray })));

  // Round every block off: light on its top, shadow at its foot, corners cut, a thin tendon line in between.
  for (const s of BOTH) for (let y = 10; y < H; y++) for (let d = 1; d < 26; d++) {
    const x = s < 0 ? MID - d : MID + d - 1, wave = Math.round(Math.sin(d / 3.2 + s) * 0.9 - d * 0.07);
    if (c.get(x, y) < 0) continue;
    const row = ROWS.findIndex((r, i) => y >= r + wave && y < (ROWS[i + 1] ?? 999) + wave), up = y - ROWS[row] - wave, down = ROWS[row + 1] + wave - 1 - y;
    const wide = y < 89 ? 24.5 : 24.5 - Math.max(0, y - 112) * 0.17, rim = Math.min(d - 2, wide - d), first = row === 0;
    const near = Math.min(first ? 99 : up - 1, down);
    if (!first && up === 0) { c.set(x, y, pale[noise(d, row, 4) > 0.4 ? 3 : 2]); continue; }
    if (near === 0 || near + rim < 2.5) { c.set(x, y, red[0]); continue; }
    if (near + rim < 4.5 || down < 3) c.blend(x, y, red[1], 0.6);
    else if (!first && up < 5 && rim > 3) c.blend(x, y, red[4], up < 4 ? 0.5 : 0.25);
  }

  for (let y = 9; y < 19; y++) for (let x = 48; x < 100; x++) // pale roots on the ribs
    if (c.get(x, y) >= 0 && c.get(x, y - 1) >= 0 && y < 14.5 + noise(x >> 1, 3, 2) * 3) c.set(x, y, pale[noise(x, 5, 1) > 0.5 ? 3 : 2]);

  // Slide the halves apart. The inner edges are raw while the gap is open.
  for (let y = 0; y < H; y++) {
    const open = gapAt(y, closed), g = Math.round(open), raw = Math.min(1, open / 4);
    for (let x = 0; x < W; x++) {
      const v = c.get(x, y), d = x < MID ? MID - x : x - MID + 1;
      if (v < 0) continue;
      const X = x < MID ? x - g : x + g;
      canvas.set(X, y, v);
      if (raw > 0 && d > 1 && d < 4.4 + noise(y >> 1, x < MID ? 1 : 2, 8) * 2.4) canvas.blend(X, y, C.torn[d < 4 ? 3 : 2], raw * 0.8);
    }
  }
  // The seam: a few stretched threads while open, one pale line once closed.
  for (let y = 15; y < H; y++) {
    const open = gapAt(y, closed), g = Math.round(open);
    if (g < 1) { canvas.set(MID - 1, y, pale[4]); canvas.set(MID, y, pale[2]); } else if (y % 9 === 3 && Math.abs(y - NAVEL) > 4) {
      line(MID - g - 1, y - 1, MID + g, y + 1, (x, Y, t) => canvas.set(x, Y + Math.round(Math.sin(t * Math.PI) * 1.2), pale[t > 0.3 && t < 0.7 ? 3 : 2]));
    }
  }
  if (gapAt(NAVEL, closed) < 1) NAVEL_DOTS.forEach((row, j) => [...row].forEach((k, i) => { if (k !== ' ') canvas.set(MID - 4 + i, NAVEL - 3 + j, pale[k]); }));
}

// ---- the picture -------------------------------------------------------

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const waist = 1 - amount(step, 5), ribs = 1 - amount(step, 6), skin = bodyShape(waist, ribs);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), bruises = sore.filter((s) => s.kind === 'bruise');
  const weak = 0.38 * (1 - done(step, 23, 24) / 2);

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, bruises);
  canvas.draw(layer('core-back', backBones), 0, 0);
  OBLIQUES.forEach((m, i) => fan(canvas, m, done(step, 7 + i * 3, 9 + i * 3), i + 1, { dull: weak }));
  canvas.draw(layer('core-front', frontBones), 0, 0); // the side muscles start under the ribs
  abs(canvas, step, weak);
  bruise(canvas, skin, bruises.map((s) => ({ ...s, k: s.k * 0.55 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (waist > 0.1 && x > 100 && y > 34 && y < 116) || (ribs > 0.1 && x < 40 && y < 76));
  for (const [a, b, off] of WRAPS) wrap(canvas, skin, a, b, 3.6, 1 - amount(step, off));
  for (const off of [23, 24]) { // the roll the loose turns wind back onto
    const keep = 1 - amount(step, off), turns = WRAPS.filter((w) => w[2] === off), [a, b] = turns[0], c = turns.at(-1);
    if (keep <= 0.04 || keep >= 1) continue;
    const x = lerp(a[0], b[0], keep), y1 = lerp(a[1], b[1], keep) - 1.5, y2 = lerp(c[0][1], c[1][1], keep) + 1.5;
    paint(canvas, L([x - 1, y1], [x - 1, y2], 3), C.gauze, { round: 3.4 });
    line(x + 0.5, y1, x + 0.5, y2, (X, Y) => canvas.set(X, Y, C.gauze[1]));
  }
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 12) return { kind: 'knit', points: tearPoints(OBLIQUES[Math.floor((step - 7) / 3)]) };
  if (step <= 18) return { kind: 'knit', points: ABS[Math.floor((step - 13) / 3)].flatMap(tearPoints) };
  if (step <= 22) { const y = 26 + (step - 19) * 29; return { kind: 'move', points: [[MID, y - 10], [MID, y], [MID, y + 10]] }; }
  if (step === 23) return { kind: 'free', points: [[34, 130], [74, 130], [114, 130]] };
  return { kind: 'color', points: [[54, 50], [94, 50], [34, 92], [114, 92], [74, 138]] };
}

// Shapes other pictures build on, such as the titanium upgrades.
export const shapes = { side, tube, RIBS, HIP, HOLLOW, ABS, OBLIQUES, CREASES, skin: () => bodyShape(0, 0) };

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => bodyShape(1 - amount(step, 5), 1 - amount(step, 6)),
  dress(c, step) { const skin = bodyShape(1 - amount(step, 5), 1 - amount(step, 6)); for (const [a, b, off] of WRAPS) wrap(c, skin, a, b, 3.6, 1 - amount(step, off)); },
  muscles(c, m) {
    const both = (pts, angle, look) => BOTH.forEach((s) => m.flesh(B(side(s, pts)), s > 0 ? angle : 180 - angle, look));
    both([[16, 96], [54, 96], [64, 124], [48, 142], [22, 180], [2, 180]], 40, m.deep);
    both([[66, 120], [76, 180], [30, 180], [40, 154], [52, 136]], 66);
    both([[26, 14], [40, 4], [58, 14], [60, 40], [56, 62], [54, 82], [58, 98], [63, 116], [52, 118], [38, 114], [26, 124], [25, 90], [25, 50]], 124);
    for (let i = 0; i < 4; i++) both([[34 + i * 3.4, -14 + i * 15], [52 + i, -24 + i * 15], [64, -18 + i * 15], [58, -5 + i * 15], [42 + i * 3, 0 + i * 15]], 150); // the finger-like muscles over the ribs
    for (const [y0, y1, w] of [[-26, 34, 23], [37, 60, 24], [63, 86, 24]]) both([[1.5, y0], [w - 2, y0], [w, (y0 + y1) / 2], [w - 2, y1], [1.5, y1]], 90);
    both([[1.5, 89], [22, 89], [23.5, 108], [21, 132], [14, 158], [6, 180], [1.5, 180]], 88);
    BOTH.forEach((s) => m.tendon(side(s, [[66, 116], [52, 128], [36, 146], [22, 168]]), 1.6, 4, m.pale)); // the fold of the groin
    for (const [y, r] of [[NAVEL, 3.2]]) { m.bone(B([[MID - r, y - r], [MID + r, y - r], [MID + r, y + r], [MID - r, y + r]]), 2); c.set(MID, y, m.colors[0]); c.set(MID - 1, y, m.colors[0]); c.set(MID, y + 1, m.colors[0]); }
  },
});
