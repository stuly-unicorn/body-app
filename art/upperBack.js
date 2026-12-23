// X-ray view of the upper back from behind, from the base of the neck to below the shoulder blades.
// Steps 1-6 calm it down, 7-18 re-knit four sheets of muscle, 19-23 straighten the slumped spine and shoulders, 24 brings the color back.
import { Canvas, fill, paint, curve, mix, noise } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, O, join, done, amount, lerp, layer, skinFill, skinEdge, heat, bruise, bone, fan, tearPoints } from './tissue.js';

const MID = 74, PITCH = 12.4, LEVELS = Array.from({ length: 14 }, (_, i) => -5 + i * PITCH); // C6 at the top, then C7, T1 ... T12
const flip = (pts) => pts.map(([x, y]) => [2 * MID - x, y]);
const onSide = (side, pts) => (side < 0 ? flip(pts) : pts); // shapes are written for the right half, side -1 mirrors them

// ---- the slump ---------------------------------------------------------------

const BEND = [[126, -9], [94, -11], [62, -10], [28, -8]]; // [height, sideways push], straightened one per step during steps 19-22
const DROOP = 6; // how far the left shoulder hangs, leveled in step 23
const snap = (t) => (t >= 1 ? 1 : t < 0.75 ? 1.14 * (1 - (1 - t / 0.75) ** 2) : 1.14 - 0.14 * ((t - 0.75) / 0.25)); // overshoots a little, then settles
const slumpAt = (step) => ({ bend: BEND.map((_, i) => 1 - snap(amount(step, 19 + i))), droop: DROOP * (1 - snap(amount(step, 23))) });
const push = (s, y) => BEND.reduce((n, [at, by], i) => n + by * s.bend[i] * Math.exp(-(((y - at) / 19) ** 2)), 0);
const lean = (s, y) => (-Math.atan((push(s, y + 2) - push(s, y - 2)) / 4));
const near = (x) => { const t = Math.min(1, Math.max(0, (Math.abs(x - MID) - 12) / 48)); return 1 - t * t * (3 - 2 * t); }; // 1 at the spine, 0 out at the sides
const sway = (s, pts) => pts.map(([x, y]) => [x + push(s, y) * near(x), y]);
const hang = (s, side, pts) => (side < 0 ? pts.map(([x, y]) => [x - s.droop * 0.6, y + s.droop]) : pts);

// ---- skin ----------------------------------------------------------------------

const EDGE = [[97, -30], [97, -4], [100, 7], [109, 15], [124, 22], [142, 29], [160, 37], [175, 70], [175, 185]];
const PUFFY = { 1: [104, -6], 2: [111, 1], 3: [122, 6], 4: [135, 14], 5: [147, 23] };
const edge = (k) => EDGE.map(([x, y], i) => (PUFFY[i] ? [lerp(x, PUFFY[i][0], k), lerp(y, PUFFY[i][1], k)] : [x, y]));
const skinShape = (s, left, right) => B([...edge(right), ...flip(edge(left)).map(([x, y], i) => [x, y + (i > 1 && i < 7 ? s.droop * Math.min(1, (i - 1) / 3) : 0)]).reverse()]);

// ---- bones -----------------------------------------------------------------------

const BLADE = [[109, 32], [115, 29], [123, 33], [135, 38], [152, 42], [152, 58], [142, 69], [133, 84], [124, 99], [118, 105], [113, 102], [110, 87], [108, 68], [107, 50], [107, 39]];
const RIDGE = [[106, 51], [114, 48], [126, 43], [140, 40], [156, 38], [156, 46], [140, 47], [126, 51], [114, 54], [107, 56]];
const rib = (i) => { // the top two are short, the rest wrap around the sides out of frame
  const e = i === 2 ? 0.36 : i === 3 ? 0.6 : 1, y = LEVELS[i];
  return [[8, -1], [16, -2.6], [36 * e, 1], [54 * e, 8], [70 * e, 17], [78 * e, 23]].map(([x, j]) => [MID + x, y + j]);
};
const ARCH = [[-12.4, -3.4], [-9.8, -5], [-6, -2.6], [0, -3.6], [6, -2.6], [9.8, -5], [12.4, -3.4], [11.4, -0.4], [7.4, 0.4], [5.6, 3.6], [0, 3], [-5.6, 3.6], [-7.4, 0.4], [-11.4, -0.4]];
const SPIKE = [[0, -2.8], [1.7, -1.4], [1.9, 2], [1.6, 5], [0, 6.6], [-1.6, 5], [-1.9, 2], [-1.7, -1.4]];
const BODY = [[-7, -4], [7, -4], [6.4, 0], [7, 4], [-7, 4], [-6.4, 0]];
const DISC = [[-7.6, 4.2], [0, 4], [7.6, 4.2], [8, 6.2], [7.6, 8.2], [0, 8.4], [-7.6, 8.2], [-8, 6.2]];

