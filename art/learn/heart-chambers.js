// The heart cut open from the front. The person faces us, so its right side is on our left. The front wall is taken away: four chambers, four valves, the great vessels, and the
// wiring that starts every beat.
//
//   draw({ sec, valve, pick, wires }) -> Canvas, W x H.   valve: null (healthy), 'as' (the aortic valve is narrow) or 'mr' (the mitral valve leaks)
//   view(map, spots)  the picture for one lesson: map gives the name of every place in that lesson, or null
//   One beat, b from 0 to 1, starts with the SA node:  open(b) -> { av, sl } how far the valves are open,  full(b) how full the ventricles are (1 to about 0.4),  atrium(b) how far the atria are squeezed,
//   spark(b) how far the signal is.  A beat takes 3 seconds here, almost four times as long as at rest.
//
// Simplified: a flat cut can not show everything in its real place. The two ways out cross each other, with the pulmonary trunk in front. They are drawn a little apart, so that both valves can be seen.
// The outline stays still while the walls thicken inward. Blue stands for blood low in oxygen, which is really dark red.
import { Canvas, Mask, blob, depth, fill, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, tone, pen, orb, oval, tube, curve, field, clamp, lerp, N } from '../micro-kit.js';
import { around, dimmer } from './map.js';

export const W = 332, H = 288, BEAT = 3;
const MEAT = shades('#4a0e18', '#8a2a30', '#b84a46', '#d8766a', '#f0a490', '#ffd8c4'), THIN = shades('#4a1428', '#8a3448', '#b85a62', '#dc8c86', '#f6bca8'), INRED = shades('#24030a', '#4c0a14', '#7a141c', '#a82a2a', '#d0544a', '#f08a74'), INBLUE = shades('#0a0c30', '#171e58', '#283684', '#4054ac', '#6880d0', '#9cb4ee');
const REDWALL = shades('#5a0c16', '#a42a2c', '#d8564c', '#f69480', '#ffd6c4'), BLUEWALL = shades('#141c50', '#30488c', '#5478c0', '#8cb0e8', '#d0e4fc'), LEAF = shades('#7a5a44', '#b89878', '#e4ccac', '#fbeed8', '#ffffff'), CHALK = shades('#5c5648', '#948c78', '#c8c0a8', '#ece6d4', '#ffffff');
const RCELL = shades('#4a0410', '#9c1420', '#dc3830', '#ff7a60', '#ffc8b0'), BCELL = shades('#10104a', '#2c34a0', '#5468dc', '#90a8fc', '#d4e0ff'), WIRE = shades('#6a4a00', '#b88410', '#f0b828', '#ffe070', '#fffbe0'), SEAM = hex('#1c0410'), RIM = hex('#ffd0bc'), BACK = shades('#0e1a34', '#14264a', '#1c3460', '#274676', '#345a90');

// ---- one beat ------------------------------------------------------------------------------------------------------------------------------------
export const TIMES = { atria: [0.06, 0.2], shut: 0.26, eject: [0.32, 0.6], fill: 0.68 };
const up = (b, a, z) => smooth((b - a) / (z - a));
export const open = (b) => ({ av: b < 0.5 ? 1 - up(b, 0.225, TIMES.shut) : up(b, TIMES.fill, TIMES.fill + 0.05), sl: up(b, TIMES.eject[0], TIMES.eject[0] + 0.035) * (1 - up(b, TIMES.eject[1] - 0.035, TIMES.eject[1])) });
const LEFT = 0.42; // of 130 mL, about 55 stay behind
export const full = (b) => { const late = 1 - (1 - LEFT) * 0.25; if (b < TIMES.fill) return b < 0.3 ? lerp(late, 1, up(b, TIMES.atria[0], 0.21)) : lerp(1, LEFT, up(b, ...TIMES.eject)); return lerp(LEFT, late, 1 - (1 - clamp((b - TIMES.fill) / (1 - TIMES.fill))) ** 2); };
export const atrium = (b) => (b < 0.25 ? lerp(0.4, 1, up(b, ...TIMES.atria)) : b < TIMES.fill ? 1 - up(b, 0.25, 0.62) : 0.4 * up(b, TIMES.fill, 0.92));
export const spark = (b) => ({ atria: clamp(b / 0.06), node: b > 0.05 && b < 0.18 ? 1 : 0, below: clamp((b - 0.17) / 0.12) });

