// X-ray view of an ankle from the outer side, toes to the right.
// Drawn in layers; each layer decides what to show from the step number (0 = untouched, 48 = fully evolved).
import { Canvas, fill, paint, path, line, curve, hex, mix } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, BG, C, B, L, O, join, done, amount, lerp, layer, skinFill, skinEdge, heat, bruise, bone, muscle, strap, band, tearPoints, crack, wrap } from './tissue.js';

const GROUND = 138;

// ---- anatomy -----------------------------------------------------------

const LEG_SHAPE = [[14, -20], [11, 8], [14, 30], [21, 52], [25, 72], [22, 88], [16, 102], [13.5, 116], [17, 130], [25, 137], [48, 137.5],
  [66, 134], [84, 133.5], [104, 137], [124, 138], [138, 137.5], [142, 131.5], [138, 124], [126, 114], [111, 101], [97, 88.5], [85, 77.5], [79.5, 66], [78, 48], [78, 20], [80, -20]];
const SWOLLEN = { 3: [18, 54], 4: [14, 72], 5: [9, 88], 6: [7.5, 102], 7: [8.5, 116], 8: [14, 130], 17: [138, 124], 18: [127, 112], 19: [115, 99.5], 20: [106, 86], 21: [100, 72], 22: [91, 58], 23: [79, 46] };
const legShape = (swell) => B(LEG_SHAPE.map(([x, y], i) => SWOLLEN[i] ? [x + (SWOLLEN[i][0] - x) * swell, y + (SWOLLEN[i][1] - y) * swell] : [x, y]));

const BONES = [
  ['tibia', join(L([64, -10], [61, 52], 7, 6.4), B([[54.5, 46], [68, 46], [70, 62], [75, 73], [73, 79], [62, 77.5], [50, 80], [46, 75], [51, 62]]))],
  ['talus', B([[42, 83], [50, 80.5], [62, 79.5], [72, 82], [76, 86], [83, 87], [87, 92], [85, 99], [77, 99], [70, 96], [62, 101], [52, 98], [44, 97], [37, 92]])],
  ['heel', B([[21, 104], [29, 100], [40, 100], [50, 102], [60, 104.5], [70, 100], [77, 103], [80, 110], [78, 118], [68, 120], [54, 121], [42, 128], [29, 131.5], [21, 127], [19, 115]])],
  ['navicular', B([[88, 91], [94, 93], [97, 99], [95, 105], [89, 104.5], [87, 98]])],
  ['cuboid', B([[82, 106], [90, 106.5], [97, 110], [97.5, 118], [92, 122.5], [84, 120], [81, 113]])],
  ['cuneiform', B([[98, 98], [105, 101], [110, 107], [108, 112.5], [100, 109.5], [97, 105]])],
  ['meta1', join(L([111, 108], [121, 117], 3, 2.6), L([121, 117], [124, 120], 3.4, 3.4))],
  ['meta3', join(L([103, 113], [118, 122], 2.6, 2), L([118, 122], [120, 123], 2.8, 2.8))],
  ['meta5', join(L([97, 121], [113, 128.5], 3, 2.1), L([113, 128.5], [115, 129.5], 3.1, 3.1), L([94, 124], [98, 122], 2.4, 2.6))],
  ['toe1', join(L([128.5, 124], [132, 127], 2.7, 2.2), L([135, 130], [137, 131.5], 2.3, 1.8))],
  ['toe5', join(L([120, 131], [123, 132], 2.1, 1.8), L([127, 133], [129, 133.4], 1.8, 1.5))],
  ['fibula', join(L([45, -10], [46, 66], 3.4, 3.6), B([[42, 60], [50, 60], [52.5, 72], [53, 82], [49.5, 91], [45, 92.5], [41, 87], [40, 74]]))],
];
const shape = Object.fromEntries(BONES);

const CALF = B([[17, -20], [14.5, 6], [18, 24], [24.5, 40], [29, 52], [33, 48], [38, 30], [40, 0], [40, -20]]);
const SHIN = B([[73, -20], [72, 20], [70.5, 44], [72, 58], [75, 50], [75.5, 20], [77, -20]]);
const ACHILLES = [[29, 48], [28.6, 62], [28, 78], [25.5, 94], [22.5, 106]];
const ARCH = [[40, 129], [58, 126], [78, 125], [98, 129], [112, 133]];

