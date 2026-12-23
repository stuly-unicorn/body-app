// X-ray view of the right knee from the outer side, slightly bent, front of the body to the right.
import { Canvas, mix, noise, paint, shade } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, join, done, amount, lerp, mixRamp, layer, skinFill, skinEdge, heat, bruise, bone, strap, band, fan, tearPoints, wrap } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

// Down the back of the leg, then up the front. Swollen points are listed by index.
const LEG = [[12, -24], [15, 0], [20, 22], [27, 44], [33, 62], [35, 78], [29, 94], [21, 110], [14, 128], [11, 148], [8, 178],
  [68, 178], [79, 152], [89, 133], [99, 117], [106, 102], [114, 87], [119, 73], [121, 58], [117, 44], [110, 30], [105, 12], [100, -6], [96, -24]];
const SWOLLEN = { front: { 14: [107, 121], 15: [119, 107], 16: [130, 92], 17: [137, 75], 18: [138, 56], 19: [132, 38], 20: [118, 24] }, back: { 3: [23, 42], 4: [21, 60], 5: [18, 79], 6: [13, 97], 7: [12, 113] } };
const BUMP = { 16: [1, 0], 17: [4, -2], 18: [8, -4], 19: [12, -5], 20: [9, -3], 21: [3, 0] }; // the kneecap pushes the skin out while it is off its track
const legShape = (front, back, off) => B(LEG.map(([x, y], i) => {
  const [to, k] = SWOLLEN.front[i] ? [SWOLLEN.front[i], front] : [SWOLLEN.back[i], back], [bx, by] = BUMP[i] ?? [0, 0], o = off * (1 - front);
  return [lerp(x, to?.[0] ?? x, k) + bx * o, lerp(y, to?.[1] ?? y, k) + by * o];
}));

const FEMUR = join(L([57, -14], [68, 34], 9.5, 9.5), B([[60, 22], [71, 20], [77, 33], [86, 41], [95, 49.5], [98, 63], [93, 73.5], [83, 79.5], [70, 79.5], [58, 75], [50.5, 65], [50.5, 54], [55, 46], [58.5, 36]]));
const TIBIA = join(L([70, 122], [56, 170], 10, 9), B([[51, 91], [62, 90], [74, 91], [86, 92.5], [96, 94.5], [96.5, 99.5], [92, 105], [92.5, 110], [95, 114], [94, 119], [87.5, 124], [81, 132], [64, 131], [61, 120], [56, 110], [51, 101]]));
const FIBULA = join(L([48, 116], [31, 170], 4, 3.8), B([[46, 102], [51, 99.5], [56, 103], [57.5, 110], [54, 118], [50, 124], [43.5, 122], [42, 112]]));
const WINDOW = B([[63, 84], [62.5, 68], [67, 56], [77, 50.5], [87, 53], [92, 63], [91, 76], [84, 86], [73, 88]]).and(FEMUR.shrink(3)); // where the thigh bone is see-through

// Rubbery wedge filling the gap between the bones: thick at both ends, thin in the middle.
const MENISCUS = B([[48, 80], [50, 75.5], [58, 76], [76, 80], [92, 76], [98, 74.5], [101, 80], [100, 90], [96, 93.5], [76, 95], [54, 93], [48.5, 88]]).minus(FEMUR.grow(2)).minus(TIBIA.grow(1));
const SPLIT = 77;

const HAMSTRING = { a: [[17, -14], [22, 12], [31, 40], [40, 70], [44.5, 104]], b: [[45, -14], [47, 12], [47, 40], [46, 70], [49.5, 104]], tendon: 0.56, strands: 6 };
const CALF = { a: [[50, 60], [38, 82], [25, 106], [18, 128], [15, 170]], b: [[56, 72], [49, 94], [43, 116], [37, 138], [27, 170]], tendon: 1.2, strands: 6 };