// ---- shapes: the chambers when they are full ------------------------------------------------------------------------------------------------------------
const B = (p) => blob(W, H, p);
const OUTER = B([[132, 126], [146, 112], [170, 116], [184, 132], [210, 136], [256, 132], [272, 150], [279, 180], [276, 214], [264, 246], [246, 266], [228, 268], [196, 258], [160, 248], [128, 234], [110, 216], [112, 190], [122, 158]]);
const RA_OUT = B([[90, 95], [116, 97], [134, 118], [137, 146], [124, 178], [119, 212], [96, 213], [77, 190], [68, 158], [71, 120]]), LA_OUT = B([[205, 92], [230, 84], [258, 90], [269, 108], [267, 132], [252, 143], [212, 143], [202, 128], [199, 108]]);
const RA = [[92, 101], [115, 103], [129, 122], [131, 148], [121, 176], [115, 205], [98, 207], [82, 187], [73, 157], [76, 122]], LA = [[208, 98], [231, 90], [256, 95], [263, 110], [261, 130], [250, 140], [214, 140], [206, 126], [204, 110]];
const LV = [[183, 143], [196, 139], [212, 142], [250, 142], [258, 160], [260, 188], [254, 216], [246, 236], [235, 245], [224, 235], [209, 212], [196, 187], [185, 162]];
const RV = [[146, 124], [167, 122], [169, 134], [167, 152], [171, 174], [182, 200], [197, 224], [212, 244], [204, 249], [180, 245], [152, 236], [130, 223], [117, 207], [121, 178], [131, 150], [138, 136]];
const RV_IN = [[147, 124], [166, 122], [167, 134], [165, 152], [168, 174], [177, 200], [190, 222], [202, 236], [194, 238], [174, 229], [153, 217], [136, 208], [120, 203], [123, 178], [132, 150], [140, 136]]; // the same places when it is squeezed
const AXIS = [[222, 144], [236, 246]], AL = Math.hypot(14, 102), AU = [14 / AL, 102 / AL];
const inLV = ([x, y], k) => { const dx = x - AXIS[0][0], dy = y - AXIS[0][1], a = dx * AU[0] + dy * AU[1], w = dx * -AU[1] + dy * AU[0], q = clamp(a / 46) * k, A = a * (1 - 0.14 * q), V = w * (1 - 0.52 * q); return [AXIS[0][0] + A * AU[0] - V * AU[1], AXIS[0][1] + A * AU[1] + V * AU[0]]; };
const grow = (pts, [cx, cy], kx, ky = kx) => pts.map(([x, y]) => [cx + (x - cx) * kx, cy + (y - cy) * ky]);
const lvShape = (valve) => (valve === 'as' ? LV.map((p) => inLV(p, 0.4)) : valve === 'mr' ? LV.map((p) => inLV(p, -0.3)) : LV), laShape = (valve) => (valve === 'mr' ? LA.map(([x, y]) => [x + (x > 240 ? 3 : -1), y < 100 ? y - 2 : y]) : LA);

// The four valves: the two ends of the ring, and which way the blood goes
const VALVES = { tricuspid: { a: [132, 151], b: [118, 204], way: [0.94, 0.34], long: 27 }, mitral: { a: [213, 142], b: [250, 142], way: [0.08, 1], long: 23 }, pulmonary: { a: [145, 127], b: [169, 122], way: [0.2, -0.98], long: 13 }, aortic: { a: [207, 138], b: [183, 144], way: [-0.36, -0.93], long: 13 } };
const mid = ({ a, b }) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const HOLD = { tricuspid: [[151, 208], [139, 214]], mitral: [[221, 199], [246, 190]] }, FOOT = { tricuspid: [[166, 243], [135, 228]], mitral: [[229, 246], [260, 216]] }; // tips and feet of the papillary muscles