// Healed one at a time during steps 7-18, three steps each. Turned into cables during steps 33-36.
const LIGAMENTS = [
  { from: [51, 85], to: [74, 92], r: 2.7 },  // front (the one most sprains tear)
  { from: [47, 90], to: [40, 109], r: 2.7 }, // side
  { from: [43, 86], to: [36, 95], r: 2.3 },  // back
  { from: [63, 66], to: [50, 74], r: 2.4 },  // high
];

// Sealed with gold one at a time during steps 19-22.
const CRACKS = [
  [[43, 63], [46, 65], [45, 67], [49, 70], [48, 72]],
  [[30, 103], [32, 108], [30, 112], [34, 117], [33, 121]],
  [[66, 82], [64, 86], [67, 89], [63, 94], [65, 99]],
  [[107, 123], [106, 126], [108, 127], [105, 129], [106, 131]],
];

// ---- drawing helpers ---------------------------------------------------

function cable(canvas, { from, to, r }) {
  const m = L(from, to, r + 0.5), dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy);
  paint(canvas, m, C.carbon, { round: r + 1 });
  m.shrink(1).each((x, y) => { // woven pattern
    const u = ((x - from[0]) * dx + (y - from[1]) * dy) / len, v = (-(x - from[0]) * dy + (y - from[1]) * dx) / len;
    canvas.set(x, y, C.carbon[(Math.floor((u + v) / 2) + Math.floor((u - v) / 2)) % 2 ? 2 : 4]);
  });
  for (const [x, y] of [from, to]) { // metal end fittings
    paint(canvas, O(x + 0.5, y + 0.5, 3, 3), C.titan, { round: 3 });
    canvas.set(x, y, C.titan[0]); canvas.set(x + 1, y, C.titan[1]);
  }
}

function screw(canvas, x, y) {
  for (const [i, j, k] of [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 3], [-1, 0, 3], [0, -1, 4], [1, -1, 3], [-1, 1, 2]]) canvas.set(x + i, y + j, C.titan[k]);
}
function plate(canvas, mask, screws, seams = []) {
  paint(canvas, mask, C.titan, { round: 3 });
  for (const s of seams) path(s, (x, y) => { if (mask.has(x, y)) { canvas.set(x, y, C.titan[1]); if (mask.has(x, y + 1)) canvas.set(x, y + 1, C.titan[4]); } });
  for (const [x, y] of screws) screw(canvas, x, y);
}

function glow(canvas, cx, cy, r, color, strength = 0.7) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
    if (d >= 1) continue;
    const band = d < 0.35 ? 1 : d < 0.6 ? 0.6 : d < 0.8 ? 0.33 : (x + y) % 2 ? 0.2 : 0;
    if (!band || x < 0 || y < 0 || x >= W || y >= H) continue;
    if (canvas.get(x, y) < 0) canvas.set(x, y, mix(BG, color, band * strength)); else canvas.blend(x, y, color, band * strength);
  }
}

// ---- the layers, back to front -----------------------------------------

