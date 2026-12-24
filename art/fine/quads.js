// The right thigh from the front in fine detail: hip at the top, kneecap at the bottom, outer side on the left. Same view as ../quads.js, twice as fine.
import { FW, FH, P, C, Canvas, Mask, INK, WHITE, TAU, up, B, L, O, T, join, slab, lerp, mix, clamp, turn, wave, noise, soft, tone, tint, between, shades, sheet, stamp, clipped, track, tubeMap, fanMap, relief, solid, bone, cartilage, muscle, band, vessel, flow, spark, glint, halo, sphere, rod, knot, plate, armor, screw, cable, CORD as CARBON, cords, spring, gear, coolant, energy, jet, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const THIGH = [[28, -20], [21, 10], [17, 40], [19, 68], [26, 92], [35, 110], [40, 126], [42, 142], [43, 172], [104, 172], [107, 144], [110, 126], [119, 106], [127, 74], [131, 42], [130, 10], [126, -20]];
const PUFF = { 1: [15, 10], 2: [8, 40], 3: [9, 70], 4: [18, 96], 12: [129, 110], 13: [138, 78], 14: [141, 42], 15: [136, 10] };
const skin = (a, b) => B(up(THIGH.map(([x, y], i) => { const to = PUFF[i], k = i < 9 ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

const HEAD = [189, 18, 20];
const FEMUR = join(
  B([[104, 7], [113, 10], [120, 19], [130, 27], [146, 24], [164, 14], [176, 10], [186, 30], [170, 42], [152, 51], [144, 60], [147, 70], [141, 82], [141, 104], [148, 140], [154, 166], [162, 184], [177, 195], [190, 208], [195, 226], [193, 246], [184, 260], [170, 265], [158, 260], [152, 251], [147, 246],
    [141, 251], [134, 260], [121, 265], [106, 259], [98, 246], [97, 226], [102, 210], [114, 197], [122, 184], [122, 164], [116, 130], [110, 98], [104, 68], [97, 48], [91, 33], [94, 16]]),
  O(...HEAD)); // head, neck, the big bump on the outer side, the small bump below the neck, the shaft and the two knobs of the knee
const SHIN = B([[100, 277], [120, 273], [138, 276], [143, 270], [147, 274], [152, 270], [157, 276], [176, 273], [195, 277], [199, 290], [191, 306], [184, 330], [112, 330], [106, 308], [97, 291]]);
const THIN = B([[91, 294], [97, 288], [104, 291], [106, 304], [104, 330], [92, 330], [89, 306]]); // the top of the thin leg bone
const KNEECAP = B([[131, 201], [147, 196], [163, 201], [170, 216], [164, 233], [148, 245], [131, 233], [124, 216]]);
const PADS = [B([[96, 262], [104, 268], [120, 270], [138, 266], [140, 270], [120, 272], [101, 276], [95, 272]]), B([[198, 262], [190, 268], [174, 270], [156, 266], [154, 270], [174, 272], [193, 276], [199, 272]])]; // the two cushions of the knee
const LINING = slab(FEMUR.grow(3).minus(FEMUR), (x, y) => (y > 236 && Math.abs(x - 147) > 8) || (x > 172 && y < 34 && x - y > 158)), CUP = slab(O(HEAD[0], HEAD[1], 30).minus(O(HEAD[0], HEAD[1], 23.5)), (x, y) => x - 189 > (y - 6) * 1.4 - 24 && y < 30); // smooth cartilage, and the rim of the hip socket
const GRAIN = [[[180, 8], [166, 24], [146, 42], [142, 60]], [[190, 6], [176, 24], [154, 42], [140, 84]], [[202, 14], [180, 14], [150, 28], [120, 36], [104, 56]], [[198, 26], [174, 20], [146, 34], [112, 48]], [[100, 18], [108, 34], [116, 62]], [[126, 172], [118, 200], [108, 230], [106, 252]], [[134, 176], [128, 204], [120, 232], [122, 258]], [[156, 178], [164, 204], [174, 232], [174, 258]], [[160, 188], [178, 206], [186, 230], [186, 250]], [[104, 222], [124, 214], [146, 218], [170, 214], [190, 222]]].map((p) => track(p)); // fine beams inside the bone that carry the load

// The muscles. a is the edge on the left, b the edge on the right, both from the hip down. lay = how the fibers lean:
//   1 = down and to the right, -1 = down and to the left, 0 = like a feather, from the middle line down to both edges
const OUTER = { a: [[86, 6], [64, 26], [49, 64], [45, 104], [51, 146], [70, 182], [98, 208], [126, 221]], b: [[98, 10], [99, 36], [102, 70], [107, 104], [114, 140], [121, 170], [127, 190], [131, 205]], tear: 0.62, lay: 1, lean: () => 0.34, cord: (t, u) => Math.max(t - 0.9 + 0.13 * u, 0.05 - t, u - 0.95 + Math.abs(t - 0.4) * 0.12) };
const LONG = { a: [[163, -12], [160, 8], [150, 34], [142, 66], [138, 100], [135, 134], [134, 160], [136, 182], [137, 202]], b: [[176, -12], [177, 8], [183, 34], [190, 66], [191, 100], [185, 134], [173, 160], [162, 182], [158, 202]], tear: 0.29, lay: 0, lean: () => 0.52, cord: (t, u) => Math.max(t - 0.74 - 0.2 * Math.abs(2 * u - 1), 0.12 - t) };
const INNER = { a: [[170, 48], [186, 84], [189, 110], [183, 138], [172, 162], [163, 184], [159, 200], [161, 213]], b: [[178, 46], [208, 88], [222, 124], [229, 160], [225, 190], [208, 213], [186, 226], [166, 227]], tear: 0.68, lay: -1, lean: (t) => 0.16 + 0.75 * t * t, cord: (t, u) => Math.max(t - 0.93, 0.05 - u - (1 - t) * 0.06) };
const DEEP = { a: [[98, 62], [102, 100], [109, 134], [118, 166], [130, 190], [138, 206]], b: [[146, 78], [152, 104], [160, 140], [163, 166], [160, 190], [156, 206]], lay: 0, lean: () => 0.2, cord: (t, u) => t - 0.86 - 0.1 * Math.abs(2 * u - 1) };
const STRAP = { a: [[118, -40], [146, -4], [178, 38], [204, 84], [220, 130], [222, 168], [213, 206], [202, 244], [194, 280], [189, 306]], b: [[140, -40], [168, -6], [201, 34], [226, 80], [241, 130], [241, 168], [231, 208], [216, 248], [205, 284], [200, 308]], tendon: 0.84, strands: 4 }; // the long strap across the thigh
const INSIDE = [ // the inner thigh, back to front
  { a: [[248, -12], [238, 50], [214, 110], [188, 192]], b: [[260, -12], [254, 60], [238, 130], [198, 202]], strands: 4, tendon: 0.88 },
  { a: [[251, -16], [248, 50], [241, 110], [229, 170], [212, 230], [198, 290]], b: [[260, -16], [259, 50], [252, 110], [239, 170], [221, 232], [204, 294]], strands: 2, tendon: 0.78 },
  { a: [[236, -16], [220, 30], [188, 84], [150, 124]], b: [[256, -16], [247, 40], [224, 100], [156, 164]], strands: 5, root: 0.1 },
  { a: [[212, -16], [196, 28], [172, 58], [146, 76]], b: [[238, -16], [224, 32], [196, 74], [152, 100]], strands: 4, root: 0.06 },
];
const HIP = { a: [[58, -24], [47, 10], [43, 44], [44, 74]], b: [[92, -24], [76, 12], [60, 46], [52, 76]], tendon: 0.72, strands: 4 }, SIDE = [[47, 66], [44, 100], [47, 140], [62, 182], [84, 224], [96, 262], [101, 296]]; // a small hip muscle and its long flat tendon down the outer side
const CORD = { at: [[147.5, 241], [148.5, 262], [149, 300]], r: 9 };

const ARTERY = track([[207, -4], [210, 20], [215, 48], [222, 78], [227, 108], [222, 140], [206, 172], [182, 198], [162, 220], [153, 250], [150, 310]]), VEIN = track([[219, -4], [221, 20], [225, 48], [231, 78], [235, 108], [231, 142], [214, 176], [190, 202], [170, 222], [160, 250], [158, 310]]);
const [FLOW_A, FLOW_V] = [ARTERY, VEIN].map((p) => track(p.points.slice(0, 48))); // the stretch in front of the bone
const TWIG = track([[211, 32], [192, 42], [164, 50], [138, 56], [118, 72], [112, 98], [117, 126], [124, 152], [128, 174], [118, 196]]), SURFACE = track([[205, 308], [213, 270], [223, 236], [234, 200], [243, 164], [248, 130], [249, 92], [240, 60], [224, 38]]); // an artery down the outer side, and the long vein under the skin
const NERVES = [[[195, -4], [196, 12], [194, 26], [184, 40], [170, 56]], [[195, -4], [195, 10], [190, 28], [170, 44], [142, 62], [124, 86], [114, 112], [112, 134]], [[195, -4], [198, 14], [202, 40], [208, 70], [212, 98], [206, 126], [200, 146]]].map((p) => track(p));

const TORN = [LONG, OUTER, INNER, CORD];
const UNDER = { ...DEEP, a: [[104, -20], [102, 40], [104, 100], [109, 134], [118, 166], [130, 190], [138, 206]], b: [[162, -20], [158, 30], [152, 104], [160, 140], [163, 166], [160, 190], [156, 206]] }; // in the muscle picture it reaches up to the hip, because no bone is seen there
const KNOTS = [{ x: 157, y: 145, r: 13, long: 22, angle: 92 }, { x: 76, y: 50, r: 13, long: 22, angle: 98 }, { x: 206, y: 134, r: 12, long: 20, angle: 78 }, { x: 239, y: 34, r: 9, long: 17, angle: 104 }];
const SORE = [
  { kind: 'heat', x: 148, y: 46, r: 46 }, { kind: 'bruise', x: 70, y: 184, rx: 32, ry: 34 }, { kind: 'heat', x: 76, y: 80, r: 44 },
  { kind: 'bruise', x: 212, y: 216, rx: 34, ry: 34 }, { kind: 'swell', x: 42, y: 128, r: 48 }, { kind: 'swell', x: 248, y: 150, r: 50 },
];
const WRAPS = [[[2, 42], [146, 36], 24], [[2, 49], [146, 43], 24], [[2, 56], [146, 50], 23]].map(([a, b, off]) => [...up([a, b]), off]);

// ---- muscles with slanting fibers ------------------------------------------------------------

const GAP = [11, 9, 5.5, 0], gapOf = (p) => { const i = Math.min(2, Math.floor(p)); return lerp(GAP[i], GAP[i + 1], p - i); };
const healing = (p, whole) => (p >= 3 ? whole : p < 1 ? between(P.torn, P.fresh, p * 0.6) : between(P.fresh, whole, (p - 1) / 2));
// Like muscle() in the kit, but the bundles run at an angle to the muscle, as they really do in the quads. Tendon where def.cord(t, u) is above 0.
function feather(c, def, { progress = 3, weak = 0, colors = P.muscle, cord = P.tendon, seed = 5 } = {}) {
  const map = fanMap(def), len = map.len, { tear = 0.6, lay, lean } = def, wide = 8, red = between(colors, P.weak, weak), pale = tint(cord, P.weak[7], weak * 0.35), raw = healing(progress, red), gap = progress < 3 ? gapOf(progress) / len : 0;
  const shift = [0]; for (let s = 1; s <= Math.ceil(len) + 2; s++) shift.push(shift[s - 1] + lean(s / len)); // how far a fiber has moved sideways after s pixels
  const m = new Mask(FW, FH), out = [];
  for (const [i, [t, u, w]] of map.at) {
    const s = t * len, p = (u - 0.5) * w, side = lay ? p * lay : Math.abs(p), f = (side - shift[Math.round(s)] + (soft(s, p, 18, seed) - 0.5) * 3) / wide + 60, n = Math.floor(f), q = f - n, thin = Math.floor(f * 4), who = thin + (lay || p > 0 ? 0 : 900);
    if (gap > 0 && Math.abs(t - tear) < gap + (noise(Math.floor(u * w / 2), t < tear ? 5 : 6, seed) - 0.5) * (12 / len) * Math.min(1, (gap * len) / 5.5)) continue; m.d[i] = 1;
    const round = Math.sin(clamp(0.06 + u * 0.94) * Math.PI), isCord = def.cord(t, u) + (noise(Math.floor(u * w / 2), 9, seed) - 0.5) * 0.09 > 0, near = gap ? clamp(1 - (Math.abs(t - tear) - gap) * len / 15) : 0, x = i % FW, y = (i / FW) | 0; let v;
    if (isCord) { const k = Math.floor(u * w / 2); v = 5.2 + round * 3.6 + (0.4 - u) * 2 + (k % 2 ? 1.5 : -0.9) + (noise(k, Math.floor(s / 16), seed + 2) - 0.5) * 2; }
    else { v = 3.1 + round * 3.8 + (0.42 - u) * 4.2 + Math.sin(q * Math.PI) * 2.6 + (lay < 0 || (!lay && p > 0) ? q - 0.6 : 0.4 - q) * 1.7 + (noise(who, Math.floor(s / 9), seed + 1) - 0.5) * 1.7; if (q < 0.15) v -= 3; if (Math.floor(s * 1.1 + soft(x, y, 9, seed) * 3) % 4 === 0) v -= 0.7; }
    if (!lay && Math.abs(p) < 1.3 && t < 0.72) v = isCord ? v : 8.4 - Math.abs(p); // the middle line that the feather hangs from
    const own = !lay && Math.abs(p) < 1.3 ? pale : isCord ? pale : red; let color = tone(own, v, x, y); if (near > 0) color = mix(color, tone(raw, v, x, y), near); out.push(i, color);
  }
  m.grow(1).minus(m).each((x, y) => c.blend(x, y, red[0], 0.85)); for (let k = 0; k < out.length; k += 2) c.set(out[k] % FW, (out[k] / FW) | 0, out[k + 1]);
  if (progress < 3) for (let i = 0, many = Math.round(map.wide / 3.6); i < many; i++) { // threads reach across from both sides
    const u = (i + 0.5) / many + (noise(i, 1, seed) - 0.5) * 0.06, reach = clamp(progress * 1.15 - noise(i, 2, seed) * 0.55 - (i % 2) * 0.5) / 2; if (reach <= 0) continue; const at = (k) => map.point(clamp(u + Math.sin(k * 9 + i) * 0.02), tear + (k - 0.5) * (gap * 2 + 9 / len));
    for (const way of [0, 1]) for (let k = 0; k <= reach; k += 0.02) { const [x, y] = at(way ? 1 - k : k); c.set(x, y, P.tendon[i % 3 ? 10 : 12]); if (reach > 0.4) c.blend(x + 1, y, P.tendon[5], 0.6); }
    if (reach < 0.5) for (const k of [reach, 1 - reach]) { const [x, y] = at(k); c.set(x, y, WHITE); c.blend(x + 1, y, P.fresh[10], 0.7); c.blend(x, y + 1, P.fresh[10], 0.7); }
  }
}
// The same muscle from bundles of carbon cord. The feather pattern of the fibers stays, so it is still clear which muscle it is.
const shell = (c, def, seed) => ('lay' in def ? feather(c, def, { colors: CARBON, cord: P.titan, seed }) : cords(c, def, { seed }));

const disc = (c, x0, y0, r, color) => { for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) if (Math.hypot(x + 0.5 - x0, y + 0.5 - y0) < r) c.set(x, y, color); };

// ---- the machine ------------------------------------------------------------------------------

const box = ([x, y], deg, w, h) => { const a = (deg * Math.PI) / 180, q = 2.4; return B([[-w + q, -h], [w - q, -h], [w, -h + q], [w, h - q], [w - q, h], [-w + q, h], [-w, h - q], [-w, -h + q]].map(([i, j]) => [x + i * Math.cos(a) - j * Math.sin(a), y + i * Math.sin(a) + j * Math.cos(a)])); };
const grip = (c, at, deg, w, h) => { const a = (deg * Math.PI) / 180, on = (i, j) => [at[0] + i * Math.cos(a) - j * Math.sin(a), at[1] + i * Math.sin(a) + j * Math.cos(a)]; plate(c, box(at, deg, w, h), { bevel: 3, engrave: 0, seams: [[on(-w, 0), on(w, 0)]], screws: [on(-w + 5, 0), on(w - 5, 0)], size: 2.4 }); }; // a clamp that holds the end of a muscle
const DRIVE = [[112, 62], [119, 96], [128, 132], [138, 172]], SLOTS = [[0.63, 0.98], [0.32, 0.51], [0.03, 0.2]]; // a drive shaft turns inside the thigh bone, behind a slot in each plate
const PLATES = [ // steps 25 to 32, never across a joint
  (c) => { plate(c, KNEECAP.shrink(3), { engrave: 0, screws: [[147, 202], [132, 217], [162, 217], [148, 238]], size: 2.2, seams: [[[128, 208], [138, 212]], [[166, 208], [156, 212]], [[136, 230], [141, 225]], [[160, 230], [154, 225]]] }); solid(c, O(147, 218, 10.5), P.titan, { round: 3 }); disc(c, 147, 218, 8, P.carbon[1]); },
  (c) => { plate(c, slab(SHIN.shrink(3), (x) => x < 138), { bevel: 3, engrave: 0, screws: [[107, 285], [128, 282], [120, 298]], size: 2.4, vents: [[108, 291, 9, 2], [108, 295, 9, 2]] }); plate(c, slab(SHIN.shrink(3), (x) => x > 160), { bevel: 3, engrave: 0, screws: [[168, 282], [189, 285], [178, 298]], size: 2.4, vents: [[180, 291, 9, 2], [180, 295, 9, 2]] }); plate(c, THIN.shrink(2), { bevel: 3, engrave: 0, screws: [[97, 296]], size: 2 }); },
  (c) => knob(c, slab(FEMUR.shrink(3), (x, y) => y > 192 && x < 146), 110, 236, [[108, 214], [121, 256], [118, 202]]),
  (c) => knob(c, slab(FEMUR.shrink(3), (x, y) => y > 192 && x > 148), 184, 236, [[184, 214], [172, 256], [174, 202]]),
  (c) => shaft(c, 0, 126, 189, [[120, 134], [143, 134], [148, 160], [131, 180], [154, 183]]),
  (c) => shaft(c, 1, 92, 123, [[114, 100], [137, 97], [118, 120], [140, 117]]),
  (c) => shaft(c, 2, 62, 89, [[108, 69], [136, 67], [112, 86], [136, 83]]),
  (c) => { plate(c, slab(FEMUR.shrink(3), (x, y) => y < 59 && x < 128 + y * 0.4), { screws: [[103, 16], [100, 36], [126, 34]], seams: [[[112, 6], [116, 30], [104, 60]]], vents: [[120, 42, 10, 2], [120, 46, 10, 2]] }); plate(c, slab(FEMUR.shrink(3), (x, y) => y < 59 && x >= 131 + y * 0.4 && x < 158 + y * 0.42), { bevel: 3, engrave: 0, screws: [[150, 30], [160, 38]], size: 2.4 }); solid(c, O(HEAD[0], HEAD[1], 17.5), P.chrome.map((v, i) => mix(v, P.titan[i], 0.5)), { round: 18, grain: 0.2 }); for (const [r, k] of [[17, 0.8], [9, 0.5]]) for (let a = 0; a < TAU; a += 0.05) c.blend(HEAD[0] + Math.cos(a) * r, HEAD[1] + Math.sin(a) * r * 0.96, P.titan[1], k); solid(c, O(106, 27, 11), P.titan, { round: 3 }); disc(c, 106, 27, 8.6, P.carbon[1]); },
];
function knob(c, mask, x, y, screws) { plate(c, mask, { screws, size: 2.6 }); solid(c, O(x, y, 11.6), P.titan, { round: 3 }); disc(c, x, y, 9.4, P.carbon[1]); } // a rounded knee end with a recess for a gear
function shaft(c, i, y0, y1, screws) { plate(c, slab(FEMUR.shrink(3), (x, y) => y > y0 - (x - 130) * 0.12 && y < y1 - (x - 130) * 0.12), { bevel: 3, engrave: 0, screws, size: 2.2 }); slot(i).each((x, y) => c.set(x, y, P.carbon[1])); slot(i).grow(1).minus(slot(i)).each((x, y) => c.set(x, y, P.titan[x > 126 ? 10 : 2])); }
const once = new Map(), keep = (key, make) => { if (!once.has(key)) once.set(key, make()); return once.get(key); }; // things that never change are made once
const slot = (i) => keep(`slot${i}`, () => { const p = track(DRIVE), [a, b] = SLOTS[i]; return T([a, (a + b) / 2, b].map((s) => p.at(s).slice(0, 2)), 4.2); });
const thread = (i) => keep(`thread${i}`, () => { const map = keep('drive', () => tubeMap(DRIVE, 3.7)), m = slot(i).shrink(1), list = []; for (const [j, [s, o]] of map) if (m.d[j]) list.push(j % FW, (j / FW) | 0, s * map.len, -o); return list; });

// Two slim hydraulic pistons along the sides of the thigh. Each one turns a wheel at the knee, half a turn apart, so the muscles in front stay free.
const RAMS = [{ a: [27, 72], b: [84, 240] }, { a: [267, 72], b: [210, 240] }].map(({ a, b }) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; return { a, b, len, at: (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], pos: (x, y) => [(x - a[0]) * ux + (y - a[1]) * uy, -(x - a[0]) * uy + (y - a[1]) * ux] }; });
const CAP = 12, END = 104, GLASS = [22, 94], CRANK = 6.4; // along a cylinder: rear cap, front cap, window. CRANK: how far off the middle of the wheel the rod holds on
function cylinder(c, i) {
  const { a, b, at } = RAMS[i], way = i ? -1 : 1, bar = (s0, s1, r, colors) => rod(c, at(s0), at(s1), r, colors, { caps: false });
  plate(c, L(a, [a[0] + way * 27, a[1] - 13], 8.4, 6), { colors: P.armor, bevel: 3, engrave: 0, screws: [[a[0] + way * 26, a[1] - 12.5], [a[0] + way * 15, a[1] - 7.5]], size: 2 }); // bolted to the hip and to the knee
  plate(c, L(b, [b[0] + way * 25, b[1] - 3], 9, 5.4), { colors: P.armor, bevel: 3, engrave: 0, screws: [[b[0] + way * 22, b[1] - 2.6]], size: 2 });
  bar(CAP - 2, END + 2, 7.2, P.armor); for (const o of [-8.8, 8.8]) rod(c, at(CAP - 4, o), at(END + 5, o), 1.1, P.chrome); // the barrel, with tie rods that hold both caps together
  for (const s of [CAP, END]) { bar(s - 5, s + 5, 10, P.titan); for (const o of [-4.6, 4.6]) screw(c, ...at(s, o), 1.7); }
  bar(END + 5, END + 10, 5.6, P.copper); rod(c, at(0), at(6), 4.6, P.titan); sphere(c, ...a, 6.6, P.titan); screw(c, ...a, 2.8);
  pane(i).edge.each((x, y) => c.set(x, y, P.titan[RAMS[i].pos(x, y)[1] > 0 ? 3 : 9]));
}
const pane = (i) => keep(`pane${i}`, () => { const { at, pos } = RAMS[i], m = L(at(GLASS[0]), at(GLASS[1]), 3.6), list = []; m.each((x, y) => { const [s, o] = pos(x + 0.5, y + 0.5); list.push(x, y, s, o / 3.6); }); return { list, edge: m.grow(1).minus(m) }; });
function ram(c, i, angle, power, t) { // what moves: the disk and the fluid behind the glass, the polished rod, and the wheel it turns
  const { at, b, pos } = RAMS[i], pin = [b[0] + Math.cos(angle) * CRANK, b[1] + Math.sin(angle) * CRANK], out = pos(...pin)[0] - RAMS[i].len, disk = 58 + out * 3;
  for (let q = 0, { list } = pane(i); q < list.length; q += 4) {
    const x = list[q], y = list[q + 1], s = list[q + 2], o = list[q + 3], d = s - disk, bulge = Math.sqrt(Math.max(0, 1 - o * o)); let color;
    if (Math.abs(d) < 4.4) color = tone(Math.abs(d) > 1.4 && Math.abs(d) < 2.6 ? P.carbon : P.titan, 3 + bulge * 6 - o * 2.4, x, y); // the disk with two dark seals
    else if (d > 0 && Math.abs(o) < 0.42) color = tone(P.chrome, 4 + bulge * 4 - o * 6, x, y);
    else { const push = d < 0 ? clamp(0.55 + out / 13) : clamp(0.55 - out / 13), v = 2.6 + bulge * 3 + 3.4 * wave(s / 22 - t * 2 * (d < 0 ? 1 : -1)) ** 2 * push + push * 3; color = power ? mix(tone(P.armor, 2, x, y), tone(P.cyan, v, x, y), power) : tone(P.armor, 1 + bulge * 2, x, y); }
    c.set(x, y, color);
  }
  gear(c, ...b, 11, 12, angle); rod(c, at(END + 10), pin, 3, P.chrome); sphere(c, ...pin, 4.4, P.titan); screw(c, ...pin, 2);
}

// The turbocharger: air is drawn in at the front, thrown outward by the wheel, and pressed through the snail into the pipe above.
// It is drawn twice as large on a layer of its own, then put down at half size in the gap where the thigh bone shows.
const TURBO = [147, 88], BORE = 19, SEAT = [122, 88];
function half(c, big, reach) { // the part of `big` around TURBO, at half size, around SEAT
  for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) {
    let r = 0, g = 0, b = 0, n = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = big.get(TURBO[0] + x * 2 + i, TURBO[1] + y * 2 + j); if (v >= 0) { r += v >> 16; g += (v >> 8) & 255; b += v & 255; n++; } }
    if (n > 1) { const color = (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n); if (n === 4) c.set(SEAT[0] + x, SEAT[1] + y, color); else c.blend(SEAT[0] + x, SEAT[1] + y, color, n / 4); }
  }
}
const snail = () => keep('snail', () => { const [x, y] = TURBO, p = []; for (let k = 0; k <= 16; k++) { const f = k / 16, a = ((-14 - 346 * f) * Math.PI) / 180, r = 24 + f * 7; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return join(T(p, (f) => 6 + f * 6.6), T([p[16], [x + 32, y - 16], [x + 33, y - 32]], (f) => 12.6 - f * 2.4), O(x, y, 24)); });
function turbo(c) {
  const [x, y] = TURBO; plate(c, B([[108, 72], [118, 54], [150, 46], [178, 56], [190, 88], [178, 118], [147, 130], [116, 120], [104, 98]]), { colors: P.armor, bevel: 4, engrave: 0, screws: [[116, 62], [111, 98], [122, 119], [174, 119], [185, 100]], size: 2.6 });
  solid(c, snail(), P.titan, { round: 13, grain: 0.3 }); const seam = track([...Array(15)].map((_, k) => { const f = k / 14, a = ((-20 - 320 * f) * Math.PI) / 180, r = 26 + f * 13.5; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })); for (let i = 0; i <= 260; i++) { const [a, b] = seam.at(i / 260); c.blend(a, b, P.titan[1], 0.45); }
  solid(c, O(x, y, 25), P.titan, { round: 4, grain: 0.2 }); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2; screw(c, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 1.8); } disc(c, x, y, BORE + 0.6, P.carbon[0]);
}
function impeller(c, spin, power) { // six long blades and six short ones around a pointed nut
  const [x0, y0] = TURBO; for (let y = y0 - BORE - 1; y <= y0 + BORE + 1; y++) for (let x = x0 - BORE - 1; x <= x0 + BORE + 1; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy) / BORE; if (d > 1) continue; const f = turn((Math.atan2(dy, dx) / TAU) * 6 - d * d * 0.85 + spin), half = turn(f * 2), short = f > 0.5, on = d > 0.24 && (!short || d > 0.55), g = on ? half : f, light = 0.5 - (dx * 0.4 + dy * 0.6) / BORE * 0.7;
    let v = d < 0.24 ? 9 - (dx + dy) * 0.9 : g < 0.2 ? 10.6 + light * 1.6 : 1.4 + (1 - g) * 6.2 * (0.7 + light * 0.6); if (d > 0.93) v = 1.4; const own = tone(P.titan, v, x, y); c.set(x, y, power ? mix(own, tone(P.cyan, d < 0.24 ? 12 : v * 0.8 + 1.2 + power + (1 - d) * 2.4 * power, x, y), 0.92) : own);
  }
  sphere(c, x0, y0, 3.4, power ? P.cyan : P.titan);
}
const PIPE = [[30, 66], [38, 36], [62, 14], [104, 8], [147, 7], [190, 8], [232, 14], [256, 36], [264, 66]], VALVES = [107, 142], GAUGE = [125, 27], RISER = [[139, 74], [139, 50], [138, 12]];
function valves(c, lift, power) { // lift -1 to 1: one valve opens while the other one closes, and the needle of the gauge follows
  VALVES.forEach((x, i) => { const y = 37 + (i ? -1 : 1) * lift * 4; spring(c, [x, 20], [x, y], { r: 5.4, coils: 4, wire: 1.3 }); rod(c, [x - 6, y], [x + 6, y], 2, P.titan); rod(c, [x, y + 3], [x, y + 5], 2.6, power ? P.cyan : P.copper); });
  const [x, y] = GAUGE, a = -Math.PI / 2 + lift * 1.1; for (let q = 0; q <= 7; q += 0.5) c.set(x + Math.cos(a) * q, y + Math.sin(a) * q, P.gold[q > 5 ? 11 : 8]); screw(c, x, y, 1.6);
}
function dial(c) { const [x, y] = GAUGE; rod(c, [x, 14], [x, 20], 3, P.copper); solid(c, O(x, y, 11.4), P.titan, { round: 3 }); disc(c, x, y, 8.8, P.armor[1]); for (let k = 0; k < 9; k++) { const a = Math.PI * (0.86 + k * 0.16); c.set(x + Math.cos(a) * 7.6, y + Math.sin(a) * 7.6, k > 6 ? P.torn[8] : P.titan[11]); } for (const v of VALVES) plate(c, box([v, 17], 0, 8.4, 4.4), { bevel: 2, engrave: 0, screws: [[v - 5, 17], [v + 5, 17]], size: 1.6 }); }
const TIPS = [30, 58, 86].flatMap((s) => [0, 1].map((i) => { const w = i ? 1 : -1, [x, y] = RAMS[i].at(s, -w * 6); return [[x, y], [x + w * 9, y + 1], [x + w * 15, y + 9], [x + w * 16, y + 23]]; })); // three short exhaust pipes on the outside of each piston
const WAY = TIPS.map((p) => track(p).at(1)), PIPE_LINE = track(PIPE), LIT = track(RISER);
const HEATED = [[0, P.titan], [0.6, P.gold], [0.8, shades('#1a0c2a', '#4a2460', '#7c4494', '#a878c0', '#d8b4e4', '#ffffff')], [1, shades('#0a1638', '#1c3c7a', '#3468b4', '#68a0dc', '#b0d8f8', '#ffffff')]]; // hot titanium turns gold, purple and blue
function exhaust(c, p) {
  const m = T(p, 3.7), path = track(p), { lit } = relief(m, 4); m.grow(1).minus(m).each((x, y) => c.set(x, y, P.titan[0]));
  const from = tubeMap(p, 4.6);
  m.each((x, y) => { const s = from.get(y * FW + x)?.[0] ?? 1, v = 0.8 + lit[y * FW + x] * 11; let i = HEATED.findIndex(([at]) => at >= s); i = Math.max(1, i); const [a, one] = HEATED[i - 1], [b, two] = HEATED[i]; c.set(x, y, mix(tone(P.titan, v, x, y), mix(tone(one, v, x, y), tone(two, v, x, y), (s - a) / (b - a)), 0.62)); });
  for (const [s, r, colors] of [[0.34, 3.8, P.titan], [1, 4.6, P.armor]]) rod(c, path.at(s, r).slice(0, 2), path.at(s, -r).slice(0, 2), 1.6, colors);
}