// The kneecap, around its own middle. off 1 = slid up and out of its groove, 0 = home.
const PATELLA = [[-7, -11], [-1, -14], [5, -11.5], [8, -3], [6.5, 6], [1.5, 13.5], [-3.5, 10], [-7, 1]];
const kneecap = (off) => {
  const a = off * 0.3, cx = 109 + 7 * off, cy = 60 - 9 * off;
  return ([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
};

// Healed one at a time during steps 7-18, three steps each. The last one hangs from the kneecap.
const LIGAMENTS = [
  { from: [61, 56], to: [54, 107], r: 2.8 },  // outer side
  { from: [73, 57], to: [92, 93], r: 2.6 },   // front cross
  { from: [84, 58], to: [62, 91], r: 2.6 },   // back cross
];
const kneecapTendon = (off) => ({ from: kneecap(off)([0, 11.5]), to: [91, 116], r: 3.2 });
// The big front muscle narrows into a tendon that ends on top of the kneecap, so it moves with it.
const quad = (off) => {
  const at = kneecap(off), [x1, y1] = at([-5.5, -11]), [x2, y2] = at([4, -11]);
  return { a: [[72, -14], [77, 8], [87, 27], [x1, y1]], b: [[96, -14], [103, 8], [lerp(109, 111, off), lerp(28, 24, off)], [x2, y2]], tendon: 0.7, strands: 6 };
};
const QUAD_OFF = quad(1), QUAD_HOME = quad(0);

// ---- things that heal -----------------------------------------------------

const SORE = [
  { kind: 'heat', x: 112, y: 92, r: 20 }, { kind: 'bruise', x: 36, y: 46, rx: 15, ry: 17 },
  { kind: 'heat', x: 34, y: 94, r: 20 }, { kind: 'bruise', x: 98, y: 33, rx: 15, ry: 14 },
  { kind: 'swell', side: 'front', x: 122, y: 62, r: 24 }, { kind: 'swell', side: 'back', x: 30, y: 78, r: 24 },
];
const WRAPS = [ // [from, to, step that removes it]
  [[8, 13], [114, -4], 24], [[8, 20], [116, 3], 24], [[10, 27], [118, 10], 23],
  [[8, 122], [108, 142], 23], [[6, 129], [104, 149], 24], [[4, 136], [100, 156], 24],
];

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
  const hang = amount(step, 23) * (1 - amount(step, 24));
  if (hang > 0.15) { // the loose end hangs from wherever the last turn now stops
    const [[ax, ay], [bx, by]] = WRAPS[1], t = Math.min(1 - amount(step, 24), 0.9), x = lerp(ax, bx, t), y = lerp(ay, by, t);
    strap(canvas, [[x - 1, y], [x + 8 * hang, y + 4], [x + 7 * hang, y + 5 + 12 * hang], [x + 13 * hang, y + 7 + 22 * hang]], 2.4, C.gauze, 9);
  }
}

const RAW = C.cartilage.map((c, i) => mix(c, C.torn[Math.min(3, i)], [0.6, 0.35, 0.3, 0.28, 0.3][i])); // cloudy and sore
// open 1 = split in two with the front half pushed out, 0 = closed. sore 1 = raw and red along the split, 0 = clean.
function meniscus(canvas, open, sore) {
  const colors = mixRamp(C.cartilage, RAW, sore), cut = (y) => SPLIT + (noise(y >> 1, 3, 5) - 0.5) * 5, push = Math.round(open * 4);
  const part = (keep) => MENISCUS.map((i) => MENISCUS.d[i] && keep((i % W) - cut(Math.floor(i / W))));
  if (open <= 0) paint(canvas, MENISCUS, colors, { round: 4 });
  else {
    const front = new Canvas(W, H);
    paint(canvas, part((d) => d < -open * 3), colors, { round: 4 });
    paint(front, part((d) => d >= 0), colors, { round: 4 });
    canvas.draw(front, push, 0);
  }
  if (sore > 0) MENISCUS.each((x, y) => {
    const d = x - cut(y);
    if (d < -open * 3 && d > -open * 3 - 2.6) canvas.blend(x, y, C.torn[d > -open * 3 - 1.2 ? 1 : 3], sore);
    if (d >= 0 && d < 2.6) canvas.blend(x + push, y, C.torn[d < 1.2 ? 2 : 3], sore);
  });
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const swell = (side) => sore.find((s) => s.side === side)?.k ?? 0, front = swell('front'), back = swell('back');
  const off = 1 - done(step, 21, 22) / 2, at = kneecap(off), skin = legShape(front, back, off), gray = 0.35 * (1 - amount(step, 24));
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), blue = sore.filter((s) => s.kind === 'bruise');

  // 1. Soft tissue, puffed out while it is still swollen.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, blue);

  // 2. Muscles behind and above the joint. Heat and bruises sit in the muscle, so they are drawn over it too.
  fan(canvas, CALF, 3, 1, { dull: gray });
  fan(canvas, off === 1 ? QUAD_OFF : off === 0 ? QUAD_HOME : quad(off), 3, 2, { dull: gray });
  heat(canvas, skin, hot, 0.45);

  // 3. Bones, with the thigh bone see-through in the middle, and their smooth blue lining.
  canvas.draw(layer('knees-bones', (c) => {
    bone(c, FEMUR, 8);
    const clear = WINDOW.shrink(1), clearest = clear.shrink(1);
    WINDOW.each((x, y) => c.blend(x, y, C.flesh, clearest.has(x, y) ? 0.8 : clear.has(x, y) ? 0.62 : (x + y) % 2 ? 0.45 : 0.15));
    bone(c, TIBIA, 7);
    const lining = (m, keep) => m.grow(1).minus(m).each((x, y) => { if (keep(x, y)) { c.set(x, y, C.cartilage[4]); } });
    FEMUR.edge().each((x, y) => { if (y > 47 && (y > 66 || x > 80)) c.set(x, y, C.cartilage[2]); });
    lining(FEMUR, (x, y) => y > 47 && (y > 66 || x > 80));
    TIBIA.edge().each((x, y) => { if (y < 97) c.set(x, y, C.cartilage[2]); });
    lining(TIBIA, (x, y) => y < 96);
  }), 0, 0);
  meniscus(canvas, 1 - amount(step, 19), 1 - amount(step, 20));

  // 4. Cross ligaments inside the joint, then the lower leg bone and the hamstring that holds on to it.
  band(canvas, LIGAMENTS[2], done(step, 13, 15), 3);
  band(canvas, LIGAMENTS[1], done(step, 10, 12), 2);
  canvas.draw(layer('knees-fibula', (c) => bone(c, FIBULA, 5)), 0, 0);
  fan(canvas, HAMSTRING, 3, 4, { dull: gray });
  bruise(canvas, skin, blue.map((s) => ({ ...s, k: s.k * 0.7 })));
  band(canvas, LIGAMENTS[0], done(step, 7, 9), 1);

  // 5. Kneecap and the tendon below it.
  const cap = B(PATELLA.map(at)), rub = mix(C.cartilage[3], C.torn[3], off); // its back is red while it rubs, pale blue once it glides
  bone(canvas, cap, 6);
  cap.edge().each((x, y) => { const [cx, cy] = at([0, 0]); if (x < cx - 2 && Math.abs(y - cy) < 9) { canvas.set(x, y, rub); canvas.set(x - 1, y, mix(rub, C.bone[0], 0.35)); } });
  band(canvas, kneecapTendon(off), done(step, 16, 18), 5);

  // 6. Heat glaring over the top, then the outline.
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => y > 28 && y < 124 && (x > 75 ? front : back) > 0.1);

  // 7. Knee wrap above and below the joint: comes loose at step 23, gone at step 24.
  bandage(canvas, skin, step);
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 6, s.y + 7], [s.x + 6, s.y - 7]] }; }
  if (step <= 15) return { kind: 'knit', points: tearPoints(LIGAMENTS[Math.floor((step - 7) / 3)]) };
  if (step <= 18) return { kind: 'knit', points: tearPoints(kneecapTendon(1)) };
  if (step <= 20) return { kind: 'move', points: step === 19 ? [[SPLIT - 3, 85], [SPLIT + 3, 85]] : [[56, 85], [SPLIT, 85], [97, 85]] };
  if (step <= 22) return { kind: 'move', points: [[-6, -8], [-7, 0], [-4, 8]].map(kneecap(1 - (step - 20) / 2)) };
  if (step === 23) return { kind: 'free', points: [[40, 22], [80, 16], [40, 128], [70, 134]] };
  return { kind: 'color', points: [[32, 18], [90, 14], [30, 112], [40, 60]] };
}

