// The right hand, wrist and forearm from the back of the hand, fingers up, thumb on the left, in fine detail. Same anatomy as ../hands.js,
// a little smaller than twice the size, so the forearm with its muscles (and later the winch) fits into the picture too.
import { FW, FH, P, FILM, INK, WHITE, TAU, Mask, B, L, O, T, join, slab, lerp, mix, clamp, turn, wave, tone, shades, sheet, stamp, clipped, track, tubeMap, solid, bone, cartilage, muscle, band, flow, spark, crack, glint, halo, sphere, rod, wrap, skinLine, plate, screw, cable, carbon, piston, gear, reactor, coolant, energy, armor, jet, section } from './kit.js';
import { depth } from '../pixel.js';

const K = 1.74, Q = ([x, y]) => [x * K + 12, y * K + 2], U = (points) => points.map(Q), Z = (points) => B(U(points)); // coordinates of ../hands.js to this picture
const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); }; // things that never change are made once

// ---- anatomy ------------------------------------------------------------------------------

// Joint points from the wrist to the tip: the long hand bone, then the finger bones. size scales the widths.
const DIGITS = Object.fromEntries(Object.entries({
  thumb: { size: 1.1, bones: [[[57.5, 98.5], [42.5, 83]], [[41, 80.5], [31.5, 66]], [[30, 63.5], [24.5, 53.5]]] },
  index: { size: 1, bones: [[[71.5, 98], [64.5, 66]], [[63.8, 63], [59.8, 41.5]], [[59.1, 38.5], [56.7, 26.5]], [[56, 23.5], [54.4, 15]]] },
  middle: { size: 1.04, bones: [[[79.5, 98.5], [77, 63.5]], [[76.9, 60.5], [76.7, 36.5]], [[76.7, 33.5], [76.8, 19.5]], [[76.8, 16.5], [76.9, 8.5]]] },
  ring: { size: 0.96, bones: [[[88, 99.5], [89.5, 67.5]], [[89.9, 64.5], [93.2, 42]], [[93.7, 39], [95.8, 26]], [[96.2, 23], [97.6, 14.5]]] },
  little: { size: 0.86, bones: [[[95.5, 101], [101.5, 73]], [[102.5, 70], [108.9, 53]], [[110, 50], [113.4, 41.5]], [[114.5, 38.5], [117.6, 31]]] },
}).map(([name, { size, bones }]) => [name, { name, size, bones: bones.map(U) }]));
const FINGERS = Object.values(DIGITS), NAMES = Object.keys(DIGITS);

// Shape around a straight line from a to b. profile: [how far along 0..1, half width] pairs.
const along = (a, b, profile) => { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), side = (s) => profile.map(([t, r]) => [a[0] + dx * t - (dy / len) * r * K * s, a[1] + dy * t + (dx / len) * r * K * s]); return B([...side(1), ...side(-1).reverse()]); };
const LONG = FINGERS.map(({ size: s, bones }) => bones.map(([a, b], i) => {
  const [base, mid, head] = (i === 0 ? [4.3, 2.9, 4.7] : i === bones.length - 1 ? [3.5, 2.1, 2.9] : i === 1 ? [4.6, 2.8, 3.8] : [4, 2.5, 3.4]).map((r) => r * s);
  if (i === 0) return along(a, b, [[0, base * 0.7], [0.05, base], [0.14, base * 0.92], [0.32, mid], [0.62, mid], [0.82, head * 0.86], [0.92, head], [0.99, head * 0.62]]);
  return i === bones.length - 1 ? along(a, b, [[0, base * 0.72], [0.1, base], [0.3, base * 0.8], [0.55, mid], [0.78, head], [0.97, head * 0.65]]) : along(a, b, [[0, base * 0.72], [0.06, base], [0.17, base * 0.9], [0.42, mid], [0.7, mid], [0.88, head], [0.98, head * 0.78]]);
}));
const RADIUS = B([[125, 330], [126, 298], [126, 262], [123.6, 242], [120.6, 227], [119.6, 214], [125, 211.4], [134, 217.6], [146, 222], [157.4, 223], [159, 229], [154.6, 241], [149, 257], [146.4, 280], [146, 330]]);
const ULNA = B([[170, 330], [168, 292], [166.4, 262], [164.4, 240], [163.6, 227.6], [168, 223.8], [175.4, 223.8], [178.6, 217.6], [182.6, 219.4], [182.6, 232], [180.4, 248], [181.4, 270], [184, 330]]);
const WRIST = [ // thumb side to little-finger side: the row next to the forearm, then the row next to the hand
  Z([[62.4, 113], [64, 109.8], [68.5, 109.5], [72.5, 113], [74, 118], [72.5, 122], [67.5, 121], [64, 117.5]]),
  Z([[77, 117], [81.5, 115.8], [85.6, 117.3], [86.2, 121.5], [83, 124.3], [78, 124], [76, 120.5]]),
  Z([[88.6, 113.5], [93, 112.4], [96.2, 114.5], [96, 118.5], [92.5, 121.5], [89, 120.3]]),
  O(...Q([96.6, 120.4]), 5.4, 5.4),
  Z([[58.4, 102], [63, 100.6], [66.4, 103], [66, 106.6], [61.5, 108.4], [58, 106]]),
  Z([[68.8, 102], [73, 101], [74.6, 104], [73.8, 108], [70.2, 108], [68.3, 105.5]]),
  Z([[77.7, 102], [82.6, 101.5], [84.6, 105], [84, 110], [81.8, 113.4], [78.8, 113.4], [77, 108]]),
  Z([[88, 103.2], [93.5, 103.4], [98, 105.3], [96.6, 109.2], [91, 110.6], [88, 109]]),
].map((m) => m.shrink(1));