// Sore areas, cleared one per step during steps 1-6.
const SORE = [
  { kind: 'heat', x: 118, y: 124, r: 15 }, { kind: 'bruise', x: 66, y: 127, rx: 30, ry: 9 },
  { kind: 'heat', x: 28, y: 100, r: 19 }, { kind: 'bruise', x: 94, y: 90, rx: 17, ry: 15 },
  { kind: 'swell', x: 72, y: 84, r: 24 }, { kind: 'swell', x: 44, y: 88, r: 27 },
];
const PLATES = [ // added one per step during steps 25-32
  (c) => plate(c, B([[42.8, 14], [47.6, 14], [49.2, 50], [50.6, 70], [51, 82], [47.6, 89], [44, 86], [42, 72], [43, 50]]), [[45, 19], [45, 30], [46, 41], [46, 52], [46, 63]], []),
  (c) => plate(c, B([[59.5, 4], [68.5, 4], [67, 30], [66.5, 47], [57.5, 47], [58.5, 26]]), [[63, 9], [62, 25], [62, 41]], [[[56, 17], [70, 17]], [[56, 33], [70, 33]]]),
  (c) => plate(c, B([[57, 51], [67, 51], [69, 63], [73, 73], [69, 76], [56, 75.5], [55, 66]]), [[62, 55], [68, 71]], [[[54, 63], [72, 63]]]),
  (c) => plate(c, B([[54, 83], [63, 81.5], [71, 84], [75, 88], [82, 89], [85, 93], [83, 97], [76, 96.5], [69, 93.5], [61, 97.5], [54, 95.5]]), [[60, 87], [80, 93]], [[[72, 82], [70, 98]]]),
  (c) => plate(c, B([[23, 106], [30, 102.5], [42, 103], [52, 105], [54, 112], [49, 119], [41, 125.5], [30, 129], [23.5, 125], [21.5, 115]]), [[27, 110], [28, 123], [48, 109]], [[[36, 101], [38, 129]]]),
  (c) => { plate(c, B([[58, 107], [70, 103], [75.5, 105.5], [77.5, 111], [75.5, 116], [66, 117.5], [57, 117.5]]), [[62, 112], [72, 110]]); plate(c, B([[84, 108.5], [90, 109], [95, 111.5], [95, 117], [91, 120], [85.5, 118], [83, 113]]), [[89, 114]]); },
  (c) => { plate(c, shape.navicular.shrink(1), [[91, 98]]); plate(c, shape.cuneiform.shrink(1), [[103, 105]]); },
  (c) => { for (const k of ['meta1', 'meta3', 'meta5', 'toe1', 'toe5']) plate(c, shape[k].shrink(1), []); for (const [x, y] of [[122, 118], [119, 122], [114, 129], [99, 122]]) c.set(x, y, C.titan[0]); },
];

const WRAPS = [ // [from, to, step that removes it]
  [[10, 42], [82, 34], 24], [[12, 49], [82, 42], 24], [[14, 56], [82, 50], 23],
  [[104, 97], [80, 118], 24], [[111, 103], [86, 124], 23], [[119, 109], [92, 131], 23],
];

function loose(canvas, step) { // the end of the bandage, hanging at step 23
  const tail = amount(step, 23) * (1 - amount(step, 24));
  if (tail > 0.2) strap(canvas, [[80, 40], [80 + 9 * tail, 46], [80 + 7 * tail, 40 + 16 * tail], [80 + 14 * tail, 40 + 24 * tail]], 2, C.gauze, 9);
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H), evolve = (a, b) => Math.round(done(step, a, b));
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0);
  const swelling = sore.filter((s) => s.kind === 'swell'), swell = swelling.reduce((n, s) => n + s.k, 0) / 2, skin = legShape(swell);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) }));

  // 1. Soft tissue, puffed out while it is still swollen, with heat and bruises in it.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise'));

  // 2. Muscle, Achilles tendon, arch and bones.
  canvas.draw(layer('ankle-muscle', (c) => { muscle(c, CALF); muscle(c, SHIN); }), 0, 0);
  if (evolve(37, 40) < 4) canvas.draw(layer('ankle-achilles', (c) => strap(c, ACHILLES, 2.9, C.tendon, 5)), 0, 0);
  canvas.draw(layer('ankle-bones', (c) => {
    strap(c, ARCH, 1.5, C.tendon, 6);
    for (const [name, m] of BONES) bone(c, m, name === 'heel' || name === 'talus' ? 8 : 5);
  }), 0, 0);

  // 3. Cracks, sealed with gold one at a time, until a plate covers them.
  const plates = evolve(25, 32);
  CRACKS.forEach((c, i) => { if (plates < [1, 5, 4, 8][i]) crack(canvas, c, amount(step, 19 + i)); });

  // 4. Titanium plates: one bone each, never across a joint.
  PLATES.slice(0, plates).forEach((put) => put(canvas));

  // 5. Ligaments, later replaced by carbon-fiber cables. The Achilles becomes a spring.
  LIGAMENTS.forEach((l, i) => (evolve(33, 36) > i ? cable(canvas, l) : band(canvas, l, done(step, 7 + i * 3, 9 + i * 3), i)));
  const coil = evolve(37, 40);
  if (coil) spring(canvas, coil / 4);

  // 6. Heat glaring over the top, then the outline.
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => swell > 0.1 && y > 46 && y < 128 && x < 122);
  if (step >= 47) skin.edge().each((x, y) => canvas.set(x, y, C.cyan[2]));

  // 7. Bandage: comes loose at step 23, gone at step 24. Left open over the joint so the healing shows.
  for (const [a, b, off] of WRAPS) wrap(canvas, skin, a, b, 3.6, 1 - amount(step, off));
  loose(canvas, step);

  // 8. Armor, energy lines and power core.
  power(canvas, skin, evolve(41, 47));
  return step >= 48 ? leap(canvas) : stand(canvas);
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints(LIGAMENTS[Math.floor((step - 7) / 3)]) };
  if (step <= 22) return { kind: 'gold', points: CRACKS[step - 19] };
  if (step <= 24) return { kind: 'free', points: WRAPS.filter((w) => w[2] === step).map(([a, b]) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)]) };
  return { kind: 'gold', points: [[46, 80], [90, 105]] };
}

