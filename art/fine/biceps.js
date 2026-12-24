// The right upper arm from the outer side, flexed: shoulder end on the left, elbow at the lower right, fist up. Same anatomy as ../biceps.js, twice as fine.
// From step 42 on the forearm really turns around the elbow, so the picture is put together from layers in pose() at the end.
import { FW, FH, N, P, C, Canvas, Mask, FILM, INK, WHITE, TAU, hex, B, L, O, T, join, slab, lerp, wave, mix, clamp, tone, tint, sheet, stamp, clipped, track, flesh, solid, bone, cartilage, muscle, band, vessel, flow, spark, knot, glint, rod, sphere, halo, plate, screw, carbon, cable, gear, reactor, energy, armor, jet, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

// Each point: healthy, then swollen. "front" is the biceps, "back" the triceps.
const OUTLINE = [
  [[-35, 285]], [[4, 286.5], [4, 297], 'back'], [[40, 288], [40, 303], 'back'], [[89.5, 288], [89.5, 304.5], 'back'], [[125.5, 283.5], [125.5, 298.5], 'back'], [[158.5, 276.7], [158.5, 286.5], 'back'], [[185.5, 272]], [[209.5, 270]], [[230.5, 271.5]], [[250, 268.5]], [[264, 256.5]], [[270, 237]], [[271.8, 207]], [[269.5, 165]], [[262, 117]], [[254, 87]],
  ...[[257, 74], [264, 60], [268, 40], [264, 20], [250, 10], [226, 8], [206, 11], [195, 22], [188, 38], [191, 54], [201, 68]].map((p) => [p]), // the fist
  [[205, 85.5]], [[191.5, 99]], [[181, 123]], [[178.8, 145.5]], [[175, 158]], [[164.5, 165.8]], [[145, 163.5], [142, 156], 'front'], [[119.5, 154.5], [121, 138], 'front'], [[92.5, 141], [92.5, 121.5], 'front'], [[61, 135], [58, 114], 'front'], [[28, 141], [25, 121.5], 'front'], [[-2, 154.5], [-5, 141], 'front'], [[-35, 163.5]],
];
const skin = (a, b) => B(OUTLINE.map(([p, q, side]) => (q ? [0, 1].map((i) => lerp(p[i], q[i], side === 'front' ? a : b)) : p)));

const HUMERUS = B([[-24, 209], [0, 215], [20, 219], [50, 220.5], [84, 220], [94, 217.4], [104, 219.6], [130, 220.5], [158, 219.5], [178, 216.5], [193, 211.5], [204, 203.5], [212, 202.5], [222, 199.5], [233.5, 202.5], [241, 212], [238.7, 223.5], [229, 231], [217, 236.5], [206.5, 243.5], [193, 244], [176.5, 240.5], [156, 239.5], [120, 239], [80, 239], [40, 240], [14, 243.5], [-6, 249], [-24, 254]]);
const KNOB = O(213, 226.5, 8, 8.6); // the outer bump of the elbow
const ULNA = join(B([[217, 262], [210, 255], [209.5, 246], [214.8, 239], [224.5, 239], [236.5, 234.5], [245, 225.5], [246.5, 213], [242, 203], [237, 196.5], [244, 191], [248, 180], [248.4, 162], [260.5, 162], [262.8, 195], [264, 228], [260.5, 249], [248.5, 261], [230.5, 264.5]]), L([254.4, 170], [246.6, 82], 6.3, 4.8), O(246, 80, 6, 5.6));
const RADIUS = join(B([[218.6, 190], [219.6, 184], [216.4, 178], [217.6, 170], [219.4, 160], [231.6, 160], [233, 170], [231.6, 181], [231.8, 190]]), L([225.6, 166], [219.4, 117], 6.4, 5.8), L([219.4, 117], [220.4, 92], 5.8, 7.4), B([[212.5, 90], [212, 78], [215, 70.5], [222, 73], [231, 74], [232, 84], [228, 92]]));
const HEAD = B([[213, 196], [212, 191], [213.8, 186.4], [218.5, 185], [231, 185], [236, 187], [237.6, 192], [235.8, 196], [224.5, 197]]);
const FIST = [
  O(217, 66, 6, 5), O(228.6, 64.6, 5.6, 5.2), O(240.6, 66, 5.8, 5), O(212.6, 57.6, 4.6, 4.2), O(222.6, 55.8, 4.8, 4.2), O(233.6, 55.8, 5, 4.2), O(245, 58, 5, 4.4), // wrist
  ...[[[213.6, 51.4], [207, 33.6]], [[224.4, 49.8], [223.6, 30]], [[235.8, 49.8], [240, 30.6]], [[246.6, 52], [255, 37.6]]].map(([a, b]) => join(L(a, b, 3.5, 3.3), O(b[0], b[1], 5.4), O(a[0], a[1], 4.6, 4))),
  O(205.6, 21, 7, 5.8), O(223.2, 17.4, 7.3, 6), O(241, 18.2, 7.1, 5.9), O(256.8, 25.8, 6.4, 5.8), // the first finger bones, seen from their ends
  join(L([205, 59], [198, 47], 3.7, 3.4), O(197.4, 45.6, 4.8)), L([195, 37], [198, 28], 4.2, 3.4), // thumb
];
const GRISTLE = [T([[207, 200.4], [215, 199.4], [223, 197.6], [233, 199.6]], 1.9), T([[214, 239], [225, 237], [236, 231.6], [243.4, 222], [244, 211], [239.6, 202]], 1.7), T([[214, 198.4], [225, 199.2], [235, 198.2]], 1.4)]; // the smooth lining of the elbow
const GRAIN = [[[160, 224], [186, 220], [206, 211], [220, 204]], [[160, 235], [186, 236], [206, 232], [222, 220]], [[184, 228], [204, 222], [222, 212], [234, 210]], [[-4, 222], [16, 225], [44, 226]], [[-4, 240], [18, 236], [46, 234]], [[216, 250], [230, 250], [246, 242], [254, 224], [254, 196]], [[222, 259], [240, 256], [256, 240], [259, 214]], [[250, 190], [253, 176], [252, 160]]].map(track); // fine beams that carry the load

// Two heads of the biceps and two of the triceps. Each tears at its own place. The third head of the triceps lies deep, against the bone.
const LONG = { a: [[-34, 174], [-8, 171], [10, 163], [30, 152], [60, 146], [90, 149.5], [120, 161], [148, 173.5], [170, 183], [190, 188]], b: [[-34, 181], [-8, 180], [10, 181], [30, 182.5], [60, 183], [90, 184], [120, 186], [148, 188], [170, 191], [190, 193.5]], tear: 0.7, tendon: 0.9, root: 0.16, strands: 6 };
const SHORT = { a: [[-34, 190], [-8, 187], [12, 186], [40, 187], [80, 188], [120, 190], [150, 192], [172, 194.5], [190, 194.5]], b: [[-34, 198], [-8, 199], [12, 203], [40, 208], [80, 209.5], [120, 207.5], [150, 204], [172, 200.5], [190, 199]], tear: 0.53, tendon: 0.9, root: 0.14, strands: 4 };
const NEAR = { a: [[2, 242], [22, 242.5], [50, 243.5], [90, 243.5], [130, 245.5], [170, 249.5], [216, 253]], b: [[2, 246], [22, 256], [50, 261.5], [90, 262.5], [130, 260], [170, 257], [218, 258]], tear: 0.62, tendon: 0.74, strands: 4 };
const FAR = { a: [[-34, 262], [6, 264], [40, 266.5], [90, 267.5], [130, 265], [168, 261.5], [218, 259.5]], b: [[-34, 281], [6, 282.5], [40, 284], [90, 283], [130, 278], [168, 270], [220, 264.5]], tear: 0.5, tendon: 0.77, strands: 4 };
const THIRD = { a: [[100, 241], [140, 241], [170, 243], [206, 248]], b: [[100, 242], [140, 248], [170, 251], [208, 253]], tendon: 0.84, strands: 2 };
const WHOLE = { a: [...LONG.a.slice(0, 9), [186, 188], [203, 184], [219, 172.6]], b: [...LONG.b.slice(0, 9), [188, 197.6], [205, 193.4], [222, 182.6]], tear: 0.6, tendon: 0.77, root: 0.14, strands: 6 }; // the outer head together with the lower tendon
const TORN = [LONG, SHORT, NEAR, FAR];
const DEEP = { a: [[86, 219], [116, 211], [142, 209], [170, 206], [198, 199], [224, 194.5], [241, 196]], b: [[86, 220], [116, 224.5], [142, 226], [170, 222], [198, 211], [224, 202], [242, 201]], tendon: 0.8, strands: 4 }; // the muscle under the biceps
const REACH = { a: [[196, 214], [188.6, 196], [187.5, 168], [188.5, 145], [192, 123], [201, 101], [211, 82]], b: [[201, 211], [201, 194], [203, 168], [204.5, 145], [206, 123], [210, 103], [215, 82]], tendon: 0.7, root: 0.08, strands: 3 };
const LIFT = { a: [[211, 227], [206, 203], [206, 170], [207.5, 142], [209, 118], [213, 96], [217, 76], [221, 58]], b: [[215, 225], [216, 202], [217, 172], [216.6, 145], [216, 120], [217.6, 98], [221, 76], [225, 58]], tendon: 0.6, root: 0.06, strands: 2 };
const OPEN = { a: [[229, 190], [232, 162], [230.5, 130], [228, 105], [226, 80]], b: [[242, 192], [248, 162], [246, 130], [241, 105], [234, 80]], tendon: 0.68, strands: 3 };
const REAR = { a: [[263, 246], [264, 210], [262, 170], [257, 125], [251, 88]], b: [[267, 236], [269, 208], [266.6, 168], [260, 120], [253, 88]], tendon: 0.84, strands: 2 };
const FOREARM = [OPEN, REAR];
const HAND = [{ a: [[204, 74], [196.4, 60], [193.4, 46]], b: [[211, 70], [204, 58], [199, 46]], tendon: 0.9, strands: 2 }, ...[[[219, 50], [215.2, 31]], [[230.2, 49], [231.8, 28]], [[241.4, 50], [248, 33]]].map(([p, q]) => ({ a: [[p[0] - 2.4, p[1]], [(p[0] + q[0]) / 2 - 3.6, (p[1] + q[1]) / 2], [q[0] - 1, q[1]]], b: [[p[0] + 2.4, p[1]], [(p[0] + q[0]) / 2 + 3.6, (p[1] + q[1]) / 2], [q[0] + 1, q[1]]], tendon: 0.9, strands: 2 }))];
const HOLD = [[219, 227], [236, 220], [255, 208]], LOOP = [[212, 181], [224, 184], [237, 181]], END = [[176, 191], [201, 189], [220, 177]]; // elbow ligament, the loop around the radius, the lower biceps tendon
const CORDS = [[[221, 94], [219, 74], [211, 50], [205.8, 24]], [[224.4, 94], [225, 74], [224, 50], [223.2, 20]], [[228, 94], [231, 74], [237.6, 50], [241, 21]], [[231.4, 94], [237, 74], [248.6, 52], [256.4, 28]]]; // tendons over the back of the hand
const PULL = { a: [[140, 260], [172, 255], [204, 252.4], [224, 250], [236, 249]], b: [[140, 261], [172, 261.6], [204, 262.6], [224, 263.4], [237, 261]], tendon: -1, strands: 3 }; // the shared tendon of the triceps on the tip of the elbow
const STRAP = [[208, 87], [226, 90.5], [248, 86]];

const ARTERY = track([[-6, 211], [30, 213.4], [64, 214], [92, 213], [120, 212], [150, 210], [180, 204], [206, 194], [226, 185], [238, 170], [240, 150], [238, 120], [234, 98], [231, 84], [230, 66]]);
const STREAMS = [track([[-6, 211], [30, 213.4], [64, 214], [92, 213], [120, 212], [150, 210], [180, 204]]), track([[238.4, 168], [240, 150], [238, 120], [234, 98], [231, 84], [230, 66]])]; // where its blood can be seen
const DEEP_VEIN = track([[-6, 208], [30, 217.8], [60, 218], [92, 216.6], [118, 214.6]]);
const VEIN = track([[-6, 162], [20, 149.5], [56, 140.4], [90, 143.8], [120, 156.6], [148, 169], [168, 173.6], [180, 163], [183.4, 145], [186, 123], [196, 100], [208, 82], [207, 74]]);
const TWIGS = [[[207, 76], [203, 62], [204, 46], [201, 36]], [[207, 76], [213, 62], [217, 48], [216, 38]]]; // the vein spreads out over the hand
const NERVE = track([[60, 241], [78, 236.6], [104, 228.4], [128, 221], [152, 217], [180, 211], [204, 205], [213, 194], [219, 178], [221.6, 152], [220, 124], [224, 100], [237, 78], [243.6, 62], [247, 44]]);

const SORE = [
  { kind: 'heat', x: 44, y: 166, r: 42 }, { kind: 'bruise', x: 139, y: 267, rx: 42, ry: 20 }, { kind: 'heat', x: 64, y: 264, r: 34 },
  { kind: 'bruise', x: 140, y: 174, rx: 34, ry: 22 }, { kind: 'swell', x: 92, y: 140, r: 42 }, { kind: 'swell', x: 84, y: 284, r: 38 },
];
const KNOTS = [{ x: 82, y: 166, r: 12, long: 20, angle: 4 }, { x: 128, y: 198.6, r: 8, long: 16, angle: 0 }, { x: 78, y: 253, r: 8, long: 16, angle: 1 }, { x: 132, y: 271.4, r: 7, long: 16, angle: -6 }];
const WRAPS = [[[31, 321], [20.5, 108], 24], [[43, 321], [32.5, 108], 24], [[55, 321], [44.5, 108], 23]];

// ---- the machine ------------------------------------------------------------------------------

const PIVOT = [225, 215]; // the middle of the elbow joint. The forearm turns around it
const turnBy = (a, [ox, oy] = PIVOT) => { const u = Math.cos(a), v = Math.sin(a); return ([x, y]) => [ox + (x - ox) * u + (y - oy) * v, oy + (y - oy) * u - (x - ox) * v]; };
const curl = (level, t) => (level >= 24 ? 0.21 : level === 23 ? 0.1 : 0.06) * wave(t);
const isFore = (x, y) => (x <= PIVOT[0] ? y - 160 < (x - 171) * 1.02 : y < 225);
const FORE = slab(skin(0, 0), isFore), UPPER = slab(skin(0, 0), (x, y) => !isFore(x, y) || (x > 205 && y > 192));
const inner = (m, keep, n = 2) => slab(m.shrink(n), keep), frame = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; return { a, len, ux, uy, at: (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o] }; };
const KNUCKLES = [[206.4, 21.4, -0.26], [223.4, 17.8, -0.04], [240.6, 18.4, 0.1], [256, 26.4, 0.4]];
const knuckle = ([x, y, a], w, h) => { const u = Math.cos(a), v = Math.sin(a); return B([[-w, -h * 0.5], [-w * 0.5, -h], [w * 0.5, -h], [w, -h * 0.5], [w * 0.92, h * 0.6], [0, h], [-w * 0.92, h * 0.6]].map(([i, j]) => [x + i * u - j * v, y + i * v + j * u])); };
const ringed = (c, p, q, r, colors, opts) => { const { ux, uy } = frame(p, q); rod(c, [p[0] - ux, p[1] - uy], [q[0] + ux, q[1] + uy], r, DARK, { caps: false }); rod(c, p, q, r, colors, { caps: false, ...opts }); }; // a flat ring or drum with a clean dark edge
const DARK = Array(N).fill(INK);
const BRIGHT = tint(P.titan, WHITE, 0.16); // for small plates
const recess = (c, m) => { solid(c, m.grow(1), P.titan, { round: 3, outline: false }); m.each((x, y) => c.set(x, y, P.carbon[1])); }; // a hollow where something turns

