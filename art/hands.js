// X-ray view of the right hand and wrist from the back of the hand, fingers up, thumb on the left.
import { Canvas, Mask, paint, mix } from './pixel.js';
import { W, H, C, B, L, O, done, amount, lerp, dull, layer, skinFill, skinEdge, heat, bruise, bone, muscle, strap, band, fan, tearPoints, crack, wrap } from './tissue.js';
import { surfaceOf } from './section.js';

// ---- anatomy -----------------------------------------------------------

// Shape around a straight line from a to b. profile: [how far along 0..1, half width] pairs.
function along(a, b, profile) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const side = (s) => profile.map(([t, r]) => [a[0] + dx * t + nx * r * s, a[1] + dy * t + ny * r * s]);
  return B([...side(1), ...side(-1).reverse()]);
}
const palmBone = (a, b, base, mid, head) => along(a, b, [[0, base * 0.7], [0.05, base], [0.14, base * 0.92], [0.32, mid], [0.62, mid], [0.82, head * 0.86], [0.92, head], [0.99, head * 0.62]]);
const fingerBone = (a, b, base, mid, head) => along(a, b, [[0, base * 0.72], [0.06, base], [0.17, base * 0.9], [0.42, mid], [0.7, mid], [0.88, head], [0.98, head * 0.78]]);
const tipBone = (a, b, base, mid, head) => along(a, b, [[0, base * 0.72], [0.1, base], [0.3, base * 0.8], [0.55, mid], [0.78, head], [0.97, head * 0.65]]);

// Joint points from the wrist to the tip: long hand bone, then the finger bones. size scales the widths.
const DIGITS = {
  thumb: { size: 1.1, bones: [[[57.5, 98.5], [42.5, 83]], [[41, 80.5], [31.5, 66]], [[30, 63.5], [24.5, 53.5]]] },
  index: { size: 1, bones: [[[71.5, 98], [64.5, 66]], [[64, 63], [61, 41.5]], [[60.6, 38.5], [59, 26.5]], [[58.6, 23.5], [57.6, 15]]] },
  middle: { size: 1.04, bones: [[[79.5, 98.5], [77, 63.5]], [[76.9, 60.5], [76.7, 36.5]], [[76.7, 33.5], [76.8, 19.5]], [[76.8, 16.5], [76.9, 8.5]]] },
  ring: { size: 0.96, bones: [[[88, 99.5], [89.5, 67.5]], [[89.9, 64.5], [92.4, 42]], [[92.8, 39], [94.3, 26]], [[94.6, 23], [95.5, 14.5]]] },
  little: { size: 0.86, bones: [[[95.5, 101], [101.5, 73]], [[102.3, 70], [107.3, 53]], [[108.2, 50], [110.8, 41.5]], [[111.6, 38.5], [113.8, 31]]] },
};
const LONG = Object.values(DIGITS).flatMap(({ size: s, bones }) => bones.map(([a, b], i) => (i === 0 ? palmBone(a, b, 4.2 * s, 2.9 * s, 4.4 * s)
  : i === bones.length - 1 ? tipBone(a, b, 2.9 * s, 1.8 * s, 2.2 * s) : i === 1 ? fingerBone(a, b, 3.8 * s, 2.4 * s, 3 * s) : fingerBone(a, b, 3.3 * s, 2.1 * s, 2.7 * s))));

const RADIUS = B([[66, 170], [66, 146], [64, 136], [62.5, 128], [62, 121.5], [65, 120.5], [70, 124], [77, 126.5], [83.5, 127], [84.5, 130.5], [82, 137], [78.5, 146], [78, 170]]);
const ULNA = B([[88.5, 170], [88.5, 142], [87.5, 135], [87, 129.5], [90, 127.5], [94, 127.5], [96, 124], [98, 125], [98, 132], [96.5, 140], [96.5, 170]]);
const WRIST = [ // thumb side to little-finger side: the row next to the forearm, then the row next to the hand
  B([[62.4, 113], [64, 109.8], [68.5, 109.5], [72.5, 113], [74, 118], [72.5, 122], [67.5, 121], [64, 117.5]]),
  B([[77, 117], [81.5, 115.8], [85.6, 117.3], [86.2, 121.5], [83, 124.3], [78, 124], [76, 120.5]]),
  B([[88.6, 113.5], [93, 112.4], [96.2, 114.5], [96, 118.5], [92.5, 121.5], [89, 120.3]]),
  O(96.6, 120.6, 3.1, 3.2),
  B([[58.4, 102], [63, 100.6], [66.4, 103], [66, 106.6], [61.5, 108.4], [58, 106]]),
  B([[68.8, 102], [73, 101], [74.6, 104], [73.8, 108], [70.2, 108], [68.3, 105.5]]),
  B([[77.7, 102], [82.6, 101.5], [84.6, 105], [84, 110], [81.8, 113.4], [78.8, 113.4], [77, 108]]),
  B([[88, 103.2], [93.5, 103.4], [98, 105.3], [96.6, 109.2], [91, 110.6], [88, 109]]),
];

