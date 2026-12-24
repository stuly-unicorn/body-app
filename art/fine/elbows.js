// The right elbow from the front, palm forward, in fine detail: upper arm at the top, thumb side on the left. Same anatomy as ../elbows.js, twice as fine.
import { FW, FH, P, TAU, Mask, Canvas, FILM, INK, up, B, L, O, T, join, slab, lerp, clamp, noise, turn, wave, mix, tone, between, sheet, stamp, clipped, track, relief, solid, bone, cartilage, muscle, fanMap, band, vessel, flow, spark, crack, glint, halo, rod, sphere, plate, carbon, screw, cable, spring, reactor, coolant, energy, armor, gear, section } from './kit.js';

const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };

// ---- anatomy ------------------------------------------------------------------------------

const ARM = [[41, -20], [40, 14], [36, 40], [28, 62], [22, 84], [21, 108], [25, 134], [31, 172], [106, 172], [114, 134], [121, 108], [122, 86], [117, 66], [110, 42], [108, 14], [108, -20]];
const PUFF = { 2: [30, 40], 3: [16, 60], 4: [11, 84], 5: [14, 110], 10: [128, 110], 11: [133, 86], 12: [129, 62], 13: [118, 40] };
const skin = (a, b) => B(up(ARM.map(([x, y], i) => { const to = PUFF[i], k = i < 8 ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

const HUMERUS = B([[132, -40], [166, -40], [165, 10], [167, 48], [174, 76], [187, 97], [203, 109], [215, 115], [221, 125], [218, 136], [208, 142], [198, 148], [192, 160], [150, 162], [104, 160], [97, 150], [89, 143], [86, 132], [92, 121], [102, 108], [112, 90], [122, 70], [130, 46], [132, 10]]);
const BALL = O(121.5, 158, 20.5, 19.5); // the round outer end, which the outer forearm bone turns on
const SPOOL = { y: 160, x0: 144, x1: 196, r: (x) => 14.4 - 3.6 * Math.exp(-(((x - 163) / 8) ** 2)) + 3.4 * clamp((x - 170) / 20) - 9 * clamp((x - 190) / 6) ** 2 - 5 * clamp((148 - x) / 4) ** 2 }; // the grooved inner end, which the elbow bone wraps around
const TROCHLEA = (() => { const m = new Mask(FW, FH); for (let x = SPOOL.x0; x < SPOOL.x1; x++) for (let y = 130; y < 190; y++) if (Math.abs(y + 0.5 - SPOOL.y) < SPOOL.r(x)) m.add(x, y); return m; })();
const FOSSA = B([[156, 118], [166, 113], [178, 117], [184, 127], [178, 137], [166, 140], [156, 136], [152, 127]]), DENT = B([[114, 122], [124, 118], [134, 122], [134, 131], [124, 134], [114, 131]]); // hollows that make room when the arm bends
const OLECRANON = B([[158, 110], [168, 103], [180, 106], [188, 118], [188, 140], [184, 166], [150, 166], [150, 140], [152, 122]]); // the tip of the elbow, behind the upper arm bone
const RADIUS = join(B([[106, 202], [129, 202], [128, 216], [133, 225], [141, 235], [140, 247], [130, 257], [123, 276], [115, 344], [82, 344], [92, 278], [100, 254], [103, 236], [107, 220]]));
const HEAD = B([[94, 187], [98, 182], [108, 184], [121, 186], [133, 184], [139, 182], [142, 188], [141, 199], [135, 206], [121, 208], [101, 207], [95, 199]]);
const ULNA = B([[144, 187], [148, 180], [155, 180], [163, 177], [172, 180], [183, 184], [193, 185], [201, 181], [206, 186], [203, 199], [196, 214], [189, 238], [184, 268], [178, 344], [148, 344], [153, 268], [151, 240], [147, 218], [143, 204]]);
const LINING = [T([[104, 167], [112, 176], [122, 179], [132, 176], [140, 168]], 1.5), T([[97, 183.6], [108, 185.6], [121, 187.6], [134, 185.6], [140, 183.6]], 1.6), T([[147, 182], [155, 181.4], [163, 178.6], [172, 181.4], [183, 185.4], [193, 186.4], [202, 183]], 1.7), T([[143.4, 188], [143.6, 196], [144.6, 203]], 1.2)]; // smooth ends that glide

const TRICEPS = [ // behind the bone, on its way to the tip of the elbow
  { a: [[84, -40], [83, 16], [85, 50], [96, 86], [122, 114], [152, 126]], b: [[124, -40], [126, 20], [126, 50], [134, 78], [150, 100], [168, 112]], tendon: 0.66, strands: 5 },
  { a: [[176, -40], [178, 20], [180, 56], [178, 88], [170, 112], [160, 124]], b: [[214, -40], [213, 20], [212, 60], [204, 92], [192, 112], [172, 128]], tendon: 0.72, strands: 4 },
];
const DEEP = { a: [[139, 250], [128, 276], [121, 304], [116, 344]], b: [[149, 238], [152, 270], [151, 304], [148, 344]], root: 0.1, strands: 4 }; // between the two forearm bones
const BICEPS = { a: [[158, -40], [156, 10], [157, 44], [161, 74], [162, 102], [156, 138], [148, 176], [140, 210], [133, 240]], b: [[198, -40], [199, 10], [196, 44], [186, 74], [175, 102], [167, 138], [159, 176], [151, 212], [142, 246]], tear: 0.64, tendon: 0.47, strands: 6 };
const THUMB = { a: [[119, 62], [97, 80], [70, 116], [52, 166], [50, 214], [57, 262], [72, 344]], b: [[106, 98], [95, 114], [80, 138], [73, 172], [71, 214], [74, 262], [84, 344]], root: 0.09, strands: 4 }; // long muscle on the thumb side
const OUTER = { a: [[82, 130], [77, 154], [73, 186], [73, 222], [77, 262], [88, 344]], b: [[95, 142], [92, 160], [90, 186], [93, 222], [94, 262], [101, 344]], tear: 0.24, root: 0.34, strands: 3 };
const INNER = [
  { a: [[208, 137], [212, 160], [208, 192], [203, 224], [196, 266], [184, 344]], b: [[217, 139], [224, 160], [224, 192], [220, 224], [212, 266], [199, 344]], tear: 0.23, root: 0.33, strands: 3 },
  { a: [[216, 138], [226, 160], [226, 192], [222, 224], [214, 266], [201, 344]], b: [[223, 128], [238, 158], [241, 192], [238, 224], [228, 266], [213, 344]], tear: 0.25, root: 0.35, strands: 3 },
];
const LIGAMENT = [[203, 145], [202, 166], [200, 190]], SIDE = [[97, 145], [98, 168], [97, 194]], RING = [[93, 194], [103, 202], [120, 205], [136, 202], [148, 194]]; // inner side, outer side, and the ring that holds the round head

const ARTERY = track([[203, -8], [203, 40], [197, 78], [185, 108], [177, 138], [171, 168], [164, 194], [158, 214], [148, 238], [135, 264], [120, 290], [110, 314]]), ULNAR = track([[159, 209], [167, 230], [179, 256], [186, 284], [186, 314]]);
const VEIN = track([[208, -8], [208, 42], [202, 80], [190, 110], [182, 140], [176, 170], [169, 196], [167, 212], [176, 236], [187, 262], [192, 286], [192, 314]]), NERVE = track([[211, 20], [213, 56], [213, 90], [212, 118], [210, 138], [207, 156], [207, 180], [203, 206], [198, 234], [195, 262], [190, 314]]);
const LOAD = [[[138, 20], [137, 60], [126, 96], [116, 130], [112, 158]], [[144, 30], [143, 70], [136, 104], [128, 136], [128, 160]], [[156, 30], [158, 66], [168, 96], [190, 116], [210, 124]], [[152, 40], [152, 84], [146, 116], [154, 142]], [[100, 134], [120, 142], [146, 142], [176, 146]], [[156, 190], [160, 214], [164, 250], [164, 300]], [[196, 192], [184, 216], [176, 250], [172, 300]], [[112, 212], [116, 232], [112, 260], [102, 300]], [[124, 212], [126, 234], [118, 262], [108, 300]]].map(track);

const CRACKS = [[[182, 99], [190, 103], [192, 111], [200, 116], [202, 125], [210, 130]], [[99, 126], [107, 131], [106, 139], [115, 145], [113, 154], [121, 163]], [[105, 213], [113, 218], [111, 226], [121, 231], [119, 239], [127, 243]], [[176, 190], [184, 196], [181, 205], [189, 211], [184, 220], [188, 228]]], GOLD = CRACKS.map(track);
const SORE = [
  { kind: 'heat', x: 76, y: 132, r: 36 }, { kind: 'bruise', x: 200, y: 68, rx: 26, ry: 34 }, { kind: 'heat', x: 220, y: 152, r: 36 },
  { kind: 'bruise', x: 76, y: 236, rx: 28, ry: 38 }, { kind: 'swell', x: 48, y: 176, r: 40 }, { kind: 'swell', x: 244, y: 184, r: 40 },
];
const WRAPS = [[[36, 13], [111, 16], 24], [[8, 19], [140, 24], 24], [[8, 26], [140, 31], 23], [[8, 128], [142, 121], 23], [[8, 135], [142, 128], 24], [[8, 142], [142, 135], 24]].map(([a, b, off]) => [...up([a, b]), off]);

// ---- bones ----------------------------------------------------------------------------------

const GLIDE = between(P.bone, P.cartilage, 0.24); // bone under a smooth, wet lining
function spool(c, colors, metal = false) { // a grooved roller, lit like a round bar. In bone it grows out of the arm without an edge
  const { y: y0, r } = SPOOL; TROCHLEA.grow(1).minus(TROCHLEA).each((x, y) => { if (y > y0 - 2 || metal) c.blend(x, y, colors[0], 0.85); });
  TROCHLEA.each((x, y) => {
    const R = r(x), f = (y + 0.5 - y0) / R, slope = clamp((r(x + 1) - r(x - 1)) / 2, -0.7, 0.45), light = clamp(-f * 0.5 + slope * 0.46 + 0.6 * Math.sqrt(1 - f * f)); let v = 1.6 + light * 10.6 - (x > 190 ? 1.6 : 0);
    if (metal && (x - 144) % 8 === 0) v -= 3.4; else if (metal && (x - 144) % 8 === 1) v += 1.6; if (metal && y - y0 < -R + 3) v -= 1; c.blend(x, y, tone(colors, v, x, y), metal ? 1 : clamp((y - y0 + 13) / 13));
  });
}
function ball(c) { // the round end melts into the bone above it
  const [x0, y0, r] = [121.5, 158, 20]; BALL.grow(1).minus(BALL).each((x, y) => { if (y > y0) c.blend(x, y, P.bone[0], 0.85); });
  BALL.each((x, y) => { const dx = (x + 0.5 - x0) / r, dy = (y + 0.5 - y0) / r, z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)); c.blend(x, y, tone(GLIDE, 3.2 + (-dx * 0.42 - dy * 0.5 + z * 0.62) * 8.4, x, y), clamp((y - y0 + 17) / 15)); });
  for (let a = 0.16; a < 0.9; a += 0.01) { const x = x0 + Math.cos(a * Math.PI) * (r - 2.6), y = y0 + Math.sin(a * Math.PI) * (r - 3); c.blend(x, y, P.cartilage[11], 0.4); }
}
const RAY = (() => { const { d } = relief(OLECRANON, 6); return d; })();
const hollow = (c, m, k, colors) => { const { d } = relief(m, 7); m.each((x, y) => c.blend(x, y, colors[1], k * clamp(d[y * FW + x] / 6))); m.edge().each((x, y) => { const low = !m.has(x + 1, y + 1); c.blend(x, y, colors[low ? 11 : 1], low ? 0.55 : 0.6); }); };
const bones = () => once('bones', () => sheet((c) => {
  bone(c, ULNA, { round: 16, seed: 5 }); bone(c, RADIUS, { round: 13, seed: 6 }); bone(c, HUMERUS, { round: 17, seed: 4 });
  const edge = OLECRANON.edge(); OLECRANON.and(HUMERUS).each((x, y) => { c.blend(x, y, P.bone[11], 0.12); if (edge.has(x, y)) c.blend(x, y, P.bone[3], 0.42); else if (RAY[y * FW + x] < 2.2) c.blend(x, y, P.bone[12], 0.3); }); // the tip of the elbow shines through
  for (const g of LOAD) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.28); c.blend(x + 1, y, P.bone[12], 0.26); } } // fine beams that carry the load
  hollow(c, FOSSA, 0.62, P.bone); hollow(c, DENT, 0.3, P.bone);
  for (const [a, b] of [[[95, 122], [104, 128]], [[92, 128], [101, 134]], [[91, 135], [99, 140]], [[207, 117], [200, 124]], [[213, 121], [206, 129]], [[216, 128], [210, 135]]]) { const p = track([a, b]); for (let i = 0; i <= 10; i++) { const [x, y] = p.at(i / 10); c.blend(x, y, P.bone[3], 0.4); c.blend(x + 1, y + 1, P.bone[12], 0.4); } } // rough spots where tendons hold on
  spool(c, GLIDE); ball(c);
  bone(c, HEAD, { round: 10, seed: 7 }); for (const m of LINING) cartilage(c, m, 2);
  for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 1.3 * Math.sqrt(i); c.blend(134 + Math.cos(a) * r * 0.7, 239 + Math.sin(a) * r, P.bone[i % 2 ? 3 : 12], 0.4); } // the bump the biceps pulls on
}));

