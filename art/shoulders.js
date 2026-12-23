// X-ray view of the right shoulder from behind: spine on the left, arm on the right.
// The four rotator cuff muscles re-knit, then the shoulder blade glides back into place and takes its muscles with it.
import { Canvas, Mask, fill, paint, path, curve, mix, noise } from './pixel.js';
import { surfaceOf } from './section.js';
import { W, H, C, B, L, O, join, done, amount, lerp, layer, skinFill, skinEdge, heat, bruise, bone, fan, tearPoints, wrap } from './tissue.js';

// ---- skin ----------------------------------------------------------------

// [x, y, swollen x, swollen y, which swelling: 0 = top, 1 = outer side, 0.5 = both]
const SKIN = [[-20, -20], [33, -20], [32, -4], [35, 7], [45, 15], [61, 19, 60, 15.5, 0], [80, 22, 80, 14, 0], [98, 24.5, 100, 14, 0], [113, 27, 117, 17.5, 0],
  [125, 34.5, 131.5, 27, 0.5], [133, 47, 141, 43, 1], [137, 64, 144, 63, 1], [138, 84, 143, 84, 1], [137.5, 106, 140, 106, 1], [138.5, 130], [141, 175],
  [107, 175], [104.5, 140], [102.5, 118], [99.5, 107], [96.5, 104.5], [93.5, 109], [91.5, 124], [89, 145], [88, 175], [-20, 175]];
const skinShape = (swell) => B(SKIN.map(([x, y, sx, sy, n]) => { const k = lerp(swell[0], swell[1], n ?? 0); return n === undefined ? [x, y] : [lerp(x, sx, k), lerp(y, sy, k)]; }));

// ---- bones that stay put -----------------------------------------------------

const stroke = (pts, r1, r2 = r1) => { // a rounded bar along a curve, stamped as a row of discs
  const m = new Mask(W, H), c = curve(pts, false, 24);
  c.forEach(([cx, cy], i) => {
    const r = lerp(r1, r2, i / (c.length - 1));
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) m.add(x, y);
  });
  return m;
};
const faded = (t) => C.bone.map((c) => mix(c, C.flesh, t));

const LEVELS = [4, 15.5, 27, 40, 54, 68, 82, 96, 110, 124, 138, 152]; // one per vertebra, from the neck down
const RIBS = [
  [[17, 27], [28, 26], [38, 31], [41, 41]],
  [[17, 40], [34, 37], [50, 43], [58, 57]],
  [[17, 54], [38, 50], [57, 57], [68, 74]],
  [[17, 68], [40, 64], [62, 72], [75, 92]],
  [[17, 82], [42, 78], [65, 87], [79, 108]],
  [[17, 96], [43, 92], [67, 102], [81, 124]],
  [[17, 110], [44, 106], [68, 117], [82, 139]],
  [[17, 124], [44, 121], [68, 132], [81, 153]],
  [[17, 138], [44, 136], [66, 146], [78, 164]],
];
function trunk(canvas) {
  for (const r of [...RIBS].reverse()) paint(canvas, stroke(r, 2.7, 2.3), faded(0.72), { round: 3 });
  const c = faded(0.22), x = 6.5;
  for (const y of [...LEVELS].reverse()) {
    const neck = y < 20, wide = neck ? 14 : 19;
    paint(canvas, join(L([x, y + 1], [x, y + 6], 7), L([x, y + 1], [wide, y - 1.5], 3.2, 2.4)), c, { round: 4 });
    paint(canvas, L([x, y + 1], [x, y + 9], 2.6, 1.7), c, { round: 3 });
  }
}
const COLLARBONE = stroke([[19, 46], [35, 37.5], [51, 29.5], [66, 26.7], [82, 27.6], [98, 31]], 3.2, 3.6);
const BALL = O(106, 57.5, 13.2), ARM = join(L([115, 53], [117, 62], 6.4, 6.4), L([111, 64], [117, 82], 9.5, 6.4), L([117, 82], [122, 170], 6.2, 6.2));

// ---- the shoulder blade and its muscles ----------------------------------------

