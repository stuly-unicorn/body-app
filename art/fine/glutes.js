// The right glute from behind in fine detail: tailbone at the left edge, outer hip at the right. Same anatomy as ../glutes.js, twice as fine.
// The big glute leaves a window in the middle, like in an anatomy atlas: there the ball of the hip, the small deep muscles and the sciatic nerve show.
// At full power a radial engine sits around the hip joint. Its crank, rods, pistons and valves are worked out like in a real one (see kin() and beat()).
import { FW, FH, P, Canvas, Mask, clipped, INK, WHITE, TAU, FILM, up, B, L, O, T, join, slab, lerp, wave, mix, clamp, noise, soft, tone, tint, turn, shades, between, sheet, stamp, track, fanMap, solid, bone, cartilage, muscle, band, knot, vessel, relief, flow, spark, rod, sphere, halo, plate, cords, screw, cable, piston, coolant, energy, jet, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const SIDE = [[96, -20], [98, -4], [106, 10], [116, 26], [125, 46], [131, 68], [134, 90], [132, 112], [127, 134], [122, 172]];
const PUFF = { 1: [101, -4], 2: [116, 8], 3: [128, 24], 4: [136, 44], 5: [138, 66] }, LOW = { 6: [143, 92], 7: [143, 114], 8: [135, 138] };
const skin = (a, b) => B(up([[-30, 172], [-30, -20], ...SIDE.map(([x, y], i) => { const to = PUFF[i] ?? LOW[i], k = PUFF[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })]));

const HUB = [156, 171], [X, Y] = HUB, HEAD_R = 26; // the middle of the hip joint
const SPINE = B([[-14, -8], [14, -9], [30, -13], [46, -9], [62, -8], [74, -2], [69, 5], [55, 8], [49, 15], [48, 29], [42, 37], [34, 36], [29, 30], [22, 29], [17, 34], [9, 40], [-14, 39]]);
const FLAVUM = { a: [[-14, 14], [-14, 32], [-14, 54]], b: [[44, 14], [40, 32], [36, 54]], tendon: 1.2, strands: 8 }; // the tough yellow ligament that closes the gap between the last vertebra and the sacrum
const SACRUM = B([[-14, 47], [14, 47], [26, 46], [31, 40], [38, 40], [47, 40], [53, 47], [66, 51], [76, 62], [80, 82], [75, 108], [64, 132], [56, 152], [50, 168], [38, 182], [27, 198], [-14, 200]]);
const TAIL = [B([[2, 203], [14, 201], [24, 203], [33, 206], [27, 212], [21, 217], [6, 217]]), B([[7, 219], [21, 219], [23, 224], [19, 230], [9, 230]]), B([[10, 232], [19, 232], [20, 238], [15, 243], [11, 239]])];
const WING = B([[85, 98], [83, 76], [90, 54], [106, 32], [130, 16], [160, 8], [189, 11], [209, 24], [220, 44], [217, 64], [207, 84], [200, 104], [198, 124], [200, 142], [196, 160], [190, 182], [180, 200], [167, 212], [154, 226], [150, 244], [141, 259], [124, 265], [108, 259], [100, 245], [101, 229], [107, 214], [103, 204], [92, 199], [86, 193], [95, 189], [106, 182], [117, 168], [120, 152], [112, 139], [99, 132], [89, 124], [87, 111]]);
const THIGH = join(L([166, 177], [208, 192], 14.6, 18), B([[196, 172], [205, 155], [219, 147], [233, 152], [242, 167], [243, 190], [238, 213], [231, 237], [227, 262], [225, 290], [226, 324], [188, 324], [189, 290], [189, 263], [183, 252], [175, 243], [178, 231], [188, 221], [193, 208], [188, 194]]));
const BALL = O(X, Y, HEAD_R);
const HOLES = [[51, 76], [48, 102], [43, 126], [37, 149]], CREST = [[11, 60, 6], [11, 84, 6], [11, 108, 5.4], [11, 131, 4.8], [11, 152, 4]];

const MIDDLE = { a: [[112, 20], [150, 70], [192, 116], [227, 154]], b: [[206, 8], [218, 62], [236, 112], [241, 160]], tear: 0.42, tendon: 0.83, strands: 13 }; // the side glute
const MIDDLE_AREA = WING.shrink(11).or(B([[118, 60], [190, 34], [206, 40], [216, 56], [232, 84], [262, 120], [262, 172], [206, 172], [150, 110]]));
const UPPER = { a: [[93, 58], [124, 82], [166, 113], [208, 151], [240, 186]], b: [[80, 112], [112, 132], [152, 153], [198, 182], [240, 220]], tear: 0.45, tendon: 0.85, root: 0.05, strands: 8 };
const LOWER = { a: [[51, 168], [86, 194], [126, 208], [174, 218], [228, 230]], b: [[22, 214], [54, 249], [106, 271], [168, 275], [224, 264]], tear: 0.56, tendon: 0.87, root: 0.04, strands: 9 };
const OUTER = [[238, 164], [243, 196], [242, 238], [235, 316]], OUTER_R = 8; // the long band down the outer thigh
const PEAR = { a: [[54, 116], [90, 136], [122, 146], [168, 148], [222, 155]], b: [[48, 150], [90, 165], [126, 171], [172, 162], [222, 166]], tendon: 0.62, strands: 5 }; // piriformis
const SMALL = [ // the small deep turners: two twins with the tendon of the inner one between them, and the square one below
  { a: [[100, 193], [134, 195], [170, 192], [208, 184]], b: [[101, 202], [134, 204], [170, 199], [208, 189]], tendon: 0.8, strands: 3 },
  { a: [[108, 217], [138, 214], [174, 206], [210, 194]], b: [[112, 228], [140, 225], [176, 214], [211, 200]], tendon: 0.8, strands: 3 },
  { a: [[148, 231], [166, 231], [188, 229], [210, 226]], b: [[147, 254], [164, 254], [186, 252], [206, 247]], tendon: 0.86, root: 0.1, strands: 5 },
];
const INNER_CORD = [[92, 217], [104, 208], [138, 209], [174, 202], [210, 192]];
const BELOW = [ // the upper thigh: inner muscle, two hamstrings from the sit bone, and the outer thigh
  { a: [[96, 250], [72, 268], [62, 320]], b: [[114, 256], [106, 280], [100, 320]], tendon: 1.2, strands: 4 },
  { a: [[136, 252], [160, 276], [172, 320]], b: [[146, 244], [180, 262], [192, 320]], tendon: 1.2, strands: 3 },
  { a: [[106, 246], [100, 272], [96, 320]], b: [[124, 256], [127, 280], [128, 320]], tendon: 1.2, root: 0.2, strands: 4 },
  { a: [[121, 256], [128, 280], [131, 320]], b: [[143, 246], [158, 276], [163, 320]], tendon: 1.2, root: 0.2, strands: 4 },
  { a: [[226, 214], [231, 250], [226, 320]], b: [[244, 192], [253, 240], [245, 320]], tendon: 1.2, strands: 4 },
];
const SIT_CORD = [[64, 128], [70, 160], [86, 196], [107, 232]], SPINE_CORD = [[52, 158], [70, 176], [91, 192]]; // the two strong ligaments from the sacrum to the hip bone
const SHORT_CORDS = [[[60, 62], [90, 56]], [[64, 78], [88, 74]], [[62, 94], [88, 92]]], LONG_CORD = [[86, 104], [74, 124], [58, 150]], TOP_CORD = [[70, 1], [86, 16], [102, 34]];
const SCIATIC = track([[98, 156], [114, 164], [130, 180], [142, 202], [152, 228], [160, 256], [166, 284], [168, 316]]), TWIG = track([[106, 166], [118, 182], [125, 200], [127, 220]]);
const HIGH_ARTERY = track([[100, 126], [114, 141], [127, 134], [130, 114], [139, 96], [156, 86], [178, 83], [202, 94]]), HIGH_VEIN = track([[96, 130], [112, 147], [131, 138], [135, 117], [143, 101], [158, 92], [180, 89], [204, 101]]);
const LOW_ARTERY = track([[98, 162], [106, 176], [111, 194], [107, 212], [94, 228], [74, 236]]), LOW_VEIN = track([[92, 164], [101, 180], [104, 196], [100, 212], [88, 226], [68, 232]]), SIDE_ARTERY = track([[196, 312], [178, 280], [172, 258], [176, 240], [196, 226]]);

const SORE = [
  { kind: 'heat', x: 92, y: 120, r: 44 }, { kind: 'bruise', x: 208, y: 264, rx: 36, ry: 26 }, { kind: 'heat', x: 200, y: 184, r: 42 },
  { kind: 'bruise', x: 72, y: 230, rx: 36, ry: 27 }, { kind: 'swell', x: 238, y: 88, r: 46 }, { kind: 'swell', x: 252, y: 216, r: 42 },
];
const LATE = [{ x: 212, y: 114, r: 10, long: 19, angle: 62 }, { x: 111, y: 102, r: 11, long: 20, angle: 37 }, { x: 74, y: 212, r: 12, long: 23, angle: 38 }, { x: 182, y: 247, r: 11, long: 23, angle: 3 }];
const WRAPS = [[[-28, 36], [300, 20], 24], [[-28, 22], [300, 6], 23]];

// ---- drawing it --------------------------------------------------------------------------------

const kept = new Map(), once = (name, drawIt) => { if (!kept.has(name)) kept.set(name, sheet(drawIt)); return kept.get(name); };
const line = (c, pts, light, dark = 0) => { const g = track(pts); for (let i = 0; i <= g.len * 1.2; i++) { const [x, y] = g.at(i / g.len / 1.2); if (c.get(x, y) < 0) continue; if (light) c.blend(x, y, P.bone[12], light); if (dark) c.blend(x + 0.7, y + 1.4, P.bone[2], dark); } };
const beams = (c, list, k = 1) => { for (const p of list) line(c, p, 0.34 * k, 0.3 * k); };
const PRESS = [[[140, 154], [156, 176], [184, 200], [190, 232]], [[152, 148], [168, 174], [192, 204], [194, 240]], [[164, 148], [178, 172], [198, 206], [198, 246]]], ARCHES = [[[136, 184], [160, 164], [190, 172], [218, 192], [230, 222]], [[142, 192], [164, 174], [190, 182], [214, 202], [224, 234]], [[220, 152], [234, 172], [236, 200]], [[208, 160], [226, 182], [230, 212]]];
const FAN = [[[100, 60], [118, 96], [136, 128], [142, 146]], [[122, 28], [136, 80], [146, 120], [150, 144]], [[156, 14], [158, 70], [160, 110], [160, 142]], [[190, 18], [182, 72], [176, 112], [172, 144]], [[210, 40], [196, 86], [188, 120], [182, 148]], [[140, 204], [134, 226], [122, 254]], [[156, 208], [146, 226], [138, 250]], [[122, 206], [118, 226], [112, 248]]];

const pelvis = (c) => {
  bone(c, WING, { round: 17, seed: 9, glass: 0.2 }); beams(c, FAN, 0.8);
  line(c, [[92, 66], [106, 44], [130, 27], [160, 20], [188, 23], [206, 36]], 0.6, 0.3); // the thick lip of the crest
  line(c, [[104, 128], [106, 104], [102, 80], [108, 54]], 0.3, 0.5); line(c, [[132, 34], [128, 72], [134, 108], [128, 136]], 0.25, 0.4); // where the glute muscles hold on
  line(c, [[106, 250], [118, 244], [134, 244], [146, 238]], 0.5, 0.45); line(c, [[112, 258], [124, 252], [138, 252]], 0.4, 0.35); // the rough sit bone
  O(X, Y, 35).and(WING).minus(O(X, Y, HEAD_R + 1)).each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy); c.set(x, y, tone(P.bone, d > 33 ? 10.5 - (dx + dy) / 9 : 2 + 3.4 * clamp((dx * 0.5 + dy * 0.6) / 33 + 0.4), x, y)); }); // the hollow of the socket
};
const thigh = (c) => {
  bone(c, THIGH, { round: 16, seed: 11 }); beams(c, ARCHES, 0.8); line(c, [[219, 154], [214, 180], [204, 210], [188, 238]], 0.75, 0.55); // the ridge between the two knobs
  for (const [x0, x1] of [[190, 195], [219, 224]]) for (let y = 258; y < FH; y++) for (let x = x0; x <= x1; x++) if (THIGH.has(x, y)) c.blend(x, y, P.bone[12], 0.28 * clamp((y - 258) / 20)); // the thick walls of the shaft
  line(c, [[216, 236], [213, 262], [210, 290]], 0.4, 0.35);
};
const ball = (c) => { cartilage(c, O(X, Y, HEAD_R + 2.4), 4); bone(c, BALL, { round: 24, seed: 12, glass: 0.1 }); beams(c, PRESS, 1); line(c, [[176, 154], [181, 170], [177, 188]], 0.2, 0.4); };
const tailbone = (c) => {
  muscle(c, FLAVUM, { colors: tint(P.tendon, P.nerve[3], 0.34), seed: 31 }); bone(c, SPINE, { round: 11, seed: 4 }); solid(c, O(10, 20, 5, 17), P.bone, { round: 6, outline: false, bias: 0.8, rim: 0 }); line(c, [[17, 6], [18, 18], [16, 32]], 0, 0.5); line(c, [[31, 32], [38, 30], [46, 31]], 0.4, 0.5); line(c, [[48, 4], [40, 8], [30, 20]], 0.35, 0.3); 
  bone(c, SACRUM, { round: 16, seed: 5, glass: 0.2 }); solid(c, T([[32, 38], [40, 40], [47, 38]], 1.6), P.cartilage, { round: 2, outline: false });
  for (const y of [70, 95, 119, 141]) line(c, [[22, y + 1], [34, y + 2], [64 - (y - 70) * 0.24, y - 1]], 0.3, 0.32); // where the five bones grew together
  solid(c, join(L([11, 56], [11, 158], 3.2, 2.2), ...CREST.map(([x, y, r]) => O(x, y, r * 0.95, r * 1.5))), P.bone, { round: 6, seed: 6, outline: false, bias: 0.9, rim: 0 }); line(c, [[18, 52], [18, 100], [16, 154]], 0, 0.5);
  for (const [x, y] of [[68, 68], [67, 88], [60, 112], [53, 134]]) solid(c, O(x, y, 4, 5.4), P.bone, { round: 4, outline: false, bias: 0.4, rim: 0 });
  for (const [x, y] of HOLES) { O(x, y + 0.7, 6, 4.8).each((i, j) => c.set(i, j, P.bone[11])); O(x, y, 5.3, 4).each((i, j) => c.set(i, j, j < y - 1 ? INK : P.bone[0])); }
  O(11, 184, 4, 9).each((i, j) => c.set(i, j, P.bone[j < 180 ? 0 : 2]));
  TAIL.forEach((m, i) => bone(c, m, { round: 7, seed: 14 + i }));
  for (const y of [201.5, 218, 231]) solid(c, L([8, y], [20, y], 1), P.cartilage, { round: 2, outline: false });
};
const DEEP = tint(P.muscle, INK, 0.16);