// Muscles of the palm, back to front, then those of the forearm.
const PALM = [
  { a: [[147, 126], [126, 128], [104, 131], [84, 137]], b: [[150, 170], [129, 163], [108, 152], [85, 145]], tendon: 0.86, strands: 6 }, // pulls the thumb in
  { a: [[108, 196], [97, 181], [84, 163], [73, 145]], b: [[121, 184], [106, 170], [91, 154], [78, 141]], tendon: 0.88, strands: 3 }, // ball of the thumb
  { a: [[137, 173], [132, 150], [128, 132], [131, 110]], b: [[149, 173], [148, 150], [146, 132], [139, 108]], tendon: 0.8, strands: 2 }, // between the long hand bones
  { a: [[151, 174], [148.5, 150], [147.5, 132], [152, 110]], b: [[164, 174], [165.6, 150], [166, 134], [158, 110]], tendon: 0.8, strands: 2 },
  { a: [[167, 176], [167, 152], [168, 136], [173, 118]], b: [[178, 178], [183, 155], [186, 140], [181, 120]], tendon: 0.8, strands: 2 },
  { a: [[180, 190], [186, 166], [190, 146], [193, 124]], b: [[188, 200], [197, 174], [199.6, 150], [198.6, 126]], tendon: 0.88, strands: 3 }, // edge of the hand
  { a: [[98, 154], [105, 146], [111, 134], [116.4, 116]], b: [[135, 170], [132, 150], [126, 133], [120, 114]], tendon: 0.86, strands: 5 }, // the thick web between thumb and pointing finger
];
const FOREARM = [
  { a: [[88, 316], [96, 288], [104, 264], [114, 236]], b: [[106, 316], [109, 288], [113, 264], [119, 234]], tendon: 0.72, strands: 3 }, // bends the elbow, holds on at the wrist
  { a: [[104, 316], [109, 290], [114, 266], [121, 236]], b: [[124, 316], [125, 290], [123, 266], [125, 236]], tendon: 0.7, strands: 3 }, // lifts the wrist, thumb side
  { a: [[203, 316], [200, 288], [195, 264], [188, 236]], b: [[218, 316], [212, 288], [204, 264], [193, 236]], tendon: 0.74, strands: 2 }, // bends the wrist
  { a: [[185, 316], [185, 288], [183.6, 264], [181, 236]], b: [[205, 316], [201, 288], [195, 264], [186, 236]], tendon: 0.72, strands: 3 }, // lifts the wrist, little-finger side
];
const THUMB_BELLY = { a: [[146, 282], [136, 266], [127, 250], [121.6, 232]], b: [[142, 306], [128, 288], [120, 268], [117.6, 236]], tendon: 0.72, strands: 3 }; // crosses the forearm bone to the thumb
const OPENER = { a: [[132, 318], [135, 292], [139, 268], [142, 246]], b: [[168, 318], [167, 292], [165, 268], [161, 246]], tendon: 0.7, strands: 4 }; // opens the four fingers
// Its four tendons: under the wrist band, then fanned out to the knuckles. level: when each one turns to carbon fiber.
const CORDS = {
  index: { level: 12, knit: 2, at: [[143, 262], [141, 246], [139, 230], [138, 214], [137.4, 196], [137, 174], [135.4, 152], [131.6, 134], [127, 118], [123, 102]], reel: [[131, 266], [131.4, 254], [135, 238], [138, 226]] },
  middle: { level: 11, knit: 2, at: [[150, 262], [148.4, 246], [147, 230], [146.4, 214], [146, 196], [145.4, 172], [143.8, 150], [143.6, 134], [144.6, 118], [145.6, 99]], reel: [[138, 256], [141, 246], [145, 236], [146.6, 226]] },
  ring: { level: 13, knit: 3, at: [[157, 262], [157.6, 246], [157.8, 230], [158, 214], [158.6, 196], [160, 174], [161.6, 150], [164, 134], [167.6, 118], [169.6, 102]], reel: [[166, 256], [163, 246], [159.4, 236], [158, 226]] },
  little: { level: 14, knit: 3, at: [[164, 262], [165, 246], [166, 230], [167, 214], [168.6, 196], [172, 176], [177.6, 156], [183.6, 138], [188.6, 126], [192, 113]], reel: [[173, 266], [172.6, 254], [169.4, 238], [167.2, 226]] },
};
const TEAR = 0.61, LINKS = [[[163, 140], [154, 134], [145, 130]], [[165, 135], [175, 139], [183, 139]]]; // small bridges between the tendons
const THUMB_CORD = [[127, 200], [119, 172], [104, 151], [90, 138], [77, 122], [66, 111]], BELT = [[121, 229], [138, 231], [160, 232], [182, 231]]; // the wrist band
const LIGAMENTS = [{ at: [[120.4, 219], [115, 203], [116.4, 186]], r: 4 }, { at: [[182.6, 222], [187.4, 204], [183, 185]], r: 4 }];

// Vessels and nerves. Along a finger they run beside the bones: -1 is the left side of the finger, 1 the right side.
const AXIS = Object.fromEntries(FINGERS.map((f) => [f.name, track([f.bones[1][0], ...f.bones.slice(1).map((b) => b[1])])]));
const beside = (name, way) => [0.04, 0.2, 0.4, 0.6, 0.8, 0.98].map((s) => AXIS[name].at(s, way * lerp(8.8, 6, s) * lerp(1, DIGITS[name].size, 0.9)).slice(0, 2));
const ARTERIES = [
  [[193, 316], [190, 272], [188, 240], [184, 214], [180, 192], [172, 168], [160, 152], [144, 146], [128, 148], [114, 160]], // from the forearm into the arch of the palm
  [[116, 316], [117, 288], [115, 262], [113, 240], [111, 220], [110, 204], [113, 184], [118, 172], [114, 160]],
  [[114, 176], [98, 176], [84, 160], [75, 145], ...beside('thumb', -1)], [[127, 149], [118, 130], ...beside('index', -1)], [[139, 146], [136.6, 126], ...beside('middle', -1)], [[157, 150], [157, 130], ...beside('ring', -1)], [[173, 168], [176, 146], [178.6, 130], ...beside('little', -1)],
].map(track);
const VEINS = [
  [[99, 316], [104, 284], [110, 258], [113, 236], [111.6, 214], [109, 196], [112, 180], [125, 167], [140, 160], [156, 158], [172, 164], [184, 177]], [[184, 177], [189, 196], [191.4, 224], [197, 256], [204, 284], [209, 316]],
  [[142, 108], [141.4, 134], [140, 160]], [[160, 112], [156, 136], [156, 158]], [[182, 122], [178, 142], [172, 164]],
].map(track);
const TRUNK = [[167, 316], [166.4, 288], [164, 262], [159, 240], [153, 222], [152, 206], [151, 192]], EDGE = [[199, 316], [196, 270], [189.6, 238], [184, 212], [181, 196]];
const NERVES = [ // the median nerve to the thumb and the first fingers, the other one to the edge of the hand
  [...TRUNK, [132, 174], [110, 152], [94, 138], ...beside('thumb', 1)], [...TRUNK, [142, 160], [137.6, 135], [134, 116], ...beside('index', 1)], [...TRUNK, [154.6, 160], [156, 132], ...beside('middle', 1)],
  [...EDGE, [174, 166], [178, 138], ...beside('ring', 1)], [...EDGE, [192, 170], [197, 146], [199, 130], ...beside('little', 1)],
].map(track);

const CRACKS = [[[65, 111], [67, 113], [67, 115], [70, 118], [70, 120]], [[54.4, 86.4], [50.6, 88.6], [52, 91], [48.6, 92.4], [48.6, 95.4]], [[100, 85], [101.4, 87.6], [98.4, 90], [99.6, 92.6], [97.4, 95]], [[59, 46], [62, 48], [60, 51], [63, 53]]].map(U), GOLD = CRACKS.map(track);
const SORE = [
  { kind: 'heat', x: 113, y: 197, r: 29 }, { kind: 'bruise', x: 102, y: 138, rx: 24, ry: 25 }, { kind: 'heat', x: 184, y: 192, r: 29 },
  { kind: 'bruise', x: 158, y: 98, rx: 29, ry: 22 }, { kind: 'swell', x: 120, y: 68, r: 32 }, { kind: 'swell', x: 151, y: 219, r: 42 },
];
const WRAPS = [[[88, 279], [214, 271], 24], [[91, 267], [211, 259], 24], [[94, 255], [208, 247], 23]];
const SPLINT = U([[99.6, 62], [104.6, 17]]), TAPES = [[[84.6, 56.6], [100.4, 58.6]], [[85, 51.8], [101, 53.8]], [[87.4, 32.5], [104, 34.7]], [[88, 27.6], [104.4, 29.8]]].map(U); // holds the ring finger still

// ---- skin --------------------------------------------------------------------------------------

