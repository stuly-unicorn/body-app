// The right shoulder from behind, spine on the left, arm on the right, in fine detail. Same anatomy as ../shoulders.js, twice as fine.
// Healing: the four cuff muscles knit, then the shoulder blade glides back and takes its muscles along.
// Titanium: a turret joint. A motor on the ridge drives a toothed ring around the ball, and the ring drives a crank and a piston in the arm.
import { FW, FH, P, C, TAU, Canvas, Mask, FILM, INK, up, B, L, O, T, join, slab, lerp, clamp, turn, wave, mix, tint, noise, soft, tone, done, sheet, stamp, clipped, track, solid, bone, cartilage, muscle, fanMap, band, vessel, flow, spark, rod, plate, carbon, screw, sphere, cable, gear, reactor, coolant, energy, halo, armor, section } from './kit.js';

const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
// A small picture kept as a list of pixels, so it can be put down again and again with an offset.
const sprite = (drawIt) => { const s = sheet(drawIt), list = []; for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) list.push(i % FW, (i / FW) | 0, s.data[i]); return list; };
const put = (c, list, dx = 0, dy = 0) => { for (let i = 0; i < list.length; i += 3) c.set(list[i] + dx, list[i + 1] + dy, list[i + 2]); };
const scratch = (c, points, dark = 0.4, light = 0.35, at = (p) => p) => { const p = track(points.map(at)), n = Math.ceil(p.len * 1.4); for (let i = 0; i <= n; i++) { const [x, y] = p.at(i / n); if (c.get(x, y) < 0) continue; c.blend(x, y, P.bone[2], dark); c.blend(x + 1, y + 1, P.bone[12], light); } }; // a fine line engraved in bone

// ---- outline ------------------------------------------------------------------------------

// [x, y, swollen x, swollen y, which swelling: 0 = top, 1 = outer side, 0.5 = both]
const SKIN = [[-20, -20], [33, -20], [32, -4], [35, 7], [45, 15], [61, 19, 60, 15.5, 0], [80, 22, 80, 14, 0], [98, 24.5, 100, 14, 0], [113, 27, 117, 17.5, 0],
  [125, 34.5, 131.5, 27, 0.5], [133, 47, 141, 43, 1], [137, 64, 144, 63, 1], [138, 84, 143, 84, 1], [137.5, 106, 140, 106, 1], [138.5, 130], [141, 175],
  [107, 175], [104.5, 140], [102.5, 118], [99.5, 107], [96.5, 104.5], [93.5, 109], [91.5, 124], [89, 145], [88, 175], [-20, 175]];
const skin = (a, b) => B(up(SKIN.map(([x, y, sx, sy, n]) => { if (n === undefined) return [x, y]; const k = lerp(a, b, n); return [lerp(x, sx, k), lerp(y, sy, k)]; })));

// ---- bones that stay put --------------------------------------------------------------------

const LEVELS = [4, 15.5, 27, 40, 54, 68, 82, 96, 110, 124, 138, 152].map((y) => y * 2); // one per vertebra, from the neck down
const RIBS = [
  [[17, 27], [28, 26], [38, 31], [41, 41]], [[17, 40], [34, 37], [50, 43], [58, 57]], [[17, 54], [38, 50], [57, 57], [68, 74]],
  [[17, 68], [40, 64], [62, 72], [75, 92]], [[17, 82], [42, 78], [65, 87], [79, 108]], [[17, 96], [43, 92], [67, 102], [81, 124]],
  [[17, 110], [44, 106], [68, 117], [82, 139]], [[17, 124], [44, 121], [68, 132], [81, 153]], [[17, 138], [44, 136], [66, 146], [78, 164]],
].map(up);
const FARTHER = tint(P.bone, C.flesh, 0.5), BACKBONE = tint(P.bone, C.flesh, 0.24), NEARER = tint(P.bone, C.flesh, 0.08);
const HUB = [212, 114], BALL = O(...HUB, 26.4);
const COLLARBONE = T([[38, 92], [70, 75], [102, 60], [132, 53.5], [162, 54.5], [190, 60]], (s) => 6.2 + 1.2 * Math.abs(2 * s - 1) ** 2);
const SHAFT = join(L([222, 128], [234, 164], 18, 12), L([234, 164], [244, 340], 11.6), L([245, 208], [247, 240], 9, 9)), KNOB = L([230, 104], [237, 128], 12.4, 12);
const ARM = join(SHAFT, KNOB);

function trunk(c) {
  const lines = RIBS.map(track);
  for (let i = 0; i + 1 < lines.length; i++) for (let u = 0.02; u < 0.9; u += 0.0125) { const p = lines[i].at(u), q = lines[i + 1].at(u + 0.1), dark = Math.round(u * 80) % 4; for (let s = 0; s <= 1; s += 0.03) c.blend(lerp(p[0], q[0], s), lerp(p[1], q[1], s), P.muscle[dark ? 3 : 5], (dark ? 0.17 : 0.26) * Math.min(1, u * 7)); } // the thin muscles between the ribs, all slanting the same way
  for (const i of [8, 7, 6, 5, 4, 3, 2, 1, 0]) {
    if (i > 1) for (const [off, color] of [[7, P.vein], [9.4, P.blood]]) vessel(c, [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => lines[i].at(u, off).slice(0, 2)), 0.8, tint(color, C.flesh, 0.35), 0.8); // a vein and an artery run under every rib
    solid(c, T(RIBS[i], (s) => 5.4 - s), FARTHER, { round: 5, grain: 0.7, seed: i + 2 });
  }
  for (const y of LEVELS) put(c, body(y < 40), 0, y - 150); for (const y of [...LEVELS].reverse()) put(c, arch(y < 40), 0, y - 150); // each bone overlaps the next like roof tiles
}
// One bone of the backbone, drawn once at height 150: its big round body with the disc below it, far behind, and its back with the arms that hold the ribs.
const body = (neck) => once(`body${neck}`, () => sprite((c) => { const w = neck ? 11 : 14, y = 150; solid(c, L([13, y + 12], [13, y + 16], w - 2), P.cartilage.map((v) => mix(v, C.flesh, 0.72)), { round: 6 }); solid(c, L([13, y - 4], [13, y + 6], w - 1), tint(P.bone, C.flesh, 0.72), { round: 7 }); }));
const arch = (neck) => once(`arch${neck}`, () => sprite((c) => {
  const y = 150, wide = neck ? 28 : 38, next = neck ? 23 : 28;
  bone(c, L([13, y + 3], [wide, y - 4], 6.6, 5), { round: 5, colors: BACKBONE, seed: 5 }); solid(c, O(wide + 0.5, y - 4, 2.4, 2), P.cartilage, { round: 2 });
  bone(c, B([[2, y - 7], [13, y - 5], [24, y - 7], [29, y - 1], [24, y + 6], [22, y + 10], [25, y + next - 11], [21, y + next - 7], [16, y + next - 10], [13, y + 9], [10, y + next - 10], [5, y + next - 7], [1, y + next - 11], [4, y + 10], [2, y + 6], [-3, y - 1]]), { round: 6, colors: BACKBONE, seed: 6 });
  for (const x of [4, 22]) rod(c, [x - 2, y - 8], [x + 2, y - 8.6], 1.4, P.cartilage, { outline: false }); // small joints between them
  bone(c, B([[8.6, y - 5], [13, y - 6.6], [17.4, y - 5], [16.6, y + 10], [13.6, y + (neck ? 15 : 23)], [10, y + 10]]), { round: 5, colors: NEARER, seed: 7 });
}));

