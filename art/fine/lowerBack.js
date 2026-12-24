// The lower back from the side, facing right, in fine detail: lowest ribs at the top, pelvis at the bottom. Same anatomy as ../lowerBack.js,
// twice as fine. The sacrum never moves. Each disc that plumps up lifts every bone above it.
import { FW, FH, P, C, Canvas, INK, WHITE, TAU, up, B, L, O, T, join, lerp, clamp, wave, turn, mix, tint, tone, noise, amount, track, fanMap, relief, solid, bone, muscle, band, vessel, flow, spark, halo, rod, sphere, plate, screw, carbon, cable, spring, reactor, energy, gear, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const BACK = [[12, -20], [12, 4], [13, 26], [16, 50], [17, 72], [16, 94], [12, 116], [8, 136], [6, 170]], FRONT = [[134, 170], [138, 140], [141, 112], [140, 84], [137, 56], [136, 28], [138, 4], [139, -20]];
const PUFF = [[0, 1, 6, 12, 8, 2, 0, 0, 0], [0, 0, 0, 1, 7, 13, 9, 3, 0]]; // how far each swelling pushes the back out, point by point
const skin = (a, b) => B(up([...BACK.map(([x, y], i) => [x - PUFF[0][i] * a - PUFF[1][i] * b, y]), ...FRONT]));

// Vertebrae from the top down: center, tilt in degrees (front end up is negative), which way the rear spike points and how long it is.
const SPINE = [
  { at: [132, -46], tilt: -17, spike: 30, len: 36 }, { at: [144, -3], tilt: -15, spike: 22, len: 34 }, // T11, T12
  { at: [155, 41], tilt: -12, spike: 13, len: 36 }, { at: [163.4, 85.6], tilt: -7, spike: 9, len: 38 }, { at: [166.8, 130.8], tilt: -1, spike: 6, len: 38 }, // L1 to L3
  { at: [164, 176], tilt: 8, spike: 3, len: 36 }, { at: [153.2, 219.6], tilt: 20, spike: 0, len: 27 }, // L4, L5
];
const SACRUM = { at: [139, 245], tilt: 37 }, SAG = 24, DROP = 6; // a squashed disc takes away 6 pixels, all four together 24
const DISCS = [6, 5, 4, 3]; // the disc under SPINE[i], healed in this order during steps 19 to 22
const spin = ([cx, cy], deg, x, y) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c]; };
const on = (i, x, y, dy = 0) => { const v = SPINE[i] ?? SACRUM, p = spin(v.at, v.tilt, x, y); return [p[0], p[1] + dy]; }; // a point on a bone, x to the front, y down
const spike = (i, x, y, dy = 0) => { const v = SPINE[i], p = spin(on(i, -46, 2), v.tilt * 0.35 - v.spike, x, y); return [p[0], p[1] + dy]; }; // the same along its rear spike, x is negative toward the tip
const tip = (i, dy = 0, x = 0, y = 2) => spike(i, x - SPINE[i].len, y, dy);

const shape = (pts, place) => B(pts.map(([x, y]) => place(x, y)));
const parts = SPINE.map((v, i) => { // every bone in its lowest place, so nothing is cut off at the top of the picture
  const p = (x, y) => on(i, x, y, SAG), s = (x, y) => spike(i, x, y, SAG), n = v.len;
  return {
    body: shape([[-25, -16], [-10, -15], [10, -15], [25, -16.5], [27, -13], [23.4, -4], [23.4, 4], [27, 13], [25, 16.5], [10, 15], [-10, 15], [-24, 16], [-26.5, 12], [-22.6, 3], [-22.6, -5], [-26, -12]], p),
    spike: shape([[8, -9], [-8, -7], [10 - n, -9.4], [2 - n, -10], [-n - 1, -4], [-n - 2, 4], [-n, 12], [6 - n, 14.6], [14 - n, 12.4], [-8, 9], [8, 10]], s),
    arch: join(T([p(-22, -7), p(-32, -7.6), p(-41, -5)], (k) => 6.4 - 1.4 * Math.sin(k * Math.PI)), T([p(-40, -5), p(-41, -17), p(-45, -29)], (k) => 5.8 - 1.2 * k), T([p(-41, -3), p(-48, 8), p(-52, 24)], (k) => 6 - 1.2 * k)),
    wing: L(p(-39, -4), p(-43, 1), 6.4, 7.4), // the side wing, which points at you
  };
});
const S = (x, y) => on(7, x, y), BASE = join(shape([[-24, 0], [0, 1], [26, 0], [28, 6], [20, 22], [13, 44], [8, 68], [6, 100], [-28, 100], [-38, 72], [-36, 62], [-41, 50], [-39, 40], [-45, 26], [-36, 10]], S), T([[113, 238], [109, 226], [105, 216]], (k) => 6.4 - 1.6 * k));
const WING = B(up([[48, 122], [60, 107], [78, 98], [98, 96], [116, 101], [128, 111], [132, 121], [128, 128], [122, 133], [121, 143], [126, 164], [60, 190], [20, 170], [34, 140]]));
const CREST = track(up([[56, 111], [66, 103.6], [80, 99.4], [98, 97.6], [115, 102.4], [126.5, 111.6], [130, 120]]));
const RIBS = [[[84, -14], [100, 0], [109, 14], [113, 25]], [[104, -16], [119, -2], [127, 14], [128.5, 27]]].map(up);
const SKIN_DEEP = tint(P.tendon, C.flesh, 0.34), NEAR = tint(P.bone, C.flesh, 0.14), FAR = tint(P.bone, C.flesh, 0.3), FAR_METAL = tint(P.titan, C.flesh, 0.42); // the far side of the pelvis lies deeper, so it is dimmer