// ---- layers ------------------------------------------------------------------------------------

function boneOf(c, n, deep) {
  stamp(c, keep('ivory', () => sheet((s) => { bone(s, THIN, { round: 6, seed: 5 }); bone(s, CUP, { round: 5, seed: 6 }); cartilage(s, LINING, 2); bone(s, SHIN, { round: 12, seed: 4 }); for (const p of PADS) { cartilage(s, p, 4); } bone(s, FEMUR, { round: 15, seed: 3 }); for (const g of GRAIN) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (FEMUR.has(Math.round(x), Math.round(y))) { s.blend(x, y, P.bone[3], 0.3); s.blend(x, y + 1, P.bone[12], 0.25); } } })));
  wrapped(c, deep); PLATES.forEach((put, i) => { if (i && n > i) put(c); });
}
const wrapped = (c, layer) => { const { d } = relief(FEMUR, 15); for (let i = 0; i < layer.data.length; i++) if (layer.data[i] >= 0 && FEMUR.d[i] && c.data[i] >= 0) c.data[i] = mix(c.data[i], layer.data[i], Math.max(clamp(1.1 - d[i] / 7), clamp(((i / FW) - 84 + (noise(i % FW >> 1, 4, 3) - 0.5) * 34) / 34)) * 0.92); }; // the deep muscle hugs the shaft from both sides, and covers it further down
const lids = new Map();
function lid(k) { // everything in front of the thigh bone and the big vessels
  const key = k.step.toFixed(3); if (lids.has(key)) return lids.get(key); const n = k.level, weak = k.weak;
  const s = sheet((c) => {
    if (n >= 9) shell(c, OUTER, 18); else feather(c, OUTER, { progress: k.knit(1), weak, seed: 5 });
    if (n >= 11) shell(c, INNER, 19); else feather(c, INNER, { progress: k.knit(2), weak, seed: 7 });
    if (n >= 13) shell(c, LONG, 16, [0.5]); else feather(c, LONG, { progress: k.knit(0), weak, seed: 6 });
    KNOTS.slice(0, 3).forEach((q, i) => knot(c, q, 1 - k.heal(19 + i)));
    if (n >= 14) shell(c, STRAP, 20, [0.5]); else muscle(c, STRAP, { weak, seed: 8 });
    if (n >= 10) { grip(c, [91, 20], 62, 11, 7); grip(c, [114, 206], -56, 13, 8); }
    if (n >= 12) { grip(c, [181, 212], 60, 13, 8); }
    if (n >= 13) { grip(c, [169, 10], 2, 11, 7); }
    if (n >= 14) { grip(c, [199, 270], 16, 9, 7); }
    bone(c, KNEECAP, { round: 14, seed: 8 }); if (n >= 1) PLATES[0](c);
    if (n >= 16) cable(c, [[147.5, 246], [148.5, 268], [149, 296]], 5.4); else band(c, CORD.at, CORD.r, { progress: k.knit(3), seed: 4, flare: 0.35 });
    if (n < 15) vessel(c, SURFACE.points, 1.5, P.vein, 0.85);
  });
  const open = new Mask(FW, FH); for (let i = 0; i < s.data.length; i++) open.d[i] = s.data[i] < 0 ? 1 : 0;
  const made = { s, open }; lids.set(key, made); if (lids.size > 6) lids.delete(lids.keys().next().value); return made;
}
const turnOf = (k, t) => t * TAU * (k.level >= 24 ? 2 : 1); // how far the wheels at the knee have turned