// ---- the machine ------------------------------------------------------------------------------

const AXIS = 174, MID = 148, CORE = [MID, AXIS], WHEEL = { r: 34, root: 29, teeth: 24, at: [[46, 134.5], [250, 134.5]] }, PITCH = (TAU * 31.8) / 24;
const LEAN = -70 * Math.PI / 180, SMALL = { r: 18, teeth: 12, far: 47.6 }, PINION = WHEEL.at.map(([x, y], i) => [x + (i ? -1 : 1) * Math.cos(LEAN) * SMALL.far, y + Math.sin(LEAN) * SMALL.far]), HANG = [[74, 6], [222, 6]];
const RACE = track([[149, 187], [156, 186], [164, 184], [173, 187], [184, 191], [194, 192], [201, 188]]); // rollers in the notch of the elbow bone
const seam = (y) => 146 + (y - 120) * 0.05;
const PLATES = [ // steps 25 to 32: one piece of bone each, never across a joint
  (c) => { plate(c, slab(ULNA.shrink(3), (x, y) => y < 233 - (x - 168) * 0.1), { bevel: 3, screws: [[155, 202], [192, 203], [161, 222], [181, 221]], seams: [[[150, 212], [170, 210], [198, 214]]], vents: [[168, 216, 7, 2], [168, 220, 7, 2], [168, 224, 7, 2]], size: 2.6 }); for (let i = 0; i <= 90; i++) { const [x, y] = RACE.at(i / 90); O(x, y, 3.3).each((a, b) => c.set(a, b, P.carbon[1])); } for (const s of [0, 1]) screw(c, ...RACE.at(s).slice(0, 2), 2.4); },
  (c) => plate(c, slab(ULNA.shrink(3), (x, y) => y > 237 - (x - 168) * 0.1), { bevel: 3, screws: [[162, 247], [180, 246], [161, 276], [175, 277], [160, 298]], seams: [[[150, 262], [190, 260]], [[148, 288], [186, 287]]], vents: [[165, 252, 9, 2], [165, 256, 9, 2], [164, 266, 8, 2], [164, 270, 8, 2]], size: 2.6 }),
  (c) => { solid(c, HEAD.shrink(1), P.titan, { round: 8 }); cartilage(c, LINING[1], 2); },
  (c) => { plate(c, slab(RADIUS.shrink(3), (x, y) => y > 211 && y < 254 - (x - 118) * 0.3), { bevel: 3, engrave: 0, screws: [[117, 218], [112, 243]], seams: [[[100, 228], [134, 226]]], size: 2.4 }); plate(c, slab(RADIUS.shrink(3), (x, y) => y > 258 - (x - 118) * 0.3), { bevel: 3, engrave: 5, screws: [[113, 266], [101, 294]], seams: [[[92, 282], [124, 280]]], vents: [[104, 272, 8, 2], [103, 276, 8, 2]], size: 2.4 }); },
  (c) => {
    plate(c, slab(HUMERUS.shrink(3), (x, y) => y > 98 && x < seam(y) - 1).minus(BALL.grow(2)), { bevel: 3, engrave: 0, screws: [[97, 131], [109, 114], [140, 106], [140, 134]], seams: [[[118, 96], [122, 112]], [[134, 124], [150, 122]]], vents: [[126, 102, 9, 2], [126, 106, 9, 2]], size: 2.6 }); solid(c, O(123, 124, 12.4), P.armor, { round: 4 }); O(123, 124, 9.8).each((x, y) => c.set(x, y, P.carbon[1]));
    solid(c, BALL, P.titan, { round: 19, grain: 0.2 }); for (const q of [9, 13]) for (let a = 0; a < TAU; a += 0.04) { const x = 121.5 + Math.cos(a) * q, y = 158 + Math.sin(a) * q; c.blend(x, y, P.titan[1], 0.8); c.blend(x + 1, y + 1, P.titan[12], 0.45); } screw(c, 121, 158, 4.4);
  },
  (c) => {
    plate(c, slab(HUMERUS.shrink(3), (x, y) => y > 98 && x > seam(y) + 1).minus(TROCHLEA.grow(2)), { bevel: 3, engrave: 0, screws: [[208, 126], [192, 116], [193, 140], [155, 106]], seams: [[[188, 104], [186, 124], [196, 150]]], size: 2.6 });
    hollow(c, FOSSA, 0.7, P.titan); spool(c, P.titan, true);
  },
  (c) => plate(c, slab(HUMERUS.shrink(3), (x, y) => y > 42 && y < 95), { bevel: 3, screws: [[137, 52], [158, 52], [126, 84], [171, 86]], seams: [[[130, 66], [148, 72], [172, 68]]], vents: [[142, 78, 12, 2], [142, 82, 12, 2], [142, 86, 12, 2]], size: 2.8 }),
  (c) => { plate(c, slab(HUMERUS.shrink(3), (x, y) => y < 39), { bevel: 3, screws: [[140, 6], [140, 30], [158, 30]], seams: [[[130, 18], [168, 17]]], vents: [[146, 4, 7, 2], [146, 8, 7, 2], [146, 22, 7, 2], [146, 26, 7, 2]], size: 2.8 }); },
];
const GRIPS = { // clamps that hold the muscles on the bone
  outer: (c) => { plate(c, B([[77, 121], [90, 116], [103, 122], [106, 134], [100, 145], [84, 147], [75, 138]]), { bevel: 3, engrave: 0, screws: [[84, 127], [96, 128], [90, 139]], size: 2.6 }); plate(c, B([[92, 72], [108, 56], [120, 62], [114, 82], [102, 96], [90, 88]]), { bevel: 3, engrave: 0, screws: [[107, 67], [101, 86]], size: 2.4 }); plate(c, L([72, 177], [92, 177], 4.6), { bevel: 3, engrave: 0, screws: [[72, 177], [92, 177]], size: 2 }); },
  inner: (c) => { plate(c, B([[202, 124], [208, 114], [220, 115], [230, 125], [228, 141], [214, 148], [203, 140]]), { bevel: 3, engrave: 0, screws: [[211, 122], [222, 129], [212, 139]], size: 2.6 }); plate(c, L([211, 178], [239, 176], 4.8), { bevel: 3, engrave: 0, screws: [[211, 178], [225, 177], [239, 176]], size: 2 }); },
  biceps: (c) => { plate(c, B([[126, 230], [138, 226], [149, 232], [149, 246], [139, 253], [127, 247]]), { bevel: 3, engrave: 0, screws: [[131, 246], [145, 246]], size: 2 }); plate(c, B([[153, 146], [170, 148], [169, 166], [150, 164]]), { bevel: 3, engrave: 0, screws: [[158, 152], [166, 153]], size: 2 }); },
};
const TENSION = [[[79, 148], [77, 172]], [[90, 148], [88, 172]]], TENSION_IN = [[[213, 149], [215, 172]], [[225, 145], [232, 171]]];