// ---- vessels, cut open lengthwise ----------------------------------------------------------------------------------------------------------------------
const V = (id, blue, r, pts) => { const line = curve(pts), rr = typeof r === 'number' ? () => r : (s) => lerp(r[0], r[1], clamp(s / line.len)); return { id, blue, r: rr, line, f: field(line, W, H, Math.max(...[r].flat()) + 5) }; };
const PIPES = [ // from back to front
  V('aorta', false, 11, [[222, 50], [234, 84], [238, 140]]),
  ...[[104, 0], [126, 1]].flatMap(([y]) => [V('veins', false, [4, 6.5], [[14, y + 18], [50, y + 7], [74, y + 2], [98, y]]), V('veins', false, [4, 7], [[320, y + 10], [294, y + 1], [274, y - 3], [254, y - 2]])]),
  V('pulm', true, [8.5, 4.5], [[196, 82], [150, 78], [104, 76], [62, 82], [22, 94]]), V('cava', true, 11.5, [[101, 196], [103, 236], [102, 300]]),
  V('cava', true, [6, 8], [[134, -10], [118, 14], [105, 38]]), V('cava', true, [11, 13], [[101, -10], [103, 40], [104, 78], [104, 108]]),
  V('aorta', false, [7, 6], [[158, 36], [151, 14], [146, -10]]), V('aorta', false, 5, [[180, 26], [180, 8], [180, -10]]), V('aorta', false, 5.4, [[204, 32], [212, 12], [220, -10]]),
  V('aorta', false, [12, 12], [[196, 143], [186, 121], [168, 98], [153, 76], [151, 56], [163, 38], [185, 30], [207, 37], [222, 54], [230, 74]]),
  V('pulm', true, [6, 3.5], [[258, 74], [282, 90], [318, 98]]), V('pulm', true, [12.5, 5.5], [[156, 126], [160, 108], [174, 90], [198, 78], [230, 72], [264, 70], [322, 56]]),
];
const [, VEIN1R, VEIN1L, VEIN2R, VEIN2L, LUNG, LOWCAVA, , TOPCAVA, , , , AORTA, , TRUNK] = PIPES;
const TORSO = blob(W, H, [[30, -30], [20, 20], [12, 80], [8, 140], [8, 200], [12, 260], [18, 330], [314, 330], [320, 260], [324, 200], [324, 140], [320, 80], [312, 20], [302, -30]]);

// Paints a mask as a body (deep = 1) or as a hollow (deep = -1), with the light from the top left
function relief(c, mask, colors, { round, deep = 1, lift = 0, grain = null, height = 0.8 }) {
  const far = depth(mask, round), h = new Float32Array(W * H); mask.each((x, y) => { const i = y * W + x; h[i] = deep * round * height * Math.sqrt(1 - (1 - Math.min(1, far[i] / round)) ** 2); });
  for (let n = 0; n < 2; n++) { const old = h.slice(); mask.each((x, y) => { if (!x || !y || x > W - 2 || y > H - 2) return; const i = y * W + x; h[i] = (old[i] * 4 + old[i - 1] + old[i + 1] + old[i - W] + old[i + W]) / 8; }); }
  mask.each((x, y) => { const i = y * W + x, l = x ? h[i - 1] : h[i], r = x < W - 1 ? h[i + 1] : h[i], u = y ? h[i - W] : h[i], d = y < H - 1 ? h[i + W] : h[i], nx = (l - r) / 2, ny = (u - d) / 2; c.data[i] = tone(colors, 1.2 + clamp((nx * -0.52 + ny * -0.58 + 0.63) / Math.hypot(nx, ny, 1)) * 7 + lift + (grain ? grain(x, y, far[i]) : 0), x, y); });
  return far;
}
const fibers = (x, y) => { const a = (x - 214) * 0.62 + (y - 150) * 0.78, b = (x - 214) * -0.78 + (y - 150) * 0.62, w = a + 12 * Math.sin(b / 40) + soft(x, y, 13, 21) * 7; return Math.sin(w * 1.1) * 0.75 + (soft(x, y, 5, 22) - 0.5) * 1.1; };
const ridges = (x, y) => Math.sin((x * 0.35 + y) * 0.9 + soft(x, y, 9, 24) * 5) * 0.5;
const nets = (x, y, d) => clamp(1.3 - Math.abs(d - 7) / 9) * (Math.sin(x * 0.5 + soft(x, y, 10, 31) * 9) + Math.sin(y * 0.42 + soft(x, y, 9, 32) * 9)) * 0.75; // the ridges (trabeculae) low in the ventricles