function spring(canvas, part = 1) {
  const top = [29.5, 49], end = [26.5, 105], turns = 8, R = 4.6, at = (t) => [top[0] + (end[0] - top[0]) * t, top[1] + (end[1] - top[1]) * t];
  line(...top, ...end, (x, y, t) => { if (t <= part) { canvas.set(x, y, C.carbon[2]); canvas.set(x + 1, y, C.carbon[1]); } });
  for (const front of [false, true]) for (let i = 0; i <= 900 * part; i++) {
    const t = i / 900, a = t * turns * Math.PI * 2, near = Math.sin(a) > -0.05;
    if (near !== front) continue;
    const [cx, cy] = at(t), x = cx + Math.cos(a) * R;
    if (front) {
      canvas.set(x, cy + 2, C.titan[0]); canvas.set(x, cy - 1, C.titan[0]);
      canvas.set(x, cy + 1, C.titan[2]); canvas.set(x, cy, C.titan[Math.cos(a) < -0.55 ? 3 : Math.cos(a) < 0.5 ? 4 : 3]);
    } else canvas.set(x, cy, C.titan[1]);
  }
  for (const [x, y] of part === 1 ? [top, end] : [top]) paint(canvas, L([x - 3, y], [x + 4, y], 2.4), C.titan, { round: 2.5 });
}

function power(canvas, skin, n) {
  if (!n) return;
  const lines = [
    [[46, 78], [53, 72], [54, 40], [55, 0]], [[46, 80], [36, 90], [34, 112], [26, 118]],
    [[48, 80], [66, 90], [82, 103], [100, 115], [122, 124]],
  ];
  // An empty socket first, then the cables that will carry the power.
  if (n >= 2) for (const l of lines) { const p = curve(l, false, 6); let m = L(p[0], p[1], 1.9); for (let k = 1; k + 1 < p.length; k++) m = m.or(L(p[k], p[k + 1], 1.9)); paint(canvas, m, C.carbon, { round: 2.4 }); m.each((x, y) => { if ((x + y) % 5 === 0) canvas.set(x, y, C.carbon[4]); }); }
  if (n < 7) { paint(canvas, O(46.5, 79.5, 9, 9), C.titan, { round: 3 }); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; canvas.set(46 + Math.cos(a) * 7, 79 + Math.sin(a) * 7, C.titan[0]); } O(46.5, 79.5, 5.6, 5.6).each((x, y) => canvas.set(x, y, C.carbon[(x + y) % 4 ? 0 : 1])); }
  // Armor hugs the leg in separate pieces, so the joint can still move.
  const shell = skin.grow(3).minus(skin.shrink(6)), piece = (pts, vents) => {
    const m = shell.and(fill(W, H, pts));
    paint(canvas, m, C.armor, { round: 4 });
    const trim = skin.shrink(1).edge().and(m.shrink(2));
    trim.each((x, y) => canvas.set(x, y, C.cyan[2]));
    for (const [x1, y1, x2, y2] of vents) line(x1, y1, x2, y2, (x, y) => { if (m.has(x, y)) { canvas.set(x, y, C.armor[0]); if (m.has(x, y + 1)) canvas.set(x, y + 1, C.armor[4]); } });
  };
  if (n >= 3) piece([[60, -5], [100, -5], [100, 52], [74, 60], [60, 40]], [[66, 16, 90, 12], [66, 36, 90, 32]]);
  if (n >= 4) piece([[0, 98], [26, 106], [30, 128], [58, 124], [62, 150], [0, 150]], [[8, 118, 24, 116], [40, 126, 37, 146]]);
  if (n >= 5) { piece([[88, 70], [124, 96], [112, 116], [84, 92]], [[108, 88, 98, 102]]); piece([[128, 100], [150, 110], [150, 150], [106, 150], [106, 128], [122, 128]], [[146, 122, 132, 130]]); }
  if (n >= 6) for (const l of lines) {
    path(l, (x, y) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) canvas.blend(x + i, y + j, C.cyan[1], 0.5); });
    path(l, (x, y) => canvas.set(x, y, (x + y) % 7 < 2 ? C.cyan[4] : C.cyan[3]));
  }
  if (n >= 7) { // power core on the ankle bone
    glow(canvas, 46.5, 79.5, 17, C.cyan[2], 0.8);
    paint(canvas, O(46.5, 79.5, 9, 9), C.titan, { round: 3 });
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; canvas.set(46 + Math.cos(a) * 7, 79 + Math.sin(a) * 7, C.titan[0]); }
    O(46.5, 79.5, 5.6, 5.6).each((x, y) => canvas.set(x, y, C.cyan[0]));
    O(46.5, 79.5, 4.8, 4.8).each((x, y) => { const d = Math.hypot(x + 0.5 - 46.5, y + 0.5 - 79.5); canvas.set(x, y, C.cyan[d < 1.8 ? 4 : d < 3.2 ? 3 : 2]); });
  }
}