const SIDES = [
  [[43, 186]], [[48, 168]], [[53, 150]], [[56.6, 136], [54, 137]], [[56.4, 124], [49, 123]], [[54.4, 114], [45, 112]], [[52, 102], [47, 103]], [[50, 92]], [[55, 78]], [[57.5, 66]], [[64, 59]], [[77, 56]], [[90, 59]],
  [[101, 66]], [[107.5, 76]], [[108.8, 90]], [[107.4, 104], [110, 104]], [[105.4, 116], [113.5, 116]], [[104.6, 126], [111.5, 127]], [[106, 138], [108.5, 139]], [[110, 152]], [[115, 168]], [[120, 186]],
], WEB = Z([[58, 64], [54, 77], [43, 80], [46, 96], [62, 96]]);
const rounded = (m, r) => { const out = m.map((i) => !m.d[i]), d = depth(out, r + 2), wide = m.map((i) => d[i] <= r), e = depth(wide, r + 2); return m.map((i) => e[i] > r); }; // fills sharp corners, such as those between the fingers
function skin(fingers, wrist) { // both 0 (healthy) to 1 (swollen)
  let m = B(U(SIDES.map(([p, q = p]) => [lerp(p[0], q[0], wrist), lerp(p[1], q[1], wrist)]))).or(WEB);
  for (const { name, size, bones } of FINGERS) {
    const thumb = name === 'thumb', puff = (i) => 1 + fingers * (thumb || name === 'little' ? 0.08 : [0.06, 0.15, 0.25, 0.26][i]), mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = bones.length;
    const stops = thumb ? [[Q([59, 105]), 14.6, 0], [bones[0][1], 12.6, 1], [mid(bones[1]), 11.4, 1], [bones[1][1], 11.6, 2], [mid(bones[2]), 10.8, 2], [bones[2][1], 8.8, 2]]
      : [[bones[0][1], 12.8, 0], [mid(bones[1]), 11.8, 1], [bones[1][1], 12.2, 1], [mid(bones[2]), 11, 2], [bones[2][1], 11, 2], [bones[n - 1][1], 8.6, 3]];
    for (let i = 0; i + 1 < stops.length; i++) m = m.or(L(stops[i][0], stops[i + 1][0], stops[i][1] * size * puff(stops[i][2]), stops[i + 1][1] * size * puff(stops[i + 1][2])));
  }
  return rounded(m, 4);
}

// ---- drawing the living hand --------------------------------------------------------------------

const tubes = (c, list, r, colors, alpha = 0.9) => { const m = join(...list.map((p) => T(p.points.filter((_, i) => i % 6 === 0 || i === p.points.length - 1), r))); m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.55 * alpha)); solid(c, m, colors, { round: Math.max(2, r * 1.4), grain: 0.2, rim: 0, outline: false, alpha }); }; // many vessels of one kind in one go
const joints = (d) => d.bones.slice(1).map(([p], i) => { const [, e] = d.bones[i], f = Math.atan2(p[1] - e[1], p[0] - e[0]), w = [4.5, 3.8, 3.3][i] * d.size * K; return { x: (p[0] + e[0]) / 2, y: (p[1] + e[1]) / 2, f, w, on: (o, s) => [(p[0] + e[0]) / 2 - Math.sin(f) * o + Math.cos(f) * s, (p[1] + e[1]) / 2 + Math.cos(f) * o + Math.sin(f) * s] }; });
const JOINTS = FINGERS.map(joints);
// The nail and the fine net of vessels in the soft tip of a finger.
function nail(c, { size, bones }) {
  const [a, b] = bones.at(-1), f = Math.atan2(b[1] - a[1], b[0] - a[0]), at = (s, o) => [b[0] + Math.cos(f) * s - Math.sin(f) * o, b[1] + Math.sin(f) * s + Math.cos(f) * o];
  for (let v = 0; v <= 1; v += 0.02) { const g = (v - 0.5) * Math.PI, [x, y] = at(-4 + Math.cos(g) * 9 * size, Math.sin(g) * 5.8 * size); c.set(x, y, mix(P.cartilage[5], INK, 0.15)); }
  for (let i = 0; i < 9; i++) { const g = (i / 8 - 0.5) * 2.2, [x, y] = at(0.6 + Math.cos(g) * 2.6 * size, Math.sin(g) * 4.4 * size); c.set(x, y, P.blood[i % 2 ? 6 : 8]); }
}
function skeleton(c) {
  const pads = [];
  for (const j of JOINTS.flat()) pads.push(L(j.on(-j.w * 0.7, 0), j.on(j.w * 0.7, 0), 2.4)); // the smooth lining of every joint
  pads.push(join(...WRIST).grow(2), T([[123, 210], [134, 215], [147, 219.6], [158, 220]], 2.2), O(172, 220.6, 8.6, 3)); cartilage(c, join(...pads), 3);
  bone(c, join(RADIUS, ULNA), { round: 11, seed: 4 });
  bone(c, WRIST[3], { round: 5, seed: 8 }); bone(c, join(WRIST[0], WRIST[2], WRIST[5]), { round: 8, seed: 5 }); bone(c, join(WRIST[1], WRIST[4], WRIST[7]), { round: 8, seed: 6 }); bone(c, WRIST[6], { round: 8, seed: 7 });
  bone(c, join(LONG[1][0], LONG[3][0]), { round: 7, seed: 9 }); bone(c, join(LONG[0][0], LONG[2][0], LONG[4][0], ...LONG.flatMap((l) => l.slice(1))), { round: 7, seed: 10 });
  // Fine beams near the ends of the long bones, two small bones at the thumb joint, and the ridge on the forearm bone where a tendon turns.
  FINGERS.forEach((d) => d.bones.forEach(([a, b], i) => { const p = track([a, b]); for (const o of [-3, 0, 3]) for (const [s0, s1] of [[0.07, 0.26], [0.76, 0.93]]) for (let s = s0; s < s1; s += 0.9 / p.len) { const [x, y] = p.at(s, o * (s0 < 0.5 ? 1.2 - s * 2 : s) * (i ? 0.75 : 1)); c.blend(x, y, P.bone[3], 0.28); c.blend(x + 1, y, P.bone[12], 0.18); } }));
  for (const [x, y] of [[80, 151], [90.6, 141]]) solid(c, O(x, y, 2.6), P.bone, { round: 2 });
  for (const g of [[[124, 217], [128, 232], [131, 256]], [[134, 221], [135, 236], [136, 262]], [[148, 225], [144, 240], [141, 262]], [[168, 227], [171, 242], [172, 262]], [[178, 227], [177, 242], [176, 262]]]) { const p = track(g); for (let i = 0; i <= p.len; i++) { const [x, y] = p.at(i / p.len); c.blend(x, y, P.bone[3], 0.3 * (1 - i / p.len)); c.blend(x + 1, y, P.bone[12], 0.25 * (1 - i / p.len)); } }
  for (const j of JOINTS.flat()) for (const way of [-1, 1]) band(c, [j.on(way * j.w * 0.96, -5.4), j.on(way * j.w * 1.06, 0), j.on(way * j.w * 0.94, 5)], 1.1, { seed: 3, flare: 0.4 }); // the straps at both sides of every finger joint
}
const ivory = () => once('bones', () => sheet(skeleton));

// ---- the machine ------------------------------------------------------------------------------------