// ---- the shoulder blade and what rides on it -----------------------------------------------------

const PIVOT = [192, 116], TILT = (8 * Math.PI) / 180, SLIDE = [-6, 2]; // how far it has winged away at the start
const BLADE = [[81, 80], [92, 71], [110, 76], [138, 86], [158, 92], [165, 89], [172, 85], [182, 87], [186, 96], [181, 104], [179, 114], [181, 126], [187, 138], [184, 148], [173, 164], [156, 194], [138, 219], [123, 238], [110, 243], [99, 233], [90, 204], [83, 166], [78, 126], [78, 96]];
const RIDGE = [[90, 121], [108, 116], [140, 103], [168, 87], [194, 73]], TIP = [[182, 80], [195, 66], [204, 58], [216, 56], [228, 60], [233, 68], [228, 76], [210, 77], [196, 86]];
const CUP = [-2.5, -2.9, -3.3, -3.7, -4.05].map((a) => [HUB[0] + Math.cos(a) * 30.4, HUB[1] + Math.sin(a) * 30.4]); // the shallow socket
const BEAMS = [[[178, 108], [150, 108], [118, 98], [92, 86]], [[178, 114], [150, 124], [116, 134], [88, 140]], [[180, 126], [152, 154], [122, 186], [100, 208]], [[184, 140], [160, 174], [134, 210], [112, 234]], [[84, 92], [84, 126], [89, 168], [98, 208], [110, 234]]]; // fine beams that carry the load
// Muscle edges run from the blade to the arm. The third number is how much a point follows the blade.
const CUFF = [
  { tear: 0.46, tendon: 0.68, strands: 5, a: [[97, 84, 1], [116, 71, 1], [144, 66, 0.9], [174, 70, 0.6], [200, 77, 0.2], [230, 91, 0]], b: [[95, 109, 1], [116, 106, 1], [144, 96, 1], [172, 85, 0.7], [198, 85, 0.2], [225, 98, 0]] },
  { tear: 0.5, tendon: 0.73, strands: 8, a: [[99, 125, 1], [122, 118, 1], [152, 106, 1], [176, 102, 0.7], [202, 105, 0.2], [235, 106, 0]], b: [[105, 202, 1], [124, 183, 1], [146, 157, 1], [170, 133, 0.7], [198, 117, 0.2], [237, 116, 0]] },
  { tear: 0.46, tendon: 0.76, strands: 3, a: [[108, 205, 1], [128, 183, 1], [152, 153, 1], [174, 136, 0.6], [200, 130, 0.2], [235, 126, 0]], b: [[116, 217, 1], [142, 193, 1], [166, 165, 1], [184, 149, 0.6], [206, 139, 0.2], [238, 135, 0]] },
  { tear: 0.56, tendon: 0.82, strands: 9, a: [[90, 90, 1], [120, 90, 1], [156, 98, 1], [188, 106, 0.5], [212, 112, 0]], b: [[108, 228, 1], [138, 236, 1], [170, 222, 0.9], [198, 190, 0.5], [226, 148, 0]] },
];
const PULL = [ // muscles between the backbone and the inner edge of the blade
  { tendon: 0.93, strands: 4, a: [[14, -20, 0], [32, 16, 0], [58, 48, 0.4], [82, 77, 1]], b: [[30, -20, 0], [48, 12, 0], [72, 44, 0.4], [93, 72, 1]] },
  { tendon: 0.9, root: 0.09, strands: 2, a: [[18, 90, 0], [42, 97, 0.3], [66, 108, 0.7], [84, 117, 1]], b: [[18, 105, 0], [42, 114, 0.3], [66, 123, 0.7], [84, 131, 1]] },
  { tendon: 0.92, root: 0.09, strands: 6, a: [[18, 116, 0], [42, 121, 0.3], [66, 130, 0.7], [84, 138, 1]], b: [[18, 164, 0], [42, 174, 0.3], [70, 191, 0.7], [94, 212, 1]] },
];
const poses = new Map(); // for one position: away 1 = winged, 0 = where it belongs
function pose(away) {
  const key = away.toFixed(4); if (poses.has(key)) return poses.get(key);
  const s = Math.sin(TILT * away), q = Math.cos(TILT * away), at = ([x, y, w = 1]) => { const dx = x - PIVOT[0], dy = y - PIVOT[1]; return [lerp(x, PIVOT[0] + dx * q - dy * s + SLIDE[0] * away, w), lerp(y, PIVOT[1] + dx * s + dy * q + SLIDE[1] * away, w)]; };
  const ride = (m) => ({ ...m, a: m.a.map(at), b: m.b.map(at) }), body = B(BLADE.map(at)), spine = join(T(RIDGE.map(at), (u) => 4 + 3 * u), B(TIP.map(at)));
  const made = { at, body, spine, cuff: CUFF.map(ride), pull: PULL.map(ride),
    blade: sheet((c) => {
      bone(c, body, { round: 9, seed: 4, glass: 0.24 }); for (const b of BEAMS) scratch(c, b, 0.3, 0.3, at); scratch(c, [[186, 146], [174, 166], [158, 194], [138, 222]].map(([x, y]) => [x - 5, y - 4]), 0.4, 0.5, at); // the thick outer edge
      cartilage(c, T(CUP.map(at), 2.3), 3);
    }),
    ridge: sheet((c) => { bone(c, spine, { round: 8, seed: 6, glass: 0.08 }); scratch(c, [[100, 119], [140, 104], [170, 87], [194, 74], [214, 64]], 0.35, 0.5, at); }) };
  if (poses.size > 7) poses.delete(poses.keys().next().value); poses.set(key, made); return made;
}

// ---- soft tissue of the arm ------------------------------------------------------------------------