const MUSCLES = [ // [shape, fiber angle]
  [B([[60, 98], [69, 94], [66.5, 76], [62.5, 69], [57.5, 79], [47, 87]]), 60],
  [B([[71.5, 96], [66, 72], [76.5, 70], [79, 96]]), 84], [B([[80, 96], [77.5, 70], [89, 73], [87.5, 97]]), 90], [B([[88, 97], [89.5, 73], [100.5, 79], [95, 98]]), 98],
  [B([[97, 105], [104, 94], [105.3, 82], [102, 78], [98, 90], [94, 104]]), 100], [B([[58, 109], [46, 98], [36.5, 84], [41, 82], [52, 94], [61, 103]]), 47],
  [B([[63, 170], [62, 152], [62.5, 138], [66, 140], [67, 170]]), 90], [B([[96, 170], [96, 142], [99.5, 137], [101, 170]]), 90], [B([[77, 170], [79, 145], [83, 134], [88, 134], [90, 170]]), 88],
];

// A ribbon of tendon along a curved line of [x, y, half width], red muscle at its lower end.
const ribbon = (pts, tear) => {
  const side = (s) => pts.map(([x, y, r], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + ((q[1] - p[1]) / l) * r * s, y - ((q[0] - p[0]) / l) * r * s]; });
  return { a: side(1), b: side(-1), tendon: 0.17, tear, strands: 3 };
};
// Torn, then re-knit during steps 7-18, three steps each.
const TORN = [
  [{ from: [62.3, 125], to: [58.5, 105], r: 2.3 }],
  [{ from: [100, 127.5], to: [101.4, 105.5], r: 2.2 }],
  [ribbon([[77, 160, 6], [76.5, 147, 4], [76, 135, 1.6], [76, 118, 1.3], [76, 106, 1.3], [75.8, 96, 1.3], [75.6, 86, 1.3], [75.6, 76, 1.3], [76.2, 67, 1.3], [76.8, 57, 1.6]], 0.67),
    ribbon([[77, 160, 6], [76.5, 147, 4], [76, 135, 1.6], [76, 118, 1.3], [75.6, 106, 1.3], [74, 96, 1.3], [71.8, 86, 1.3], [69, 76, 1.3], [66, 67, 1.3], [63.7, 59, 1.6]], 0.67)],
  [ribbon([[88, 160, 5], [87.5, 147, 3.4], [86.5, 135, 1.6], [86.3, 118, 1.3], [86, 106, 1.3], [85.4, 96, 1.3], [85.4, 86, 1.3], [86.6, 76, 1.3], [88.4, 68, 1.3], [90.1, 60.5, 1.6]], 0.67),
    ribbon([[88, 160, 5], [87.5, 147, 3.4], [86.5, 135, 1.6], [86.3, 118, 1.3], [87.4, 106, 1.3], [90.5, 97, 1.3], [94, 88, 1.3], [97.4, 80, 1.3], [100.6, 73, 1.3], [102.9, 66, 1.5]], 0.67)],
];

// Sealed with gold one at a time during steps 19-22.
const CRACKS = [
  [[65, 111], [67, 113], [67, 115], [70, 118], [70, 120]],
  [[53, 88], [50, 90], [51, 92], [48, 93], [48, 95]],
  [[99, 87], [101, 89], [98, 91], [100, 94], [97, 96]],
  [[59, 46], [62, 48], [60, 51], [63, 53]],
];

// Sore areas, cleared one per step during steps 1-6.
const SORE = [
  { kind: 'heat', x: 50, y: 112, r: 19 }, { kind: 'bruise', x: 52, y: 78, rx: 13, ry: 14 },
  { kind: 'heat', x: 107, y: 108, r: 19 }, { kind: 'bruise', x: 84, y: 55, rx: 16, ry: 12 },
  { kind: 'swell', x: 62, y: 38, r: 18 }, { kind: 'swell', x: 80, y: 126, r: 24 },
];