const DOORS = new Mask(W, H); // where a vein opens into a chamber
let base = null;
function ground() { // everything that never moves: the chest, the vessels and the cut muscle
  if (base) return base; const c = new Canvas(W, H), p = pen(c);
  const rim = depth(TORSO, 7); TORSO.each((x, y) => { const i = y * W + x; c.data[i] = tone(BACK, 3.6 + (soft(x, y, 26, 41) - 0.5) * 3 + (rim[i] < 3 ? 4 : 0), x, y); });
  const glow = depth(new Mask(W, H).map((i) => !OUTER.d[i] && !RA_OUT.d[i] && !LA_OUT.d[i]), 26); TORSO.each((x, y) => { const i = y * W + x; if (glow[i] < 26) c.data[i] = mix(c.data[i], hex('#ff7a5a'), (1 - glow[i] / 26) ** 2 * 0.24); });
  const pipe = ({ f, r, blue }, upTo = 1e9) => { const ink = blue ? INBLUE : INRED, coat = blue ? BLUEWALL : REDWALL, rows = f.d; for (let i = 0; i < W * H; i++) { const d = rows[i], q = r(f.s[i]); if (d > q + 3.6 || !TORSO.d[i] || (upTo < 1e9 && (f.s[i] > upTo || f.s[i] < 0.5))) continue; const x = i % W, y = (i / W) | 0; if (d > q + 2.6) c.data[i] = mix(c.data[i], SEAM, 0.75); else if (d > q) c.data[i] = tone(coat, 7.2 - f.e[i] * 1.6 + (soft(x, y, 4, 33) - 0.5) * 2, x, y); else c.data[i] = tone(ink, 6.6 - (d / q) ** 2 * 3 + f.e[i] * (d / q) * 1.3 + (soft(x, y, 6, 34) - 0.5) * 1.2, x, y); } };
  PIPES.slice(0, 13).forEach((v) => pipe(v));
  const body = (m, col, o) => { m.grow(1).minus(m).each((x, y) => p(x, y, SEAM, 0.8)); relief(c, m, col, o); };
  body(LA_OUT, THIN, { round: 6, lift: 0.4, grain: ridges }); body(RA_OUT, THIN, { round: 6, lift: 0.4, grain: ridges }); body(OUTER, MEAT, { round: 12, lift: 0.6, grain: fibers, height: 0.5 });
  // Openings of the vessels into the chambers, painted again in front of the walls
  for (const v of [TOPCAVA, LOWCAVA, VEIN1L, VEIN2L]) for (let i = 0; i < W * H; i++) { const y = (i / W) | 0, x = i % W, d = v.f.d[i], q = v.r(v.f.s[i]); if (d < q && (v === LOWCAVA ? y > 196 : v === TOPCAVA ? y < 108 : x > 252) && (v.blue ? y > 86 && y < 224 : x < 274)) { DOORS.d[i] = 1; c.data[i] = tone(v.blue ? INBLUE : INRED, 6.6 - (d / q) ** 2 * 3 + v.f.e[i] * (d / q) * 1.3 + (soft(x, y, 6, 34) - 0.5) * 1.2, x, y); } }
  pipe(AORTA, 44); PIPES.slice(13).forEach((v) => pipe(v)); // the roots of the two great arteries, in front of the cut muscle
  return (base = c);
}

