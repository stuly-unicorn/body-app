// The neck from the side, facing right, in fine detail. The head is cropped at the top. Same anatomy as ../neck.js, twice as fine.
import { FW, FH, P, TAU, Mask, FILM, INK, WHITE, up, B, L, O, T, join, slab, lerp, clamp, turn, wave, mix, tint, amount, done, sheet, stamp, clipped, track, solid, bone, cartilage, muscle, fanMap, band, vessel, flow, spark, rod, plate, carbon, screw, sphere, cable, coolant, energy, reactor, armor, gear, halo, skinLine, section } from './kit.js';

const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };

// ---- outline ------------------------------------------------------------------------------

const SKIN = [[15, -20], [11, 0], [14, 12], [21, 26], [27, 39], [29, 54], [28, 71], [24, 87], [15, 101], [1, 112], [-14, 120], [-20, 170], [150, 170], [141, 152], [127, 139], [113, 129], [105, 119], [101, 106], [100, 92], [102, 80], [101, 68], [106, 58], [119, 53], [132, 50], [139, 44], [141, 36], [139, 27], [141, 14], [141, -20]];
const THROAT = { 16: [111, 121], 17: [111, 108], 18: [112, 93], 19: [114, 80], 20: [112, 68], 21: [114, 59] }, SCRUFF = { 3: [17, 26], 4: [18, 39], 5: [18, 57], 6: [14, 74], 7: [10, 90], 8: [5, 101] };
const skin = (a, b) => B(up(SKIN.map(([x, y], i) => { const to = THROAT[i] ?? SCRUFF[i], k = THROAT[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

// ---- bones ----------------------------------------------------------------------------------

const Z = (points) => B(up(points));
const SKULL = Z([[18, -20], [16, -2], [20, 8], [29, 17], [41, 22], [52, 24], [59, 26], [63, 32], [68, 33], [72, 27], [76, 19], [84, 12], [92, 5], [96, -20]]);
const UPPER_JAW = Z([[98, -20], [97, -2], [103, 6], [116, 8.5], [129, 8.5], [133, 3], [133, -20]]);
const JAW = Z([[82, -20], [94, -20], [95, -2], [98, 14], [107, 19.5], [120, 20], [131, 20], [134.5, 29], [131, 39], [122, 42], [108, 39.5], [95, 38], [87, 31], [84, 18], [83, 0]]);
const COLLARBONE = join(L([214, 258], [180, 266], 8, 6), L([180, 266], [140, 282], 6, 6.4), L([140, 282], [108, 312], 6.4, 8));
const RIBS = [T([[126, 250], [150, 262], [182, 272], [212, 277]], 4.4), T([[112, 274], [142, 290], [190, 300], [236, 303]], 4.4)], BREASTBONE = B([[212, 266], [223, 266], [236, 277], [262, 300], [276, 316], [254, 316], [232, 294], [214, 281]]);
const HYOID = B([[187, 101], [198, 97], [208, 99], [210, 103], [200, 103], [190, 106]]);

// Every neck bone is a list of outlines around the middle of its body, front to the right.
const BODY = [[-14, -9], [-7, -8.2], [1, -7.4], [9, -8.4], [14.6, -9.4], [14.6, -4], [13, 0], [14.4, 5], [15.2, 8.8], [8, 8.4], [0, 7.4], [-8, 8], [-14, 8.8], [-12.6, 0]];
const PILLAR = [[-10, -6], [-16, -9], [-22, -12.6], [-27, -5], [-30, 6], [-26, 11.4], [-19, 9.4], [-13, 5], [-10, 3]]; // carries the small joints behind the body
const spike = (len, drop, r = 3.4, fork = 1.6) => [[-22, -5], [-30, -4], [-len + 5, drop - r - 1], [-len - 2, drop - r - fork], [-len - 1, drop], [-len - 3, drop + r], [-len + 2, drop + r + fork + 1], [-30, 6], [-22, 7]];
const SPINE = [ // the seven neck bones and the first three of the chest: healthy [x, y, turn], out of line [x, y, turn], step that clicks it back
  { ring: [[6, -6], [-2, -8], [-12, -7], [-24, -4], [-38, -6], [-45, -1], [-38, 5], [-24, 3], [-12, 7], [6, 5]], front: [[8, -6], [16, -6], [19.5, 0], [16, 6], [8, 6], [5, 0]], good: [142, 74, -6], bad: [148, 74, 5], step: 22 },
  { body: [[-13, -9], [-7, -12], [-5.6, -26], [0, -30], [5.6, -26], [6, -11], [12, -8.4], [15, 8.4], [8, 8.4], [0, 7.4], [-8, 8], [-14, 8.8]], spike: spike(38, 8, 5, 2.4), good: [145, 99, -8], bad: [137, 99, 6], step: 22 },
  { spike: spike(36, 10), good: [151, 123, -5], bad: [148, 123, -5], step: 21 },
  { spike: spike(37, 11), good: [155, 147, 0], bad: [134, 147, 9], step: 21 },
  { spike: spike(39, 13), good: [154, 171, 6], bad: [141, 171, -1], step: 20 },
  { spike: spike(46, 17), good: [148, 195, 11], bad: [127, 195, 10], step: 19 },
  { spike: spike(54, 22, 4, 0), good: [138, 218, 16], bad: [133, 219, 2], step: 19 },
  { spike: spike(54, 28, 4, 0), good: [125, 241, 20] }, { spike: spike(52, 30, 4, 0), good: [112, 264, 22] }, { spike: spike(52, 30, 4, 0), good: [100, 287, 24] },
];
const place = ([x, y, deg], points) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return points.map(([i, j]) => [x + i * c - j * s, y + i * s + j * c]); };
const snap = (t) => (t >= 1 ? 1 : t < 0.75 ? 1.12 * (1 - (1 - t / 0.75) ** 2) : 1.12 - 0.12 * ((t - 0.75) / 0.25)); // overshoots a little, then settles
const poseOf = (i, step) => { const v = SPINE[i]; return v.bad ? v.bad.map((n, j) => lerp(n, v.good[j], snap(amount(step, v.step)))) : v.good; };
const on = (i, x, y, lift = 0) => { const [[a, b]] = place(SPINE[i].good, [[x, y]]); return [a, b + lift]; }; // a spot on a healed bone

// ---- soft tissue --------------------------------------------------------------------------------

const DEEP_FRONT = {
  good: { a: [[160, 44], [164, 76], [170, 108], [174, 144], [172, 176], [166, 204], [156, 230], [140, 258], [120, 290]], b: [[168, 40], [176, 72], [184, 108], [188, 144], [186, 178], [179, 210], [168, 238], [150, 268], [126, 298]] },
  bad: { a: [[160, 44], [164, 76], [170, 108], [166, 144], [160, 176], [156, 204], [150, 230], [138, 258], [120, 290]], b: [[168, 40], [176, 72], [184, 108], [181, 144], [175, 178], [170, 210], [162, 238], [148, 268], [126, 298]] }, tear: 0.76, strands: 3,
};
const DEEP_BACK = {
  good: { a: [[74, 40], [82, 76], [86, 108], [88, 144], [84, 180], [72, 212], [48, 248]], b: [[99, 46], [103, 76], [110, 108], [112, 144], [108, 180], [96, 212], [72, 252]] },
  bad: { a: [[74, 40], [77, 76], [78, 108], [77, 144], [74, 180], [66, 212], [48, 248]], b: [[99, 46], [99, 76], [98, 108], [97, 144], [96, 180], [88, 212], [72, 252]] }, tear: 0.36, strands: 4,
};
const STRAP = { a: [[124, 58], [140, 86], [159, 120], [173, 160], [186, 208], [200, 250]], b: [[139, 56], [160, 82], [178, 116], [189, 158], [198, 204], [210, 250]], tear: 0.73, tendon: 0.88, root: 0.07, strands: 4 };
const NAPE = { a: [[52, 36], [60, 68], [64, 104], [62, 142], [54, 176], [34, 208], [4, 230], [-28, 244], [-80, 300], [-100, 380]], b: [[66, 40], [73, 72], [77, 108], [77, 146], [74, 184], [70, 224], [70, 268], [76, 320], [80, 380]], tear: 0.38, root: 0.05, strands: 13 };
const SHORT = [ // small muscles that steer the head
  { a: [[98, 46], [102, 60], [106, 76]], b: [[110, 47], [112, 60], [112, 74]], tendon: 0.84 }, { a: [[108, 50], [108, 74], [110, 98]], b: [[119, 51], [118, 74], [118, 96]], tendon: 0.84 },
];
const CHIN = { a: [[256, 72], [236, 86], [210, 96]], b: [[266, 78], [240, 97], [208, 103]], tendon: 0.86, strands: 3 };
const bent = (m, t) => { // the deep muscles follow the bones
  const make = () => { const side = (e) => m.good[e].map((p, i) => p.map((n, j) => lerp(m.bad[e][i][j], n, t))); return { ...m, a: side('a'), b: side('b') }; };
  return (t * 4) % 1 ? make() : once(`bent${m.tear}/${t}`, make);
};
const ARTERY = track([[168, 312], [176, 266], [184, 228], [191, 186], [191, 148], [188, 116], [184, 88], [172, 58], [160, 34]]), CHEEK = track([[191, 146], [194, 122], [200, 100], [216, 91], [240, 88], [256, 78]]);
const VEIN = track([[156, 312], [166, 262], [174, 226], [181, 186], [182, 150], [178, 116], [170, 84], [160, 54], [152, 34]]), OUTER_VEIN = track([[172, 80], [172, 112], [175, 150], [176, 186], [175, 212], [172, 236]]);
const FAR = [[7, 0, P.vein], [5, 3, P.blood]].map(([dx, dy, colors], i) => ({ points: track((i ? ARTERY : VEIN).points.filter((_, n) => n % 12 === 0).map(([x, y]) => [x + dx + 4, y + dy])), colors: tint(colors, P.armor[4], 0.5) })); // the pair on the other side
const AIRWAY = [[196, 148], [195, 180], [191, 214], [184, 248], [176, 284], [172, 312]];
const root = (i, step) => { const [[x, y], [a, b]] = place(poseOf(i, step), [[-15, 13], [3, 20]]), k = (i - 2) / 4; return [[x, y], [a, b], [lerp(176, 158, k), lerp(196, 238, k)], [173, 252], [188, 276], [206, 306]]; };
const roots = (step) => { const key = step <= 18 ? 18 : step >= 22 ? 22 : 0, make = () => [2, 3, 4, 5, 6].map((i) => track(root(i, key || step))); return key ? once(`roots${key}`, make) : make(); };

const SORE = [
  { kind: 'heat', x: 212, y: 114, r: 34 }, { kind: 'bruise', x: 168, y: 242, rx: 34, ry: 24 }, { kind: 'heat', x: 44, y: 224, r: 42 },
  { kind: 'bruise', x: 232, y: 284, rx: 34, ry: 20 }, { kind: 'swell', x: 204, y: 180, r: 44 }, { kind: 'swell', x: 64, y: 132, r: 52 },
];

// ---- one neck bone ---------------------------------------------------------------------------------

function vertebra(c, i, pose, metal = false) {
  const v = SPINE[i], at = (points) => place(pose, points), mark = (x, y, color, k) => { const [[a, b]] = at([[x, y]]); c.blend(a, b, color, k); };
  if (v.ring) { // the top one is a ring without a body
    const ring = B(at(v.ring)), front = B(at(v.front)); bone(c, ring, { round: 5, seed: 3 }); bone(c, front, { round: 5, seed: 4 });
    if (metal) { plate(c, ring.shrink(2), { bevel: 2, engrave: 0, screws: at([[-37, -0.5], [-20, -0.5]]), size: 1.6 }); plate(c, front.shrink(2), { bevel: 2, engrave: 0, screws: at([[12, 0]]), size: 1.6 }); }
    const [[x, y]] = at([[-7, 0]]); solid(c, O(x, y, 7, 5.4), metal ? P.titan : P.bone, { round: 5 }); O(x, y, 2.2, 1.9).each((a, b) => c.set(a, b, P.bone[0])); return;
  }
  const tail = B(at(v.spike)), pillar = B(at(PILLAR)), body = B(at(v.body ?? BODY));
  bone(c, tail, { round: 6, seed: i + 3 }); if (metal) solid(c, tail.shrink(1), P.titan, { round: 5, outline: false });
  bone(c, pillar, { round: 7, seed: i + 5 }); if (metal) plate(c, pillar.shrink(2), { bevel: 3, engrave: 0 });
  for (const [a, b] of [[[-27, -6], [-21, -13.4]], [[-30, 7], [-25, 12.4]]]) { const [p, q] = at([a, b]); rod(c, p, q, 1.1, P.cartilage, { outline: false }); } // the smooth faces of the small joints
  bone(c, body, { round: 7, seed: i + 7 });
  if (metal) plate(c, body.shrink(2), { bevel: 3, engrave: 0, screws: at([[10.4, 0]]), size: 1.8 });
  else { for (const x of [-9, -5, -1, 3, 7, 10]) for (let y = -5; y <= 5; y += 0.7) mark(x + Math.sin(y * 0.5 + i) * 0.5, y, P.bone[3], 0.3); for (let x = -11; x <= 12; x += 0.7) { mark(x, -6.2 + (x / 12) ** 2, P.bone[12], 0.5); mark(x, 6 - (x / 12) ** 2 * -1, P.bone[2], 0.4); } } // beams that carry the load, and the hard end plates
  const [[x, y]] = at([[-10.4, 0.6]]); solid(c, O(x, y, 5.6, 4.8), metal ? P.titan : P.bone, { round: 4 }); O(x, y + 0.4, 1.9, 1.7).each((a, b) => c.set(a, b, P.bone[0])); c.blend(x + 2, y + 2, P.bone[11], 0.6); // the side arm, with a hole for an artery
}
// A small picture kept as a list of pixels, so it can be put down again and again with an offset.
const sprite = (drawIt) => { const s = sheet(drawIt), list = []; for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) list.push(i % FW, (i / FW) | 0, s.data[i]); return list; };
const put = (c, list, dy = 0) => { for (let i = 0; i < list.length; i += 3) c.set(list[i], list[i + 1] + dy, list[i + 2]); };
const disc = (c, a, b) => { // a soft cushion with rings of tough fiber around a wet middle
  const [p, q] = place(a, [[-13, 6], [15, 6]]), [s, r] = place(b, [[-13, -6], [15, -6]]), m = B([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q, r, [(r[0] + s[0]) / 2, (r[1] + s[1]) / 2], s]); cartilage(c, m, 4);
  for (let u = 0.08; u < 0.95; u += 0.1) for (let v = 0.2; v < 0.85; v += 0.14) { const x = lerp(lerp(p[0], q[0], u), lerp(s[0], r[0], u), v), y = lerp(lerp(p[1], q[1], u), lerp(s[1], r[1], u), v); if (Math.abs(u - 0.5) > 0.2) c.blend(x + (v - 0.5) * 3, y, P.cartilage[2], 0.5); else c.blend(x, y, P.cartilage[12], 0.45); }
};
function spine(c, step) {
  const poses = SPINE.map((_, i) => poseOf(i, step)), still = (i) => SPINE[i].step === undefined || amount(step, SPINE[i].step) % 1 === 0;
  for (let i = 1; i < 9; i++) if (still(i) && still(i + 1)) put(c, once(`disc${i}/${poses[i]}/${poses[i + 1]}`, () => sprite((s) => disc(s, poses[i], poses[i + 1])))); else disc(c, poses[i], poses[i + 1]);
  for (let i = 9; i >= 0; i--) if (still(i)) put(c, once(`bone${i}/${poses[i]}`, () => sprite((s) => vertebra(s, i, poses[i])))); else vertebra(c, i, poses[i]);
}

// ---- skull, jaw and airway ----------------------------------------------------------------------------

function skull(c) {
  bone(c, SKULL, { round: 20, seed: 6, glass: 0.07 });
  const line = (points, color, k) => { const p = track(points), n = Math.ceil(p.len * 1.4); for (let i = 0; i <= n; i++) { const [x, y] = p.at(i / n); c.blend(x, y, color, k); } };
  const seam = []; for (let i = 0; i <= 14; i++) seam.push([100 + (i % 2 ? 4 : -3) + Math.sin(i * 1.7) * 2, -4 + i * 3.6]); line(seam, P.bone[1], 0.8); line(seam.map(([x, y]) => [x + 1, y + 1]), P.bone[12], 0.4);
  line([[104, 18], [116, 14], [130, 12], [142, 4], [150, -4]], P.bone[2], 0.55); line([[48, 14], [64, 24], [84, 29], [104, 30]], P.bone[3], 0.5); line([[48, 15], [64, 25], [84, 30], [104, 31]], P.bone[12], 0.4); // the ridge where the neck muscles hold on
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.8 * Math.sqrt(i), x = 131 + Math.cos(a) * r * 0.9, y = 49 + Math.sin(a) * r * 1.2; c.blend(x, y, P.bone[2], 0.55); c.blend(x + 1, y + 1, P.bone[12], 0.5); } // tiny air cells behind the ear
  solid(c, L([156, 34], [165, 60], 2.6, 1), P.bone, { round: 3 }); // a thin spike that holds throat muscles
  O(151, 19, 5.6, 6.6).each((x, y) => c.set(x, y, mix(P.bone[2], INK, 0.55))); O(152, 20, 4, 5).each((x, y) => c.set(x, y, INK)); for (let a = 0.2; a < 1.7; a += 0.1) c.set(151 + Math.cos(a) * 6, 19 + Math.sin(a) * 7, P.bone[11]);
}
const TEETH = [[211, 12], [224, 11], [235, 8], [244, 8], [253, 7], [261, 6]];
function teeth(c) { for (const top of [true, false]) for (const [x, w] of TEETH) { const y = top ? 15 : 41, s = top ? 1 : -1, m = B([[x + 1, y], [x + w - 1, y], [x + w, y + 5 * s], [x + w - 1, y + 11.6 * s], [x + w / 2, y + (w > 9 ? 10.6 : 12.4) * s], [x + 1, y + 11.6 * s], [x, y + 5 * s]]); solid(c, m, tint(P.bone, WHITE, 0.25), { round: 4, rim: 0.2 }); } }
function rootsOfTeeth(c) { for (const [x, w] of TEETH) for (const u of w > 9 ? [0.25, 0.75] : [0.5]) for (let j = 0; j < 11; j++) { const q = x + w * u + j * 0.12; c.blend(q - 1.4 + j * 0.1, 43 + j, P.bone[4], 0.4); c.blend(q + 1.4 - j * 0.1, 43 + j, P.bone[12], 0.35); } }
function jaw(c) {
  bone(c, UPPER_JAW, { round: 10, seed: 8, glass: 0.07 }); teeth(c); bone(c, JAW, { round: 13, seed: 9, glass: 0.07 }); rootsOfTeeth(c);
  O(236, 66, 2.4, 1.9).each((x, y) => c.set(x, y, P.bone[1])); for (let i = 0; i < 46; i++) { const p = [184 + i * 0.7, 20 + i * 0.86 - Math.max(0, i - 26) * 0.5]; c.blend(p[0], p[1], P.bone[12], 0.35); c.blend(p[0] + 1, p[1] + 1, P.bone[3], 0.3); }
}
function airway(c) {
  solid(c, T(AIRWAY, (s) => 6.6 + s * 0.8), P.cartilage.map((v) => mix(v, INK, 0.45)), { round: 7, rim: 0, grain: 0.2 }); const p = track(AIRWAY);
  for (let s = 0.02; s < 1; s += 7.2 / p.len) { const [ax, ay] = p.at(s, 6.6), [bx, by] = p.at(s, -6.2); rod(c, [ax, ay], [bx, by + 1], 1.7, P.cartilage, { bias: -1 }); } // stiff rings hold the windpipe open
  solid(c, B([[189, 113], [195, 116], [201, 114], [203, 126], [200, 140], [190, 142], [187, 130]]), P.cartilage, { round: 7, bias: -1 }); rod(c, [189, 146], [200, 145], 2.2, P.cartilage, { bias: -1 });
}

// ---- the machine ------------------------------------------------------------------------------------------

const PLATED = (n, i) => n >= [6, 6, 5, 4, 4, 3, 2, 2, 2, 2][i]; // titanium level at which each neck bone gets its plates
const box = (x, y, deg, w, h) => { const q = 2.4; return B(place([x, y, deg], [[-w + q, -h], [w - q, -h], [w, -h + q], [w, h - q], [w - q, h], [-w + q, h], [-w, h - q], [-w, -h + q]])); };
const cuff = (c, x, y, deg, w, h) => { const at = (points) => place([x, y, deg], points); plate(c, box(x, y, deg, w, h), { bevel: 3, engrave: 0, seams: [at([[-w, -h * 0.1], [w, -h * 0.1]])], screws: at([[-w + 5, -h * 0.1], [w - 5, -h * 0.1]]), size: 2.4 }); }; // holds the end of a muscle
const CORE = [48, 260], BIG_SHOCK = [[98, 38], [84, 250]], SMALL_SHOCK = [[184, 76], [180, 262]];
const COOL = [[70, 270], [96, 292], [132, 294], [160, 278], [184, 246], [196, 214], [199, 180], [198, 142], [201, 112], [216, 92], [240, 84]], COOL_PATH = track(COOL);
const SHELL = new Map(), piece = (y0, y1, out) => { const key = `${y0}/${out}`; if (!SHELL.has(key)) { const s = skin(0, 0), shell = s.grow(6).minus(s.shrink(12)), m = slab(shell, (x, y) => y >= y0 + x * 0.14 && y < y1 + x * 0.14 && x < 84), moved = new Mask(FW, FH); m.each((x, y) => moved.add(x - out, y)); SHELL.set(key, moved); } return SHELL.get(key); };
const FIBERS = [[NAPE, 0.2], [NAPE, 0.45], [NAPE, 0.7], [STRAP, 0.5]].map(([m, u]) => track([0.1, 0.25, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((s) => fanMap(m).point(u, s)))); // at full power the carbon muscles carry energy too
const SEAM = track([[48, 48], [63, 78], [67, 108], [65, 142], [57, 174], [38, 206], [12, 226]]); // the glow behind the armor when it opens
const ARMOR = [[42, 82], [88, 128], [134, 172], [178, 214]], BASE = B([[26, 246], [60, 232], [92, 236], [116, 252], [112, 272], [82, 270], [62, 286], [26, 286]]);
const lift = (i, t, n) => (n >= 24 ? 4.4 : 1.9) * Math.sin(((i + 0.5) / 10) * Math.PI) * Math.cos((t - i * 0.1) * TAU); // how far a wave pushes this neck bone up or down

// A damper with a sliding rod. A coil spring sits around it when coils is set.
function damper(c, a, b, r, { coils = 0, slide = 0, power = 0, t = 0 } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o];
  const body = coils ? r * 0.62 : r, cut = coils ? len * 0.6 : Math.max(len * 0.35, len - 12), top = len * 0.09 + slide, low = len * 0.7, pitch = (low - top) / (coils || 1);
  for (let k = 0; k < coils; k++) rod(c, at(top + (k + 0.5) * pitch, r), at(top + (k + 1) * pitch, -r), r * 0.17, P.titan, { dark: 0.5 });
  rod(c, at(0), at(cut + 2), body * 0.5, P.chrome); rod(c, at(cut), at(len), body, coils ? P.armor : P.titan);
  if (coils) { const p = at(low + r), q = at(len - r * 1.7); rod(c, p, q, body * 0.5, power ? P.cyan : P.carbon, { outline: false, bias: power ? 1 : 0 }); if (power) { flow(c, [p, q], t, { colors: P.cyan, gap: 9, size: 3, trips: 2 }); energy(c, [at(top), at(cut)], t, { k: 0.75 * power, pulses: 3 }); } }
  for (let k = 0; k < coils; k++) rod(c, at(top + k * pitch, -r), at(top + (k + 0.5) * pitch, r), r * 0.21, P.titan);
  if (coils) for (const s of [top - r * 0.2, low]) rod(c, at(s, -r * 1.05), at(s, r * 1.05), r * 0.28, P.titan); else rod(c, at(cut, -body * 0.8), at(cut, body * 0.8), 1.2, P.armor);
  for (const p of [a, b]) { sphere(c, p[0], p[1], coils ? r * 0.82 : r * 0.8, P.titan); if (coils) screw(c, p[0], p[1], r * 0.36); }
}
// A short coil spring around a rod, between two neck bones. Its sleeve glows once there is gel inside.
const coil = (c, a, b, r, many, glow) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], p = len / many; rod(c, at(1, 0), at(len - 1, 0), r + 0.4, glow ? P.cyan : P.carbon, { bias: glow ? -2.5 : -3, caps: false }); rod(c, at(0, 0), at(len, 0), 1.5, P.chrome, { outline: false }); for (let k = 0; k < many; k++) rod(c, at((k + 0.2) * p, -r), at((k + 0.75) * p, r), 1, P.titan, { bias: 2.5 }); for (const s of [0, len]) rod(c, at(s, -r), at(s, r), 1.5, P.titan); };

