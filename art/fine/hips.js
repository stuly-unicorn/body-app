// The right hip from the front in fine detail: outer hip on the left, middle of the pelvis on the right. Same anatomy as ../hips.js, twice as fine.
// The pelvis never moves. The thigh bone starts slightly out of its socket and slides home during steps 19 to 23.
// At full power the joint is a gyro: three rings hang inside each other around the core, worked out in 3D, so whatever is nearer covers what is farther.
import { FW, FH, P, Canvas, clipped, Mask, FILM, INK, WHITE, TAU, up, B, L, O, T, join, slab, lerp, wave, mix, clamp, noise, soft, tone, turn, sheet, track, fanMap, solid, bone, cartilage, muscle, band, vessel, flow, spark, glint, rod, sphere, halo, plate, carbon, screw, cable, spring, piston, gear, reactor, coolant, energy, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

const SIDE = [[45, -20], [42, -6], [33, 10], [24, 28], [17, 48], [12, 70], [9, 92], [11, 114], [16, 136], [20, 172]];
const PUFF = { 1: [36, -6], 2: [23, 8], 3: [12, 26], 4: [5, 46], 5: [4, 68] }, LOW = { 6: [1, 94], 7: [2, 116], 8: [8, 138] };
const skin = (a, b) => B(up([...SIDE.map(([x, y], i) => { const to = PUFF[i] ?? LOW[i], k = PUFF[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; }), [180, 172], [180, -20]]));

const JOINT = [140, 174], [JX, JY] = JOINT, HEAD_R = 28, OUT = [-15, 7]; // the middle of the socket, the ball in it, and how far the ball starts out of place
const WING = B([[72, 88], [67, 76], [69, 58], [80, 38], [98, 22], [121, 13], [148, 9], [176, 11], [198, 20], [213, 34], [221, 52], [224, 76], [221, 97], [212, 111], [203, 124], [197, 138], [190, 156], [182, 178], [172, 196], [154, 208], [130, 206], [113, 192], [104, 172], [102, 152], [99, 138], [93, 128], [91, 117], [89, 107], [80, 99]]);
const BAR = B([[168, 148], [186, 155], [206, 164], [228, 171], [250, 174], [264, 172], [272, 168], [280, 173], [286, 183], [287, 206], [285, 228], [274, 233], [262, 225], [250, 212], [232, 206], [208, 205], [188, 202], [166, 194]]); // upper branch of the pubic bone with its small bump
const LOOP = B([[156, 196], [164, 216], [169, 238], [175, 256], [188, 270], [205, 274], [221, 267], [239, 257], [257, 249], [272, 241], [284, 232], [281, 216], [267, 219], [250, 230], [233, 238], [218, 242], [208, 236], [202, 222], [198, 206], [188, 192]]); // sit bone and lower branch
const SACRUM = B([[228, 46], [240, 38], [262, 35], [304, 36], [340, 36], [340, 180], [304, 176], [288, 166], [272, 148], [252, 128], [238, 112], [230, 92], [230, 70]]);
const SPINE = join(B([[254, -30], [340, -30], [340, 16], [300, 18], [262, 18], [254, 13], [258, 2], [255, -10]]), L([258, -6], [232, 0], 7, 4)), DISC = B([[256, 21], [300, 22], [340, 22], [340, 33], [300, 33], [260, 32], [252, 27]]);
const PAD = B([[287, 180], [294, 178], [304, 180], [304, 234], [294, 234], [287, 230], [289, 206]]); // soft disc where the two halves of the pelvis meet
const HOLES = [[262, 72], [267, 101], [276, 130]], SEAMS = [[[246, 86], [270, 88], [300, 89]], [[254, 116], [276, 118], [300, 119]], [[270, 146], [300, 148]]];
const THIGH = join(L([128, 180], [84, 206], 15.4, 19), B([[62, 164], [51, 172], [43, 188], [40, 208], [44, 230], [52, 250], [57, 276], [60, 312], [98, 312], [97, 282], [98, 264], [106, 256], [109, 247], [104, 236], [99, 226], [104, 214], [112, 206], [104, 176], [92, 176], [82, 171], [73, 164]]));
const BALL = O(JX, JY, HEAD_R), CUP = O(JX, JY, 37).and(join(WING, BAR, LOOP));
// Fine beams inside the bones. In the neck of the thigh bone they follow the load: from the top of the ball down to the inner side, and in arches over to the outer side.
const PRESS = [[[127, 150], [127, 178], [113, 206], [98, 236]], [[136, 147], [133, 180], [117, 208], [101, 232]], [[145, 148], [140, 182], [121, 210], [106, 220]], [[154, 152], [147, 186], [126, 208]]];
const ARCHES = [[[163, 184], [142, 164], [112, 172], [78, 192], [53, 226]], [[159, 192], [140, 174], [112, 180], [80, 204], [57, 244]], [[152, 198], [134, 185], [110, 189], [84, 216], [62, 262]], [[60, 172], [50, 196], [54, 224]], [[72, 172], [64, 198], [60, 222]], [[99, 246], [92, 222], [80, 196], [70, 178]]];
const FAN_LINES = [[[214, 62], [204, 104], [180, 134], [150, 140]], [[204, 40], [190, 92], [164, 128], [138, 138]], [[176, 20], [166, 78], [146, 124], [124, 140]], [[136, 20], [132, 78], [122, 124], [112, 146]], [[96, 34], [104, 82], [108, 122], [108, 146]], [[178, 190], [180, 224], [192, 256]], [[186, 178], [226, 186], [272, 200]], [[188, 168], [230, 178], [276, 186]], [[206, 262], [240, 246], [276, 228]]];

// The far end of each hip muscle follows the thigh bone.
const LONG = { a: [[234, -48], [221, 16], [201, 74], [173, 126], [140, 184], [116, 224], [102, 247]], b: [[280, -48], [257, 28], [229, 92], [199, 150], [160, 204], [128, 238], [106, 255]], tear: 0.42, tendon: 0.8 };
const WIDE = { a: [[66, 10], [92, 76], [112, 128], [118, 184], [100, 243]], b: [[236, 10], [210, 84], [174, 132], [141, 188], [106, 251]], tear: 0.4, tendon: 0.76, strands: 15 };
const OUTER = { a: [[71, 84], [56, 98], [44, 126], [36, 166], [38, 214], [50, 312]], b: [[80, 91], [80, 108], [74, 136], [63, 170], [56, 214], [64, 312]], tear: 0.36, tendon: 0.58, root: 0.04, strands: 5 };
const LIGAMENT = [[[97, 126], [92, 156], [88, 186], [86, 216]], [[96, 134], [106, 154], [105, 180], [99, 206]]]; // the Y-shaped ligament in front of the joint
const WIDE_AREA = WING.shrink(10).or(B([[98, 112], [198, 116], [184, 180], [142, 268], [84, 268], [98, 188]])); // leaves the crest of the pelvis bare
const INNER = [ // back to front
  { a: [[186, 244], [168, 262], [140, 290], [112, 330]], b: [[222, 262], [214, 284], [196, 306], [176, 336]], tendon: 0.95 },
  { a: [[262, 236], [240, 262], [206, 294], [176, 330]], b: [[282, 234], [272, 272], [252, 304], [238, 336]], tendon: 0.95, root: 0.08 },
  { a: [[283, 232], [282, 262], [274, 300], [268, 336]], b: [[296, 232], [298, 262], [298, 300], [298, 336]], tendon: 0.95, root: 0.1, strands: 2 },
  { a: [[214, 176], [186, 208], [150, 244], [92, 266]], b: [[256, 186], [226, 226], [178, 270], [92, 284]], tendon: 0.88, root: 0.05 },
];
const FRONT = { a: [[100, 246], [99, 272], [98, 312]], b: [[108, 244], [136, 268], [150, 312]], tendon: 1.2, root: 0.1, strands: 5 };
const FOLD = [[73, 90], [118, 116], [172, 142], [226, 162], [270, 172]]; // the fold of the groin: a thin ligament
const ARTERY = track([[306, -12], [288, 22], [262, 60], [233, 106], [208, 140], [188, 174], [172, 210], [160, 246], [152, 308]]), VEIN = track([[326, -2], [302, 34], [274, 72], [245, 113], [220, 146], [200, 178], [184, 212], [172, 248], [165, 308]]);
const BRANCH = track([[172, 210], [150, 222], [124, 226], [100, 214]]), DEEP = track([[167, 224], [150, 248], [138, 274], [132, 308]]), NERVE = track([[188, 94], [181, 105], [164, 135], [149, 169], [138, 206], [133, 246], [128, 308]]), TWIG = [[138, 206], [125, 228], [118, 262], [114, 308]];

const SORE = [
  { kind: 'heat', x: 68, y: 192, r: 42 }, { kind: 'bruise', x: 52, y: 260, rx: 26, ry: 36 }, { kind: 'heat', x: 200, y: 124, r: 42 },
  { kind: 'bruise', x: 172, y: 268, rx: 36, ry: 28 }, { kind: 'swell', x: 48, y: 96, r: 44 }, { kind: 'swell', x: 24, y: 212, r: 44 },
];

const slideAt = (k) => (k.heal(19) + k.heal(21) + k.heal(23)) / 3, liningAt = (k) => k.heal(20) * 0.52 + k.heal(22) * 0.4 + k.heal(23) * 0.08;
const offset = (k) => { const s = 1 - slideAt(k); return [Math.round(OUT[0] * s), Math.round(OUT[1] * s)]; };
const moved = new Map();
function pulled(name, def, [dx, dy]) { // the same muscle or ligament with its far end moved
  const key = `${name}/${dx},${dy}`;
  if (!moved.has(key)) { if (moved.size > 14) moved.delete(moved.keys().next().value); const go = (pts) => pts.map(([x, y], n) => { const w = (n / (pts.length - 1)) ** 2; return [x + dx * w, y + dy * w]; }); moved.set(key, def.a ? { ...def, a: go(def.a), b: go(def.b) } : go(def)); }
  return moved.get(key);
}

const keptSheets = new Map(), once = (name, drawIt) => { if (!keptSheets.has(name)) keptSheets.set(name, sheet(drawIt)); return keptSheets.get(name); };
const beams = (c, list, k = 1) => { for (const p of list) { const g = track(p); for (let i = 0; i <= g.len * 1.2; i++) { const [x, y] = g.at(i / g.len / 1.2); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[2], 0.3 * k); c.blend(x, y + 1, P.bone[12], 0.32 * k); } } } };
const shift = (c, layer, [dx, dy]) => { for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const v = layer.data[y * FW + x]; if (v >= 0) c.set(x + dx, y + dy, v); } };
// Muscle over bone is a little see-through, and very see-through right in front of the joint, like on an X-ray.
function veil(c, layer, under, { over = 0.8, joint = 0.36, free = 1, inside } = {}) {
  for (let i = 0; i < layer.data.length; i++) {
    const v = layer.data[i]; if (v < 0 || (inside && !inside.d[i])) continue; const near = clamp((Math.hypot((i % FW) + 0.5 - JX, ((i / FW) | 0) + 0.5 - JY) - 30) / 22), k = under.data[i] >= 0 ? lerp(joint, over, near * near * (3 - 2 * near)) : free;
    c.data[i] = c.data[i] < 0 || k >= 1 ? v : mix(c.data[i], v, k);
  }
}