const cut = (points, q = 4) => B(points.flatMap(([x, y], i) => { const [a, b] = points.at(i - 1), [e, f] = points[(i + 1) % points.length], to = (u, v) => { const d = Math.hypot(u - x, v - y), k = Math.min(0.45, q / d); return [x + (u - x) * k, y + (v - y) * k]; }; return [to(a, b), to(e, f)]; })); // straight edges with small round corners
const SLOT = cut([[139, 98], [157, 98], [157, 142], [139, 142]], 3); // a drive shaft turns in here
const UPPER = cut([[127, 78], [169, 78], [175, 99], [199, 119], [211, 138], [211, 162], [85, 162], [85, 138], [97, 119], [121, 99]], 6).minus(SLOT);
const LOWER = cut([[78, 170], [102, 170], [104, 188], [114, 203], [130, 211], [166, 211], [182, 203], [192, 188], [194, 170], [218, 170], [218, 198], [206, 217], [196, 236], [100, 236], [90, 217], [78, 198]], 4);
const LEGS = [cut([[99, 222], [136, 222], [141, 238], [132, 252], [125, 279], [93, 279], [100, 250]], 4), cut([[153, 222], [198, 222], [193, 246], [187, 288], [156, 288], [156, 250]], 4)];
const ARMS = [cut([[96, 120], [66, 118], [36, 122], [30, 134], [36, 148], [66, 152], [96, 152]], 5), cut([[200, 120], [230, 118], [260, 122], [266, 134], [260, 148], [230, 152], [200, 152]], 5)];
const EARS = [B([[66, -6], [90, -6], [97, 8], [92, 22], [74, 25], [64, 14]]), B([[206, -6], [230, -6], [232, 14], [222, 25], [204, 22], [199, 8]])]; // the dampers hang here
const HOSES = [[[126, 158], [110, 140], [100, 112], [104, 70], [104, 36], [84, 15]], [[170, 158], [186, 140], [197, 112], [195, 70], [195, 36], [212, 15]], [[125, 187], [106, 204], [87, 230], [77, 268], [80, 314]], [[171, 187], [190, 204], [209, 230], [218, 268], [212, 314]]];
const LINES = [[[147, 78], [147, 50], [146, 20], [146, -8]], [[132, 197], [120, 214], [118, 240], [109, 270], [99, 314]], [[164, 197], [175, 214], [175, 244], [171, 280], [166, 314]]], PATHS = LINES.map(track);
const lidOf = (c, n) => { // everything of the hinge that stands still
  if (n >= 21) { for (const [i, m] of EARS.entries()) { rod(c, [i ? 212 : 84, 13], [i ? 164 : 134, 17], 3.6, P.chrome); armor(c, m, {}); } plate(c, cut([[128, 8], [169, 8], [169, 27], [128, 27]]), { bevel: 3, engrave: 0, screws: [[134, 17], [163, 17]], seams: [[[148, 6], [148, 29]]] }); }
  if (n >= 20) for (const [i, m] of ARMS.entries()) { armor(c, m, { screws: [[i ? 214 : 82, 126], [i ? 214 : 82, 145]] }); }
  const reach = n >= 20 ? 18 : 64; rod(c, [n >= 18 ? reach : 78, AXIS], [n >= 18 ? FW - reach : 218, AXIS], 4.6, P.chrome);
  if (n >= 18) {
    for (const [i, m] of LEGS.entries()) armor(c, m, { screws: i ? [[166, 256], [184, 256], [163, 279], [180, 279]] : [[106, 256], [127, 252], [101, 271], [119, 271]], seams: [i ? [[150, 266], [196, 264]] : [[92, 262], [136, 260]]] });
    plate(c, LOWER, { bevel: 4, engrave: 6, screws: [[86, 190], [210, 190], [98, 212], [198, 212], [108, 228], [188, 228], [139, 228], [157, 228]], seams: [[[78, 204], [104, 198]], [[218, 204], [192, 198]], [[122, 204], [126, 238]], [[174, 204], [170, 238]]], vents: [[139, 216, 18, 2], [139, 220, 18, 2]], size: 3 });
  }
  armor(c, UPPER, { screws: [[134, 87], [162, 87], [93, 153], [203, 153], [118, 110], [178, 110], [94, 138], [202, 138]], seams: [[[136, 100], [128, 116], [114, 162]], [[160, 100], [168, 116], [182, 162]], [[96, 118], [124, 124]], [[200, 118], [172, 124]]], vents: [[141, 84, 14, 2], [141, 88, 14, 2]] });
  SLOT.each((x, y) => c.set(x, y, P.carbon[1])); plate(c, SLOT.grow(4).minus(SLOT), { bevel: 2, engrave: 0 }); for (const [x, y] of [[137, 100], [159, 100], [137, 138], [159, 138]]) screw(c, x, y, 1.8);
  solid(c, O(MID, AXIS, 31), P.armor, { round: 5 }); for (let i = 0; i < 12; i++) screw(c, MID + Math.cos((i + 0.5) / 12 * TAU) * 27.6, AXIS + Math.sin((i + 0.5) / 12 * TAU) * 27.6, 1.8); O(MID, AXIS, 23.6).each((x, y) => c.set(x, y, P.carbon[1]));
  if (n < 19) { for (let y = AXIS - 23; y < AXIS + 23; y++) for (let x = MID - 23; x < MID + 23; x++) { const d = Math.hypot(x + 0.5 - MID, y + 0.5 - AXIS); if (d < 23 && Math.abs(d - 15) < 0.7) c.set(x, y, P.armor[4]); if (d < 23 && Math.abs(d - 16.2) < 0.7) c.set(x, y, P.armor[1]); } solid(c, O(MID, AXIS, 8), P.chrome, { round: 7 }); }
  if (n >= 19) for (const h of HOSES) cable(c, h, 3, { ends: false });
  if (n >= 20) for (const [x, y] of [[15, AXIS], [281, AXIS]]) plate(c, cut([[x - 9, y - 11], [x + 9, y - 11], [x + 9, y + 11], [x - 9, y + 11]]), { bevel: 3, engrave: 0, screws: [[x, y]] });
};
const lid = (n) => once(`lid${n}`, () => { const s = sheet((c) => lidOf(c, n)), open = new Mask(FW, FH); for (let i = 0; i < s.data.length; i++) open.d[i] = s.data[i] < 0 ? 1 : 0; return { s, open }; });
const ANY = new Mask(FW, FH).map(() => 1), openAt = (n) => (n >= 17 ? lid(n).open : ANY);