const PLATES = { // steps 25 to 32: [layer, painter]
  1: ['upper', (c) => { plate(c, join(inner(HUMERUS, (x) => x < 57), O(30, 229.6, 13)), { bevel: 3, engrave: 5, size: 2, screws: [[5, 223], [5, 241], [48, 225], [48, 235]], seams: [[[12, 214], [12, 250]]], vents: [[53, 226, 2, 8]] }); recess(c, O(30, 229.6, 9)); }],
  2: ['upper', (c) => { plate(c, inner(HUMERUS, (x) => x > 60 && x < 103), { bevel: 3, engrave: 5, size: 2, screws: [[66, 226], [66, 234], [97, 226], [97, 234]], vents: [[76, 226, 10, 2], [76, 230, 10, 2], [76, 234, 10, 2]] }); plate(c, inner(HUMERUS, (x) => x > 106 && x < 151), { bevel: 3, engrave: 0, size: 2, screws: [[111, 230], [146, 230]] }); recess(c, L([119, 229.8], [138, 229.8], 4)); }],
  3: ['upper', (c) => { plate(c, inner(HUMERUS, (x, y) => x > 154 && Math.hypot(x - 225, y - 215) > 17), { bevel: 3, engrave: 5, size: 2.4, screws: [[160, 230], [178, 224], [178, 235], [198, 216], [198, 236]], seams: [[[186, 208], [190, 248]]], vents: [[166, 226, 7, 2], [166, 230, 7, 2], [166, 234, 7, 2]] }); solid(c, O(225, 215, 14.5), P.titan, { round: 4 }); recess(c, O(225, 215, 10)); }],
  4: ['rear', (c) => plate(c, inner(ULNA, (x, y) => y > 236 && x + y > 0), { bevel: 3, engrave: 5, size: 2.4, screws: [[218, 249], [232, 256], [250, 249]], seams: [[[226, 240], [224, 266]]], vents: [[238, 246, 6, 2], [238, 250, 6, 2]] })],
  5: ['rear', (c) => { plate(c, inner(ULNA, (x, y) => y > 176 && y < 233), { bevel: 3, engrave: 0, size: 2, screws: [[255, 184], [256, 204], [257, 224]], seams: [[[244, 194], [268, 194]]], vents: [[253, 210, 6, 2], [253, 214, 6, 2]] }); plate(c, inner(ULNA, (x, y) => y > 128 && y < 173), { bevel: 3, engrave: 0, size: 2, screws: [[254.4, 166], [251.4, 135]], vents: [[251, 146, 5, 2], [251, 150, 5, 2], [251, 154, 5, 2]] }); plate(c, inner(ULNA, (x, y) => y < 125, 1), { bevel: 3, engrave: 0, size: 2, screws: [[249.6, 118], [246.4, 80]], vents: [[247, 98, 3, 6]] }); }],
  6: ['fore', (c) => { plate(c, inner(RADIUS, (x, y) => y > 132, 1), { bevel: 3, engrave: 0, size: 2, screws: [[225.4, 176], [221.6, 138]], vents: [[222, 150, 5, 2], [222, 154, 5, 2], [222, 158, 5, 2]] }); plate(c, inner(RADIUS, (x, y) => y < 129, 1), { bevel: 3, engrave: 0, size: 2, screws: [[220, 122], [221, 82]], seams: [[[208, 94], [232, 96]]], vents: [[218, 106, 4, 2], [218, 110, 4, 2]] }); plate(c, HEAD.shrink(1), { bevel: 3, engrave: 0, size: 2, screws: [[218, 191], [231, 191]] }); }],
  7: ['rear', (c) => { FIST.forEach((m) => plate(c, m.shrink(1), { bevel: 2, engrave: 0, colors: BRIGHT })); for (const [x, y] of [[217, 66], [228.6, 64.6], [240.6, 66], [212, 42], [224.6, 40], [237, 40], [249.4, 44], [202, 52]]) screw(c, x, y, 1.6); }],
  8: ['fore', (c) => { for (const q of KNUCKLES) { plate(c, knuckle(q, 7.6, 9.4), { bevel: 3, engrave: 0 }); screw(c, q[0], q[1], 2.6); } }],
};