export const { draw, focus, surface } = section({
  id: 'quads', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => y < 236,

  still(c, k) {
    const n = k.level, weak = k.weak;
    vessel(c, VEIN.points, 3, P.vein); vessel(c, ARTERY.points, 2.8, P.blood);
    INSIDE.forEach((m, i) => (n >= 15 ? shell(c, m, 21 + i, i === 2 ? [0.33, 0.66] : [0.5]) : muscle(c, m, { weak, seed: 11 + i }))); knot(c, KNOTS[3], 1 - k.heal(22)); if (n >= 15) grip(c, [240, 8], 8, 13, 7);
    if (n >= 9) shell(c, HIP, 24, [0.5]); else muscle(c, HIP, { weak, seed: 15 }); if (n >= 10) cable(c, SIDE, 3.6, { ends: false }); else band(c, SIDE, 4.6, { seed: 16, flare: 0.1, colors: tint(P.tendon, P.weak[7], weak * 0.3) });
    const deep = sheet((s) => (n >= 13 ? shell(s, DEEP, 17, []) : feather(s, DEEP, { weak, seed: 9 }))); stamp(c, deep); boneOf(c, n, deep);
    band(c, [[104, 238], [99, 262], [97, 296]], 3.4, { seed: 17 }); band(c, [[191, 236], [196, 262], [196, 300]], 4.2, { seed: 18 }); // the ligaments on both sides of the knee
    vessel(c, FLOW_V.points, 3, P.vein); vessel(c, FLOW_A.points, 2.8, P.blood); vessel(c, TWIG.points, 1.6, P.blood); for (const p of NERVES) vessel(c, p.points, 1.2, P.nerve, 0.8);
    const { s } = lid(k), ghost = keep('ghost', () => { const e = FEMUR.edge(); return FEMUR.map((i) => (i < 60 * FW && FEMUR.d[i] ? (e.d[i] ? 2 : 1) : 0)); }); for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) c.data[i] = ghost.d[i] && i % FW > 138 ? mix(s.data[i], ghost.d[i] > 1 ? P.bone[11] : c.data[i], ghost.d[i] > 1 ? 0.6 : 0.42) : s.data[i]; // the head and neck of the thigh bone shine through what lies in front of them
  },
  front(c, k) {
    const n = k.level;
    if (k.heal(5) >= 1 && k.heal(6) < 1) k.skin.edge().each((x, y) => { if (x < 148 && (y < 64 || y > 124)) c.set(x, y, C.rim); });
    if (n >= 21) TIPS.forEach((p) => exhaust(c, p));
    if (n >= 20) { cable(c, RISER, 3.2, { ends: false, colors: P.titan }); }
    if (n >= 17) cylinder(c, 0); if (n >= 18) cylinder(c, 1);
    if (n >= 19) { solid(c, T(PIPE, 3.8), P.titan, { round: 4, grain: 0.2 }); for (const s of [0.02, 0.2, 0.36, 0.5, 0.64, 0.8, 0.98]) rod(c, PIPE_LINE.at(s, 4.6).slice(0, 2), PIPE_LINE.at(s, -4.6).slice(0, 2), 1.6, P.armor); dial(c); }
    if (n >= 20) { halo(c, ...SEAT, 30, INK, 0.7); half(c, keep('turbo', () => sheet(turbo)), 30); }
  },

  moving(c, k, t) {
    const n = k.level, open = clipped(c, lid(k).open), hurt = 1 - done22(k);
    flow(open, FLOW_V, 1 - t, { colors: P.vein, gap: 15, size: 3, trips: 2 }); flow(open, FLOW_A, t, { gap: 14, size: 3, trips: 3 }); flow(open, TWIG, t, { gap: 13, size: 2, trips: 2 }); if (n < 15) flow(c, SURFACE, t, { colors: P.vein, gap: 14, size: 1, trips: 1 });
    NERVES.forEach((p, i) => spark(open, p, t + i * 0.3, { color: P.nerve[10], k: 0.95 - 0.6 * hurt }));
    for (let i = 0; i < 3; i++) if (n >= 5 + i) for (let q = 0, list = thread(i); q < list.length; q += 4) { const o = list[q + 3], w = turn((list[q + 2] + o * 3.4) / 7 - t * 3); open.set(list[q], list[q + 1], tone(P.copper, 3 + Math.sqrt(1 - o * o) * 6 - o * 2.4 - (w < 0.34 ? 4.4 : 0), list[q], list[q + 1])); }
    if (n >= 23) for (const [i, f] of FIBERS.entries()) energy(c, f, t + i * 0.13, { k: n >= 24 ? 0.95 : 0.5, wide: n >= 24 ? 2 : 1, pulses: 2 });
    if (n >= 24) { halo(open, ...SEAT, 60, P.cyan[6], 0.4); k.skin.edge().each((x, y) => c.blend(x, y, P.cyan[9], 0.35 + 0.5 * wave(y / 100 - t * 2))); }
    else if (n >= 9 && n < 23) FIBERS.forEach((f, i) => { if (n >= FROM[i]) glint(c, f, t + i * 0.23, P.titan[11]); }); // light runs along the carbon fiber
    if (n >= 1) gear(c, 147, 218, 7.4, 9, (t / 9) * TAU); if (n >= 3) gear(open, 110, 236, 8.8, 10, (t / 10) * TAU); if (n >= 4) gear(open, 184, 236, 8.8, 10, (-t / 10) * TAU); if (n >= 8) gear(open, 106, 27, 8, 9, (-t / 9) * TAU);
  },
  over(c, k, t) {
    const n = k.level, a = turnOf(k, t), power = n >= 23 ? 1 : 0; if (n < 17) return;
    ram(c, 0, a, power, t); if (n >= 18) ram(c, 1, Math.PI - a, power, t);
    if (n >= 19) valves(c, Math.sin(a), power);
    if (n >= 20) { if (n >= 22) halo(c, ...SEAT, n >= 24 ? 38 : 26, P.cyan[8], n >= 24 ? 0.5 : 0.36); const big = new Canvas(FW, FH); impeller(big, n >= 24 ? t * 5 : t * 2, n >= 24 ? 1.6 : n >= 22 ? 1 : 0); half(c, big, 12); }
    if (n >= 23) { energy(c, LIT, 1 - t, { k: 0.9, pulses: 1 }); energy(c, PIPE_LINE, t, { k: 0.9, wide: n >= 24 ? 2 : 1, pulses: 4 }); }
    if (n >= 24) TIPS.forEach((p, i) => { const [x, y, d] = WAY[i], push = 0.5 + 0.5 * Math.sin(a + (i % 2 ? Math.PI : 0)); jet(c, x, y, d, 5.4 + push, 22 + 9 * push, t + i * 0.2); });
  },

  muscles(c, m) {
    const flesh = (def, seed) => feather(c, def, { colors: m.colors, cord: m.cord, seed }), long = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    INSIDE.forEach((d, i) => long(d, 11 + i)); long(HIP, 15); band(c, SIDE, 4.6, { seed: 16, flare: 0.1, colors: m.cord }); bone(c, THIN, { round: 6, colors: m.bone }); bone(c, SHIN, { round: 12, colors: m.bone }); bone(c, slab(FEMUR, (x, y) => y > 180), { round: 14, colors: m.bone });
    flesh(UNDER, 9); flesh(OUTER, 5); flesh(INNER, 7); flesh(LONG, 6); long(STRAP, 8); bone(c, KNEECAP, { round: 14, seed: 8, colors: m.bone }); band(c, CORD.at, CORD.r, { colors: m.cord, seed: 4, flare: 0.35 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const d = TORN[Math.floor((step - 7) / 3)]; return { kind: 'knit', points: d.at ? [[141, 270], [148, 271], [156, 270]] : [0.1, 0.5, 0.9].map((u) => fanMap(d).point(u, d.tear)) }; }
    if (step <= 22) { const q = KNOTS[Math.ceil(step) - 19]; return { kind: 'move', points: [[q.x, q.y - 12], [q.x, q.y], [q.x, q.y + 12]] }; }
    if (step <= 23) return { kind: 'free', points: WRAPS.filter((w) => w[2] === 23).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    if (step <= 24) return { kind: 'color', points: [[76, 110], [162, 96], [206, 150]] };
    return { kind: 'power', points: [WHERE[Math.min(24, Math.ceil(step) - 24) - 1]] };
  },
});
const FROM = [9, 9, 11, 11, 13, 14], FIBERS = [[OUTER, 0.34], [OUTER, 0.67], [INNER, 0.34], [INNER, 0.67], [LONG, 0.5], [STRAP, 0.5]].map(([d, u]) => track([0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((s) => fanMap(d).point(u, s))));
const done22 = (k) => clamp(k.step / 22);
const WHERE = [[147, 218], [147, 288], [110, 236], [184, 236], [132, 152], [126, 108], [122, 76], [150, 30], [76, 110], [114, 206], [206, 150], [181, 212], [164, 96], [222, 120], [240, 60], [148, 270], [52, 150], [242, 150], [147, 8], SEAT, [22, 150], SEAT, [56, 160], [147, 120]];