// Carbon fiber muscle: the weave, split into round strands that run the way the fibers of the muscle ran.
function woven(c, def, seed) {
  carbon(c, def, { seed }); const map = fanMap(def), many = Math.max(3, Math.round((def.strands ?? map.wide / 7) * 0.62));
  for (const [i, [t, u, w]] of map.at) { const x = i % FW, y = (i / FW) | 0, f = turn(u * many), across = Math.sin(Math.PI * u) - 0.55 + (0.4 - u) * 0.7; if (across > 0) c.blend(x, y, P.carbon[11], 0.24 * across); else c.blend(x, y, P.carbon[0], -0.7 * across); if (w > many * 3.4 && u > 0.02 && u < 0.98) { if (f * w < many * 1.1) c.blend(x, y, P.carbon[0], 0.75); else if (f * w < many * 2.4) c.blend(x, y, P.carbon[11], 0.4); } }
}
function tidy(c) { // a torn muscle has no outline across its gap
  const edge = P.weak[0], old = c.data.slice(), full = (i) => { const v = old[i]; return v >= 0 && v !== edge && v !== P.muscle[0]; }, reach = [-2, -1, 1, 2, -FW, FW, -FW - 1, -FW + 1, FW - 1, FW + 1, -2 * FW, 2 * FW];
  for (let i = 0; i < old.length; i++) if (old[i] >= 0 && !full(i) && !reach.some((d) => full(i + d))) c.data[i] = -1;
}