const RAM = { a: [30, 98], b: [202, 126], R: 19, r: 7.5, s0: 20, s1: 122 }, SLIM = { a: [30, 284], b: [233, 284], R: 9.5, r: 4.4, s0: 16, s1: 128 }, CORE = [100, 213], GEARS = [[136, 204], [136, 222]];
const HOSES = [ // [points, thickness]. The last point sits on a barrel and moves with it
  [[[88, 187], [87, 168], [74, 153], [60, 141], [57, 124]], 5.4, RAM], [[[140, 187], [148, 175], [164, 167], [164, 148], [148, 141], [138, 139]], 5.4, RAM],
  [[[88, 243], [86, 254], [72, 258], [61, 264], [57, 274]], 4.4, SLIM], [[[140, 243], [142, 254], [138, 263], [136, 274]], 4.4, SLIM],
];
const EMITTER = [230, 49], GROOVES = [...KNUCKLES.map(([x, y], i) => [[EMITTER[0] + (i - 1.5) * 6.4, i % 3 ? 38.6 : 42], [lerp(EMITTER[0], x, 0.8), 37 + (i === 3 ? 3 : 0)], [x, y + 11]]), [[229.6, 61], [229, 68], [227.6, 82]]], GROOVE_PATHS = GROOVES.map(track); // where the power runs through the gauntlet
const VEINS = [[[11, 246], [13, 212], [22, 194], [25, 150], [21, 114]], [[49, 246], [47, 212], [39, 194], [36, 150], [39, 114]], [[84, 239], [77, 224], [77, 204], [82, 193], [94, 189]], [[122, 189], [140, 189.6], [150, 194], [152, 206]]].map(track); // and through the mount and the pump