// The spine while it works: every bone rides on small springs and dampers, and a wave runs through them from top to bottom.
function livingSpine(c, k, t) {
  const n = k.level, up1 = SPINE.map((_, i) => lift(i, t, n)), gel = n >= 20;
  for (let i = 1; i < 9; i++) {
    if (!gel) { put(c, once(`rest${i}`, () => sprite((s) => disc(s, SPINE[i].good, SPINE[i + 1].good))), Math.round((up1[i] + up1[i + 1]) / 2)); continue; }
    const a = on(i, -10, 8, up1[i]), b = on(i, 13.4, 8, up1[i]), p = on(i + 1, -10, -8, up1[i + 1]), q = on(i + 1, 13.4, -8, up1[i + 1]); rod(c, [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2], [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2], 4.6, P.cyan, { bias: 0.5 });
  }
  for (let i = 9; i >= 0; i--) put(c, once(`metal${i}/${PLATED(n, i)}`, () => sprite((s) => vertebra(s, i, SPINE[i].good, PLATED(n, i)))), Math.round(up1[i]));
  for (let i = 1; i < 9; i++) if (gel) { const [x, y] = on(i, 1, 12, (up1[i] + up1[i + 1]) / 2), tight = clamp((up1[i] - up1[i + 1]) / 2.8 * 0.5 + 0.5); halo(c, x, y, n >= 24 ? 22 : 17, P.cyan[7], (n >= 24 ? 0.3 + 0.35 * tight : 0.35)); }
  for (let i = 1; i < 9; i++) if (PLATED(n, i)) coil(c, on(i, 1.6, 4.6, up1[i]), on(i + 1, 1.6, -4.6, up1[i + 1]), 5.2, 3, gel);
  if (n >= 17) { const bus = track([...SPINE.slice(0, 9).map((_, i) => on(i, i ? -20 : -14, 0, up1[i])), [98, 262]]); for (let i = 0; i <= 160; i++) { const [x, y] = bus.at(i / 160); for (const [q, v] of [[-2, P.carbon[0]], [-1, P.titan[3]], [0, P.copper[8]], [1, P.titan[2]], [2, P.carbon[0]]]) c.set(x + q, y, v); } if (n >= 22) energy(c, bus, t, { k: 0.8, pulses: 3, wide: n >= 24 ? 2 : 1 }); for (let i = 1; i < 9; i++) { const [x, y] = on(i, -20, 0, up1[i]); screw(c, x, y, 2.4); } }
}