const CAP = { tendon: 0.88, root: 0.07, strands: 4, a: [[232, 62], [254, 78], [267, 104], [271, 140], [267, 178], [257, 208], [247, 236]], b: [[224, 72], [240, 88], [249, 114], [252, 146], [250, 180], [246, 206], [240, 232]] }; // the outer part of the cap muscle. Its back part is taken away, so the cuff shows
const LONG = { root: 0.1, strands: 4, a: [[185, 143], [194, 168], [205, 200], [212, 234], [214, 272], [216, 330]], b: [[199, 141], [212, 166], [223, 198], [229, 234], [232, 272], [233, 330]] };
const SIDE = { strands: 3, a: [[258, 170], [264, 206], [271, 240], [274, 280], [276, 330]], b: [[248, 172], [251, 206], [253, 242], [256, 280], [257, 330]] };
const ARTERY = track([[50, -8], [62, 18], [80, 38], [106, 54], [148, 84], [182, 136], [196, 180], [206, 218], [210, 262], [213, 312]]), VEIN = track([[57, -8], [68, 16], [88, 36], [116, 50], [158, 82], [190, 136], [202, 182], [210, 222], [214, 262], [217, 312]]);
const CORDS = [[[36, -8], [58, 26], [92, 58], [146, 98]], [[40, -8], [62, 25], [97, 56], [152, 98]], [[44, -8], [66, 24], [101, 54], [158, 98]]].map(track); // the nerves of the arm come out of the neck
const EDGE = track([[34, -8], [52, 30], [66, 66], [73, 104], [77, 150], [84, 190], [91, 210], [97, 220]]), FLANK = track([[188, 172], [180, 206], [172, 240], [170, 272], [172, 312]]), FLANK2 = track([[184, 172], [174, 206], [166, 240], [164, 272], [166, 312]]);
const HOOP = track([[196, 154], [212, 163], [232, 164], [250, 157], [262, 146]]), HOOP2 = track([[194, 158], [212, 169], [233, 170], [252, 163], [266, 150]]), RADIAL = track([[202, 166], [214, 186], [228, 206], [241, 230], [251, 262], [256, 312]]);
const DEEP = () => once('deep', () => sheet((c) => { for (const n of CORDS) vessel(c, n.points, 1.3, P.nerve, 0.85); vessel(c, ARTERY.points, 2.5, P.blood); vessel(c, VEIN.points, 2.5, P.vein); vessel(c, FLANK2.points, 1.4, P.vein); vessel(c, FLANK.points, 1.4, P.blood); }));
const NEAR = () => once('near', () => sheet((c) => { vessel(c, RADIAL.points, 1.5, P.nerve, 0.85); vessel(c, HOOP2.points, 1.1, P.nerve, 0.85); vessel(c, HOOP.points, 1.5, P.blood); }));
const BORDER = () => once('border', () => sheet((c) => { vessel(c, EDGE.points, 1.2, P.blood); }));

const SORE = [
  { kind: 'heat', x: 136, y: 58, r: 44 }, { kind: 'bruise', x: 254, y: 196, rx: 26, ry: 42 }, { kind: 'heat', x: 98, y: 196, r: 56 },
  { kind: 'bruise', x: 58, y: 148, rx: 24, ry: 48 }, { kind: 'swell', x: 214, y: 64, r: 46 }, { kind: 'swell', x: 248, y: 112, r: 48 },
];
const WRAPS = [[[201, 231], [281, 221], 23], [[202, 244], [282, 234], 23], [[203, 257], [283, 247], 24], [[204, 270], [284, 260], 24]];

// ---- the machine: plates ------------------------------------------------------------------------------

const RIM = B(BLADE).shrink(3), CREST = join(T(RIDGE, (u) => 4 + 3 * u), B(TIP)).shrink(2);
const boxAt = (x, y, deg, points) => { const q = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return points.map(([i, j]) => [x + i * q - j * s, y + i * s + j * q]); };
const grip = (c, x, y, deg, w, h) => plate(c, B(boxAt(x, y, deg, [[-w + 2.4, -h], [w - 2.4, -h], [w, -h + 2.4], [w, h - 2.4], [w - 2.4, h], [-w + 2.4, h], [-w, h - 2.4], [-w, -h + 2.4]])), { bevel: 3, engrave: 0, seams: [boxAt(x, y, deg, [[-w, 0], [w, 0]])], screws: boxAt(x, y, deg, [[-w + 5, 0], [w - 5, 0]]), size: 2.4 }); // holds the end of a muscle
const COLLAR = (c) => plate(c, COLLARBONE.shrink(2), { bevel: 3, engrave: 0, size: 2, screws: [[46, 88], [78, 71], [106, 59], [136, 54], [168, 55]], seams: [[[60, 74], [66, 86]], [[90, 58], [95, 72]], [[121, 46], [123, 64]], [[152, 46], [151, 64]]], vents: [[112, 54, 6, 2], [112, 58, 6, 2], [158, 51, 2, 6], [178, 54, 2, 7], [182, 55, 2, 7]] });
const BLADES = [
  (c) => plate(c, slab(RIM, (x, y) => y > 200 + (x - 90) * 0.1), { screws: [[101, 212], [112, 233], [130, 218]], seams: [[[92, 226], [130, 224]]], vents: [[104, 219, 9, 2]], size: 2.6 }),
  (c) => plate(c, slab(RIM, (x, y) => y > 132 && y < 197 + (x - 90) * 0.1), { screws: [[87, 142], [93, 188], [152, 188], [170, 160]], seams: [[[80, 164], [102, 162]]], vents: [[86, 150, 8, 2], [86, 154, 8, 2], [87, 170, 8, 2], [88, 174, 8, 2]], size: 2.4 }),
  (c) => plate(c, slab(RIM, (x, y) => y < 129), { screws: [[89, 82], [85, 104], [86, 122], [174, 96]], seams: [[[80, 93], [100, 92]]], vents: [[83, 110, 8, 2], [83, 114, 8, 2]], size: 2.4 }),
];
const SPINE_PLATE = (c) => plate(c, slab(CREST, (x) => x < 180), { bevel: 3, engrave: 0, size: 2, screws: [[98, 119], [124, 110], [150, 98], [172, 85]], seams: [[[110, 106], [114, 124]], [[136, 94], [142, 114]], [[160, 82], [166, 100]]] });
const TIP_PLATE = (c) => plate(c, slab(CREST, (x) => x >= 183), { bevel: 4, engrave: 0, size: 2.4, screws: [[195, 75], [212, 66], [225, 67]], seams: [[[203, 56], [205, 82]]] });
function metalBall(c) {
  solid(c, BALL.shrink(2), P.titan, { round: 25, grain: 0.3 });
  for (const m of [-0.62, 0, 0.62]) for (let a = -1.5; a <= 1.5; a += 0.03) for (const flat of [0, 1]) { const u = Math.sin(a) * 23.6, v = Math.cos(a) * 23.6 * m, [x, y] = flat ? [u, v + m * 9] : [v + m * 9, u]; if (Math.hypot(x, y) < 24) { c.set(HUB[0] + x, HUB[1] + y, P.titan[1]); c.blend(HUB[0] + x + 1, HUB[1] + y + 1, P.titan[11], 0.5); } } // seams like on a globe
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; screw(c, HUB[0] + Math.cos(a) * 21.4, HUB[1] + Math.sin(a) * 21.4, 1.5); }
}
const ARM_PLATES = (c) => {
  plate(c, slab(KNOB.shrink(3), (x) => x > 226), { bevel: 3, engrave: 0, screws: [[238, 106], [240, 128]], size: 2.2 });
  plate(c, slab(SHAFT.shrink(3), (x, y) => y > 146 && y < 203), { screws: [[232, 154], [235, 194]], seams: [[[218, 176], [250, 174]]], vents: [[230, 161, 9, 2], [230, 165, 9, 2], [230, 169, 9, 2], [231, 183, 9, 2]], size: 2.4 });
  plate(c, slab(SHAFT.shrink(3), (x, y) => y > 206), { screws: [[238, 214], [240, 250], [242, 288]], seams: [[[224, 232], [258, 230]], [[226, 268], [258, 266]]], vents: [[237, 276, 9, 2], [237, 280, 9, 2]], size: 2.4 });
};
const BIG_GRIP = (c) => plate(c, B([[101, 124], [113, 119], [119, 124], [120, 150], [122, 176], [115, 195], [106, 201], [103, 180], [101, 150]]), { bevel: 3, engrave: 0, screws: [[109, 126], [109, 192]], seams: [[[100, 137], [122, 135]], [[102, 184], [122, 182]]], size: 2.6 });