// Steps 41 and 43: a tower on the upper arm bone and a collar on the forearm.
function tower(c) {
  const body = join(B([[8, 212], [16, 196], [19, 150], [16, 112], [20, 96], [40, 96], [45, 112], [42, 150], [45, 196], [54, 212], [56, 246], [46, 258], [44, 288], [16, 288], [15, 258], [5, 246]]), O(30, 98, 15), O(30, 284, 12)), holes = join(B([[25, 122], [36, 122], [34.6, 146], [26.6, 146]]), B([[26.4, 154], [34.8, 154], [37.6, 194], [24, 194]]), O(30, 229.6, 9));
  plate(c, body.minus(holes), { bevel: 4, engrave: 0, seams: [[[6, 208], [56, 208]], [[4, 250], [58, 250]]], screws: [[13, 218], [47, 218], [13, 241], [47, 241], [21.4, 202], [39.6, 202], [22, 262], [39, 262]], size: 2.8, vents: [[26, 254, 9, 2], [26, 258, 9, 2]] });
  for (const [x, y, r] of [[30, 98, 11], [30, 284, 8.6]]) { sphere(c, x, y, r, P.armor); screw(c, x, y, r * 0.5); }
}
function collar(c) {
  const f = frame([219, 107], [224, 148]); ringed(c, f.at(0), f.at(41), 45, P.armor);
  for (const s of [5.6, 20.5, 35.4]) for (let o = -45; o <= 45; o++) { const [x, y] = f.at(s, o); c.blend(x, y, P.armor[0], 0.75); c.blend(x, y + 1, P.armor[11], 0.35); }
  for (const s of [-3, 38]) ringed(c, f.at(s), f.at(s + 7), 47, P.titan);
  for (const s of [0.5, 41.5]) for (const o of [-36, -18, 0, 18, 36]) screw(c, ...f.at(s, o), 2.2);
  for (const o of [-34, -26, -18]) for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) { const [x, y] = f.at(16 + j, o + i); c.set(x, y, i < 2 ? INK : P.armor[11]); }
  plate(c, B([[188, 114], [206, 112], [216, 120], [217, 134], [206, 142], [189, 140], [185, 127]]), { bevel: 4, engrave: 0, screws: [[192, 119], [192, 135], [210, 119], [210, 135]], size: 2 }); sphere(c, 202, 126, 6.4, P.armor); screw(c, 202, 126, 3.2);
}
function clamp_(c, level) { // step 40: a clamp around the tip of the elbow, later with an eye for the lower ram
  if (level >= 17) { plate(c, join(B([[222, 262], [250, 262], [246, 280], [240, 292], [226, 292], [221, 280]]), O(233, 284, 10)), { bevel: 4, engrave: 0, screws: [[227, 270], [243, 270]], size: 2 }); sphere(c, 233, 284, 5.4, P.armor); screw(c, 233, 284, 2.6); }
  plate(c, B([[209, 244], [220, 241], [232, 245], [248, 241], [260, 246], [262, 258], [250, 269], [228, 271], [212, 266], [207, 255]]), { bevel: 4, engrave: 6, screws: [[215, 250], [217, 261], [254, 253]], size: 2.2, seams: [[[223, 240], [225, 272]]] }); recess(c, O(238, 256, 7.4));
}
function gauntlet(c, level) { // step 46
  const cuff = frame([227.4, 76], [225, 108]); for (let s = 14; s < 32; s += 4.4) { ringed(c, cuff.at(s), cuff.at(s + 2.6), 22, P.carbon, { bias: 1 }); } // bellows, so the wrist can bend
  ringed(c, cuff.at(-1), cuff.at(12), 24.5, P.armor); ringed(c, cuff.at(11), cuff.at(16), 27, P.titan); for (const o of [-20, -7, 7, 20]) screw(c, ...cuff.at(13.4, o), 2);
  for (let o = -24; o <= 24; o++) { const [x, y] = cuff.at(6, o); c.blend(x, y, P.armor[0], 0.8); c.blend(x, y + 1, P.armor[11], 0.4); }
  armor(c, join(L([206, 67], [194, 46], 9, 7.6)), { screws: [[199, 55]], seams: [[[192, 60], [210, 52]]] }); armor(c, L([192.6, 38], [198.4, 27], 6.8, 5.8), {});
  armor(c, B([[205, 60], [228, 57], [254, 59], [258, 68], [250, 79], [227, 82], [207, 78], [202, 69]]), { screws: [[210, 70], [249, 70]], vents: [[219, 74, 2, 5], [223, 74, 2, 5], [230, 74, 2, 5], [234, 74, 2, 5]] });
  armor(c, B([[199, 40], [212, 33], [227, 31], [243, 32], [260, 40], [265, 51], [258, 63], [229, 67], [205, 63], [196, 51]]), { screws: [[203, 53], [257, 54]], seams: [[[205, 34], [214, 52], [206, 66]], [[256, 36], [246, 52], [254, 66]]] });
  for (const [i, q] of KNUCKLES.entries()) { plate(c, knuckle(q, 9, 12), { colors: P.armor, bevel: 4, engrave: 0 }); plate(c, knuckle([q[0] + (i - 1.5) * 0.4, q[1] - 2.4, q[2]], 6.2, 6.8), { bevel: 3, engrave: 0 }); }
  for (const p of GROOVE_PATHS) for (let i = 0, n = Math.ceil(p.len); i <= n; i++) { const [x, y] = p.at(i / n); c.set(x, y, INK); c.set(x + 1, y, level < 23 ? P.armor[2] : P.cyan[5]); c.blend(x + 2, y, P.armor[11], 0.5); }
  solid(c, O(...EMITTER, 12.4), P.titan, { round: 4 });
}
// Step 42 and 43: the barrel of a ram. Drawn once lying as it does at rest, then tilted a little as the arm moves.
function barrel(c, { a, b, R, s0, s1 }) {
  const f = frame(a, b), big = R > 12, w = big ? 12 : 8, ring = (s, n, r, colors, opts) => (opts?.outline === false ? rod(c, f.at(s), f.at(s + n), r, colors, { caps: false, ...opts }) : ringed(c, f.at(s), f.at(s + n), r, colors, opts));
  solid(c, L(a, f.at(s0 + 4), R * 0.62, R * 0.7), P.titan, { round: 6 }); ring(s0, s1 - s0, R, P.armor);
  for (let s = s0 + w + 4; s < s0 + w + (big ? 16 : 14); s += 4) { ring(s, 1.6, R, P.armor, { dark: 0.6, outline: false }); ring(s + 1.8, 1.4, R + 1, P.armor, { bias: 1.4, outline: false }); }
  for (const o of [-R - 1, R + 1]) rod(c, f.at(s0 + 3, o), f.at(s1 - 3, o), big ? 2 : 1.4, P.chrome); // tie rods hold both ends together
  for (const s of [s0, s1 - w]) { ring(s, w, R + 4, P.titan); ring(s + w - 3, 1, R + 4, P.titan, { dark: 0.55, outline: false }); for (const o of big ? [-15, -5, 5, 15] : [-7, 7]) screw(c, ...f.at(s + w / 2 - 1.4, o), big ? 2.4 : 1.8); }
  ring(s1, big ? 6 : 4, R * 0.68, P.titan); ring(s1 + (big ? 6 : 4), 2, R * 0.56, P.copper);
  const [p, q] = glass({ R, s0, s1 }).map((s) => f.at(s)); solid(c, L(p, q, R * 0.44 + 2), P.titan, { round: 2.4 }); L(p, q, R * 0.44).each((x, y) => c.set(x, y, P.carbon[1]));
  sphere(c, ...a, R * 0.56, P.armor); screw(c, ...a, R * 0.3);
}
const glass = ({ R, s0, s1 }) => (R > 12 ? [s0 + 38, s1 - 24] : [s0 + 28, s1 - 16]); // the window in a barrel
// The pump: a power core drives two gears that push the fluid.
function pump(c) {
  plate(c, B([[62, 220], [70, 217], [156, 217], [165, 221], [165, 239], [156, 243], [70, 243], [62, 239]]), { bevel: 3, engrave: 0, screws: [[68, 224], [68, 236], [159, 224], [159, 236]], size: 2.6 }); // feet on the bone
  for (const [x, y] of [[88, 187], [140, 187], [88, 243], [140, 243]]) { const up_ = y < 200 ? -1 : 1; ringed(c, [x, y - up_ * 6], [x, y + up_ * 3], 7.6, P.titan); }
  armor(c, B([[78, 190], [92, 186], [140, 186], [152, 190], [155, 204], [155, 224], [151, 238], [140, 243], [90, 243], [77, 238], [73, 224], [73, 203]]), { screws: [[81, 193], [120, 191], [149, 192], [81, 235], [120, 238], [149, 235]], seams: [[[120, 180], [120, 200]], [[120, 228], [120, 250]]] });
  recess(c, join(O(GEARS[0][0], GEARS[0][1], 11.6), O(GEARS[1][0], GEARS[1][1], 11.6))); solid(c, O(...CORE, 23.5), P.titan, { round: 5 });
  for (const y of [208, 212, 216, 220]) for (let i = 0; i < 4; i++) { c.set(149 + i, y, INK); c.set(149 + i, y + 1, P.armor[11]); }
}