const WRAPS = [ // [from, to, step that removes it]
  [[52, 152], [110, 148], 24], [[53, 145.5], [109, 141.5], 24], [[54, 139], [108, 135], 23],
];
const TAPES = [[[85.5, 57.3], [99, 58.7]], [[86, 52.7], [99.6, 54.1]], [[88.5, 32.5], [102, 34]], [[89, 28], [102.4, 29.5]]]; // hold the splint to the ring finger
const SPLINT = [[98.6, 63], [101.8, 17]];

// ---- skin --------------------------------------------------------------------

const PALM = [
  [[54, 170]], [[56, 148]], [[58, 136], [54, 136]], [[56.8, 124], [49, 123]], [[54.6, 114], [45, 112]], [[52, 102], [47, 103]], [[50, 92]], [[55, 78]], [[57.5, 66]], [[64, 59]], [[77, 56]], [[90, 59]],
  [[101, 66]], [[107.5, 76]], [[108.5, 90]], [[107, 104], [110, 104]], [[105.4, 116], [113.5, 116]], [[104.8, 126], [111.5, 127]], [[104.2, 138], [107, 138]], [[107, 170]],
];
const THUMB_WEB = B([[58, 64], [54, 77], [43, 80], [46, 96], [62, 96]]);
// A name for a swelling state that is not changing right now, or nothing while it is moving.
const settled = (a, b) => ([a, b].every((n) => n === 0 || n === 1) ? `${a}${b}` : '');
const skins = new Map();
function handSkin(fingers, wrist) { // both 0 (healthy) to 1 (swollen)
  const key = settled(fingers, wrist);
  if (key && skins.has(key)) return skins.get(key);
  const m = B(PALM.map(([p, q = p]) => [lerp(p[0], q[0], wrist), lerp(p[1], q[1], wrist)]));
  for (const [name, { size, bones }] of Object.entries(DIGITS)) {
    const thumb = name === 'thumb', r = (n, i) => n * size * (1 + fingers * (thumb || name === 'little' ? 0.08 : [0.06, 0.15, 0.25, 0.26][i]));
    const stops = thumb ? [[[59, 105], 8.5], [bones[0][1], 6.8], [bones[1][1], 5.9], [bones[2][1], 4.4]] : [[bones[0][1], 6.6], [bones[1][1], 5.8], [bones[2][1], 5], [bones[3][1], 4.2]];
    for (let i = 0; i + 1 < stops.length; i++) addLimb(m, stops[i][0], stops[i + 1][0], r(stops[i][1], i), r(stops[i + 1][1], i + 1));
  }
  const skin = soften(m.or(THUMB_WEB));
  if (key) skins.set(key, skin);
  return skin;
}
// Adds one finger section to a mask, looking only at the pixels near it.
function addLimb(m, [x1, y1], [x2, y2], r1, r2) {
  const dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy, pad = Math.max(r1, r2) + 1;
  for (let y = Math.floor(Math.min(y1, y2) - pad); y < Math.max(y1, y2) + pad; y++) for (let x = Math.floor(Math.min(x1, x2) - pad); x < Math.max(x1, x2) + pad; x++) {
    const px = x + 0.5 - x1, py = y + 0.5 - y1, t = Math.max(0, Math.min(1, (px * dx + py * dy) / len));
    if (Math.hypot(px - dx * t, py - dy * t) <= r1 + (r2 - r1) * t) m.add(x, y);
  }
}
// Rounds off corners: a pixel stays if most of its neighborhood is covered.
const NEAR = [], RING = [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]];
for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 10) NEAR.push([i, j]);
function soften(m) {
  const out = new Mask(W, H), at = (x, y) => m.d[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const me = at(x, y);
    let n = 0;
    if (RING.every(([i, j]) => at(x + i, y + j) === me)) n = me * NEAR.length; else for (const [i, j] of NEAR) n += at(x + i, y + j);
    if (n * 2 > NEAR.length) out.add(x, y);
  }
  return out;
}

// ---- drawing --------------------------------------------------------------

