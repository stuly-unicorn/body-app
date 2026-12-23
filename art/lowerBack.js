// X-ray view of the lower back from the side, facing right: lowest ribs at the top, pelvis at the bottom.
// The sacrum never moves. Each disc that plumps up lifts every bone above it.
import { Canvas, fill, paint, mix } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, join, done, amount, mixRamp, dull, layer, skinFill, skinEdge, heat, bruise, bone, muscle, strap, band, fan, tearPoints, wrap } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

const BACK = [[12, -20], [12, 4], [13, 26], [16, 50], [17, 72], [16, 94], [12, 116], [8, 136], [6, 170]];
const FRONT = [[134, 170], [138, 140], [141, 112], [140, 84], [137, 56], [136, 28], [138, 4], [139, -20]];
// How far each swelling pushes the back outline out, point by point.
const PUFF = [[0, 1, 6, 12, 8, 2, 0, 0, 0], [0, 0, 0, 1, 7, 13, 9, 3, 0]];
const bodyShape = (upper, lower) => B([...BACK.map(([x, y], i) => [x - PUFF[0][i] * upper - PUFF[1][i] * lower, y]), ...FRONT]);

// Vertebrae from the top down: center, tilt in degrees (front end up is negative), and which way the rear spike points.
const SPINE = [
  { name: 'T11', at: [66, -23], tilt: -17, spike: 30, len: 20 },
  { name: 'T12', at: [72, -1.5], tilt: -15, spike: 22, len: 19 },
  { name: 'L1', at: [77.6, 20.5], tilt: -12, spike: 13, len: 20 },
  { name: 'L2', at: [81.7, 42.8], tilt: -7, spike: 9, len: 21 },
  { name: 'L3', at: [83.4, 65.4], tilt: -1, spike: 6, len: 21 },
  { name: 'L4', at: [82, 88], tilt: 8, spike: 3, len: 20 },
  { name: 'L5', at: [76.6, 109.8], tilt: 20, spike: 0, len: 15 },
];
const SACRUM = { at: [69.5, 122.5], tilt: 37 };
const turn = ([cx, cy], deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return ([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]; };
const place = (v, pts) => pts.map(turn(v.at, v.tilt));

const DROP = 3;                               // how much lower the bones sit per squashed disc
const SAG = 4 * DROP;                         // all four squashed
const DISCS = [6, 5, 4, 3];                   // disc under SPINE[i], healed in this order during steps 19-22
const dropOf = (i, squash) => DISCS.reduce((n, d, k) => n + (d >= i ? squash[k] * DROP : 0), 0);

const down = (pts) => pts.map(([x, y]) => [x, y + SAG]); // bones are painted in their lowest place, then lifted
const spikeBase = (v) => turn(v.at, v.tilt)([-21, 1]);
const spikeTip = (v, x = 0, y = 0) => turn(spikeBase(v), -v.spike)([-v.len + x, y]);
function paintArch(c, v, solid = bone) { // the rear half: joints and spike
  const p = (...pts) => down(place(v, pts)), s = turn(spikeBase(v), -v.spike), n = v.len;
  solid(c, B(down([[3, -5], [-6, -4.2], [-n + 5, -5], [-n + 0.5, -4.6], [-n - 1, 1], [-n - 0.5, 6.6], [-n + 5, 7.4], [-7, 5], [3, 5]].map(s))), 4.5);
  solid(c, join(L(...p([-11, -3.5], [-19, -3]), 3.1, 3.4), L(...p([-18.5, -4], [-18.5, -11]), 3.1, 2.4), L(...p([-21, 1], [-23.5, 10]), 3.2, 2.5)), 3.5);
}
function paintBlock(c, v, solid = bone) { // the front half: a block with a slim waist
  solid(c, B(down(place(v, [[-12, -8], [-5, -7.6], [5, -7.6], [12, -8], [13, -6], [11.2, 0], [13, 6], [12, 8], [5, 7.6], [-5, 7.6], [-12, 8], [-12.8, 6], [-11.2, 0], [-12.8, -6]]))), 5);
}
const sacrum = B(place(SACRUM, [[-12, 0], [0, 0.6], [13, 0], [13.6, 3], [9.5, 11], [6, 22], [4, 34], [3, 50], [-14, 50], [-19, 36], [-20, 24], [-22, 12], [-17, 5]]));
// The far wing of the pelvis and the far ribs sit deeper in the body, so they are dimmer.
const farWing = B([[48, 122], [60, 107], [78, 98], [98, 96], [116, 101], [128, 111], [132, 121], [128, 128], [122, 133], [121, 143], [126, 164], [60, 190], [20, 170], [34, 140]]);
const FAR = [C.bone[0], mix(C.bone[0], C.bone[1], 0.6), C.bone[1], mix(C.bone[1], C.bone[2], 0.5), C.bone[2]];
const RIBS = [[[84, -14], [100, 0], [109, 14], [113, 25]], [[104, -16], [119, -2], [127, 14], [128.5, 27]]];
const WALL = [[132.5, -10], [130.5, 26], [131.5, 56], [134.5, 84], [135, 112], [131.5, 160]];

// ---- soft tissue ---------------------------------------------------------

const LONG_UPPER = { a: [[16, -14], [16, 8], [17, 30], [20, 54], [21.5, 76], [20, 98], [16, 122], [12, 156]], b: [[41, -14], [40, 8], [38, 30], [34, 54], [29.5, 76], [24, 98], [19.5, 122], [16, 156]], tear: 0.25, tendon: 0.56, strands: 8 };
const LONG_LOWER = { a: [[18, 156], [21, 132], [25, 112], [29, 92], [34, 72], [37, 50]], b: [[42, 156], [46, 132], [43, 112], [40, 92], [39.5, 72], [39, 50]], tear: 0.42, tendon: 0.88, strands: 7 };
const PSOAS = { a: [[91, 14], [94, 40], [97, 66], [98, 92], [102, 118], [110, 160]], b: [[95, 12], [106, 36], [112.5, 64], [115, 92], [117.5, 120], [123, 160]], tear: 0.26, tendon: 2, strands: 7 };
// The long ligament that ties the tips of the spikes together, and the short ones between them that never tear.
const tipAt = (i, x, y, drop) => { const [X, Y] = spikeTip(SPINE[i], x, y); return [X, Y + drop[i]]; };
const LINK = (drop) => ({ from: tipAt(3, 1.5, -4, drop), to: tipAt(6, 1.5, 5, drop), r: 2.7 });

const SORE = [
  { kind: 'heat', x: 27, y: 34, r: 21 }, { kind: 'bruise', x: 122, y: 102, rx: 14, ry: 18 },
  { kind: 'heat', x: 34, y: 112, r: 22 }, { kind: 'bruise', x: 24, y: 134, rx: 16, ry: 13 },
  { kind: 'swell', x: 20, y: 52, r: 24 }, { kind: 'swell', x: 18, y: 94, r: 24 },
];

// Turns of the belt: three at the back, three at the front, each listed from the outside in.
const BELT = [
  [[0, 65], [29, 67]], [[0, 72], [29, 74]], [[0, 79], [29, 81]],
  [[148, 75], [119, 73]], [[148, 82], [119, 80]], [[148, 89], [119, 87]],
];

const HOT_DISC = mixRamp(C.cartilage, C.torn, 0.85);
function disc(canvas, i, drop, squash, colors = mixRamp(C.cartilage, HOT_DISC, squash)) {
  const top = SPINE[i], low = SPINE[i + 1] ?? SACRUM, put = (v, dy, pts) => place(v, pts).map(([x, y]) => [x, y + dy]);
  const e = SPINE[i + 1] ? -8 : 0, back = 1.2 + 5.5 * squash, front = 1.2 + 2.6 * squash;
  const [tb, tf] = put(top, drop[i], [[-12, 7.4], [12, 7.4]]), [lb, lf] = put(low, drop[i + 1] ?? 0, [[-12, e + 0.6], [12, e + 0.6]]);
  const mid = (a, b, out) => [(a[0] + b[0]) / 2 + out, (a[1] + b[1]) / 2];
  paint(canvas, B([tb, tf, mid(tf, lf, front), lf, lb, mid(tb, lb, -back)]), colors, { round: 3.5 });
}

const ghostBelt = fill(W, H, [[24, 63], [24, 84], [123, 91], [123, 70]]); // the see-through part between them, behind the bones
const PULL = [0, 0.3, 0.6, 0, 0.3, 0.6]; // when each turn lets go
const whole = (...n) => n.every(Number.isInteger);
// Draws through a remembered layer while nothing in it is changing, and directly while it is.
const rest = (canvas, key, still, drawIt) => (still ? canvas.draw(layer(`lowerBack-${key}`, drawIt), 0, 0) : drawIt(canvas));

function paintWing(c) {
  paint(c, farWing, FAR, { round: 5 });
  let m = farWing.shrink(4);
  [[FAR[2], 5], [mix(FAR[2], FAR[3], 0.4), 7], [mix(FAR[2], FAR[3], 0.8), 0]].forEach(([color, wide]) => { // a raised rim around a hollow face
    const inner = m.shrink(wide), dither = m.shrink(Math.max(0, wide - 2)).minus(inner);
    m.each((x, y) => c.set(x, y, color));
    if (wide) dither.each((x, y) => { if ((x + y) % 2) c.set(x, y, mix(FAR[2], FAR[3], 0.4)); });
    m = inner;
  });
}
function paintRibs(c) {
  for (const r of RIBS) { const [a, b, d, e] = down(r); paint(c, join(L(a, b, 3, 3), L(b, d, 3, 2.8), L(d, e, 2.8, 2.2)), FAR, { round: 3 }); }
}

// The same, but always painted on its own sheet, for things that would otherwise pick up the color beneath.
const alone = (canvas, key, still, drawIt) => { if (still) return rest(canvas, key, still, drawIt); const c = new Canvas(W, H); drawIt(c); canvas.draw(c, 0, 0); };

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })), upper = sore[4].k, lower = sore[5].k, skin = bodyShape(upper, lower);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), bruises = sore.filter((s) => s.kind === 'bruise');
  const squash = [19, 20, 21, 22].map((n) => 1 - amount(step, n)), drop = SPINE.map((_, i) => Math.round(dropOf(i, squash)));
  const color = amount(step, 24), gray = 0.35 * (1 - color), knit = (n) => done(step, 7 + n * 3, 9 + n * 3);

  // 1. Soft tissue, then the parts deep in the body: far pelvis wing, far ribs, abdominal wall.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, bruises);
  canvas.draw(layer('lowerBack-wing', paintWing), 0, 0);
  canvas.draw(layer('lowerBack-ribs', paintRibs), 0, drop[1] - SAG);
  const tone = Math.round(color * 8) / 8; // eight shades are enough for a thin faint line
  canvas.draw(layer(`lowerBack-wall-${tone}`, (c) => strap(c, WALL, 2.2, mixRamp(dull(C.muscle, 0.35 * (1 - tone)), Array(5).fill(C.flesh), 0.4), 3)), 0, 0);

  // 2. Muscles, torn at first.
  [[PSOAS, 3, 4], [LONG_LOWER, 1, 2], [LONG_UPPER, 0, 1]].forEach(([m, n, seed]) => {
    const p = knit(n);
    rest(canvas, `muscle-${n}-${p}-${color}`, whole(p, color), (c) => fan(c, m, p, seed, { dull: gray }));
  });
  bruise(canvas, skin, bruises.map((s) => ({ ...s, k: s.k * 0.6 })));
  const off = amount(step, 23);
  if (off < 1) ghostBelt.each((x, y) => canvas.blend(x, y, C.gauze[2], (0.24 + 0.1 * ((x + y) % 2)) * (1 - off)));

  // 3. The spine, from the back forward, with the discs under the blocks.
  rest(canvas, `spine-${drop}-${squash}`, whole(...squash), (canvas) => {
    for (let i = 1; i < 6; i++) canvas.draw(layer(`lowerBack-tie-${i}-${drop[i]}-${drop[i + 1]}`, (c) => band(c, { from: tipAt(i, 9, 2, drop), to: tipAt(i + 1, 9, -1, drop), r: 3 }, 3, i)), 0, 0);
    canvas.draw(layer('lowerBack-sacrum', (c) => bone(c, sacrum, 7)), 0, 0);
    SPINE.forEach((v, i) => canvas.draw(layer(`lowerBack-arch-${v.name}`, (c) => paintArch(c, v)), 0, drop[i] - SAG));
    SPINE.forEach((v, i) => {
      const s = squash[DISCS.indexOf(i)] ?? 0;
      rest(canvas, `disc-${i}-${s}-${drop[i]}-${drop[i + 1] ?? 0}`, whole(s), (c) => disc(c, i, drop, s));
    });
    SPINE.forEach((v, i) => canvas.draw(layer(`lowerBack-block-${v.name}`, (c) => paintBlock(c, v)), 0, drop[i] - SAG));
  });
  band(canvas, LINK(drop), knit(2), 5);

  // 4. Heat glaring over the top, then the outline.
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => x < 40 && ((upper > 0.1 && y > 22 && y < 78) || (lower > 0.1 && y > 66 && y < 124)));

  // 5. Support belt, cut away in the middle so the spine shows. It peels off during step 23.
  if (off < 1) alone(canvas, `belt-${upper}-${lower}-${off}`, whole(upper, lower, off), (c) => BELT.forEach(([a, b], i) => wrap(c, skin, a, b, 3.6, 1 - Math.max(0, Math.min(1, off * 1.6 - PULL[i])))));
  if (off > 0.1 && off < 1) strap(canvas, [[128, 86], [120 - 6 * off, 92 + 6 * off], [126 - 8 * off, 102 + 12 * off], [116, 110 + 20 * off]].map(([x, y]) => [x, y + 10 * off]), 2.2, C.gauze, 9);
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 6, s.y + 8], [s.x + 6, s.y - 8]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints([LONG_UPPER, LONG_LOWER, LINK(SPINE.map((_, i) => dropOf(i, [1, 1, 1, 1]))), PSOAS][Math.floor((step - 7) / 3)]) };
  if (step <= 22) { const i = DISCS[step - 19], v = SPINE[i]; return { kind: 'move', points: [-12, 0, 12].map((x) => turn(v.at, v.tilt)([x, 11])) }; }
  if (step === 23) return { kind: 'free', points: BELT.map(([a, b]) => [Math.max(8, Math.min(138, (a[0] + b[0]) / 2)), (a[1] + b[1]) / 2]) };
  return { kind: 'color', points: [[28, 40], [32, 116], [106, 60], [108, 110]] };
}