// ---- the muscle picture, which the scan sweep starts from --------------------------------

const homeAt = (step) => 1 - done(step, 21, 22) / 2;
const kneeSkin = (step) => legShape(1 - amount(step, 5), 1 - amount(step, 6), homeAt(step));
export const surface = surfaceOf({
  skinAt: kneeSkin,
  dress: (c, step) => bandage(c, kneeSkin(step), step),
  muscles(c, m) {
    const at = kneecap(homeAt(m.step)), end = at([0, 11]), top = at([-1, -12]);
    m.flesh(B([[56, 36], [92, 40], [106, 62], [100, 104], [84, 118], [58, 116], [48, 92], [50, 62]]), 80, m.deep);
    m.flesh(B([[50, 62], [56, 76], [52, 98], [46, 118], [40, 140], [32, 180], [8, 180], [13, 132], [21, 109], [34, 88]]), 106);
    m.flesh(B([[52, 112], [62, 116], [63, 138], [52, 180], [32, 180], [42, 142], [47, 122]]), 104);
    m.flesh(B([[64, 114], [84, 112], [93, 120], [88, 138], [76, 180], [54, 180], [61, 146], [65, 128]]), 106);
    m.flesh(B([[52, -28], [96, -28], [102, 8], [110, 28], [top[0] + 3, top[1] + 2], [top[0] - 6, top[1] + 4], [92, 38], [76, 28], [64, 12], [56, -6]]), 66);
    m.flesh(B([[13, -28], [44, -28], [48, 12], [49, 42], [50, 74], [52, 102], [46, 105], [42, 80], [33, 54], [25, 34], [17, 6]]), 78);
    m.tendon([[46, 62], [48, 82], [49.5, 102]], 2.4, 6, m.pale);
    m.tendon([[54, -26], [62, 14], [74, 54], [89, 98]], 3.6, 4, m.pale); // the long band down the outer thigh
    m.bone(B([[45, 103], [50, 100], [56, 104], [56, 112], [50, 117], [44, 112]]), 4);
    m.bone(B([[86, 108], [94, 110], [95, 119], [88, 123], [82, 116]]), 4);
    m.tendon([end, [91, 116]], 3.6, 5, m.pale);
    m.bone(B(PATELLA.map(at)), 6);
  },
});

// Outlines of the healed knee, for the titanium picture.
export const shapes = { skin: () => legShape(0, 0, 0), FEMUR, TIBIA, FIBULA, WINDOW, MENISCUS, CAP: B(PATELLA.map(kneecap(0))), HAMSTRING, CALF, QUAD: QUAD_HOME, OUTER: LIGAMENTS[0], FRONT_CROSS: LIGAMENTS[1], BACK_CROSS: LIGAMENTS[2], CORD: kneecapTendon(0) };
