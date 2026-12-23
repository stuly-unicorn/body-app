// X-ray view of the right thigh from the outer side, front of the body to the right.
// It runs from just below the hip to just above the knee.
import { Canvas, mix, paint, shade } from './pixel.js';
import { W, H, C, B, L, join, done, amount, lerp, layer, skinFill, skinEdge, heat, bruise, bone, strap, fan, tearPoints, wrap } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

// Down the back of the thigh, then up the front. Swollen points are listed by index.
const THIGH = [[19, -24], [18, 0], [18, 22], [20.5, 46], [25, 70], [31, 94], [37, 116], [40, 136], [40, 158], [42, 180],
  [106, 180], [107, 158], [111, 146], [111.5, 136], [109, 126], [112, 112], [118, 94], [123, 70], [126, 46], [126.5, 22], [125, 0], [123, -24]];
const SWOLLEN = { front: { 14: [113, 124], 15: [121, 110], 16: [131, 92], 17: [138, 68], 18: [138, 44], 19: [133, 20] }, back: { 2: [12, 22], 3: [9, 46], 4: [11, 72], 5: [19, 98], 6: [30, 119] } };
const thighShape = (front, back) => B(THIGH.map(([x, y], i) => {
  const [to, k] = SWOLLEN.front[i] ? [SWOLLEN.front[i], front] : [SWOLLEN.back[i], back];
  return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y];
}));

const SHAFT = [[63.5, 18], [67.5, 36], [70, 56], [70.8, 78], [70.4, 100], [69.5, 120]];
const FEMUR = join(
  ...SHAFT.slice(1).map((p, i) => L(SHAFT[i], p, 5.8, 5.8)),
  B([[53, 10], [56.5, 4], [63, 3.5], [68, 7], [69.5, 14], [71.5, 24], [72.5, 36], [63, 38], [59.5, 30], [57, 24], [52.5, 18]]), // outer bump
  B([[64.5, 106], [76, 106], [78, 118], [83, 126], [88.5, 131], [90.5, 140], [88, 150], [80, 160], [64, 160], [54, 154], [51, 145], [53.5, 136], [60, 129], [63.5, 119]]), // flare above the knee
);
const NECK = L([67, 13], [80, -4], 6.5, 8.5);
const KNEECAP = B([[97, 128.5], [102, 127.5], [106, 131.5], [107.5, 138], [105, 145.5], [100, 149.5], [96.5, 145], [95, 137]]);
const SIDE_BAND = [[64, 9], [71, 24], [76, 44], [79, 66], [80, 90], [79.5, 112], [78, 134], [78, 158]];
// The hip muscle that pulls on the side band. It never tears.
const HIP_MUSCLE = { a: [[83, -14], [79, 4], [75, 22], [74, 38]], b: [[102, -14], [99, 6], [89, 26], [77, 42]], tendon: 0.86, strands: 5 };

// The four muscles that tear, healed one at a time during steps 7-18. Each tears at its own height.
const MUSCLES = [
  { a: [[100, -14], [104, 16], [106.5, 46], [106, 76], [103, 100], [99, 128]], b: [[121, -14], [123, 16], [122.5, 46], [119, 76], [112, 102], [104, 128]], tear: 0.31, tendon: 0.8, strands: 5 }, // long front
  { a: [[70, 18], [77, 40], [80, 64], [81, 90], [85, 114], [95, 131]], b: [[82, 8], [100, 28], [105, 56], [104.5, 82], [101, 108], [99, 130]], tear: 0.75, tendon: 0.9, strands: 7 }, // outer front
  { a: [[40, -14], [41, 16], [43, 46], [45, 76], [47.5, 104], [49.5, 130], [50, 162]], b: [[53.5, -14], [54, 16], [60, 46], [63.5, 76], [61.5, 104], [54.5, 130], [54, 162]], tear: 0.33, tendon: 0.76, strands: 5 }, // outer back
  { a: [[22, -14], [21, 16], [23.5, 46], [28, 76], [35, 104], [42.5, 130], [44, 162]], b: [[39, -14], [40, 16], [42, 46], [44, 76], [46.5, 104], [48, 130], [48, 162]], tear: 0.67, tendon: 0.79, strands: 5 }, // inner back
];

// ---- things that heal -----------------------------------------------------

const SORE = [
  { kind: 'heat', x: 94, y: 30, r: 24 }, { kind: 'bruise', x: 40, y: 112, rx: 17, ry: 18 },
  { kind: 'heat', x: 38, y: 34, r: 23 }, { kind: 'bruise', x: 106, y: 98, rx: 17, ry: 17 },
  { kind: 'swell', side: 'front', x: 118, y: 64, r: 26 }, { kind: 'swell', side: 'back', x: 26, y: 70, r: 26 },
];
// Tight lumps, smoothed out one per step during steps 19-22. tilt = direction of the fibers in degrees.
const KNOTS = [
  { x: 110, y: 91, r: 6.4, long: 12, tilt: 104 }, { x: 92, y: 40, r: 8, long: 14, tilt: 80 },
  { x: 54.5, y: 101, r: 7, long: 13, tilt: 90 }, { x: 32, y: 34, r: 8, long: 14, tilt: 86 },
];
const WRAPS = [ // [from, to, step that removes it]
  [[8, 66], [142, 58], 24], [[8, 73], [142, 65], 24], [[8, 80], [142, 72], 23],
];

const DARK = [C.muscle[0], mix(C.muscle[0], C.muscle[1], 0.35), mix(C.muscle[0], C.muscle[1], 0.8), mix(C.muscle[1], C.muscle[2], 0.35), mix(C.muscle[2], C.muscle[3], 0.4)];