const halved = (m, y) => slab(m, (_, v) => v < y || v > y + 1);
const METAL = [ // steps 25 to 32: one plate per bone, never across a joint
  () => ({ big: [halved(RADIUS.shrink(2), 251), halved(ULNA.shrink(2), 269)], screws: [[126, 221], [151, 228], [128, 243], [142, 243], [131, 262], [131, 292], [142, 292], [169, 230], [177, 226], [170, 288], [179, 288], [175, 278]], vents: [[131, 226, 9, 2], [131, 230, 9, 2], [131, 234, 9, 2], [132, 274, 8, 2], [132, 278, 8, 2]] }),
  () => ({ small: WRIST.map((m) => m.shrink(2)), screws: [[153, 210], [180, 211], [120, 184], [136, 184], [152, 190], [176, 188]] }),
  () => ({ small: LONG.map((l) => l[0].shrink(2)), screws: FINGERS.flatMap(({ bones: [[a, b]] }) => [0.09, 0.9].map((s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)])) }),
  ...FINGERS.map((d, f) => () => ({ small: LONG[f].slice(1).map((m) => m.shrink(1)), screws: d.bones.slice(1).map(([a, b]) => [lerp(a[0], b[0], 0.2), lerp(a[1], b[1], 0.2)]), vents: d.bones.slice(1, -1).flatMap(([a, b]) => [0.46, 0.56, 0.66].map((s) => [Math.round(lerp(a[0], b[0], s)) - 2, Math.round(lerp(a[1], b[1], s)), 4, 2])) })),
];
const plates = (n) => once(`plates${n}`, () => sheet((c) => {
  const all = METAL.slice(0, n).map((f) => f()), big = all.flatMap((p) => p.big ?? []), small = all.flatMap((p) => p.small ?? []);
  if (big.length) plate(c, join(...big), { bevel: 4, engrave: 5, screws: all[0].screws, vents: all[0].vents, seams: [[[122, 238], [158, 236]], [[164, 240], [184, 240]]], size: 2 });
  if (small.length) { const rest = all.slice(1), odd = small.filter((_, i) => i % 2), even = small.filter((_, i) => i % 2 === 0); for (const list of [odd, even]) if (list.length) plate(c, join(...list), { bevel: 3, engrave: 0, screws: rest.flatMap((p) => p.screws), vents: rest.flatMap((p) => p.vents ?? []), size: 2 }); }
}));

const pull = (i, t) => { const v = clamp(wave(t - i * 0.11) * 1.24 - 0.12); return v * v * (3 - 2 * v); }; // how tight each cable is: one finger after another
const ORDER = { thumb: 0, index: 0.6, middle: 1.4, ring: 2.2, little: 3 }, REACH = 9; // pixels a cable runs when it tightens
const CORD = shades('#060a12', '#151f2d', '#2a3a50', '#475d77', '#6e86a0', '#a4bace', '#e8f0f8'); // carbon fiber, a little lighter than in the muscles so it shows on dark metal
// A hinge or a grooved roller. Its axle lies across the finger, f is the direction of the finger, and the marks on it show how far it has turned.
function roller(c, x, y, f, half, r, spin, flange = 0) {
  const sin = Math.sin(f), cos = Math.cos(f), at = (o, s) => [x - sin * o + cos * s, y + cos * o + sin * s]; rod(c, at(-half, 0), at(half, 0), r, P.titan);
  for (let i = 0; i < 3; i++) { const a = turn(spin / TAU + i / 3) * TAU; if (Math.cos(a) < 0.15) continue; const s = r * Math.sin(a); for (let o = -half + 1; o <= half - 1; o += 0.8) { const [px, py] = at(o, s), [qx, qy] = at(o, s + 1); c.blend(px, py, P.titan[2], 0.8); } }
  if (flange) for (const o of [-half, half]) rod(c, at(o, -r - flange), at(o, r + flange), 1.3, P.titan, { bias: 1 }); else { for (const o of [-half * 0.42, half * 0.42]) for (let s = -r; s <= r; s += 0.8) { const [px, py] = at(o, s); c.set(px, py, P.titan[1]); } for (const o of [-half - r * 0.4, half + r * 0.4]) { const [px, py] = at(o, 0); sphere(c, px, py, r * 0.72, P.chrome); } }
}
// A small ram beside a finger: a cylinder, a bright rod that slides in and out, and an eye at both ends.
function ram(c, a, b, r, out, power) {
  const at = (s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)], end = 0.7 - 0.24 * (1 - out); rod(c, at(0.1), at(1), r * 0.45, P.chrome); rod(c, at(0.14), at(end), r, P.titan, { bias: 1 }); rod(c, at(0.26), at(end - 0.12), r * 0.42, power ? P.cyan : P.carbon, { outline: false, bias: power ? 1 : 0 });
  for (const p of [a, b]) { sphere(c, p[0], p[1], r * 0.95, P.titan); c.set(p[0], p[1], INK); }
}
// A braided cable that really runs: the weave moves by `shift` pixels.
function running(c, key, points, r, shift, glow = 0, t = 0) {
  const m = once(`run${key}`, () => { const map = tubeMap(points, r), mask = new Mask(FW, FH), px = [], rim = []; for (const [i, [s, o]] of map) { mask.d[i] = 1; px.push(i % FW, (i / FW) | 0, s * map.len, o); } mask.grow(1).minus(mask).each((x, y) => rim.push(x, y)); return { px, rim }; });
  for (let i = 0; i < m.rim.length; i += 2) c.set(m.rim[i], m.rim[i + 1], INK);
  for (let i = 0; i < m.px.length; i += 4) { const x = m.px[i], y = m.px[i + 1], p = m.px[i + 2] + shift, o = m.px[i + 3], a = turn((p + o * r) / 6), b = turn((p - o * r) / 6), v = 3.4 + Math.sqrt(1 - o * o) * 5 - o * 2.4 + (a < 0.5 !== b < 0.5 ? 2.6 : -1) + (a < 0.14 || b < 0.14 ? -1.6 : 0), color = tone(CORD, v, x, y); c.set(x, y, glow && Math.abs(o) < 0.5 ? mix(color, P.cyan[9], glow * (0.6 + 0.4 * wave(m.px[i + 2] / 46 + t) ** 2)) : color); }
}
const WINCH = [152, 268], RIM = 28, TEETH = 28, PINION = 9, SIDE = 0.35, HUBS = [Math.PI - SIDE, SIDE].map((a) => [a, WINCH[0] + Math.cos(a) * 34.4, WINCH[1] + Math.sin(a) * 34.4]);
const meshed = (dir, angle, n, m) => dir + Math.PI - (TAU / m) * (1.44 - ((dir - angle) / TAU) * n); // the angle at which a gear with m teeth fits into one with n teeth that lies in direction dir
const IDLER = [HUBS[1][1] + 18.5, HUBS[1][2] + 1.6], SPOOL = [IDLER[0] + 26.5, IDLER[1] + 2], IDLE_WAY = Math.atan2(1.6, 18.5), SPOOL_WAY = Math.atan2(2, 26.5);
const drum = (t) => -([0.6, 1.4, 2.2, 3].reduce((s, i) => s + pull(i, t), 0) / 4) * (REACH / 20); // the left side goes down when it reels in
function wound(c, x0, y0, r0, r1, shift) { // cable lying on a drum
  const R = (r1 - r0) / 2, M = (r0 + r1) / 2; for (let y = Math.floor(y0 - r1); y <= y0 + r1; y++) for (let x = Math.floor(x0 - r1); x <= x0 + r1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > r1 || d < r0) continue; const o = (d - M) / R, p = Math.atan2(dy, dx) * M * (Math.round((TAU * M) / 6) * 6 / (TAU * M)) + shift, a = turn((p + o * R) / 6), b = turn((p - o * R) / 6), v = 2.6 + Math.sqrt(1 - o * o) * 4.4 - (dx * 0.5 + dy * 0.6) / r1 * 2.6 + (a < 0.5 !== b < 0.5 ? 2.4 : -0.8); c.set(x, y, Math.abs(o) > 0.88 ? CORD[0] : tone(CORD, v, x, y)); }
}
const GATE = B([[134, 224], [170, 224], [172, 234], [174, 250], [130, 250], [132, 234]]), WINDOW = join(O(...WINCH, 31), GATE, ...HUBS.map(([, x, y]) => O(x, y, 11.4)));
const CUFF = B([[96, 238], [112, 232], [134, 230], [170, 230], [192, 232], [208, 238], [213, 258], [215, 284], [214, 308], [90, 308], [89, 284], [91, 258]]);
const SHELL = { left: () => slab(CUFF.minus(WINDOW), (x) => x < 151), right: () => slab(CUFF.minus(WINDOW), (x) => x > 152), hand: () => B([[123, 154], [134, 142], [152, 137], [171, 141], [184, 154], [185, 176], [178, 198], [154, 205], [129, 199], [120, 178]]).minus(join(...Object.values(CORDS).map(({ at }) => T(at.slice(4, 9), 3.4)), T([[141, 180], [139.6, 152], [137.6, 134], [135.8, 118]], 4)).and(slab(CUFF.map(() => 1), (_, y) => y < 171))), fins: () => FIN };
const shell = (key) => once(key, SHELL[key]), rimOf = (key) => once(`rim${key}`, () => { const list = []; shell(key).shrink(3).edge().each((x, y) => list.push([x, y])); return list; }); // its lit edge