// ---- the machine: turret ----------------------------------------------------------------------------------

const NR = 36, NP = 12, ROOT = 51, TOP = 58, PR = 14.6, PT = 21.6, REACH = 54.5 + 54.5 / 3; // the big ring has 36 teeth, the two small gears 12
const TO_MOTOR = -Math.PI + 0.14, TO_ARM = Math.acos(22 / REACH), MOTOR = [HUB[0] + Math.cos(TO_MOTOR) * REACH, HUB[1] + Math.sin(TO_MOTOR) * REACH], ELBOW = [HUB[0] + Math.cos(TO_ARM) * REACH, HUB[1] + Math.sin(TO_ARM) * REACH];
const teethDone = (n, t) => (n < 18 ? 0 : (n >= 21 ? 12 : 6) * t), ringAngle = (n, t) => (turn(teethDone(n, t) / 6) / 6) * TAU; // the ring looks the same after every sixth of a turn, so its angle starts over there
const mesh = (way, ring) => way + Math.PI + (((way - ring) * NR) / TAU - 0.5) * (TAU / NP); // turns a small gear so that its teeth fall between those of the ring
const disk = (x0, y0, r0, r1) => once(`disk${x0}/${y0}/${r0}/${r1}`, () => { const out = []; for (let y = Math.floor(y0 - r1); y <= y0 + r1; y++) for (let x = Math.floor(x0 - r1); x <= x0 + r1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d >= r0 && d <= r1) out.push(x, y, d, Math.atan2(dy, dx), dx / d, dy / d); } return new Float32Array(out); });
// A toothed wheel with beveled teeth. slots: [how many, from, to] are long windows, lit 0..1 fills them with light.
function cog(c, x0, y0, { hole = 0, root, tip, teeth, angle, slots = null, lit = 0, t = 0 }) {
  const p = disk(x0, y0, Math.max(0, hole - 1), tip + 1), pitch = (TAU * root) / teeth;
  for (let i = 0; i < p.length; i += 6) {
    const x = p[i], y = p[i + 1], d = p[i + 2], a = p[i + 3] - angle, nx = p[i + 4], ny = p[i + 5], w = turn((a / TAU) * teeth + 0.5) - 0.5, half = 0.27 - 0.13 * clamp((d - root) / (tip - root)), side = (half - Math.abs(w)) * pitch * (d / root);
    if (d < hole) { c.set(x, y, P.titan[0]); continue; }
    if (d > root && (side < -0.9 || d > tip + 0.9)) continue; if ((d > root + 0.6 && side < 0) || d > tip) { c.set(x, y, P.titan[0]); continue; }
    let v = 6.4 - (nx * 0.52 + ny * 0.6) * 1.7 + Math.cos(2 * (p[i + 3] - 0.86)) * 1.5; // light on turned metal
    if (d > root && side < 1.8) { const s = Math.sign(w); v += (ny * s * 0.52 - nx * s * 0.6) * 5; } else if (d > tip - 1.7 || (d > root - 1.7 && side < 0)) v -= (nx * 0.52 + ny * 0.6) * 5.4; else if (hole && d < hole + 1.8) v += (nx * 0.52 + ny * 0.6) * 5; else if (Math.abs(d - root + 2.6) < 0.5) v -= 2.4;
    if (slots) { const [many, r0, r1] = slots, u = Math.abs(turn((a / TAU) * many) - 0.5), wide = 0.34, m = (r0 + r1) / 2, h = (r1 - r0) / 2, over = Math.max(0, ((u - wide) / many) * TAU * d), e = Math.hypot(over, d - m); if (e < h + 0.9 && u < 0.46) { c.set(x, y, e > h ? P.titan[e > h && ny * (d - m) > 0 ? 11 : 0] : lit ? tone(P.cyan, 5 + 5 * lit * wave(u * 2 + p[i + 3] / TAU * 2 - t) + (1 - e / h) * 2, x, y) : INK); continue; } }
    c.set(x, y, tone(P.titan, v, x, y));
  }
}
const ringMask = (r1, r0) => O(...HUB, r1).minus(O(...HUB, r0)), polar = (a, r) => [HUB[0] + Math.cos(a) * r, HUB[1] + Math.sin(a) * r];
function race(c, outer) { // the armored ring that stays still, with a groove for the balls around it
  O(HUB[0] + 2, HUB[1] + 3, outer ? 51 : 62).each((x, y) => c.blend(x, y, INK, 0.45));
  solid(c, ringMask(outer ? 48.5 : 45, 34), P.carbon, { round: 3, bias: -1.5, rim: 0 }); if (outer) { solid(c, ringMask(48.5, 43.4), P.titan, { round: 3 }); for (let k = 0; k < 18; k++) screw(c, ...polar((k / 18) * TAU, 46), 1.4); }
  solid(c, ringMask(36.4, 18), P.armor, { round: 6 }); solid(c, ringMask(22.4, 18), P.titan, { round: 2.6 });
  for (const [r, v] of [[25.4, 1], [26.4, 10], [32.6, 1], [33.4, 9]]) for (let a = 0; a < TAU; a += 0.02) c.set(...polar(a, r), P.armor[v]);
  for (let k = 0; k < 6; k++) { const a = ((k + 0.5) / 6) * TAU; for (let r = 23; r < 36; r += 0.5) { c.set(...polar(a, r), P.armor[0]); const [x, y] = polar(a, r); c.set(x + 1, y + 1, P.armor[9]); } for (const q of [-0.28, 0.28]) screw(c, ...polar(a + q, 29.5), 2.2); }
  solid(c, O(...HUB, 18), P.carbon, { round: 5, bias: -2, rim: 0, outline: false }); for (let k = 0; k < 6; k++) { const [x, y] = polar((k / 6) * TAU + 0.3, 11); screw(c, x, y, 2.4); } solid(c, O(...HUB, 5.4), P.copper, { round: 4 }); O(...HUB, 2).each((x, y) => c.set(x, y, INK)); // the empty mount for the core
}
const balls = (c, t, trips) => { for (let k = 0; k < 24; k++) { const [x, y] = polar(((k + t * trips) / 24) * TAU, 39.8); sphere(c, x, y, 4, P.chrome); } }; // they roll half as fast as the ring
function motor(c) { // an electric motor seen from its end: housing, copper windings, and a clamp on the ridge
  const [x0, y0] = MOTOR, u = [0.915, -0.403], at = (s, o = 0) => [x0 + u[0] * s - u[1] * o, y0 + u[1] * s + u[0] * o];
  O(x0 + 3, y0 + 4, 32).each((x, y) => c.blend(x, y, INK, 0.45));
  plate(c, join(L(at(-41), at(41), 8.5), L(at(-30, -10), at(-30, 10), 7)), { bevel: 3, engrave: 0, screws: [at(-42), at(-32, -10), at(-32, 10)], size: 2.4 });
  solid(c, O(x0, y0, 31), P.armor, { round: 5 }); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; for (let r = 28.6; r < 31; r += 0.4) c.set(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, P.armor[k % 2 ? 1 : 9]); } // cooling fins
  O(x0, y0, 28).each((x, y) => { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), w = Math.abs(turn((a / TAU) * 12) - 0.5); if (d > 27) { c.set(x, y, P.titan[d > 27.6 ? 1 : 9]); return; } if (w > 0.4 || d < 15) { c.set(x, y, tone(P.carbon, 1.4, x, y)); return; } const wire = Math.floor(d * 0.62) % 2, light = -(dx * 0.5 + dy * 0.6) / d * 1.6; c.set(x, y, tone(P.copper, 6 + light + (wire ? 1.6 : -1.8) + (0.2 - w) * 6, x, y)); });
}
const FEED = [[108, 116], [98, 112], [90, 100], [92, 86], [104, 76], [116, 66], [112, 58]]; // power cable from the collarbone to the motor
// A ram on the shoulder blade: a fixed barrel, a sliding collar, and a spring that pushes against the ring.
const RAMS = [{ a: [117, 232], b: polar(2.19, 54), barrel: 44, coils: 6, r: 7.4 }, { a: [94, 179], b: polar(2.72, 54), barrel: 28, coils: 4, r: 6.4 }];
function ram(c, { a, b, barrel, coils, r }, out, lit, t) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], ring = barrel + 6 + 11 * out, room = len - ring - 2, pitch = room / coils;
  for (let k = 0; k < coils; k++) rod(c, at(ring + (k + 0.5) * pitch, r * 0.86), at(ring + (k + 1) * pitch, -r * 0.86), 1.4, P.titan, { dark: 0.5 });
  rod(c, at(barrel - 2), at(len + 3), r * 0.42, P.chrome); for (let k = 0; k < coils; k++) rod(c, at(ring + k * pitch, -r * 0.86), at(ring + (k + 0.5) * pitch, r * 0.86), 1.7, P.titan);
  rod(c, at(ring, -r * 0.9), at(ring, r * 0.9), 2.4, P.armor); rod(c, at(3), at(barrel), r, P.titan);
  rod(c, at(r + 5), at(barrel - 6), r * 0.44, lit ? P.cyan : P.armor, { bias: lit ? 1 + 2 * wave(t * 2) : -2 }); if (lit) flow(c, [at(r + 5), at(barrel - 6)], t, { colors: P.cyan, gap: 9, size: 3, trips: 2 });
  for (const s of [r + 1, barrel - 1]) rod(c, at(s, -r), at(s, r), 2.2, P.titan); sphere(c, a[0], a[1], r * 1.05, P.titan); screw(c, a[0], a[1], r * 0.5);
}