// One ring of the hinge: a lying cylinder that turns around the axle, so its grooves run up and down.
function barrel(c, x0, x1, r, colors, angle) {
  for (let y = Math.floor(AXIS - r - 1); y <= AXIS + r; y++) for (let x = x0 - 1; x <= x1; x++) {
    const f = (y + 0.5 - AXIS) / r; if (Math.abs(f) > 1 || x < x0 || x === x1) { if (Math.abs(f) < 1 + 1.2 / r) c.blend(x, y, INK, 0.85); continue; }
    const q = Math.asin(f), rib = turn(((q - angle) / TAU) * 12), belt = x > x0 + 3 && x < x1 - 4, v = 1 + clamp(-f * 0.62 + 0.62 * Math.sqrt(1 - f * f)) * 10.6 + (x === x0 ? 2 : x === x1 - 1 ? -2.4 : 0) + (belt ? (rib < 0.24 ? -3.6 : rib < 0.4 ? 1.8 : 0) : 0) - (x === x0 + 3 || x === x1 - 4 ? 2.4 : 0); c.set(x, y, tone(colors, v, x, y));
  }
}
// The threads on both ends of the axle. Turning them pushes the teeth of the big wheels along. u counts teeth.
function worm(c, x0, u, way) {
  for (let y = AXIS - 9; y <= AXIS + 9; y++) for (let x = x0 - 24; x <= x0 + 24; x++) {
    const dy = y + 0.5 - AXIS, w = turn(-(x + 0.5 - x0) / PITCH - way * u + 0.5 + dy * 0.035 * way), crest = w > 0.18 && w < 0.72, r = crest ? 8 : 5.4; if (Math.abs(dy) > r + 1) continue; if (Math.abs(dy) > r) { c.blend(x, y, INK, 0.85); continue; }
    const f = dy / r; c.set(x, y, tone(crest ? P.titan : P.armor, 1 + clamp(-f * 0.62 + 0.62 * Math.sqrt(1 - f * f)) * (crest ? 10.8 : 6) + (crest && w > 0.62 ? 1.6 : crest && w < 0.28 ? -2.6 : 0), x, y));
  }
}
function wheel(c, [x0, y0], angle, power, t) { // a big gear wheel with six spokes and a bolted hub
  const { r: R, root, teeth } = WHEEL;
  for (let y = Math.floor(y0 - R - 3); y <= y0 + R + 3; y++) for (let x = Math.floor(x0 - R - 3); x <= x0 + R + 3; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > R + 2.6) continue; const a = Math.atan2(dy, dx) - angle, lean = (dx * 0.5 + dy * 0.6) / (d || 1);
    if (d > root) { const w = Math.abs(turn((a / TAU) * teeth) - 0.47), half = 0.34 - (0.14 * (d - root)) / (R - root); if (d <= R && w < half) c.set(x, y, tone(P.titan, 7.4 - lean * 4.4 + (d > R - 1.3 ? 1.6 : 0) - (w > half - 0.06 ? 1.6 : 0), x, y)); else if (d < R + 1 && w < half + 0.1) c.set(x, y, P.titan[0]); else if (c.get(x, y) >= 0) c.blend(x, y, INK, 0.45); continue; }
    if (d > 21.4) { c.set(x, y, tone(P.titan, 6.8 + (d > 27.2 ? -lean * 4.6 : d < 23 ? lean * 4.4 : 0.6 - lean * 1.4) - (Math.abs(d - 25.2) < 0.6 ? 2.8 : 0), x, y)); if (power === 1 && Math.abs(d - 25.2) < 1.6) c.blend(x, y, P.cyan[10], (0.25 + 0.75 * wave((Math.atan2(dy, dx) / TAU) * 3 - t) ** 2) * (Math.abs(d - 25.2) < 0.8 ? 1 : 0.5)); continue; }
    if (d > 11) { const h = (turn((a / TAU) * 6) - 0.5) / 6 * TAU * d, s = Math.abs(h), half = 2.4 + (d - 11) * 0.1; if (s < half) c.set(x, y, tone(P.titan, 6.6 - h * 0.9 - (s > half - 0.9 ? 1.6 : 0) - lean * 1.4, x, y)); else if (power) c.blend(x, y, tone(P.cyan, 1.2 + 4.4 * power * (1 - (d - 11) / 12) + (s < half + 1 ? -1 : 0), x, y), 0.9); else c.blend(x, y, INK, s < half + 1 ? 0.92 : 0.72); continue; }
    const bolt = turn((a / TAU) * 6 + 0.5), near = Math.hypot(((bolt - 0.5) / 6) * TAU * 8, d - 8); c.set(x, y, near < 1.7 ? P.carbon[near < 0.9 ? 0 : 3] : tone(P.armor, 8 - lean * (d > 9.8 ? 4.8 : 1.6) - (d < 5.6 ? 3 : 0), x, y));
  }
  sphere(c, x0, y0, 4.2, power ? P.cyan : P.chrome);
}
// A damper with a coil spring around its rod. Its cylinder keeps its length, the rod slides.
function damper(c, a, b, lit, t) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], end = 35, low = len - 10, many = 5, pitch = (low - end - 4) / many;
  for (let k = 0; k < many; k++) rod(c, at(end + 2 + (k + 0.5) * pitch, 7.6), at(end + 2 + (k + 1) * pitch, -7.6), 1.4, P.titan, { dark: 0.5 });
  rod(c, at(end - 4), at(len), 2.8, P.chrome); rod(c, at(6), at(end), 7.6, P.titan); rod(c, at(14), at(end - 8), 3.6, lit ? P.cyan : P.carbon, { outline: false, bias: lit ? -1.6 : 0 }); if (lit) flow(c, [at(14), at(end - 8)], t, { colors: P.cyan, gap: 8, size: 3, trips: 1, k: 0.7 });
  for (const s of [9, end - 4]) rod(c, at(s, -7.8), at(s, 7.8), 2, P.armor);
  for (let k = 0; k < many; k++) rod(c, at(end + 2 + k * pitch, -7.6), at(end + 2 + (k + 0.5) * pitch, 7.6), 1.9, P.titan);
  for (const s of [end + 1, low]) rod(c, at(s, -8), at(s, 8), 2, P.titan);
  for (const p of [a, b]) { sphere(c, ...p, 5.6, P.titan); screw(c, ...p, 2.4); }
}
function shaft(c, u, lit) { // the drive shaft in the slot of the upper half. It carries the turning of the arm down into the core
  for (let y = 99; y < 141; y++) for (let x = 140; x < 157; x++) { const dx = x + 0.5 - 148, w = turn((y / 8.4) + u + dx * 0.045), crest = w < 0.55, r = crest ? 6.4 : 4.4; if (Math.abs(dx) > r || !SLOT.has(x, y)) continue; const f = dx / r, v = 1 + clamp(-f * 0.56 + 0.62 * Math.sqrt(1 - f * f)) * (crest ? 10.4 : 6) + (crest && w > 0.44 ? -2.4 : crest && w < 0.12 ? 1.6 : 0); c.set(x, y, crest ? tone(P.titan, v, x, y) : tone(lit ? P.cyan : P.armor, lit ? v + 2 : v, x, y)); }
}
const pose = (n, t) => (n >= 24 ? 4 * wave(t) : n >= 21 ? 12 * t : 4 * t); // how many teeth the big wheels have turned
function hinge(c, k, t) { // everything of the hinge that moves
  const n = k.level, u = pose(n, t), full = n >= 24, lit = n >= 22, spin = (u / WHEEL.teeth) * TAU; if (n < 17) return;
  if (lit) halo(c, ...CORE, full ? 70 : 54, P.cyan[7], full ? 0.55 : 0.36);
  for (const [a, b] of [[101, 116], [180, 195]]) barrel(c, a, b, 13.6, P.armor, spin); if (n >= 18) for (const [a, b] of [[80, 98], [198, 216]]) barrel(c, a, b, 13.6, P.titan, -spin);
  if (lit) for (const h of HOSES.slice(0, 2)) coolant(c, h, 2.8, t, { trips: 2 });
  if (n >= 20) for (const [i, p] of WHEEL.at.entries()) {
    const way = i ? -1 : 1, angle = way * spin, lean = i ? Math.PI - LEAN : LEAN; worm(c, p[0], u, way);
    if (n >= 21) { const q = PINION[i], w = ((lean - angle) / TAU) * WHEEL.teeth, a = lean + Math.PI - (TAU * 1.44) / SMALL.teeth + (w * TAU) / SMALL.teeth, own = (2 / 3 - u / SMALL.teeth) * TAU, arm = i ? Math.PI - own : own, pin = [q[0] + Math.cos(arm) * 8.6, q[1] + Math.sin(arm) * 8.6]; gear(c, ...q, SMALL.r, SMALL.teeth, a, { hub: false }); rod(c, q, pin, 3.6, P.armor); screw(c, ...q, 2.8); damper(c, HANG[i], pin, lit ? 1 : 0, t + i * 0.5); }
    wheel(c, p, angle, lit ? (full ? 1 : 0.7) : 0, t); if (full) { halo(c, p[0], 167, 13, P.cyan[9], 0.6 + 0.3 * wave(t)); halo(c, lerp(p[0], PINION[i][0], 0.75), lerp(p[1], PINION[i][1], 0.75), 11, P.cyan[9], 0.6 + 0.3 * wave(t)); }
  }
  shaft(c, u, lit ? 1 : 0); if (n >= 19) reactor(c, ...CORE, 23, lit ? 1 : 0, lit ? t * (full ? 3 : 1) : 0, { blades: 9 });
}