const NODE = [154, 187]; // where the energy lines of the fingers start
const LINES = { thumb: [[122, 178], [106, 164], [92, 149], [82, 139]], index: [[143, 178], [131, 170], [128.6, 152], [122, 132], [116.6, 116], [119, 100]], middle: [[152.6, 172], [152.6, 152], [152.6, 132], [153, 116], [146.6, 98]], ring: [[163, 176], [169, 160], [172, 142], [175.6, 122], [171.6, 100]], little: [[170, 182], [181, 170], [188.6, 152], [195, 134], [197.6, 118], [195, 106]] };
const RAYS = Object.fromEntries(NAMES.map((n) => [n, track([NODE, ...LINES[n], ...[0.42, 0.62, 0.8, 0.96].map((s) => AXIS[n].at(s).slice(0, 2))])]));
const sprite = (drawIt) => { const s = sheet(drawIt), list = []; for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) list.push(i % FW, (i / FW) | 0, s.data[i]); return list; }; // a small picture that can be put down again and again
const put = (c, list, dx = 0, dy = 0) => { for (let i = 0; i < list.length; i += 3) c.set(list[i] + dx, list[i + 1] + dy, list[i + 2]); };
const CLAWS = Object.fromEntries(FINGERS.map(({ name, size, bones }) => { const [a, b] = bones.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (s, o) => [b[0] + u[0] * s - u[1] * o, b[1] + u[1] * s + u[0] * o]; return [name, { u, at, size }]; }));
const claw = (name) => once(`claw${name}`, () => sprite((c) => { const { at, size: s } = CLAWS[name], q = name === 'middle' ? 13 : 17; solid(c, T([at(-5, 0), at(q * 0.15, 0.6), at(q * 0.6, -0.4), at(q, -3.6)], (v) => 6 * s * (1 - v) ** 0.75 + 0.4), P.chrome, { round: 6 }); for (let v = 0; v < q; v += 0.6) { const [x, y] = at(v - 2, 1.4 - (v / q) ** 2 * 3.6); c.blend(x, y, WHITE, 0.55); } }));
const socket = (name) => once(`socket${name}`, () => sprite((c) => { const { at, size: s } = CLAWS[name]; plate(c, L(at(-11, 0), at(-3.4, 0), 5.6 * s, 6 * s), { bevel: 3, engrave: 0, screws: [at(-8, 0)], size: 1.8, seams: [[at(-4, -7), at(-4, 7)]] }); }));

// Three fins that unfold at full power and hold the arm still with small jets while the hook flies.
const FINS = [[[[96, 246], [82, 232], [60, 220], [64, 236], [78, 252], [94, 262]], [66, 230], 3.75], [[[94, 262], [74, 258], [46, 260], [58, 272], [76, 276], [94, 276]], [54, 266], 3.1], [[[92, 280], [74, 282], [52, 296], [66, 299], [80, 296], [92, 294]], [60, 295], 2.6]];
const FIN = join(...FINS.map(([p]) => B(p))).minus(CUFF);
// The launcher on the little-finger side of the cuff.
const TUBE = 234, MUZZLE = 196;
function launcher(c) {
  armor(c, B([[206, 240], [222, 236], [226, 250], [224, 268], [208, 268]]), { screws: [[213, 246], [213, 261]] }); // the bracket that holds it
  rod(c, [256, 214], [256, 256], 6, P.titan); for (const y of [212, 236, 258]) rod(c, [249, y], [263, y], 1.8, P.titan); rod(c, [256, 222], [256, 230], 2.6, P.carbon, { outline: false }); rod(c, [256, 242], [256, 251], 2.6, P.carbon, { outline: false }); rod(c, [246, 218], [251, 218], 2.4, P.armor);
  armor(c, B([[221, 204], [247, 204], [249, 214], [248, 256], [243, 270], [225, 270], [220, 256], [219, 214]]), { screws: [[224.6, 212], [243.6, 212], [225, 262], [243, 262]], seams: [[[218, 206], [250, 206]]] });
  rod(c, [TUBE, 220], [TUBE, 252], 6.4, P.carbon, { bias: -2 }); // the slot through which the big spring shows
  rod(c, [220, MUZZLE + 7], [248, MUZZLE + 7], 3.4, P.titan); rod(c, [222, MUZZLE + 1], [246, MUZZLE + 1], 3, P.titan, { bias: -1 }); for (const x of [222, 229, 239, 246]) screw(c, x, MUZZLE + 7, 1.6);
}
// A grappling hook that points up: a spear head, a ribbed shaft and curved arms. Folded while it waits, open when it flies.
const hook = (open) => once(`hook${open}`, () => sprite((c) => {
  const [x, y] = [148, 100], at = (px, py) => [x + px, y + py], arm = open ? [[0, -15], [12, -25], [24, -18], [29, -3], [24, 13]] : [[0, -14], [6, -18], [9, -10], [8.4, 3], [6.4, 13]];
  solid(c, T([at(0, -14), at(0, -20), at(0, -8), at(0, 9)], (s) => 3.4 - 1.6 * s), tintDark, { round: 3 }); // the arm at the back
  rod(c, at(0, -16), at(0, 22), 3.4, P.chrome);
  for (const s of [-1, 1]) { solid(c, T(arm.map(([a, b]) => at(a * s, b)), (v) => (open ? 5 : 4) - (open ? 3.6 : 2.9) * v), P.titan, { round: 4 }); const [px, py] = arm.at(-1); solid(c, L(at(px * s, py - 2), at((px + (open ? -8 : -2)) * s, py - (open ? 7 : 8)), open ? 2.4 : 1.8, 0.5), P.titan, { round: 2 }); } // with a barb at each tip
  solid(c, T([at(0, -16), at(0, -24), at(0, -38)], (s) => 5.4 * (1 - s) ** 0.7 + 0.4), P.titan, { round: 5 }); rod(c, at(-5, -15), at(5, -15), 2.6, P.titan); screw(c, x, y - 15, 2);
  for (const b of [2, 7, 12]) rod(c, at(-4, b), at(4, b), 1.3, P.titan); rod(c, at(-4.6, 20), at(4.6, 20), 3, P.armor); rod(c, at(-2, 20), at(2, 20), 1.2, P.cyan, { outline: false });
}));
const tintDark = P.titan.map((v) => mix(v, INK, 0.35));