// ---- the machine: arm and shoulder armor --------------------------------------------------------------------

const DOWN = [240.4 - ELBOW[0], 288 - ELBOW[1]], DL = Math.hypot(...DOWN), axis = (s, o = 0) => [ELBOW[0] + (DOWN[0] / DL) * s - (DOWN[1] / DL) * o, ELBOW[1] + (DOWN[1] / DL) * s + (DOWN[0] / DL) * o]; // along the arm, o to the left
const SLOT = [24, 88]; // the window in the sleeve
const YOKE = B([[186, 160], [184, 172], [194, 188], [207, 200], [214, 214], [256, 212], [264, 200], [271, 182], [272, 160], [268, 142], [254, 140], [230, 150], [206, 152]]).minus(O(...HUB, 61.4)).minus(O(...ELBOW, 23.4));
function sleeve(c) {
  const tube = slab(L(axis(10), axis(150), 24, 22), (x, y) => y < 286 && y > 200);
  tube.grow(3).each((x, y) => c.blend(x + 2, y + 2, INK, 0.3)); solid(c, tube, P.armor, { round: 14, grain: 0.3, bias: 1.4 });
  for (const s of [34, 58, 82]) for (let o = -23; o <= 23; o += 0.5) { const [x, y] = axis(s, o); if (Math.abs(o) < 13) continue; c.set(x, y, P.armor[0]); c.set(x, y + 1, P.armor[9]); }
  const window_ = L(axis(SLOT[0] + 9), axis(SLOT[1] - 9), 10.5).and(slab(tube.shrink(3), (x, y) => y > 204)); solid(c, window_.grow(2), P.titan, { round: 2.4 }); window_.each((x, y) => c.set(x, y, tone(P.carbon, 1.2 + (x - 226) / 14, x, y)));
  plate(c, B([[-25, 92], [0, 91], [25, 92], [25.6, 98], [25, 105], [0, 106], [-25, 105], [-25.6, 98]].map(([o, s]) => axis(s, o))), { bevel: 3, engrave: 0, screws: [-19, -6.4, 6.4, 19].map((o) => axis(98.4, o)), size: 2.2 });
  for (const o of [-18, 18]) for (const s of [46, 70]) screw(c, ...axis(s, o), 2.2);
}
function yoke(c) { // grips the ring from below and holds the arm gear
  O(...ELBOW, 23.4).each((x, y) => c.set(x, y, tone(P.carbon, 0.8, x, y))); O(...HUB, 60.5).each((x, y) => { if (O_ELBOW.has(x, y)) c.set(x, y, P.carbon[0]); });
  armor(c, YOKE, { screws: [[195, 178], [266, 172], [217, 206], [255, 206]], seams: [[[204, 190], [212, 182]], [[262, 192], [254, 186]]] });
  const lip = O(...ELBOW, 25.4).minus(O(...ELBOW, 23)).and(YOKE.grow(3)); solid(c, lip, P.titan, { round: 2 });
  for (const a of [TO_ARM + 0.72, TO_ARM - 0.72]) { sphere(c, ...polar(a, 64.5), 5, P.titan); screw(c, ...polar(a, 64.5), 2.4); }
}
const O_ELBOW = O(...ELBOW, 23.4);
function crank(c, gearAngle, lit, t) { // the arm gear pushes a rod, the rod pushes a piston, the piston squeezes a spring
  const pin = [ELBOW[0] + Math.cos(gearAngle) * 9, ELBOW[1] + Math.sin(gearAngle) * 9], s0 = (pin[0] - ELBOW[0]) * (DOWN[0] / DL) + (pin[1] - ELBOW[1]) * (DOWN[1] / DL), o0 = -(pin[0] - ELBOW[0]) * (DOWN[1] / DL) + (pin[1] - ELBOW[1]) * (DOWN[0] / DL), s = s0 + Math.sqrt(38 * 38 - o0 * o0), end = SLOT[1] - 1, coils = 5, pitch = (end - s - 9) / coils;
  for (let k = 0; k < coils; k++) rod(c, axis(s + 8 + (k + 0.5) * pitch, 6.6), axis(s + 8 + (k + 1) * pitch, -6.6), 1.2, P.titan, { dark: 0.5 }); rod(c, axis(s), axis(end), 2, P.chrome);
  for (let k = 0; k < coils; k++) rod(c, axis(s + 8 + k * pitch, -6.6), axis(s + 8 + (k + 0.5) * pitch, 6.6), 1.5, lit ? P.chrome : P.titan);
  rod(c, axis(s + 1, -7.4), axis(s + 1, 7.4), 3.4, P.titan); rod(c, axis(s + 6.4, -7.4), axis(s + 6.4, 7.4), 1.6, lit ? P.cyan : P.copper); return { pin, head: axis(s + 1) };
}
const RAD = new Float32Array(FW * FH), WAY = new Float32Array(FW * FH); // how far every pixel lies from the hub, and in which direction (0..1, clockwise from the right)
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = x + 0.5 - HUB[0], dy = y + 0.5 - HUB[1]; RAD[y * FW + x] = Math.hypot(dx, dy); WAY[y * FW + x] = turn(Math.atan2(dy, dx) / TAU); }
const shell = (a0, a1, r0, r1) => new Mask(FW, FH).map((i) => WAY[i] > a0 && WAY[i] < a1 && RAD[i] > r0 && RAD[i] < r1);
const SHELLS = [[0.858, 0.972, 62.5, 79], [0.742, 0.876, 62, 81], [0.622, 0.762, 61.5, 83]]; // three plates over the top, one behind the other like the shell of a crab
function shoulderPlate(c, [a0, a1, r0, r1]) {
  const m = shell(a0, a1, r0, r1), mid = (r0 + r1) / 2; m.each((x, y) => c.set(x, y, INK)); armor(c, m, { screws: [a0 + 0.016, a1 - 0.016].map((a) => polar(a * TAU, mid + 3)) });
  solid(c, m.and(shell(-1, 2, r1 - 4, r1 + 9)), P.titan, { round: 2.4, outline: false }); for (let k = 0; k < 4; k++) { const a = lerp(a0, a1, 0.38 + k * 0.08); for (let r = mid - 5; r < mid; r += 0.5) { const [x, y] = polar(a * TAU, r); c.set(x, y, INK); c.set(x + 1, y + 1, P.armor[10]); } }
}
const STRIPS = SHELLS.map(([a0, a1, r0, r1]) => track([0.2, 0.4, 0.6, 0.8].map((u) => polar(lerp(a0, a1, u) * TAU, (r0 + r1) / 2 + 3.4)))); // a groove for light in each plate