const pelvis = () => once('pelvis', (c) => {
  bone(c, SPINE, { round: 14, seed: 4 }); cartilage(c, DISC, 6); bone(c, SACRUM, { round: 18, seed: 5 });
  for (const s of SEAMS) { const g = track(s); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); c.blend(x, y, P.bone[3], 0.6); c.blend(x, y + 1, P.bone[4], 0.35); c.blend(x, y - 1, P.bone[12], 0.5); } }
  for (const [x, y] of HOLES) { O(x, y + 0.6, 6, 4.6).each((i, j) => c.set(i, j, P.bone[11])); O(x, y, 5.4, 4).each((i, j) => c.set(i, j, P.bone[j < y - 1 ? 0 : 1])); }
  cartilage(c, T([[227, 44], [227, 66], [226, 92], [222, 108]], 3.2), 3); // the joint between the sacrum and the hip bone
  bone(c, LOOP, { round: 12, seed: 7 }); bone(c, BAR, { round: 13, seed: 8 }); bone(c, WING, { round: 17, seed: 9, glass: 0.24 });
  const bowl = WING.shrink(12).and(B([[90, 40], [150, 18], [206, 36], [212, 90], [184, 128], [116, 118]])); bowl.each((x, y) => c.blend(x, y, P.bone[4], 0.2 + 0.14 * soft(x, y, 18, 6))); // the shallow bowl on the inner side
  beams(c, FAN_LINES);
  for (const [i, p] of [[[222, 98], [206, 124], [196, 146], [208, 162], [236, 172], [266, 173]], [[106, 134], [120, 134], [142, 132], [164, 137], [180, 148]]].entries()) { const g = track(p); for (let n = 0; n <= g.len; n++) { const [x, y] = g.at(n / g.len); if (c.get(x, y) < 0) continue; c.blend(x, y, P.bone[12], i ? 0.5 : 0.75); c.blend(x, y + 1.4, P.bone[12], 0.35); c.blend(x + 1, y + 3, P.bone[2], i ? 0.3 : 0.45); } } // the brim of the pelvis and the roof of the socket
  CUP.each((x, y) => { const dx = (x + 0.5 - JX) / 37, dy = (y + 0.5 - JY) / 37, d = Math.hypot(dx, dy); c.set(x, y, tone(P.bone, 0.6 + 2.6 * clamp((dx * 0.52 + dy * 0.6) * d + 0.2) + (noise(x, y, 5) > 0.93 ? 1 : 0), x, y)); }); // the hollow of the socket is lit from the inside of its far wall
  cartilage(c, PAD, 5);
});
const thigh = () => once('thigh', (c) => {
  bone(c, THIGH, { round: 16, seed: 11 });
  for (const [x0, x1, y0] of [[62.5, 68, 262], [90, 95, 268]]) for (let y = y0; y < FH; y++) for (let x = x0; x <= x1; x++) c.blend(x, y, P.bone[x0 < 80 ? 12 : 9], 0.34 * clamp((y - y0) / 18)); // the thick walls of the shaft
  bone(c, BALL, { round: 26, seed: 12, glass: 0.1 }); beams(c, PRESS, 1.25); beams(c, ARCHES, 0.8);
  const g = track([[126, 194], [140, 191], [153, 180], [158, 166]]); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); c.blend(x, y, P.bone[3], 0.35); } // the old growth line in the ball
  const r = track([[88, 178], [94, 190], [98, 202]]); for (let i = 0; i <= r.len; i++) { const [x, y] = r.at(i / r.len); c.blend(x, y, P.bone[12], 0.7); c.blend(x + 1, y + 1, P.bone[3], 0.45); } // the ridge where the joint ligament holds on
});

// ---- the socket ----------------------------------------------------------------------------------

const degrees = (x, y, cx, cy) => ((Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180) / Math.PI + 360) % 360, LINED = 262, FROM = 229; // 0 right, 90 down, 180 left, 270 up. The lining runs from the upper left over the top and around to the bottom
const lined = (deg) => ((deg - FROM + 360) % 360) / LINED, onRim = (s, r = 33.5) => { const a = ((FROM + LINED * s) * Math.PI) / 180; return [JX + r * Math.cos(a), JY + r * Math.sin(a)]; };
// Rough scraps at first, then smooth cartilage that grows around the socket from the top, with the raised lip of the rim on the outside.
function lining(c, grown) {
  O(JX, JY, 38).minus(O(JX, JY, 29.6)).each((x, y) => {
    const s = lined(degrees(x, y, JX, JY)); if (s > 1) return; const dx = x + 0.5 - JX, dy = y + 0.5 - JY, d = Math.hypot(dx, dy), end = Math.min(1, s * 14, (1 - s) * 14), edge = grown - s + (soft(x, y, 4, 8) - 0.5) * 0.03;
    if (edge > 0 && grown > 0) {
      const lip = d > 34.6, q = clamp(lip ? (d - 36.3) / 1.7 : (d - 32.1) / 2.5, -1, 1), l = clamp((-(dx / d) * 0.52 - (dy / d) * 0.6) * q + 0.62 * Math.sqrt(1 - q * q)); if (end < 0.5 && d < 31.5) return;
      c.set(x, y, tone(lip ? P.tendon : P.cartilage, 2 + l * 11 + (edge < 0.03 ? 2 : 0), x, y));
    } else { const n = noise(x >> 1, y >> 1, 21) * 0.6 + noise(x, y, 22) * 0.4; if (d > 30.6 && n > 0.56) c.set(x, y, n > 0.78 ? P.torn[6] : n > 0.68 ? P.cartilage[3] : P.torn[2]); }
  });
}
const WORN = [3, 7, 2, 8, 5, 2.5, 9, 4, 8, 3, 6, 2]; // how ragged the ball is on the side that faces the socket
function wear(c, [ox, oy], healed) {
  const cx = JX + ox, cy = JY + oy; BALL.each((x0, y0) => {
    const x = x0 + ox, y = y0 + oy, a = (degrees(x, y, cx, cy) + 90) % 360, at = (a / 205) * WORN.length, i = Math.floor(at); if (i >= WORN.length) return;
    const deep = (lerp(WORN[i], WORN[(i + 1) % WORN.length], at - i) + (noise(x, y, 23) - 0.5) * 2) * (1 - healed), edge = HEAD_R - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - deep;
    if (deep > 0.8 && edge < 0) c.set(x, y, P.bone[noise(x >> 1, y >> 1, 24) > 0.8 ? 2 : 1]); else if (deep > 0.8 && edge < 2.2) c.blend(x, y, noise(x, y, 25) > 0.6 ? P.torn[4] : P.bone[3], 0.85);
    else if (healed > 0 && a / 205 < healed * 1.02 && HEAD_R - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < 2.6) c.blend(x, y, P.cartilage[a < 60 || a > 300 ? 11 : 8], 0.85);
  });
}

// ---- the machine: plates ---------------------------------------------------------------------------