export const { draw, focus, surface } = section({
  id: 'elbows', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => y > 76 && y < 248,

  still(c, k) {
    const n = k.level, on = (m) => n >= m, pull = (def, m, seed, progress = 3) => (on(m) ? carbon(c, def, { seed }) : muscle(c, def, { progress, weak: k.weak, seed }));
    for (const [i, m] of TRICEPS.entries()) pull(m, 14, 8 + i); pull(DEEP, 14, 10);
    vessel(c, NERVE.points, 1.6, P.nerve, 0.9); stamp(c, bones());
    PLATES.forEach((put, i) => { if (on(i + 1) && (i !== 2 || !on(18))) put(c); }); // from level 18 on the hinge covers the round head and both side cables
    CRACKS.forEach((p, i) => { if (n < [6, 5, 4, 1][i]) crack(c, p, k.heal(19 + i), i + 9); });
    if (on(13)) { cable(c, RING, 3.2); if (!on(18)) { cable(c, SIDE, 3); cable(c, LIGAMENT, 3.6); } } else { band(c, SIDE, 4, { seed: 11, flare: 0.5 }); band(c, RING, 3.6, { seed: 12, flare: 0.3 }); band(c, LIGAMENT, 5, { progress: k.knit(3), seed: 13 }); }
    pull(THUMB, 9, 6); pull(OUTER, 9, 3, k.knit(1)); for (const [i, m] of INNER.entries()) pull(m, 11, 4 + i, k.knit(2)); if (on(10)) GRIPS.outer(c); if (on(12)) GRIPS.inner(c);
    vessel(c, VEIN.points, 2.2, P.vein); vessel(c, ULNAR.points, 1.8, P.blood); vessel(c, ARTERY.points, 2.4, P.blood);
    const under = c.data.slice(); pull(BICEPS, 15, 7, k.knit(0)); if (!on(16)) for (let y = 226; y < 252; y++) for (let x = 124; x < 152; x++) { const dx = x - 137.5, dy = y - 243, along = dy * 0.966 - dx * 0.26, side = dx * 0.966 + dy * 0.26; const i = y * FW + x, gone = clamp((along + 13 - 6 * noise(Math.floor((side + 20) / 1.5), 1, 3)) / 9); if (gone > 0 && c.data[i] !== under[i]) c.data[i] = mix(c.data[i], under[i], Math.ceil(gone * 4) / 4); } // its fibers grow into the bone
    if (on(16)) GRIPS.biceps(c);
    if (on(17)) stamp(c, lid(n).s);
  },

  moving(c0, k, t) {
    const n = k.level, on = (m) => n >= m, c = on(17) ? clipped(c0, openAt(n)) : c0, s = wave(t), deep = clipped(c, FREE); // deep: behind the biceps tendon and the big vessels
    flow(c, ARTERY, t, { gap: 15, size: 3, trips: 2 }); flow(c, ULNAR, t, { gap: 15, size: 2, trips: 1 }); flow(c, VEIN, 1 - t, { colors: P.vein, gap: 17, size: 2, trips: 2 }); spark(clipped(c, BEHIND), NERVE, t, { color: P.nerve[10], k: 0.9 });
    if (k.step >= 19) GOLD.forEach((p, i) => { if (k.heal(19 + i) >= 1 && n < [6, 5, 4, 1][i]) glint(c, p, t + i * 0.27); });
    if (on(1)) for (let i = 0; i < 11; i++) { const v = (i + t) / 11, [x, y] = RACE.at(v); sphere(deep, x, y, 2.7 * clamp(Math.min(v, 1 - v) * 14), P.chrome); } // rollers let the elbow bone glide
    if (on(3)) collar(deep, t);
    if (on(5)) gear(c, 123, 124, 9, 9, (t / 9) * TAU * 2);
    if (on(10)) for (const [a, b] of TENSION) spring(c, a, b, { r: 4, coils: 5, squeeze: 0.7 * s, wire: 1.3 });
    if (on(12)) for (const [a, b] of TENSION_IN) spring(c, a, b, { r: 4, coils: 5, squeeze: 0.7 * (1 - s), wire: 1.3 });
    if (on(13)) for (const [i, l] of [LIGAMENT, RING, SIDE].entries()) glint(c, l, t + i * 0.3, P.cyan[9]);
    if (on(16)) puller(c, s, on(22), t);
  },
  over(c, k, t) { if (k.level >= 22) for (const h of HOSES.slice(2)) coolant(c, h, 2.8, t, { trips: 2 }); if (k.level >= 23) power(c, k, t); if (k.level < 24) hinge(c, k, t); },
  finish(c, k, t) {
    if (k.level < 24 || k.surface) return c;
    const out = swing(c, 0.78 * wave(t)); hinge(out, k, t); ripples(out, t); return out;
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    SKINNED.forEach((d, i) => { if (i === 4) muscle(c, SHEET, { colors: m.colors, cord: m.cord, seed: 41, alpha: 0.8 }); flesh(d, 21 + i); });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const i = Math.floor((step - 7) / 3); if (i === 3) return { kind: 'knit', points: LIGAMENT }; const list = [[BICEPS], [OUTER], INNER][i]; return { kind: 'knit', points: list.flatMap((d) => [0.1, 0.5, 0.9].map((u) => fanMap(d).point(u, d.tear))) }; }
    if (step <= 22) return { kind: 'gold', points: CRACKS[Math.ceil(step) - 19] };
    if (step <= 24) return { kind: 'free', points: WRAPS.filter((w) => w[2] === Math.ceil(step)).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    return { kind: 'power', points: WHERE[Math.min(24, Math.ceil(step) - 24) - 1] };
  },
});