// ---- layers ------------------------------------------------------------------------------------------------

function lidOf(c, k) { // everything that lies in front of the spine and the big vessels
  const n = k.level;
  if (n >= 11) carbon(c, NAPE, { seed: 18 }); else muscle(c, NAPE, { progress: k.knit(3), weak: 1 - k.heal(24), seed: 8 });
  if (n >= 12) { cuff(c, 66, 58, 8, 12, 8); cuff(c, 72, 190, -6, 11, 7); }
  stamp(c, once('head', () => sheet((s) => { jaw(s); skull(s); })));
  if (n >= 7) { plate(c, slab(SKULL.shrink(4), (x, y) => y > 7 + (x - 40) * 0.15 && x < 144), { screws: [[52, 18], [72, 32], [100, 36], [134, 34], [133, 56]], seams: [[[88, 8], [86, 50]], [[122, 14], [118, 58]]], vents: [[62, 18, 12, 2], [62, 22, 12, 2], [62, 26, 12, 2]] }); }
  if (n >= 8) plate(c, slab(JAW.shrink(4), (x, y) => x < 192 || y > 52), { screws: [[178, 8], [178, 38], [190, 66], [222, 70], [256, 70]], seams: [[[166, 24], [194, 22]], [[204, 44], [202, 84]], [[240, 44], [238, 88]]], vents: [[176, 14, 8, 2], [176, 18, 8, 2], [210, 60, 8, 2], [210, 64, 8, 2]] });
  bone(c, COLLARBONE, { round: 8, seed: 12 }); if (n >= 1) { plate(c, COLLARBONE.shrink(2), { bevel: 3, engrave: 0, screws: [[190, 263], [166, 271], [146, 280], [126, 295]], seams: [[[178, 256], [180, 276]], [[154, 266], [158, 286]]], size: 2 }); solid(c, O(212, 258, 9.4), P.titan, { round: 3 }); O(212, 258, 7).each((x, y) => c.set(x, y, INK)); }
  if (n >= 15) carbon(c, STRAP, { seed: 16 }); else muscle(c, STRAP, { progress: k.knit(2), weak: 1 - k.heal(24), seed: 5 });
  if (n < 15) vessel(c, OUTER_VEIN.points, 1.5, P.vein);
  if (n >= 16) { cuff(c, 138, 70, -28, 12, 7); cuff(c, 204, 240, -14, 10, 7); }
}
const lids = new Map();
const lid = (k) => { const key = k.step.toFixed(3); if (!lids.has(key)) { const s = sheet((c) => lidOf(c, k)), open = new Mask(FW, FH); for (let i = 0; i < s.data.length; i++) open.d[i] = s.data[i] < 0 ? 1 : 0; lids.set(key, { s, open }); if (lids.size > 6) lids.delete(lids.keys().next().value); } return lids.get(key); };

