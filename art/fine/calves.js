// The right calf from behind, in fine detail: the back of the knee at the top, the heel at the bottom, outer side on the right. Same anatomy as ../calves.js.
import { FW, FH, P, C, Canvas, FILM, INK, TAU, B, L, O, T, join, slab, lerp, mix, clamp, turn, wave, noise, tone, shades, sheet, stamp, track, relief, fanMap, solid, bone, cartilage, muscle, band, vessel, flow, spark, glint, halo, sphere, knot, rod, plate, screw, carbon, gear, reactor, coolant, energy, jet, section } from './kit.js';
import { fill } from '../pixel.js';

const G = (points) => fill(FW, FH, points); // a shape with straight edges, for machined parts
const once = (make) => { let it = null; return () => (it ??= make()); };

// ---- anatomy ------------------------------------------------------------------------------

// Down the inner side of the leg, around the heel, then up the outer side. Swollen points are listed by index.
const LEG = [[84, -40], [73, 6], [56, 46], [45, 92], [52, 138], [70, 180], [86, 205], [95, 222], [91, 240], [97, 255], [98, 272], [113, 291], [146, 296], [179, 291], [193, 273], [192, 260], [200, 248], [194, 229], [197, 207], [212, 180], [229, 138], [240, 94], [232, 46], [217, 6], [208, -40]];
const LEFT = { 2: [32, 46], 3: [16, 98], 4: [28, 152], 5: [58, 196] }, RIGHT = { 19: [222, 198], 20: [255, 152], 21: [274, 98], 22: [260, 46] };
const skin = (a, b) => B(LEG.map(([x, y], i) => { const to = LEFT[i] ?? RIGHT[i], k = LEFT[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; }));

const FEMUR = join(O(119, -4, 23, 20), O(166, -4, 22, 19), O(142, -16, 20, 16));
const TIBIA = join(B([[95, 24], [106, 19], [126, 20], [138, 23], [142, 17], [147, 17], [151, 22], [166, 19], [187, 23], [190, 32], [181, 46], [167, 58], [157, 76], [154, 98], [123, 98], [119, 76], [109, 58], [97, 44]]), L([138.5, 70], [136, 206], 15.5, 13), B([[122, 198], [150, 198], [160, 212], [166, 228], [164, 237], [146, 239], [130, 238], [122, 247], [111, 253], [101, 245], [101, 229], [112, 211]]));
const FIBULA = join(B([[194, 34], [202, 28], [211, 32], [213, 42], [208, 54], [206, 66], [195, 66], [195, 52], [191, 42]]), L([200.5, 56], [187, 212], 6.4, 6.6), B([[181, 202], [193, 202], [196, 222], [194, 242], [188, 255], [181, 248], [178, 232]]));
const TALUS = B([[128, 243], [146, 241.5], [166, 241], [175, 245], [177, 251], [164, 254.5], [140, 254.5], [128, 251]]);
const HEEL = B([[124, 259], [146, 255.5], [168, 257], [179, 264], [183, 278], [174, 289], [146, 292], [122, 290], [113, 279], [115, 266]]);
const GRISTLE = [T([[97, 20], [118, 17.5], [138, 20]], 2.2), T([[152, 19], [170, 16.6], [186, 20]], 2.2), T([[129, 240], [146, 240.4], [166, 239]], 1.8), T([[126, 256.6], [146, 254.6], [170, 256]], 1.5)];
const GRAIN = [[[102, 26], [114, 48], [126, 74], [130, 100]], [[120, 24], [130, 50], [135, 84], [136, 120]], [[184, 28], [166, 48], [152, 70], [147, 100]], [[164, 26], [152, 48], [143, 78], [141, 116]], [[132, 160], [130, 190], [120, 212], [111, 242]], [[138, 160], [138, 196], [138, 234]], [[144, 162], [147, 196], [158, 232]], [[122, 266], [140, 274], [150, 289]], [[174, 266], [156, 273], [144, 289]], [[118, 280], [146, 284], [178, 280]], [[186, 180], [186, 214], [187, 248]]].map((p) => track(p)); // fine beams inside the bones that carry the load

const INNER = { a: [[100, -44], [84, 2], [64, 44], [53, 86], [62, 128], [90, 158], [122, 180], [137, 200]], b: [[128, -44], [124, 0], [122, 40], [124, 84], [128, 126], [131, 156], [136, 182], [140, 200]], tear: 0.57, tendon: 0.8, strands: 9 };
const OUTER = { a: [[162, -44], [160, 0], [162, 40], [160, 80], [157, 114], [152, 142], [148, 164], [147, 186]], b: [[190, -44], [204, 0], [222, 42], [232, 82], [222, 118], [192, 146], [157, 167], [150, 186]], tear: 0.58, tendon: 0.79, strands: 8 };
const SOLE_IN = { a: [[92, 60], [60, 100], [52, 136], [69, 170], [98, 189], [130, 203]], b: [[112, 64], [112, 104], [122, 146], [131, 172], [137, 190], [141, 203]], tear: 0.62, tendon: 0.86, strands: 8 };
const SOLE_OUT = { a: [[186, 52], [176, 96], [164, 138], [154, 168], [149, 190], [145, 203]], b: [[212, 52], [226, 96], [226, 132], [211, 168], [183, 189], [154, 203]], tear: 0.62, tendon: 0.86, strands: 8 };
const DEEP_IN = { a: [[96, 120], [95, 160], [95, 190], [97, 214], [98, 238], [105, 262]], b: [[116, 120], [114, 160], [109, 190], [105, 214], [102, 238], [109, 260]], tendon: 0.66, strands: 3 };
const DEEP_OUT = { a: [[166, 120], [164, 160], [162, 190], [167, 216], [168, 238], [166, 262]], b: [[184, 120], [183, 160], [181, 190], [178, 216], [173, 238], [171, 263]], tendon: 0.72, strands: 3 };
const PERONEAL = { a: [[206, 60], [210, 100], [207, 150], [196, 186], [189, 212], [188, 238], [183, 262]], b: [[220, 60], [229, 100], [223, 144], [205, 184], [196, 212], [194, 238], [189, 262]], tendon: 0.72, strands: 2 };
const PLANTARIS = { a: [[176, 4], [166, 22], [157, 44]], b: [[187, 12], [175, 34], [161, 47]], tendon: 0.82, strands: 2 };
const THIN = [[159, 43], [150, 74], [138, 108], [128, 142], [127, 176], [134.6, 208], [137.4, 232], [134, 262]]; // the thin tendon of the plantaris, all the way down to the heel
const ACHILLES = { a: [[121, 160], [129, 180], [136, 204], [139, 230], [138, 254], [133, 276]], b: [[157, 146], [154, 176], [152, 204], [153, 230], [156, 254], [161, 276]], tear: 0.64, tendon: -1, strands: 4 }; // a wide sheet above, a narrow cord, and a wide hold on the heel
const SEMI = [[98, -10], [86, 20], [79, 48]], BICEPS = [[195, -12], [202, 8], [203, 34]]; // hamstring tendons on both sides of the knee
const ARTERY = track([[133, -6], [131, 24], [125, 54], [114, 88], [107, 130], [106, 168], [111, 200], [118, 222], [120, 241], [112, 259], [106, 280]]), VEIN = track([[140, -6], [138, 24], [132, 55], [121, 90], [113.6, 130], [112, 168], [117, 200], [123.6, 222], [125.4, 243], [117, 260], [111, 272]]);
const NERVE = track([[148, -6], [146, 24], [140, 58], [128, 94], [120, 130], [118, 168], [123, 200], [129.4, 222], [130.6, 243], [121, 258], [111, 282]]), BRANCH = track([[148, -6], [159, 8], [178, 22], [195, 40], [206, 54], [210, 68]]); // the branch winds around the neck of the thin outer bone
const SAPHENOUS = track([[140, 12], [156, 30], [169, 58], [174, 92], [170, 128], [165, 158], [168, 186], [176, 212], [179, 236], [184, 256]]); // the small vein under the skin

const TORN = [INNER, OUTER, SOLE_IN, ACHILLES]; // steps 7 to 18
const KNOTS = [{ x: 89, y: 60, r: 14, long: 25, angle: 98 }, { x: 194, y: 64, r: 13, long: 24, angle: 84 }, { x: 94, y: 136, r: 11, long: 20, angle: 52 }, { x: 194, y: 122, r: 11, long: 20, angle: 122 }];
const SORE = [
  { kind: 'heat', x: 92, y: 78, r: 44 }, { kind: 'bruise', x: 206, y: 156, rx: 28, ry: 30 }, { kind: 'heat', x: 198, y: 82, r: 42 },
  { kind: 'bruise', x: 78, y: 158, rx: 28, ry: 28 }, { kind: 'swell', x: 40, y: 120, r: 46 }, { kind: 'swell', x: 246, y: 116, r: 46 },
];
const WRAPS = [[[14, 0], [282, 8], 24], [[14, 14], [282, 22], 24], [[14, 28], [282, 36], 24], [[40, 188], [250, 194], 23], [[40, 202], [250, 208], 23]];

// ---- the machine ------------------------------------------------------------------------------

const XC = 142, SX = [88, 196], TOP = 62, LOW = 182, TRAVEL = 25, CORE = [XC, 122]; // middle line, the two springs, where they start and end, how far they squeeze
const inlay = (c, m) => { m.grow(1).minus(m).each((x, y) => c.blend(x, y, x + y & 1 ? P.titan[2] : P.titan[1], 0.8)); m.each((x, y) => c.set(x, y, m.has(x, y - 1) && m.has(x - 1, y) ? P.carbon[1] : P.carbon[0])); }; // a groove cut into metal
const SHIN_LOW = once(() => slab(TIBIA.shrink(3), (x, y) => y > 176 && !(x < 123 && y > 222))), KNOB_IN = once(() => slab(TIBIA.shrink(2), (x, y) => y > 224 && x < 121)), KNOB_OUT = once(() => slab(FIBULA.shrink(2), (x, y) => y > 206));
const SHIN_MID = once(() => slab(TIBIA.shrink(2), (x, y) => y > 94 && y < 173)), SHIN_TOP = once(() => slab(TIBIA.shrink(3), (x, y) => y < 91)), THIN_LOW = once(() => slab(FIBULA.shrink(1), (x, y) => y > 130 && y < 203)), THIN_TOP = once(() => slab(FIBULA.shrink(1), (x, y) => y < 127));
const PLATES = [ // steps 25 to 32: never across a joint
  (c) => {
    plate(c, HEEL.shrink(3), { screws: [[122, 283], [174, 283], [148, 285]], size: 2, seams: [[[128, 258], [136, 280], [128, 292]], [[168, 258], [160, 280], [168, 292]]], vents: [[143, 276, 11, 2], [143, 280, 11, 2]] });
    plate(c, TALUS.shrink(2), { bevel: 3, engrave: 0, size: 2, screws: [[173, 248]] }); inlay(c, G([[131, 244.5], [169, 244.5], [169, 252], [131, 252]])); for (const x of [125, 172]) inlay(c, O(x, 267, 9));
  },
  (c) => { plate(c, KNOB_IN(), { bevel: 3, engrave: 0, size: 2 }); inlay(c, O(110, 240, 6.6)); },
  (c) => { plate(c, KNOB_OUT(), { bevel: 3, engrave: 0, size: 2, screws: [[187, 212], [187, 250]], seams: [[[178, 219], [198, 218]]], vents: [[183, 223, 8, 2], [183, 227, 8, 2]] }); inlay(c, O(187, 239, 6)); },
  (c) => plate(c, SHIN_LOW(), { screws: [[130, 184], [146, 184], [128, 234], [160, 233], [156, 206]], size: 2, seams: [[[112, 222], [140, 212], [166, 217]]], vents: [[154, 221, 8, 2], [154, 225, 8, 2], [133, 194, 10, 2], [133, 198, 10, 2]] }),
  (c) => { plate(c, SHIN_MID(), { bevel: 3, engrave: 0, screws: [[128, 100], [149, 100], [128, 167], [147, 167], [128, 134], [149, 134]], size: 2, seams: [[[120, 117], [156, 117]], [[120, 151], [156, 151]]] }); inlay(c, G([[135, 104], [142, 104], [142, 166], [135, 166]])); },
  (c) => { plate(c, SHIN_TOP(), { screws: [[103, 30], [181, 29], [116, 52], [164, 52], [127, 80], [150, 80]], seams: [[[94, 40], [122, 44], [138, 60]], [[190, 40], [160, 44], [142, 60]]], vents: [[108, 35, 10, 2], [108, 39, 10, 2], [166, 35, 10, 2], [166, 39, 10, 2]] }); inlay(c, G([[135, 62], [142, 62], [142, 88], [135, 88]])); },
  (c) => { plate(c, THIN_LOW(), { bevel: 3, engrave: 0, size: 2, screws: [[194, 135], [188, 198]] }); inlay(c, T([[193, 142], [189, 192]], 2.2)); },
  (c) => { plate(c, THIN_TOP(), { bevel: 3, engrave: 0, size: 2, screws: [[202, 37], [195, 122]], seams: [[[192, 47], [212, 47]]] }); inlay(c, T([[200, 56], [195.6, 115]], 2.2)); },
];
const RACES = [track([[193, 142], [189, 192]]), track([[200, 56], [195.6, 115]])]; // small balls run in the thin outer bone, so it can flex
const ANCHORS = [{ x: 98, y: 32, wide: 24, lean: -0.05 }, { x: 186, y: 32, wide: 22, lean: 0.05 }], TIPS = [[122, 170], [160, 157]];
function anchor(c, i) { // a clamp around the upper end of a muscle, and a lug on the tendon below
  const { x, y, wide: w } = ANCHORS[i], [a, b] = TIPS[i], s = i ? -1 : 1;
  plate(c, G([[x - w, y - 6], [x - w + 4, y - 10], [x + w - 4, y - 10], [x + w, y - 6], [x + w, y + 5], [x + w - 5, y + 9], [x - w + 5, y + 9], [x - w, y + 5]]), { bevel: 3, engrave: 0, screws: [[x - w + 6, y], [x + w - 6, y]], seams: [[[x - w, y + 4], [x + w, y + 4]]], vents: [[x - 6, y - 4, 12, 2], [x - 6, y, 12, 2]] });
  plate(c, G([[x - 9, y + 8], [x + 9, y + 8], [x + 9, y + 14], [x + 5, y + 18], [x - 5, y + 18], [x - 9, y + 14]]), { colors: P.armor, bevel: 3, engrave: 0 });
  plate(c, G([[x - 11, y + 44], [x - 6, y + 40], [x + 6, y + 40], [x + 11, y + 44], [x + 8, y + 56], [x, y + 62], [x - 8, y + 56]]), { bevel: 3, engrave: 0, screws: [[x - 5, y + 48], [x + 5, y + 48], [x, y + 56]], size: 2 });
  plate(c, G([[a - 20 * s, b - 14], [a - 8 * s, b - 16], [a + 11 * s, b - 4], [a + 11 * s, b + 7], [a - 2 * s, b + 7], [a - 18 * s, b - 4]]), { bevel: 3, engrave: 0, screws: [[a - 11 * s, b - 8], [a + 4 * s, b + 1]], size: 2 });
}
// A flat strap of braided carbon with a stitched edge, as wide at both ends as the real tendon.
function strap(c) {
  const map = fanMap(ACHILLES); map.mask.grow(1).minus(map.mask).each((x, y) => c.set(x, y, INK));
  for (const [i, [s, u]] of map.at) { const o = u * 2 - 1;
    const x = i % FW, y = (i / FW) | 0, p = s * map.len, q = o * 8, a = (p + q) / 9, b = (p - q) / 9, over = (Math.floor(a) + Math.floor(b)) & 1, f = turn(over ? a : b), side = Math.abs(o);
    if (side > 0.8) { c.set(x, y, tone(P.titan, Math.floor(p / 2) % 2 ? 3 : o < 0 ? 9 : 6, x, y)); continue; }
    c.set(x, y, tone(over ? P.titan : P.carbon, 2.4 + Math.sin(f * Math.PI) * 5.6 + (f < 0.14 ? -3 : 0) + (over ? 0 : 1.6) - o * 1.8, x, y));
  }
}
const LACE = once(() => { const at = []; for (const [i, [, u]] of fanMap(ACHILLES).at) { const x = i % FW, y = (i / FW) | 0; if (y > 223 && y < 257 && u > 0.12 && u < 0.88) at.push([x, y]); } return at; });
const clampLow = (c) => { plate(c, G([[133, 262], [138, 258], [158, 258], [163, 262], [163, 273], [157, 279], [139, 279], [133, 273]]), { bevel: 3, engrave: 0, screws: [[138, 267], [158, 267]], seams: [[[134, 273], [162, 273]]], vents: [[144, 263, 8, 2], [144, 267, 8, 2]] }); };
const clampTop = (c) => { plate(c, G([[129, 210], [134, 206], [153, 206], [158, 210], [158, 218], [153, 223], [134, 223], [129, 218]]), { bevel: 3, engrave: 0, screws: [[134, 214], [153, 214]], vents: [[139, 211, 9, 2], [139, 215, 9, 2]] }); };
const BAYS = SX.map((x, i) => once(() => G([[x - 26, 56], [x + 26, 56], [x + 33, 66], [x + 33, 172], [x + 26, 182], [x - (i ? 26 : 17), 182], [x - (i ? 33 : 32), i ? 172 : 156], [x - 33, 66]])));
function bay(c, i) { // the carbon opens and shows a recess with a machined rim, where a spring sits
  const m = BAYS[i](), rim = m.grow(5).minus(m), { d } = relief(m, 12), x0 = SX[i]; plate(c, rim, { colors: P.armor, bevel: 2, engrave: 0 });
  for (const a of [0.12, 0.3, 0.38, 0.62, 0.7, 0.88]) screw(c, x0 + Math.cos(a * TAU) * 36, 118 + Math.sin(a * TAU) * 62, 1.6);
  m.each((x, y) => { const rib = Math.floor((y - 54) / 7) % 2, e = d[y * FW + x]; c.set(x, y, tone(P.armor, 0.6 + (rib ? 1.3 : 0) + (e < 3 ? (x < x0 && y < 118 ? -1 : 2) : 0) + (Math.abs(x - x0) > 24 ? 0.6 : 0), x, y)); });
}
const PITCH = 5; // one tooth of the toothed bar
const RACK = once(() => list((c) => { // the toothed bar that holds the load, teeth on both sides
  plate(c, G([[XC - 4, 46], [XC + 5, 46], [XC + 5, 188], [XC - 4, 188]]), { bevel: 2, engrave: 0 });
  for (let y = 46; y < 188; y++) { const f = turn((y - 56) / PITCH); if (f < 0.24 || f > 0.8) continue; for (let i = 0; i < 4; i++) { if (i === 3 && (f < 0.38 || f > 0.68)) continue; c.set(XC - 5 - i, y, P.titan[f < 0.45 ? 11 : 8 - i]); c.set(XC + 5 + i, y, P.titan[f < 0.45 ? 9 : 5 - i]); } }
  for (let y = 60; y < 186; y += 14) { c.set(XC, y, INK); c.set(XC + 1, y, INK); c.set(XC, y + 1, INK); c.set(XC + 1, y + 1, P.titan[11]); }
}));
const list = (drawIt) => { const c = sheet(drawIt), out = []; c.data.forEach((v, i) => { if (v >= 0) out.push(i % FW, (i / FW) | 0, v); }); return out; }; // drawn once, then placed anywhere, very quickly
const place = (c, l, dy = 0) => { for (let i = 0; i < l.length; i += 3) c.set(l[i], l[i + 1] + dy, l[i + 2]); };
const moved = (c, dy) => ({ get: (x, y) => c.get(x, y + dy), set: (x, y, v) => c.set(x, y + dy, v), blend: (x, y, v, k) => c.blend(x, y + dy, v, k) });
const MOUNT = once(() => list((c) => { // bolted to the shin just below the knee, with a seat for each spring
  plate(c, G([[58, 34], [66, 27], [116, 27], [124, 34], [160, 34], [168, 27], [218, 27], [227, 34], [229, 48], [222, 56], [176, 58], [167, 74], [117, 74], [108, 58], [64, 56], [56, 48]]), { colors: P.armor, bevel: 5, engrave: 8, screws: [[66, 36], [218, 36], [110, 36], [174, 36]], seams: [[[112, 28], [116, 58]], [[172, 28], [168, 58]]], vents: [[80, 36, 20, 2], [80, 40, 20, 2], [184, 36, 20, 2], [184, 40, 20, 2]], seed: 21 });
  inlay(c, G([[114, 44], [170, 44], [170, 62], [163, 69], [121, 69], [114, 62]]));
  for (const x of SX) { plate(c, G([[x - 25, 50], [x + 25, 50], [x + 27, 54], [x + 25, 62], [x - 25, 62], [x - 27, 54]]), { bevel: 3, engrave: 0, screws: [[x - 19, 56], [x + 19, 56]], size: 2 }); }
}));
const BRIDGE = once(() => list((c) => { plate(c, G([[130, 34], [155, 34], [158, 38], [155, 43], [130, 43], [127, 38]]), { bevel: 3, engrave: 0, screws: [[132, 38.5], [153, 38.5]], size: 2 }); plate(c, G([[130, 69], [155, 69], [158, 73], [155, 78], [130, 78], [127, 73]]), { bevel: 3, engrave: 0, screws: [[132, 73.5], [153, 73.5]], size: 2 }); })); // two guides around the toothed bar
const YOKE = once(() => list((c) => { // the armored bar that joins both springs and pulls on the strap
  for (const x of SX) plate(c, G([[x - 25, LOW - 1], [x + 25, LOW - 1], [x + 27, LOW + 4], [x + 25, LOW + 10], [x - 25, LOW + 10], [x - 27, LOW + 4]]), { bevel: 3, engrave: 0 });
  plate(c, G([[62, 189], [118, 189], [126, 183], [158, 183], [166, 189], [222, 189], [224, 197], [214, 206], [172, 208], [160, 215], [124, 215], [112, 208], [70, 206], [60, 197]]), { colors: P.armor, bevel: 5, engrave: 7, screws: [[70, 197], [214, 197], [112, 199], [172, 199]], vents: [[84, 199, 14, 2], [84, 203, 12, 2], [186, 199, 14, 2], [188, 203, 12, 2]], seed: 24 });
  for (const x of SX) for (const o of [-19, 19]) screw(c, x + o, LOW + 5, 2); solid(c, O(XC, 199, 12), P.titan, { round: 4 }); inlay(c, O(XC, 199, 8));
}));
const HOUSING = once(() => list((c) => plate(c, G([[128, 94], [156, 94], [163, 102], [163, 142], [156, 150], [128, 150], [121, 142], [121, 102]]), { colors: P.armor, bevel: 5, engrave: 7, screws: [[129, 101], [155, 101], [129, 143], [155, 143]], seed: 23 })));
const BARS = [track([[122, 193], [104, 194], [88, 194], [70, 195]]), track([[162, 193], [180, 194], [196, 194], [214, 195]])]; // lines of light on the bar
const HOSES = SX.map((x, i) => track(i ? [[153, 100], [161, 92], [167, 82], [170, 66]] : [[131, 100], [123, 92], [117, 82], [114, 66]]));

const STEEL = shades('#160c0a', '#4c2818', '#8c5128', '#c98a44', '#efc07c', '#ffe9c4', '#ffffff'); // spring steel, a warm bronze
// A thick round wire along a line of points. Every pixel is lit by how far across the nearest piece it lies.
const far = new Float32Array(FW * FH).fill(99), own = new Int16Array(FW * FH);
function wire(c, pts, r, paint) {
  const seen = [], n = pts.length, R = r + 1;
  for (let k = 0; k < n; k++) { const [x, y] = pts[k]; for (let py = Math.max(0, Math.floor(y - R)); py <= Math.min(FH - 1, y + R); py++) for (let px = Math.max(0, Math.floor(x - R)); px <= Math.min(FW - 1, x + R); px++) { const d = Math.hypot(px + 0.5 - x, py + 0.5 - y), i = py * FW + px; if (d > R || d >= far[i]) continue; if (far[i] === 99) seen.push(i); far[i] = d; own[i] = k; } }
  for (const i of seen) {
    const k = own[i], d = far[i], px = i % FW, py = (i / FW) | 0, a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; far[i] = 99;
    if (d > r) { c.set(px, py, INK); continue; }
    const ux = (b[0] - a[0]) / long, uy = (b[1] - a[1]) / long, v = ((py + 0.5 - pts[k][1]) * ux - (px + 0.5 - pts[k][0]) * uy) / r;
    c.set(px, py, paint(clamp(v * uy * 0.52 - v * ux * 0.62 + Math.sqrt(Math.max(0, 1 - v * v)) * 0.62), k / (n - 1), ux < 0 ? -v : v, px, py));
  }
}
const COILS = 4, HALF = 40, DIP = 0.2; // DIP: how far we look down into the coils
const girth = (f, squeeze) => 23 + (5.5 + 2 * squeeze) * Math.sin(Math.PI * clamp(f)) ** 0.7;
const coil = (x0, low, squeeze, j) => Array.from({ length: HALF + 1 }, (_, i) => { const a = j + i / HALF, f = a / 2 / COILS, r = girth(f, squeeze); return [x0 - Math.cos(a * Math.PI) * r, lerp(TOP + 5, low - 7, f) + Math.sin(a * Math.PI) * r * DIP]; });
// One jump spring with the damper inside. squeeze 0..1, cell 0 none, 0.3 dim, 1 bright. burst: where light runs down the wire, or -1
function jumpSpring(c, x0, squeeze, cell, burst, t) {
  const low = LOW - TRAVEL * squeeze, on = (j, f) => (burst < 0 ? 0 : clamp(1 - Math.abs(turn((j + f) / 2 / COILS - burst + 0.5) - 0.5) * 7));
  if (cell > 0.5) halo(c, x0, 112, 34, P.cyan[6], 0.5 * cell);
  const deep = (light, f, side, x, y) => { const v = tone(STEEL, 0.2 + light * 5.6, x, y); return cell && light > 0.5 ? mix(v, tone(P.cyan, 3 + light * 6, x, y), cell * Math.min(1, (light - 0.5) * 4)) : v; }; // the far side catches the light of the cell
  for (let j = 1; j < COILS * 2; j += 2) wire(c, coil(x0, low, squeeze, j), 4.4, deep);
  // The damper: a chrome rod on the bar below slides into a tube that hangs on the mount.
  rod(c, [x0, 118], [x0, low], 4, P.chrome); for (let y = low - 12; y > 146; y -= 4) rod(c, [x0 - 4, y], [x0 + 4, y], 0.6, P.titan, { outline: false, dark: 0.35 });
  rod(c, [x0, TOP], [x0, 142], 10, P.armor, { caps: false }); if (cell) {
    for (let y = 72; y < 134; y++) for (let x = x0 - 6; x <= x0 + 6; x++) { const o = Math.abs(x + 0.5 - x0) / 7, up = (y - 72) / 62, v = 11 - o * 6.5 + 2 * cell * wave(up * 2 - t) ** 2; c.set(x, y, mix(tone(P.cyan, v * (0.45 + 0.55 * cell), x, y), P.armor[1], o > 0.9 ? 0.6 : 0)); }
    for (const y of [92, 113]) rod(c, [x0 - 8, y], [x0 + 8, y], 1.4, P.titan);
  }
  for (const y of [68, 138]) { rod(c, [x0 - 11, y], [x0 + 11, y], 3.4, P.titan); } rod(c, [x0 - 7, 144], [x0 + 7, 144], 2, P.copper); rod(c, [x0 - 13, low - 3], [x0 + 13, low - 3], 3, P.titan);
  const near = (j) => (light, f, side, x, y) => { const bend = Math.abs(f - 0.36) * 2; let v = tone(STEEL, 0.6 + light * (12 - 4.6 * bend * bend), x, y); if (cell > 0.5 && side > 0.62 && Math.abs(f - 0.5) < 0.2) v = mix(v, P.cyan[9], 0.8 * cell); const b = on(j, f); return b > 0 ? mix(v, tone(P.cyan, 5 + light * 7, x, y), b) : v; };
  for (let j = 0; j < COILS * 2; j += 2) wire(c, coil(x0, low, squeeze, j), 5.2, near(j));
}
function worm(c, a, b, r, phase, colors = P.chrome) { // a threaded shaft that turns
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o]; rod(c, a, b, r - 0.6, P.titan, { dark: 0.45 });
  for (let s = turn(phase) * PITCH; s < len - 1; s += PITCH) rod(c, at(Math.max(0, s - 1.2), r), at(Math.min(len, s + 1.2), -r), 1, colors, { outline: false });
}
function bearing(c, x, y, r, t) { for (let i = 0; i < 7; i++) sphere(c, x + Math.cos(((i + t) / 7) * TAU) * r, y + Math.sin(((i + t) / 7) * TAU) * r, 1.9, P.chrome); rod(c, [x, y], [x + 0.1, y], 2, P.titan); }

