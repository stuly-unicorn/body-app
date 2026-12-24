// The right thigh from behind in fine detail: sit bone at the top, back of the knee at the bottom, outer side on the right. Same anatomy as ../hamstrings.js.
import { FW, FH, P, Canvas, Mask, FILM, INK, WHITE, up, B, L, O, T, join, slab, lerp, clamp, wave, turn, TAU, mix, tone, shades, tint, noise, sheet, stamp, clipped, track, tubeMap, fanMap, bone, cartilage, muscle, band, vessel, flow, spark, glint, knot, rod, sphere, plate, screw, carbon, cable, spring, gear, energy, armor, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const THIGH = [[20, -20], [18, 10], [20, 40], [25, 68], [32, 94], [36, 116], [37, 136], [34, 152], [31, 172], [116, 172], [113, 152], [110, 136], [111, 116], [116, 94], [124, 68], [129, 40], [130, 10], [128, -20]];
const PUFF = { 1: [11, 8], 2: [11, 40], 3: [15, 70], 4: [24, 98], 13: [125, 98], 14: [134, 70], 15: [140, 40], 16: [137, 8] };
const skin = (a, b) => B(up(THIGH.map(([x, y], i) => { const to = PUFF[i], k = i < 9 ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

const SIT = B([[62, -44], [134, -44], [145, -12], [141, 16], [127, 35], [106, 38], [89, 24], [75, -8]]);
const SHAFT = L([184, -40], [154, 184], 14, 13);
const FEMUR = join(SHAFT, O(162, 3, 9, 12), B([[142, 148], [167, 148], [174, 171], [187, 188], [203, 202], [210, 221], [206, 241], [193, 254], [178, 253], [167, 243], [163, 228], [154, 220], [145, 226], [141, 241], [131, 253], [114, 257], [99, 246], [93, 226], [100, 205], [119, 190], [135, 171]]));
const TIBIA = B([[91, 268], [104, 262], [122, 264], [140, 267], [149, 260], [158, 266], [178, 264], [197, 262], [208, 268], [207, 288], [194, 346], [110, 346], [93, 288]]);
const FIBULA = join(O(215, 285, 10, 11), L([215, 290], [209, 346], 7.4));
const PADS = [T([[98, 258], [118, 260.4], [140, 256]], 2.9), T([[167, 255.6], [186, 258.4], [204, 254]], 2.9)]; // the cushions in the knee joint
const LINING = slab(FEMUR.minus(FEMUR.shrink(2.4)), (x, y) => y > 232 + Math.max(0, 16 - Math.abs(x - 154)) * 1.6);
const CROSS = [[146, 234], [152, 250], [157, 268]]; // the back cross ligament, deep in the notch
const GRAIN = [[[183, -10], [172, 60], [164, 120], [160, 156]], [[174, -10], [162, 70], [154, 130], [146, 164], [122, 196]], [[168, 142], [172, 172], [190, 198], [202, 214]], [[104, 216], [112, 236], [128, 248]], [[116, 200], [122, 222], [138, 233]], [[200, 216], [194, 236], [180, 248]], [[186, 198], [184, 220], [172, 232]], [[128, 186], [150, 180], [180, 188]], [[84, -20], [100, 12], [118, 32]], [[94, 12], [112, 6], [140, 10]], [[106, 276], [150, 274], [196, 276]], [[120, 280], [126, 304]], [[180, 280], [176, 304]]].map(track); // load lines, the rough ridge down the thigh bone and the ridge on the sit bone

// The three hamstrings, each with its own belly and cord. a and b run from the sit bone down to the knee.
const OUTER = { a: [[118, 26], [142, 60], [169, 106], [190, 160], [204, 214], [210, 275]], b: [[134, 17], [177, 50], [210, 98], [223, 152], [219, 212], [218, 275]], tear: 0.42, tendon: 0.72, root: 0.09, strands: 7 };
const SHORT = { a: [[166, 98], [170, 128], [180, 166], [193, 206], [205, 256]], b: [[170, 96], [190, 124], [203, 164], [208, 206], [211, 256]], tendon: 0.84, strands: 3 }; // the short head comes straight from the thigh bone
const MIDDLE = { a: [[104, 28], [103, 66], [99, 112], [98, 150], [95, 182], [89, 210], [84, 246], [86, 312]], b: [[122, 28], [138, 66], [146, 112], [138, 150], [118, 182], [100, 210], [92, 246], [94, 312]], tear: 0.32, tendon: 0.58, root: 0.07, strands: 6 };
const INNER = { a: [[91, 22], [68, 64], [59, 120], [67, 174], [80, 212], [94, 244], [97, 278]], b: [[108, 28], [112, 74], [116, 124], [125, 176], [125, 208], [112, 244], [107, 278]], tear: 0.21, tendon: 0.8, root: 0.1, strands: 7 };
const CORD = [[112, 24], [116, 42], [123, 64]];
const THREE = [OUTER, MIDDLE, INNER];
const SIDE = { a: [[214, -40], [218, 20], [229, 76], [233, 126], [230, 170], [222, 212]], b: [[257, -40], [255, 28], [252, 86], [244, 138], [234, 176], [225, 212]], tendon: 0.82, strands: 4 };
const INSIDE = { a: [[42, -40], [41, 10], [45, 60], [51, 104], [58, 142], [67, 186], [74, 224], [78, 262], [78, 314]], b: [[84, -40], [84, 10], [65, 56], [57, 100], [62, 140], [70, 184], [77, 222], [81, 262], [82, 314]], tendon: 0.46, strands: 4 };
const CALVES = [{ a: [[106, 226], [99, 246], [94, 270], [93, 314]], b: [[114, 224], [127, 240], [133, 266], [133, 314]], root: 0.15, strands: 5 }, { a: [[190, 224], [177, 240], [171, 266], [171, 314]], b: [[198, 226], [205, 246], [209, 270], [207, 314]], root: 0.15, strands: 5 }];

const TRUNK = [[151, -8], [150, 24], [150, 66], [150, 108], [147, 142], [151, 164]], NERVE = track([...TRUNK, [160, 190], [161, 222], [160, 258], [158, 312]]), BRANCH = track([...TRUNK, [168, 183], [186, 206], [199, 233], [204, 258], [221, 278], [223, 312]]); // the big nerve of the leg divides above the knee
const ARTERY = track([[96, 40], [104, 90], [114, 126], [128, 154], [140, 180], [144, 212], [145, 254], [144, 312]]), VEIN = track([[104, 40], [113, 90], [123, 122], [138, 151], [149, 180], [152.5, 214], [153, 254], [151, 312]]);
const TWIGS = [[[142, 192], [128, 187], [112, 194], [98, 208]], [[142, 198], [160, 188], [180, 188], [202, 202]], [[145, 244], [156, 252], [172, 258]]].map(track);

const KNOTS = [{ x: 174, y: 74, r: 14, long: 22, angle: 57 }, { x: 121, y: 83, r: 12, long: 14, angle: 90 }, { x: 79, y: 117, r: 12, long: 17, angle: 94 }, { x: 207, y: 206, r: 9, long: 16, angle: 84 }];
const SORE = [
  { kind: 'heat', x: 184, y: 92, r: 44 }, { kind: 'bruise', x: 80, y: 204, rx: 28, ry: 38 }, { kind: 'heat', x: 88, y: 92, r: 42 },
  { kind: 'bruise', x: 212, y: 208, rx: 26, ry: 38 }, { kind: 'swell', x: 40, y: 128, r: 48 }, { kind: 'swell', x: 256, y: 120, r: 50 },
];
const WRAPS = [[[2, 74], [146, 82], 24], [[2, 81], [146, 89], 24], [[2, 88], [146, 96], 23]].map(([a, b, off]) => [...up([a, b]), off]);
const HARD = shades('#1e0410', '#6a1022', '#b02a34', '#e25246', '#ff9a78', '#ffdcc0'); // a knot: hard, bunched and bloodshot
let puff = [1, 1]; // how swollen both sides are. still() sets it right before the outline is drawn

const DEEP = 0x2c0a1c, kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
const sprite = (key, drawIt) => once(`s-${key}`, () => { const c = sheet(drawIt), list = []; c.data.forEach((v, i) => { if (v >= 0) list.push(i % FW, (i / FW) | 0, v); }); return list; }); // drawn once, then placed anywhere, very quickly
const place = (c, list, dx = 0, dy = 0) => { for (let i = 0; i < list.length; i += 3) c.set(list[i] + dx, list[i + 1] + dy, list[i + 2]); };

const ivory = () => once('bones', () => sheet((c) => {
  bone(c, FEMUR, { round: 15, seed: 4 }); bone(c, TIBIA, { round: 14, seed: 5 });
  for (const g of GRAIN) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.32); c.blend(x + 1, y, P.bone[12], 0.26); } }
  cartilage(c, LINING, 2); for (const m of PADS) cartilage(c, m, 3); band(c, CROSS, 3.6, { seed: 9, flare: 0.5 });
  bone(c, FIBULA, { round: 9, seed: 6 }); bone(c, SIT, { round: 16, seed: 8 });
  for (const g of GRAIN.slice(8, 10)) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (SIT.has(Math.round(x), Math.round(y))) { c.blend(x, y, P.bone[3], 0.4); c.blend(x, y + 1, P.bone[12], 0.35); } }
}));

// ---- plates on the bones ----------------------------------------------------------------------

const cut = (from, to) => slab(SHAFT.shrink(3), (x, y) => { const v = y - (x - 170) * 0.13; return v > from && v < to; });
const SLOT = [[163, 120], [158, 158]]; // a spring in the thigh bone takes up the load
const PLATES = [ // steps 25 to 32, never across a joint
  (c) => { plate(c, SIT.shrink(3), { screws: [[86, 2], [134, 4], [132, 20], [104, 32]], seams: [[[124, -10], [128, 10], [118, 40]]], vents: [[130, 10, 8, 2], [130, 13, 8, 2]] }); for (const [x, y, r] of [[101, 14, 9.6], [115.4, 18, 6.8]]) O(x, y, r).each((a, b) => c.set(a, b, P.carbon[1])); },
  (c) => { plate(c, cut(-30, 40), { screws: [[180, 6], [172, 32], [183, 30]], seams: [[[160, 16], [196, 20]]], vents: [[171, 22, 9, 2], [171, 26, 9, 2]], size: 2 }); collar(c, 40, 12); },
  (c) => { plate(c, cut(50, 104), { screws: [[172, 60], [164, 96], [174, 98]], seams: [[[150, 76], [186, 80]]], vents: [[162, 84, 9, 2], [162, 88, 9, 2]], size: 2 }); collar(c, 106, 12); },
  (c) => { plate(c, join(cut(116, 300), slab(FEMUR.shrink(4), (x, y) => y > 164)).and(slab(FEMUR, (x, y) => y < 191 - Math.abs(x - 152) * 0.18)), { screws: [[152, 172], [168, 176], [136, 181]], size: 2, vents: [[146, 178, 12, 2], [146, 182, 12, 2]] }); for (const [a, b] of [SLOT]) L(a, b, 7).each((x, y) => c.set(x, y, P.carbon[1])); },
  (c) => plate(c, slab(FEMUR.shrink(4), (x, y) => x > 153 && y > 194 - (x - 152) * 0.16 && y < 247), { screws: [[170, 202], [197, 212], [199, 230], [172, 230]], seams: [[[184, 190], [186, 214], [178, 250]]], vents: [[168, 212, 10, 2], [168, 216, 10, 2], [168, 220, 10, 2]] }),
  (c) => plate(c, slab(FEMUR.shrink(4), (x, y) => x < 152 && y > 194 - (152 - x) * 0.16 && y < 248), { screws: [[134, 202], [105, 214], [103, 234], [133, 230]], seams: [[[122, 190], [118, 214], [124, 252]]], vents: [[126, 212, 10, 2], [126, 216, 10, 2], [126, 220, 10, 2]] }),
  (c) => plate(c, slab(TIBIA.shrink(3), (x, y) => y > 269), { screws: [[101, 275], [139, 276], [166, 276], [199, 275], [139, 296], [166, 296]], seams: [[[120, 262], [124, 304]], [[184, 262], [180, 304]], [[124, 284], [181, 284]]], vents: [[134, 288, 7, 2], [134, 291, 7, 2], [164, 288, 7, 2], [164, 291, 7, 2]], engrave: 0 }),
  (c) => plate(c, FIBULA.shrink(2), { bevel: 3, engrave: 0, screws: [[215, 285]], seams: [[[204, 292], [226, 294]]] }),
];
const collar = (c, y, w) => { const x = 170 - (y - 60) * 0.134; plate(c, L([x - w, y - 1.6], [x + w, y + 1.6], 4.4), { bevel: 3, engrave: 0, colors: P.armor }); for (const s of [-0.8, 0.8]) screw(c, x + w * s, y + 1.6 * s, 2); };
const skeleton = (level) => once(`plates${Math.min(8, level)}`, () => { const c = new Canvas(FW, FH); stamp(c, ivory()); PLATES.forEach((put, i) => { if (level > i) put(c); }); return c; });

const grip = (c, a, b, r = 5) => { plate(c, L(a, b, r), { bevel: 3, engrave: 0 }); for (const p of [a, b]) screw(c, ...p, 2.4); }; // a clamp across a tendon
const see = (c, bones, m, k) => m.each((x, y) => { const v = bones.data[y * FW + x]; if (v >= 0) c.blend(x, y, v, k); }); // X-ray: the bones shine through the muscles
const shade = (c, m, under, color, k = 0.66) => { for (const [far, dark] of once(`shade${under}`, () => { const a = m.grow(2), b = m.grow(5); return [[a.minus(m), 1], [b.minus(a), 0.5]]; })) far.each((x, y) => { if (c.get(x, y) >= 0) c.blend(x, y, color, k * dark); }); }; // a muscle in front throws a soft shadow
const HIDE = THREE.map((d) => fanMap(d).mask), HEADS = join(...CALVES.map((d) => fanMap(d).mask)), SHOWN = join(...HIDE, T(CORD, 9)), OPEN = SHOWN.map((i) => !SHOWN.d[i]); // what no hamstring covers

// ---- the winch ---------------------------------------------------------------------------------

const STEEL = shades('#060a12', '#1a2434', '#32445a', '#58708e', '#8ca4be', '#c4d6e8', '#ffffff');
const REEL = [158, 66], DRUM = 33, TEETH = 24, IDLER = [221, 111, 11], WHEELS = [[230, 208, 15], [64, 208, 15]], FEET = [[231, 292], [66, 292]];
const PIVOT = [216, 40], POST = [237, 66];
// The straight line that touches two wheels. r2 below zero crosses over to the other side.
const touch = ([x1, y1], r1, [x2, y2], r2, side) => { const D = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / D, uy = (y2 - y1) / D, s = (r1 - r2) / D, k = Math.sqrt(1 - s * s) * side, mx = ux * s - uy * k, my = uy * s + ux * k; return [[x1 + mx * r1, y1 + my * r1], [x2 + mx * r2, y2 + my * r2]]; };
const lineTo = (a, b) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); };
const around = ([x, y, r], a, b) => { const from = Math.atan2(a[1] - y, a[0] - x); let by = Math.atan2(b[1] - y, b[0] - x) - from; while (by > Math.PI) by -= TAU; while (by < -Math.PI) by += TAU; const n = Math.max(2, Math.ceil(Math.abs(by) * r / 4)); return Array.from({ length: n - 1 }, (_, i) => [x + Math.cos(from + (by * (i + 1)) / n) * r, y + Math.sin(from + (by * (i + 1)) / n) * r]); };
const RUNS = (() => {
  const [o1, o2] = touch(REEL, DRUM, IDLER, -IDLER[2], 1), [p1, p2] = touch(IDLER, IDLER[2], WHEELS[0], WHEELS[0][2], -1), [q1, q2] = touch(WHEELS[0], WHEELS[0][2], FEET[0], 0, -1);
  const [r1, r2] = touch(REEL, DRUM, WHEELS[1], WHEELS[1][2], 1), [s1, s2] = touch(WHEELS[1], WHEELS[1][2], FEET[1], 0, 1), mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  return [
    { points: [...lineTo(o1, o2), ...around(IDLER, o2, p1), ...lineTo(p1, p2), ...around(WHEELS[0], p2, q1), ...lineTo(q1, mid(q1, q2, 0.34))], pull: [mid(q1, q2, 0.34), q2], down: [p1, p2] },
    { points: [...lineTo(r1, r2), ...around(WHEELS[1], r2, s1), ...lineTo(s1, mid(s1, s2, 0.34))], pull: [mid(s1, s2, 0.34), s2], down: [r1, r2] },
  ];
})();
const ROPE = 3.7;
const ropeOf = (i) => once(`rope${i}`, () => { // every pixel of a cable: where, how far along, how far to the side, how bright
  const map = tubeMap(RUNS[i].points, ROPE), m = new Mask(FW, FH), list = [], angles = Array.from({ length: 401 }, (_, n) => map.at(n / 400)[2]);
  for (const [n, [s, o]] of map) { const a = angles[Math.round(s * 400)], nx = -Math.sin(a) * o, ny = Math.cos(a) * o; m.d[n] = 1; list.push(n, s * map.len, o * ROPE, 2.4 + Math.sqrt(1 - o * o) * 4 - (nx * 0.52 + ny * 0.6) * 4); }
  const edge = []; m.grow(1).minus(m).each((x, y) => edge.push(y * FW + x)); return { list, edge, len: map.len };
});
// run: how far the cable has moved.  light(p): how much light there is p pixels along it
function rope(c, i, run, light) {
  const { list, edge } = ropeOf(i); for (const n of edge) c.data[n] = mix(c.data[n] < 0 ? FILM : c.data[n], STEEL[0], 0.92);
  for (let q = 0; q < list.length; q += 4) {
    const n = list[q], x = n % FW, y = (n / FW) | 0, p = list[q + 1] + run, o = list[q + 2], a = turn((p + o) / 7), b = turn((p - o) / 7), v = list[q + 3] + (a < 0.5 !== b < 0.5 ? 1.7 : -0.7) + (a < 0.13 || b < 0.13 ? -1.8 : 0), k = light ? clamp(light(list[q + 1])) : 0;
    c.data[n] = k > 0 ? mix(tone(STEEL, v, x, y), tone(P.cyan, v + 3.4, x, y), k) : tone(STEEL, v, x, y);
  }
}
const lamp = (c, x0, y0, r, color, k) => { for (let y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(FH - 1, y0 + r); y++) for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(FW - 1, x0 + r); x++) { const i = y * FW + x; if (c.data[i] < 0) continue; const v = Math.floor((1 - Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r) * 7 + ((x + y) & 1 ? 0.25 : -0.25)); if (v >= 1) c.data[i] = mix(c.data[i], color, k * (v / 7) ** 1.4); } }; // like halo(), but never on the empty film
const tooth = (w) => 44 - 5 * w; // the edge of the ratchet: steep on one side, a slope on the other
function reel(c, angle, n, t) {
  const [x0, y0] = REEL, lit = n >= 23, full = n >= 24, live = n >= 22;
  for (let y = y0 - 47; y < y0 + 47; y++) for (let x = x0 - 47; x < x0 + 47; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > 47) continue; const a = Math.atan2(dy, dx), lean = (dx * 0.52 + dy * 0.6) / d, spin = (a - angle) / TAU;
    if (d >= 35) { // the ratchet wheel
      const tip = tooth(turn(spin * TEETH)); if (d > tip + 1) { if (c.get(x, y) >= 0) c.blend(x, y, INK, d < tip + 3 ? 0.5 : 0.22); continue; } if (d > tip) { c.set(x, y, P.titan[0]); continue; }
      const near = Math.hypot((turn(spin * 12) - 0.5) * 19, d - 37.6); c.set(x, y, near < 1.2 ? P.carbon[1] : tone(P.titan, 6.8 - lean * (d > 39.5 ? 4.8 : -2) + (d > tip - 1.2 ? 2 : 0) + (near < 2.2 ? 1.4 : 0) - (d < 35.9 ? 4 : 0), x, y)); continue;
    }
    if (d >= 18.5) { // the cable, wound around the drum in a spiral, below six spokes
      const s = (turn(spin * 6) - 0.5) * (TAU / 6) * d, far = Math.abs(s); if (far < 1.9) { c.set(x, y, tone(P.titan, 8 - lean * 2.4 - s * 1.6, x, y)); continue; } if (far < 2.9) { c.set(x, y, P.titan[0]); continue; }
      const wound = (35 - d) / 4 + turn(a / TAU), f = wound - Math.floor(wound), p = spin * 30, u = turn(p + f * 0.62), w = turn(p - f * 0.62), v = f < 0.12 ? 0.7 : 1.4 + Math.sin(f * Math.PI) * 5.2 - lean * (0.5 - f) * 7 + (u < 0.5 !== w < 0.5 ? 1.6 : -0.6) - (d > 33 ? 2.2 : 0) - (far < 4.4 ? 1.8 : 0);
      const k = lit ? (full ? 0.55 : 0.22) + 0.62 * wave(wound * 0.6 + t * (full ? 2 : 1)) ** 2 : live ? 0.34 * clamp(1 - (d - 18) / 11) : 0; c.set(x, y, k > 0 ? mix(tone(STEEL, v, x, y), tone(P.cyan, v + 2.6, x, y), clamp(k)) : tone(STEEL, v, x, y)); continue;
    }
    if (n < 21 || d > 12.8) { c.set(x, y, d > 17.6 ? P.titan[0] : tone(n < 21 ? P.titan : P.armor, n < 21 ? 6.6 - lean * (d > 15.6 ? 4.6 : 1.4) + (Math.abs(d - 7.4) < 0.6 ? -3 : 0) : 5.6 - lean * (d > 16 ? 5 : d < 14 ? -4 : 1), x, y)); continue; }
    const q = d / 12.8, f = turn((a / TAU) * 8 + q * 1.5 - t * (full ? 3 : 1)), power = live ? 1 : 0; c.set(x, y, q < 0.3 ? tone(power ? P.cyan : P.carbon, power ? 12 - 8 * q : 4 - lean * 2, x, y) : mix(tone(P.carbon, 1.5 + 6 * f, x, y), tone(P.cyan, 3 + 7 * f * (1.1 - q * 0.5), x, y), power * 0.92));
  }
  if (n < 21) { for (let i = 0; i < 6; i++) screw(c, x0 + Math.cos(angle + (i * TAU) / 6) * 12, y0 + Math.sin(angle + (i * TAU) / 6) * 12, 2.4); sphere(c, x0, y0, 5, P.titan); } else for (let i = 0; i < 8; i++) screw(c, x0 + Math.cos((i / 8) * TAU + 0.4) * 15.2, y0 + Math.sin((i / 8) * TAU + 0.4) * 15.2, 1.5);
}
function pawl(c, angle) { // it drops behind every tooth, so the wheel can never run back
  const at = 0.05, r = tooth(turn(((at - angle) / TAU) * TEETH)) + 2.4, tip = [REEL[0] + Math.cos(at) * r, REEL[1] + Math.sin(at) * r], hold = [lerp(PIVOT[0], tip[0], 0.55) + 3, lerp(PIVOT[1], tip[1], 0.55) + 1];
  spring(c, POST, hold, { r: 4.2, coils: 5, wire: 1.4 }); rod(c, PIVOT, tip, 3.4, P.titan); rod(c, tip, [tip[0] - 3.4, tip[1] + 2], 2, P.titan); sphere(c, ...PIVOT, 6, P.titan); screw(c, ...PIVOT, 2.8); sphere(c, ...POST, 4.4, P.titan); screw(c, ...POST, 2);
}
function pulley(c, [x0, y0, r], angle, holes, lit) { // the cable runs around its rim
  for (let y = Math.floor(y0 - r - 2); y <= y0 + r + 2; y++) for (let x = Math.floor(x0 - r - 2); x <= x0 + r + 2; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > r + 1.6) continue; if (d > r + 0.6) { c.set(x, y, P.titan[0]); continue; } const a = Math.atan2(dy, dx), lean = (dx * 0.52 + dy * 0.6) / (d || 1), h = Math.hypot((turn(((a - angle) / TAU) * holes) - 0.5) * (TAU / holes) * r * 0.62, d - r * 0.62);
    if (h < r * 0.17) { c.set(x, y, lit ? tone(P.cyan, 6 + 3 * lit, x, y) : P.carbon[1]); continue; } c.set(x, y, tone(P.titan, 6.8 - lean * (d > r * 0.84 ? 5 : d < r * 0.36 ? 4 : 1.4) + (h < r * 0.17 + 1 ? 1.6 : 0) - (Math.abs(d - r * 0.84) < 0.6 ? 3 : 0), x, y));
  }
  sphere(c, x0, y0, r * 0.28, lit ? P.cyan : P.titan); if (!lit) screw(c, x0, y0, Math.max(1.6, r * 0.16));
}
// The cable pulls a disc up through a cage and squeezes a spring, so it never goes slack. tight 0..1
function tensioner(c, i, tight, lit) {
  const [a, b] = RUNS[i].pull, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], disc = len - 9 - 15 * tight, R = 7;
  for (const o of [-11, 11]) rod(c, at(0, o), at(len, o), 1.6, P.chrome); rod(c, at(0), at(disc), 1.7, lit ? P.cyan : P.chrome); const n = 6, pitch = (disc - 7) / n;
  for (let k = 0; k < n; k++) rod(c, at(4 + (k + 0.5) * pitch, R), at(4 + (k + 1) * pitch, -R), 1.6, P.titan, { dark: 0.5 }); rod(c, at(0), at(disc), 1.4, lit ? P.cyan : P.chrome, { outline: false, bias: lit * 2 }); for (let k = 0; k < n; k++) rod(c, at(4 + k * pitch, -R), at(4 + (k + 0.5) * pitch, R), 1.9, P.titan);
  rod(c, at(disc, -11), at(disc, 11), 2.6, P.armor); rod(c, at(0, -12), at(0, 12), 3.4, P.titan); for (const o of [-10, 10]) screw(c, ...at(0, o), 1.8);
}
const BASE = B([[128, -10], [214, -10], [232, 12], [249, 46], [249, 88], [241, 118], [222, 130], [203, 124], [186, 116], [158, 121], [128, 110], [107, 88], [102, 64], [112, 40], [128, 22]]);
const winch = () => sprite('base', (c) => { // the armored bed of the winch, bolted to the sit bone and the thigh bone
  armor(c, BASE, { screws: [[137, 6], [172, 4], [208, 6], [226, 22], [241, 84], [206, 116], [240, 48]] });
  for (const w of [[[148, 2], [162, 2], [160, 9], [146, 12]], [[182, 2], [198, 2], [203, 14], [186, 10]], [[222, 80], [234, 78], [232, 92], [224, 94]]]) { const m = B(w); m.grow(1.5).minus(m).each((x, y) => c.set(x, y, P.armor[(x + y) % 2 ? 9 : 10])); m.each((x, y) => c.set(x, y, (x + y) % 5 ? P.carbon[1] : P.carbon[4])); } // openings with a grille
  const ring = O(...REEL, 52).minus(O(...REEL, 46)); plate(c, ring, { bevel: 3, engrave: 0 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2; screw(c, REEL[0] + Math.cos(a) * 49.4, REEL[1] + Math.sin(a) * 49.4, 1.8); }
  O(...REEL, 47).each((x, y) => c.set(x, y, mix(P.carbon[1], INK, 0.4)));
  for (const [x, y] of [PIVOT, POST]) plate(c, O(x, y, 8.4), { bevel: 3, engrave: 0 });
});
const holder = (i) => sprite(`holder${i}`, (c) => { const [x, y] = WHEELS[i], s = i ? 1 : -1; plate(c, B([[x - 9 * s, y - 9], [x + 6 * s, y - 13], [x + 36 * s, y - 2], [x + 40 * s, y + 9], [x + 34 * s, y + 17], [x + 6 * s, y + 13], [x - 9 * s, y + 8]]), { bevel: 3, engrave: 0, screws: [[x + 33 * s, y + 2], [x + 32 * s, y + 11]], size: 2.4 }); });
const foot = (i) => sprite(`foot${i}`, (c) => { const [x, y] = FEET[i], s = i ? 1 : -1; plate(c, B([[x - 14 * s, y - 5], [x + 10 * s, y - 6], [x + 42 * s, y - 5], [x + 46 * s, y + 5], [x + 45 * s, y + 30], [x + 6 * s, y + 32], [x - 14 * s, y + 28]]), { colors: P.armor, bevel: 3, engrave: 0, screws: [[x - 8 * s, y + 1], [x + 26 * s, y + 3], [x + 38 * s, y + 3]], size: 2.6, vents: [[x + (s > 0 ? 4 : -16), y + 1, 12, 2], [x + (s > 0 ? 4 : -16), y + 5, 12, 2]] }); });

// The cuff around the thigh, in three pieces, with two pairs of rollers that lead the cables.
const HULL = skin(0, 0).grow(6), level = (x) => 154 + 9 * Math.sin(clamp((x - 44) / 206) * Math.PI), GUIDES = RUNS.map(({ down: [a, b] }, i) => { const y = level(i ? 76 : 234) + 1; return [lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])), y]; });
const strap = (a, b, x0 = 0, x1 = FW) => slab(HULL, (x, y) => { const d = y - level(x); return d >= a && d < b && x >= Math.max(x0, GUIDES[1][0] - 8) && x < Math.min(x1, GUIDES[0][0] + 8); });
const cuff = () => sprite('cuff', (c) => {
  for (const [x0, x1] of [[0, 110], [112, 186], [188, FW]]) { const a = Math.max(48, x0), b = Math.min(246, x1), m = (a + b) / 2; armor(c, strap(-14, 14, x0, x1), { screws: x0 === 112 ? [[118, level(118) - 6], [180, level(180) - 6], [118, level(118) + 5], [180, level(180) + 5]] : [[x0 ? 194 : 104, level(104) - 6], [x0 ? 194 : 104, level(104) + 5]], vents: x0 === 112 ? [[m - 14, level(m) - 5, 28, 2], [m - 14, level(m) - 1, 28, 2]] : [] }); }
  strap(-14, 14).each((x, y) => { const k = (Math.abs(x - 140) - 62) / 60; if (k > 0) c.blend(x, y, INK, Math.min(0.42, Math.round(k * 7 + ((x + y) % 2) * 0.5) / 12)); }); // darker where it curves away
  plate(c, strap(10, 16), { bevel: 3, engrave: 0 }); plate(c, strap(-16, -11), { bevel: 3, engrave: 0 });
});
const guide = (i) => sprite(`guide${i}`, (c) => { const [x, y] = GUIDES[i], box = B([[x - 17, y - 14], [x - 10, y - 21], [x + 10, y - 21], [x + 17, y - 14], [x + 17, y + 14], [x + 10, y + 21], [x - 10, y + 21], [x - 17, y + 14]]); plate(c, box, { bevel: 4, engrave: 0, screws: [[x - 11, y - 14], [x + 11, y - 14], [x - 11, y + 14], [x + 11, y + 14]], size: 2 }); L([x, y - 22], [x, y + 22], 6).and(box).each((a, b) => c.set(a, b, INK)); });
const BEAD = once('bead', () => { const list = []; strap(3, 5).each((x, y) => { if ([110, 187].every((s) => Math.abs(x - s) > 6) && x > 54 && x < 240 && GUIDES.every((g) => Math.abs(x - g[0]) > 20)) list.push(x, y); }); return list; }); // a line of light in the cuff