const free = O(JX, JY, 41), cut = new Map(), part = (name, make) => { if (!cut.has(name)) cut.set(name, make()); return cut.get(name); };
const PIECES = {
  shaft: () => slab(THIGH.shrink(3), (x, y) => y >= 238), knob: () => slab(THIGH.shrink(3), (x, y) => y < 235 && x < 85 + (y - 170) * 0.24), neck: () => slab(THIGH.shrink(3), (x, y) => y < 235 && x > 88 + (y - 170) * 0.24).minus(O(JX, JY, 31)),
  sit: () => slab(LOOP.shrink(3).minus(free), (x, y) => x < 219 && y > 204), low: () => slab(LOOP.shrink(3).minus(BAR.grow(2)), (x) => x > 222), bar: () => slab(BAR.shrink(3).minus(free), (x) => x < 245), front: () => slab(BAR.shrink(3), (x) => x > 248),
  spine: () => SPINE.shrink(3), sacrum: () => SACRUM.shrink(3), wingOut: () => slab(WING.shrink(3).minus(free), (x, y) => x < 152 - y * 0.1), wingIn: () => slab(WING.shrink(3).minus(free), (x, y) => x > 155 - y * 0.1),
};
const piece = (name) => part(name, PIECES[name]);
const PLATES = [ // steps 25 to 32, never across a joint
  (c) => { plate(c, piece('shaft'), { screws: [[62, 246], [94, 246]], seams: [[[52, 252], [102, 252]]], vents: [[72, 243, 12, 2], [72, 247, 12, 2]] }); solid(c, L([78, 268], [78, 285], 13.6), P.titan, { round: 4 }); L([78, 268], [78, 285], 11.6).each((x, y) => c.set(x, y, P.carbon[1])); },
  (c) => { plate(c, piece('knob'), { screws: [[63, 177], [52, 200], [58, 224], [84, 222]], seams: [[[44, 212], [92, 212]]], vents: [[62, 194, 12, 2], [62, 198, 12, 2], [62, 202, 12, 2]] }); plate(c, piece('neck'), { bevel: 3, engrave: 0, size: 2, screws: [[97, 183], [105, 204]], seams: [[[114, 164], [118, 184], [112, 208]], [[106, 168], [116, 198]], [[116, 170], [104, 196]]] }); },
  (c) => ball(c),
  (c) => { plate(c, piece('sit'), { screws: [[184, 214], [183, 240], [196, 261], [212, 256]], seams: [[[172, 248], [198, 240]]], vents: [[184, 222, 9, 2], [184, 226, 9, 2], [184, 230, 9, 2]] }); plate(c, piece('low'), { bevel: 3, engrave: 0, size: 2, screws: [[230, 249], [252, 240], [272, 232]], seams: [[[242, 234], [244, 256]]] }); },
  (c) => { plate(c, piece('bar'), { screws: [[192, 176], [236, 190]], seams: [[[204, 160], [200, 208]]], vents: [[210, 183, 14, 2], [210, 187, 14, 2], [210, 191, 14, 2]] }); plate(c, piece('front'), { bevel: 4, engrave: 5, screws: [[270, 181], [276, 218]], seams: [[[256, 196], [290, 196]]], vents: [[264, 203, 12, 2], [264, 207, 12, 2]] }); },
  (c) => {
    plate(c, piece('spine'), { screws: [[266, -1], [290, 10]], seams: [[[276, -10], [276, 24]]], vents: [[281, 0, 10, 2], [281, 4, 10, 2]] });
    plate(c, piece('sacrum'), { screws: [[242, 50], [288, 46], [240, 98], [288, 156]], seams: [...SEAMS, [[248, 40], [248, 84]]], vents: [[280, 60, 12, 2], [280, 64, 12, 2], [280, 68, 12, 2]] });
    for (const [x, y] of HOLES) { solid(c, O(x, y, 8, 7), P.titan, { round: 3 }); O(x, y, 4.8, 3.9).each((i, j) => c.set(i, j, j > y + 2 ? P.armor[5] : INK)); }
  },
  (c) => plate(c, piece('wingOut'), { screws: [[78, 60], [92, 40], [112, 26], [138, 20], [100, 118], [84, 88]], seams: [[[92, 90], [120, 84], [152, 82]], [[108, 14], [118, 52], [116, 130]]], vents: [[126, 98, 10, 2], [126, 102, 10, 2], [126, 106, 10, 2], [92, 66, 10, 2], [92, 70, 10, 2]] }),
  (c) => plate(c, piece('wingIn'), { screws: [[162, 18], [188, 24], [206, 42], [213, 72], [206, 100], [180, 142]], seams: [[[146, 82], [184, 84], [222, 80]], [[186, 14], [184, 52], [190, 130]]], vents: [[160, 98, 12, 2], [160, 102, 12, 2], [160, 106, 12, 2], [196, 58, 10, 2], [196, 62, 10, 2]] }),
];
const RACE = 14; // rolling balls between the ball of the joint and its socket
function ball(c) { // a polished ball in a bearing race
  O(JX, JY, 37).minus(O(JX, JY, 27)).each((x, y) => { const dx = x + 0.5 - JX, dy = y + 0.5 - JY, d = Math.hypot(dx, dy), l = (dx * 0.52 + dy * 0.6) / d; c.set(x, y, d > 35.4 ? tone(P.titan, 7 - l * 5, x, y) : d < 28.6 ? tone(P.titan, 7 - l * 5, x, y) : tone(P.armor, 1.6 + l * 1.6, x, y)); });
  solid(c, O(JX, JY, 27), P.titan, { round: 25, grain: 0.3 });
  for (const p of [[[114, 168], [126, 160], [146, 158], [165, 165]], [[116, 186], [132, 180], [150, 180], [165, 184]], [[128, 151], [124, 172], [130, 198]], [[148, 149], [152, 172], [148, 199]]]) { const g = track(p); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); c.blend(x, y, P.titan[1], 0.75); c.blend(x + 1, y + 1, P.titan[12], 0.5); } }
  O(132, 160, 5, 3).each((x, y) => c.blend(x, y, WHITE, 0.55)); for (const [x, y] of [[138, 169], [120, 176], [158, 174], [139, 190]]) screw(c, x, y, 2);
}

const CLAMPS = [[104, 31, 113, 66], [153, 19, 154, 58], [199, 33, 185, 68]]; // steel jaws on the crest: where they are bolted, and where they hold the muscle
const across = ([x, y], angle, half) => [[x - Math.cos(angle) * half, y - Math.sin(angle) * half], [x + Math.cos(angle) * half, y + Math.sin(angle) * half]];
function strap(c, at, angle, half, r = 6, size = 2.6) { const [a, b] = across(at, angle, half); plate(c, L(a, b, r), { bevel: 3, engrave: 0, size, screws: [a, b] }); }

// ---- the machine: a gyro joint, worked out in 3D ----------------------------------------------------------------