// ---- the parts, in four layers: behind the elbow, the upper arm, in front of the elbow, the biceps ----------------

const inFore = slab(L([0, 0], [296, 304], 400), isFore), inUpper = inFore.map((i) => !inFore.d[i]);
const flex = (c, k, def, n, opts) => (k.level >= n ? carbon(c, def, { seed: opts.seed }) : muscle(c, def, { weak: k.weak, ...opts }));
const plates = (c, k, layer) => { for (const [n, [where, put]] of Object.entries(PLATES)) if (where === layer && k.level >= n) put(c); };
const LAYERS = {
  rear(c, k) {
    FOREARM.forEach((d, i) => flex(c, k, d, 15, { seed: 40 + i })); HAND.forEach((d, i) => flex(c, k, d, 15, { seed: 50 + i }));
    vessel(clipped(c, inFore), ARTERY.points, 1.7, P.blood); stamp(c, bones('rear')); plates(c, k, 'rear');
  },
  upper(c, k) {
    flex(c, k, THIRD, 14, { seed: 23 }); flex(c, k, FAR, 14, { seed: 4, progress: k.knit(3) }); flex(c, k, NEAR, 13, { seed: 3, progress: k.knit(2) });
    if (k.level < 14) { muscle(c, PULL, { weak: k.weak, seed: 24 }); for (let i = 0; i < 14; i++) for (let j = 0, n = 5 + (i * 5) % 7; j < n; j++) c.blend(235 + j, 248.4 + i + (i - 6) * j * 0.06, P.tendon[[9, 7, 10, 5][i % 4]], 1 - (j / n) ** 2 * 0.7); } // its fibers grip the bone
    knot(c, KNOTS[2], 1 - k.heal(21)); knot(c, KNOTS[3], 1 - k.heal(22));
    vessel(c, DEEP_VEIN.points, 1.3, P.vein); stamp(c, bones('upper')); for (const g of GRISTLE.slice(0, 2)) cartilage(c, g, 2); plates(c, k, 'upper');
    flex(c, k, DEEP, 11, { seed: 12 }); vessel(clipped(c, inUpper), ARTERY.points, 1.8, P.blood); vessel(clipped(c, inUpper), NERVE.points, 1.2, P.nerve, 0.9);
  },
  fore(c, k) {
    cartilage(c, GRISTLE[2], 2); stamp(c, bones('fore')); if (k.level >= 6) PLATES[6][1](c); vessel(clipped(c, inFore), NERVE.points, 1.1, P.nerve, 0.85);
    band(c, LOOP, 2.8, { seed: 14, flare: 0.3 }); if (k.level >= 16) cable(c, HOLD, 3.4); else band(c, HOLD, 3.8, { seed: 15 });
    flex(c, k, LIFT, 15, { seed: 31 }); flex(c, k, REACH, 15, { seed: 32 });
    const wire = k.level >= 15; for (const p of CORDS) vessel(c, p, wire ? 1.2 : 1, wire ? P.carbon : P.tendon, 0.95); band(c, STRAP, 3.2, { seed: 66, flare: 0.2, colors: wire ? P.titan : P.tendon });
    vessel(clipped(c, inFore), VEIN.points, 1.7, P.vein); for (const p of TWIGS) vessel(c, p, 0.8, P.vein, 0.8); if (k.level >= 8) PLATES[8][1](c); if (k.level >= 16) clamp_(c, k.level);
    if (k.level >= 12) plate(c, B([[210, 172], [222, 168], [233, 172], [233, 183], [222, 187], [211, 184]]), { bevel: 3, engrave: 0, screws: [[228, 173], [228, 182]], size: 1.8 });
  },
  arm(c, k) {
    vessel(clipped(c, inUpper), VEIN.points, 1.8, P.vein); flex(c, k, SHORT, 10, { seed: 2, progress: k.knit(1) });
    if (k.level > 8 && k.level < 12) band(c, END, 4.8, { seed: 16, flare: 0.25 }); flex(c, k, k.level > 8 ? LONG : WHOLE, 9, { seed: 1, progress: k.knit(0) });
    knot(c, KNOTS[0], 1 - k.heal(19)); knot(c, KNOTS[1], 1 - k.heal(20)); if (k.level >= 12 && k.level < 18) tie(c, 0);
  },
};
// The cable that pulls the forearm up (from step 36), with a clamp on the muscle and an eye on the bone.
function tie(c, a) { const [x, y] = turnBy(a)([221, 177.6]); hose(c, [[182, 194], [200, lerp(194, y, 0.4)], [x, y]], 3.6, { colors: P.titan }); ringed(c, [176, 191.6], [187, 193.6], 7.4, P.titan); screw(c, 181.4, 193, 2.4); sphere(c, x, y, 5.6, P.titan); screw(c, x, y, 2.4); }
// A thick ribbed hose, quick enough for every frame. lit 0..1 = glowing fluid between the ribs.
function hose(c, points, r, { colors = P.carbon, lit = 0, t = 0 } = {}) {
  const p = track(points), n = Math.max(4, Math.round(p.len / 2.4)), dots = Array.from({ length: n + 1 }, (_, i) => p.at(i / n)); for (let i = 0; i < n; i += 2) rod(c, dots[i], dots[Math.min(n, i + 2)], r + 1.1, DARK, { outline: false });
  for (let i = 0; i < n; i++) { const gap = i % 4 > 1, glow = lit && gap; rod(c, dots[i], dots[i + 1], gap ? r * 0.84 : r, glow ? P.cyan : colors, { outline: false, bias: glow ? -2.6 + lit * 1.5 + 2.4 * wave((i / n) * 2 - t * 2) : gap ? -1 : 2.6 }); }
}