export const { draw, focus, surface } = section({
  id: 'neck', skin, sore: SORE,

  still(c, k) {
    const n = k.level, straight = done(k.step, 19, 22) / 4, deep = 1 - k.heal(23);
    stamp(c, once('behind', () => sheet((s) => { for (const m of [...RIBS, BREASTBONE]) bone(s, m, { round: 7, colors: tint(P.bone, P.armor[3], 0.2) }); for (const f of FAR) vessel(s, f.points.points, 2.4, f.colors); airway(s); bone(s, HYOID, { round: 4 }); })));
    muscle(c, CHIN, { weak: deep, seed: 14 }); for (const [i, m] of SHORT.entries()) if (n >= 9) carbon(c, m, { seed: 20 + i }); else muscle(c, m, { weak: deep, seed: 11 + i });
    if (n >= 9) carbon(c, bent(DEEP_BACK, 1), { seed: 17 }); else muscle(c, bent(DEEP_BACK, straight), { progress: k.knit(1), weak: deep, seed: 3 });
    if (n >= 10) { cuff(c, 91, 62, 6, 15, 8); cuff(c, 92, 192, -12, 14, 8); }
    if (n >= 13) carbon(c, bent(DEEP_FRONT, 1), { seed: 19 }); else muscle(c, bent(DEEP_FRONT, straight), { progress: k.knit(0), weak: deep, seed: 4 });
    if (n >= 2) for (const r of roots(24)) vessel(c, r.points, 1.1, P.nerve, 0.8); else { spine(c, k.step); for (const r of roots(k.step)) vessel(c, r.points, 1.1, P.nerve, 0.8); }
    if (n >= 14) { cuff(c, 176, 98, -12, 11, 7); cuff(c, 148, 254, 26, 11, 7); }
    vessel(c, VEIN.points, 3.2, P.vein); vessel(c, CHEEK.points, 1.7, P.blood); vessel(c, ARTERY.points, 3, P.blood);
    stamp(c, lid(k).s);
  },
  front(c, k) {
    const n = k.level, a = 1 - k.heal(5), b = 1 - k.heal(6);
    if (a > 0 || b > 0) skinLine(c, k.skin, (x, y) => (x > 180 ? (y > 112 && y < 252 ? a : 0) : x < 70 && y > 52 && y < 224 ? b : 0));
    if (n >= 21) for (const [i, [y0, y1]] of ARMOR.entries()) { const m = piece(y0, y1, n >= 24 ? 6 : 0), mid = (y0 + y1) / 2 + 8, x = [44, 54, 54, 44][i] - (n >= 24 ? 6 : 0); armor(c, m, { screws: [[x + 4, y0 + 15], [x + 1, y1 + 1]], vents: [[x - 1, mid - 3, 8, 2], [x - 1, mid + 1, 8, 2], [x - 1, mid + 5, 8, 2]] }); }
    if (n >= 17) armor(c, BASE, { screws: [[98, 246], [104, 260], [84, 262]], seams: [[[88, 232], [92, 272]]] });
  },

  moving(c, k, t) {
    const n = k.level, open = clipped(c, lid(k).open), hurt = 1 - done(k.step, 1, 22) / 22;
    if (n >= 2) livingSpine(open, k, t); else roots(k.step).forEach((r, i) => spark(open, r, t + i * 0.2, { color: P.nerve[10], k: 0.95 - 0.6 * hurt }));
    flow(open, VEIN, 1 - t, { colors: P.vein, gap: 15, size: 3, trips: 2 }); flow(open, ARTERY, t, { gap: 14, size: 3, trips: 3 }); flow(open, CHEEK, t, { gap: 13, size: 2, trips: 1 }); if (n < 15) flow(c, OUTER_VEIN, t, { colors: P.vein, gap: 14, size: 1, trips: 1 });
    if (n >= 24) { halo(c, ...CORE, 84, P.cyan[6], 0.42); for (const f of FIBERS) energy(c, f, t, { k: 0.75, pulses: 3 }); energy(c, SEAM, t, { wide: 2, pulses: 3 }); }
    if (n >= 1) gear(c, 212, 258, 7, 9, (t / 9) * TAU);
  },
  over(c, k, t) {
    const n = k.level, hit = n >= 24 ? wave(t) : 0.35 * wave(t), power = n >= 23 ? 1 : 0;
    if (n >= 17) { if (n >= 22) coolant(c, COOL, 2.6, t, { trips: 2 }); else { put(c, once('hose', () => sprite((s) => cable(s, COOL, 2.6, { ends: false })))); } }
    if (n >= 19) damper(c, ...SMALL_SHOCK, 6.6, { coils: 12, slide: 26 * hit, power, t: t + 0.3 });
    if (n >= 18) damper(c, ...BIG_SHOCK, 10.4, { coils: 10, slide: 34 * hit, power, t });
    if (n >= 23) for (const [y0, y1] of ARMOR) for (const [x, y] of edge(y0, y1, n >= 24 ? 6 : 0)) c.blend(x, y, P.cyan[8], 0.45 + 0.5 * wave((x + y) / 150 - t) ** 2);
    if (n >= 17) reactor(c, ...CORE, 25, n >= 24 ? 1 : n >= 22 ? 0.9 : 0, n >= 24 ? t * 3 : n >= 22 ? t : 0, { blades: 9 });
    if (n >= 24) shockwave(c, t);
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    for (const [i, d] of SKINNED.entries()) { if (i === 7) band(c, BELT, 4, { colors: m.colors, seed: 40, flare: 0.1 }); flesh(d, 21 + i); }
    bone(c, COLLARBONE, { round: 8, colors: m.bone }); flesh(HEADS[0], 41); flesh(HEADS[1], 42);
    const head = sheet((s) => { jaw(s); skull(s); }); stamp(c, head); flesh(CHEWER, 43);
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const i = Math.floor((step - 7) / 3), def = [bent(DEEP_FRONT, 0), bent(DEEP_BACK, 0), STRAP, NAPE][i], map = fanMap(def); return { kind: 'knit', points: [0.1, 0.5, 0.9].map((u) => map.point(u, def.tear)) }; }
    if (step <= 22) return { kind: 'move', points: SPINE.filter((v) => v.step === Math.ceil(step)).flatMap((v) => place(v.good, [[12, 0], [-28, 4]])) };
    if (step <= 24) return { kind: 'color', points: step <= 23 ? [[160, 236], [148, 262], [98, 128], [96, 168]] : [[148, 100], [184, 184], [70, 120], [60, 192]] };
    return { kind: 'power', points: [WHERE[Math.min(24, Math.ceil(step) - 24) - 1]] };
  },
});