// ---- the chambers at one moment -------------------------------------------------------------------------------------------------------------------------
const kept = new Map();
const squeeze = (b, valve) => clamp((1 - full(b)) / (1 - LEFT)) * (valve === 'as' ? 0.92 : 1);
function rooms(b, valve) {
  const k = Math.round(squeeze(b, valve) * 14) / 14, a = Math.round(atrium(b) * 8) / 8, key = `${valve}/${k}/${a}`; if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H); c.data.set(ground().data); const p = pen(c), zone = new Uint8Array(W * H), lerpAll = (P, Q) => P.map(([x, y], i) => [lerp(x, Q[i][0], k), lerp(y, Q[i][1], k)]);
  const room = (n, pts, col, round, grain) => { const m = B(pts); m.grow(1).minus(m).each((x, y) => { if (!DOORS.has(x, y) && !(n === 2 && TRUNK.f.d[y * W + x] < 12) && !(n === 4 && AORTA.f.d[y * W + x] < 11) && !(n === 3 && y > 138) && !(n === 4 && y < 143 && x > 214 && x < 249)) p(x, y, RIM, 0.72); }); relief(c, m, col, { round, deep: -1, lift: -0.4, height: 0.7, grain }); m.each((x, y) => { zone[y * W + x] = n; }); };
  room(1, grow(RA, [124, 176], 1 - 0.13 * a, 1 - 0.07 * a), INBLUE, 15, (x, y, d) => ridges(x, y) * clamp(1.4 - d / 12)); room(3, grow(laShape(valve), [231, 141], 1 - 0.09 * a, 1 - 0.14 * a), INRED, 13);
  room(2, lerpAll(RV, RV_IN), INBLUE, 16, (x, y, d) => (y > 176 ? nets(x, y, d) : 0)); room(4, lvShape(valve).map((q) => inLV(q, k)), INRED, 17, (x, y, d) => (y > 180 ? nets(x, y, d) : 0));
  // the ways out, open to their vessels, and the ways in from the veins
  const hole = (pipe, n, from, to, col) => { for (let i = 0; i < W * H; i++) if (pipe.f.d[i] < pipe.r(pipe.f.s[i]) && pipe.f.s[i] >= from && pipe.f.s[i] <= to && zone[i] === 0) { zone[i] = n; } };
  hole(TRUNK, 6, 0, 400); for (let i = 0; i < W * H; i++) if (!zone[i] && AORTA.f.d[i] < 12 && !(TRUNK.f.d[i] < TRUNK.r(TRUNK.f.s[i]) + 3)) zone[i] = 5;
  for (const v of [LOWCAVA, TOPCAVA, VEIN1R, VEIN1L, VEIN2R, VEIN2L, LUNG]) { for (let i = 0; i < W * H; i++) if (!zone[i] && v.f.d[i] < v.r(v.f.s[i]) && (v.blue || i % W < 66 || i % W > 256) && !(v === TOPCAVA && ((i / W) | 0) > 104) && c.data[i] === ground().data[i]) zone[i] = v === LUNG ? 6 : v.blue ? 7 : 8; }
  const feet = (id, col) => HOLD[id].forEach((tip, j) => { const f = FOOT[id][j], s = id === 'mitral' ? inLV(tip, k * 0.75) : [lerp(tip[0], tip[0] + 8, k), lerp(tip[1], tip[1] - 6, k)]; for (let u = 0; u <= 1; u += 0.02) orb(p, lerp(f[0], s[0], u), lerp(f[1], s[1], u), lerp(id === 'mitral' ? 7 : 5, id === 'mitral' ? 3.4 : 2.6, u), col); });
  tube(p, [[184, 206], [178, 220], [168, 234]].map(([x, y]) => [x - 3 * k, y - 4 * k]), 2.2, MEAT); // the moderator band
  feet('tricuspid', MEAT.slice(1).concat(MEAT[12])); feet('mitral', MEAT.slice(1).concat(MEAT[12]));
  const made = { c, zone, k }; kept.set(key, made); if (kept.size > 70) kept.delete(kept.keys().next().value); return made;
}
const tips = (id, k) => HOLD[id].map((tip) => (id === 'mitral' ? inLV(tip, k * 0.75) : [lerp(tip[0], tip[0] + 8, k), lerp(tip[1], tip[1] - 6, k)]));

function leaflets(p, id, o, k, valve) { // o: 0 closed to 1 open
  const { a, b, way, long } = VALVES[id], m = mid(VALVES[id]), out = id === 'pulmonary' || id === 'aortic', stiff = id === 'aortic' && valve === 'as', leak = id === 'mitral' && valve === 'mr' ? 0.16 : 0, col = stiff ? CHALK : LEAF, wide = stiff ? 0.3 * o : o;
  [a, b].forEach((h, j) => {
    const side = [m[0] - h[0], m[1] - h[1]], shut = [m[0] - side[0] * leak + way[0] * (out ? 5 : 8), m[1] - side[1] * leak + way[1] * (out ? 5 : 8)], wideTip = [h[0] + side[0] * (out ? 0.12 : 0.34) + way[0] * long, h[1] + side[1] * (out ? 0.12 : 0.34) + way[1] * long];
    const tip = [lerp(shut[0], wideTip[0], wide), lerp(shut[1], wideTip[1], wide)], belly = out ? lerp(-7, 2, wide) : lerp(3, 1, wide), c1 = [lerp(h[0], tip[0], 0.5) + way[0] * belly, lerp(h[1], tip[1], 0.5) + way[1] * belly], pts = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [(1 - u) ** 2 * h[0] + 2 * u * (1 - u) * c1[0] + u * u * tip[0], (1 - u) ** 2 * h[1] + 2 * u * (1 - u) * c1[1] + u * u * tip[1]]; });
    if (!out) { const to = tips(id, k)[j], bend = o * 3; for (const [q, n] of [[1, 0], [0.8, -2.5], [0.62, 2.5]]) { const s = pts[Math.round(q * 10)], M = [(s[0] + to[0]) / 2 + bend * (n || 1), (s[1] + to[1]) / 2]; for (let u = 0; u <= 1; u += 0.012) p((1 - u) ** 2 * s[0] + 2 * u * (1 - u) * M[0] + u * u * (to[0] + n * 0.6), (1 - u) ** 2 * s[1] + 2 * u * (1 - u) * M[1] + u * u * to[1], LEAF[8], 0.8); } }
    tube(p, pts, stiff ? 2.6 : 1.5, col); orb(p, ...h, stiff ? 3 : 2.4, col); if (stiff) for (const q of [3, 6, 9]) orb(p, pts[q][0], pts[q][1], 2.9, CHALK);
  });
}