// ---- power ------------------------------------------------------------------------------------------------------

const POWER = [[[34, 94], [70, 75], [102, 60], [132, 53.5], [156, 54]], [[84, 88], [82, 116], [86, 150], [92, 184], [101, 214], [114, 234]]].map(track); // lines of energy in the plates
const HOSE = [[110, 238], [140, 250], [170, 232], [190, 204], [200, 190]];
const SHOVE = 30; // at full power the picture moves over, so the arm has room to swing around
const afterglow = (p) => { const q = turn(p); return q < 0.78 ? (1 - q / 0.78) ** 1.25 : ((v) => v * v * (3 - 2 * v))((q - 0.78) / 0.22); }; // rises gently, fades slowly
const MANY = 10; // the arm is caught at ten places of its swing, like in a photo with many flashes
const swing = () => once('swing', () => { // for every pixel of the swing: its place, its direction, how much light, and which of the ten arms covers it
  const out = [], x0 = HUB[0] - SHOVE, y0 = HUB[1];
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d < 80 || d > 196) continue; const a = Math.atan2(dy, dx), edge = clamp((Math.min(x, y, FW - 1 - x) + 3) / 14) * clamp((196 - d) / 46);
    let base = 0.2 - 0.12 * clamp((d - 84) / 100); for (const [r, w, k] of [[94, 1.2, 0.3], [112, 2.2, 0.42], [116, 0.8, 0.3], [138, 1.2, 0.35], [158, 2.8, 0.5], [164, 0.8, 0.3]]) { const q = Math.abs(d - r); if (q < w + 1.6) base += k * (q < w ? 1 : 0.3); }
    let v = 0; const way = turn((a - TO_ARM) / TAU), arm = Math.round(way * MANY) % MANY, b = a - TO_ARM - (arm / MANY) * TAU, s = Math.cos(b) * d, o = Math.sin(b) * d; if (arm && Math.abs(o) <= 21) { const q = 21 - Math.abs(o), cuffed = Math.abs(s - 112) < 4 || Math.abs(s - 158) < 5; v = q < 1.8 ? 0.62 : cuffed ? 0.5 : Math.abs(o) < 8 && s > 122 && s < 148 ? (Math.abs(o) > 6.6 || s < 123.6 || s > 146.4 ? 0.5 : 0.1) : 0.2 + 0.16 * clamp(0.5 - o / 34); }
    out.push(y * FW + x, way, base * edge, arm / MANY, v * edge);
  }
  return new Float32Array(out);
});

function roots(c, m, metal, seed) { // the ends of a tendon grip the bone with uneven fingers
  const map = fanMap(m), n = Math.ceil(Math.hypot(...[0, 1].map((j) => m.a.at(-1)[j] - m.b.at(-1)[j])) * 1.6), colors = metal ? P.titan : P.tendon;
  for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = map.point(u, 1), [x0, y0] = map.point(u, 0.95), len = Math.hypot(x - x0, y - y0), f = Math.floor(u * 5.99), reach = 3 + 5 * noise(f, 3, seed + 2) - 6 * Math.abs(u * 6 - f - 0.5) ** 2; for (let d = -1; d < reach; d += 0.5) { const v = 9.4 - u * 3.4 + (u * 6 - f < 0.3 ? -2.4 : 0) - (d / reach) * 1.6, px = Math.round(x + ((x - x0) / len) * d), py = Math.round(y + ((y - y0) / len) * d); c.blend(px, py, tone(colors, v, px, py), d < reach - 1.4 ? 1 : 0.5); } }
}

