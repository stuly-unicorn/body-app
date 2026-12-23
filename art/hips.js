// The right hip seen from behind: sacrum at the left edge, outer hip at the right.
// The pelvis never moves. The thigh bone starts slightly out of its socket and slides home during steps 19-23.
import { Canvas, paint, mix, noise } from './pixel.js';
import { W, H, C, B, L, O, join, done, amount, mixRamp, dull, layer, skinFill, skinEdge, heat, bruise, bone, muscle, band, fan, tearPoints } from './tissue.js';

// ---- anatomy -----------------------------------------------------------

const SIDE = [[97, -20], [98, -4], [105, 10], [115, 26], [124, 46], [130.5, 68], [134, 90], [133, 112], [129, 134], [125, 172]];
const PUFF = [[0, 0, 2, 9, 12, 7, 1, 0, 0, 0], [0, 0, 0, 0, 1, 5, 9, 10, 5, 0]];
const bodyShape = (upper, lower) => B([[-30, 172], [-30, -20], ...SIDE.map(([x, y], i) => [x + PUFF[0][i] * upper + PUFF[1][i] * lower, y])]);

const pelvis = B([[43, 56], [41, 46], [44, 34], [53, 21], [66, 12], [81, 8], [96, 10], [107, 17], [111, 28], [107, 39], [99, 50], [94, 61], [94, 72], [92, 84], [84, 98], [77, 105],
  [75, 113], [71, 122], [62, 127], [53, 123], [50.5, 113], [53, 103], [48, 93], [54, 88], [59, 81], [59, 72], [54, 65], [48, 61]]);
const sacrum = B([[-6, 27], [12, 28], [27, 27], [38, 32], [42, 42], [39, 56], [32, 69], [25, 81], [20, 92], [13, 98], [-6, 98]]);
const tail = join(B([[4, 99], [10, 98], [16, 99], [15, 105], [10, 107], [5, 105]]), B([[7, 106], [13, 106], [12, 114], [9, 115.5], [7.5, 113]]));
const femurNeck = L([79, 86], [106, 98], 7.4, 9.5);
const femurShaft = B([[98, 85], [104, 78], [112, 76], [119, 80], [121, 90], [120, 102], [116, 116], [113, 134], [111, 172], [93, 172], [94, 134], [93, 122], [88, 116], [89, 109], [95, 103]]);
const SOCKET = [77, 87], HEAD = [78, 87], HEAD_R = 14;
const socket = O(...SOCKET, 19);

// ---- soft tissue ---------------------------------------------------------

const MEDIUS = { a: [[46, 14], [57, 38], [73, 54], [92, 66], [108, 77]], b: [[106, 2], [109, 30], [114, 50], [117, 66], [118, 82]], tear: 0.56, tendon: 0.82, strands: 11 };
const MEDIUS_AREA = B([[54, 40], [59, 29], [69, 21.5], [81, 18], [94, 19.5], [103, 26], [109, 36], [126, 50], [134, 94], [100, 96], [72, 70]]); // leaves the rim of the pelvis bare
const MEDIUS_RIM = MEDIUS_AREA.edge().and(O(82, 20, 36, 24));
const PIRI = { a: [[22, 43], [44, 52], [64, 59], [86, 67], [108, 75]], b: [[18, 63], [42, 66], [62, 69], [86, 73], [108, 80]], tear: 0.42, tendon: 0.74, strands: 5 };
const MAX = { a: [[26, 84], [46, 101], [68, 112], [92, 115.5], [117, 108]], b: [[14, 104], [35, 122], [61, 133], [90, 135], [117, 125]], tear: 0.6, tendon: 0.86, strands: 8 };
const MAX_REST = { a: [[34, 44], [56, 66], [84, 80], [114, 88]], b: MAX.a, tendon: 0.8, strands: 14 }; // the part that is cut away, kept as a faint shadow behind the bones
const HAMSTRING = B([[55, 120], [68, 118], [76, 134], [81, 172], [58, 172], [54, 134]]);
const THIGH = B([[119, 104], [124, 118], [122.5, 138], [118, 172], [108, 172], [112, 138], [115, 116]]);

// The far end of each muscle follows the thigh bone. Shapes are made once for each place it can be.
const moved = new Map();
function pulled(name, def, [dx, dy]) {
  const key = `${name}${dx},${dy}`;
  if (!moved.has(key)) { const go = (pts) => pts.map(([x, y], i) => { const w = (i / (pts.length - 1)) ** 2; return [x + dx * w, y + dy * w]; }); moved.set(key, { ...def, a: go(def.a), b: go(def.b) }); }
  return moved.get(key);
}
const ligament = ([dx, dy]) => ({ from: [61, 107], to: [102 + dx, 94 + dy], r: 2.8 });