// ---- the wiring --------------------------------------------------------------------------------------------------------------------------------------------
export const NODES = { sa: [92, 110], av: [141, 158] };
const WIRES = { // from: when the signal enters, to: when it reaches the end, as a share of the beat
  atria: [[[92, 110], [112, 112], [128, 128], [134, 146], [141, 158]], [[92, 110], [82, 134], [86, 162], [108, 178], [126, 170], [141, 158]], [[92, 110], [122, 100], [160, 100], [200, 112], [226, 112]]],
  his: [[[141, 158], [158, 157], [175, 161]]],
  right: [[[175, 161], [178, 180], [188, 204], [203, 228], [215, 249]], [[188, 204], [180, 220], [168, 234], [160, 240]], [[215, 249], [190, 254], [160, 244], [132, 230], [117, 214]]],
  left: [[[175, 161], [184, 172], [194, 192], [206, 214], [220, 236], [232, 252]], [[232, 252], [250, 246], [262, 224], [268, 196], [266, 164]], [[220, 236], [226, 218], [231, 204]]],
};
const WHEN = { atria: [[0, 0.06], [0, 0.06], [0, 0.05]], his: [[0.17, 0.19]], right: [[0.19, 0.24], [0.215, 0.25], [0.24, 0.29]], left: [[0.19, 0.24], [0.24, 0.29], [0.235, 0.265]] };
const LINES = Object.entries(WIRES).flatMap(([id, list]) => list.map((pts, i) => ({ id, line: curve(pts), when: WHEN[id][i] })));
const since = (b, t) => { const d = b - t; return d < 0 ? 0 : clamp(d / 0.012) * clamp(1 - (d - 0.03) / 0.22); }; // lights up as the signal passes, then fades slowly
function wiring(p, b) {
  for (const { id, line, when } of LINES) for (let s = 0; s <= line.len; s += 0.5) {
    const [x, y, dx, dy] = line.at(s), t = lerp(...when, s / line.len), on = since(b, t), back = id === 'atria', r = back ? 0.5 : id === 'his' ? 1.3 : 0.9; if (back && !on && Math.floor(s / 3) % 2) continue;
    for (let o = -r - 1; o <= r + 1; o += 0.5) { const e = Math.abs(o) > r; p(x - dy * o, y + dx * o, e ? SEAM : WIRE[Math.round(lerp(5, 11, on))], e ? (back ? 0.12 : 0.35) : back ? 0.4 + 0.5 * on : 0.95); }
  }
  for (const [id, r, on] of [['sa', 5, since(b, 0)], ['av', 4.2, Math.max(since(b, 0.06), b > 0.06 && b < 0.18 ? 1 : 0)]]) { const [x, y] = NODES[id]; for (let q = r + 5; q > r; q -= 1) for (let a = 0; a < 40; a++) p(x + Math.cos(a / 6.37) * q, y + Math.sin(a / 6.37) * q, WIRE[10], on * 0.3); orb(p, x, y, r + 1, [SEAM, ...WIRE.slice(1)], 0.6); orb(p, x, y, r, WIRE.map((v) => mix(v, WIRE[12], on * 0.45))); }
}