export const { draw, focus, surface } = section({
  id: 'shoulders', skin, sore: SORE, wraps: WRAPS,

  still(c, k) {
    const n = k.level, p = pose(1 - done(k.step, 19, 22) / 4), weak = 1 - done(k.step, 23, 24) / 2, away = 1 - done(k.step, 19, 22) / 4;
    stamp(c, once('trunk', () => sheet(trunk))); stamp(c, DEEP());
    // Collarbone, then the muscles that pull the blade towards the backbone.
    bone(c, COLLARBONE, { round: 7, colors: NEARER, seed: 5 }); if (n >= 1) COLLAR(c);
    if (away > 0) p.body.each((x, y) => c.blend(x - 9 * away, y + 9 * away, INK, 0.45)); // a winged blade throws a shadow
    for (const [i, m] of p.pull.entries()) muscle(c, m, { weak, seed: 11 + i }); stamp(c, BORDER());
    // The front cuff muscle lies under the blade and shows past its outer edge.
    const cuff = (i) => { if (n >= 9 + [0, 2, 4, 6][i]) { carbon(c, p.cuff[i], { seed: 15 + i }); return; } if (k.knit(i) < 3 && i < 3) fanMap(p.cuff[i]).mask.each((x, y) => c.blend(x, y, P.torn[0], 0.72)); muscle(c, p.cuff[i], { progress: k.knit(i), weak, seed: 3 + i }); };
    cuff(3); stamp(c, p.blade); BLADES.forEach((f, i) => { if (n >= i + 2) f(c); });
    // The arm: bone, ball, vessels, and the muscles behind it.
    stamp(c, once('arm', () => sheet((s) => { bone(s, ARM, { round: 14, seed: 7 }); bone(s, BALL, { round: 24, seed: 8, glass: 0.08 }); { const cap = sheet((q) => solid(q, BALL, P.cartilage, { round: 24, outline: false, grain: 0.2 })), rest = O(HUB[0] + 13, HUB[1] + 7, 27); for (let i = 0; i < cap.data.length; i++) if (cap.data[i] >= 0 && !rest.d[i]) s.data[i] = cap.data[i]; } scratch(s, [[222, 92], [230, 108], [232, 126], [224, 140]], 0.5, 0.4); for (const b of [[[196, 104], [212, 116], [226, 140], [232, 168]], [[212, 94], [226, 116], [236, 144], [241, 176]], [[234, 176], [238, 220], [242, 300]]]) scratch(s, b, 0.22, 0.22); })));
    if (n >= 8) ARM_PLATES(c); if (n >= 7 && n < 17) metalBall(c);
    stamp(c, NEAR()); muscle(c, SIDE, { weak, seed: 21 }); muscle(c, LONG, { weak, seed: 22 }); muscle(c, CAP, { weak, seed: 23 });
    for (const i of [2, 1, 0]) { cuff(i); roots(c, p.cuff[i], n >= 9 + i * 2, i); }
    // The ridge and the bony tip over the top cuff muscle, tied to the collarbone.
    p.spine.each((x, y) => { if (!p.spine.has(x + 2, y + 5)) c.blend(x + 2, y + 5, INK, 0.45); if (!p.spine.has(x + 1, y + 3)) c.blend(x + 1, y + 3, INK, 0.3); });
    cartilage(c, T([[193, 53], [196, 60], [194, 67]], 2.4), 3); stamp(c, p.ridge); if (n >= 5) SPINE_PLATE(c); if (n >= 6) TIP_PLATE(c); if (n < 1) band(c, [[180, 55], [194, 51], [210, 58]], 3, { seed: 9, flare: 0.5 });
    if (n >= 10) grip(c, 113, 88, 74, 17, 8); if (n >= 12) BIG_GRIP(c); if (n >= 14) { grip(c, 129, 196, 44, 12, 7.4); grip(c, 186, 141, 66, 10, 6.4); } if (n >= 16) { grip(c, 149, 222, 40, 14, 8); grip(c, 206, 165, 32, 13, 7.4); }
    if (n >= 19) { cable(c, FEED, 2.6, { colors: P.copper, ends: false }); solid(c, L([106, 60], [118, 57], 5), P.titan, { round: 4 }); screw(c, 109, 59, 1.8); screw(c, 116, 57, 1.8); motor(c); }
    if (n >= 17) race(c, n < 18);
    if (n >= 21) sleeve(c);
    // Where a vessel is still in sight, so the blood in it does not show through bone.
    const near = NEAR(), deep = DEEP(), border = BORDER(); k.open = k.skin.map((i) => { const v = c.data[i]; return k.skin.d[i] && v >= 0 && (v === near.data[i] || v === deep.data[i] || v === border.data[i]); });
  },
  front(c, k) { if (k.step >= 6) return; const a = 1 - done(k.step, 5, 5), b = 1 - done(k.step, 6, 6); k.skin.edge().each((x, y) => { const top = x > 116 && x < 240 && y < 90, side = x >= 240 && y < 214; if (top || side) c.set(x, y, mix(C.rim, C.hotRim, top ? a : b)); }); },

  moving(c, k, t) {
    const n = k.level, open = clipped(c, k.open), hurt = 1 - done(k.step, 1, 22) / 22, go = ringAngle(n, t);
    flow(open, ARTERY, t, { gap: 14, size: 3, trips: 3 }); flow(open, VEIN, 1 - t, { colors: P.vein, gap: 15, size: 3, trips: 2 }); flow(open, FLANK, t, { gap: 13, size: 1, trips: 1 }); flow(open, FLANK2, 1 - t, { colors: P.vein, gap: 13, size: 1, trips: 1 });
    flow(open, EDGE, t, { gap: 13, size: 2, trips: 2 }); flow(open, HOOP, t, { gap: 12, size: 2, trips: 1 }); CORDS.forEach((p, i) => spark(open, p, t + i * 0.3, { k: 0.95 - 0.6 * hurt })); spark(open, RADIAL, t + 0.5, { k: 0.95 - 0.6 * hurt }); spark(open, HOOP2, t + 0.2, { k: 0.95 - 0.6 * hurt });
    if (n < 1) return;
    if (n < 22) { solid0(c, 195, 60); gear(c, 195, 60, 7, 9, (t / 9) * TAU); } // a small wheel turns in the joint above the ball
    if (n >= 12) { const a = (t / 10) * TAU * 2; gear(c, 111, 150, 8, 10, a); gear(c, 111.6, 165.2, 8, 10, -a + 0.31); } // two wheels pull the big cuff muscle tight
    if (n >= 10) gear(c, 113, 88, 6.4, 8, (t / 8) * TAU); if (n >= 14 && n < 17) gear(c, 129, 196, 5.6, 8, (-t / 8) * TAU); if (n >= 16) gear(c, 149, 222, 6, 8, (t / 8) * TAU);
    if (n < 17) return;
    const lit = n >= 23 ? 1 : 0; for (const [i, r] of RAMS.entries()) ram(c, r, wave(t + i * 0.5), lit, t);
    balls(c, t, n >= 21 ? 4 : 2); if (n < 18) return;
    if (n >= 21) put(c, once('yoke', () => sprite(yoke)));
    cog(c, ...HUB, { hole: 43.4, root: ROOT, tip: TOP, teeth: NR, angle: go, slots: [6, 45.4, 48.4], lit, t }); for (let i = 0; i < 6; i++) screw(c, ...polar(go + (i / 6) * TAU, 47), 1.9);
    if (n >= 19) { const [x, y] = MOTOR; if (lit) for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, v = wave(i / 6 - t * 2) ** 2; halo(c, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 6, P.gold[10], 0.6 * v); } wheel(c, x, y, mesh(TO_MOTOR, go), lit); }
    if (n >= 21) {
      const a = mesh(TO_ARM, go), q = crank(c, mesh(TO_ARM, 0) - turn(t) * TAU, lit, t); wheel(c, ...ELBOW, a, lit, false); rod(c, q.pin, q.head, 3, P.titan); for (const [x, y] of [q.pin, q.head]) { sphere(c, x, y, 4, P.chrome); screw(c, x, y, 1.7); }
    }
  },
  over(c, k, t) {
    const n = k.level, lit = n >= 23, full = n >= 24; if (n < 20) return;
    if (lit) { for (const p of POWER) energy(c, p, t, { wide: full ? 2 : 1, pulses: 3 }); coolant(c, HOSE, 2.6, t, { trips: 2 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; for (let r = 23; r < 36; r += 0.8) { const [x, y] = polar(a, r); c.set(x, y, tone(P.cyan, 7 + 5 * wave(r / 14 - t * 2), Math.round(x), Math.round(y))); c.blend(x + 1, y, P.cyan[6], 0.6); c.blend(x - 1, y, P.cyan[6], 0.6); } } for (const o of [-22.4, 22.4]) energy(c, [axis(38, o), axis(86, o)], t, { pulses: 1 }); }
    reactor(c, ...HUB, 19, lit ? 1 : 0, lit ? t * (full ? 9 : 5) : 0, { blades: 9 });
    if (n >= 22) { const open = lit ? Math.round((full ? 3 : 2) * wave(t)) : 0; SHELLS.forEach((s, i) => { const a = ((s[0] + s[1]) / 2) * TAU, dx = Math.round(Math.cos(a) * open), dy = Math.round(Math.sin(a) * open); put(c, once(`shell${i}`, () => sprite((q) => shoulderPlate(q, s))), dx, dy); const p = STRIPS[i]; if (lit) energy(c, { len: p.len, at: (u) => { const [x, y] = p.at(u); return [x + dx, y + dy]; } }, t + i * 0.3, { wide: 2, pulses: 1 }); else for (let u = 0; u <= 1; u += 0.02) { const [x, y] = p.at(u); c.set(x, y, INK); c.set(x + 1, y + 1, P.armor[10]); } }); }
  },
  finish(c, k, t) {
    if (k.step < 48) return c; const out = new Canvas(FW, FH); // full power: the arm spins too fast to see
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW - SHOVE; x++) out.data[y * FW + x] = c.data[y * FW + x + SHOVE]; if (k.surface) return out;
    const p = swing(); for (let n = 0; n < p.length; n += 5) {
      const i = p[n], under = out.data[i], v = Math.min(1, p[n + 2] * (0.35 + 0.65 * afterglow(t - p[n + 1])) + (p[n + 4] ? p[n + 4] * (0.2 + 0.8 * afterglow(t - p[n + 3])) : 0)), x = i % FW, y = (i / FW) | 0;
      if (under < 0) out.data[i] = mix(FILM, tone(P.cyan, 2.4 + v * 9.6, x, y), clamp(v * 3)); else if (v > 0.04) out.data[i] = mix(under, P.cyan[9], v * 0.3);
    }
    return out;
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    SKINNED.forEach((d, i) => flesh(d, 21 + i)); band(c, [[112, 114], [152, 97], [188, 80], [224, 64]], 4.6, { colors: m.bone, seed: 40, flare: 0.1 });
    for (const y of LEVELS) bone(c, O(11, y + 6, 8, 6), { round: 6, colors: m.bone });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const i = Math.floor((step - 7) / 3), map = fanMap(pose(1).cuff[i]); return { kind: 'knit', points: (i === 3 ? [0.86, 0.92, 0.98] : [0.1, 0.5, 0.9]).map((u) => map.point(u, CUFF[i].tear)) }; }
    if (step <= 22) return { kind: 'move', points: [[82, 84], [78, 124], [86, 180], [106, 238], [150, 190]].map(pose(1 - (Math.ceil(step) - 18) / 4).at) };
    if (step <= 24) return { kind: 'color', points: step <= 23 ? [[124, 88], [140, 140], [220, 236]] : [[156, 196], [262, 140], [226, 262]] };
    return { kind: 'power', points: [WHERE[Math.min(24, Math.ceil(step) - 24) - 1]] };
  },
});