// Muscles. The long upper one runs down into a broad pale sheet, the deep one climbs from the sacrum to the spikes.
const LONG_UPPER = { a: [[33, -28], [33, 16], [35, 60], [41, 108], [44, 152], [41, 196], [33, 244], [26, 312]], b: [[66, -28], [65, 16], [66, 60], [65, 108], [61, 152], [57, 196], [53, 244], [49, 312]], tear: 0.27, tendon: 0.55, strands: 6 };
const LONG_INNER = { a: [[69, -28], [68, 16], [69, 60], [68, 104], [66, 140]], b: [[90, -28], [86, 16], [82, 60], [75, 104], [68, 140]], tendon: 0.8, strands: 3 };
const LONG_LOWER = { a: [[54, 312], [57, 264], [60, 224], [64, 186], [69, 150], [74, 112]], b: [[96, 312], [98, 262], [90, 222], [83, 186], [79, 150], [77, 112]], tear: 0.44, tendon: 0.86, strands: 5 };
const PSOAS = { a: [[193, 14], [211, 50], [221, 96], [223, 140], [220, 190], [222, 240], [232, 312]], b: [[203, 10], [229, 46], [245, 92], [249, 140], [248, 190], [250, 240], [257, 312]], tear: 0.3, root: 0.07, strands: 5 };
const WALL = { a: [[261, -30], [257, 52], [259, 112], [265, 168], [266, 224], [258, 320]], b: [[270, -30], [266, 52], [268, 112], [274, 168], [275, 224], [267, 320]], strands: 2 };
const SHEET = [[28, -20], [29, 20], [31, 60], [36.5, 108], [39, 152], [36.5, 196], [28.5, 244], [20, 312]]; // the fascia right under the skin
const TORN = [LONG_UPPER, LONG_LOWER, null, PSOAS];

const AORTA = track([[183, -14], [195, 33], [204, 81], [208, 130], [206, 172], [207, 206], [213, 250], [222, 310]]), LEFT = track([[206, 172], [201, 200], [190, 246], [176, 310]]);
const VEIN = track([[197, 310], [203, 254], [211, 214], [214, 178], [216, 130], [212, 80], [203, 31], [191, -16]]), THIGH_NERVE = track([[247, 196], [253, 236], [256, 270], [260, 310]]);

const SORE = [
  { kind: 'heat', x: 56, y: 60, r: 40 }, { kind: 'bruise', x: 244, y: 204, rx: 30, ry: 38 }, { kind: 'heat', x: 68, y: 226, r: 44 },
  { kind: 'bruise', x: 48, y: 270, rx: 34, ry: 27 }, { kind: 'swell', x: 40, y: 106, r: 46 }, { kind: 'swell', x: 38, y: 184, r: 46 },
];
const BELT = [[[0, 130], [58, 134]], [[0, 144], [58, 148]], [[0, 158], [58, 162]], [[296, 150], [238, 146]], [[296, 164], [238, 160]], [[296, 178], [238, 174]]], WRAPS = BELT.map(([a, b]) => [a, b, 23]);
const GHOST = B([[50, 125], [150, 131], [246, 137], [246, 182], [150, 176], [50, 170]]);

// ---- drawing each thing once -----------------------------------------------------------------

// A small sheet that remembers only the box it uses. put() stamps it anywhere.
function cut(drawIt) {
  const c = new Canvas(FW, FH); drawIt(c); let x0 = FW, y0 = FH, x1 = -1, y1 = -1;
  for (let i = 0; i < c.data.length; i++) if (c.data[i] >= 0) { const x = i % FW, y = (i / FW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1), data = new Int32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = c.data[(y + y0) * FW + x + x0]; return { x0, y0, w, h, data };
}
const put = (c, s, dy = 0, dx = 0) => { for (let y = 0; y < s.h; y++) { const Y = y + s.y0 + dy; if (Y < 0 || Y >= FH) continue; for (let x = 0; x < s.w; x++) { const v = s.data[y * s.w + x], X = x + s.x0 + dx; if (v >= 0 && X >= 0 && X < FW) c.data[Y * FW + X] = v; } } };
const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
const trace = (c, pts, dark, light) => { const p = track(pts), n = Math.ceil(p.len); for (let k = 0; k <= n; k++) { const [x, y] = p.at(k / n); if (c.get(x, y) < 0) continue; c.blend(x, y, P.bone[2], dark); c.blend(x, y + 1, P.bone[12], light); } }; // a fine engraved line

const flat = (pts) => B(pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [0.14, 0.5, 0.86].map((k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]); })); // a machined shape: straight edges, small round corners