const PIVOT = [96, 58], TILT = (8 * Math.PI) / 180, SLIDE = [-3, 1]; // how far it has winged away at the start
const BLADE = [[41, 39], [47, 36], [58, 39.5], [72, 44.5], [84, 47], [92, 47.5], [95.5, 50], [95, 58], [96, 65.5], [93.5, 73], [88, 83], [79, 96.5], [69.5, 109], [61, 118.5], [54, 121], [49, 116], [45, 101], [41, 82], [39, 62], [39, 48]];
const RIDGE = [[46, 60], [54, 58], [70, 51.5], [84, 43.5], [96, 36]];
const ACROMION = [[92, 38], [97, 32], [105, 29], [112, 30], [115.5, 33.5], [113, 37.5], [104, 38], [97, 42]];
const SOCKET = [[95.5, 51], [94.4, 58], [95.8, 65]];

// Muscle edges run from the blade to the arm. The third number is how much a point follows the blade.
const CUFF = [
  { name: 'top', tear: 0.47, tendon: 0.7, strands: 7,
    a: [[48, 42, 1], [58, 35.5, 1], [72, 33.5, 0.9], [87, 35.5, 0.6], [100, 39.5, 0.2], [111, 45, 0]], b: [[47, 55, 1], [58, 53, 1], [72, 48, 1], [86, 42.5, 0.7], [98, 43.5, 0.2], [108, 48.5, 0]] },
  { name: 'back', tear: 0.56, tendon: 0.78, strands: 9,
    a: [[49, 61.5, 1], [61, 58, 1], [76, 52, 1], [88, 50.5, 0.7], [98, 53, 0.2], [108, 51.5, 0]], b: [[52, 101, 1], [62, 92, 1], [73, 79, 1], [85, 67.5, 0.7], [97, 59.5, 0.2], [109.5, 60.5, 0]] },
  { name: 'lower', tear: 0.44, tendon: 0.78, strands: 4,
    a: [[54, 102, 1], [64, 91, 1], [76, 76.5, 1], [87, 67.5, 0.6], [98, 65, 0.2], [108, 63.5, 0]], b: [[58, 107, 1], [70, 96, 1], [82, 82, 1], [91, 74, 0.6], [100, 69.5, 0.2], [109, 70.5, 0]] },
  { name: 'front', tear: 0.56, tendon: 0.8, strands: 9,
    a: [[45, 45, 1], [60, 45, 1], [78, 49, 1], [94, 53, 0.5], [106, 56, 0]], b: [[53, 112, 1], [68, 116, 1], [84, 109, 0.9], [98, 94, 0.5], [112, 73, 0]] },
];

// Everything that rides on the blade, for one position: away 1 = winged, 0 = where it belongs.
const poses = new Map();
function pose(away) {
  if (poses.has(away)) return poses.get(away);
  const s = Math.sin(TILT * away), c = Math.cos(TILT * away);
  const put = ([x, y, w = 1]) => {
    const dx = x - PIVOT[0], dy = y - PIVOT[1];
    return [lerp(x, PIVOT[0] + dx * c - dy * s + SLIDE[0] * away, w), lerp(y, PIVOT[1] + dx * s + dy * c + SLIDE[1] * away, w)];
  };
  const body = B(BLADE.map(put)), plate = new Canvas(W, H), ridge = new Canvas(W, H);
  bone(plate, body, 4);
  bone(ridge, join(stroke(RIDGE.map(put), 1.9, 3.5), B(ACROMION.map(put))), 4);
  path(curve(SOCKET.map(put), false, 5), (x, y) => { plate.set(x, y, C.cartilage[2]); plate.set(x - 1, y, C.cartilage[3]); });
  const shadow = new Mask(W, H), [sx, sy] = [Math.round(-5 * away), Math.round(4 * away)];
  body.grow(1).each((x, y) => shadow.add(x + sx, y + sy));
  const p = { put, plate, ridge, shadow: shadow.minus(body.grow(1)), thin: body.shrink(4), cuff: CUFF.map((m) => {
    const a = m.a.map(put), b = m.b.map(put);
    return { ...m, a, b, bed: fill(W, H, [...curve(a, false), ...curve(b, false).reverse()]) };
  }) };
  if (poses.size > 8) poses.delete(poses.keys().next().value);
  poses.set(away, p);
  return p;
}