// ---- layers ------------------------------------------------------------------------------------------------

function lidOf(c, k) { // everything in front of the vessels and nerves
  const n = k.level, own = { weak: k.weak }, inside = clipped(c, k.skin);
  for (const [i, m] of FOREARM.entries()) if (n >= 16) carbon(inside, m, { seed: 20 + i }); else muscle(inside, m, { ...own, seed: 11 + i });
  stamp(c, ivory()); CRACKS.forEach((p, i) => { if (n < [2, 3, 3, 5][i]) crack(c, p, k.heal(19 + i), i + 9); });
  if (n >= 1) stamp(c, plates(Math.min(8, n)));
  if (n < 15) band(clipped(c, once('beyond', () => { const m = join(...WRIST).grow(1); return m.map((i) => !m.d[i]); })), THUMB_CORD, 2, { seed: 14, flare: 0.3 });
  LIGAMENTS.forEach((l, i) => { if (n >= 9 + i) cable(c, l.at, 3.4); else band(c, l.at, l.r, { progress: k.knit(i), seed: i + 1 }); });
  if (n >= 16) { carbon(c, THUMB_BELLY, { seed: 26 }); carbon(c, OPENER, { seed: 27 }); } else { muscle(c, THUMB_BELLY, { ...own, seed: 16 }); muscle(c, OPENER, { ...own, seed: 17 }); }
  if (n < 11) for (const [i, p] of LINKS.entries()) band(c, p, 1.2, { seed: 30 + i, flare: 0.2 });
  for (const [name, d] of Object.entries(CORDS)) if (n < d.level) band(c, d.at, 2.5, { progress: k.knit(d.knit), tear: TEAR, seed: name.length, flare: 0.35 });
  if (n < 11) stamp(c, once('belt', () => sheet((s) => band(s, BELT, 6.4, { seed: 15, flare: 0.25 }))), 0.62); else rod(c, [130, 226], [175, 226], 2, P.titan); // the wrist band, later the axle of four rollers
  if (n >= 19) CUFF.map((i) => i > 146 * FW && i < 173 * FW && Math.abs(i % FW - 153) < 28).minus(shell('hand')).each((x, y) => c.blend(x, y, INK, 0.8)); // it is dark under the hand armor
  if (n >= 17) { WINDOW.each((x, y) => c.set(x, y, P.carbon[(x + y) % 4 ? 0 : 1])); }
}
const lids = new Map();
const lid = (k) => { const key = k.step.toFixed(3); if (!lids.has(key)) { const s = sheet((c) => lidOf(c, k)), open = new Mask(FW, FH); for (let i = 0; i < s.data.length; i++) open.d[i] = s.data[i] < 0 ? 1 : 0; lids.set(key, { s, open }); if (lids.size > 6) lids.delete(lids.keys().next().value); } return lids.get(key); };
const clearOfCords = () => once('clear', () => { const m = join(...Object.values(CORDS).map((d) => T(d.at, 3.6))); return m.map((i) => !m.d[i]); });

function splint(c, skinNow, keep) { // a small rod taped to the ring finger
  if (keep <= 0) return; const stick = L([lerp(SPLINT[1][0], SPLINT[0][0], keep), lerp(SPLINT[1][1], SPLINT[0][1], keep)], SPLINT[1], 3.2); solid(c, stick, P.cartilage, { round: 3 });
  const under = skinNow.or(stick).grow(1); TAPES.forEach(([a, b], i) => wrap(c, under, a, b, 3.9, keep, i));
}