const solid0 = (c, x, y) => put(c, once('eye', () => sprite((s) => { solid(s, O(x, y, 9.4), P.titan, { round: 3 }); O(x, y, 7.4).each((a, b) => s.set(a, b, INK)); })));
function wheel(c, x, y, angle, lit, hub = true) { cog(c, x, y, { root: PR, tip: PT, teeth: NP, angle, slots: [4, 9.2, 11.8] }); if (!hub) { sphere(c, x, y, 4.4, P.titan); return; } sphere(c, x, y, 6, lit ? P.cyan : P.titan); for (let i = 0; i < 4; i++) screw(c, x + Math.cos(angle + (i / 4) * TAU) * 10.4, y + Math.sin(angle + (i / 4) * TAU) * 10.4, 1.3); }
const WHERE = [[118, 57], [112, 226], [88, 164], [86, 104], [132, 106], [212, 66], [204, 108], [238, 200], [146, 80], [113, 88], [146, 140], [110, 160], [156, 158], [129, 196], [180, 204], [149, 222], HUB, polar(0.6, 54), MOTOR, HUB, axis(56), polar(-1.6, 72), HUB, HUB];

// The muscle picture, which the scan sweep starts from.
const SKINNED = [
  { strands: 9, a: [[20, 150], [60, 150], [96, 160], [150, 190]], b: [[20, 236], [60, 230], [100, 226], [150, 226]] }, // deep layer that shows between the others
  { strands: 4, a: [[186, 150], [200, 176], [210, 210], [214, 250], [216, 330]], b: [[218, 150], [230, 180], [238, 214], [241, 250], [242, 330]] }, // back of the arm
  { strands: 4, a: [[250, 190], [266, 214], [274, 250], [278, 290], [282, 330]], b: [[226, 170], [236, 200], [242, 240], [244, 290], [244, 330]] },
  { strands: 12, root: 0.1, a: [[16, 228], [70, 218], [124, 240], [172, 222], [212, 190]], b: [[-20, 420], [80, 410], [160, 360], [186, 300], [204, 214]] }, // the broad back muscle
  { strands: 4, a: [[106, 214], [128, 200], [162, 184], [194, 180], [220, 184]], b: [[110, 242], [132, 243], [166, 230], [198, 216], [220, 196]] },
  { strands: 7, a: [[90, 132], [118, 108], [160, 113], [196, 140], [216, 182]], b: [[104, 216], [124, 200], [158, 184], [194, 180], [216, 184]] },
  { strands: 17, root: 0.05, tendon: 0.95, a: [[8, -70], [50, -18], [68, 14], [102, 42], [162, 53], [222, 62]], b: [[6, 330], [42, 248], [72, 176], [92, 134], [114, 112]] }, // the big kite-shaped muscle
  { strands: 7, root: 0.05, tendon: 0.95, a: [[204, 72], [230, 100], [244, 140], [250, 190], [250, 240]], b: [[118, 112], [160, 118], [202, 148], [232, 192], [248, 240]] }, // the cap muscle, back and outer part
  { strands: 5, root: 0.06, tendon: 0.95, a: [[232, 60], [262, 86], [273, 130], [270, 182], [254, 242]], b: [[204, 72], [230, 100], [245, 140], [251, 190], [250, 240]] },
];