// ---- blood ---------------------------------------------------------------------------------------------------------------------------------------------------
// Every cell comes in through a vein, passes the first valve only while it is open, waits, and leaves with one of the next beats.
const CYCLE = 5, IN = { right: [[[102, -14], [103, 40], [104, 84]], [[102, 302], [103, 250], [102, 206]]], left: [[[326, 114], [294, 105], [262, 102]], [[326, 136], [294, 127], [262, 124]]] }, OUT = { right: TRUNK.line, left: AORTA.line }, SPOT = { right: [[96, 138, 14, 26], [150, 194, 16, 26]], left: [[232, 113, 18, 12], [230, 196, 14, 28]] };
const CELLS = ['right', 'left'].flatMap((side, w) => Array.from({ length: 70 }, (_, i) => { const n = (j) => noise(i, j, 61 + w), tv = n(1) < 0.75 ? -0.3 + n(2) * 0.24 : 0.075 + n(2) * 0.12, a = SPOT[side][0], v = SPOT[side][1];
  return { side, i, beat: i % CYCLE, tv, ta: tv - 0.12 - n(3) * 0.4, ts: 0.335 + n(4) * 0.23, stay: n(5) < LEFT ? 1 : 0, back: side === 'left' && n(6) < 0.4, way: IN[side][n(7) < 0.5 ? 0 : 1], atr: [a[0] + (n(8) - 0.5) * 2 * a[2], a[1] + (n(9) - 0.5) * 2 * a[3]], ven: [v[0] + (n(10) - 0.5) * 2 * v[2], v[1] + (n(11) - 0.5) * 2 * v[3]], off: (n(12) - 0.5) * 1.5, tilt: n(13) * 6 }; }));
const through = (id, off, d, narrow = 1) => { const v = VALVES[id], m = mid(v), h = [(v.b[0] - v.a[0]) / 2, (v.b[1] - v.a[1]) / 2]; return [m[0] + h[0] * off * 0.55 * narrow + v.way[0] * d, m[1] + h[1] * off * 0.55 * narrow + v.way[1] * d]; };
export function path(e, valve) { // [time in beats, x, y, kind]
  const first = e.side === 'right' ? 'tricuspid' : 'mitral', second = e.side === 'right' ? 'pulmonary' : 'aortic', keys = [], leak = valve === 'mr' && e.back, slow = valve === 'as' && second === 'aortic' ? 0.3 : 1;
  e.way.forEach(([x, y], j) => keys.push([e.ta - 0.9 + j * 0.35, x + (e.side === 'right' ? e.off * 9 : 0), y + (e.side === 'left' ? e.off * 4 : 0)])); keys.push([e.ta, ...e.atr], [e.tv - 0.03, ...through(first, e.off, -6)], [e.tv + 0.03, ...through(first, e.off, 18)], [e.tv + 0.11, ...e.ven, 'ven']);
  let out = e.ts + e.stay; if (leak) { const t = 0.34 + (e.ts - 0.335) * 0.8; keys.push([t - 0.03, ...through('mitral', e.off, 16, 0.2), 'ven'], [t + 0.02, ...through('mitral', e.off, -8, 0.2)], [t + 0.12, ...e.atr], [0.7 + e.ts * 0.3, ...through(first, e.off, -6)], [0.76 + e.ts * 0.3, ...through(first, e.off, 18)], [0.86 + e.ts * 0.3, ...e.ven, 'ven']); out = e.ts + 1; }
  keys.push([out - 0.07, ...e.ven, 'ven'], [out - 0.015, ...through(second, e.off, -6, slow)], [out + 0.015, ...through(second, e.off, 8, slow)]);
  return { keys, out };
}
const WAYS = {}; const ways = (valve) => (WAYS[valve] ??= CELLS.map((e) => ({ e, ...path(e, valve) })));
export function where({ e, keys, out }, T, k) { // the place of one cell at time T, in beats
  const t = turn((T - e.beat) / CYCLE) * CYCLE - 1.9; if (t < keys[0][0]) return null;
  if (t > out + 0.015) { const line = OUT[e.side], q = t - out - 0.015, s = 9 + line.len * (0.55 * smooth(q / 0.3) + 0.25 * clamp(q)), r = e.side === 'right' ? lerp(9, 4, s / line.len) : 8; if (s > line.len - 2) return null; const [x, y, dx, dy] = line.at(s); return [x - dy * e.off * r, y + dx * e.off * r, 'out']; }
  let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < t) i++; const at = (q) => (q[3] === 'ven' ? (e.side === 'left' ? inLV([q[1], q[2]], k) : [q[1] + 9 * k, q[2] - 5 * k]) : [q[1], q[2]]), A = at(keys[i]), Z = at(keys[i + 1]), u = clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); return [lerp(A[0], Z[0], u), lerp(A[1], Z[1], u), 'in'];
}