// Uneven tendon roots gripping the ball, so the ends do not look cut off.
function roots(canvas, { a, b }, seed) {
  const end = (e) => { const [p, q] = e.slice(-2), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [q[0], q[1], (q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const [p, q] = [end(a), end(b)], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) * 2;
  for (let i = 0; i <= n; i++) {
    const u = i / n, [x, y, dx, dy] = p.map((v, k) => lerp(v, q[k], u)), strand = Math.floor(u * 5.99), reach = 5 * noise(strand, 3, seed);
    for (let d = -1; d <= reach; d += 0.5) canvas.set(Math.floor(x + dx * d), Math.floor(y + dy * d), mix(C.tendon[[3, 4, 2, 3, 2, 1][strand]], C.bone[3], d < 1 ? 0 : 0.35));
  }
}

// ---- soft tissue shown only as a hint --------------------------------------------

const GHOSTS = [ // deltoid, then trapezius
  [[113, 30], [128, 44], [133, 66], [131, 90], [126, 112]], [[116, 40], [124, 54], [127.5, 72], [127, 90], [124, 106]], [[104, 78], [110, 92], [117, 106], [121, 116]],
  [[34, 8], [48, 18], [66, 23], [86, 26]], [[24, 6], [32, 20], [50, 26], [70, 25]], [[22, 88], [36, 76], [44, 64]], [[21, 108], [34, 92], [42, 72]],
];
const ghosts = (canvas) => { for (const g of GHOSTS) { let i = 0; path(curve(g, false, 6), (x, y) => { if (i++ % 4 < 2) canvas.set(x, y, mix(C.flesh, C.muscle[3], 0.42)); }); } };

// ---- the picture --------------------------------------------------------------

const SORE = [ // cleared one per step during steps 1-6
  { kind: 'heat', x: 68, y: 29, r: 22 }, { kind: 'bruise', x: 127, y: 98, rx: 13, ry: 21 },
  { kind: 'heat', x: 49, y: 98, r: 28 }, { kind: 'bruise', x: 29, y: 74, rx: 11, ry: 24 },
  { kind: 'swell', x: 107, y: 32, r: 23 }, { kind: 'swell', x: 124, y: 56, r: 24 },
];
const TAPE = [[[100, 124], [141, 119], 23], [[100, 131], [142, 126], 24]]; // [from, to, step that removes it]

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })), swell = [sore[4].k, sore[5].k], skin = skinShape(swell);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) }));
  const p = pose(1 - done(step, 19, 22) / 4), gray = 0.35 * (1 - done(step, 23, 24) / 2);
  const cuff = (i, c = canvas) => fan(c, p.cuff[i], done(step, 7 + i * 3, 9 + i * 3), i + 1, { dull: gray });

  // 1. Skin, heat and bruises, then the bones that stay put.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise'));
  canvas.draw(layer('shoulders-back', (c) => { ghosts(c); trunk(c); }), 0, 0);
  bruise(canvas, skin, sore.filter((s) => s.kind === 'bruise').map((s) => ({ ...s, k: s.k * 0.45 })));
  canvas.draw(layer('shoulders-collarbone', (c) => paint(c, COLLARBONE, faded(0.13), { round: 4 })), 0, 0);

  // 2. The front muscle lies under the blade, and the thin middle of the blade lets it show through.
  p.shadow.each((x, y) => { if (skin.has(x, y)) canvas.blend(x, y, C.bone[0], 0.6); });
  const front = new Canvas(W, H);
  cuff(3, front);
  canvas.draw(front, 0, 0);
  p.plate.data.forEach((c, i) => {
    if (c < 0) return;
    const x = i % W, y = (i - x) / W;
    canvas.set(x, y, p.thin.d[i] ? mix(canvas.data[i], c, front.data[i] < 0 ? 0.88 : 0.72) : c);
  });
  canvas.draw(layer('shoulders-arm', (c) => {
    bone(c, ARM, 6);
    paint(c, BALL, C.bone, { round: 11 });
    BALL.each((x, y) => { // pale blue cartilage where the ball meets the socket
      const dx = x + 0.5 - 106, dy = y + 0.5 - 57.5, k = C.bone.indexOf(c.get(x, y));
      if (k > 0 && Math.hypot(dx, dy) > 10.8 && -0.93 * dx - 0.36 * dy > 6) c.set(x, y, C.cartilage[Math.max(1, k - 1)]);
    });
  }), 0, 0);

  // 3. The other three cuff muscles, then the ridge and the bony tip of the shoulder over the top one.
  for (const i of [2, 1, 0]) {
    if (step < 9 + i * 3) p.cuff[i].bed.each((x, y) => canvas.blend(x, y, C.torn[0], 0.82)); // dark bed, so the tear and its threads stand out from the bone
    cuff(i);
    roots(canvas, p.cuff[i], i);
  }
  canvas.draw(p.ridge, 0, 0);

  // 4. Heat glaring over the top, the outline and the tape.
  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (swell[0] > 0.1 && x > 58 && x < 122 && y < 40) || (swell[1] > 0.1 && x > 118 && y < 108));
  for (const [a, b, off] of TAPE) wrap(canvas, skin, a, b, 3.2, 1 - amount(step, off));
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 7, s.y + 6], [s.x + 7, s.y - 6]] }; }
  if (step <= 18) {
    const i = Math.floor((step - 7) / 3), points = tearPoints(pose(1).cuff[i]);
    return { kind: 'knit', points: i === 3 ? points.slice(2) : points }; // the front muscle only shows past the edge of the blade
  }
  if (step <= 22) return { kind: 'move', points: [[41, 42], [39, 62], [43, 90], [53, 119], [75, 95]].map(pose(1 - (step - 18) / 4).put) };
  return { kind: 'color', points: [[62, 44], [66, 72], [78, 90], [88, 99]] };
}