const CORE_R = 20, WALL = 62.4, HOLD = 78; // the core, the inside of the cup, and where the pins of the outer ring sit
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const spin = (v, axis, a) => { const s = cross(axis, v), d = dot(axis, v) * (1 - Math.cos(a)); return v.map((k, i) => k * Math.cos(a) + s[i] * Math.sin(a) + axis[i] * d); };
const LIGHT = unit([-0.55, -0.6, 0.62]), LEAN = 0.52, DIR = -1.13, AXIS = [Math.cos(DIR) * Math.cos(LEAN), Math.sin(DIR) * Math.cos(LEAN), Math.sin(LEAN)], FLAT = unit(cross(AXIS, [0, 0, 1])); // x to the right, y down, z toward us
// From the outside in: size, look, and the angle to the ring around it in whole turns, at rest and during the loop. The big ring makes half a turn per loop and then
// looks the same again, but the pins of the next one have changed sides by then. So the second ring swings with half a wave, which keeps its motion free of a seam.
const RINGS = [
  { R: 60.4, w: 9.6, h: 6, colors: P.titan, knob: P.armor, rest: 0.867, at: (t) => 0.817 + t / 2 },
  { R: 46.2, w: 8.4, h: 5.4, colors: P.armor, knob: P.titan, rest: 0.223, at: (t) => 0.3 * Math.sin(Math.PI * t + 0.5) },
  { R: 32.8, w: 6.6, h: 4.6, colors: P.titan, knob: P.armor, rest: 0.041, at: (t) => t - 0.059 },
];
function pose(count, t, sway = 0) { // where every ring stands. Each one turns on pins held by the ring around it. t = null: at rest, only rocking by sway
  let pin = AXIS, face = FLAT;
  return RINGS.slice(0, count).map((r, i) => {
    face = spin(face, pin, (t === null ? r.rest + sway * (i % 2 ? -1.4 : 1) : r.at(t)) * TAU);
    const next = cross(face, pin), out = { ...r, face, pin, next, from: i ? RINGS[i - 1].R - RINGS[i - 1].w : HOLD + 4 }; pin = next; return out;
  });
}
const REACH = HOLD, SIDE_N = REACH * 2 + 3, near = new Float32Array(SIDE_N * SIDE_N), look = new Int32Array(SIDE_N * SIDE_N);
// Looks straight into the picture through every pixel and keeps whatever is nearest. lit 0..1: how strongly the core shines on the rings.
function gyro(rings, lit) {
  near.fill(-999); look.fill(-1); const [lx, ly, lz] = LIGHT;
  for (let j = 1; j < SIDE_N - 1; j++) for (let i = 1; i < SIDE_N - 1; i++) {
    const px = i - REACH - 0.5, py = j - REACH - 0.5, d2 = px * px + py * py; if (d2 > REACH * REACH) continue;
    let z = -999, kind = -1, r = null, s = 0, bar = null, rad = 0;
    for (let k = 0; k < rings.length; k++) {
      const g = rings[k], n = g.face, q = px * n[0] + py * n[1], in0 = g.R - g.w, a = 1 - n[2] * n[2];
      if (Math.abs(n[2]) > 0.02) { const s0 = n[2] > 0 ? g.h : -g.h, z0 = (s0 - q) / n[2], r2 = d2 + z0 * z0 - s0 * s0; if (z0 > z && r2 <= g.R * g.R && r2 >= in0 * in0) { z = z0; kind = 0; r = g; s = s0; rad = Math.sqrt(r2); } }
      if (a > 0.0004) { const e = q * n[2], base = e * e - a * (d2 - q * q); for (let w = 0; w < 2; w++) { const R = w ? in0 : g.R, f = base + a * R * R; if (f < 0) continue; const z0 = (e + (w ? -1 : 1) * Math.sqrt(f)) / a, s0 = q + z0 * n[2]; if (z0 > z && Math.abs(s0) <= g.h) { z = z0; kind = 1 + w; r = g; s = s0; rad = R; } } }
      for (let w = 0; w < (k === 2 ? 3 : 2); w++) { // the pins that hold this ring in the one around it, a knob where they go through, and the pins of the core
        const b = w === 2 ? g.next : g.pin, R = w === 1 ? 6.4 : 3.6, lo = w === 2 ? CORE_R - 4 : w ? in0 - 1.4 : g.R - 1, hi = w === 2 ? in0 + 1 : w ? g.R + 2 : g.from + 1, qb = px * b[0] + py * b[1], ab = 1 - b[2] * b[2], e = qb * b[2], f = e * e - ab * (d2 - qb * qb - R * R); if (f < 0 || ab < 0.01) continue;
        const z0 = (e + Math.sqrt(f)) / ab, s0 = qb + z0 * b[2]; if (z0 > z && Math.abs(s0) >= lo && Math.abs(s0) <= hi) { z = z0; kind = w === 1 ? 4 : 3; r = g; s = s0; bar = b; rad = R; }
      }
    }
    if (kind < 0) continue;
    const n = kind > 2 ? bar : r.face, ox = (px - n[0] * s) / rad, oy = (py - n[1] * s) / rad, oz = (z - n[2] * s) / rad, x = i + JX - REACH - 1, y = j + JY - REACH - 1; let nx = ox, ny = oy, nz = oz, v = 0, colors = kind === 3 ? P.chrome : kind === 4 ? r.knob : r.colors, glow = 0;
    if (kind === 0) {
      const u = (rad - r.R + r.w) / r.w, up1 = n[2] > 0 ? 1 : -1, tilt = u > 0.84 ? 1 : u < 0.16 ? -1 : 0, l = tilt ? Math.SQRT1_2 : 1; nx = (n[0] * up1 + ox * tilt) * l; ny = (n[1] * up1 + oy * tilt) * l; nz = (n[2] * up1 + oz * tilt) * l;
      const arc = Math.atan2(ox * r.next[0] + oy * r.next[1] + oz * r.next[2], ox * r.pin[0] + oy * r.pin[1] + oz * r.pin[2]) / TAU, step = (turn(arc * 8 + 0.5) - 0.5) * (TAU / 8) * rad, off = rad - r.R + r.w / 2, dBolt = Math.hypot(step, off);
      if (dBolt < 2.6) v = dBolt > 1.7 ? -5 : 1.6 - off * 0.8; else if (Math.abs(u - 0.5) < 0.09) { glow = lit; v = -3.6; } else if (u > 0.68 && u < 0.84 && Math.abs(turn(arc * 72) - 0.5) < 0.17) v = -2.8; // bolts, a channel for the light, and a fine scale
    } else if (kind === 1) { const q = Math.abs(s) / r.h; if (q > 0.76) { const w = Math.sign(s) * Math.SQRT1_2; nx = ox * Math.SQRT1_2 + n[0] * w; ny = oy * Math.SQRT1_2 + n[1] * w; nz = oz * Math.SQRT1_2 + n[2] * w; } else if (q < 0.2) { glow = lit; v = -3.4; } else if (q > 0.6) v = -2; }
    else if (kind === 2) { nx = -ox; ny = -oy; nz = -oz; const q = Math.abs(s) / r.h; if (q < 0.5) { glow = lit; v = -3; } else if (q < 0.66) v = -2.4; }
    else if (kind === 3) v = Math.floor(Math.abs(s)) % 4 === 0 ? -1.6 : 0; else v = Math.floor(Math.abs(s) * 0.7) % 3 === 0 ? -2.4 : 0;
    let color = tone(colors, 0.5 + clamp((nx * lx + ny * ly + nz * lz) * 0.74 + 0.25) * 10.2 + v, x, y);
    if (lit) { const far = Math.sqrt(d2 + z * z) || 1, face = -(nx * px + ny * py + nz * z) / far; if (face > 0) color = mix(color, P.cyan[8], Math.min(0.55, face * lit * 0.55 * (1.15 - far / 85))); if (glow) color = mix(color, P.cyan[kind === 2 ? 10 : 9], 0.85 * glow); }
    near[j * SIDE_N + i] = z; look[j * SIDE_N + i] = color;
  }
}
function drawGyro(c, front) { // dark outlines wherever something nearer ends, then the rings themselves. front: only what passes in front of the core
  for (let j = 1; j < SIDE_N - 1; j++) for (let i = 1; i < SIDE_N - 1; i++) {
    const at = j * SIDE_N + i, z = near[at], x = i + JX - REACH - 1, y = j + JY - REACH - 1; if (x < 0 || y < 0 || x >= FW || y >= FH) continue;
    const e = Math.max(near[at + 1], near[at - 1], near[at + SIDE_N], near[at - SIDE_N]);
    if (e > z + 4.4) { if (!front || e > 0) c.data[y * FW + x] = INK; } else if (look[at] >= 0 && (!front || z > 0)) c.data[y * FW + x] = look[at];
  }
}

// ---- the machine: cup, brackets and lines ----------------------------------------------------------------------------