const WHERE = [[170, 268], [125, 241], [148, 195], [154, 159], [151, 123], [144, 86], [92, 34], [206, 66], [98, 128], [91, 62], [66, 130], [66, 58], [180, 150], [176, 98], [172, 150], [204, 240], CORE, [92, 140], [182, 170], [151, 160], [54, 130], CORE, [92, 140], CORE];
const edges = new Map(); // the lit rim inside every piece of armor
const edge = (y0, y1, out) => { const key = `${y0}/${out}`; if (!edges.has(key)) { const list = []; piece(y0, y1, out).shrink(3).edge().each((x, y) => list.push([x, y])); edges.set(key, list); } return edges.get(key); };
function shockwave(c, t) { // hits come in from all sides as soft rings and are swallowed before they reach the neck
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const under = c.data[y * FW + x]; if (under >= 0) continue; const d = Math.hypot(x - 124, (y - 156) * 0.92); if (d < 60 || d > 210) continue; const w = turn(d / 34 + t); if (w > 0.5) continue; const v = (1 - w / 0.5) ** 1.6 * clamp((d - 66) / 40) * clamp((214 - d) / 70) + ((x + y) & 1 ? 0.04 : -0.04); if (v > 0.06) c.data[y * FW + x] = mix(FILM, P.cyan[7], clamp(v)); }
}