const PULLS = [[OUTER, 0], [MIDDLE, 1], [INNER, 2]].flatMap(([def, i]) => [0.22, 0.5, 0.78].map((u) => ({ i, line: track(Array.from({ length: 12 }, (_, n) => fanMap(def).point(u, 0.04 + n * 0.058))) }))); // light along the carbon fibers
const FREE = [HIDE[0], HIDE[1].minus(HIDE[0]), HIDE[2].minus(HIDE[1]).minus(HIDE[0]).minus(HEADS)];

// ---- the picture --------------------------------------------------------------------------------

export const { draw, focus, surface } = section({
  id: 'hamstrings', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => (y < 224 ? puff[x < 148 ? 0 : 1] : 0),

  still(c, k) {
    const n = k.level, on = (v) => n >= v, bones = skeleton(n), pull = (def, at, i, seed, capped, colors = P.muscle) => (on(at) ? carbon(c, def, { seed, cap: capped }) : muscle(c, def, { progress: i < 0 ? 3 : k.knit(i), weak: k.weak, seed, colors }));
    puff = [1 - k.heal(5), 1 - k.heal(6)];
    pull(SIDE, 16, -1, 8, true); pull(INSIDE, 15, -1, 9, true); stamp(c, bones);
    for (const p of TWIGS) vessel(c, p.points, 1, P.blood, 0.7);
    vessel(c, VEIN.points, 2.7, P.vein); vessel(c, ARTERY.points, 2.4, P.blood);
    pull(SHORT, 9, -1, 10, true); pull(INNER, 12, 2, 3, on(13), tint(P.muscle, DEEP, 0.24)); see(c, bones, HIDE[2], 0.13);
    stamp(c, once(`calves${k.weak.toFixed(2)}`, () => sheet((q) => CALVES.forEach((d, i) => muscle(q, d, { weak: k.weak, seed: 11 + i }))))); see(c, bones, HEADS, on(5) ? 0.24 : 0.16); // the tops of the calf muscles
    vessel(c, NERVE.points, 1.8, P.nerve, 0.9); vessel(c, BRANCH.points, 1.5, P.nerve, 0.9);
    shade(c, HIDE[1], 'middle', on(11) ? INK : DEEP); pull(MIDDLE, 11, 1, 6, on(13)); see(c, bones, HIDE[1], 0.1); shade(c, HIDE[0], 'outer', on(9) ? INK : DEEP); pull(OUTER, 9, 0, 5, on(10)); see(c, bones, HIDE[0], on(2) ? 0.34 : 0.2);
    KNOTS.forEach((q, i) => { const tight = 1 - k.heal(19 + i); if (tight > 0) { knot(c, { ...q, r: q.r + 2, long: q.long + 2 }, tight, HARD.map((v) => mix(v, DEEP, 0.72))); knot(c, q, tight, HARD); } });
    if (on(14)) { for (const o of [-4.6, 4.6]) cable(c, CORD.map(([x, y]) => [x + o, y - o * 0.3]), 3.6, { ends: false }); grip(c, [104, 30], [124, 25], 4.6); grip(c, [111, 67], [135, 60], 5); } else band(c, CORD, 8.4, { progress: k.knit(3), seed: 4, flare: 0.35 });
    if (on(10)) { grip(c, [204, 240], [222, 239]); grip(c, [206, 275], [223, 275]); }
    if (on(13)) { grip(c, [83, 238], [115, 235]); grip(c, [83, 275], [110, 273]); }
  },

  moving(c, k, t) {
    const n = k.level, on = (v) => n >= v, open = clipped(c, OPEN), hurt = 1 - k.step / 24, s = wave(t), swollen = Math.max(...[5, 6].map((i) => 1 - k.heal(i)));
    flow(open, VEIN, 1 - t, { colors: P.vein, gap: 15, size: 3, trips: 1, k: 0.8 - 0.3 * swollen }); flow(open, ARTERY, t, { gap: 14, size: 3, trips: 2 }); for (const p of TWIGS) flow(open, p, t, { gap: 14, size: 1, trips: 1, k: 0.7 });
    for (const p of [NERVE, BRANCH]) spark(open, p, t, { color: P.nerve[10], k: clamp(0.95 - 0.55 * Math.max(0, hurt)), r: k.step >= 24 ? 2 : 1 }); // one signal that splits above the knee
    if (on(1)) { gear(c, 101, 14, 8.6, 9, (t / 9) * TAU); gear(c, 115.4, 18, 5.9, 6, (-t / 6) * TAU + 0.42); }
    if (on(4)) { const [a, b] = SLOT, hidden = clipped(c, OPEN); spring(hidden, a, [lerp(b[0], a[0], 0.2 * s), lerp(b[1], a[1], 0.2 * s)], { r: 4.6, coils: 7, wire: 1.5 }); rod(hidden, [a[0] - 5, a[1] - 1], [a[0] + 5, a[1] + 1], 2, P.titan); rod(hidden, [lerp(b[0], a[0], 0.2 * s) - 5, lerp(b[1], a[1], 0.2 * s) - 1], [lerp(b[0], a[0], 0.2 * s) + 5, lerp(b[1], a[1], 0.2 * s) + 1], 2, P.titan); }
    const strut = (x0, y0, x1, y1, i) => { const y = lerp(y0, y1, 0.1 + 0.26 * wave(t + i * 0.25)), x = lerp(x0, x1, (y - y0) / (y1 - y0)); rod(c, [x0, y0], [x1, y1], 1.7, P.chrome); spring(c, [x, y], [x1, y1], { r: 4.4, coils: 5, wire: 1.4, rod: false }); rod(c, [x - 5, y], [x + 5, y], 1.8, P.titan); };
    if (on(10)) strut(213, 245, 214, 270, 0); if (on(13)) { strut(89, 243, 89, 270, 1); strut(104, 241, 102, 269, 2); }
    if (on(14)) for (const o of [-4.6, 4.6]) glint(c, CORD.map(([x, y]) => [x + o, y - o * 0.3]), t + (o > 0 ? 0.5 : 0), P.cyan[9]);
    if (on(24)) for (const { i, line } of PULLS) energy(clipped(c, FREE[i]), line, t, { k: 0.72, pulses: 2 });
  },

  over(c, k, t) {
    const n = k.level, on = (v) => n >= v; if (n < 17) return;
    const full = on(24), speed = full ? 2 : 1, angle = ((t * speed) / 6) * TAU, run = 35 * speed * t, s = wave(t), tight = full ? s : 0.22 * s, side = [on(18), on(19)];
    if (on(22)) lamp(c, ...REEL, full ? 92 : 70, P.cyan[7], full ? 0.5 : 0.32);
    place(c, winch());
    if (on(22)) for (const [x, y] of rim()) c.blend(x, y, P.cyan[8], 0.4 + 0.45 * wave((x + y) / 120 - t) ** 2);
    const shine = !on(23) ? null : full ? (p) => 0.6 + 0.4 * wave(p / 58 - t * 2) ** 2 : (p) => 0.95 * wave(p / 70 - t) ** 2.4;
    if (full) for (const i of [0, 1]) { lamp(c, WHEELS[i][0], WHEELS[i][1], 50, P.cyan[8], 0.5 + 0.2 * s); lamp(c, FEET[i][0], FEET[i][1] - 22, 46, P.cyan[8], 0.4 + 0.25 * s); }
    for (const i of [0, 1]) if (side[i]) { const [x, y] = FEET[i], w = i ? 1 : -1; place(c, holder(i)); place(c, foot(i)); if (full) rod(c, [x + 5 * w, y + 3.5], [x + 15 * w, y + 3.5], 2.6, P.cyan, { bias: 1 + 2 * s }); tensioner(c, i, tight, on(23) ? 1 : 0); }
    if (side[0]) pulley(c, IDLER, (-t * speed * TAU) / 2, 4, on(23) ? s : 0);
    for (const i of [0, 1]) if (side[i]) { pulley(c, WHEELS[i], ((i ? 1 : -1) * t * speed * TAU * 3) / 8, 8, on(23) ? 0.5 + 0.5 * s : 0); rope(c, i, run, shine); }
    if (full) for (const [i, u] of ringLight()) { const k = wave(u * 3 - t) ** 2; c.data[i] = mix(c.data[i], P.cyan[k > 0.7 ? 11 : 9], 0.2 + 0.75 * k); }
    reel(c, angle, n, t); pawl(c, angle);
    if (on(20)) { place(c, cuff()); for (const i of [0, 1]) { place(c, guide(i)); window_(c, i, run, shine); for (const o of [-1, 1]) pulley(c, [GUIDES[i][0] + o * 9, GUIDES[i][1], 5.4], o * t * speed * TAU, 3, full ? 0.6 : 0); } }
    if (on(23)) for (let i = 0; i < BEAD.length; i += 2) c.blend(BEAD[i], BEAD[i + 1], P.cyan[9], 0.5 + 0.45 * wave(BEAD[i] / 90 - t));
  },

  finish(c, k, t) {
    if (k.level < 24 || k.surface) return c;
    const out = new Canvas(FW, FH), rise = Math.round(5 * wave(t)); // full power: the cables pull tight and the leg shoots up
    for (let y = 0; y < FH; y++) { const at = y + rise, from = (at < FH ? at : 2 * FH - 2 - at) * FW; out.data.set(c.data.subarray(from, from + FW), y * FW); }
    streaks(out, t); return out;
  },

  muscles(c, m) {
    const flesh = (def, seed, colors = m.colors) => muscle(c, def, { colors, cord: m.cord, seed });
    flesh(SKINNED.deep, 20, m.colors.map((v) => mix(v, INK, 0.45))); flesh(SIDE, 21); flesh(INSIDE, 22); band(c, SKINNED.strap, 4.4, { colors: m.cord, seed: 23, flare: 0.1 });
    flesh(INNER, 26); flesh(SKINNED.calfIn, 24); flesh(SKINNED.calfOut, 25); flesh(SHORT, 27); flesh(MIDDLE, 28); flesh(OUTER, 29); flesh(SKINNED.seat, 30);
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 15) { const def = THREE[Math.floor((step - 7) / 3)], map = fanMap(def); return { kind: 'knit', points: [0.05, 0.35, 0.65, 0.95].map((u) => map.point(u, def.tear)) }; }
    if (step <= 18) return { kind: 'knit', points: CORD };
    if (step <= 22) { const q = KNOTS[Math.ceil(step) - 19], a = (q.angle / 180) * Math.PI; return { kind: 'move', points: [-1, 0, 1].map((v) => [q.x + Math.cos(a) * q.long * v, q.y + Math.sin(a) * q.long * v]) }; }
    if (step <= 23) return { kind: 'free', points: [[60, 178], [148, 184], [236, 190]] };
    if (step <= 24) return { kind: 'color', points: [[180, 90], [120, 100], [84, 180], [196, 220]] };
    return { kind: 'power', points: WHERE[Math.min(24, Math.ceil(step) - 24) - 1] };
  },
});