const vertebra = (i) => once(`bone${i}`, () => cut((c) => {
  const { body, spike: rear, arch, wing } = parts[i], p = (x, y) => on(i, x, y, SAG), s = (x, y) => spike(i, x, y, SAG), n = SPINE[i].len;
  bone(c, rear, { round: 9, seed: i + 2 }); trace(c, [s(-4, 1), s(-n * 0.5, 0.5), s(4 - n, 3)], 0.3, 0.3); trace(c, [s(8 - n, -5), s(5 - n, 2), s(6 - n, 9)], 0.35, 0.3);
  bone(c, arch, { round: 6, seed: i + 5 }); solid(c, T([p(-49, -27), p(-46.5, -19)], 1.5), P.cartilage, { round: 2, outline: false }); // the gliding joint
  bone(c, body, { round: 11, seed: i + 9 });
  for (const x of [-17, -11, -5, 1, 7, 13, 18]) trace(c, [p(x * 1.04, -10), p(x * 0.9, 0), p(x * 1.04, 10)], 0.22, 0.16); // fine beams that carry the load
  for (const y of [-11.4, 11]) trace(c, [p(-23, y), p(0, y * 0.95), p(24, y)], 0.55, 0.4); // the hard rims
  for (const [x, y] of [[5, 0], [9, -2], [-7, 1]]) { const [a, b] = p(x, y); c.set(a, b, P.bone[1]); c.blend(a + 1, b, P.bone[2], 0.7); c.blend(a + 1, b + 1, P.bone[12], 0.6); }
  wing.grow(1).minus(wing).each((x, y) => c.blend(x + 1, y + 1, INK, 0.4)); bone(c, wing, { round: 7, seed: i + 12, glass: 0 });
}));
const armored = (i) => once(`plate${i}`, () => cut((c) => { // plates on one bone, with a thin rim of bone around each
  const { body, spike: rear, arch } = parts[i], p = (x, y) => on(i, x, y, SAG), s = (x, y) => spike(i, x, y, SAG), n = SPINE[i].len, slots = (x, y, w, m) => [...Array(m)].map((_, k) => [Math.round(x), Math.round(y) + k * 4, w, 2]);
  plate(c, arch.shrink(2), { bevel: 3, engrave: 0, seed: i + 4 }); plate(c, rear.shrink(3), { bevel: 3, engrave: 0, seed: i + 7, screws: [s(5 - n, 2)], size: 2.4, seams: [[s(14 - n, -10), s(12 - n, 14)]], vents: slots(...s(-n * 0.42 - 3, -2), 8, 2) });
  plate(c, body.shrink(3), { bevel: 3, engrave: 0, seed: i + 1, size: 2.2, screws: [p(-18.5, -7), p(18.5, -7.4), p(-18.5, 7), p(18.5, 7.4)], seams: [[p(-3.6, -16), p(-3.6, 16)], [p(3.6, -16), p(3.6, 16)]], vents: [...slots(...p(-14, -3), 7, 2), ...slots(...p(8, -3), 7, 2)] });
}));
const sacrum = () => once('sacrum', () => cut((c) => {
  bone(c, BASE, { round: 16, seed: 4 });
  for (const y of [27, 50, 71]) { trace(c, [S(-36, y - 3), S(-12, y), S(14, y - 2)], 0.6, 0.5); const [x, z] = S(y > 60 ? -2 : 3, y - 1); O(x, z, 3.6, 2.8).each((a, b) => c.set(a, b, mix(P.bone[1], INK, 0.4))); O(x + 1, z + 3, 3.4, 1).each((a, b) => c.blend(a, b, P.bone[12], 0.6)); } // five bones grown into one, with openings for the nerves
  shape([[-6, 8], [-24, 12], [-29, 24], [-20, 31], [-9, 38], [-1, 34], [-7, 24]], S).each((x, y) => c.blend(x, y, P.bone[5], 0.4));
  trace(c, [S(-6, 8), S(-24, 12), S(-29, 24), S(-20, 31), S(-9, 38), S(-1, 34), S(-7, 24), S(-6, 8)], 0.5, 0.4); for (let k = 0; k < 70; k++) { const [x, y] = S(-24 + 18 * noise(k, 1, 4), 12 + 18 * noise(k, 2, 4)); c.blend(x, y, P.bone[k % 2 ? 3 : 12], 0.4); } // the rough ear-shaped joint with the pelvis
}));
const PLATED = BASE.shrink(3), sacrumPlate = () => once('sacrum plate', () => cut((c) => plate(c, PLATED, { screws: [S(18, 7), S(-6, 9), S(-34, 30), S(-28, 62), S(2, 62)], size: 2.6, seams: [[S(-46, 24), S(24, 25)], [S(-44, 50), S(20, 49)]], vents: [0, 4, 8].map((k) => [Math.round(S(-14, 58)[0]) - 5, Math.round(S(-14, 58)[1]) + k, 10, 2]) })));
const pelvis = (metal) => once(`pelvis${metal}`, () => cut((c) => {
  bone(c, WING, { round: 26, seed: 8, colors: FAR, glass: 0.1 });
  WING.each((x, y) => { const d = Math.hypot((x - 196) / 78, (y - 262) / 56), v = (1 - d) * 5 + ((x + y) & 1 ? 0.25 : -0.25); if (v > 0.5) c.blend(x, y, mix(C.flesh, INK, 0.2), 0.13 * Math.ceil(v)); }); // the hollow inner face
  for (const pts of [[[112, 226], [140, 250], [150, 300]], [[142, 206], [168, 240], [178, 300]], [[178, 200], [196, 240], [200, 300]], [[214, 206], [222, 244], [218, 300]], [[240, 220], [238, 246], [226, 290]]]) { const p = track(pts); for (let k = 0; k <= p.len; k++) { const [x, y] = p.at(k / p.len); c.blend(x, y, FAR[2], 0.35); c.blend(x + 1, y, FAR[11], 0.2); } } // load lines that fan out from the crest
  for (let k = 0; k <= CREST.len; k++) { const [x, y, a] = CREST.at(k / CREST.len); for (let d = 0; d < 7; d++) c.blend(x - Math.sin(a) * d, y + Math.cos(a) * d, d < 5 ? NEAR[11 - d] : FAR[1], d < 5 ? 0.85 : 0.7); } // the thick crest
  if (metal) plate(c, WING.shrink(4), { colors: FAR_METAL, bevel: 5, engrave: 8, size: 3, screws: [[132, 218], [170, 206], [212, 208], [246, 226], [238, 262], [190, 262], [160, 290], [216, 292]], seams: [[[150, 196], [168, 250], [156, 310]], [[230, 200], [214, 250], [218, 310]], [[168, 250], [214, 250]]], vents: [0, 5, 10, 15].map((k) => [182, 222 + k, 18, 2]) });
}));
const ribs = () => once('ribs', () => cut((c) => RIBS.forEach((r, i) => { const m = r.map(([x, y]) => [x, y + SAG]); bone(c, T(m, (k) => 6.4 - 2 * k), { round: 6, seed: i + 3, colors: FAR }); const e = m.at(-1); solid(c, L([e[0] - 1, e[1] - 6], [e[0] + 1, e[1] + 4], 4.4, 3), tint(P.cartilage, C.flesh, 0.45), { round: 4 }); })));