const TRACKS = [[[6, 172], [40, 163], [80, 164], [120, 174], [170, 188]], [[6, 194], [60, 198], [120, 199], [176, 197]], [[18, 250], [60, 253], [120, 253], [170, 253]], [[4, 273], [60, 276], [120, 272], [170, 265]]].map(track); // light that runs through the carbon fiber
// What lives or turns inside the arm, at every step. a = how far the elbow is bent.
function life(c, k, t, a) {
  const go = turnBy(a), on = (n) => k.level >= n, bent = (p) => (a ? { len: p.len, at: (s) => { const [x, y] = p.at(s); return isFore(x, y) ? go([x, y]) : [x, y]; } } : p), hurt = Math.max(1 - k.heal(5), 1 - k.heal(6));
  for (const p of STREAMS) flow(c, bent(p), t, { gap: 15, size: 2, trips: 2 }); flow(c, bent(VEIN), 1 - t, { colors: P.vein, gap: 16, size: 2, k: 0.7 });
  spark(c, bent(NERVE), t, { color: P.nerve[9], k: 0.85 - 0.45 * hurt });
  for (const [i, n] of [9, 10, 13, 14].entries()) if (on(n)) for (const s of [0, 0.5]) glint(c, TRACKS[i], t + i * 0.21 + s, P.carbon[12]);
  if (on(1)) gear(c, 30, 229.6, 8.4, 9, (t / 9) * TAU); if (on(2) && !on(20)) { const s = 5 * wave(t); rod(c, [118, 229.8], [139, 229.8], 1.4, P.chrome); rod(c, [118, 229.8], [124 + s, 229.8], 3, P.titan); rod(c, [133 + s * 0.4, 229.8], [139, 229.8], 3, P.copper); }
  if (on(3)) gear(c, ...PIVOT, 9.6, 12, (t / 12) * TAU + a);
  if (on(16)) { const [x, y] = go([238, 256]); gear(c, x, y, 7, 8, (-t / 8) * TAU); }
}

const armorAt = (k, c) => { if (k.level >= 17) { tower(c); collar(c); } };
export const { draw, focus, surface } = section({
  id: 'biceps', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => x < 160 && (y < 200 || y > 240),
  still(c, k) { if (k.level < 18) for (const put of Object.values(LAYERS)) put(c, k); },
  front(c, k) { if (k.level === 17) armorAt(k, c); },
  moving(c, k, t) { if (k.level < 18) life(c, k, t, 0); },
  over(c, k, t) { if (k.level === 17) gear(c, 30, 229.6, 8.4, 9, (t / 9) * TAU); },
  finish: (c, k, t) => (k.surface || k.level < 18 ? c : pose(k, t)),

  muscles(c, m) {
    const red = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    red(SKINNED.palm, 60); red(SKINNED.deep, 12); red(SKINNED.far, 4); red(SKINNED.near, 3); red(SKINNED.rear, 41); red(SKINNED.open, 40);
    solid(c, B([[212, 250], [222, 243], [238, 242], [252, 238], [261, 232], [262, 248], [250, 262], [230, 265], [216, 262]]), m.bone, { round: 12 });
    red(SKINNED.corner, 44); red(SKINNED.short, 2); band(c, [[178, 193], [194, 188], [206, 180]], 5, { colors: m.cord, seed: 16, flare: 0.2 }); red(SKINNED.long, 1); red(SKINNED.shoulder, 45);
    red(SKINNED.lift, 31); red(SKINNED.reach, 32); solid(c, KNOB, m.bone, { round: 7 });
    HAND.forEach((d, i) => red(d, 50 + i)); band(c, STRAP, 4.6, { colors: m.cord, seed: 66, flare: 0.2 }); CORDS.forEach((p, i) => band(c, p, 2, { colors: m.cord, seed: 60 + i, flare: 0.1 }));
    for (const [x, y] of KNUCKLES) solid(c, O(x, y, 5.8, 5), m.bone, { round: 5 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const d = TORN[Math.floor((step - 7) / 3)], a = track(d.a).at(d.tear), b = track(d.b).at(d.tear); return { kind: 'knit', points: [a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b] }; }
    if (step <= 22) { const { x, y } = KNOTS[Math.ceil(step) - 19]; return { kind: 'move', points: [[x, y], [x - 14, y], [x + 14, y]] }; }
    if (step <= 24) return { kind: 'free', points: WRAPS.filter((w) => w[2] === Math.ceil(step)).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    return { kind: 'power', points: [CORE] };
  },
});

const ivory = {}; // the bones never change, so they are drawn once
function bones(layer) {
  return (ivory[layer] ??= sheet((c) => {
    const grain = (c) => { for (const g of GRAIN) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.3); c.blend(x, y + 1, P.bone[12], 0.25); } } };
    if (layer === 'rear') { FIST.forEach((m, i) => bone(c, m, { round: 6, seed: i })); bone(c, ULNA, { round: 11, seed: 4 }); grain(c); }
    if (layer === 'fore') { bone(c, RADIUS, { round: 9, seed: 5 }); bone(c, HEAD, { round: 8, seed: 6 }); }
    if (layer === 'upper') {
      bone(c, HUMERUS, { round: 13, seed: 7 }); grain(c); bone(c, KNOB, { round: 7, seed: 8, glass: 0 });
      for (let i = 0; i <= 60; i++) { const s = i / 60, [x, y] = [lerp(66, 122, s), lerp(240, 222, s) + Math.sin(s * 3) * 1.5]; c.blend(x, y - 2, P.bone[2], 0.4); c.blend(x, y + 2, P.bone[12], 0.4); } // the groove of the nerve
      for (let i = 0; i < 26; i++) { const x = 85 + (i * 7) % 19, y = 220 + (i * 5) % 7; c.blend(x, y, P.bone[i % 2 ? 3 : 12], 0.5); } // the rough spot where the shoulder muscle holds on
      for (const o of [0, 6]) for (let x = 0; x < 34 - o * 2; x++) c.blend(x, 218.6 + o + x * 0.05, P.bone[o ? 12 : 3], 0.45); // the groove for the long biceps tendon
    }
  }));
}

// ---- the moving arm, from step 42 on ------------------------------------------------------------------------