export const { draw, focus, surface } = section({
  id: 'hands', skin, sore: SORE, wraps: WRAPS,

  still(c, k) {
    const n = k.level, inside = clipped(c, k.skin);
    for (const [i, m] of PALM.entries()) if (n >= 15) carbon(inside, m, { seed: 30 + i }); else muscle(inside, m, { weak: k.weak, seed: 3 + i });
    stamp(c, once('vessels', () => sheet((s) => { tubes(s, VEINS, 1.3, P.vein); tubes(s, NERVES, 0.9, P.nerve, 0.85); tubes(s, ARTERIES.slice(2), 0.9, P.blood); tubes(s, ARTERIES.slice(0, 2), 1.4, P.blood); for (const d of FINGERS) nail(s, d); })), 0.92);
    stamp(c, lid(k).s);
  },
  front(c, k) {
    const n = k.level, a = 1 - k.heal(5), b = 1 - k.heal(6);
    if (a > 0 || b > 0) skinLine(c, k.skin, (x, y) => (y < 112 && x > 94 && x < 186 ? a : y > 170 && y < 242 ? b : 0));
    splint(c, k.skin, 1 - k.heal(23));
    if (n >= 17) for (const key of ['left', 'right']) armor(c, shell(key), key === 'left' ? { screws: [[122, 238], [98, 298]], vents: [[110, 246, 10, 2], [109, 250, 9, 2], [108, 254, 8, 2], [104, 296, 12, 2], [104, 300, 14, 2]], seams: [[[108, 230], [106, 262], [100, 282], [88, 286]]] } : { screws: [[182, 238], [206, 298]], vents: [[184, 246, 10, 2], [186, 250, 9, 2], [188, 254, 8, 2], [188, 296, 12, 2], [186, 300, 14, 2]], seams: [[[196, 230], [198, 262], [204, 282], [216, 286]]] });
    if (n >= 17) { solid(c, once('ring', () => O(...WINCH, 34.4).minus(O(...WINCH, 31)).minus(WINDOW)), P.titan, { round: 2 }); for (const a of [-2.5, -2.1, -1.04, -0.64, 1.1, 1.57, 2.04]) screw(c, WINCH[0] + Math.cos(a) * 32.6, WINCH[1] + Math.sin(a) * 32.6, 1.4); for (const y of [303]) plate(c, B([[142, y - 3], [162, y - 3], [164, y + 6], [140, y + 6]]), { bevel: 2, engrave: 0, screws: [[146, y], [158, y]], size: 1.6 }); }
    if (n >= 24) armor(c, shell('fins'), { screws: [[84, 244], [80, 267], [81, 289]], seams: [[[72, 226], [70, 242]], [[66, 256], [68, 278]], [[70, 280], [74, 300]]] });
    if (n >= 18) launcher(c);
    if (n >= 19) armor(c, shell('hand'), { screws: [[128, 164], [180, 164], [131, 192], [176, 192]], seams: [[[121, 180], [140, 184], [146, 200]], [[186, 178], [168, 184], [162, 200]]], vents: [[132, 176, 8, 2], [132, 180, 6, 2], [169, 176, 8, 2], [171, 180, 6, 2]] });
  },

  moving(c, k, t) {
    const n = k.level, open = clipped(clipped(c, lid(k).open), k.skin), hurt = 1 - k.heal(24);
    ARTERIES.forEach((p, i) => flow(open, p, t, { gap: 14, size: 2, trips: i < 2 ? 2 : 1, k: 0.8 })); VEINS.forEach((p, i) => flow(open, p, i === 1 ? t : 1 - t, { colors: P.vein, gap: 15, size: 2, trips: 1, k: 0.7 }));
    if (n < 20) NERVES.forEach((p, i) => spark(open, p, t + i * 0.2, { color: P.nerve[10], k: 0.95 - 0.5 * hurt, long: 0.08 }));
    if (k.step >= 19) GOLD.forEach((p, i) => { if (k.heal(19 + i) >= 1 && n < [2, 3, 3, 5][i]) glint(c, p, t + i * 0.27); });
    machine(c, k, t);
  },
  over(c, k, t) {
    const n = k.level, power = n >= 23 ? 1 : 0;
    if (n >= 20) { for (const name of NAMES) energy(c, RAYS[name], t - ORDER[name] * 0.11, { k: power ? 1 : 0.75, wide: power ? 2 : 1, pulses: 2 }); sphere(c, ...NODE, 5.4, power ? P.cyan : P.armor); if (!power) sphere(c, ...NODE, 2.6, P.cyan, 0.7); }
    if (n >= 21) for (const name of NAMES) { const { u } = CLAWS[name], out = 2.4 * pull(ORDER[name], t) - 1; put(c, claw(name), u[0] * out, u[1] * out); put(c, socket(name)); }
    if (power) for (const key of n >= 24 ? ['left', 'right', 'hand', 'fins'] : ['left', 'right', 'hand']) for (const [x, y] of rimOf(key)) c.blend(x, y, P.cyan[8], 0.4 + 0.5 * wave((x + y) / 150 - t) ** 2);
    if (n >= 17) for (const x of [99, 204.6]) piston(c, [x, 280], [x, 244], { r: 4, out: 0.2 + 0.8 * (1 - pull(1.8, t)), lit: power, t }); // two rams press the cuff shut
    if (n >= 18) launch(c, k, t);
  },
  finish(c, k) { if (k.surface) splint(c, k.skin, 1 - k.heal(23)); return c; },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    const deep = m.colors.map((v) => mix(v, INK, 0.42)); muscle(c, { a: [[88, 318], [110, 252], [112, 212], [100, 172], [108, 112]], b: [[218, 318], [194, 252], [190, 212], [198, 172], [200, 112]], strands: 12 }, { colors: deep, cord: deep, seed: 2 }); // what lies underneath
    PALM.forEach((d, i) => flesh(d, 3 + i)); FOREARM.forEach((d, i) => flesh(d, 11 + i)); flesh(THUMB_BELLY, 16); flesh(OPENER, 17);
    for (const { size, bones } of FINGERS) {
      const n = bones.length; for (let i = n - 1; i > 0; i--) { const [a, b] = bones[i]; solid(c, L(a, b, (i === 1 ? 8.4 : 7.2) * size, (i === n - 1 ? 5.4 : 7) * size), m.colors, { round: 8 }); }
      const [a, b] = bones[n - 1]; solid(c, L([lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6)], b, 3.6 * size, 3.2 * size), m.bone, { round: 3 });
    }
    band(c, THUMB_CORD, 2.4, { colors: m.cord, seed: 14, flare: 0.3 }); for (const [name, d] of Object.entries(CORDS)) band(c, [...d.at, ...[0.3, 0.5].map((s) => AXIS[name].at(s).slice(0, 2))], 2.8, { colors: m.cord, seed: name.length, flare: 0.2 });
    band(c, BELT, 7, { colors: m.cord, seed: 15, flare: 0.2 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const i = Math.floor((step - 7) / 3); return { kind: 'knit', points: i < 2 ? LIGAMENTS[i].at : (i === 2 ? ['index', 'middle'] : ['ring', 'little']).map((n) => track(CORDS[n].at).at(TEAR).slice(0, 2)) }; }
    if (step <= 22) return { kind: 'gold', points: CRACKS[Math.ceil(step) - 19] };
    if (step <= 23) return { kind: 'free', points: [[173, 103], [178, 56], [150, 251]] };
    if (step <= 24) return { kind: 'color', points: [[152, 280], [112, 148], [156, 146]] };
    return { kind: 'power', points: WHERE[Math.min(24, Math.ceil(step) - 24) - 1] };
  },
});

const tipOf = (name) => DIGITS[name].bones.slice(1).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), WHERE = [[[134, 240], [174, 250]], [[130, 203], [152, 190], [173, 204]], FINGERS.map((d) => [(d.bones[0][0][0] + d.bones[0][1][0]) / 2, (d.bones[0][0][1] + d.bones[0][1][1]) / 2]), ...NAMES.map(tipOf), LIGAMENTS[0].at, LIGAMENTS[1].at, ...['middle', 'index', 'ring', 'little'].map((n) => [CORDS[n].at[3], CORDS[n].at[6], CORDS[n].at[8]]), [[112, 145], [140, 146], [190, 160]], [[110, 280], [150, 284], [194, 280]], [WINCH, [100, 250], [204, 250]], [[TUBE, 230], [TUBE, 170]], [NODE, [152, 150]], NAMES.map((n) => AXIS[n].at(0.5).slice(0, 2)), NAMES.map((n) => CLAWS[n].at(4, 0)), [WINCH], [WINCH, NODE], [[252, 50], [TUBE, 190], WINCH]];

// ---- what moves ------------------------------------------------------------------------------------------------