// A bunched lump of fibers. tight 1 = hard and swollen, 0 = gone. The fibers in it straighten as it lets go.
function knot(canvas, { x: cx, y: cy, r, long, tilt }, tight) {
  if (tight <= 0) return;
  const a = (tilt * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), wide = r * (0.5 + 0.5 * tight), tails = long * 1.5;
  for (let y = Math.floor(cy - tails); y <= cy + tails; y++) for (let x = Math.floor(cx - tails); x <= cx + tails; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, run = dx * ux + dy * uy, across = dx * uy - dy * ux, far = Math.abs(run) / tails;
    if (far >= 1 || canvas.get(x, y) < 0) continue;
    const half = wide * (0.2 + 0.8 * Math.exp(-(Math.abs(run / (long * 0.66)) ** 3))) * (1 - far ** 4), u = across / half; // round belly, thin tails
    if (Math.abs(across) > half + 1) continue;
    const hold = Math.min(1, tight * 1.15) * (far > 0.7 ? 1 - (far - 0.7) / 0.3 : 1);
    if (Math.abs(across) > half) { canvas.blend(x, y, DARK[0], hold); continue; }
    const squeeze = tight * Math.exp(-((run / (long * 0.6)) ** 2)), strand = (u + 1) * 2 + 0.32 * squeeze * Math.sin(run * 0.62 + 1), line = strand % 1 < 0.27 && u > -0.8;
    const light = -u - run / long * 0.6, tone = line ? 1 : light > 0.55 ? 4 : light > -0.25 ? 3 : 2;
    canvas.blend(x, y, DARK[tone], hold);
  }
}

// ---- the picture -------------------------------------------------------------

// Same look as wrap(), but remembers the shape of each full turn, because the bandage is still in most frames.
const turns = new Map();
function bandage(canvas, skin, step) {
  const near = skin.grow(1), rim = near.grow(1);
  for (const [a, b, gone] of WRAPS) {
    const keep = 1 - amount(step, gone);
    if (keep < 1) { wrap(canvas, skin, a, b, 3.6, keep); continue; }
    if (!turns.has(a)) { const m = L(a, b, 3.6), s = shade(m, { round: 3.6, levels: 4 }), px = []; m.each((x, y) => px.push([x, y, s[y * W + x]])); turns.set(a, { m, px }); }
    const { m, px } = turns.get(a), on = px.filter(([x, y]) => near.has(x, y));
    for (const [x, y] of on) for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (rim.has(i, j) && !(m.has(i, j) && near.has(i, j))) canvas.set(i, j, C.gauze[0]);
    for (const [x, y, tone] of on) {
      const under = canvas.get(x, y);
      canvas.set(x, y, mix(under < 0 ? C.flesh : under, C.gauze[Math.max(1, 1 + tone - ((x + y * 2) % 5 === 0 ? 1 : 0))], 0.86));
    }
  }
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const swell = (side) => sore.find((s) => s.side === side)?.k ?? 0, front = swell('front'), back = swell('back');
  const skin = thighShape(front, back), gray = 0.35 * (1 - amount(step, 24));
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), blue = sore.filter((s) => s.kind === 'bruise');

  // 1. Soft tissue, puffed out while it is still swollen.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, blue);

  // 2. The neck of the thigh bone, then the muscles. Heat and bruises sit in the muscle, so they are drawn over it too.
  canvas.draw(layer('thighs-neck', (c) => paint(c, NECK, [C.bone[0], C.bone[1], C.bone[1], C.bone[2], C.bone[3]], { round: 6 })), 0, 0);
  for (const i of [3, 2, 0, 1]) fan(canvas, MUSCLES[i], done(step, 7 + i * 3, 9 + i * 3), i + 1, { dull: gray });
  fan(canvas, HIP_MUSCLE, 3, 8, { dull: gray });
  heat(canvas, skin, hot, 0.45);
  bruise(canvas, skin, blue.map((s) => ({ ...s, k: s.k * 0.7 })));
  KNOTS.forEach((k, i) => knot(canvas, k, 1 - amount(step, 19 + i)));

  // 3. Thigh bone, kneecap and side band.
  canvas.draw(layer('thighs-bones', (c) => {
    bone(c, FEMUR, 6);
    bone(c, KNEECAP, 5);
    strap(c, SIDE_BAND, 1.7, C.tendon, 4);
  }), 0, 0);

  // 4. Heat glaring over the top, then the outline.
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => y > 8 && y < 122 && (x > 75 ? front : back) > 0.1);

  // 5. Thigh wrap: comes loose at step 23, gone at step 24.
  bandage(canvas, skin, step);
  const hang = amount(step, 23) * (1 - amount(step, 24));
  if (hang > 0.15) { // the loose end hangs from wherever the last turn now stops
    const [[ax, ay], [bx, by]] = WRAPS[1], t = Math.min(1 - amount(step, 24), 0.875), x = lerp(ax, bx, t), y = lerp(ay, by, t);
    strap(canvas, [[x - 1, y], [x + 7 * hang, y + 5], [x + 5 * hang, y + 6 + 13 * hang], [x + 11 * hang, y + 8 + 25 * hang]], 2.4, C.gauze, 9);
  }
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 6], [s.x + 8, s.y - 6]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(MUSCLES[Math.floor((step - 7) / 3)]) };
  if (step <= 22) { const { x, y } = KNOTS[step - 19]; return { kind: 'move', points: [[x, y - 7], [x, y], [x, y + 7]] }; }
  if (step === 23) return { kind: 'free', points: [[34, 78], [70, 76], [106, 74]] };
  return { kind: 'color', points: [[32, 60], [52, 60], [92, 60], [113, 50]] };
}