const polar = (r, a) => [JX + r * Math.cos((a * Math.PI) / 180), JY + r * Math.sin((a * Math.PI) / 180)];
const sector = (r0, r1, a0, a1) => { const m = new Mask(FW, FH); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = x + 0.5 - JX, dy = y + 0.5 - JY, d = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI; if (d >= r0 && d <= r1 && a >= a0 && a <= a1) m.d[y * FW + x] = 1; } return m; };
const YOKES = [{ pin: -65, from: -124, to: -30, bolts: [-116, -46, -36] }, { pin: 115, from: 98, to: 166, bolts: [103, 162] }];
// Power lines from the cup: three to the jaws on the crest, one along each branch of the pelvis, one down the thigh bone.
const LINES = [[[100, 104], [88, 78], [84, 52]], [[128, 92], [128, 58], [131, 21]], [[166, 92], [176, 60], [177, 21]], [[220, 186], [240, 190], [262, 192], [278, 202]], [[196, 230], [196, 250], [212, 258], [244, 246], [274, 230]], [[96, 232], [98, 254], [96, 280], [96, 310]]], PATHS = LINES.map((l) => track(track(l).points.filter(([x, y]) => { const d = Math.hypot(x - JX, y - JY), a = (Math.atan2(y - JY, x - JX) * 180) / Math.PI; return d > ((a > -126 && a < -28) || (a > 96 && a < 168) ? 95 : 79); }))); // the light starts where the cable leaves the brackets
const BALLS = 28, LANE = 69.8; // the rolling balls of the cup
function cup(c, k) {
  const n = k.level, lit = n >= 24 ? 1 : n >= 23 ? 0.62 : 0;
  O(JX, JY, 79.4).each((x, y) => c.blend(x, y, INK, 0.6));
  O(JX, JY, 77.6).each((x, y) => {
    const dx = x + 0.5 - JX, dy = y + 0.5 - JY, d = Math.hypot(dx, dy), l = (dx * 0.52 + dy * 0.6) / (d || 1), a = Math.atan2(dy, dx) / TAU; let color;
    if (d > WALL) { const q = d > 74.4 ? (d - 76) / 1.6 : d < 65.2 ? (d - 63.8) / 1.4 : 9; color = q < 9 ? tone(P.titan, 0.8 + clamp(-l * q + 0.62 * Math.sqrt(Math.max(0, 1 - q * q)) + 0.12) * 11, x, y) : tone(P.armor, 1.2 + clamp(l) * 2.4, x, y); if (n >= 24) color = mix(color, P.cyan[q < 9 ? 9 : 5], q < 9 ? 0.6 * (1 - q * q) : 0.4); } // two polished rails with the rolling balls between them, lit at full power
    else { // the inside of the cup, lit on its far wall: steps, ribs and slots
      const depth = 1 - d / WALL, rib = turn(a * 24), step = Math.floor(d / 9), at = d - step * 9; let v = 1.3 + clamp(l * (0.35 + d / WALL) + 0.24) * 5; if (at < 1) v -= 1.5; else if (at < 2) v += 1.2; if (d > 28 && d < 60) { if (rib < 0.07) v += 1.5; else if (rib < 0.14) v -= 1.4; if (step === 5 && rib > 0.34 && rib < 0.8) v = 0.2; }
      color = tone(P.armor, v, x, y); if (lit) color = mix(color, P.cyan[4 + Math.round(depth * 3)], lit * (0.1 + depth * depth * 0.8));
    }
    c.set(x, y, color);
  });
  if (n < 21) { for (const a of [35, 155, 275]) { const [p, q] = [polar(16, a), polar(WALL - 1, a)]; rod(c, p, q, 4.4, P.titan); rod(c, polar(26, a), polar(52, a), 1.4, P.armor, { outline: false }); screw(c, ...polar(WALL - 6, a), 2.4); } } // three struts carry the core until the last ring takes hold of it
}
function brackets(c) {
  for (const { pin, from, to, bolts } of YOKES) {
    plate(c, sector(75, 93, from, to), { colors: P.armor, bevel: 5, engrave: 0, size: 2.6, screws: bolts.map((a) => polar(84, a)), seams: [pin - 14, pin + 14].map((a) => [polar(76, a), polar(92, a)]), seed: 21 });
    const at = polar(HOLD + 5, pin); solid(c, O(...at, 14), P.titan, { round: 5 }); O(...at, 11).each((x, y) => c.set(x, y, P.carbon[1]));
  }
  for (const [dir, pin] of [[-1, -65], [1, 115]]) { // an electric motor on each bracket: housing, copper windings, cooling ribs
    const at = (deg) => polar(84.5, pin + dir * deg); solid(c, T([at(16), at(24), at(33), at(41)], 8.6), P.titan, { round: 8 }); solid(c, T([at(22), at(27), at(32)], 7), P.copper, { round: 6, outline: false });
    for (let d = 20; d <= 34; d += 1.7) { const [p, q] = [polar(77.6, pin + dir * d), polar(91.4, pin + dir * d)]; rod(c, p, q, d < 21 || d > 33 ? 1.7 : 0.5, d < 21 || d > 33 ? P.titan : P.carbon, { outline: false }); }
    screw(c, ...at(40), 2.6);
  }
  for (const [a, b] of [[[96, 84], [92, 66]], [[206, 116], [213, 100]], [[62, 208], [58, 230]], [[98, 238], [84, 246]]]) plate(c, L(a, b, 6.4), { bevel: 3, engrave: 0, size: 2.4, screws: [a, b] }); // feet that grip the bones
}

// ---- power ------------------------------------------------------------------------------------------

const covered = join(WIDE_AREA, fanMap(LONG).mask, fanMap(OUTER).mask).grow(2), rims = new Map(), rimOf = (name) => { if (!rims.has(name)) { const list = []; piece(name).minus(O(JX, JY, 94)).shrink(6).edge().each((x, y) => { if (x > 1 && y > 1 && x < FW - 2 && y < FH - 2 && !covered.has(x, y)) list.push([x, y, away(x, y)]); }); rims.set(name, list); } return rims.get(name); };
const away = (x, y) => Math.hypot(x - JX, y - JY) / 78; let fibers = null; const STRAPS = [...CLAMPS.map(([x, y]) => [x, y, 17]), [112, 238, 17], [230, 21, 13], [246, 26, 14], [74, 90, 15], [47, 236, 13], [56, 286, 13]];
function strandLights() { // points along the strands of the carbon muscles
  if (fibers) return fibers; fibers = [];
  for (const [def, many, hidden] of [[WIDE, 9, WIDE_AREA.map((i) => !WIDE_AREA.d[i] || fanMap(LONG).mask.d[i])], [LONG, 4], [OUTER, 3], [INNER[1], 4, LOOP.or(BAR)]]) { const map = fanMap(def), n = Math.ceil(map.len); for (let i = 1; i < many; i++) for (let k = 0; k <= n; k++) { const [x, y] = map.point(i / many, k / n).map(Math.round); if (!hidden?.has(x, y) && !STRAPS.some(([a, b, d]) => Math.hypot(x - a, y - b) < d)) fibers.push([x, y, away(x, y)]); } }
  return fibers;
}
const rolling = (c, r, many, size, t, trips, colors, k = 1) => { for (let i = 0; i < many; i++) { const a = ((i + t * trips) / many) * TAU; sphere(c, JX + Math.cos(a) * r, JY + Math.sin(a) * r, size, colors, k); } };
const middle = (def, at) => [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => fanMap(def).point(u, at));
const SPOTS = { // where each titanium step happens
  1: [[78, 268], [78, 246]], 2: [[64, 196], [104, 192]], 3: [JOINT], 4: [[188, 236], [244, 246]], 5: [[216, 186], [268, 200]], 6: [[270, 60], [280, 116], [280, 4]], 7: [[84, 60], [118, 60]], 8: [[186, 40], [206, 90]],
  9: middle(WIDE, 0.35), 10: CLAMPS.map(([x, y]) => [x, y]), 11: middle(LONG, 0.4), 12: [[112, 238], [240, 24]], 13: [[60, 130], [48, 180]], 14: [[74, 92], [54, 276]], 15: [[96, 130], [90, 180], [86, 214]], 16: [[150, 280], [230, 284], [118, 290]],
  17: [JOINT], 18: YOKES.map((y) => polar(HOLD + 5, y.pin)), 19: [polar(57, -150), polar(57, 30)], 20: [polar(42, -100), polar(42, 80)], 21: [polar(29, -40), polar(29, 140)], 22: LINES.map((l) => l[1]), 23: [JOINT], 24: [JOINT, polar(57, -150), polar(57, 30)],
};