function machine(c, k, t) {
  const n = k.level, clear = n >= 1 ? clipped(c, clearOfCords()) : null;
  if (n >= 1 && n < 17) { // a worm drive turns the forearm
    const y0 = 262, y1 = 306, shift = turn(t * 2) * 5; rod(clear, [174.6, y0], [175.4, y1], 3.4, P.chrome); for (let y = y0 - 5 + shift; y < y1; y += 5) for (let o = -3; o <= 3; o += 0.7) { if (y + o * 0.6 < y0 - 2) continue; clear.set(174.8 + o, y + o * 0.6, P.titan[1]); clear.blend(174.8 + o, y + o * 0.6 + 1, P.titan[12], 0.5); }
    gear(clear, 174, 250, 9, 10, (t * 2 / 10) * TAU);
  }
  if (n >= 2) { // the wrist bones roll on each other
    gear(clear, 130, 203, 7.4, 9, (t / 9) * TAU); gear(clear, 173, 204, 6.4, 8, (-t / 8) * TAU);
    for (let i = 0; i < 6; i++) sphere(clear, 143 + i * 5 + 2.4 * Math.sin(t * TAU), 196.4 - Math.sin((i / 5) * Math.PI) * 2, 2.2, P.chrome);
  }
  FINGERS.forEach((d, f) => {
    const [a, b] = d.bones[0], way = f === 0 ? 0 : -1, p = track([a, b]), tight = pull(ORDER[d.name], t);
    if (n >= 3) { const s = 0.3 + 0.2 * tight, u = p.at(0.24, way * 2.6), v = p.at(0.76, way * 2.6); rod(clear, u, v, 1.5, P.carbon, { outline: false }); rod(clear, p.at(s, way * 2.6), p.at(s + 0.22, way * 2.6), 1.6, P.chrome, { outline: false }); }
    if (n >= 4 + f) { // a ram beside the finger, and a hinge in every joint
      const [p1, q1] = d.bones[1], [p2, q2] = d.bones[2], one = track([p1, q1]), two = track([p2, q2]); ram(c, one.at(0.2, 8.6 * d.size), two.at(0.46, 7.6 * d.size), 2.7, 1 - tight, n >= 23);
      JOINTS[f].forEach((j, i) => { if (i || !(CORDS[d.name] && n >= CORDS[d.name].level)) roller(c, j.x, j.y, j.f, j.w * 0.72, [3.7, 3, 2.5][i] * d.size, tight * 1.5); });
    }
  });
  LIGAMENTS.forEach((l, i) => { if (n >= 9 + i) { const [x, y, a] = track(l.at).at(0.5); roller(c, x, y, a + Math.PI / 2, 5, 4, t * TAU * (i ? -1 : 1)); } }); // turning sleeves keep the two side cables tight
  if (n >= 17) gear(c, ...WINCH, RIM, TEETH, drum(t), { hub: false });
  for (const [name, d] of Object.entries(CORDS)) if (n >= d.level) {
    const tight = pull(ORDER[name], t), knuckle = JOINTS[NAMES.indexOf(name)][0], [wx, wy] = [track(d.at).at(0.22)[0], 226]; roller(c, wx, wy, -Math.PI / 2, 4, 3.6, tight * 2.4, 2); roller(c, knuckle.x, knuckle.y, knuckle.f, 6, 4.4, tight * 2, 2.4);
    const reeled = n >= 17, points = reeled ? [...d.reel, ...d.at.slice(3)] : d.at; running(c, `${name}${reeled}`, points, 2.7, tight * REACH, n >= 24 ? 0.9 : 0, t); if (n < 24) glint(c, points, 1 - turn(t - ORDER[name] * 0.11), P.titan[11]);
    const [ex, ey] = d.at.at(-1), a = knuckle.f; rod(c, [ex - Math.cos(a) * 3, ey - Math.sin(a) * 3], [ex + Math.cos(a) * 4, ey + Math.sin(a) * 4], 4, P.titan); screw(c, ex, ey, 2);
    if (!reeled) { const [sx, sy] = d.at[0], y = Math.round(sy - 6 + 6 * tight), x0 = Math.round(sx) - 3; for (let j = -1; j <= 10; j++) for (let i = -1; i <= 6; i++) c.set(x0 + i, y + j, j < 0 || j > 9 || i < 0 || i > 5 ? INK : tone(P.titan, (i === 0 || j === 0 ? 11 : i === 5 || j === 9 ? 3 : 7.4) - (j === 3 ? 5 : 0), x0 + i, y + j)); c.set(x0 + 2, y + 6, INK); c.set(x0 + 3, y + 6, INK); }
  }
  if (n >= 17) {
    const a = drum(t), run = -a * 20; wound(c, ...WINCH, 17.6, 22, run); wound(c, ...WINCH, 13, 17.6, -run);
    for (const [way, x, y] of HUBS) gear(c, x, y, PINION, 9, meshed(way, a, TEETH, 9));
    if (n >= 22) reactor(c, ...WINCH, 14, n >= 24 ? 1 : n >= 23 ? 0.9 : 0, n >= 24 ? t * 3 : n >= 23 ? t : 0, { blades: 7 }); else { sphere(c, ...WINCH, 12.6, P.armor); sphere(c, ...WINCH, 7, P.carbon); for (let i = 0; i < 5; i++) screw(c, WINCH[0] + Math.cos(a + (i / 5) * TAU) * 9.6, WINCH[1] + Math.sin(a + (i / 5) * TAU) * 9.6, 1.6); }
  }
}
function launch(c, k, t) {
  const n = k.level, fired = n >= 24, a = drum(t), pin = meshed(HUBS[1][0], a, TEETH, 9), idle = meshed(IDLE_WAY, pin, 9, 12), spin = meshed(SPOOL_WAY, idle, 12, 17), out = fired ? wave(t) : 0;
  gear(c, ...IDLER, 12, 12, idle); gear(c, ...SPOOL, 17, 17, spin, { hub: false }); wound(c, ...SPOOL, 5, 11.4, fired ? out * 30 : 0); sphere(c, ...SPOOL, 5, P.titan); screw(c, ...SPOOL, 2.4);
  const low = 251, high = fired ? 221 : 236, coils = 6; for (let i = 0; i < coils; i++) rod(c, [TUBE - 5, lerp(low, high, i / coils)], [TUBE + 5, lerp(low, high, (i + 0.6) / coils)], 1.4, P.titan); if (!fired) rod(c, [TUBE - 5, high - 2], [TUBE + 5, high - 2], 1.8, P.chrome); // the big spring that throws the hook
  if (n >= 23) { coolant(c, [[256, 218], [256, 252]], 3, t, { trips: 1 }); energy(c, [[222, 224], [222, 252]], t, { k: 0.8 }); energy(c, [[246, 224], [246, 252]], t + 0.4, { k: 0.8 }); }
  if (!fired) { put(c, hook(false), TUBE - 148, 172 - 100); return; }
  const top = [254, 50 + 9 * out], rope = []; for (let i = 0; i <= 14; i++) { const s = i / 14; rope.push([lerp(TUBE, top[0], s) + Math.sin(s * 9 - t * TAU) * 7 * Math.sin(s * Math.PI), lerp(MUZZLE - 2, top[1] + 22, s)]); }
  blast(c, t); for (const [, [x, y], a] of FINS) jet(c, x, y, a, 8, 40, t + a); halo(c, ...WINCH, 70, P.cyan[6], 0.26); jet(c, TUBE, MUZZLE - 2, -Math.PI / 2, 14, 62, t); jet(c, top[0], top[1] + 20, Math.PI / 2, 6, 26, t + 0.4);
  const line = track(rope), len = Math.ceil(line.len * 1.4); for (let i = 0; i <= len; i++) { const [x, y, d] = line.at(i / len), b = turn((i / 1.4 + out * 9) / 6) < 0.5; for (let o = -2; o <= 2; o++) c.set(x - Math.sin(d) * o, y + Math.cos(d) * o, Math.abs(o) === 2 ? P.carbon[0] : P.titan[b !== o > 0 ? 10 : 5]); }
  put(c, hook(true), top[0] - 148, top[1] - 100);
}
// Rings of pressure that leave the muzzle, only where the film is empty.
function blast(c, t) {
  for (let y = 0; y < 230; y++) for (let x = 150; x < FW; x++) {
    if (c.data[y * FW + x] >= 0) continue; const dx = x - TUBE, dy = y - MUZZLE + 4, d = Math.hypot(dx, dy * 0.94); if (d < 16 || d > 190) continue;
    const w = turn(d / 36 - t), fan = clamp((-dy / d - 0.1) * 1.8), v = w < 0.6 ? 0 : ((w - 0.6) / 0.4) ** 1.4 * fan * clamp((d - 14) / 20) * clamp((190 - d) / 110) * 0.8 + ((x + y) & 1 ? 0.04 : -0.04); if (v > 0.1) c.data[y * FW + x] = mix(FILM, P.cyan[7], clamp(v));
  }
}