// Draws a sheet turned by the angle a around a point.
function swing(out, src, a, pivot = PIVOT, behind = 0) { // behind = 0..1 draws it that bright, and only on the empty film
  if (Math.abs(a) < 1e-4 && !behind) { stamp(out, src); return; } const u = Math.cos(a), v = Math.sin(a), [ox, oy] = pivot, [x0, y0, x1, y1] = box(src), far = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(turnBy(a, pivot)), low = (i) => Math.max(0, Math.floor(Math.min(...far.map((p) => p[i])))), high = (i, end) => Math.min(end, Math.ceil(Math.max(...far.map((p) => p[i]))) + 1);
  const xa = low(0), xb = high(0, FW), yb = high(1, FH); for (let y = low(1); y < yb; y++) for (let x = xa; x < xb; x++) { const dx = x + 0.5 - ox, dy = y + 0.5 - oy, sx = Math.floor(ox + dx * u - dy * v), sy = Math.floor(oy + dy * u + dx * v); if (sx < 0 || sy < 0 || sx >= FW || sy >= FH) continue; const c = src.data[sy * FW + sx]; if (c < 0) continue; const i = y * FW + x; if (!behind) out.data[i] = c; else if (out.data[i] < 0) out.data[i] = mix(FILM, c, behind); }
}
const boxes = new WeakMap();
function box(src) { if (!boxes.has(src)) { let x0 = FW, y0 = FH, x1 = 0, y1 = 0; src.data.forEach((v, i) => { if (v < 0) return; const x = i % FW, y = (i / FW) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }); boxes.set(src, [x0, y0, x1, y1]); } return boxes.get(src); }

const sheets = new Map(), kept = (key, make) => { if (!sheets.has(key)) sheets.set(key, sheet(make)); return sheets.get(key); };
const shown = [];
function layersFor(k) { // the layers of one step. Only a few steps are remembered
  const n = k.level; if (!shown.includes(n)) { shown.push(n); if (shown.length > 3) { const old = shown.shift(); for (const key of [...sheets.keys()]) if (key.startsWith(`${old}/`)) sheets.delete(key); } }
  const cut = (m) => (c) => { const all = kept('flesh', (f) => flesh(f, skin(0, 0))); m.each((x, y) => { c.data[y * FW + x] = all.data[y * FW + x]; }); };
  return {
    fleshUpper: kept('upper', cut(UPPER)), fleshFore: kept('fore', cut(FORE)), ram: kept('ram', (c) => barrel(c, RAM)), slim: kept('slim', (c) => barrel(c, SLIM)), tower: kept('tower', tower), pump: kept('pump', pump),
    rear: kept(`${n}/rear`, (c) => LAYERS.rear(c, k)), upper: kept(`${n}/upper`, (c) => LAYERS.upper(c, k)), arm: kept(`${n}/arm`, (c) => LAYERS.arm(c, k)), fore: kept(`${n}/fore`, (c) => LAYERS.fore(c, k)), hull: kept(`${n}/hull`, (c) => { collar(c); if (n >= 22) gauntlet(c, n); }),
  };
}
// A ram: the chrome rod slides out of the barrel, and the piston behind the glass moves with it.
function ram(c, def, src, b, lit, t) {
  const f = frame(def.a, b), rest = frame(def.a, def.b), tilt = Math.atan2(rest.uy, rest.ux) - Math.atan2(f.uy, f.ux), { R, r, s1 } = def, eye = R > 12 ? 11 : 8;
  rod(c, f.at(s1 - 4), f.at(f.len - eye * 0.6), r, P.chrome); rod(c, f.at(f.len - eye - 6), f.at(f.len - eye + 2), r + 2.4, P.titan, { caps: false }); swing(c, src, tilt, def.a);
  sphere(c, ...b, eye, P.titan); sphere(c, ...b, eye * 0.56, P.armor); screw(c, ...b, eye * 0.3);
  const [g0, g1] = glass(def), h = R * 0.44, head = clamp(lerp(g0, g1, 0.72) + (f.len - rest.len) * (R > 12 ? 1 : 1.4), g0 + 4, g1 - 4), [p, q] = [f.at(g0), f.at(g1)];
  for (let y = Math.floor(Math.min(p[1], q[1]) - h); y <= Math.max(p[1], q[1]) + h; y++) for (let x = Math.floor(Math.min(p[0], q[0]) - h); x <= Math.max(p[0], q[0]) + h; x++) {
    const dx = x + 0.5 - def.a[0], dy = y + 0.5 - def.a[1], s = dx * f.ux + dy * f.uy, o = dy * f.ux - dx * f.uy, d = Math.hypot(s - clamp(s, g0, g1), o); if (d > h) continue; const e = o / h, shine = Math.abs(e + 0.5) < 0.16 ? 2.4 : 0;
    if (Math.abs(s - head) < 3.4) { c.set(x, y, tone(P.titan, 8 - e * 4 - (Math.abs(s - head) < 0.7 ? 4 : 0), x, y)); continue; }
    if (s > head && Math.abs(o) < r * 0.5) { c.set(x, y, tone(P.chrome, 8 - e * 9, x, y)); continue; } // the rod, seen through the fluid
    const v = lit ? (s > head ? 6.4 : 4.2) + lit * 1.2 + 2 * wave(s / 26 + t * 2) - Math.abs(e) * 2 : 2.6 - e; c.set(x, y, tone(lit ? P.cyan : P.armor, v + shine, x, y));
  }
}
function pose(k, t) {
  const n = k.level, out = new Canvas(FW, FH), a = curl(n, t), go = turnBy(a), s = layersFor(k), lit = n >= 24 ? 2 : n >= 23 ? 1 : 0, full = n >= 24;
  stamp(out, s.fleshUpper); swing(out, s.fleshFore, a); edgeLine(out);
  if (full) { swing(out, aura(s.hull), a, PIVOT, 0.8 + 0.2 * wave(t)); halfRing(out, go, a, t, 1); }
  swing(out, s.rear, a); stamp(out, s.upper); swing(out, s.fore, a); stamp(out, s.arm); tie(out, a); life(out, k, t, a); swing(out, s.hull, a);
  stamp(out, s.tower); gear(out, 30, 229.6, 8.4, 9, (t / 9) * TAU);
  if (n >= 19) ram(out, SLIM, s.slim, go(SLIM.b), lit, t);
  if (n >= 20) { stamp(out, s.pump); gear(out, ...GEARS[0], 10.6, 10, (t / 10) * TAU); gear(out, ...GEARS[1], 10.6, 10, (-t / 10) * TAU + TAU / 20); reactor(out, ...CORE, 21, lit ? 0.7 + 0.15 * lit : 0, lit ? t : 0); }
  if (n >= 21) for (const [p, r] of HOSES.slice(2)) pipe(out, p, r, lit, t);
  if (full) for (const [s0, i] of [[28, 0], [116, 1]]) { const f = frame(RAM.a, go(RAM.b)), [x, y] = f.at(s0 - 2, -RAM.R - 2); jet(out, x, y, -Math.PI / 2 - 0.1, 7, 30, t + i * 0.5); } // the valves let off power
  ram(out, RAM, s.ram, go(RAM.b), lit, t);
  if (n >= 21) for (const [p, r, def] of HOSES.slice(0, 2)) { const f = frame(def.a, go(def.b)), rest = frame(def.a, def.b), tilt = Math.atan2(rest.uy, rest.ux) - Math.atan2(f.uy, f.ux); pipe(out, [...p.slice(0, -1), turnBy(tilt, def.a)(p.at(-1))], r, lit, t); }
  if (full) charge(out, go, t);
  if (n >= 22) reactor(out, ...go(EMITTER), 9.6, full ? 1 : lit * 0.4, lit ? -t : 0, { blades: 6 });
  if (lit) for (const [i, p] of VEINS.entries()) energy(out, p, t + i * 0.2, { k: full ? 0.95 : 0.5, wide: full ? 2 : 1, pulses: 1 });
  if (full) halfRing(out, go, a, t, 0);
  return out;
}
function pipe(c, points, r, lit, t) { hose(c, points, r, { lit: lit && 0.3 + lit * 0.6, t }); const n = points.length; for (const [p, q] of [[points[0], points[1]], [points[n - 1], points[n - 2]]]) { const f = frame(p, q); ringed(c, f.at(-2), f.at(6), r + 2, P.titan); rod(c, f.at(1.6), f.at(2.8), r + 2, P.titan, { caps: false, outline: false, dark: 0.5 }); } }
function edgeLine(out) { // the outline of the skin
  const d = out.data, list = []; for (let i = 0; i < d.length; i++) { if (d[i] < 0) continue; const x = i % FW; if ((x && d[i - 1] < 0) || (x < FW - 1 && d[i + 1] < 0) || (i >= FW && d[i - FW] < 0) || (i < d.length - FW && d[i + FW] < 0)) list.push(i); } for (const i of list) d[i] = C.rim; }