// One jump: a slow squeeze, a release that swings a little too far, then rest. Smooth everywhere.
const ease = (v) => (1 - Math.cos(clamp(v) * Math.PI)) / 2;
const load = (t) => (turn(t) ? ease(t / 0.48) - 1.12 * ease((t - 0.49) / 0.39) + 0.12 * ease((t - 0.85) / 0.15) : 0), hop = (t) => { const u = turn(t - 0.56) / 0.52; return u < 1 ? Math.sin(u * Math.PI) ** 2 : 0; };

export const { draw, focus, surface } = section({
  id: 'calves', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => y > 14 && y < 206,

  still(c, k) {
    const on = (n) => k.level >= n, deep = new Canvas(FW, FH), metal = new Uint8Array(FW * FH), vis = (k.vis = new Float32Array(FW * FH).fill(1)); // vis: how much of the deep layer can be seen, for what moves in it
    const pull = (def, n, seed, progress = 3) => (q) => (on(n) ? carbon(q, def, { seed, cap: false }) : muscle(q, def, { weak: k.weak, seed, progress }));
    const over = (see, drawIt) => { const s = sheet(drawIt); for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) { const v = !vis[i] ? 0 : see && metal[i] ? see + 0.24 : see; c.data[i] = v && deep.data[i] >= 0 ? mix(s.data[i], deep.data[i], v) : s.data[i]; vis[i] = v; } }; // the deep layer shines through, like on an X-ray, and metal more than bone
    // The deep layer: bones with their plates, then blood vessels and the nerve.
    stamp(deep, bones()); if (on(1)) { PLATES.forEach((put, i) => { if (on(i + 1)) put(deep); }); const raw = bones().data; for (let i = 0; i < raw.length; i++) metal[i] = raw[i] !== deep.data[i] ? 1 : 0; }
    stamp(c, deep); over(0.4, (q) => { pull(DEEP_IN, 13, 8)(q); pull(DEEP_OUT, 14, 9)(q); });
    for (const q of [deep, c]) { vessel(q, VEIN.points, 2.4, P.vein); vessel(q, ARTERY.points, 2, P.blood); vessel(q, NERVE.points, 1.5, P.nerve, 0.9); }
    over(0.46, (q) => { pull(PERONEAL, 14, 6)(q); pull(SOLE_IN, 13, 3, k.knit(2))(q); pull(SOLE_OUT, 14, 4, k.knit(2))(q); });
    over(0, (q) => { muscle(q, PLANTARIS, { weak: k.weak, seed: 7 }); band(q, THIN, 1.5, { seed: 14, flare: 0 }); if (on(15)) strap(q); else muscle(q, ACHILLES, { progress: k.knit(3), seed: 5 }); if (!on(16)) for (let x = 126; x < 168; x++) for (let y = Math.round(268 + 7 * noise(x >> 1, 4, 6)); y < 280; y++) q.data[y * FW + x] = -1; if (!on(15)) for (let x = 116; x < 162; x++) for (let y = 134; y < 160 - (x - 121) * 0.39 + 13 * noise(x >> 1, 5, 6); y++) if (x < 126 || y > 146) q.data[y * FW + x] = -1; }); // its fibers begin and end one by one
    over(0.36, (q) => { pull(OUTER, 11, 2, k.knit(1))(q); pull(INNER, 9, 5, k.knit(0))(q); });
    // In front: tight knots, the hamstring tendons, a small vein and a branch of the nerve.
    over(0, (q) => {
      band(q, SEMI, 3, { seed: 16, flare: 0.1 }); band(q, BICEPS, 3.6, { seed: 17, flare: 0.2 }); vessel(q, SAPHENOUS.points, 1.1, P.vein, 0.72); vessel(q, BRANCH.points, 1.2, P.nerve, 0.9);
    });
    KNOTS.forEach((n, i) => knot(c, n, 1 - k.heal(19 + i)));
    const was = c.data.slice(); if (on(10)) anchor(c, 0); if (on(12)) anchor(c, 1); if (on(16)) { clampLow(c); clampTop(c); } if (on(10)) for (let i = 0; i < was.length; i++) if (was[i] !== c.data[i]) vis[i] = 0;
  },
  front(c, k) { for (const i of [0, 1]) if (k.level >= 19 + i) bay(c, i); },

  moving(c, k, t) {
    const on = (n) => k.level >= n, puff = Math.max(1 - k.heal(5), 1 - k.heal(6)), vis = k.vis, at = (x, y) => (x < 0 || y < 0 || x >= FW || y >= FH ? 0 : vis[y * FW + x]);
    const d = { get: (x, y) => c.get(x, y), blend: (x, y, v, a) => { x = Math.round(x); y = Math.round(y); const s = at(x, y); if (s) c.blend(x, y, v, a * s); }, set: (x, y, v) => { x = Math.round(x); y = Math.round(y); const s = at(x, y); if (s >= 1) c.set(x, y, v); else if (s) c.blend(x, y, v, s); } }, full = on(24); // deep inside
    flow(d, ARTERY, t, { gap: 14, size: 3, trips: 2 }); flow(d, VEIN, 1 - t, { gap: 17, size: 2, trips: 1, colors: P.vein, k: 0.8 * (1 - puff * 0.5) });
    spark(d, NERVE, t, { color: P.nerve[9], k: 0.95, r: 2 }); if (!on(12)) spark(c, BRANCH, turn(t + 0.4), { color: P.nerve[9], k: 0.6 });
    if (!on(12)) flow(c, SAPHENOUS, 1 - t, { gap: 19, size: 1, colors: P.vein, k: 0.7 });
    KNOTS.forEach((n, i) => { const tight = 1 - k.heal(19 + i); if (tight > 0 && k.step >= 6) halo(c, n.x, n.y, n.long * 0.8, P.torn[8], 0.3 * tight * wave(t + i * 0.25)); });
    if (on(1)) { for (const x of [125, 172]) gear(d, x, 267, 8, 10, (t / 10) * TAU); worm(d, [131, 248], [169, 248], 3.2, t); }
    if (on(2)) bearing(d, 110, 240, 4.4, t); if (on(3)) bearing(d, 187, 239, 4, t);
    if (on(5) && !on(18)) { const y = lerp(on(6) ? 68 : 112, 160, wave(t)); rod(d, [138.5, y - 5], [138.5, y + 5], 3, P.chrome); screw(d, 138, y - 4, 1.6); screw(d, 138, y + 4, 1.6); } // a slide in the shin plate
    if (on(7)) RACES.forEach((p, i) => { if (!on(7 + i)) return; const n = Math.round(p.len / 6); for (let j = 0; j < n; j++) { const s = (j + t) / n, [x, y] = p.at(s); sphere(d, x, y, 2.2 * clamp(Math.min(s, 1 - s) * n * 2), P.chrome); } });
    if (on(23)) for (const [x, y] of LACE()) { const v = wave((y - 222) / 44 - t) ** 2; c.blend(x, y, P.cyan[9], (full ? 0.75 : 0.5) * v); } // power runs down the strap
    [10, 12].forEach((n, i) => { if (!on(n) || on(19 + i)) return; const { x, y } = ANCHORS[i]; for (const o of [-4, 4]) worm(c, [x + o, y + 18], [x + o, y + 41], 2.6, o < 0 ? t : -t); });
    if (on(9) && !on(19)) glint(c, INNER.b.map(([x, y]) => [x - 14, y]), t, P.carbon[12]); if (on(11) && !on(20)) glint(c, OUTER.a.map(([x, y]) => [x + 14, y]), t + 0.5, P.carbon[12]);
  },

  over(c, k, t) {
    const on = (n) => k.level >= n; if (!on(17)) return; const full = on(24), s = full ? load(t) : on(19) ? 0.21 * wave(t) : on(18) ? 0.12 * wave(t) : 0, dy = -Math.round(TRAVEL * s), exact = -TRAVEL * s;
    const cell = full ? 1 : on(23) ? 0.8 : on(22) ? 0.25 : 0, angle = on(18) ? (-exact / PITCH / 10) * TAU : (t / 10) * TAU, base = (-0.47 / 10) * TAU;
    if (on(18)) { for (const x of [XC - 7, XC + 8]) rod(c, [x, 214], [x, 204 + dy], 2.6, P.chrome); place(c, RACK(), dy); }
    place(c, MOUNT()); if (on(18)) { const slot = { get: (x, y) => c.get(x, y), blend: (x, y, v, a) => { if (y > 42 && y < 71) c.blend(x, y, v, a); }, set: (x, y, v) => { if (y > 14 && y < 71) c.set(x, y, v); } }; place(slot, RACK(), dy); }
    gear(c, XC - 13.5, 56, 9, 10, base - angle); gear(c, XC + 14.5, 56, 9, 10, base + angle); if (on(18)) place(c, BRIDGE());
    SX.forEach((x, i) => { if (on(19 + i)) jumpSpring(c, x, s, cell, full ? turn(t * 2 + i * 0.5) : -1, t + i * 0.5); });
    if (on(18)) { // two pawls click along the teeth and hold the load
      const click = turn(-exact / PITCH), lift = full && t > 0.5 && t < 0.9 ? 4 * ease((t - 0.5) / 0.06) * (1 - ease((t - 0.82) / 0.08)) : 0, tip = 1.8 * click + lift; for (const w of [-1, 1]) { rod(c, [XC + 0.5 + w * 21, 84], [XC + 0.5 + w * (8 + tip), 89], 2.2, P.copper); sphere(c, XC + 0.5 + w * 21, 84, 4, P.titan); screw(c, XC + 0.5 + w * 21, 84, 2); }
    }
    if (on(21)) { place(c, HOUSING()); reactor(c, ...CORE, 17.5, full ? 1 : on(23) ? 0.85 : 0, on(23) ? (full ? turn(t * 2) : t) : 0); }
    if (on(22)) for (const h of HOSES) coolant(c, h.points.filter((_, i) => i % 6 === 0), 2.4, t, { trips: 1, k: on(23) ? 1 : 0.6 });
    if (on(18)) { place(c, YOKE(), dy); const q = moved(c, dy); gear(q, XC, 199, 8, 9, on(21) ? (t / 9) * TAU : 0); if (on(23)) for (const b of BARS) energy(q, b, t, { wide: 2, pulses: 1 }); }
  },

  finish(c, k, t) {
    const out = new Canvas(FW, FH);
    if (k.step < 48) { for (let x = 40; x < FW - 34; x++) if ((x >> 1) % 3) out.set(x, 299 + (x % 2), C.fleshIn); stamp(out, c); return out; }
    const high = 16 + (k.surface ? 0 : Math.round(9 * hop(t)));
    if (!k.surface) { ring(out, t, false); for (const [x, y] of PODS) jet(out, x, y + 9 - high, Math.PI / 2, 7, 26 + 8 * hop(t), t); }
    for (let y = 0; y < FH - high; y++) for (let x = 0; x < FW; x++) { const v = c.data[(y + high) * FW + x]; if (v >= 0) out.data[y * FW + x] = v; }
    if (!k.surface) { for (const p of PODLISTS()) place(out, p, -high); ring(out, t, true); }
    return out;
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    flesh(DEEP_IN, 21); flesh(DEEP_OUT, 22); flesh(PERONEAL, 23);
    solid(c, B([[109, 226], [118, 228], [121, 240], [115, 251], [106, 250], [101, 239], [103, 230]]), m.bone, { round: 10 }); solid(c, B([[184, 226], [192, 226], [195, 238], [189, 254], [182, 248], [179, 236]]), m.bone, { round: 10 });
    solid(c, B([[123, 258], [146, 254], [168, 256], [180, 264], [184, 278], [175, 290], [146, 293], [121, 291], [112, 279], [114, 266]]), m.bone, { round: 15 });
    flesh(SKINNED.sole, 3); muscle(c, ACHILLES, { colors: m.cord, cord: m.cord, seed: 5 });
    band(c, SEMI, 5, { colors: m.cord, seed: 16, flare: 0.1 }); band(c, BICEPS, 5.4, { colors: m.cord, seed: 17, flare: 0.2 });
    flesh(SKINNED.outer, 2); flesh(SKINNED.inner, 5);
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 15) { const d = TORN[Math.floor((step - 7) / 3)], a = middle(d.a, d.tear), b = middle(step > 12 ? SOLE_OUT.b : d.b, d.tear); return { kind: 'knit', points: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], b] }; }
    if (step <= 18) { const [x, y] = [145, 232]; return { kind: 'knit', points: [[x - 5, y - 8], [x, y], [x + 5, y + 8]] }; }
    if (step <= 22) { const { x, y } = KNOTS[Math.ceil(step) - 19]; return { kind: 'move', points: [[x, y - 14], [x, y], [x, y + 14]] }; }
    if (step <= 23) return { kind: 'free', points: [[96, 196], [146, 198], [196, 200]] };
    if (step <= 24) return { kind: 'color', points: [[88, 90], [196, 84], [74, 160], [208, 158]] };
    return { kind: 'power', points: SPOTS[Math.min(24, Math.ceil(step) - 24) - 1] };
  },
});