// Paints a small shape on its own little canvas, which is much faster than a full-size mask.
function stamp(canvas, outlines, colors, round, speckle = false, detail = 4) {
  const all = outlines.flat(), x0 = Math.floor(Math.min(...all.map((p) => p[0]))) - 4, y0 = Math.floor(Math.min(...all.map((p) => p[1]))) - 4;
  const w = Math.ceil(Math.max(...all.map((p) => p[0]))) + 4 - x0, h = Math.ceil(Math.max(...all.map((p) => p[1]))) + 4 - y0;
  const m = join(...outlines.map((o) => fill(w, h, detail > 1 ? curve(o.map(([x, y]) => [x - x0, y - y0]), true, detail) : o.map(([x, y]) => [x - x0, y - y0])))), small = new Canvas(w, h);
  paint(small, m, colors, { round });
  if (speckle) m.shrink(2).each((x, y) => { if (noise(x, y, 11) > 0.965) small.blend(x, y, colors[1], 0.45); });
  canvas.draw(small, x0, y0);
}
function tube(pts, r1, r2) { // outline of a curved rod
  const c = curve(pts, false, 3), n = c.length - 1, side = (k) => c.map(([x, y], i) => {
    const [a, b] = [c[Math.max(0, i - 1)], c[Math.min(n, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = lerp(r1, r2, i / n) * k;
    return [x - ((b[1] - a[1]) / l) * r, y + ((b[0] - a[0]) / l) * r];
  });
  return [...side(1), ...side(-1).reverse()];
}

function ribs(canvas, s) { // a little dimmer than the spine, because they lie deeper
  const far = C.bone.map((c) => mix(c, C.flesh, 0.24));
  for (let i = LEVELS.length - 1; i > 1; i--) for (const side of [-1, 1]) stamp(canvas, [tube(sway(s, onSide(side, rib(i))), 2, 2.4)], far, 3, true, 1);
}
function spine(canvas, s) {
  const at = (y, pts) => { const a = lean(s, y), c = Math.cos(a), n = Math.sin(a), x = MID + push(s, y); return pts.map(([i, j]) => [x + i * c - j * n, y + i * n + j * c]); };
  LEVELS.forEach((y) => stamp(canvas, [at(y, DISC)], C.cartilage, 2.5));
  LEVELS.forEach((y) => stamp(canvas, [at(y, BODY)], C.bone, 3));
  LEVELS.forEach((y) => { stamp(canvas, [at(y, ARCH)], C.bone, 3, true); });
  LEVELS.forEach((y) => stamp(canvas, [at(y, SPIKE)], C.bone, 2.4));
}
function blade(canvas, s, side) {
  const flat = B(hang(s, side, onSide(side, BLADE)));
  bone(canvas, flat, 5);
  const ridge = B(hang(s, side, onSide(side, RIDGE)));
  flat.shrink(3).each((x, y) => { // the thin hollow middle of the blade, deepest just under the ridge
    let under = 9; for (let j = 1; j < 9; j++) if (ridge.has(x, y - j)) { under = j; break; }
    canvas.blend(x, y, C.bone[2], 0.7);
    if (under < 4 || (under < 7 && (x + y) % 2)) canvas.blend(x, y, C.bone[1], 0.4);
  });
  const hollow = flat.shrink(7);
  hollow.each((x, y) => { if (!ridge.has(x, y) && (x + y) % 2) canvas.blend(x, y, C.bone[1], 0.28); });
  hollow.shrink(3).each((x, y) => canvas.blend(x, y, C.bone[1], 0.16));
  paint(canvas, ridge, C.bone, { round: 3.5 });
}

// ---- muscles -----------------------------------------------------------------------

const RHOMBOID = { a: [[78, 14], [92, 26], [108, 40]], b: [[78, 60], [93, 71], [107, 75]], strands: 7 };
const LOWER_TRAP = { a: [[78, 80], [93, 70], [112, 52]], b: [[78, 164], [98, 112], [116, 55]], strands: 6 };
const UPPER_TRAP = { a: [[76, -16], [91, -4], [95, 10], [105, 20], [122, 28], [141, 35], [158, 41]], b: [[71, 14], [80, 23], [92, 32], [105, 38], [122, 42], [140, 45], [158, 48]], strands: 5 };
const TORN = [ // healed in this order, three steps each
  { side: -1, shape: RHOMBOID, tear: 0.528, tendon: 0.86, seed: 1 },
  { side: 1, shape: RHOMBOID, tear: 0.52, tendon: 0.86, seed: 4 },
  { side: -1, shape: LOWER_TRAP, tear: 0.55, tendon: 0.84, seed: 7 },
  { side: 1, shape: LOWER_TRAP, tear: 0.44, tendon: 0.84, seed: 9 },
];
const SHEETS = [...TORN, { side: -1, shape: UPPER_TRAP, tear: 0.5, tendon: 1 }, { side: 1, shape: UPPER_TRAP, tear: 0.5, tendon: 1 }];

const defs = new Map();
// Muscles stay attached: one end follows the spine, the other follows the shoulder blade.
function attached(i, s) {
  const { side, shape, tear, tendon } = SHEETS[i], key = `${i}:${s.bend}:${s.droop}`;
  if (!defs.has(key)) {
    const move = (pts) => sway(s, onSide(side, pts)).map(([x, y], k) => (side < 0 ? [x - s.droop * 0.6 * (k / (pts.length - 1)), y + s.droop * (k / (pts.length - 1))] : [x, y]));
    const def = { a: move(shape.a), b: move(shape.b), tear, tendon, strands: shape.strands };
    if ([...s.bend, s.droop / DROOP].some((n) => n !== 0 && n !== 1)) return def; // on the move: used for one frame, so do not keep it
    defs.set(key, def);
  }
  return defs.get(key);
}
// Lets the bones show through a muscle that lies on top of them.
function seeThrough(canvas, solid, drawIt, inside) {
  const top = new Canvas(W, H); drawIt(top);
  top.data.forEach((c, i) => { if (c >= 0 && (!inside || inside.d[i])) canvas.data[i] = canvas.data[i] < 0 ? c : mix(canvas.data[i], c, solid); });
}

// ---- sore areas, cleared one per step during steps 1-6 -------------------------------

const SORE = [
  { kind: 'heat', x: 36, y: 122, r: 24 }, { kind: 'bruise', x: 114, y: 126, rx: 22, ry: 15 },
  { kind: 'heat', x: 132, y: 92, r: 20 }, { kind: 'bruise', x: 16, y: 88, rx: 17, ry: 17 },
  { kind: 'swell', x: 36, y: 16, r: 22 }, { kind: 'swell', x: 112, y: 14, r: 22 },
];

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H), s = slumpAt(step), still = step <= 18 || step >= 22, key = `upperBack-${step >= 22 ? 'straight' : 'slumped'}`;
  const sore = SORE.map((o, i) => ({ ...o, k: 1 - amount(step, i + 1) })).filter((o) => o.k > 0);
  const left = 1 - amount(step, 5), right = 1 - amount(step, 6), skin = skinShape(s, left, right);
  const hot = sore.filter((o) => o.kind !== 'bruise').map((o) => ({ ...o, k: Math.min(1.25, o.k * pulse) })), blue = sore.filter((o) => o.kind === 'bruise');
  const dull = 0.35 * (1 - amount(step, 24));

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, blue);

  if (still) canvas.draw(layer(`${key}-ribs`, (c) => ribs(c, s)), 0, 0); else ribs(canvas, s);
  for (const side of [-1, 1]) {
    if (side > 0 || step <= 22 || step >= 23) canvas.draw(layer(`upperBack-blade-${side}-${side < 0 && step >= 23}`, (c) => blade(c, s, side)), 0, 0); else blade(canvas, s, side);
  }
  seeThrough(canvas, 0.84, (c) => { for (const i of [0, 1]) fan(c, attached(i, s), done(step, 7 + i * 3, 9 + i * 3), TORN[i].seed, { dull }); });
  seeThrough(canvas, 0.88, (c) => { for (const i of [2, 3]) fan(c, attached(i, s), done(step, 7 + i * 3, 9 + i * 3), TORN[i].seed, { dull }); });
  seeThrough(canvas, 0.96, (c) => { for (const i of [4, 5]) fan(c, attached(i, s), 3, i, { dull }); }, skin.shrink(3));
  if (still) canvas.draw(layer(`${key}-spine`, (c) => spine(c, s)), 0, 0); else spine(canvas, s);

  bruise(canvas, skin, blue.map((o) => ({ ...o, k: o.k * 0.35 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => y < 40 && (x < MID ? left : right) > 0.1);
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const o = SORE[step - 1]; return { kind: 'cool', points: [[o.x, o.y], [o.x - 8, o.y + 4], [o.x + 8, o.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(attached(Math.floor((step - 7) / 3), slumpAt(18))) };
  if (step <= 22) { const y = BEND[step - 19][0]; return { kind: 'move', points: [-12, 0, 12].map((j) => [MID, y + j]) }; }
  if (step === 23) return { kind: 'move', points: [[42, 48], [36, 34], [32, 80]] };
  return { kind: 'color', points: [[56, 40], [92, 40], [58, 90], [90, 90]] };
}

// Shapes other pictures build on, such as the titanium upgrades.
export const shapes = { flip, onSide, LEVELS, BLADE, RIDGE, ARCH, SPIKE, rib, muscles: SHEETS.map((_, i) => attached(i, slumpAt(24))), skin: () => skinShape(slumpAt(24), 0, 0) };

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => skinShape(slumpAt(step), 1 - amount(step, 5), 1 - amount(step, 6)),
  muscles(c, m) {
    const s = slumpAt(m.step), both = (pts, angle, look) => [-1, 1].forEach((k) => m.flesh(B(hang(s, k, onSide(k, pts)).map(([x, y]) => [x + (near(x) > 0.99 && k < 0 ? s.droop * 0.6 : 0), y])), k > 0 ? angle : 180 - angle, look));
    both([[74, 60], [104, 60], [112, 100], [100, 130], [74, 170]], 60, m.deep);
    both([[76, 180], [80, 146], [92, 110], [105, 99], [119, 107], [137, 99], [153, 87], [166, 100], [170, 180]], 142);
    both([[110, 88], [124, 84], [142, 77], [158, 66], [154, 83], [135, 98], [119, 106], [111, 99]], 156);
    both([[109, 62], [126, 54], [146, 49], [164, 50], [158, 65], [140, 77], [122, 84], [110, 87], [105, 74]], 20);
    both([[124, 53], [146, 47], [168, 40], [182, 66], [176, 92], [160, 66], [142, 54]], 40);
    both([[74.5, -30], [92, -30], [94, 4], [105, 17], [123, 26], [145, 35], [160, 43], [144, 49], [125, 53], [109, 61], [99, 81], [91, 106], [82, 140], [74.5, 160]], 26);
    [-1, 1].forEach((k) => m.tendon(hang(s, k, onSide(k, [[108, 58], [124, 51], [144, 46], [160, 42]])), 1.7, 3, m.pale)); // the ridge of the shoulder blade
    for (const y of LEVELS) m.bone(O(MID + push(s, y), y + 1, 2.6, 3.4), 3);
  },
});