// Step 48: the charged fist.
let shine = null; const GLOW = hex('#17587e'); // the color of the light the app adds around every picture
function aura(hull) { // light around the gauntlet, brightest along its edge. Made once
  return (shine ??= sheet((c) => { let m = slab(new Mask(FW, FH).map((i) => hull.data[i] >= 0), (x, y) => y < 92); for (let i = 0; i < 8; i++) { const next = m.grow(1), k = 1 - i / 8; next.minus(m).each((x, y) => c.set(x, y, mix(GLOW, P.cyan[9], clamp(k ** 1.4 + ((x + y) & 1 ? 0.06 : -0.06))))); m = next; } }));
}
const RING = { at: [228, 56], rx: 50, ry: 13, lean: 0.1 };
function halfRing(c, go, a, t, side) { // a ring of power around the wrist: side 1 passes behind it, side 0 in front
  const u = Math.cos(RING.lean - a), v = Math.sin(RING.lean - a), [x0, y0] = go(RING.at);
  for (let i = 0; i <= 170; i++) { const s = (i / 170 + side) / 2, X = Math.cos(s * TAU) * RING.rx, Y = Math.sin(s * TAU) * RING.ry, x = x0 + X * u - Y * v, y = y0 + X * v + Y * u, k = 0.45 + 0.55 * wave(s * 3 - t) ** 2, far = side ? 0.55 : 1; for (const [o, b] of [[0, 1], [1, 0.8], [-1, 0.8], [2, 0.35], [-2, 0.35], [3, 0.15], [-3, 0.15]]) c.blend(x, y + o, Math.abs(o) < 1 ? mix(P.cyan[9], WHITE, k) : P.cyan[8], b * k * far); }
}
function charge(c, go, t) {
  const bent = (p) => ({ len: p.len, at: (s) => go(p.at(s)) }); for (const p of GROOVE_PATHS) energy(c, bent(p), t, { wide: 2, pulses: 1 });
  for (const [i, [x, y]] of KNUCKLES.entries()) { const [X, Y] = go([x + (i - 1.5) * 0.4, y - 3]); halo(c, X, Y, 13, P.cyan[9], 0.75 + 0.2 * wave(t + i * 0.25)); sphere(c, X, Y, 3.4, P.cyan, 0.9); }
  for (let i = 0; i < 3; i++) { const p = go([KNUCKLES[i][0] + 4, KNUCKLES[i][1] - 6]), q = go([KNUCKLES[i + 1][0] - 4, KNUCKLES[i + 1][1] - 6]); for (let j = 0; j <= 24; j++) { const s = j / 24, lift = Math.sin(s * Math.PI) * (5 + 2 * Math.sin(t * TAU + i * 2)) + Math.sin(s * 19 + i * 3 + Math.sin(t * TAU + i) * 2) * 1.4, x = lerp(p[0], q[0], s), y = lerp(p[1], q[1], s) - lift; c.blend(x, y, WHITE, 0.9); c.blend(x, y + 1, P.cyan[9], 0.7); c.blend(x, y - 1, P.cyan[7], 0.5); } } // small arcs from knuckle to knuckle
}

// The muscle picture, which the scan sweep starts from.
const SKINNED = {
  shoulder: { a: [[-34, 176], [0, 184], [30, 200], [62, 219], [94, 226]], b: [[-34, 250], [0, 246], [30, 240], [62, 234], [94, 230]], tendon: 0.84, strands: 5 },
  long: { a: [[-34, 167], [0, 157.5], [28, 145], [60, 139], [92, 145], [120, 158.5], [146, 168], [168, 177], [188, 187]], b: [[-34, 184], [0, 184], [28, 185], [60, 186], [92, 187], [120, 188], [146, 189], [168, 191], [188, 193]], tendon: 0.9, strands: 6 },
  short: { a: [[-34, 186], [0, 186], [28, 187], [60, 188], [92, 189], [120, 190], [146, 191], [168, 193], [188, 194]], b: [[-34, 212], [0, 212], [28, 214], [60, 215], [92, 214], [120, 211], [146, 207], [168, 202], [188, 199]], tendon: 0.9, strands: 4 },
  deep: { a: [[76, 214], [110, 211], [146, 206], [176, 200], [204, 194]], b: [[76, 224], [110, 232], [146, 235], [176, 231], [206, 214]], tendon: 1, strands: 4 },
  near: { a: [[0, 240], [40, 232], [80, 230], [120, 233], [160, 238], [196, 245], [222, 251]], b: [[0, 262], [40, 266], [80, 267], [120, 265], [160, 261], [196, 258], [222, 259]], tendon: 0.72, strands: 5 },
  far: { a: [[-34, 262], [6, 264], [40, 268], [90, 269], [130, 267], [168, 262], [220, 259]], b: [[-34, 282], [6, 283.5], [40, 285], [90, 285], [130, 280], [168, 272], [222, 266]], tendon: 0.8, strands: 4 },
  reach: { a: [[184, 216], [183, 192], [182, 168], [182.6, 145], [186, 123], [196, 101], [209, 82]], b: [[200, 208], [201, 192], [204, 168], [205, 145], [206, 123], [210, 103], [216, 82]], tendon: 0.72, strands: 4 },
  lift: { a: [[210, 226], [203, 200], [206, 170], [207, 142], [208, 118], [212, 96], [217, 74]], b: [[218, 222], [222, 200], [226, 172], [225, 145], [221, 120], [219, 98], [223, 74]], tendon: 0.7, strands: 3 },
  open: { a: [[220, 218], [226, 190], [228, 160], [227, 130], [223, 104], [221, 80]], b: [[232, 220], [246, 192], [250, 160], [247, 130], [241, 104], [236, 80]], tendon: 0.72, strands: 4 },
  rear: { a: [[246, 232], [250, 206], [252, 170], [249, 128], [243, 88]], b: [[266, 240], [269, 208], [266.6, 168], [260, 120], [253, 88]], tendon: 0.84, strands: 3 },
  corner: { a: [[216, 226], [232, 216], [250, 204]], b: [[218, 232], [234, 240], [256, 234]], tendon: 1, strands: 3 },
  palm: { a: [[206, 78], [198, 60], [198, 34], [208, 20]], b: [[244, 78], [256, 60], [258, 40], [254, 26]], tendon: 1, strands: 7 },
};