const WHERE = [[[172, 206]], [[168, 262]], [[118, 194]], [[116, 230], [104, 284]], [[121, 158], [98, 130]], [[172, 158], [208, 126]], [[148, 68]], [[149, 16]], [[82, 214], [62, 200]], [[90, 130], [82, 176]], [[216, 214], [232, 200]], [[216, 130], [226, 176]], [LIGAMENT[1], RING[2]], [[104, 20], [138, 290]], [[180, 30], [168, 100]], [[138, 240]], [[148, 120]], [[148, 224]], [CORE], WHEEL.at, PINION, [CORE], [[147, 60], [118, 240], [170, 246]], [CORE, ...WHEEL.at]];
const FREE = (() => { const m = join(fanMap(BICEPS).mask, T(ARTERY.points, 2.4), T(VEIN.points, 2.2)).grow(1); return m.map((i) => !m.d[i]); })();
const BEHIND = HUMERUS.map((i) => !HUMERUS.d[i]); // where the nerve is not hidden by the inner knob
const HEAD_MAP = (() => { const list = [], m = HEAD.shrink(2), { lit } = relief(HEAD.shrink(1), 8); m.each((x, y) => { if (y > 188 && y < 203) list.push(y * FW + x, Math.asin(clamp((x + 0.5 - 118) / 23, -1, 1)), lit[y * FW + x]); }); return list; })();
function collar(c, t) { // the round head turns inside its ring: ribs run around it
  for (let i = 0; i < HEAD_MAP.length; i += 3) { const p = HEAD_MAP[i], w = turn((HEAD_MAP[i + 1] / TAU) * 26 - t * 3), x = p % FW, y = (p / FW) | 0; c.set(x, y, tone(P.titan, 1 + HEAD_MAP[i + 2] * 9.6 + (w < 0.3 ? -3.4 : w < 0.5 ? 2 : 0.4) - (y === 189 || y === 202 ? 2.4 : 0), x, y)); }
}
function puller(c, s, lit, t) { // a short hydraulic rod takes over the lower end of the biceps tendon
  const a = [159, 160], b = [138, 239], len = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (f, o = 0) => [lerp(a[0], b[0], f) - ((b[1] - a[1]) / len) * o, lerp(a[1], b[1], f) + ((b[0] - a[0]) / len) * o], cut = 0.56 + 0.12 * s;
  rod(c, at(0.4), at(0.96), 2.6, P.chrome); rod(c, at(0.08), at(cut), 5.8, P.titan); rod(c, at(0.18), at(cut - 0.1), 2.6, lit ? P.cyan : P.carbon, { outline: false, bias: lit ? -2 + 2 * wave(t) : 0 }); for (const f of [0.1, cut]) rod(c, at(f, -6), at(f, 6), 1.8, P.armor); sphere(c, ...b, 5, P.titan); screw(c, ...b, 2.2);
}
const rims = () => once('rims', () => [UPPER, ...LEGS.map((m) => m.minus(LOWER.grow(2)))].map((m) => { const list = []; m.shrink(3).edge().each((x, y) => { if (Math.hypot(x - MID, y - AXIS) > 33) list.push(x, y); }); return list; }));
const FIBERS = [[BICEPS, 0.3, 0, 0.42], [BICEPS, 0.7, 0, 0.42], [THUMB, 0.5, 0.15, 1], [OUTER, 0.5, 0.4, 1], [INNER[0], 0.5, 0.4, 1], [INNER[1], 0.5, 0.4, 1]].map(([m, u, a, b]) => track([0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((s) => fanMap(m).point(u, lerp(a, b, s)))));
function power(c, k, t) { // energy in all three arm bones, and a lit edge around both halves of the hinge
  const full = k.level >= 24; for (const p of PATHS) { for (let i = 0; i <= p.len; i++) { const [x, y] = p.at(i / p.len); for (const q of [-2, -1, 0, 1, 2]) c.set(x + q, y, Math.abs(q) > 1 ? P.titan[1] : P.carbon[1]); } energy(c, p, t, { wide: 2, pulses: 2 }); }
  rims().forEach((list, n) => { for (let i = 0; i < list.length; i += 2) c.blend(list[i], list[i + 1], P.cyan[8], 0.35 + 0.5 * wave((list[i] + list[i + 1]) / 130 - t + n * 0.5) ** 2); });
  if (full) for (const [i, f] of FIBERS.entries()) energy(c, f, t + i * 0.2, { k: 0.7, pulses: 2 });
}
// Full power: the forearm really swings toward you on the hinge. Every row below the axle is moved in perspective.
function swing(c, angle) {
  const out = new Canvas(FW, FH), far = 300, co = Math.cos(angle), si = Math.sin(angle); out.data.set(c.data.subarray(0, AXIS * FW));
  for (let y = AXIS; y < FH; y++) { const d = y - AXIS, l = (d * far) / (far * co + d * si), k = far / (far - l * si), from = Math.min(FH - 1, Math.round(AXIS + l)) * FW; for (let x = 0; x < FW; x++) { const q = Math.round(MID + (x - MID) / k); if (q >= 0 && q < FW) out.data[y * FW + x] = c.data[from + q]; } }
  for (let y = AXIS; y < AXIS + 15; y++) for (const x0 of [0, FW - 28]) for (let i = y * FW + x0; i < y * FW + x0 + 28; i++) out.data[i] = c.data[i]; // the bearings at both ends of the axle stay where they are
  return out;
}

function ripples(c, t) { // rings of power roll away from both wheels, on the empty film only
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const i = y * FW + x; if (c.data[i] >= 0) continue; const [x0, y0] = WHEEL.at[x < MID ? 0 : 1], f = (Math.hypot(x + 0.5 - x0, y + 0.5 - y0) - 38) / 112; if (f <= 0 || f >= 1) continue;
    const w = turn(f * 4 - t), v = w > 0.42 ? 0 : Math.sin((w / 0.42) * Math.PI) * Math.sin(Math.sqrt(f) * Math.PI) * clamp(Math.min(x, y, FW - 1 - x, FH - 1 - y) / 16); if (v > 0.2) c.data[i] = mix(FILM, tone(P.cyan, 3 + v * 4.6, x, y), clamp(0.14 + v * 0.72));
  }
}