const middle = (points, s) => track(points).at(s).slice(0, 2);
const SPOTS = [[[125, 267], [172, 267]], [[110, 240]], [[187, 239]], [[124, 214], [158, 220]], [[139, 134]], [[139, 60], [112, 38], [168, 38]], [[190, 170]], [[202, 40], [198, 90]], [[90, 90]], [[98, 40], [116, 164]], [[196, 84]], [[186, 40], [164, 154]], [[76, 160], [112, 188]], [[208, 158], [172, 186]], [[144, 226]], [[146, 268], [144, 214]], [[92, 44], [142, 54], [192, 44]], [[90, 196], [142, 199], [194, 196]], [[91, 110]], [[193, 110]], [CORE], [[91, 102], [193, 102]], [CORE, [91, 102], [193, 102]], [CORE, [91, 122], [193, 122]]];
// Full power: two small thrusters at the ankle, and a ring of light that rolls over the ground after every release.
const PODS = [[87, 262], [205, 262]], PODLISTS = once(() => PODS.map(([x, y], i) => list((c) => { const s = i ? -1 : 1; for (const o of [-20, -10]) solid(c, L([x + 4 * s, y + o], [x + 22 * s, y + o - 3], 2.6), P.titan, { round: 3 }); plate(c, G([[x + 12 * s, y - 26], [x + 2 * s, y - 27], [x - 7 * s, y - 16], [x - 8 * s, y], [x + 8 * s, y], [x + 13 * s, y - 12]]), { colors: P.armor, bevel: 4, engrave: 0, screws: [[x + 3 * s, y - 18]] }); plate(c, G([[x - 7, y], [x + 7, y], [x + 10, y + 9], [x - 10, y + 9]]), { bevel: 3, engrave: 0 }); })));
function ring(c, t, front) {
  const x0 = 146, y0 = 285;
  for (const late of [0, 0.16]) {
    const p = turn(t - 0.72 - late) / 0.62; if (p >= 1) continue; const rx = 34 + 104 * p ** 0.75, ry = rx * 0.11, power = Math.min(1, p * 5) * (1 - p) * (late ? 0.85 : 1);
    for (let y = Math.max(0, Math.floor(y0 - ry - 5)); y < Math.min(FH, y0 + ry + 5); y++) { if (front ? y < y0 : y >= y0) continue; for (let x = Math.max(0, Math.floor(x0 - rx - 5)); x < Math.min(FW, x0 + rx + 5); x++) { const dx = (x + 0.5 - x0) / rx, dy = (y + 0.5 - y0) / ry, q = Math.hypot(dx, dy), d = Math.abs(q - 1) * q / (Math.hypot(dx / rx, dy / ry) || 1); if (d > 4) continue; const a = clamp(power * (1.25 - d * 0.3)), under = c.data[y * FW + x]; if (a > 0.3) c.data[y * FW + x] = mix(under < 0 ? FILM : under, d < 1.2 ? P.cyan[9] : P.cyan[6], a); } }
  }
}