// A disc, drawn as if the bone below it were in its healed place. s 0..1 = how squashed it is. Its rings of fiber run around a soft, shiny middle.
function discMask(i, s, more = 0) {
  const low = SPINE[i + 1] ? -14 : 2, dy = Math.round(s * DROP), t = (x) => on(i, x, 14 - more, dy), l = (x) => on(i + 1, x, low + more), mid = (a, b, out) => [(a[0] + b[0]) / 2 + out, (a[1] + b[1]) / 2];
  const tb = t(-24), tf = t(24), lb = l(-24), lf = l(24); return { m: B([tb, t(0), tf, mid(tf, lf, 2.6 + 5 * s), lf, l(0), lb, mid(tb, lb, -2.4 - 9 * s)].map(([x, y]) => [x, y + SAG])), b: mid(tb, lb, -2), f: mid(tf, lf, 2) };
}
function discFacts(i, s) { // for every pixel: how far to the front (-1..1) and how far from the middle line (-1..1)
  const { m, b, f } = discMask(i, s), len = Math.hypot(f[0] - b[0], f[1] - b[1]), ux = (f[0] - b[0]) / len, uy = (f[1] - b[1]) / len, cx = (b[0] + f[0]) / 2, cy = (b[1] + f[1]) / 2 + SAG, list = [];
  m.each((x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy; list.push([x, y, (dx * ux + dy * uy) / (len / 2), (dy * ux - dx * uy) / 8]); }); return { m, list, half: len / 2 };
}
const disc = (i, s) => once(`disc${i}/${s.toFixed(2)}`, () => cut((c) => {
  const { m, list, half } = discFacts(i, s), colors = P.cartilage.map((v, k) => mix(v, P.torn[k], 0.85 * s)); solid(c, m, colors, { round: 6, grain: 0.2, rim: 0.2 });
  for (const [x, y, u, v] of list) { const a = Math.abs(u), ring = turn((a * half + v * v * 2.5) / 3.4); if ((u / 0.5) ** 2 + v * v < 1) c.blend(x, y, colors[11], 0.4 * (1 - s)); else if (a > 0.5 && ring < 0.32) c.blend(x, y, colors[2], 0.5); if (s > 0.3 && Math.abs(v + (noise(x >> 2, i, 6) - 0.5) * 0.3) < 0.1 && a < 0.8) c.blend(x, y, P.torn[1], 0.75 * s); }
}));

// Where everything hangs for one state of the discs: how far each bone has dropped, and the nerves, small arteries and bands that move along.
function rig(k) {
  const squash = [19, 20, 21, 22].map((n) => 1 - k.heal(n)), low = SPINE.map((_, i) => DISCS.reduce((n, d, j) => n + (d >= i ? Math.round(squash[j] * DROP) : 0), 0));
  return once(`rig${low}`, () => {
    if (kept.size > 260) for (const key of kept.keys()) if (/^(disc\d\/0\.[^0]|rig)/.test(key)) kept.delete(key); // forgets the in-between states
    const at = (i, x, y) => on(i, x, y, low[i] ?? 0), roots = [2, 3, 4].map((i) => [at(i, -32, 9), at(i, -30, 17), at(i + 1, -20, -12), at(i + 1, -4, -1), at(i + 1, 16, 7), at(i + 1, 38, 11), at(i + 1, i === 2 ? 53 : 55, 15)]);
    roots.push([at(5, -32, 9), at(5, -30, 17), at(6, -18, -10), at(6, 2, 4), [172, 250], [162, 276], [142, 312]], [at(6, -33, 8), at(6, -32, 15), [128, 246], [146, 262], [146, 284], [130, 312]]);
    return { low, roots: roots.map(track), canal: track([0, 1, 2, 3, 4, 5, 6].map((i) => at(i, -31, 0)).concat([[110, 252], [92, 290], [84, 312]])), feeders: [2, 3, 4, 5].map((i) => track([at(i, 41, 1), at(i, 30, -2), at(i, 14, 1.4), at(i, -8, 1)])), strap: [[56, -24 + low[0]], ...[1, 2, 3, 4, 5, 6].map((i) => tip(i, low[i], -1.6, 2)), [81, 232], [76, 256], [62, 284], [52, 314]], ties: [1, 2, 3, 4, 5].map((i) => [spike(i, 16 - SPINE[i].len, 9, low[i]), spike(i + 1, 16 - SPINE[i + 1].len, -7, low[i + 1])]) };
  });
}
const HEALED = rig({ heal: () => 1 });

// ---- the machine ------------------------------------------------------------------------------