// ---- titanium over the bones ------------------------------------------------------------------------------

const grommets = (c, from, to) => HOLES.slice(from, to).forEach(([x, y]) => { solid(c, O(x, y, 8.4, 7.4), P.titan, { round: 3 }); O(x, y, 5, 4.2).each((i, j) => c.set(i, j, j < y - 2 ? P.carbon[0] : P.carbon[2])); });
const GEARS = { a: [25, 66], b: [25, 87.4], r: 10.2, pin: 5.6, slide: [25, 128] }, SHAFT = [207, 287];
const METAL = {
  sacrum: [
    (c) => { plate(c, slab(SACRUM.shrink(3), (x, y) => y < 113), { screws: [[8, 54], [40, 54], [66, 62], [70, 84], [64, 104], [8, 104]], seams: [[[37, 48], [37, 112]], [[37, 90], [78, 88]]], vents: [[58, 68, 3, 7], [62, 72, 3, 7], [58, 96, 6, 2], [57, 100, 6, 2]] }); L([25, 64], [25, 90], 13).each((x, y) => c.set(x, y, P.carbon[1])); L([25, 64], [25, 90], 13).edge().each((x, y) => c.set(x, y, P.titan[x + y < 100 ? 1 : 10])); grommets(c, 0, 2); },
    (c) => { plate(c, slab(SACRUM.shrink(3), (x, y) => y > 115), { screws: [[8, 122], [60, 122], [49, 162], [8, 192], [30, 184]], seams: [[[37, 114], [36, 190]], [[6, 166], [52, 166]]], vents: [[9, 172, 9, 2], [9, 176, 9, 2], [9, 180, 9, 2]] }); L([25, 124], [25, 150], 6.5).each((x, y) => c.set(x, y, P.carbon[1])); L([25, 124], [25, 150], 6.5).edge().each((x, y) => c.set(x, y, P.titan[x + y < 158 ? 1 : 10])); grommets(c, 2, 4); TAIL.forEach((m, i) => plate(c, m.shrink(2 - (i > 1)), { bevel: 3, engrave: 0, screws: [[[13, 209], [26, 208]], [[15, 224]], [[15, 236]]][i], size: 2 })); },
  ],
  wing: [
    (c) => plate(c, slab(WING.shrink(3), (x, y) => y < 40 + Math.abs(x - 160) * 0.34 && !(x < 96 && y > 58)), { screws: [[100, 48], [118, 32], [140, 21], [166, 16], [190, 20], [208, 36], [211, 52]], seams: [[[122, 14], [134, 52]], [[178, 4], [176, 50]], [[88, 46], [112, 62]]], vents: [[148, 24, 9, 2], [148, 28, 9, 2], [148, 32, 9, 2], [194, 30, 3, 8], [199, 32, 3, 8]] }),
    (c) => { plate(c, slab(WING.shrink(3), (x, y) => y >= 42 + Math.abs(x - 160) * 0.34 && y < 140 && Math.hypot(x - X, y - Y) > 37), { screws: [[94, 72], [94, 98], [98, 122], [120, 72], [124, 122], [158, 60], [188, 58], [202, 70], [196, 96], [148, 100], [192, 122]], seams: [[[82, 88], [122, 92], [136, 140]], [[122, 92], [146, 78], [206, 82]], [[168, 80], [168, 140]]], vents: [[104, 100, 10, 2], [104, 104, 10, 2], [104, 108, 10, 2], [176, 92, 3, 9], [181, 92, 3, 9], [186, 92, 3, 9]] }); },
    (c) => plate(c, slab(WING.shrink(3), (x, y) => y >= 184 && Math.hypot(x - X, y - Y) > 37), { screws: [[116, 208], [110, 234], [144, 230], [124, 256], [134, 212]], seams: [[[100, 224], [156, 222]], [[126, 222], [124, 244]]], vents: [[130, 238, 10, 2], [130, 242, 10, 2], [130, 246, 10, 2]] }),
  ],
  thigh: [
    (c) => plate(c, slab(THIGH.shrink(3), (x, y) => y < 216 && Math.hypot(x - X, y - Y) > 35), { screws: [[220, 154], [235, 166], [236, 192], [204, 174], [200, 200], [228, 208]], seams: [[[212, 148], [210, 180], [196, 214]], [[210, 180], [242, 178]]], vents: [[218, 186, 10, 2], [218, 190, 10, 2], [218, 194, 10, 2]] }),
    (c) => { plate(c, slab(THIGH.shrink(3), (x, y) => y > 218), { screws: [[184, 240], [224, 226], [204, 226], [196, 262], [220, 262]], seams: [[[186, 252], [230, 250]]], vents: [[200, 238, 12, 2], [200, 242, 12, 2]] }); const m = L([207, 279], [207, 304], 13); m.each((x, y) => c.set(x, y, P.carbon[1])); m.edge().each((x, y) => c.set(x, y, P.titan[x < 207 ? 1 : 10])); },
  ],
};
const dome = (c) => { // a polished ball with a panel pattern, in a bearing
  solid(c, O(X, Y, 34), P.titan, { round: 5 }); O(X, Y, 30.6).each((x, y) => c.set(x, y, P.carbon[1])); solid(c, BALL, P.titan, { round: 25, grain: 0.3 });
  const draw = (p) => { const g = track(p); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (BALL.has(Math.round(x), Math.round(y))) { c.blend(x, y, P.titan[0], 0.75); c.blend(x + 1, y + 1, P.titan[12], 0.5); } } };
  for (const q of [-0.72, 0, 0.72]) { draw([[X + q * 26, Y - 26], [X + q * 34, Y], [X + q * 26, Y + 26]].map(([x, y]) => [x, y])); draw([[X - 26, Y + q * 24], [X, Y + q * 32], [X + 26, Y + q * 24]]); }
  for (const [i, j] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) screw(c, X + i, Y + j, 1.7);
};
function rolling(c, t, lit = 0) { const n = 16; for (let i = 0; i < n; i++) { const a = ((i + t) / n) * TAU; sphere(c, X + Math.cos(a) * 28.6, Y + Math.sin(a) * 28.6, 2.1, lit ? P.cyan : P.chrome); } } // the balls in the bearing