const SORE = [
  { kind: 'heat', x: 119, y: 92, r: 21 }, { kind: 'bruise', x: 123, y: 128, rx: 13, ry: 20 },
  { kind: 'heat', x: 42, y: 90, r: 21 }, { kind: 'bruise', x: 82, y: 113, rx: 15, ry: 14 },
  { kind: 'swell', x: 122, y: 48, r: 22 }, { kind: 'swell', x: 134, y: 104, r: 22 },
];

const OUT = [6, 3]; // how far the ball starts out of the socket: outward and down
const whole = (...n) => n.every(Number.isInteger);
const rest = (canvas, key, still, drawIt) => (still ? canvas.draw(layer(`hips-${key}`, drawIt), 0, 0) : drawIt(canvas));

const SOFT = [C.bone[1], ...C.bone.slice(1)]; // for ridges that belong to the bone they sit on
function paintSpine(c) {
  paint(c, B([[-6, 20], [27, 20], [31, 22.5], [27, 26], [-6, 26]]), C.cartilage, { round: 3 });
  bone(c, join(B([[-6, 0], [26, 0], [29, 8], [28, 18], [-6, 18]]), L([25, 9], [40, 5], 4.6, 2.6)), 5);
}
function paintJoint(c) { // the arch of the lowest vertebra, reaching over the disc to the sacrum
  bone(c, B([[8, 5], [17, 6], [23, 10], [24, 18], [23, 26], [19, 29], [16, 24], [15, 17], [8, 15]]), 3.5);
  paint(c, L([9, 5], [9, 16], 3.4, 4.2), SOFT, { round: 3.5 });
}
function paintSacrum(c) {
  bone(c, sacrum, 7);
  for (const [x, y] of [[26, 42], [25, 54], [22, 65], [18.5, 76]]) { // the holes where nerves come out
    O(x, y, 3, 2.3).each((i, j) => c.set(i, j, C.bone[1])); O(x, y - 0.4, 2.2, 1.5).each((i, j) => c.set(i, j, C.bone[0]));
    for (const i of [-2, -1, 0, 1]) c.set(x + i, y + 2, C.bone[4]);
  }
  paint(c, join(L([9, 32], [9, 84], 2.6, 1.6), ...[[35, 5], [47, 4.6], [59, 4.2], [70, 3.4]].map(([y, r]) => O(9, y, r * 0.9, r))), SOFT, { round: 3.5 }); // ridge down the middle
  bone(c, tail, 4);
}

// The socket lining: rough scraps at first, then a smooth rim that grows from the top around the inside.
function lining(canvas, grown) {
  const [cx, cy] = SOCKET;
  const ring = O(cx, cy, 19).minus(O(cx, cy, 14.8)), smooth = L([0, 0], [0, 0], 0);
  ring.each((x, y) => {
    const t = ((Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180) / Math.PI + 360) % 360; // 0 right, 90 down, 180 left, 270 up
    if (t < 80 || t > 285) return;
    const along = (250 - t) / 170; // 0 where the joint comes out from under the deep hip muscle, 1 at the bottom
    if (grown && along <= grown) smooth.add(x, y);
    else { const n = noise(x >> 1, y >> 1, 21); if (n > 0.62) canvas.set(x, y, n > 0.86 ? C.torn[2] : C.cartilage[1]); }
  });
  paint(canvas, smooth, C.cartilage, { round: 2.6 });
}
// The side of the ball that faces the socket starts out worn and ragged. It fills in as the rim grows.
const WORN = [0, 2, 4.5, 1.5, 3, 5.5, 4, 1.5, 3.5, 5, 2, 4, 1, 3, 0]; // depth of the wear, from the bottom of the ball around to the top
function wear(canvas, [dx, dy], healed) {
  const cx = HEAD[0] + dx, cy = HEAD[1] + dy;
  O(cx, cy, HEAD_R).each((x, y) => {
    const t = ((Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180) / Math.PI + 360) % 360, i = Math.floor(((t - 100) / 180) * WORN.length);
    if (!(i >= 0 && i < WORN.length)) return;
    const left = HEAD_R - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - WORN[i] * (1 - healed);
    if (left < 0) canvas.set(x, y, C.bone[0]); else if (left < 1.6 && WORN[i] * (1 - healed) > 0.5) canvas.set(x, y, C.bone[1]);
  });
}