const WEAK = 0.38;
const SHIFT = 5; // the hand is drawn a little left of center, then moved over
const muscles = (gray) => (c) => MUSCLES.forEach(([m, angle]) => muscle(c, m, { angle, colors: dull(C.muscle, gray), round: 5, gap: 3 }));
function bones(c) {
  bone(c, RADIUS, 6); bone(c, ULNA, 5);
  RADIUS.edge().each((x, y) => { if (y < 129 && x > 63 && x < 84) c.set(x, y, C.cartilage[3]); });
  ULNA.edge().each((x, y) => { if (y < 130 && x > 87 && x < 95) c.set(x, y, C.cartilage[3]); });
  paint(c, O(91.8, 124.6, 4.6, 1.6), C.cartilage, { round: 2 }); // cushion between the ulna and the wrist
  for (const m of WRIST) bone(c, m, 4);
  for (const m of LONG) bone(c, m, 4);
}

// Frays the end of a tendon so it grips the bone instead of stopping like a cut pipe.
function grip(canvas, { a, b }) {
  const base = layer('hands-bones', bones), [p, q] = [a.at(-1), b.at(-1)], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const back = [(a.at(-2)[0] + b.at(-2)[0]) / 2 - mid[0], (a.at(-2)[1] + b.at(-2)[1]) / 2 - mid[1]], len = Math.hypot(...back);
  for (let y = Math.floor(mid[1] - 6); y < mid[1] + 6; y++) for (let x = Math.floor(mid[0] - 6); x < mid[0] + 6; x++) {
    const dx = x + 0.5 - mid[0], dy = y + 0.5 - mid[1], along = (dx * back[0] + dy * back[1]) / len, across = (dx * back[1] - dy * back[0]) / len, under = base.get(x, y);
    if (under >= 0 && Math.abs(across) < 4 && along > -3 && along < (Math.abs(across) > 1.4 ? 3.4 : across > 0.4 ? 1.8 : 0.2)) canvas.set(x, y, under);
  }
}

// Same as wrap(), but a turn that is fully on is remembered by key, which keeps frames fast.
const turns = new Map();
function bandage(canvas, skin, key, a, b, r, keep) {
  if (!key || keep < 1) { wrap(canvas, skin, a, b, r, keep); return; }
  if (!turns.has(key)) { // wrap a black and a white sheet: where both agree, nothing shines through
    const [dark, light] = [0, 0xffffff].map((sheet) => { const c = new Canvas(W, H); c.data.fill(sheet); wrap(c, skin, a, b, r); return c.data; }), list = [];
    dark.forEach((c, i) => { if (c !== 0 || light[i] !== 0xffffff) list.push([i, c, c === light[i]]); });
    turns.set(key, list);
  }
  for (const [i, c, solid] of turns.get(key)) canvas.data[i] = solid ? c : c + mix(0, canvas.data[i] < 0 ? C.flesh : canvas.data[i], 0.14);
}

function loose(canvas, step) { // the end of the bandage, hanging at step 23
  const left = (n) => 1 - amount(step, n);
  const tail = amount(step, 23) * Math.min(1, left(24) * 2.5), [x, y] = [lerp(57, 104, left(24)), lerp(144.5, 140.5, left(24))];
  if (tail > 0.2) strap(canvas, [[x - 2, y], [x + 7 * tail, y - 4 * tail], [x + 13 * tail, y + 3 * tail], [x + 14 * tail, y + 14 * tail]], 2.6, C.gauze, 9);
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H), left = (n) => 1 - amount(step, n), color = amount(step, 24), gray = WEAK * (1 - color);
  const sore = SORE.map((s, i) => ({ ...s, k: left(i + 1) })).filter((s) => s.k > 0), skin = handSkin(left(5), left(6));
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), bruises = sore.filter((s) => s.kind === 'bruise');

  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, bruises);

  const weak = layer('hands-weak', muscles(WEAK)), strong = layer('hands-strong', muscles(0));
  if (color <= 0) canvas.draw(weak, 0, 0); else if (color >= 1) canvas.draw(strong, 0, 0);
  else weak.data.forEach((c, i) => { if (c >= 0) canvas.data[i] = mix(c, strong.data[i], color); });
  canvas.draw(layer('hands-bones', bones), 0, 0);
  CRACKS.forEach((c, i) => crack(canvas, c, amount(step, 19 + i)));

  TORN.forEach((group, i) => group.forEach((t, j) => {
    const knit = done(step, 7 + i * 3, 9 + i * 3);
    if (t.a) { fan(canvas, t, knit, i * 2 + j, { dull: gray }); grip(canvas, t); } else band(canvas, t, knit, i);
  }));

  bruise(canvas, skin, bruises.map((s) => ({ ...s, k: s.k * 0.4 })));
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (left(5) > 0.1 && y < 62 && x > 48 && x < 100) || (left(6) > 0.1 && y > 98 && y < 136));

  const still = settled(left(5), left(6));
  WRAPS.forEach(([a, b, off], i) => bandage(canvas, skin, still && `hands${i}-${still}`, a, b, 3.4, left(off)));
  const taped = left(23);
  if (taped > 0) {
    const rod = L([lerp(SPLINT[1][0], SPLINT[0][0], taped), lerp(SPLINT[1][1], SPLINT[0][1], taped)], SPLINT[1], 1.9);
    paint(canvas, rod, C.cartilage, { round: 2 });
    const under = skin.or(rod).grow(1);
    TAPES.forEach(([a, b], i) => bandage(canvas, under, still && `tape${i}-${still}`, a, b, 2.2, taped));
  }
  loose(canvas, step);
  const out = new Canvas(W, H);
  out.draw(canvas, SHIFT, 0);
  return out;
}