function stand(leg) {
  const out = new Canvas(W, H);
  for (let x = 6; x < W - 2; x++) if (x % 2) out.set(x, GROUND + 2, C.fleshIn);
  out.draw(leg, 0, 0);
  return out;
}

// Step 48: off the ground on two jets.
function leap(leg) {
  const out = new Canvas(W, H), up = 26;
  const flame = (cx, top, w, len) => {
    for (let j = 0; j < len; j++) {
      const t = j / len, half = w * (1 - t) ** 0.7 * (0.86 + 0.14 * Math.sin(j * 1.9));
      for (let i = -Math.ceil(half); i <= Math.ceil(half); i++) {
        const d = Math.abs(i) / (half || 1);
        if (d > 1) continue;
        out.set(cx + i, top + j, C.cyan[d < 0.35 && t < 0.6 ? 4 : d < 0.65 && t < 0.8 ? 3 : d < 0.9 ? 2 : 1]);
      }
    }
  };
  O(80, GROUND + 6, 62, 4.5).each((x, y) => out.set(x, y, (x + y) % 2 ? hex('#123a5a') : hex('#0d2540')));
  O(80, GROUND + 6, 44, 3).each((x, y) => out.set(x, y, hex('#1a6b8c')));
  glow(out, 34, GROUND - 8, 24, C.cyan[1], 0.5); glow(out, 124, GROUND - 8, 21, C.cyan[1], 0.5);
  flame(34, 140 - up, 9, 28); flame(124, 140 - up, 7, 24);
  out.draw(leg, 0, -up);
  for (const [cx, w] of [[34, 10], [124, 8]]) paint(out, B([[cx - w + 2, 138 - up], [cx + w - 2, 138 - up], [cx + w, 143 - up], [cx - w, 143 - up]]), C.titan, { round: 3 });
  for (const [x, y] of [[8, 128], [14, 120], [62, 131], [74, 124], [92, 130], [102, 122], [142, 126], [146, 116], [4, 112], [84, 116]]) { // sparks
    out.set(x, y, C.cyan[4]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.blend(x + i, y + j, C.cyan[2], 0.8);
  }
  return out;
}

// ---- the muscle picture, which the scan sweep starts from --------------------------------

// Muscles of the lower leg, back to front: calf, the deeper calf muscle, outer shin, toe lifter, front shin.
const LEG_MUSCLES = [
  [[[12, -20], [12.5, 6], [16.5, 28], [22.5, 48], [27, 63], [30.5, 58], [32, 40], [32, 6], [31, -20]], 80],
  [[[33, -20], [34, 6], [33.5, 30], [32, 48], [31.5, 66], [32, 82], [35, 90], [39, 80], [41, 62], [43, 34], [44, 8], [43, -20]], 88],
  [[[45, -20], [46, 8], [44.5, 34], [42, 54], [42.5, 72], [46.5, 72], [51, 56], [56, 36], [58, 10], [57, -20]], 98],
  [[[59, -20], [60, 8], [58, 34], [54.5, 54], [56, 72], [61, 80], [64.5, 72], [65.5, 56], [67.5, 36], [69, 10], [68, -20]], 96],
  [[[70, -20], [71, 8], [69.5, 36], [67.5, 54], [69, 70], [74.5, 70], [76.5, 54], [76.5, 36], [77.5, 12], [79, -20]], 91],
];
const DEEP_MUSCLE = B([[34, 74], [50, 68], [66, 70], [78, 78], [92, 92], [92, 104], [76, 108], [58, 103], [48, 100], [38, 98], [33, 88]]); // darker tissue behind the tendons
const FOOT_MUSCLE = B([[70, 97], [80, 92], [94, 95], [110, 105], [124, 116], [131, 125], [124, 130], [108, 129], [94, 122], [80, 113], [68, 106]]);
const SHORT = B([[57, 101], [66, 95.5], [80, 97], [93, 104], [102, 113], [92, 113], [78, 110], [64, 107]]);
const SOLE = B([[33, 131], [40, 125], [54, 120.5], [74, 119], [94, 124], [112, 130], [118, 133], [104, 133], [84, 131], [62, 131.5], [44, 133.5]]);
const HEEL = B([[21, 105.5], [27, 101], [36, 100.5], [46, 102.5], [58, 106], [66, 111], [62, 117.5], [52, 119.5], [42, 124], [31, 131], [22, 128], [18.5, 119], [18.5, 111]]);
const KNOB = B([[42.5, 69], [48, 67], [52.5, 74], [53, 83], [49.5, 91], [45, 92.5], [41, 87], [40, 77]]); // the outer ankle bone, where the X-ray has it
const TOES = [[[128, 121], [137, 128.5], 3.6, 3], [[123, 126], [132, 131], 2.8, 2.3], [[117, 129.5], [126, 132.5], 2.6, 2.1]];
const CORDS = [ // tendons over the top of the foot, from the shin out to the toes
  [[72, 60], [77.5, 72], [86, 83], [95, 92]],
  [[64, 62], [74, 78], [90, 91], [110, 104], [129, 120.5]],
  [[61, 64], [70, 81], [86, 95], [106, 109], [124, 125]],
  [[58.5, 66], [66, 84], [83, 99], [101, 114], [118, 129]],
];

export const surface = surfaceOf({
  skinAt: (step) => legShape((2 - amount(step, 5) - amount(step, 6)) / 2),
  dress(c, step) { const skin = legShape((2 - amount(step, 5) - amount(step, 6)) / 2); for (const [a, b, off] of WRAPS) wrap(c, skin, a, b, 3.6, 1 - amount(step, off)); loose(c, step); },
  finish(c, step) { // step 48 leaves the ground
    if (step < 48) return stand(c);
    const up = new Canvas(W, H); up.draw(c, 0, -26); return up;
  },
  muscles(c, m) {
    m.flesh(DEEP_MUSCLE, 60, m.deep);
    LEG_MUSCLES.slice(0, 2).forEach(([p, angle]) => m.flesh(B(p), angle));
    m.tendon([[28.6, 46], [28.6, 62], [28, 78], [25.5, 94], [22.5, 106]], 2.9, 5, m.pale); // Achilles tendon, exactly where the X-ray has it
    m.bone(HEEL, 7); m.flesh(SOLE, 4); m.flesh(FOOT_MUSCLE, 38, m.deep);
    for (const [a, b, r1, r2] of TOES) { paint(c, L(a, b, r1, r2), m.colors, { round: 3 }); paint(c, O(b[0] + 0.5, b[1] - 0.6, 1.6, 1.2), m.pale, { round: 2, outline: false }); }
    m.flesh(SHORT, 22);
    m.tendon([[43.5, 64], [39, 78], [41, 92], [51, 100.5], [66, 109], [82, 116.5], [96, 122.5]], 1.7); // runs behind the ankle bone to the outer foot
    LEG_MUSCLES.slice(2).forEach(([p, angle]) => m.flesh(B(p), angle));
    CORDS.forEach((p, i) => m.tendon(p, i ? 1.2 : 1.7, 20 + i));
    m.bone(KNOB, 7);
    m.sheet([56, 100], [85, 78], 3); m.sheet([50, 66], [78, 58], 2.4); // the straps that hold the tendons down
  },
});