let ivory = null; // the bones never change, so they are drawn once
function bones() {
  return (ivory ??= sheet((c) => {
    bone(c, FEMUR, { round: 16, seed: 9 }); bone(c, HEEL, { round: 15, seed: 4 }); bone(c, TALUS, { round: 8, seed: 5 }); bone(c, FIBULA, { round: 8, seed: 6 }); bone(c, TIBIA, { round: 16, seed: 3 });
    for (const g of GRISTLE) cartilage(c, g, 2);
    for (const g of GRAIN) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.3); c.blend(x + 1, y, P.bone[12], 0.25); } }
  }));
}
// The muscle picture, which the scan sweep starts from. Here the two halves of the calf meet in the middle.
const SKINNED = {
  inner: { a: INNER.a, b: [[128, -44], [129, 0], [137, 40], [141, 84], [142, 126], [141, 158], [138, 184]], tendon: 0.9, strands: 10 },
  outer: { a: [[162, -44], [157, 0], [147, 40], [144, 84], [143, 118], [143, 148], [142, 170]], b: [...OUTER.b.slice(0, 5), [194, 148], [150, 171]], tendon: 0.9, strands: 10 },
  sole: { a: SOLE_IN.a, b: [...SOLE_OUT.b.slice(0, 5), [156, 212]], tendon: 0.9, strands: 16 },
};