// Muscle over bone is a little see-through, and very see-through right in front of the joint. Metal shines through more, like on an X-ray.
function veil(c, layer, under, metal, inside, shine = 0.6, bare = false) {
  for (let i = 0; i < layer.data.length; i++) {
    const v = layer.data[i]; if (v < 0 || (inside && !inside.d[i])) continue; if (under.data[i] < 0) { c.data[i] = v; continue; }
    const near = clamp((Math.hypot((i % FW) + 0.5 - X, ((i / FW) | 0) + 0.5 - Y) - 25) / 16), k = lerp(0.42, metal.data[i] >= 0 ? shine : 0.88, near * near * (3 - 2 * near)) * (bare ? lerp(0.62, 1, clamp((Math.hypot((i % FW) - 126, (i / FW) - 238) - 22) / 12)) : 1); c.data[i] = mix(c.data[i], v, k);
  }
}
const woven = (c, def, seed) => cords(c, def, { seed }); // bundles of carbon cord that run the way the fibers of the muscle ran
// A flat bar with round ends that looks like plate() in the kit, but is worked out from its middle line, which is much quicker for the many small ones.
function bar(c, a, b, r, screws, { colors = P.titan, size = 2.4 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(a[1], b[1]) - r - 2); y <= Math.max(a[1], b[1]) + r + 2; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - r - 2); x <= Math.max(a[0], b[0]) + r + 2; x++) {
    const k = clamp(((x + 0.5 - a[0]) * dx + (y + 0.5 - a[1]) * dy) / len), ox = x + 0.5 - a[0] - dx * k, oy = y + 0.5 - a[1] - dy * k, d = Math.hypot(ox, oy), e = r - d; if (e < -2) continue; if (e < 0) { c.blend(x, y, e < -1 ? INK : colors[0], e < -1 ? 0.45 : 0.95); continue; }
    if (e >= 3) { c.set(x, y, tone(colors, 6.7 + (soft(x, y * 7, 24, 13) - 0.5) * 2 + (noise(x >> 3, y, 13) - 0.5) * 1.1 + 2.5 * Math.sin((x * 0.7 + y) / 19 + 13), x, y)); continue; }
    const q = 1 - Math.max(0.12, e / 3), slope = q / Math.sqrt(1 - q * q); c.set(x, y, tone(colors, 0.8 + 11.4 * clamp((0.62 - slope * (ox * 0.52 + oy * 0.6) / d) / Math.hypot(slope, 1)), x, y));
  }
  for (let i = 0; i < screws; i++) { const s = (i + 0.5) / screws; screw(c, lerp(a[0], b[0], s), lerp(a[1], b[1], s), size); }
}
const ANCHORS = [
  (c) => { bar(c, [118, 44], [138, 30], 6.4, 2); bar(c, [152, 24], [176, 22], 6.4, 2); bar(c, [192, 25], [210, 38], 6.4, 2); bar(c, [224, 150], [243, 153], 5.6, 2); },
  (c) => { bar(c, [95, 60], [84, 108], 6.4, 4); bar(c, [235, 184], [237, 214], 5.6, 2); },
  (c) => { bar(c, [51, 170], [27, 209], 6.4, 4); bar(c, [218, 233], [217, 261], 5.6, 2); },
];
const PULLS = [[[[129, 39], [144, 58]], [[164, 27], [173, 51]], [[201, 34], [209, 58]]], [[[92, 74], [114, 91]], [[88, 96], [110, 112]]], [[[45, 182], [68, 201]], [[34, 200], [56, 222]]]]; // the pistons that keep each muscle tight

// ---- the engine ---------------------------------------------------------------------------------------