const WHERE = [[[108, 8]], [[176, 14]], [[168, 80]], [[156, 150]], [[186, 230]], [[122, 230]], [[150, 288]], [[214, 294]], [[190, 110], [206, 190]], [[212, 266]], [[122, 90], [104, 180]], [[78, 120], [84, 200]], [[98, 264]], [CORD[1]], [[54, 70]], [[238, 90]], [REEL], [IDLER.slice(0, 2), WHEELS[0].slice(0, 2), FEET[0]], [[98, 110], WHEELS[1].slice(0, 2), FEET[1]], [GUIDES[1], [148, 163], GUIDES[0]], [REEL], [REEL], [REEL, WHEELS[0].slice(0, 2), WHEELS[1].slice(0, 2)], [REEL, ...FEET]];
const ringLight = () => once('ring', () => { const list = []; for (let y = REEL[1] - 56; y < REEL[1] + 56; y++) for (let x = REEL[0] - 56; x < REEL[0] + 56; x++) { const d = Math.hypot(x + 0.5 - REEL[0], y + 0.5 - REEL[1]); if (y >= 0 && d > 47.4 && d < 51.4) list.push([y * FW + x, turn(Math.atan2(y - REEL[1], x - REEL[0]) / TAU)]); } return list; });
const rim = () => once('rim', () => { const list = []; BASE.shrink(4).edge().each((x, y) => { if (Math.hypot(x - REEL[0], y - REEL[1]) > 55) list.push([x, y]); }); return list; });
function window_(c, i, run, shine) { // the cable again, but only inside the window of its guide
  const [x, y] = GUIDES[i], { list } = ropeOf(i), key = `win${i}`, part = once(key, () => { const out = []; for (let q = 0; q < list.length; q += 4) { const px = list[q] % FW, py = (list[q] / FW) | 0; if (Math.abs(px - x) < 9 && Math.abs(py - y) < 21) out.push(q); } return out; });
  for (const q of part) { const n = list[q], px = n % FW, py = (n / FW) | 0, p = list[q + 1] + run, o = list[q + 2], a = turn((p + o) / 7), b = turn((p - o) / 7), v = list[q + 3] + (a < 0.5 !== b < 0.5 ? 1.7 : -0.7) + (a < 0.13 || b < 0.13 ? -1.8 : 0), k = shine ? clamp(shine(list[q + 1])) : 0; c.data[n] = k > 0 ? mix(tone(STEEL, v, px, py), tone(P.cyan, v + 3.4, px, py), k) : tone(STEEL, v, px, py); }
}
const LANES = Array.from({ length: 40 }, (_, i) => { const u = (i >> 1) / 20, x = 1 + turn(u * 12.36) * 58; return { x: i % 2 ? FW - 3 - x : x, long: 46 + noise(i, 3, 60) * 70, from: noise(i, 4, 60), wide: [1, 2, 3, 2, 3][(i >> 1) % 5] }; });
function streaks(c, t) { // the air rushes past on both sides, only on the empty film
  for (const { x, long, from, wide } of LANES) { const y0 = turn(from + t) * (FH + long * 2) - long * 0.5; for (let j = 0; j < long; j++) { const f = j / long, y = Math.round(y0 - j); if (y < 0 || y >= FH) continue; for (let o = 0; o < wide; o++) { const q = y * FW + Math.round(x) + o; if (c.data[q] < 0 && f < 1 - 0.3 * Math.abs(o - (wide - 1) / 2)) c.data[q] = mix(FILM, f < 0.05 ? WHITE : P.cyan[f < 0.2 ? 9 : 7], (1 - f) ** 1.2 * Math.min(1, (j + 1) / 5) * 0.68); } } }
}

// The muscle picture, which the scan sweep starts from.
const SKINNED = {
  deep: { a: [[120, 40], [112, 110], [104, 190], [96, 250], [96, 312]], b: [[176, 40], [196, 110], [208, 190], [210, 250], [206, 312]], strands: 9 },
  strap: [[250, -20], [250, 50], [243, 130], [230, 190], [219, 240], [214, 300]],
  calfIn: { a: [[104, 216], [92, 246], [88, 276], [86, 314]], b: [[122, 214], [142, 244], [148, 276], [149, 314]], root: 0.1, strands: 6 },
  calfOut: { a: [[182, 216], [160, 246], [153, 276], [151, 314]], b: [[200, 218], [211, 246], [215, 276], [214, 314]], root: 0.1, strands: 6 },
  seat: { a: [[60, -60], [110, -56], [170, -50], [240, -30]], b: [[34, 2], [96, 24], [150, 18], [216, -2]], strands: 7 },
};