const CORE = [120, 268], CORE_R = 21, plated = (n, i) => n >= 8 - Math.max(1, i); // the lowest back bone first, then one at a time up the spine
const SERVO = [0, 1, 2, 3, 4, 5, 6].map((i) => on(i, -41, -1.5)).concat([[110, 232]]); // a small motor joint on every side wing
const POWER = [[139, 272], [156, 271], [172, 260], on(6, 34, 4), on(5, 33, 0), on(4, 33, 0), on(3, 33, 0), on(2, 33, 0), on(1, 33, 0), on(0, 33, 6)], POWER_LINE = track(POWER);
const MIDDLE = track([CORE, S(-4, 12), on(6, 0, 0), on(5, 0, 0), on(4, 0, 0), on(3, 0, 0), on(2, 0, 0), on(1, 0, 0), on(0, 0, 10)]);
const FIBERS = [[LONG_UPPER, 0.5], [PSOAS, 0.36], [PSOAS, 0.68]].map(([def, u]) => track([0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((s) => fanMap(def).point(u, s)))); // energy between the carbon fibers
const cells = SPINE.map((_, i) => { const { list } = discFacts(i, 0), lift = list.map(([x, y, u, v]) => [x, y - SAG, u, v]), hidden = (x, y) => [i, i + 1].some((n) => parts[n] ? parts[n].body.has(x, y + SAG) : BASE.has(x, y)); return { all: lift, open: lift.filter(([x, y]) => !hidden(x, y)), at: SPINE[i + 1] ? [(on(i, 0, 16)[0] + on(i + 1, 0, -16)[0]) / 2, (on(i, 0, 16)[1] + on(i + 1, 0, -16)[1]) / 2] : on(i, 0, 22) }; });
function cell(c, i, t, power, dy = 0, list = cells[i].open) { // glowing plasma between two bones, held by a metal cap at each end
  for (const [x, y, u, v] of list) { const a = Math.abs(u); c.set(x, y + dy, a > 0.86 ? tone(P.titan, 8 - v * 4 - u * 2, x, y) : a > 0.8 ? P.titan[1] : tone(P.cyan, 5 + power * 1.6 + 3.4 * (1 - Math.min(1, v * v)) + 2.2 * Math.sin((u * 1.5 + v * 0.2 - t) * TAU) * (0.5 + power * 0.5) - a * 1.6, x, y)); }
}
function ram(c, a, b, r, out, lit) { // a small, clean piston: cylinder at a, bright rod to b, a line of glowing fluid
  const at = (s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)], end = 0.64 - 0.16 * out; rod(c, at(end), b, r * 0.45, P.chrome); rod(c, a, at(end), r, P.titan); rod(c, at(end - 0.03), at(end + 0.03), r + 0.7, P.armor);
  if (lit) rod(c, at(0.16), at(end - 0.14), r * 0.34, P.cyan, { outline: false, bias: 2 }); sphere(c, ...b, r * 0.8, P.titan); sphere(c, ...a, r * 0.95, P.titan);
}
function cog(c, x, y, r, teeth, angle) { sphere(c, x, y, r + 2.4, P.carbon); gear(c, x, y, r, teeth, angle, { colors: P.copper }); } // a bronze gear in its dark housing
const strut = (c, i, x, t, a = 0, b = 0) => ram(c, i < 6 ? on(i + 1, x, -9, b) : S(x * 0.86, 7), on(i, x, 8.6, a), 3.5, wave(t), 1); // a small piston across each cell

// A flat armor blade worked out directly from its edges, so it can turn in every frame. Points along (0..1 of len) and across.
const LEAF = [[-0.06, -5], [0.08, -7.4], [0.5, -7.6], [1, -0.8], [1, 0.8], [0.56, 6.6], [0.1, 7.4], [-0.06, 5]];
function leaf(c, [x0, y0], angle, len, wide, colors, { lit = 0, t = 0, groove = true, burn = 0 } = {}) { // burn = an edge of light around it
  const ux = -Math.cos(angle), uy = -Math.sin(angle), P2 = LEAF.map(([s, o]) => [s * len, o * wide]), n = P2.length, E = P2.map((p, i) => { const q = P2[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, wx = ux * nx - uy * ny, wy = uy * nx + ux * ny; return [p[0], p[1], nx, ny, clamp((-wx * 0.52 - wy * 0.6) * 0.86 + 0.44)]; });
  const X = P2.map(([s, o]) => x0 + ux * s - uy * o), Y = P2.map(([s, o]) => y0 + uy * s + ux * o);
  for (let y = Math.floor(Math.min(...Y)) - 2; y <= Math.max(...Y) + 2; y++) for (let x = Math.floor(Math.min(...X)) - 2; x <= Math.max(...X) + 2; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, s = dx * ux + dy * uy, o = -dx * uy + dy * ux; let e = 99, light = 0;
    for (const [a, b, nx, ny, l] of E) { const d = -((s - a) * nx + (o - b) * ny); if (d < e) { e = d; light = l; } }
    if (burn && e < 0 && e > -3.2) { const q = 1 + e / 3.2; c.blend(x, y, mix(P.cyan[5], P.cyan[11], q * (0.75 + 0.25 * wave(s / len - t))), c.get(x, y) < 0 ? 1 : burn * (0.35 + 0.65 * q)); continue; }
    if (e < -1.8) continue; if (e < 0) { c.blend(x, y, colors[0], e < -1 ? 0.45 : 0.95); continue; }
    let v = e < 2.6 ? 1 + light * 11 : 6.2 + (noise(Math.floor(s / 7), Math.floor(o), 5) - 0.5) * 1.5 + 2 * Math.sin((s + o * 2) / 15); if (Math.abs(e - 3.4) < 0.5) v -= 2; if (groove && e > 4 && Math.abs(o) < 0.6) v = 1.5; if (groove && s > 12 && s < len * 0.6 && Math.abs((s % 13) - 6) < 0.8 && Math.abs(o) > 2) v -= 3;
    c.set(x, y, tone(colors, v, x, y)); if (lit) { const k = groove && Math.abs(o) < 1 && s > 7 ? 1 : e > 0.8 && e < 2.2 ? 0.75 : 0; if (k) c.blend(x, y, mix(P.cyan[8], WHITE, 0.55 * wave(s / len - t) ** 3), k * lit * (0.6 + 0.4 * wave(s / len - t))); }
  }
}
const HINGE = [0, 1, 2, 3, 4, 5, 6].map((i) => tip(i, 0, 2, 1)), OPEN = [0, 0.4, 0.38, 0.33, 0.26, 0.17, 0.05];
function blade(c, i, t, { lit = 0, open = 0, dy = 0 } = {}) { // one armor blade on the tip of a spike, moved by its own piston
  const at = [HINGE[i][0], HINGE[i][1] + dy], sway = wave(t + i / 6), a = open ? OPEN[i] + 0.05 * sway : 0.98 - 0.06 * sway, len = open ? 76 : 56, arm = [at[0] - Math.cos(a) * len * 0.34 + Math.sin(a) * 1, at[1] - Math.sin(a) * len * 0.34 + 3];
  if (open) leaf(c, at, a + 0.33 + 0.03 * sway, len * 0.86, 0.95, P.titan, { lit, t: t + 0.2, groove: false, burn: 0.8 });
  leaf(c, at, a, len, open ? 1.4 : 1.2, P.armor, { lit, t, burn: open }); if (!open) leaf(c, at, a, len * 0.62, 0.55, P.titan, { groove: false });
  ram(c, spike(i, -7, 8, dy), arm, 3.2, open ? 0.6 + 0.4 * sway : 0.4 * sway, lit);
  sphere(c, ...at, 6.2, P.titan); screw(c, ...at, 2.6);
}
const flare = (c, x0, y0, r, k) => { for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r, star = Math.min(Math.abs(x + 0.5 - x0), Math.abs(y + 0.5 - y0)) < 1 ? 1 - d : 0, a = k * Math.max((1 - d) ** 1.3, star); if (d < 1 && a > (c.get(x, y) < 0 ? 0.22 : 0.05)) c.blend(x, y, c.get(x, y) < 0 ? mix(P.cyan[2], P.cyan[11], a) : P.cyan[10], a); } }; // a spark of light that also shows on the empty film
const PAIRS = [[18, [6, 5]], [19, [4, 3]], [20, [2, 1]]];
const climb = (i, t) => wave(clamp(turn(t + i / 7) * 1.6)); // one lift after another, from the base to the top