const N = 7, ang = (k) => (k / N - 0.25) * TAU, spot = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r]; // cylinder 0 points straight up
const AXES = Array.from({ length: N }, (_, k) => { const ux = Math.cos(ang(k)), uy = Math.sin(ang(k)); return { ux, uy, at: (s, o = 0) => [X + ux * s - uy * o, Y + uy * s + ux * o] }; });
const THROW = 8, RING_R = 14.5, LINK = 36; // how far the crank swings, where the rods hold on to its ring, and their length
// The crank turns a ring around the core. The first rod is fixed to that ring, the other six hang on pins. Everything follows from the angle of the crank.
function kin(th) {
  const E = [X + THROW * Math.cos(th), Y + THROW * Math.sin(th)], meet = ([px, py], len, { ux, uy }) => { const dx = px - X, dy = py - Y, s = dx * ux + dy * uy, o = -dx * uy + dy * ux; return s + Math.sqrt(len * len - o * o); };
  const top = AXES[0].at(meet(E, RING_R + LINK, AXES[0])), lean = Math.atan2(top[1] - E[1], top[0] - E[0]) - ang(0);
  return { E, rods: AXES.map((axis, k) => { const a = ang(k) + lean, pin = [E[0] + RING_R * Math.cos(a), E[1] + RING_R * Math.sin(a)]; return { pin, s: meet(pin, LINK, axis) }; }) };
}
// Where cylinder k is in its cycle. At full power that takes two turns of the crank, like in every four-stroke engine: burn, blow out, breathe in, squeeze.
// So the cylinders fire in the order 1 3 5 7 2 4 6. Before that, a starter turns the engine and the valves simply open once per turn.
const hump = (p, a, b) => (p > a && p < b ? Math.sin(((p - a) / (b - a)) * Math.PI) ** 2 : 0);
function beat(k, t, go) {
  if (!go) { const p = turn(t - k / N); return { fire: 0, inlet: hump(p, 0, 0.5), outlet: hump(p, 0.5, 1) }; }
  const p = turn(t - (k / N + (k % 2)) / 2) * 2; return { fire: p < 0.56 ? Math.cos((p / 0.56) * Math.PI / 2) ** 2 : p > 1.8 ? Math.sin(((p - 1.8) / 0.2) * Math.PI / 2) ** 2 : 0, outlet: hump(p, 0.45, 1.05), inlet: hump(p, 1, 1.5) };
}
// Runs fn(s, o, x, y) for every pixel near cylinder k: s = distance from the hub, o = distance from its middle line.
function around(k, s0, s1, wide, fn) {
  const { ux, uy, at } = AXES[k], q = [at(s0, -wide), at(s0, wide), at(s1, -wide), at(s1, wide)], xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { const dx = x + 0.5 - X, dy = y + 0.5 - Y, s = dx * ux + dy * uy, o = -dx * uy + dy * ux; if (s >= s0 && s <= s1 && Math.abs(o) <= wide) fn(s, o, x, y); }
}
const roundLight = (k, u) => clamp((AXES[k].uy * 0.52 - AXES[k].ux * 0.6) * u + 0.62 * Math.sqrt(Math.max(0, 1 - u * u))), BORE = 8.6, DOME = 5.2, domeAt = (o) => 64 + DOME * Math.sqrt(Math.max(0, 1 - (o / BORE) ** 2));
const headWide = (s) => (s < 66 ? 13.6 : s < 76 ? 13.6 - (s - 66) * 0.12 : 12.4 * Math.sqrt(Math.max(0, 1 - ((s - 76) / 8.5) ** 2)) + 0.4);
function cylinder(c, k) { // cut open, so you can look into the bore
  const m = new Mask(FW, FH), lean = AXES[k].uy * 0.52 - AXES[k].ux * 0.6, endLight = -AXES[k].ux * 0.52 - AXES[k].uy * 0.6;
  around(k, 35, 85, 18.6, (s, o, x, y) => {
    const q = Math.abs(o); let color;
    if (s < 41) { if (q > 13) return; color = q < 6 ? P.carbon[1] : tone(P.titan, 1.6 + roundLight(k, o / 15) * 11 + (s > 39.8 ? 2 : s < 36 ? -2 : 0), x, y); }
    else if (s < 64) {
      const f = (s - 41) % 4.6, out = 14.6 + (s - 41) * 0.16; if (q < BORE) color = mix(P.carbon[1], P.armor[4], 0.25 + 0.4 * (o / BORE * -lean > 0 ? 1 : 0.3) * (1 - (1 - q / BORE)) + (s > 56 ? 0.12 : 0));
      else if (q < 10.2) color = tone(P.chrome, o * lean > 0 ? 11 : 6.6, x, y); else if (f < 3) { if (q > out) return; color = tone(P.titan, 2.6 + roundLight(k, o / 19) * 6.6 + (f < 1 ? endLight * -1.6 : f > 2 ? endLight * 1.6 : 0.8), x, y); } else { if (q > out - 2.4) return; color = P.titan[1]; }
    } else {
      const w = headWide(s); if (q > w) return; if (s < domeAt(o)) color = P.carbon[1]; else if (s < domeAt(o) + 1.3 && q < BORE + 1) color = tone(P.chrome, 9 + endLight * 4, x, y);
      else { let v = 1.4 + roundLight(k, o / (w + 1.4)) * 9.6 + (s > 78 ? endLight * 3.4 : 0); if (q < 7.4 && q > 5.8 && s > 71 && s < 80) v -= 3; if (Math.abs(s - 67) < 0.6 && q > BORE + 1) v -= 3.6; if (Math.abs(s - 70.4) < 0.6 && q > 9.4) v -= 3.2; if (Math.abs(s - 73.8) < 0.6 && q > 9.4) v -= 3.2; color = tone(P.titan, v, x, y); }
    }
    m.add(x, y); c.set(x, y, color);
  });
  m.grow(2).minus(m).each((x, y) => c.set(x, y, INK));
  const { at } = AXES[k]; rod(c, at(76), at(84), 2.7, P.gauze); rod(c, at(84), at(87.5), 1.7, P.copper); // the spark plug
  rod(c, at(39, -12.4), at(71, -11.4), 1.5, P.chrome); // the tubes that feed the head
}
const BORES = AXES.map((axis, k) => { const m = new Mask(FW, FH); around(k, 24, 70, BORE, (s, o, x, y) => { if (s < 41 ? Math.abs(o) < 6 : s < domeAt(o)) m.add(x, y); }); return m; });
const ORDER = [2, 3, 4, 5, 6, 0, 1], fitted = (n) => (n >= 20 ? ORDER : n >= 19 ? ORDER.slice(0, 4) : []);
const COVERED = AXES.map((axis, k) => { const m = new Mask(FW, FH); around(k, 34, 86, 18.6, (s, o, x, y) => { if (Math.abs(o) <= (s < 41 ? 13.6 : s < 64 ? 15.4 + (s - 41) * 0.16 : 14.6)) m.add(x, y); }); return m; });
const PAN = O(X, Y, 30.6), openAt = new Map(), openings = (n) => { const key = fitted(n).length; if (!openAt.has(key)) openAt.set(key, join(PAN, ...fitted(n).map((k) => BORES[k]))); return openAt.get(key); };