export function focus(step) {
  const { kind, points } = change(step);
  return { kind, points: points.map(([x, y]) => [x + SHIFT, y]) };
}
function change(step) {
  if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 4], [s.x + 8, s.y - 4]] }; }
  if (step <= 18) return { kind: 'knit', points: TORN[Math.floor((step - 7) / 3)].flatMap((t) => tearPoints(t)) };
  if (step <= 22) return { kind: 'gold', points: CRACKS[step - 19] };
  if (step <= 23) return { kind: 'free', points: [[91, 55], [94, 30], [81, 137]] };
  return { kind: 'color', points: [[81, 145], [58, 84], [83, 82]] };
}

// Shapes other pictures build on, such as the titanium upgrades.
export const shapes = { SHIFT, DIGITS, LONG, RADIUS, ULNA, WRIST, TORN, MUSCLES, skin: () => handSkin(0, 0) };

// ---- the muscle picture, which the scan sweep starts from --------------------------------

const handAt = (step) => handSkin(1 - amount(step, 5), 1 - amount(step, 6));
export const surface = surfaceOf({
  skinAt: handAt,
  dress(c, step) {
    const skin = handAt(step);
    for (const [a, b, off] of WRAPS) wrap(c, skin, a, b, 3.4, 1 - amount(step, off));
    loose(c, step);
    if (step >= 23) return;
    const rod = L(SPLINT[0], SPLINT[1], 1.9); paint(c, rod, C.cartilage, { round: 2 });
    for (const [a, b] of TAPES) wrap(c, skin.or(rod).grow(1), a, b, 2.2);
  },
  finish(c) { const out = new Canvas(W, H); out.draw(c, SHIFT, 0); return out; },
  muscles(c, m) {
    m.flesh(B([[60, 132], [57, 112], [56, 94], [60, 72], [77, 62], [96, 66], [105, 78], [106, 100], [103, 130], [82, 138]]), 88, m.deep);
    for (const { size: k, bones } of Object.values(DIGITS)) { // fingers, with a pale nail at each tip
      for (let i = bones.length - 1; i > 0; i--) m.flesh(L(bones[i][0], bones[i][1], (i === 1 ? 4.6 : 3.8) * k, (i === 1 ? 3.9 : 2.9) * k), 90, m.colors, 4);
      const [x, y] = bones.at(-1)[1]; m.bone(O(x, y + 2, 1.9, 2.8), 2);
    }
    for (const [p, angle] of MUSCLES.slice(0, 6)) m.flesh(p, angle, m.colors, 5);
    m.flesh(B([[53, 180], [57, 148], [60, 134], [68, 136], [69, 180]]), 92); m.flesh(B([[69, 180], [68, 138], [78, 134], [84, 140], [83, 180]]), 90); m.flesh(B([[83, 180], [85, 138], [95, 134], [103, 138], [106, 180]]), 88);
    for (const [name, { bones }] of Object.entries(DIGITS)) {
      const from = { thumb: [66, 134], index: [74, 134], middle: [78, 134], ring: [83, 134], little: [92, 134] }[name], [[a, b], [, d]] = bones;
      m.tendon([from, [(from[0] * 2 + a[0]) / 3, 118], [a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2], b, d], 1.3, b[0] | 0, m.pale);
    }
    m.sheet([54, 128], [106, 124], 4.4); // the strap across the wrist
  },
});