export function draw(step, { pulse = 1 } = {}) {
  const canvas = new Canvas(W, H);
  const sore = SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })), upper = sore[4].k, lower = sore[5].k, skin = bodyShape(upper, lower);
  const hot = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) })), bruises = sore.filter((s) => s.kind === 'bruise');
  const seat = done(step, 19, 23) / 5, color = amount(step, 24), gray = 0.35 * (1 - color), knit = (n) => done(step, 7 + n * 3, 9 + n * 3);
  const at = [Math.round(OUT[0] * (1 - seat)), Math.round(OUT[1] * (1 - seat) - 0.2)];

  // 1. Soft tissue.
  skinFill(canvas, skin);
  heat(canvas, skin, hot);
  bruise(canvas, skin, bruises);

  // 2. Bones and the deep muscles between them.
  const flesh = (name, def, n, seed, { area, rim, see } = {}) => {
    const p = knit(n), still = whole(p, color), key = `hips-${name}-${p}-${at}-${color}`, drawIt = (c) => fan(c, pulled(name, def, at), p, seed, { dull: gray });
    let sheet = still ? layer(key, drawIt) : new Canvas(W, H);
    if (!still) drawIt(sheet);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = sheet.get(x, y);
      if (c < 0 || (area && !area.has(x, y))) continue;
      if (see && (pelvis.has(x, y) || femurShaft.has(x - at[0], y - at[1]))) canvas.set(x, y, mix(c, canvas.get(x, y), see)); // bone glowing through
      else canvas.set(x, y, rim?.has(x, y) ? C.muscle[0] : c);
    }
  };
  const quiet = Math.round(color * 8) / 8;
  const ghost = layer('hips-ghost', (c) => fan(c, MAX_REST, 3, 5));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ghost.get(x, y) >= 0 && skin.has(x, y)) canvas.blend(x, y, ghost.get(x, y), 0.2 + 0.12 * color);
  canvas.draw(layer(`hips-quiet-${quiet}`, (c) => { for (const [m, angle] of [[HAMSTRING, 82], [THIGH, 94]]) muscle(c, m, { angle, colors: mixRamp(dull(C.muscle, 0.35 * (1 - quiet)), Array(5).fill(C.flesh), 0.3) }); }), 0, 0);
  canvas.draw(layer('hips-pelvis', (c) => { bone(c, pelvis, 7); socket.and(pelvis).each((x, y) => c.set(x, y, C.bone[0])); }), 0, 0);
  lining(canvas, seat);
  canvas.draw(layer('hips-femur', (c) => { bone(c, join(femurNeck, femurShaft), 7); bone(c, O(...HEAD, HEAD_R), 11); }), ...at);
  if (seat < 1) wear(canvas, at, seat);
  band(canvas, ligament(at), knit(3), 7);
  flesh('piri', PIRI, 1, 2);
  canvas.draw(layer('hips-sacrum', (c) => { paintSpine(c); paintSacrum(c); paintJoint(c); }), 0, 0);
  flesh('medius', MEDIUS, 0, 1, { area: MEDIUS_AREA, rim: MEDIUS_RIM });
  flesh('max', MAX, 2, 3, { see: 0.4 });

  heat(canvas, skin, hot, 0.34);
  skinEdge(canvas, skin, (x, y) => (upper > 0.1 && y > 10 && y < 72) || (lower > 0.1 && y > 56 && y < 138));
  return canvas;
}

export function focus(step) {
  if (step <= 6) { const s = SORE[step - 1]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 7, s.y + 6], [Math.min(140, s.x + 7), s.y - 6]] }; }
  if (step <= 18) return { kind: 'knit', points: tearPoints([pulled('medius', MEDIUS, OUT), pulled('piri', PIRI, OUT), pulled('max', MAX, OUT), ligament(OUT)][Math.floor((step - 7) / 3)]) };
  if (step <= 23) { const a = ((250 - 170 * ((step - 18.5) / 5)) * Math.PI) / 180; return { kind: 'move', points: [[SOCKET[0] + 17 * Math.cos(a), SOCKET[1] + 17 * Math.sin(a)], HEAD, [108, 94]] }; }
  return { kind: 'color', points: [[84, 38], [50, 62], [44, 112], [80, 124]] };
}