// The muscle picture, which the scan sweep starts from.
const SKINNED = [
  { a: [[72, 38], [82, 80], [84, 130], [80, 180], [64, 236]], b: [[124, 54], [130, 90], [128, 140], [114, 190], [84, 250]], strands: 6 }, // flat muscles that turn the head
  { a: [[116, 60], [120, 110], [110, 160], [92, 210], [70, 268]], b: [[142, 72], [143, 120], [137, 170], [120, 226], [98, 300]], strands: 4 }, // lifts the shoulder blade
  { a: [[138, 86], [144, 140], [138, 190], [122, 244], [100, 310]], b: [[166, 100], [168, 160], [166, 214], [152, 264], [134, 310]], strands: 4 }, // sides of the neck, down to the ribs
  { a: [[162, 110], [169, 160], [167, 212], [154, 280]], b: [[180, 120], [188, 170], [190, 216], [184, 276]], strands: 3 },
  { a: [[186, 104], [187, 140], [186, 190], [192, 254]], b: [[201, 106], [201, 146], [199, 196], [208, 250]], strands: 3 }, // front of the throat
  { a: [[158, 58], [176, 82], [200, 100]], b: [[164, 54], [184, 78], [203, 95]], tendon: 0.85, strands: 2 }, { ...CHIN },
  { a: [[52, 36], [60, 68], [64, 104], [62, 142], [54, 176], [34, 208], [4, 230], [-28, 244], [-80, 300], [-100, 380]], b: [[74, 40], [85, 72], [92, 108], [93, 146], [92, 184], [98, 224], [112, 262], [128, 310], [140, 380]], root: 0.05, strands: 14 },
  { a: [[330, 330], [262, 284], [214, 268], [170, 274], [110, 300]], b: [[330, 420], [260, 380], [214, 360], [170, 370], [120, 390]], strands: 13 }, // top of the chest
];
const HEADS = [{ a: [[146, 84], [157, 130], [161, 190], [154, 270]], b: [[164, 88], [179, 136], [187, 196], [182, 264]], tendon: 0.9, strands: 4 }, { ...STRAP }], CHEWER = { a: [[172, -30], [172, 10], [174, 40], [180, 68]], b: [[208, -30], [210, 10], [212, 44], [206, 78]], tendon: 0.93, strands: 5 };
const BELT = [[194, 106], [190, 150], [179, 196], [152, 234], [108, 256]]; // a thin strap that runs from the throat to the shoulder