// The muscle picture, which the scan sweep starts from.
const SHEET = { a: [[170, 100], [184, 120], [202, 140], [226, 164]], b: [[158, 128], [170, 148], [188, 172], [212, 200]], root: 2, tendon: 2 }; // a thin sheet from the biceps to the inner forearm
const SKINNED = [
  { a: [[82, -40], [81, 16], [76, 56], [80, 90], [96, 120]], b: [[112, -40], [112, 16], [108, 56], [110, 90], [112, 116]], strands: 4 }, // triceps on both sides
  { a: [[184, -40], [186, 16], [188, 60], [190, 96], [204, 124]], b: [[215, -40], [215, 16], [217, 60], [218, 96], [216, 122]], strands: 4 },
  { a: [[104, -40], [102, 10], [98, 50], [106, 96], [134, 144], [152, 196]], b: [[204, -40], [208, 10], [212, 56], [208, 104], [190, 150], [168, 200]], strands: 9 }, // the deep bender of the elbow
  { a: [[104, 112], [98, 180], [96, 230], [98, 280], [100, 344]], b: [[160, 130], [186, 190], [192, 240], [188, 290], [180, 344]], strands: 8 }, // deep finger muscles
  { a: [[106, -40], [102, 10], [106, 48], [122, 84], [140, 114], [146, 150], [140, 190], [132, 226]], b: [[204, -40], [207, 10], [200, 48], [182, 84], [164, 114], [158, 150], [152, 192], [144, 230]], tendon: 0.62, strands: 9 }, // biceps
  { a: [[214, 122], [186, 150], [156, 188], [128, 228], [104, 268]], b: [[219, 138], [202, 168], [176, 206], [146, 244], [112, 288]], tendon: 0.9, root: 0.13, strands: 4 }, // turns the palm down
  { a: [[84, 124], [78, 156], [80, 200], [88, 250], [98, 344]], b: [[108, 118], [106, 156], [104, 200], [104, 250], [110, 344]], strands: 3 },
  { a: [[112, 50], [84, 86], [58, 126], [44, 170], [43, 216], [52, 266], [70, 344]], b: [[122, 88], [108, 118], [94, 146], [86, 180], [84, 220], [84, 268], [92, 344]], tendon: 0.92, strands: 6 }, // the long muscle on the thumb side
  { a: [[210, 138], [196, 172], [176, 214], [158, 256], [136, 344]], b: [[219, 140], [212, 180], [198, 222], [178, 264], [150, 344]], tendon: 0.66, root: 0.12, strands: 4 },
  { a: [[216, 138], [212, 180], [200, 222], [182, 264], [156, 344]], b: [[222, 140], [224, 184], [216, 226], [200, 268], [172, 344]], tendon: 0.7, root: 0.1, strands: 3 },
  { a: [[220, 134], [227, 180], [220, 224], [205, 268], [180, 344]], b: [[226, 130], [242, 176], [240, 222], [228, 268], [212, 344]], root: 0.09, strands: 4 },
];