// The engine is worked out and drawn twice as large on a layer of its own, then put down at half size. That way it fits in the window between the two halves of the big glute.
const small = ([x, y]) => [X + (x - X) / 2, Y + (y - Y) / 2];
function shrink(c, big) {
  for (let y = Y - 62; y <= Y + 62; y++) for (let x = X - 62; x <= X + 62; x++) {
    let r = 0, g = 0, b = 0, n = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = big.get(X + (x - X) * 2 + i, Y + (y - Y) * 2 + j); if (v >= 0) { r += v >> 16; g += (v >> 8) & 255; b += v & 255; n++; } }
    if (n > 1) { const color = (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n); if (n === 4) c.set(x, y, color); else c.blend(x, y, color, n / 4); }
  }
}
const LEGS = [[123, 68], [190, 71], [141, 258]];
function mount(c) { // three legs, bolted to the hip bone only, and a ring that carries the engine
  for (const p of LEGS) { const a = Math.atan2(p[1] - Y, p[0] - X), q = spot(a, 50); bar(c, q, p, 7, 0, { colors: P.armor }); }
  for (const p of LEGS) { const a = Math.atan2(p[1] - Y, p[0] - X), nx = -Math.sin(a) * 11, ny = Math.cos(a) * 11; bar(c, [p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny], 7.4, 3, { size: 2.6 }); }
  plate(c, O(X, Y, 58).minus(O(X, Y, 39)), { colors: P.armor, bevel: 4, engrave: 7, size: 2.2, screws: Array.from({ length: 14 }, (_, i) => spot(ang(i / 2 + 0.25), 53.6)) });
}
function engineCase(c) {
  O(X, Y, 51).minus(O(X, Y, 38)).each((x, y) => c.set(x, y, P.carbon[0]));
  PAN.each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy), v = 0.8 + 3.4 * clamp(((dx * 0.5 + dy * 0.6) / 30 + 0.5) * (d / 30)) + (Math.abs(d - 27) < 0.6 ? -1 : 0) + (Math.abs(turn((Math.atan2(dy, dx) / TAU) * 14) - 0.5) < 0.05 * 20 / (d + 1) && d > 20 ? 1.6 : 0); c.set(x, y, tone(P.armor, v, x, y)); });
}
const engineRim = (c) => plate(c, O(X, Y, 39).minus(O(X, Y, 30)), { colors: P.armor, bevel: 3, engrave: 0, size: 1.9, screws: Array.from({ length: 14 }, (_, i) => spot(ang((i >> 1) + (i % 2 ? 0.36 : 0.64)), 34.5)) });
const doors = (c, n) => { for (let k = 0; k < N; k++) if (!fitted(n).includes(k)) { const { at } = AXES[k]; bar(c, at(38, -8), at(38, 8), 5, 2, { size: 1.8 }); } else around(k, 29, 41.4, 6, (s, o, x, y) => c.set(x, y, P.carbon[1])); }; // openings that wait for a cylinder are closed with a lid

// The big toothed ring around the engine. The crank drives it through a reduction gear: 8 turns of the crank are one turn of the ring.
const TEETH = 48, RING = []; O(X, Y, 51).minus(O(X, Y, 40)).each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy); RING.push([x, y, d, Math.atan2(dy, dx) / TAU, (-(dx * 0.52) - dy * 0.6) / d]); });
const ringOpen = new Map(), ringFree = (n) => { const key = fitted(n).length; if (!ringOpen.has(key)) { const hide = join(new Mask(FW, FH), ...fitted(n).map((k) => COVERED[k])); ringOpen.set(key, RING.filter(([x, y]) => !hide.has(x, y))); } return ringOpen.get(key); };
function toothedRing(c, n, turns) {
  for (const [x, y, d, a, light] of ringFree(n)) {
    const f = turn((a - turns) * TEETH), tip = f > 0.2 && f < 0.7; if (d > 50.4 || (d > 46.8 && !tip)) { c.set(x, y, d < 47.6 ? P.titan[0] : P.carbon[0]); continue; }
    const hole = turn((a - turns) * 8), open = d > 42.2 && d < 44.8 && hole > 0.16 && hole < 0.84; if (open) { c.set(x, y, P.carbon[1]); continue; }
    c.set(x, y, tone(P.titan, 6.6 + light * 2.6 + (d > 49.2 ? 1.8 : 0) + (d > 46.8 ? (f - 0.45) * -5 : 0) + (d < 41.4 ? -2.5 : 0), x, y));
  }
}
function core(c, t, power) { // the heart of the engine: a small turbine inside the crank
  for (let y = Y - 11; y <= Y + 11; y++) for (let x = X - 11; x <= X + 11; x++) {
    const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy); if (d > 10.4) continue; if (d > 9.6) { c.set(x, y, INK); continue; } if (d > 7) { c.set(x, y, tone(P.titan, 6.4 - (dx * 0.52 + dy * 0.6) * 0.5 + (d > 8.8 ? -2 : 0), x, y)); continue; }
    const f = turn((Math.atan2(dy, dx) / TAU) * 6 + d * 0.13 - t * 2); c.set(x, y, power ? (d < 2 ? WHITE : tone(P.cyan, 5 + f * 5 + (7 - d) * 0.5, x, y)) : d < 1.8 ? P.carbon[7] : tone(P.carbon, 1 + f * 5, x, y));
  }
}
function crank(c, { E, rods }, th, n) {
  const list = fitted(n), hx = Math.cos(th), hy = Math.sin(th);
  for (let y = Y - 29; y <= Y + 29; y++) for (let x = X - 29; x <= X + 29; x++) { // the counterweight, always opposite the ring
    const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy); if (d > 28.4 || d < 8) continue; const face = -(dx * hx + dy * hy) / d, side = Math.abs(dx * -hy + dy * hx); if (face < 0 || (d > 17 ? face < 0.42 : side > 9)) continue;
    const edge = d > 27.2 || (d > 17 && face < 0.48); c.set(x, y, edge ? P.titan[0] : tone(P.titan, 4.6 - (dx * 0.52 + dy * 0.6) / d * 2.4 + (Math.abs(d - 22.5) < 0.6 ? -2 : 0) + (d > 25.4 ? 1.6 : 0), x, y));
  }
  for (let k = 0; k < N; k++) if (list.includes(k)) { const { pin, s } = rods[k], end = AXES[k].at(s); rod(c, pin, end, 3, P.titan); rod(c, [lerp(pin[0], end[0], 0.2), lerp(pin[1], end[1], 0.2)], [lerp(pin[0], end[0], 0.74), lerp(pin[1], end[1], 0.74)], 0.9, P.carbon, { outline: false }); }
  for (let y = Math.floor(E[1] - 19); y <= E[1] + 19; y++) for (let x = Math.floor(E[0] - 19); x <= E[0] + 19; x++) { // the ring that carries the rods
    const dx = x + 0.5 - E[0], dy = y + 0.5 - E[1], d = Math.hypot(dx, dy), light = -(dx * 0.52 + dy * 0.6) / (d || 1); if (d > 18.6) continue; if (d > 17.8) { c.set(x, y, P.chrome[0]); continue; }
    if (d > 11.4) c.set(x, y, tone(P.titan, 7.4 + light * (d > 14.6 ? 3.4 : -2.6) + (Math.abs(d - 14.6) < 1.4 ? 1 : 0), x, y)); else if (d > 10.6) c.set(x, y, P.titan[0]); else c.set(x, y, tone(P.armor, 5 - light * 2.4, x, y));
  }
  for (let k = 0; k < N; k++) { const { pin } = rods[k]; if (list.includes(k)) { sphere(c, pin[0], pin[1], 3.1, P.chrome); c.set(pin[0], pin[1], INK); } else { c.set(pin[0], pin[1], P.titan[0]); c.set(pin[0] + 1, pin[1], P.titan[0]); } }
}
function pistons(c, { rods }, t, n) {
  const go = n >= 24, lit = n >= 23;
  for (const k of fitted(n)) {
    const { at } = AXES[k], { pin, s: sp } = rods[k], { fire, inlet, outlet } = beat(k, t, go), crown = sp + 5.5, glow = go ? 0.48 + 0.52 * fire : 0.3, end = at(sp);
    around(k, 41, 70, BORE - 0.2, (s, o, x, y) => {
      if (s > domeAt(o)) return;
      if (s > crown) { if (lit) { const depth = 1 - (s - crown) / 26, w = Math.sin(o * 0.9 + s * 0.5 + t * TAU * 2 + k) * 0.7; c.blend(x, y, tone(P.cyan, 3 + 9.4 * glow + w - Math.abs(o) * 0.32 * (1 - fire) + depth, x, y), clamp(0.24 + glow * 0.95)); } return; }
      if (s < sp - 5.5) return; const u = o / BORE, v = 1.4 + roundLight(k, u) * 10.6, groove = Math.abs(s - crown + 2.4) < 0.55 || Math.abs(s - crown + 4.4) < 0.55;
      c.set(x, y, s > crown - 1 ? tone(lit ? P.cyan : P.chrome, lit ? 7 + 5 * glow : 11, x, y) : groove ? P.chrome[0] : s < sp - 4.6 ? P.titan[1] : tone(P.chrome, v, x, y));
    });
    rod(c, [lerp(pin[0], end[0], 0.45), lerp(pin[1], end[1], 0.45)], end, 3, P.titan); rod(c, [lerp(pin[0], end[0], 0.42), lerp(pin[1], end[1], 0.42)], [lerp(pin[0], end[0], 0.76), lerp(pin[1], end[1], 0.76)], 0.9, P.carbon, { outline: false });
    sphere(c, end[0], end[1], 3.3, P.chrome); c.set(end[0], end[1], INK);
    for (const [o, lift] of [[-4.3, inlet], [4.3, outlet]]) { const s = 66.6 - lift * 4; for (let q = s; q < 69.5; q += 0.7) { const [x, y] = at(q, o); c.set(x - 0.5, y - 0.5, P.chrome[8]); } for (let q = -2.6; q <= 2.6; q += 0.6) { const [x, y] = at(s, o + q); c.set(x - 0.5, y - 0.5, P.chrome[11]); const [x2, y2] = at(s + 1, o + q); c.set(x2 - 0.5, y2 - 0.5, P.chrome[4]); } } // the two valves
  }
}
const rockers = (c, t, n) => { for (const k of fitted(n)) { const { at } = AXES[k], { inlet, outlet } = beat(k, t, n >= 24); for (const [o, lift] of [[-1, inlet], [1, outlet]]) { rod(c, at(82 + lift * 2.4, o * 11.6), at(82.6 - lift * 2.4, o * 4.6), 1.7, P.chrome); const [x, y] = at(82.3, o * 8); sphere(c, x, y, 2.1, P.titan); } } }; // the rocker arms that push the valves open