// What the titanium pictures need, all in its healed place.
const FLAT = SPINE.map(() => 0);
export const shapes = {
  skin: () => bodyShape(0, 0), muscles: { LONG_UPPER, LONG_LOWER, PSOAS }, LINK: LINK(FLAT), SPINE, sacrum, wing: farWing, SAG, paintArch, paintBlock,
  behind(c) { c.draw(layer('lowerBack-wing', paintWing), 0, 0); c.draw(layer('lowerBack-ribs', paintRibs), 0, -SAG); strap(c, WALL, 2.2, mixRamp(C.muscle, Array(5).fill(C.flesh), 0.4), 3); },
  tie: (i) => ({ from: tipAt(i, 9, 2, FLAT), to: tipAt(i + 1, 9, -1, FLAT), r: 3 }),
  disc: (c, i, colors) => disc(c, i, FLAT, 0, colors),
  on: (i, x, y) => turn(SPINE[i].at, SPINE[i].tilt)([x, y]), tip: (i, x, y) => tipAt(i, x, y, FLAT),
};

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => bodyShape(1 - amount(step, 5), 1 - amount(step, 6)),
  dress(c, step) {
    if (step >= 23) return;
    const skin = bodyShape(1 - amount(step, 5), 1 - amount(step, 6));
    ghostBelt.each((x, y) => c.blend(x, y, C.gauze[2], 0.24 + 0.1 * ((x + y) % 2)));
    for (const [a, b] of BELT) wrap(c, skin, a, b, 3.6);
  },
  muscles(c, m) {
    m.flesh(B([[90, 108], [124, 108], [132, 126], [128, 180], [86, 180], [92, 134]]), 96);
    m.flesh(B([[13, 142], [24, 128], [42, 112], [64, 114], [86, 110], [95, 128], [90, 180], [4, 180]]), 36);
    m.flesh(B([[120, -26], [138, -26], [136, 4], [135, 28], [136, 56], [139, 84], [140, 112], [136, 142], [132, 180], [118, 180], [124, 130], [123, 90], [120, 40]]), 90);
    for (const y of [2, 32, 62, 92]) m.tendon([[121, y + 2], [130, y], [139, y + 1]], 1, y);
    m.flesh(B([[84, -26], [118, -26], [121, 10], [121, 50], [124, 84], [122, 104], [100, 99], [76, 103], [56, 112], [42, 106], [36, 76], [48, 42], [64, 12]]), 56);
    m.flesh(B([[28, -26], [88, -26], [72, 2], [54, 32], [42, 62], [35, 88], [30, 60], [30, 20]]), 118);
    m.flesh(B([[13, -26], [32, -26], [33, 30], [34, 68], [33, 96], [26, 122], [13, 142], [13, 116], [18, 94], [19, 72], [18, 50], [15, 26]]), 90);
    m.tendon([[30, 122], [44, 110], [60, 111], [80, 103], [102, 100], [124, 107]], 2.2, 3, m.pale); // top edge of the pelvis
  },
});