// ---- the muscle picture, which the scan sweep starts from --------------------------------

export const surface = surfaceOf({
  skinAt: (step) => skinShape([1 - amount(step, 5), 1 - amount(step, 6)]),
  dress(c, step) { const skin = skinShape([1 - amount(step, 5), 1 - amount(step, 6)]); for (const [a, b, off] of TAPE) wrap(c, skin, a, b, 3.2, 1 - amount(step, off)); },
  muscles(c, m) {
    m.flesh(B([[30, 90], [44, 62], [62, 54], [100, 84], [100, 110], [60, 122], [30, 118]]), 60, m.deep);
    m.flesh(B([[104, 104], [112, 98], [122, 116], [132, 110], [137, 128], [141, 180], [107, 180], [104, 140], [102, 118]]), 92); // back of the arm
    m.flesh(B([[8, 158], [24, 122], [38, 104], [50, 112], [60, 123], [80, 116], [94, 108], [91, 130], [88, 180], [-20, 180], [-20, 160]]), 132);
    m.flesh(B([[52, 110], [64, 99], [82, 91], [100, 91], [110, 96], [100, 107], [82, 114], [64, 121], [55, 121]]), 158);
    m.flesh(B([[45, 66], [60, 56], [78, 62], [96, 74], [108, 91], [98, 92], [80, 90], [62, 98], [51, 109], [45, 92]]), 20);
    m.flesh(B([[-20, -20], [32, -20], [33, -4], [37, 8], [48, 17], [66, 22], [90, 26], [110, 30], [112, 35], [98, 41], [80, 48], [62, 55], [48, 64], [38, 84], [24, 118], [9, 156], [-20, 170]]), 28);
    m.flesh(B([[64, 55], [84, 46], [100, 39], [110, 46], [119, 70], [124, 98], [127, 121], [119, 111], [108, 91], [94, 74], [78, 62]]), 48);
    m.flesh(B([[101, 38], [114, 30], [126, 36], [134, 49], [137, 66], [136, 88], [132, 108], [127, 122], [124, 98], [119, 70], [111, 47]]), 74);
    m.tendon([[56, 57], [76, 49], [94, 41], [110, 33]], 2, 3, m.pale); // the bony ridge
    for (const y of LEVELS) m.bone(O(5, y + 3, 4.4, 3), 3);
  },
});

// ---- the parts that become titanium ----------------------------------------------

export const shapes = {
  skin: () => skinShape([0, 0]), COLLARBONE, BALL, ARM, GHOSTS, faded, roots,
  RIDGE: stroke(RIDGE, 1.9, 3.5), TIP: B(ACROMION), BLADE: B(BLADE), SOCKET, muscles: pose(0).cuff, thin: pose(0).thin,
  behind(c) { c.draw(layer('shoulders-back', (k) => { ghosts(k); trunk(k); }), 0, 0); },
};