const HEAT = shades('#180a10', '#54241c', '#9a4a22', '#d27c34', '#f0b05c', '#ffe2ae', '#ffffff'), TINTS = Array.from({ length: 7 }, (_, i) => between(P.chrome, HEAT, i / 6)), PIPE = 72.5, PIPE_R = 4.8;
function pipes(c) { // the exhaust ring, drawn like a round tube, with collars next to every head
  const paint = (x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy), q = (d - PIPE) / PIPE_R; const f = turn(Math.atan2(dy, dx) / TAU + 0.25) * N, near = Math.abs(f - Math.round(f)), colors = TINTS[Math.round(6 * clamp((0.5 - near) * 3.4 - 0.1))]; if (Math.abs(q) > 1) return; const z = Math.sqrt(Math.max(0, 1 - q * q)), side = -(dx * 0.52 + dy * 0.6) / d; c.set(x, y, tone(colors, 0.8 + clamp(side * q + 0.62 * z) * 11, x, y)); };
  O(X, Y, PIPE + PIPE_R + 1).minus(O(X, Y, PIPE - PIPE_R - 1)).each((x, y) => c.set(x, y, HEAT[0])); O(X, Y, PIPE + PIPE_R).minus(O(X, Y, PIPE - PIPE_R)).each(paint);
  for (let k = 0; k < N; k++) for (const o of [-0.29, 0.29]) rod(c, spot(ang(k + o), PIPE - PIPE_R - 0.6), spot(ang(k + o), PIPE + PIPE_R + 0.6), 1.9, P.titan);
}
const GLOW = []; O(X, Y, PIPE + 3).minus(O(X, Y, PIPE - 3)).each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y; if (!COVERED.some((m) => m.has(x, y))) GLOW.push([x, y, turn(Math.atan2(dy, dx) / TAU + 0.25) * N, 1 - Math.abs(Math.hypot(dx, dy) - PIPE) / 3.4]); });
const STACKS = [[[190, 152], [210, 142], [232, 135], [262, 128]], [[196, 169], [216, 164], [238, 159], [270, 153]], [[194, 187], [214, 186], [236, 184], [267, 179]]], STACK_WAY = -0.2;
function stack(c, p) { // an open exhaust pipe that leaves over the outer hip bone, clear of the muscles
  const g = track(p), m = T(p, (s) => 3 + s * 1.1), { lit } = relief(m, 4); m.grow(1).minus(m).each((x, y) => c.set(x, y, HEAT[0])); m.each((x, y) => { const s = clamp((x - p[0][0]) / (p[3][0] - p[0][0])); c.set(x, y, tone(TINTS[Math.round(6 * clamp(Math.abs(s - 0.42) * 3 - 0.35))], 0.8 + lit[y * FW + x] * 11, x, y)); });
  for (const s of [0.42, 0.72, 0.97]) { const [x, y, a] = g.at(s), w = s > 0.9 ? 4.8 : 4.4; rod(c, [x - Math.sin(a) * w, y + Math.cos(a) * w], [x + Math.sin(a) * w, y - Math.cos(a) * w], s > 0.9 ? 2 : 1.5, P.titan); }
}

const WAY = ang(2.5), [WX, WY] = [Math.cos(WAY), Math.sin(WAY)], HIP_GEAR = spot(WAY, 101), GEAR_R = 15;
function shaftHouse(c) { // carries the shaft and the gear on the thigh bone
  const [gx, gy] = HIP_GEAR; plate(c, join(L([gx, gy], [206, 246], 13, 9), O(gx, gy, 19.5)), { colors: P.armor, bevel: 4, engrave: 0, size: 2.4, screws: [[203, 250], [210, 238], [216, 251], ...[0.05, 0.3, 0.55, 0.8].map((a) => [gx + Math.cos(a * TAU) * 17.2, gy + Math.sin(a * TAU) * 17.2])] });
  O(gx, gy, GEAR_R + 0.6).each((x, y) => c.set(x, y, P.carbon[1])); O(gx, gy, GEAR_R + 0.6).edge().each((x, y) => c.set(x, y, P.armor[1]));
}
function cog(c, x0, y0, r, teeth, a0, holes, lit = 0) { // like gear() in the kit, with as many holes as I want, so that every loop closes
  for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) - a0) / TAU, w = turn(a * teeth), tip = w > 0.2 && w < 0.7 ? r : r - Math.max(2.2, r * 0.18); if (d > tip + 0.9) continue; if (d > tip) { c.set(x, y, P.titan[0]); continue; }
    const h = holes ? turn(a * holes) : 0; if (holes && d > r * 0.36 && d < r * 0.66 && h > 0.2 && h < 0.8) { c.set(x, y, lit ? P.cyan[Math.round(5 + 3 * lit)] : P.carbon[1]); continue; }
    c.set(x, y, tone(P.titan, 6.8 - (dx * 0.5 + dy * 0.6) / r * 5 + (d > tip - 1.4 ? 2 : 0) - (Math.abs(d - r * 0.72) < 0.7 ? 2 : 0), x, y));
  }
  sphere(c, x0, y0, r * 0.27, P.titan); screw(c, x0, y0, Math.max(1.5, r * 0.13));
}
// The drive shaft seen from the side. A cone with teeth takes its power from the toothed ring, a second one hands it to the gear on the thigh. drive = how many teeth went by.
function driveShaft(c, drive, power) {
  const lean = WY * 0.52 - WX * 0.6, x0 = Math.floor(X + 24), y0 = Math.floor(Y + 14), s1 = 91;
  for (let y = y0; y < HIP_GEAR[1] + 6; y++) for (let x = x0; x < HIP_GEAR[0] + 6; x++) {
    const dx = x + 0.5 - X, dy = y + 0.5 - Y, s = dx * WX + dy * WY, o = -dx * WY + dy * WX, q = Math.abs(o); if (s < 44 || s > s1) continue;
    const cone = s < 53 ? 6.4 + (s - 44) * 0.24 : s > 82 ? 8.6 - (s - 82) * 0.24 : 0, sleeve = (s > 55 && s < 60) || (s > 75 && s < 80), r = cone || (sleeve ? 7.4 : 4.4); if (q > r + 0.9) continue; if (q > r) { c.set(x, y, INK); continue; }
    const u = o / r, v = 0.8 + clamp(lean * u + 0.62 * Math.sqrt(1 - u * u)) * 11, front = Math.asin(u) / TAU;
    if (cone) { const f = turn(front * 12 + drive); c.set(x, y, tone(P.titan, v + (f < 0.45 ? -4.4 : 1.6), x, y)); }
    else if (sleeve) c.set(x, y, tone(P.armor, v + (Math.abs(s % 5) < 0.8 ? -2 : 1), x, y)); else { const f = turn(front * 2 + s / 11 + drive / 6); c.set(x, y, f < 0.36 ? (power ? tone(P.cyan, 5 + v * 0.6, x, y) : P.chrome[2]) : tone(P.chrome, v, x, y)); }
  }
}
const FEEDS = AXES.map(({ at }) => [at(39, -12.4), at(55, -12), at(71, -11.4)]);
const NAKED = new Mask(FW, FH).map((i) => ![MIDDLE, UPPER, LOWER].some((def) => fanMap(def).mask.d[i])); // where no big muscle covers the vessels
const RIM = new Mask(FW, FH).map((i) => !openings(24).d[i]), CASE_LINE = track(Array.from({ length: 33 }, (_, i) => spot((i / 32) * TAU, 38.4)));
const POWER_LINES = [...[0.2, 0.5, 0.8].map((u) => [0.1, 0.3, 0.55, 0.8].map((s) => fanMap(LOWER).point(u, s))), ...[0.25, 0.7].map((u) => [0.1, 0.35, 0.6, 0.84].map((s) => fanMap(UPPER).point(u, s))), ...[0.3, 0.55, 0.8].map((u) => [0.16, 0.4, 0.62, 0.84].map((s) => fanMap(MIDDLE).point(u, s)))].map(track);
const HARD = new Mask(FW, FH); // where the engine covers the muscles, so the light in them passes behind it
O(X, Y, 58).each((x, y) => HARD.add(x, y)); for (const m of COVERED) m.each((x, y) => HARD.add(x, y)); O(...HIP_GEAR, 20).each((x, y) => HARD.add(x, y)); O(X, Y, 78).minus(O(X, Y, 67)).each((x, y) => HARD.add(x, y));
const behind = new Mask(FW, FH).map((i) => !HARD.has(X + ((i % FW) - X) * 2, Y + (((i / FW) | 0) - Y) * 2));
const OUTSIDE = []; { const s = skin(0, 0); for (let y = 0; y < FH; y++) for (let x = 190; x < FW; x++) if (!s.has(x, y)) OUTSIDE.push([y * FW + x, Math.hypot(x - X, y - Y), x, y]); }
const BESIDE = new Mask(FW, FH).map((i) => Math.hypot((i % FW) + 0.5 - X, ((i / FW) | 0) + 0.5 - Y) > 30), OUTER_TRACK = track(OUTER);