export const { draw, focus, surface } = section({
  id: 'hips', skin, sore: SORE, hot: (x, y) => x < 140 && y < 284,

  still(c, k) {
    const on = (n) => k.level >= n, at = offset(k), w = { weak: k.weak }, fiber = (n, def, look, seed) => sheet((s) => { if (on(n)) woven(s, def, seed); else { muscle(s, def, { ...w, ...look, seed }); if (look.progress < 3) tidy(s); } });
    for (const [i, def] of [...INNER.slice(0, 3), FRONT, INNER[3]].entries()) { if (on(16)) woven(c, def, 30 + i); else muscle(c, def, { ...w, seed: 30 + i }); }
    // Bones: the pelvis with its socket, then the thigh bone with its ball.
    const bones = new Canvas(FW, FH); shift(bones, pelvis(), [0, 0]); lining(bones, liningAt(k)); shift(bones, thigh(), at); wear(bones, at, liningAt(k));
    PLATES.forEach((put, i) => { if (on(i + 1)) put(bones); });
    for (let i = 0; i < bones.data.length; i++) if (bones.data[i] >= 0) c.data[i] = bones.data[i];
    // The joint ligament, then the three hip muscles in front of it.
    [1, 0].forEach((i) => { const p = LIGAMENT[i]; if (on(15)) cable(c, p, i ? 3.2 : 3.8); else band(c, pulled(`y${i}`, p, at), i ? 3.6 : 4.6, { progress: k.knit(3), seed: 4 + i, flare: 0.5 }); });
    veil(c, fiber(9, pulled('wide', WIDE, at), { progress: k.knit(1) }, 2), bones, { inside: WIDE_AREA, over: on(9) ? 0.9 : on(7) ? 0.64 : 0.8, joint: on(3) ? 0.16 : 0.22 });
    veil(c, fiber(13, pulled('outer', OUTER, at), { progress: k.knit(2) }, 3), bones, { over: 0.9, joint: 0.9 });
    if (on(10)) for (const [x, y] of CLAMPS) strap(c, [x, y], Math.atan2(y - 110, x - 150) + Math.PI / 2, 9, 7);
    vessel(c, [[216, 58], [198, 84], [181, 105]], 1.5, P.nerve, 0.9);
    veil(c, fiber(11, pulled('long', LONG, at), { progress: k.knit(0) }, 1), bones, { over: 0.94, joint: on(3) ? 0.22 : 0.28 });
    if (on(12)) { strap(c, [112, 238], 0.5, 11, 6.4); strap(c, [240, 24], 0.32, 17, 7); }
    if (on(14)) { strap(c, [74, 90], 0.72, 9, 7); strap(c, [47, 236], 0.04, 7, 5.4, 2); strap(c, [56, 286], 0.02, 7, 5.4, 2); }
    // In front of everything: the fold of the groin, vein, artery and nerve.
    if (!on(17)) { const s = sheet((q) => band(q, FOLD, 1.8, { seed: 12, flare: 0.5 })); for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) c.data[i] = mix(c.data[i], s.data[i], 0.85); }
    vessel(c, VEIN.points, 3, P.vein); vessel(c, BRANCH.points, 1.2, P.blood, 0.85); vessel(c, DEEP.points, 1.7, P.blood); vessel(c, ARTERY.points, 2.6, P.blood); vessel(c, TWIG, 0.9, P.nerve, 0.8); vessel(c, NERVE.points, 1.5, P.nerve, 0.9);
    if (on(23)) halo(clipped(c, k.skin), JX, JY, on(24) ? 168 : 116, P.cyan[on(24) ? 8 : 6], on(24) ? 0.5 : 0.32); // the glow of the core
  },
  front(c, k) {
    if (k.level < 17) return; if (k.level >= 22) for (const l of LINES) cable(c, l, 3.4, { ends: false, colors: P.armor });
    cup(c, k); if (k.level >= 18) brackets(c); if (k.level >= 22) for (const l of LINES) { const e = l.at(-1); solid(c, O(...e, 5), P.titan, { round: 3 }); screw(c, ...e, 2.4); }
  },

  moving(c, k, t) {
    const on = (n) => k.level >= n, puff = Math.max(1 - k.heal(5), 1 - k.heal(6));
    if (on(23)) coolant(c, VEIN.points, 3, 1 - t, { trips: 2 }); else flow(c, VEIN, 1 - t, { colors: P.vein, gap: 17, size: 2, trips: 2, k: 0.7 }); flow(c, ARTERY, t, { gap: 15, size: 2, trips: 3 }); flow(c, DEEP, t, { gap: 15, trips: 2, k: 0.8 }); if (!on(3)) flow(c, BRANCH, t, { gap: 14, trips: 1, k: 0.8 });
    spark(c, NERVE, t, { color: P.nerve[9], k: 0.85 - puff * 0.4 });
    if (k.step > 18 && k.step < 24 && !on(1)) { const g = liningAt(k); for (let i = 0; i < 4; i++) { const s = clamp(g - 0.02 - i * 0.045 + 0.025 * Math.sin(t * TAU + i * 1.7), 0.01, 0.99), [x, y] = onRim(s, 33 + 1.6 * Math.sin(t * TAU + i * 2.2)); sphere(c, x, y, 2.9, P.cartilage); c.blend(x, y, P.armor[8], 0.8); } } // cells that lay down new cartilage
    if (k.step >= 24 && !on(3)) glint(c, [onRim(0.02), onRim(0.2), onRim(0.4), onRim(0.6), onRim(0.8), onRim(0.98)], wave(t), P.cartilage[11]);
    if (on(24)) { // light runs outward from the core through every plate, and through the strands of the carbon muscles
      for (const name of Object.keys(PIECES)) for (const [x, y, d] of rimOf(name)) c.blend(x, y, P.cyan[9], 0.35 + 0.6 * wave(d - t) ** 2);
      for (const [x, y, d] of strandLights()) { const v = wave(d - t) ** 2; c.blend(x, y, P.cyan[8 + Math.round(v * 2)], 0.2 + 0.6 * v); c.blend(x + 1, y, P.cyan[7], 0.3 * v); }
    }
    if (on(1)) { gear(c, 78, 268, 10.4, 10, (t * 2 / 10) * TAU, { hub: true }); gear(c, 78, 286, 8.4, 8, (-t * 2 / 8) * TAU + 0.3, { hub: true }); } // two gears in the shaft
    if (on(3) && !on(17)) rolling(c, 32, RACE, 3, t, 2, P.chrome, 0.9);
    if (on(10)) CLAMPS.forEach(([x, y, a, b], i) => piston(c, [x, y], [a, b], { r: 5, out: wave(t + i / 3) }));
    if (on(14)) { const s = wave(t); spring(c, [47, 242], [56 - s * 0.6, 280 - s * 3], { r: 7, coils: 6, wire: 1.7 }); }
    if (on(15) && !on(17)) LIGAMENT.forEach((p, i) => glint(c, p, t + i * 0.5, P.cyan[9]));
  },
  over(c, k, t) {
    const n = k.level; if (n < 17) return; const go = n >= 24, lit = go ? 1 : n >= 23 ? 0.6 : 0;
    if (lit) for (const p of PATHS) energy(c, p, t, { wide: go ? 2 : 1, pulses: 2, k: go ? 1 : 0.75 });
    rolling(c, LANE, BALLS, 4.1, t, go ? 4 : 2, go ? P.cyan : P.titan);
    if (n >= 18) brackets2(c, t, n);
    if (go) { for (const [x, y] of outline(k.skin)) c.blend(x, y, P.cyan[9], 0.35 + 0.6 * wave(y / 150 - t) ** 2); sweep(c, t); trails(c, t); }
    const count = Math.max(0, Math.min(3, n - 18)); if (count) gyro(pose(count, go ? t : null, (n >= 23 ? 0.035 : 0.014) * Math.sin(t * TAU)), lit);
    if (count) drawGyro(c, false);
    reactor(c, JX, JY, CORE_R, lit, lit ? t : 0);
    if (go) { halo(c, JX, JY, 40, P.cyan[10], 0.55); halo(c, JX, JY, 15, WHITE, 0.95 + 0.05 * wave(t)); } // the core burns white
    if (count) drawGyro(c, true);
  },

  muscles(c, m) { const flesh = (def, seed, colors = m.colors) => muscle(c, def, { colors, cord: m.cord, seed }); skinned(c, m, flesh); },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const i = Math.floor((step - 7) / 3); return { kind: 'knit', points: i === 0 ? middle(LONG, 0.42) : i === 1 ? middle(WIDE, 0.4) : i === 2 ? middle(OUTER, 0.36) : LIGAMENT[0] }; }
    if (step <= 23) return { kind: 'move', points: [onRim(clamp((step - 18.5) / 5)), JOINT, [76, 206]] };
    if (step <= 24) return { kind: 'color', points: [middle(LONG, 0.3)[2], middle(WIDE, 0.3)[2], middle(OUTER, 0.3)[2], [220, 270]] };
    return { kind: 'power', points: SPOTS[Math.ceil(step) - 24] };
  },
});