// ---- which part is where ---------------------------------------------------------------------------------------------------------------------------------------
const POINTS = { tricuspid: 15, mitral: 14, pulmonary: 12, aortic: 11 }, still = () => rooms(0.22, null);
const wire = (x, y, ids, reach) => { let best = null, least = reach; for (const { id, line } of LINES) if (ids.includes(id)) for (let s = 0; s < line.len; s += 2) { const [X, Y] = line.at(s), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; best = id; } } return best; };
export function place(x, y) {
  x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = y * W + x;
  if (Math.hypot(x - NODES.sa[0], y - NODES.sa[1]) < 10) return 'sa'; if (Math.hypot(x - NODES.av[0], y - NODES.av[1]) < 9) return 'av';
  for (const [id, r] of Object.entries(POINTS)) { const v = VALVES[id], [mx, my] = mid(v), hx = v.b[0] - v.a[0], hy = v.b[1] - v.a[1], l = Math.hypot(hx, hy), dx = x - mx - v.way[0] * 6, dy = y - my - v.way[1] * 6, a = (dx * hx + dy * hy) / l, q = (dx * -hy + dy * hx) / l; if (Math.abs(a) < l / 2 + 2 && Math.abs(q) < r - 3) return id; }
  const w = wire(x, y, ['his', 'right', 'left'], 4.5); if (w) return w; const z = still().zone[i]; if (z) return [null, 'ra', 'rv', 'la', 'lv', 'aorta', 'pulm', 'cava', 'veins'][z];
  if (OUTER.d[i]) { if (x > 166 && x < 190 + (y - 150) * 0.42 && y > 138 && y < 246 && x > 160 + (y - 150) * 0.42) return 'septum'; return x > 200 + (y - 200) * 0.3 ? 'wall' : 'rv'; } if (RA_OUT.d[i]) return 'ra'; if (LA_OUT.d[i]) return 'la';
  for (const v of [...PIPES].reverse()) if (v.f.d[i] < v.r(v.f.s[i]) + 3) return v.id; return null;
}

export function draw({ sec = 0, valve = null, pick = null, wires = true } = {}, dim = null) {
  const T = sec / BEAT, b = turn(T), made = rooms(b, valve), c = new Canvas(W, H); c.data.set(made.c.data); const p = pen(c), o = open(b), k = squeeze(b, valve);
  const inside = (x, y, v, q = 1) => { const X = Math.floor(x), Y = Math.floor(y); if (X >= 0 && Y >= 0 && X < W && Y < H && made.zone[Y * W + X] && TORSO.d[Y * W + X]) p(X, Y, v, q); };
  if (wires) wiring((x, y, v, q) => { const X = Math.floor(x), Y = Math.floor(y); if (TRUNK.f.d[Y * W + X] < 16 || AORTA.f.d[Y * W + X] < 15) return; p(x, y, v, q); }, b);
  for (const w of ways(valve)) { const at = where(w, T, k); if (!at) continue; const col = w.e.side === 'right' ? BCELL : RCELL; oval(inside, at[0], at[1], 3.9, 3, w.e.tilt + T * 0.8, (d, u, v, dx, dy) => (d > 0.84 ? col[2] : col[Math.round(clamp((d < 0.45 ? 5.6 : 8.4) - (dx + dy) * 0.6, 2, 12))])); }
  for (const id of Object.keys(VALVES)) leaflets(p, id, id === 'tricuspid' || id === 'mitral' ? o.av : o.sl, k, valve);
  if (!dim || !pick) return c; dim(c, pick); for (let i = 0; i < W * H; i++) if (!TORSO.d[i]) c.data[i] = -1; return c;
}
export function view(map, parts, wires = true) {
  const own = (x, y) => { const id = place(x, y); return id === null ? null : map[id] ?? null; }, dim = dimmer(W, H, own), hit = around(own, 9);
  return { W, H, parts, hit: (x, y) => hit(x, y), draw: (o) => draw({ ...o, wires }, dim) };
}
export const spots = { ra: [96, 146], rv: [152, 190], la: [234, 112], lv: [236, 172], aorta: [153, 70], pulm: [214, 75], cava: [103, 60], veins: [290, 104], sa: NODES.sa, av: NODES.av, septum: [184, 184], his: [160, 157], right: [190, 208], left: [208, 217], ...Object.fromEntries(Object.entries(VALVES).map(([id, v]) => [id, mid(v).map((q, i) => q + v.way[i] * 6)])) };