export const { draw, focus, surface } = section({
  id: 'glutes', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => x > 120 && y > 0 && y < 290,

  still(c, k) {
    const n = k.level, on = (m) => n >= m, weak = k.weak, soften = { weak };
    BELOW.forEach((def, i) => (on(16) ? stamp(c, once(`below-${i}`, (s) => woven(s, def, i + 1))) : muscle(c, def, { weak, seed: 40 + i, colors: i < 2 ? DEEP : P.muscle })));
    // Bones and their plates. What lies under the muscles is kept, so it can shine through them.
    const metal = new Canvas(FW, FH), wing = once('wing', pelvis), leg = once('thigh', thigh), back = once('back', tailbone);
    const put = (list, from, layer) => list.forEach((make, i) => { if (on(from + i)) stamp(layer, once(`${from + i}`, make)); });
    put(METAL.wing, 3, metal); const legMetal = new Canvas(FW, FH); put(METAL.thigh, 7, legMetal);
    stamp(c, wing); stamp(c, metal); stamp(c, leg); stamp(c, legMetal); stamp(c, on(6) ? once('dome', dome) : once('ball', ball)); stamp(metal, legMetal); if (on(6)) O(X, Y, 34).each((x, y) => metal.set(x, y, 0));
    const hidden = new Canvas(FW, FH); stamp(hidden, wing); stamp(hidden, leg); O(X, Y, 34).each((x, y) => hidden.set(x, y, 0));
    // The deep layer: small turners, vessels, the sciatic nerve and the pear-shaped muscle it comes out under.
    const deep = sheet((s) => {
      const flesh = (def, i) => (on(16) ? woven(s, def, i) : muscle(s, def, { ...soften, seed: 50 + i, colors: DEEP }));
      flesh(SMALL[2], 3); flesh(SMALL[0], 1); flesh(SMALL[1], 2); band(s, INNER_CORD, 3.6, { seed: 8, flare: 0.1 });
    });
    veil(c, deep, hidden, metal);
    vessel(c, SIDE_ARTERY.points, 1.5, P.blood); vessel(c, HIGH_VEIN.points, 2, P.vein); vessel(c, HIGH_ARTERY.points, 1.9, P.blood); vessel(c, LOW_VEIN.points, 1.9, P.vein); vessel(c, LOW_ARTERY.points, 1.8, P.blood);
    vessel(c, TWIG.points, 1.1, P.nerve); sciatic(c, 1);
    veil(c, sheet((s) => (on(16) ? woven(s, PEAR, 4) : muscle(s, PEAR, { ...soften, seed: 54, colors: DEEP }))), hidden, metal);
    band(c, SPINE_CORD, 5, { seed: 9 }); band(c, SIT_CORD, 6.4, { seed: 10, flare: 0.8 }); band(c, TOP_CORD, 4, { seed: 11 });
    stamp(c, back); put(METAL.sacrum, 1, c);
    if (!on(1)) SHORT_CORDS.forEach((p, i) => band(c, p, 3.6, { seed: 12 + i })); if (!on(2)) band(c, LONG_CORD, 3.4, { seed: 16 });
    // The three glute muscles, torn at first, carbon fiber later.
    const layer = (def, at, i, inside) => veil(c, on(at) ? once(`carbon-${i}`, (s) => woven(s, def, i + 1)) : sheet((s) => muscle(s, def, { ...soften, progress: k.knit(i), seed: 21 + i })), hidden, metal, inside, on(at) ? 0.84 : 0.6, on(5) && !on(13)); // the plate on the sit bone shines through as well
    layer(MIDDLE, 9, 0, MIDDLE_AREA); layer(UPPER, 11, 1); layer(LOWER, 13, 2);
    sciatic(c, 0.22); // the nerve shines through the big glute
    LATE.forEach((l, i) => knot(c, l, 1 - k.heal(19 + i)));
    if (on(15)) { cable(c, [[240, 170], [243, 196], [242, 238], [237, 292]], 5.4); cable(c, [[237, 284], [235, 316]], 5.4, { ends: false }); } else band(c, OUTER, OUTER_R, { progress: k.knit(3), tear: 0.5, seed: 24, flare: 0.15 });
    ANCHORS.forEach((make, i) => { if (on(10 + i * 2)) stamp(c, once(`anchor-${i}`, make)); });
    if (!on(17)) return; for (let y = Y - 48; y <= Y + 48; y++) for (let x = X - 48; x <= X + 48; x++) { const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y); if (d < 48) c.blend(x, y, INK, 0.5 * clamp((48 - d) / 14)); } // the shadow of the engine
    const e = (k.engine = new Canvas(FW, FH)); stamp(e, once('mount', mount)); if (on(18)) stamp(e, once('case', engineCase)); if (on(21)) stamp(e, once('pipes', pipes)); if (on(22)) stamp(e, once('house', shaftHouse));
    for (const i of fitted(n)) stamp(e, once(`cylinder-${i}`, (s) => cylinder(s, i))); if (on(18)) { stamp(e, once('rim', engineRim)); doors(e, n); }
    shrink(c, e);
  },
  front(c, k) { if (k.level >= 21) for (const p of STACKS) stack(c, p); },

  moving(c, k, t) {
    const n = k.level, on = (m) => n >= m, go = on(24), speed = go ? 2 : 1, well = 1 - Math.max(1 - k.heal(1), 1 - k.heal(3)) * 0.4;
    const seen = clipped(c, NAKED); if (!on(17)) { flow(seen, LOW_ARTERY, t, { gap: 14, size: 2, trips: 2, k: 0.9 * well }); flow(seen, HIGH_ARTERY, t, { gap: 14, size: 2, trips: 2, k: 0.9 * well }); flow(seen, LOW_VEIN, 1 - t, { gap: 16, size: 2, trips: 2, k: 0.55, colors: P.vein }); } flow(seen, SIDE_ARTERY, t, { gap: 16, size: 2, trips: 2, k: 0.8 });
    const nerve = on(17) ? clipped(c, on(18) ? behind : BESIDE) : c; spark(nerve, SCIATIC, t, { color: P.nerve[10], k: 0.35 + 0.6 * k.heal(22), r: 2, long: 0.2 }); if (k.heal(22) > 0) spark(nerve, SCIATIC, turn(t + 0.5), { color: P.nerve[10], k: 0.8 * k.heal(22), r: 1, long: 0.14 });
    if (on(1)) { // two gears in the sacrum, and from step 26 a rod on the second one that moves a slider
      const a = t * TAU, { b, r, pin, slide } = GEARS, px = b[0] + Math.cos(a + 1) * pin, py = b[1] + Math.sin(a + 1) * pin; cog(c, ...GEARS.a, r, 10, -a, 0); cog(c, ...b, r, 10, a + Math.PI / 10, 0);
      if (on(2)) { const end = [slide[0], py + Math.sqrt(46 ** 2 - (px - slide[0]) ** 2)]; rod(c, [px, py], end, 1.7, P.chrome); rod(c, [end[0] - 3.2, end[1]], [end[0] + 3.2, end[1]], 3, P.titan); } sphere(c, px, py, 2.6, P.chrome);
    }
    if (on(4)) { piston(c, [60, 62], [97, 50], { r: 5, out: wave(t), lit: on(23) ? 1 : 0, t }); }
    if (on(6) && !on(18)) rolling(c, t);
    if (on(8)) { cog(c, 207, 281, 10.4, 10, (t * speed / 10) * TAU * 5, 0); cog(c, 207, 302, 10.4, 10, -(t * speed / 10) * TAU * 5 + Math.PI / 10, 0); }
    PULLS.forEach((list, i) => { if (on(10 + i * 2)) list.forEach(([a, b], j) => piston(c, a, b, { r: 3.8, out: wave(t + i * 0.3 + j * 0.2), lit: on(23) ? 1 : 0, t })); });
    if (on(15)) { const [a, b] = [[242.6, 246], [240.8, 268]]; rod(c, a, b, 7, P.titan); for (let j = 0; j < 6; j++) { const w = turn(j / 6 + t * speed / 6) - 0.5, o = Math.sin(w * Math.PI) * 6; for (let s = 0.08; s <= 0.92; s += 0.04) c.blend(lerp(a[0], b[0], s) + o, lerp(a[1], b[1], s), P.titan[1], 0.8 * Math.cos(w * Math.PI)); } rod(c, [a[0] - 6, a[1]], [a[0] + 6, a[1]], 2, P.armor); rod(c, [b[0] - 6, b[1]], [b[0] + 6, b[1]], 2, P.armor); } // the nut that keeps the cable tight
    if (on(23)) { const s = clipped(c, behind); energy(s, OUTER_TRACK, t, { k: go ? 1 : 0.6, wide: go ? 2 : 1, pulses: 2 }); POWER_LINES.forEach((p, i) => energy(s, p, turn(t + i * 0.13), { k: go ? 0.95 : 0.5, wide: go ? 2 : 1, pulses: 1 })); }
    if (!on(18)) return; const big = c; c = new Canvas(FW, FH); c.data.set(k.engine.data);
    const th = ang(0) + t * speed * TAU, state = kin(th), drive = t * speed * 6, inside = clipped(c, openings(n)); // six teeth of the big ring go by in every turn of the crank
    toothedRing(c, n, drive / TEETH); crank(inside, state, th, n); pistons(inside, state, t, n); if (on(23)) halo(inside, X, Y, 32, P.cyan[7], go ? 0.34 : 0.24); core(c, t, on(23));
    if (on(22)) { driveShaft(c, drive, on(23)); cog(c, ...HIP_GEAR, GEAR_R, 12, -(drive / 12) * TAU, 6, on(23) ? 1 : 0); }
    if (on(23)) { energy(clipped(c, RIM), CASE_LINE, t, { k: go ? 1 : 0.55, wide: go ? 2 : 1, pulses: 7 }); }
    if (on(23)) for (const p of FEEDS) coolant(c, p, 1.6, t, { trips: speed });
    rockers(c, t, n);
    if (go) {
      const out = AXES.map((_, i) => beat(i, t, true)); for (const [x, y, a, near] of GLOW) { const i = Math.floor(a) % N, f = a - Math.floor(a), v = Math.max(out[i].outlet * (1 - f), out[(i + 1) % N].outlet * f) * near; c.blend(x, y, mix(P.copper[9], P.gold[11], v), (0.4 + 0.6 * v) * near); }
    }
    if (on(23)) halo(big, X, Y, 58, P.cyan[6], go ? 0.4 : 0.22); shrink(big, c);
    if (go) for (let i = 0; i < N; i++) { const { fire } = beat(i, t, true); if (fire > 0.06) halo(big, ...small(AXES[i].at(66)), 14, P.cyan[8], 0.7 * fire); }
  },
  over(c, k, t) {
    if (k.level < 24) return;
    for (const [i, d, x, y] of OUTSIDE) { const v = wave(d / 38 - t) ** 3 * clamp((230 - d) / 70), a = Math.round((v + ((x + y) & 1 ? 0.06 : -0.06)) * 6) / 6; if (a > 0.1 && c.data[i] < 0) c.data[i] = mix(FILM, P.cyan[6], 0.5 * a); } // waves of power on the dark film
    STACKS.forEach((p, i) => { const [x, y] = p.at(-1), u = Math.cos(STACK_WAY), v = Math.sin(STACK_WAY); jet(c, x + u, y + v, STACK_WAY, 5.6, 26, t + i / 3); });
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    BELOW.forEach((def, i) => flesh(def, 40 + i));
    solid(c, SPINE, m.bone, { round: 11 }); flesh(BACK, 60); solid(c, WING, m.bone, { round: 14 }); solid(c, THIGH, m.bone, { round: 14 }); solid(c, SACRUM, m.bone, { round: 16 }); TAIL.forEach((q) => solid(c, q, m.bone, { round: 7 }));
    const top = new Canvas(FW, FH); muscle(top, MIDDLE, { colors: m.colors, cord: m.cord, seed: 21 }); MIDDLE_AREA.each((x, y) => { const v = top.get(x, y); if (v >= 0) c.set(x, y, v); });
    flesh(WHOLE, 23); band(c, OUTER, OUTER_R + 1, { colors: m.cord, seed: 24, flare: 0.15 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 15) { const def = [MIDDLE, UPPER, LOWER][Math.floor((Math.ceil(step) - 7) / 3)]; return { kind: 'knit', points: [0.12, 0.36, 0.64, 0.88].map((u) => fanMap(def).point(u, def.tear)) }; }
    if (step <= 18) return { kind: 'knit', points: [0.42, 0.5, 0.58].map((s) => OUTER_TRACK.at(s).slice(0, 2)) };
    if (step <= 22) { const l = LATE[Math.ceil(step) - 19]; return { kind: 'move', points: [[l.x, l.y]] }; }
    if (step <= 23) return { kind: 'free', points: [[60, 18], [150, 14]] };
    if (step <= 24) return { kind: 'color', points: [[150, 70], [150, 118], [120, 238]] };
    return { kind: 'power', points: PLACES[Math.min(23, Math.ceil(step) - 25)] };
  },
});

