// The right ankle and foot from the outer side, toes to the right, in fine detail. Same anatomy as ../ankles.js, twice as fine.
import { FW, FH, P, C, Canvas, FILM, INK, up, B, L, O, T, join, slab, lerp, wave, mix, amount, sheet, stamp, track, solid, bone, cartilage, muscle, band, vessel, flow, spark, crack, glint, rod, plate, screw, cable, spring, reactor, coolant, energy, piston, armor, jet, gear, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const LEG = [[14, -20], [11, 8], [14, 30], [21, 52], [25, 72], [22, 88], [16, 102], [13.5, 116], [17, 130], [25, 137], [48, 137.5], [66, 134], [84, 133.5], [104, 137], [124, 138], [138, 137.5], [142, 131.5], [138, 124], [126, 114], [111, 101], [97, 88.5], [85, 77.5], [79.5, 66], [78, 48], [78, 20], [80, -20]];
const BACK = { 3: [18, 54], 4: [14, 72], 5: [9, 88], 6: [7.5, 102], 7: [8.5, 116], 8: [14, 130] }, FRONT = { 17: [138, 124], 18: [127, 112], 19: [115, 99.5], 20: [106, 86], 21: [100, 72], 22: [91, 58], 23: [79, 46] };
const skin = (a, b) => B(up(LEG.map(([x, y], i) => { const to = FRONT[i] ?? BACK[i], k = FRONT[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

const Z = (points) => B(up(points)), S = (a, b, r1, r2) => L([a[0] * 2, a[1] * 2], [b[0] * 2, b[1] * 2], r1 * 2, r2 * 2);
const BONES = {
  tibia: join(S([64, -10], [61, 52], 7, 6.4), Z([[54.5, 46], [68, 46], [70, 62], [75, 73], [73, 79], [62, 77.5], [50, 80], [46, 75], [51, 62]])),
  talus: Z([[42, 83], [50, 80.5], [62, 79.5], [72, 82], [76, 86], [83, 87], [87, 92], [85, 99], [77, 99], [70, 96], [62, 101], [52, 98], [44, 97], [37, 92]]),
  heel: Z([[21, 104], [29, 100], [40, 100], [50, 102], [60, 104.5], [70, 100], [77, 103], [80, 110], [78, 118], [68, 120], [54, 121], [42, 128], [29, 131.5], [21, 127], [19, 115]]),
  navicular: Z([[88, 91], [94, 93], [97, 99], [95, 105], [89, 104.5], [87, 98]]),
  cuboid: Z([[82, 106], [90, 106.5], [97, 110], [97.5, 118], [92, 122.5], [84, 120], [81, 113]]),
  cuneiform: Z([[98, 98], [105, 101], [110, 107], [108, 112.5], [100, 109.5], [97, 105]]),
  meta1: join(S([111, 108], [121, 117], 3, 2.6), S([121, 117], [124, 120], 3.4, 3.4)),
  meta3: join(S([103, 113], [118, 122], 2.6, 2), S([118, 122], [120, 123], 2.8, 2.8)),
  meta5: join(S([97, 121], [113, 128.5], 3, 2.1), S([113, 128.5], [115, 129.5], 3.1, 3.1), S([94, 124], [98, 122], 2.4, 2.6)),
  toe1: join(S([128.5, 124], [132, 127], 2.7, 2.2), S([135, 130], [137, 131.5], 2.3, 1.8)),
  toe5: join(S([120, 131], [123, 132], 2.1, 1.8), S([127, 133], [129, 133.4], 1.8, 1.5)),
  fibula: join(S([45, -10], [46, 66], 3.4, 3.6), Z([[42, 60], [50, 60], [52.5, 72], [53, 82], [49.5, 91], [45, 92.5], [41, 87], [40, 74]])),
};
const BIG = ['tibia', 'talus', 'heel'];
const GRISTLE = [T(up([[50, 80.6], [61, 78.6], [73, 80.4]]), 1.8), T(up([[86.6, 90], [87.4, 97]]), 1.6), T(up([[80.4, 106], [81.4, 116]]), 1.6), T(up([[97, 99], [97.4, 106]]), 1.4)]; // the smooth lining of the joints
const GRAIN = [[[24, 122], [30, 112], [42, 106], [58, 107]], [[24, 128], [34, 118], [48, 112], [70, 108]], [[36, 128], [46, 118], [58, 115], [74, 113]], [[23, 108], [28, 116], [28, 128]], [[57, 52], [59, 64], [56, 76]], [[64, 50], [66, 64], [68, 76]], [[48, 88], [58, 86], [70, 88]]].map((p) => track(up(p))); // fine beams inside the bones that carry the load
const CALF = { a: [[26, -30], [22, 12], [31, 52], [45, 82], [55, 104]], b: [[86, -30], [84, 8], [79, 58], [70, 92], [61, 108]], tendon: 0.9 };
const DEEP = { a: [[88, -30], [87, 20], [83, 70], [78, 116]], b: [[99, -30], [98, 20], [93, 80], [83, 122]], tendon: 0.82 }; // the deeper calf muscle
const SHIN = { a: [[142, -30], [141, 30], [139, 82], [142, 112]], b: [[155, -30], [153, 40], [151, 92], [147, 116]], tendon: 0.86, strands: 3 };
const SOLE = { a: [[84, 252], [110, 241], [150, 240], [190, 248]], b: [[80, 262], [112, 254], [156, 252], [194, 256]], tendon: 0.85, root: 0.1, strands: 3 };
const ACHILLES = [[57, 92], [57, 124], [55, 158], [50, 188], [44, 214]];
const ARCH = up([[40, 129], [58, 126], [78, 125], [98, 129], [112, 133]]);
const LIFTER = [[146, 108], [150, 132], [162, 154], [184, 176], [200, 194]], TOE_CORD = [[148, 112], [156, 138], [178, 164], [212, 194], [246, 226], [262, 244]]; // tendons over the instep
const ARTERY = track([[137, -4], [135, 50], [139, 108], [152, 146], [180, 176], [216, 206], [244, 232]]), REAR = track([[78, -4], [80, 60], [79, 118], [72, 160], [78, 196], [100, 236], [150, 246], [190, 254]]);
const VEIN = track([[73, -4], [74, 60], [72, 120], [65, 162], [70, 200], [92, 240], [146, 250]]), NERVE = track([[108, -4], [108, 60], [112, 110], [120, 150], [146, 180], [186, 206], [226, 238]]);

// Healed one at a time during steps 7 to 18, rebuilt as cables during steps 33 to 36.
const LIGAMENTS = [
  { at: [[102, 170], [124, 176], [149, 184]], r: 5.6 }, // front, the one most sprains tear
  { at: [[94, 180], [88, 198], [80, 218]], r: 5.6 }, // side
  { at: [[86, 172], [78, 180], [71, 191]], r: 4.8 }, // back
  { at: [[127, 131], [114, 140], [99, 149]], r: 5 }, // high
];
const CRACKS = [[[43, 63], [46, 65], [45, 67], [49, 70], [48, 72]], [[30, 103], [32, 108], [30, 112], [34, 117], [33, 121]], [[66, 82], [64, 86], [67, 89], [63, 94], [65, 99]], [[107, 123], [106, 126], [108, 127], [105, 129], [106, 131]]].map(up), GOLD = CRACKS.map(track);

const SORE = [
  { kind: 'heat', x: 236, y: 248, r: 32 }, { kind: 'bruise', x: 132, y: 254, rx: 62, ry: 20 }, { kind: 'heat', x: 56, y: 200, r: 40 },
  { kind: 'bruise', x: 188, y: 180, rx: 36, ry: 32 }, { kind: 'swell', x: 152, y: 164, r: 48 }, { kind: 'swell', x: 88, y: 176, r: 52 },
];
const WRAPS = [[[10, 42], [82, 34], 24], [[12, 49], [82, 42], 24], [[14, 56], [82, 50], 23], [[104, 97], [80, 118], 24], [[111, 103], [86, 124], 23], [[119, 109], [92, 131], 23]].map(([a, b, off]) => [...up([a, b]), off]);

// ---- the machine ------------------------------------------------------------------------------

const PLATES = [ // steps 25 to 32: one or more bones each, never across a joint
  (c) => plate(c, Z([[42.8, 6], [47.6, 6], [49.2, 50], [50.6, 70], [51, 82], [47.6, 89], [44, 86], [42, 72], [43, 50]]), { bevel: 3, engrave: 0, size: 2, screws: [[90, 24], [90, 48], [91, 72], [92, 96], [92, 118], [94, 170]], seams: [[[82, 128], [104, 126]], [[82, 134], [104, 132]]], vents: [[89, 34, 3, 7], [90, 58, 3, 7], [91, 82, 3, 7], [90, 142, 7, 2], [90, 146, 7, 2], [90, 150, 7, 2]] }),
  (c) => plate(c, Z([[58.5, -6], [69.5, -6], [67.5, 30], [67, 47], [57, 47], [58, 26]]), { screws: [[124, 12], [123, 46], [122, 82], [131, 28], [130, 64]], seams: [[[112, 34], [140, 34]], [[112, 70], [140, 70]]], vents: [[126, 14, 6, 2], [126, 18, 6, 2], [120, 52, 9, 2], [120, 56, 9, 2], [120, 60, 9, 2]] }),
  (c) => plate(c, Z([[57, 50], [67, 50], [69, 63], [73.5, 73], [69, 76.5], [56, 76], [53, 71], [55, 62]]), { screws: [[120, 106], [130, 106], [114, 142], [139, 145]], seams: [[[106, 124], [146, 124]]], vents: [[121, 130, 10, 2], [121, 134, 10, 2]] }),
  (c) => { plate(c, Z([[52, 84], [62, 81.6], [71, 84], [75, 88], [82, 89], [85, 93], [83, 97], [76, 96.5], [69, 93.5], [61, 98], [53, 95.5]]), { screws: [[158, 186]], seams: [[[146, 164], [142, 194]]] }); solid(c, O(124, 178, 11), P.titan, { round: 4 }); O(124, 178, 7.6).each((x, y) => c.set(x, y, P.carbon[1])); },
  (c) => plate(c, Z([[23, 106], [30, 102.5], [42, 103], [51, 105], [53, 112], [48, 119.5], [41, 125.5], [30, 129], [23.5, 125], [21.5, 115]]), { screws: [[52, 218], [54, 246], [96, 216], [82, 240]], seams: [[[72, 202], [74, 224], [66, 256]]], vents: [[50, 228, 12, 2], [50, 232, 12, 2], [50, 236, 12, 2]] }),
  (c) => { plate(c, Z([[57, 107.5], [70, 103], [75.5, 105.5], [77.8, 111], [75.5, 116.5], [66, 118], [56, 118.5]]), { screws: [[122, 224], [146, 216]], seams: [[[134, 208], [136, 236]]], vents: [[140, 224, 9, 2], [140, 228, 9, 2]] }); plate(c, BONES.cuboid.shrink(3), { bevel: 3, engrave: 5, screws: [[178, 228]] }); },
  (c) => { plate(c, BONES.navicular.shrink(3), { bevel: 3, engrave: 0, screws: [[183, 196]] }); plate(c, BONES.cuneiform.shrink(3), { bevel: 3, engrave: 0, screws: [[206, 210]] }); },
  (c) => { for (const n of ['meta1', 'meta3', 'meta5', 'toe1', 'toe5']) plate(c, BONES[n].shrink(2), { bevel: 3, engrave: 0 }); for (const [x, y] of [[228, 222], [244, 238], [212, 230], [238, 245], [198, 243], [228, 258], [259, 250], [273, 262]]) screw(c, x, y, 2); },
];
const COIL = [[57, 100], [47, 206]], along = (t) => [lerp(COIL[0][0], COIL[1][0], t), lerp(COIL[0][1], COIL[1][1], t)], CORE = [93, 160];
const LINES = [[[92, 156], [106, 144], [108, 80], [110, -4]], [[90, 162], [72, 180], [68, 224], [52, 236]], [[98, 162], [132, 180], [164, 206], [200, 230], [244, 248]]], PATHS = LINES.map(track);
const SHELL = new Map(); // armor hugs the leg in separate pieces, so the joint can still move
const piece = (key, poly) => { if (!SHELL.has(key)) { const s = skin(0, 0); SHELL.set(key, s.grow(5).minus(s.shrink(11)).and(B(poly))); } return SHELL.get(key); };
const ARMOR = [
  [['shin1', [[126, -30], [190, -30], [190, 48], [130, 54]], { seams: [[[138, 20], [176, 16]]], screws: [[153, 8], [152, 38]] }], ['shin2', [[126, 58], [190, 52], [196, 112], [148, 116], [128, 90]], { seams: [[[138, 84], [176, 80]]], screws: [[152, 68], [154, 100]] }]],
  [['heel1', [[0, 188], [52, 204], [52, 240], [0, 244]], { seams: [[[14, 224], [48, 220]]], screws: [[33, 208], [31, 236]] }], ['heel2', [[0, 250], [56, 244], [66, 256], [116, 252], [122, 300], [0, 300]], { seams: [[[78, 250], [74, 290]]], screws: [[46, 264], [100, 269]] }]],
  [['step1', [[176, 138], [226, 176], [204, 206], [168, 166]], { screws: [[191, 170]] }], ['step2', [[230, 180], [268, 210], [244, 238], [208, 208]], { screws: [[231, 216]] }], ['toes', [[262, 212], [300, 226], [300, 300], [212, 300], [212, 262], [240, 266], [256, 246]], { seams: [[[262, 256], [292, 240]], [[244, 262], [246, 290]]], screws: [[275, 246], [228, 270]] }]],
];

export const { draw, focus, surface } = section({
  id: 'ankles', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => y > 92 && y < 262 && x < 262,

  still(c, k) {
    const on = (n) => k.level >= n;
    // Soft tissue behind the bones: deep muscles, blood vessels, a nerve and the arch.
    muscle(c, DEEP, { weak: k.weak, seed: 8 }); muscle(c, SOLE, { weak: k.weak, seed: 9 }); band(c, ARCH, 3.4, { seed: 6, flare: 0.3 });
    vessel(c, VEIN.points, 2.4, P.vein); vessel(c, REAR.points, 2, P.blood); vessel(c, NERVE.points, 1.2, P.nerve, 0.75);
    muscle(c, CALF, { weak: k.weak }); muscle(c, SHIN, { weak: k.weak, seed: 6 });
    if (!on(16)) { band(c, ACHILLES, 5.8, { seed: 5, flare: 0.25 }); }
    // Bones, with cartilage in the joints and fine load lines inside.
    for (const g of GRISTLE) cartilage(c, g, 2);
    stamp(c, bones());
    if (!on(19)) band(c, LIFTER, 2.6, { seed: 12, flare: 0.2 }); band(c, TOE_CORD, 1.9, { seed: 13, flare: 0.2 }); vessel(c, NERVE.points.filter((_, i) => i > 30), 1.2, P.nerve, 0.75); vessel(c, ARTERY.points, 1.7, P.blood);
    CRACKS.forEach((p, i) => { if (k.level < [1, 5, 4, 8][i]) crack(c, p, k.heal(19 + i), i + 9); });
    PLATES.forEach((put, i) => { if (on(i + 1)) put(c); });
    // Ligaments, later braided cables with metal ends.
    LIGAMENTS.forEach((l, i) => (on(9 + i) ? cable(c, l.at, 3.8) : band(c, l.at, l.r, { progress: k.knit(i), seed: i + 1 })));
    // The Achilles is swapped for a spring from the top down, over three steps.
    const built = Math.min(4, k.level - 12); if (built > 0) { if (built < 4) { const cut = built / 4; spring(c, along(0), along(cut), { r: 9, coils: Math.round(9 * cut), wire: 2.2 }); solid(c, L([along(cut)[0] - 9, along(cut)[1]], [along(cut)[0] + 9, along(cut)[1]], 3.4), P.titan, { round: 3 }); } plate(c, B([[44, 92], [70, 92], [72, 102], [58, 108], [43, 102]]), { bevel: 3, engrave: 0, screws: [[50, 98], [65, 98]], size: 2 }); }
    if (on(18)) for (const l of LINES) cable(c, l, 3.4, { ends: false });
    if (on(17) && !on(23)) reactor(c, ...CORE, 18, 0, 0);
  },
  front(c, k) { ARMOR.forEach((list, i) => { if (k.level >= 19 + i) for (const [key, poly, extra] of list) armor(c, piece(key, poly), extra); }); },

  moving(c, k, t) {
    const on = (n) => k.level >= n, puff = Math.max(1 - k.heal(5), 1 - k.heal(6));
    flow(c, ARTERY, t, { gap: 15, size: 2, trips: 2 }); if (!on(16)) flow(c, REAR, t, { gap: 17, size: 2, trips: 2, k: 0.6 * (1 - puff * 0.5) });
    if (!on(18)) spark(c, NERVE, t, { color: P.nerve[9], k: 0.8 });
    if (k.step >= 19 && !on(1)) GOLD.forEach((p, i) => { if (k.heal(19 + i) >= 1) glint(c, p, t + i * 0.27); });
    if (on(22)) coolant(c, REAR.points, 2.6, t, { trips: 2 });
    if (on(4)) gear(c, 124, 178, 8, 9, (t / 9) * Math.PI * 2, { hub: true }); // a small gear turns in the ankle joint
    if (on(9)) LIGAMENTS.forEach((l, i) => { if (on(9 + i)) glint(c, l.at, t * 1 + i * 0.25, P.cyan[9]); });
    if (on(16)) { const s = wave(t); rod(c, along(0.02), along(0.98), 3, P.chrome); spring(c, along(0.02), along(0.97), { r: 9, coils: 9, squeeze: 0.12 * s, wire: 2.3, rod: false }); const y = 200 - 12 * s; rod(c, [39, y], [57, y + 1], 3.2, P.titan); rod(c, [36, 209], [56, 211], 3.6, P.titan); screw(c, 40, 210, 2); screw(c, 52, 211, 2); }
    if (on(22)) for (const p of PATHS) energy(c, p, t, { wide: 2, pulses: 2 });
  },
  over(c, k, t) {
    const on = (n) => k.level >= n;
    if (on(19)) piston(c, [150, 120], [186, 172], { r: 6, out: wave(t), lit: on(22) ? 1 : 0, t }); // lifts the foot
    if (on(22)) ARMOR.flat().forEach(([key, poly], i) => { const m = piece(key, poly); lit(key, m).forEach(([x, y]) => c.blend(x, y, P.cyan[8], 0.4 + 0.5 * wave((x + y) / 170 - t + i * 0.1) ** 2)); });
    if (on(23)) reactor(c, ...CORE, 18, 1, t);
  },
  finish(c, k, t) {
    const out = new Canvas(FW, FH);
    if (k.step < 48) { for (let x = 14; x < FW - 6; x++) if ((x >> 1) % 3) out.set(x, 283 + (x % 2), C.fleshIn); stamp(out, c); return out; }
    const high = k.surface ? 52 : 50 + Math.round(4 * wave(t)); // full power: off the ground on two jets
    if (!k.surface) { for (let y = 284; y < 300; y++) for (let x = 20; x < 290; x++) { const d = Math.hypot((x - 158) / 128, (y - 292) / 8); if (d < 1 && (x + y) % 2) out.set(x, y, mix(FILM, P.cyan[4], (1 - d) * (0.55 + 0.2 * wave(t)))); } jet(out, 72, 284 - high, Math.PI / 2, 21, 60, t); jet(out, 250, 284 - high, Math.PI / 2, 17, 54, t + 0.3); }
    for (let y = 0; y < FH - high; y++) for (let x = 0; x < FW; x++) { const v = c.data[(y + high) * FW + x]; if (v >= 0) out.data[y * FW + x] = v; }
    if (!k.surface) for (const [x, w] of [[72, 19], [250, 15]]) { rod(out, [x - w, 280 - high], [x + w, 280 - high], 4, P.titan); rod(out, [x - w + 5, 286 - high], [x + w - 5, 286 - high], 2.6, P.armor); }
    return out;
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    flesh(SKINNED.rear, 21); flesh(CALF, 5); flesh(SKINNED.outer, 22); flesh(SKINNED.long, 23); flesh(SKINNED.shin, 24);
    band(c, ACHILLES, 6, { colors: m.cord, seed: 5, flare: 0.25 }); solid(c, HEEL_PAD, m.bone, { round: 14 });
    flesh(SKINNED.sole, 25); flesh(SKINNED.foot, 26); flesh(SKINNED.short, 27);
    band(c, [[87, 128], [78, 156], [84, 186], [102, 202], [132, 220], [166, 236], [192, 246]], 3.4, { colors: m.cord, seed: 28, flare: 0.1 });
    [[[146, 116], [156, 146], [174, 168], [192, 186]], [[130, 120], [150, 158], [182, 184], [222, 210], [260, 242]], [[124, 124], [142, 164], [174, 192], [214, 220], [250, 252]], [[118, 128], [134, 170], [168, 200], [204, 230], [238, 260]]].forEach((p, i) => band(c, p, i ? 2.2 : 3.2, { colors: m.cord, seed: 30 + i, flare: 0.1 }));
    for (const [a, b, r1, r2] of [[[256, 242], [274, 257], 7.2, 6], [[246, 252], [264, 262], 5.6, 4.6], [[234, 259], [252, 265], 5.2, 4.2]]) { solid(c, L(a, b, r1, r2), m.colors, { round: 6 }); solid(c, O(b[0] + 1, b[1] - 1.5, 3.2, 2.2), m.bone, { round: 2, outline: false }); }
    solid(c, KNOB, m.bone, { round: 12 });
    for (const [p, r] of [[[[112, 200], [140, 176], [172, 156]], 5.6], [[[98, 134], [126, 126], [158, 118]], 5]]) band(c, p, r, { colors: m.cord, seed: 40, flare: 0.1 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) return { kind: 'knit', points: LIGAMENTS[Math.floor((step - 7) / 3)].at };
    if (step <= 22) return { kind: 'gold', points: CRACKS[Math.ceil(step) - 19] };
    if (step <= 24) return { kind: 'free', points: WRAPS.filter((w) => w[2] === Math.ceil(step)).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    return { kind: 'power', points: [CORE] };
  },
});

let ivory = null; // the bones never change, so they are drawn once
function bones() {
  return (ivory ??= sheet((c) => {
    for (const [name, m] of Object.entries(BONES)) bone(c, m, { round: name === 'heel' ? 22 : BIG.includes(name) ? 17 : 10, seed: name.length });
    for (const g of GRAIN) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.3); c.blend(x, y + 1, P.bone[12], 0.25); } }
  }));
}
const edges = new Map(); // the lit rim inside every piece of armor
const lit = (key, m) => { if (!edges.has(key)) { const list = []; m.shrink(3).edge().each((x, y) => list.push([x, y])); edges.set(key, list); } return edges.get(key); };

// The muscle picture, which the scan sweep starts from.
const HEEL_PAD = Z([[21, 105.5], [27, 101], [36, 100.5], [46, 102.5], [58, 106], [66, 111], [62, 117.5], [52, 119.5], [42, 124], [31, 131], [22, 128], [18.5, 119], [18.5, 111]]), KNOB = Z([[42.5, 69], [48, 67], [52.5, 74], [53, 83], [49.5, 91], [45, 92.5], [41, 87], [40, 77]]);
const SKINNED = {
  rear: { a: [[66, -30], [68, 20], [66, 80], [66, 150], [70, 176]], b: [[88, -30], [88, 20], [86, 80], [84, 130], [78, 178]], tendon: 0.9 },
  outer: { a: [[90, -30], [92, 16], [89, 68], [84, 110], [86, 140]], b: [[115, -30], [117, 16], [111, 72], [101, 116], [92, 146]], tendon: 0.86 },
  long: { a: [[118, -30], [120, 16], [116, 68], [110, 108], [114, 146]], b: [[137, -30], [139, 16], [135, 72], [131, 112], [124, 156]], tendon: 0.86 },
  shin: { a: [[140, -30], [142, 16], [139, 72], [136, 108], [140, 140]], b: [[158, -30], [156, 16], [154, 72], [154, 108], [148, 144]], tendon: 0.86 },
  sole: { a: [[70, 256], [106, 242], [150, 238], [196, 250], [232, 264]], b: [[74, 266], [112, 262], [156, 261], [200, 266], [236, 268]], tendon: 0.9, root: 0.08 },
  foot: { a: [[140, 192], [166, 184], [200, 194], [236, 222], [258, 246]], b: [[134, 208], [160, 226], [196, 246], [226, 258], [248, 258]], tendon: 0.92 },
  short: { a: [[114, 200], [138, 192], [164, 196], [190, 214], [206, 228]], b: [[122, 212], [142, 216], [162, 222], [186, 228], [204, 230]], tendon: 0.85 },
};