export const { draw, focus, surface } = section({
  id: 'lowerBack', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => x < 80 && y > 40 && y < 248,

  still(c, k) {
    const has = (n) => k.level >= n, r = rig(k), n = k.level;
    // Deep in the body: far pelvis, far ribs, the front wall and the big blood vessels.
    put(c, ribs(), r.low[1] - SAG); put(c, pelvis(has(8))); muscle(c, WALL, { weak: Math.max(0.3, k.weak), seed: 9, alpha: 0.8 }); for (const y of [40, 104, 166, 226]) { const [x, z] = fanMap(WALL).point(0, (y + 30) / 350); rod(c, [x - 1, z], [x + 10, z + 1], 1.8, P.tendon); }
    vessel(c, LEFT.points, 2.8, tint(P.blood, C.flesh, 0.35)); vessel(c, VEIN.points, 3.2, P.vein); vessel(c, AORTA.points, 3.8, P.blood);
    // Muscles in separate columns, and the pale sheet over them.
    band(c, SHEET, 2, { seed: 4, flare: 0 });
    if (has(9)) { carbon(c, LONG_INNER, { seed: 12, cap: false }); carbon(c, LONG_UPPER, { seed: 11 }); } else { muscle(c, LONG_INNER, { weak: k.weak, seed: 14 }); muscle(c, LONG_UPPER, { progress: k.knit(0), weak: k.weak, seed: 1 }); }
    if (has(11)) carbon(c, LONG_LOWER, { seed: 16 }); else muscle(c, LONG_LOWER, { progress: k.knit(1), weak: k.weak, seed: 2 });
    if (has(14)) carbon(c, PSOAS, { seed: 18 }); else muscle(c, PSOAS, { progress: k.knit(3), weak: k.weak, seed: 4 });
    vessel(c, THIGH_NERVE.points, 1.3, P.nerve, 0.8);
    const belt = 1 - k.heal(23); if (belt > 0) GHOST.each((x, y) => c.blend(x, y, P.gauze[6 + ((y - Math.round(x * 0.06)) % 14 < 2 ? -3 : 0)], (0.2 + 0.1 * ((x + y) % 2)) * belt)); // the see-through middle of the belt
    if (has(10)) { plate(c, flat([[35, 184], [68, 186], [68, 205], [61, 214], [38, 212], [33, 204]]), { bevel: 3, engrave: 5, screws: [[40, 191], [61, 192], [41, 205], [58, 206]], size: 2.4 }); solid(c, L([34, 262], [58, 264], 5), P.titan, { round: 4 }); }
    if (has(12)) plate(c, flat([[55, 235], [96, 231], [100, 242], [92, 266], [56, 268], [51, 256]]), { bevel: 3, engrave: 5, screws: [[60, 242], [60, 260], [91, 239]], size: 2.4 });
    if (has(15)) plate(c, flat([[186, 10], [212, 5], [230, 36], [226, 50], [206, 50], [189, 34]]), { bevel: 3, engrave: 5, screws: [[193, 16], [209, 12], [222, 42]], size: 2.4 });
    if (n < 24) spine(c, k, r);
  },

  moving(c, k, t) {
    const has = (n) => k.level >= n, r = rig(k);
    flow(c, AORTA, t, { gap: 15, size: 3, trips: 3 }); flow(c, VEIN, t, { colors: P.vein, gap: 19, size: 2, trips: 1, k: 0.8 }); flow(c, LEFT, t, { gap: 17, size: 2, trips: 1, k: 0.5 });
    r.roots.forEach((p, i) => { const hurt = [3, 4, 5, 6].includes(i + 2) ? 1 - k.heal(25 - (i + 2)) : 0; if (!plated(k.level, i + 2)) spark(c, p, t + i * 0.21, { color: hurt > 0.5 ? P.torn[9] : P.nerve[9], k: 0.9 - 0.4 * hurt }); });
    for (const [i, p] of r.feeders.entries()) if (!plated(k.level, i + 2)) flow(c, p, t, { gap: 11, trips: 1, k: 0.8 });
    if (k.level) SERVO.forEach(([x, y], i) => { if (i === 7 ? has(1) : plated(k.level, i)) cog(c, x, y, 8.4, 9, ((i % 2 ? 1 : -1) * t * 3 * TAU) / 9); });
  },
  over(c, k, t) { live(c, k, t); },

  muscles(c, m) { skinned(c, m); },

  focus(step) {
    if (step <= 6) return null; const s = Math.ceil(step);
    if (step <= 18) { const i = Math.floor((s - 7) / 3), def = TORN[i]; if (!def) { const p = track(rig({ heal: () => 0 }).strap); return { kind: 'knit', points: [0.42, 0.5, 0.58].map((q) => p.at(q).slice(0, 2)) }; } const map = fanMap(def); return { kind: 'knit', points: [0.12, 0.5, 0.88].map((u) => map.point(u, def.tear)) }; }
    if (step <= 22) return { kind: 'move', points: [-20, 0, 20].map((x) => on(DISCS[s - 19], x, 21)) };
    if (step <= 23) return { kind: 'free', points: BELT.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    if (step <= 24) return { kind: 'color', points: [[50, 60], [76, 240], [234, 110], [236, 220]] };
    const n = s - 24, mid = (list) => list.map((i) => on(i, 0, 0)); return { kind: 'power', points: n === 1 ? [CORE] : n <= 6 ? mid([8 - n]) : n === 7 ? [[144, 8]] : n === 8 ? [[190, 240]] : n <= 10 ? [[50, n === 9 ? 60 : 200]] : n <= 12 ? [[76, 240]] : n === 13 ? HEALED.ties.map((q) => q[0]) : n <= 15 ? [n === 14 ? [236, 130] : [206, 30]] : n === 16 ? HEALED.strap : n === 17 || n === 23 ? [CORE] : n <= 20 ? PAIRS[n - 18][1].map((i) => HINGE[i]) : n === 21 ? [on(6, 34, 4), on(4, 33, 0), on(2, 33, 0)] : n === 22 ? cells.slice(1).map((q) => q.at) : [CORE, ...HINGE.slice(1)] };
  },
});

// The bony column with everything that is fastened to it.
function spine(c, k, r) {
  const n = k.level, has = (m) => n >= m;
  for (const o of [-3, -0.6, 1.8]) { const pts = r.canal.points.map(([x, y]) => [x + o, y]); vessel(c, pts, 1.1, P.nerve, 0.75); } // the nerve strands inside the canal
  for (const [i, tie] of r.ties.entries()) if (has(13)) for (const o of [-4, 4]) cable(c, tie.map(([x, y]) => [x + o, y]), 2.2, { colors: P.titan }); else band(c, tie, 8, { seed: i + 3, flare: 0.2, colors: SKIN_DEEP });
  SPINE.forEach((_, i) => { const j = DISCS.indexOf(i); put(c, disc(i, j < 0 ? 0 : 1 - k.heal(19 + j)), (r.low[i + 1] ?? 0) - SAG); });
  put(c, sacrum()); SPINE.forEach((_, i) => put(c, vertebra(i), r.low[i] - SAG));
  for (const p of r.feeders) vessel(c, p.points, 1.2, P.blood, 0.8);
  r.roots.forEach((p, i) => { const j = DISCS.indexOf(i + 2), hurt = j < 0 ? 0 : 1 - k.heal(19 + j), colors = P.nerve.map((v, q) => mix(v, P.torn[q], 0.75 * hurt)); vessel(c, p.points, 1.3, colors, 0.9); const [x, y] = p.at(0.05); sphere(c, x, y, 3.4, colors); });
  if (has(1)) put(c, sacrumPlate()); SPINE.forEach((_, i) => { if (plated(n, i)) put(c, armored(i), -SAG); });
  if (has(16)) { cable(c, [...r.strap.slice(0, 7), [81, 232], [77, 249]], 3.6, { ends: false, colors: P.titan }); for (const i of [1, 2, 3, 4, 5, 6]) { const [x, y] = tip(i, 0, -1.6, 2); rod(c, [x - 5, y], [x + 5, y], 2.6, P.titan); } } else band(c, r.strap, 4.8, { progress: k.knit(2), seed: 5, flare: 0 });
  if (has(17) && !has(23)) reactor(c, ...CORE, CORE_R, 0, 0);
  if (has(21)) powerCable(c);
}
function powerCable(c) { cable(c, POWER, 3.6, { ends: false }); for (const i of [1, 2, 3, 4, 5, 6]) { rod(c, on(i, 22, 1), on(i, 38, 1), 2.8, P.titan); screw(c, ...on(i, 24, 1), 1.8); } }

// Everything that moves in front of the bones.
function live(c, k, t) {
  const n = k.level, has = (m) => n >= m, full = n >= 24;
  if (full) { // the whole column works: every bone is lifted a little, one after another
    const lift = SPINE.map((_, i) => -Math.round(3 * climb(i, t))); cells.forEach((q, i) => { halo(c, ...q.at, 26, P.cyan[7], 0.4); });
    for (const [i, tie] of HEALED.ties.entries()) for (const o of [-4, 4]) rod(c, [tie[0][0] + o, tie[0][1] + lift[i + 1]], [tie[1][0] + o, tie[1][1] + lift[i + 2]], 1.9, P.chrome);
    cells.forEach((q, i) => cell(c, i, t + i / 7, 1, 0, q.all)); put(c, once('base', () => cut((s) => { put(s, sacrum()); put(s, sacrumPlate()); }))); SPINE.forEach((_, i) => { put(c, vertebra(i), lift[i] - SAG); put(c, armored(i), lift[i] - SAG); });
    put(c, once('power cable', () => cut(powerCable))); SERVO.forEach(([x, y], i) => cog(c, x, y + (lift[i] ?? 0), 8.4, 9, ((i % 2 ? 1 : -1) * t * 6 * TAU) / 9));
    for (let i = 1; i < 7; i++) for (const x of [-15.5, 15.5]) strut(c, i, x, t + i / 7, lift[i], lift[i + 1] ?? 0);
  } else if (has(22)) { cells.forEach((q, i) => { cell(c, i, t + i / 7, 0.4 + 0.3 * (n - 22)); }); for (let i = 1; i < 7; i++) for (const x of [-15.5, 15.5]) strut(c, i, x, t + i / 7); }
  if (full) for (const p of FIBERS) energy(c, p, t, { k: 0.8, pulses: 2 });
  if (has(23)) energy(c, MIDDLE, t, { wide: full ? 2 : 1, pulses: 3 });
  if (has(21)) energy(c, POWER_LINE, t, { k: has(23) ? 1 : 0.35, wide: has(23) ? 2 : 1, pulses: 3 });
  if (has(10)) spring(c, [45, 212], [44, 262], { r: 7, coils: 6, squeeze: 0.5 * wave(t), wire: 1.9 });
  if (has(12)) cog(c, 77, 249, 9.4, 10, (t * 3 * TAU) / 10);
  if (has(15)) cog(c, 206, 29, 9.4, 10, (-t * 3 * TAU) / 10);
  for (const [m, list] of PAIRS) if (has(m)) for (const i of list) blade(c, i, t, { lit: has(23) ? 1 : 0, open: full ? 1 : 0 });
  if (full) for (let i = 1; i < 7; i++) { const a = OPEN[i] + 0.05 * wave(t + i / 6), k = climb(i, t); flare(c, HINGE[i][0] - Math.cos(a) * 75, HINGE[i][1] - Math.sin(a) * 75, 7 + 5 * k, 0.5 + 0.4 * k); } // light climbs over the tips
  if (has(23)) reactor(c, ...CORE, full ? CORE_R + 3 : CORE_R, 1, t);
}

// ---- the muscle picture, which the scan sweep starts from ------------------------------------------

const SKINNED = {
  column: { a: [[16, -30], [14, 30], [4, 80], [0, 130]], b: [[86, -30], [70, 20], [56, 70], [48, 130]], strands: 7 },
  broad: { a: [[50, 66], [62, 26], [82, -30]], b: [[114, 214], [138, 120], [168, 40], [188, -30]], strands: 19 },
  slopeUp: { a: [[194, -30], [222, -8], [250, 10]], b: [[156, 88], [202, 140], [250, 204]], strands: 20 },
  slopeLow: { a: [[156, 88], [202, 140], [250, 204]], b: [[118, 206], [122, 211], [128, 213]], strands: 14 },
  front: { a: [[254, -30], [251, 40], [253, 120], [256, 190], [250, 320]], b: [[282, -30], [274, 40], [278, 120], [286, 200], [276, 320]], strands: 3 },
  seatTop: { a: [[116, 226], [140, 262], [168, 320]], b: [[238, 216], [224, 262], [204, 320]], strands: 14 },
  seat: { a: [[104, 226], [124, 262], [156, 320]], b: [[14, 270], [40, 300], [76, 330]], strands: 13 },
  hip: { a: [[242, 214], [236, 256], [214, 320]], b: [[264, 224], [262, 262], [254, 320]], strands: 4 },
};
function skinned(c, m) {
  const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
  flesh(SKINNED.front, 21); for (const y of [16, 78, 140, 200]) band(c, [[252, y + 3], [265, y], [280, y + 2]], 2, { colors: m.cord, seed: y, flare: 0 });
  flesh(SKINNED.seatTop, 22); flesh(SKINNED.seat, 23); flesh(SKINNED.hip, 24); flesh(SKINNED.slopeLow, 25); flesh(SKINNED.slopeUp, 26); flesh(SKINNED.column, 27);
  // The broad pale back sheet: two layers of fibers that cross each other.
  const sheet = B([[0, 100], [32, 86], [51, 66], [72, 112], [94, 164], [114, 214], [104, 226], [62, 244], [16, 268], [-6, 262], [-8, 188], [-8, 140]]); solid(c, sheet, m.cord, { round: 16 });
  const { lit } = relief(sheet, 16); sheet.shrink(1).each((x, y) => { const a = turn((x * 0.9 + y * 0.42) / 5), b = turn((x * 0.62 - y * 0.78) / 7); if (a < 0.24) c.blend(x, y, m.cord[3], 0.4); else if (a < 0.44) c.blend(x, y, m.cord[12], 0.3 * lit[y * FW + x] + 0.1); if (b < 0.16) c.blend(x, y, m.cord[4], 0.28); });
  flesh(SKINNED.broad, 28);
  band(c, [[100, 228], [126, 214], [160, 205], [200, 203], [236, 210], [258, 222]], 4.6, { colors: m.bone, seed: 29, flare: 0 }); // the top edge of the pelvis
  if (m.step < 23) { const k = 1 - amount(m.step, 23); GHOST.each((x, y) => c.blend(x, y, P.gauze[6 + ((y - Math.round(x * 0.06)) % 14 < 2 ? -3 : 0)], (0.24 + 0.1 * ((x + y) % 2)) * k)); }
}