function sciatic(c, alpha) { // the thickest nerve of the body: a flat bundle of fibers
  const p = SCIATIC.points, side = (o) => Array.from({ length: 24 }, (_, i) => SCIATIC.at(i / 23, o).slice(0, 2)); vessel(c, p, 4, P.nerve, alpha);
  for (const o of [-2, 0, 2]) { const g = track(side(o)); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); c.blend(x, y, o ? P.nerve[3] : P.nerve[11], (o ? 0.6 : 0.5) * alpha); } }
}
// The muscle picture, which the scan sweep starts from: the big glute in one piece, and the back muscle above the sacrum.
const WHOLE = { a: UPPER.a, b: LOWER.b, tendon: 0.86, root: 0.05, strands: 19 }, BACK = { a: [[-16, -30], [-14, 20], [-10, 90]], b: [[62, -30], [50, 20], [22, 92]], tendon: 0.7, strands: 7 };
const PLACES = [ // where every titanium step happens
  [[36, 80]], [[30, 150], [16, 222]], [[160, 18], [110, 40]], [[110, 104], [180, 100]], [[124, 240]], [HUB], [[226, 176]], [[208, 262]],
  [[190, 80]], [[128, 38], [164, 24], [204, 34]], [[150, 118]], [[90, 86], [236, 198]], [[120, 238]], [[40, 190], [218, 248]], [OUTER[1], OUTER[2]], [[110, 288], [146, 288]],
  LEGS.map(small), [HUB], [2, 3, 4, 5].map((k) => small(spot(ang(k), 62))), [6, 0, 1].map((k) => small(spot(ang(k), 62))),
  [small(spot(ang(0.5), PIPE)), small(spot(ang(3.5), PIPE)), [250, 156]], [small(spot(WAY, 70)), small(HIP_GEAR)], [HUB, [150, 100], [90, 235]], [HUB, [160, 60], [110, 110], [90, 235], [170, 250]],
];