// The afterglow of the two big rings: where they were a moment ago.
function trails(c, t) {
  [0.26, 0.42].forEach((k, i) => { gyro(pose(2, t - (2 - i) * 0.022), 1); for (let n = 0; n < look.length; n++) if (look[n] >= 0) c.blend((n % SIDE_N) + JX - REACH - 1, ((n / SIDE_N) | 0) + JY - REACH - 1, mix(look[n], P.cyan[7], 0.6), k); });
}
let edge = null; const outline = (m) => { if (!edge) { edge = []; m.edge().each((x, y) => { if (x < FW - 1 && y < FH - 1) edge.push([x, y], [x + 1, y]); }); } return edge; };
let wall = null; // six soft beams from the core sweep around the wall of the cup
function sweep(c, t) {
  if (!wall) { wall = []; O(JX, JY, WALL - 0.6).each((x, y) => { const dx = x + 0.5 - JX, dy = y + 0.5 - JY; wall.push(x, y, (Math.atan2(dy, dx) / TAU) * 6, 1 - Math.hypot(dx, dy) / WALL); }); }
  for (let i = 0; i < wall.length; i += 4) { const v = wave(wall[i + 2] + wall[i + 3] * 0.7 - t) ** 2; c.blend(wall[i], wall[i + 1], P.cyan[8], 0.1 + 0.3 * wall[i + 3] + v * (0.16 + 0.34 * wall[i + 3])); }
}
function brackets2(c, t, n) { // the motor at each pin of the outer ring
  YOKES.forEach(({ pin }, i) => { const [x, y] = polar(HOLD + 5, pin), a = n >= 24 ? (t * 6 / 12) * TAU : (n >= 19 ? 0.2 : 0.35) * Math.sin(t * TAU); gear(c, x, y, 10.4, 12, i ? -a : a); gear(c, ...polar(HOLD + 5.5, pin + (i ? 12.6 : -12.6)), 8, 9, (i ? a : -a) * 12 / 9 + 0.35, { colors: P.armor }); });
}

// The muscle picture, which the scan sweep starts from.
function skinned(c, m, flesh) {
  const deep = m.colors.map((v) => mix(v, FILM, 0.38));
  flesh({ a: [[104, -40], [112, 10], [150, 90], [236, 162]], b: [[360, -40], [350, 40], [336, 110], [300, 172]], tendon: 1.2, strands: 16 }, 41, deep); // the belly wall behind
  flesh({ a: [[92, 26], [64, 56], [46, 112], [40, 176]], b: [[126, 6], [108, 60], [88, 120], [64, 184]], tendon: 0.9 }, 42); // the side of the hip
  solid(c, WING.minus(WING.shrink(10)).and(B([[56, 108], [56, 40], [110, 0], [190, 0], [230, 30], [204, 40], [150, 26], [108, 38], [88, 64], [94, 108]])), m.bone, { round: 6 });
  const wide = sheet((s) => muscle(s, WIDE, { colors: m.colors, cord: m.cord, seed: 43 })), ends = WIDE_AREA.edge(); WIDE_AREA.each((x, y) => { const v = wide.data[y * FW + x]; if (v >= 0) c.set(x, y, ends.has(x, y) ? m.colors[0] : v); });
  flesh(LONG, 44); for (const i of [0, 1, 2, 3]) flesh(INNER[i], 45 + i);
  bone(c, slab(BAR, (x, y) => x > 236 + (y - 160) * 0.22), { round: 11, colors: m.bone, seed: 8, glass: 0 }); cartilage(c, PAD, 5);
  flesh({ a: [[96, 124], [84, 160], [74, 220], [76, 320]], b: [[104, 126], [122, 176], [138, 236], [144, 320]], tendon: 1.2, root: 0.06 }, 50); // the straight thigh muscle
  flesh(OUTER, 51);
  flesh({ a: [[73, 86], [104, 140], [146, 224], [176, 320]], b: [[82, 88], [124, 138], [172, 220], [208, 320]], tendon: 1.2, root: 0.04 }, 52); // the tailor's muscle runs across the thigh
  band(c, FOLD, 2.4, { colors: m.cord, seed: 53, flare: 0.4 });
}
