// Titanium for the biceps: hydraulic arms. Two rams work the elbow, fed by a pump on the upper arm bone.
import { Canvas, Mask, curve, line, mix } from './pixel.js';
import { W, H, C, B, O, band, bone, muscle, strap, fan, layer, skinFill, skinEdge } from './tissue.js';
import { M, poly, put, ring, tubeAlong, glowLine, tint, bolt, once } from './kit.js';
import { CARBON, plate, carbon, reactor, slab, slice, weave, cable, anchor, wave } from './metal.js';
import { shapes as S } from './biceps.js';

const SKIN = S.skin(), SUNK = CARBON.map((v) => mix(v, C.flesh, 0.38)), POSES = 18, CURL = 0.18; // CURL = how far the elbow bends, in radians

// ---- the bending elbow: everything from the elbow up turns around HINGE -------------------

const HINGE = [107.7, 113];
const turnBy = (a) => { const u = Math.cos(a), v = Math.sin(a); return ([x, y]) => [HINGE[0] + (x - HINGE[0]) * u + (y - HINGE[1]) * v, HINGE[1] + (y - HINGE[1]) * u - (x - HINGE[0]) * v]; };
function pose(k) { // k = 0 (as in the healed picture) to POSES (fully curled)
  const a = (CURL * k) / POSES, P = turnBy(a), back = turnBy(-a);
  const mask = (m) => { // turns a shape, looking only where it can end up
    if (!k) return m;
    const out = new Mask(W, H); let x0 = W, x1 = 0, y0 = H, y1 = 0;
    m.each((x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const far = [[x0, y0], [x1 + 1, y0], [x0, y1 + 1], [x1 + 1, y1 + 1]].map(P), low = (i) => Math.max(0, Math.floor(Math.min(...far.map((p) => p[i])))), high = (i, end) => Math.min(end, Math.ceil(Math.max(...far.map((p) => p[i]))));
    for (let y = low(1); y < high(1, H); y++) for (let x = low(0); x < high(0, W); x++) { const [u, v] = back([x + 0.5, y + 0.5]); if (m.has(Math.floor(u), Math.floor(v))) out.add(x, y); }
    return out;
  };
  const skin = k ? slab(SKIN, (x, y) => x < 106).minus(slab(SKIN, (x, y) => x > 87 && y < 84)).or(mask(slab(SKIN, (x, y) => (y < 90 ? x > 84 : x > 103)))).grow(2).shrink(2) : SKIN;
  return { P, mask, skin, all: (pts) => pts.map(P), REACH: k ? { ...S.REACH, a: S.REACH.a.map(P), b: S.REACH.b.map(P) } : S.REACH };
}

// ---- levels 1 to 16: plates, carbon fiber and cables ----------------------------------------

const keep = (c, name, drawIt) => c.draw(layer(`titanium-biceps-${name}`, drawIt), 0, 0);
function base(c, n, p) {
  const { P, mask, skin } = p, turn = (list) => list.map(P);
  skinFill(c, skin);
  const deep = C.muscle.map((v) => mix(v, C.flesh, 0.38)), inner = mask(S.DEEP[1]), under = mask(S.UNDER);
  muscle(c, inner, { angle: 93, colors: n >= 15 ? SUNK : deep, round: 4 });
  if (n >= 15) weave(c, under, 87); else muscle(c, under, { angle: 87, round: 3, gap: 3 });
  keep(c, `back-${n}`, (c) => { // the upper arm does not move, so its parts are only drawn once
    if (n >= 11) weave(c, S.DEEP[0], 170); else muscle(c, S.DEEP[0], { angle: 170, colors: deep, round: 5 });
    if (n >= 14) carbon(c, S.FAR, 4); else fan(c, S.FAR, 3, 4);
    if (n >= 13) carbon(c, S.NEAR, 3); else fan(c, S.NEAR, 3, 3);
  });
  // 1-8: the upper arm bone in three pieces, the forearm bones, then the fist.
  const ulna = mask(S.ULNA), radius = mask(S.RADIUS), head = mask(S.RADIUS_HEAD), fist = S.FIST.filter((_, i) => n < 22 || i < 3 || i > 14).map(mask); // the gauntlet hides the rest
  fist.forEach((m) => (n >= 7 ? plate(c, m, [], 3) : bone(c, m, 3)));
  if (n >= 5) plate(c, ulna, [], 5); else bone(c, ulna, 5);
  if (n >= 4) plate(c, mask(slice(S.ULNA, 88, 152)).shrink(1), turn([[126, 98], [124, 125], [110, 128]]), 6);
  if (n >= 5) plate(c, mask(slice(S.ULNA, 0, 88)).shrink(1), turn([[124, 48], [126, 78]]), 5);
  keep(c, `bone-${n}`, (c) => {
    if (n >= 3) plate(c, S.HUMERUS, [], 6); else bone(c, S.HUMERUS, 6);
    for (const [x0, x1, at, bolts] of [[-1, 40, 1, [[8, 114], [34, 114]]], [40, 80, 2, [[46, 114], [74, 114]]], [80, 148, 3, [[86, 112], [98, 107]]]]) if (n >= at) plate(c, slice(S.HUMERUS, 0, 152, x0, x1).shrink(1), bolts, 6);
    bone(c, S.BALL, 4); if (n >= 3) plate(c, S.BALL, [[107, 112]], 4);
  });
  if (n >= 6) { plate(c, radius, turn([[111, 52], [112, 80]]), 5); plate(c, head, turn([[109, 95], [116, 95]]), 4); } else { bone(c, radius, 4); bone(c, head, 3); }
  S.CORDS.forEach((cord, i) => strap(c, turn(cord), 0.7, n >= 15 ? C.carbon : C.tendon, [106, 112.5, 119][i]));
  if (n >= 15) carbon(c, p.REACH, 3); else fan(c, p.REACH, 3, 3);
  if (n >= 16) cable(c, { from: S.HOLD.from, to: P(S.HOLD.to), r: 2.6 }); else band(c, { ...S.HOLD, to: P(S.HOLD.to) }, 3, 4);
  keep(c, `front-${n}`, (c) => {
    if (n >= 10) carbon(c, S.SHORT, 2); else fan(c, S.SHORT, 3, 2);
    if (n >= 9) carbon(c, S.LONG, 1); else fan(c, S.LONG, 3, 1);
  });
  if (n >= 12) { cable(c, { from: [84, 94], to: P([109, 87]), r: 3 }); const [x, y] = P([111, 86]); anchor(c, x, y, 82, 7, 5); }
  if (n >= 16) { const [x, y] = P([110, 126]); anchor(c, x, y, 90, 7, 5); }
  if (n >= 8) for (const [x, y, a] of [[104, 11, -0.3], [112, 9, -0.05], [120, 9.5, 0.08], [127, 13, 0.35]]) { // knuckle plates
    const at = (i, j) => P([x + i * Math.cos(a) - j * Math.sin(a), y + i * Math.sin(a) + j * Math.cos(a)]);
    put(c, B([at(-3.6, -2.5), at(-1.5, -4.4), at(1.5, -4.4), at(3.6, -2.5), at(3.2, 3.6), at(0, 5), at(-3.2, 3.6)]), C.titan, 4);
  }
  skinEdge(c, skin);
}

// ---- levels 17 to 24: the hydraulics ---------------------------------------------------------

const TONES = { metal: [3, 4, 4, 3, 3, 3, 2, 2, 1, 1], chrome: [3, 4, 4, 4, 2, 1, 2, 3, 2, 1] };
const frame = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; return { a, ux, uy, len, at: (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o] }; };
// A cylinder with clean bands of light along its whole length. f = the line it lies on, s0 to s1 = its ends, h = half its width, bow = how round its ends look.
function tube(c, f, s0, s1, h, colors, { bow = 0, tones = TONES.metal, outline = true } = {}) {
  const m = new Mask(W, H), tone = new Map(), box = [f.at(s0 - 4, -h), f.at(s1 + 4, -h), f.at(s1 + 4, h), f.at(s0 - 4, h)], xs = box.map((p) => p[0]), ys = box.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    const dx = x + 0.5 - f.a[0], dy = y + 0.5 - f.a[1], v = (dy * f.ux - dx * f.uy) / h, s = dx * f.ux + dy * f.uy + bow * Math.sqrt(Math.max(0, 1 - v * v));
    if (Math.abs(v) >= 1 || s < s0 || s >= s1) continue;
    m.add(x, y); tone.set(y * W + x, tones[Math.floor(((v + 1) / 2) * tones.length)]);
  }
  if (outline) m.grow(1).minus(m).each((x, y) => c.set(x, y, colors[0]));
  m.each((x, y) => c.set(x, y, colors[tone.get(y * W + x)]));
  return m;
}
const pin = (c, p, r) => { put(c, O(...p, r), C.titan, 4); put(c, O(...p, r * 0.5), C.armor, 2); c.set(Math.floor(p[0]) - 1, Math.floor(p[1]) - 1, C.armor[4]); };

// A hydraulic ram from a to b: the barrel keeps its length, and the chrome rod slides in and out as b moves.
const BIG = { a: [15, 50], b: [103, 63], R: 13.5, r: 5, long: 47 }, SLIM = { a: [15, 140], b: [113, 141], R: 6.4, r: 3, long: 58 };
function ram(c, { a, b, R, r, long }, lit, fill) {
  const f = frame(a, b), big = R > 9, s0 = big ? 11 : 9, s1 = s0 + long, cap = big ? 7 : 4.5;
  tube(c, f, s1, f.len, r, M.chrome, { tones: TONES.chrome });
  tube(c, f, 0, s0 + 3, R * 0.52, C.titan);
  tube(c, f, s0, s1, R, C.armor);
  for (const s of [s0, s1 - cap]) { tube(c, f, s, s + cap, R + 1.6, C.titan); for (const o of big ? [-R * 0.55, 0, R * 0.55] : [0]) bolt(c, ...f.at(s + cap / 2, o).map(Math.round)); }
  tube(c, f, s1, s1 + (big ? 4 : 2.5), r + 2.4, C.titan);
  const w0 = s0 + cap + 4, w1 = s1 - cap - 4, head = w0 + (w1 - w0) * fill, h = big ? 3.4 : 2.2; // a window shows the fluid pushing
  tube(c, f, w0 - 1.5, w1 + 1.5, h + 1.4, C.titan); tube(c, f, w0, w1, h, [C.carbon[0], ...C.carbon.slice(0, 2), ...C.carbon.slice(0, 2)], { outline: false });
  if (lit) tube(c, f, w0, head, h, C.cyan, { outline: false, tones: [2, 3, 4, 3, 2, 2, 1] });
  tube(c, f, head - 1.5, head + 1.5, h, C.titan, { outline: false });
  pin(c, a, big ? 8 : 5.4); pin(c, b, big ? 8 : 5);
}
const part = (P, p, f) => P(p).map((v, i) => p[i] + (v - p[i]) * f); // moves only part of the way
const HOSES = (P) => [
  [3.4, [27, 40], [25, 22], [42, 10], part(P, [66, 10], 0.3), part(P, [83, 24], 0.75), P([97, 51])],
  [2.8, [70, 90], [81, 88], [82, 78], [68, 70]],
  [2.8, [44, 116], [39, 121], [35, 126], [35, 133]],
];
function hose(c, [r, ...pts], lit) {
  tubeAlong(c, pts, r, C.carbon);
  const p = curve(pts, false, 12);
  if (lit) glowLine(c, p, C.cyan[2], C.cyan[1]);
  for (const [a, b] of [[p[0], p[4]], [p.at(-1), p.at(-5)]]) { const f = frame(a, b); tube(c, f, 0, 4.5, r + 1.4, C.titan); } // couplings
}
function machine(c, n, p, fill) { // everything that only depends on the pose
  const { P, all } = p, lit = n >= 23, arm = frame(P([113, 74]), P([113, 54]));
  // 17: a bracket bolted to the upper arm bone, and a collar around the forearm bones
  keep(c, 'bracket', (c) => {
    put(c, poly([[4, 105], [8, 101], [9, 62], [6, 50], [24, 50], [22, 62], [27, 101], [35, 105], [35, 122], [26, 126], [22, 140], [8, 140], [7, 126], [4, 122]]), C.titan, 4);
    put(c, poly([[13, 66], [18, 66], [21, 99], [12, 99]]), C.armor, 3);
    for (const [x, y] of [[8, 109], [30, 109], [8, 119], [30, 119]]) bolt(c, x, y);
    pin(c, [19, 114], 5.5); pin(c, BIG.a, 8); pin(c, SLIM.a, 5.4);
  });
  tube(c, arm, 0, 20, 23.5, C.armor, { bow: 2 }); for (const s of [0, 16]) tube(c, arm, s, s + 4, 25, C.titan, { bow: 2 });
  for (const x of [118, 130]) bolt(c, ...P([x, 63]).map(Math.round));
  pin(c, P(BIG.b), 8);
  if (n >= 19) { put(c, poly(all([[105, 127], [122, 126], [121, 138], [117, 145], [110, 145], [106, 139]])), C.titan, 5); ram(c, { ...SLIM, b: P(SLIM.b) }, lit, 1 - fill); }
  if (n >= 20) keep(c, `pump-${n}`, (c) => {
    put(c, B([[44, 86], [58, 83], [72, 86], [77, 102], [72, 118], [58, 121], [44, 118], [39, 102]]), C.armor, 6); for (const [x, y] of [[44, 89], [72, 89], [44, 115], [72, 115]]) bolt(c, x, y);
    if (n >= 21) for (const h of HOSES(P).slice(1)) hose(c, h, lit);
  });
  if (n >= 18) ram(c, { ...BIG, b: P(BIG.b) }, lit, fill);
  if (n >= 21) hose(c, HOSES(P)[0], lit);
  if (n >= 22) { // the gauntlet: a plate on the back of the hand and a cuff on the wrist, with the wrist free between them
    const wrist = frame(P([115, 50]), P([115, 41]));
    tube(c, wrist, 0, 9, 15.5, C.armor, { bow: 1.5 }); tube(c, wrist, 0, 3, 17, C.titan, { bow: 1.5 });
    put(c, poly(all([[99, 17], [115, 14], [131, 18], [132, 29], [126, 36], [105, 36], [98, 29]])), C.armor, 5);
    for (const x of [106, 115, 124]) tubeAlong(c, all([[x, 18], [x + (115 - x) * 0.3, 33]]), 1.4, n >= 24 ? C.cyan : C.titan);
  }
}

// ---- level 24: the charged fist -----------------------------------------------------------------

const FIST = slab(SKIN, (x, y) => y < 42), AURA = [2, 4, 7].map((k) => FIST.grow(k)), GLOW = [0.72, 0.42, 0.2].map((k) => mix(0x04060b, C.cyan[2], k)), phase = (v) => ((v % 1) + 1) % 1;
// free(x, y) = nothing but dark film or glow there, so light behind the arm never paints over the metal
function halfRing(c, [x, y], tilt, t, front, free) { // a ring of power that runs behind the fist and back in front of it
  const u = Math.cos(tilt), v = Math.sin(tilt);
  for (let i = 0; i <= 150; i++) {
    const a = ((i + (front ? 0 : 150)) / 300) * Math.PI * 2, X = Math.cos(a) * 26, Y = Math.sin(a) * 8, px = Math.round(x + X * u - Y * v), py = Math.round(y + X * v + Y * u), hot = phase((a / Math.PI / 2) * 3 - t * 2);
    for (const [o, k] of front ? [[-2, 1], [2, 1], [-1, 2], [1, 2], [0, 3]] : [[-1, 1], [1, 1], [0, 2]]) if (front || free(px, py + o)) c.set(px, py + o, C.cyan[k + (hot < 0.4 && k > 1 ? 1 : 0)]);
  }
}
function rays(c, [x, y], t, free) { // power bursts out of the fist and fades
  for (const [i, turn] of [-165, -141, -42, -15, 10].entries()) for (const late of [0, 0.5]) {
    const a = (turn + late * 14) * Math.PI / 180, go = phase(t * 2 + i * 0.37 + late), near = 22 + go * 13, far = near + 10 * (1 - go);
    line(x + Math.cos(a) * near, y + Math.sin(a) * near, x + Math.cos(a) * far, y + Math.sin(a) * far, (px, py) => { for (const o of [0, 1]) if (py > 2 && px < W - 3 && free(px, py + o)) tint(c, px, py + o, C.cyan[o || go > 0.4 ? 2 : 3], 1 - go * 0.6); });
  }
}
function flow(c, P, t) { // the fluid races through the hoses
  HOSES(P).forEach(([, ...pts], h) => { const p = curve(pts, false, 12), turns = h ? 1 : 4, end = h ? 8 : 4; for (let i = end; i < p.length - end; i++) { const f = phase((i / p.length) * turns - t * 2); line(...p[i], ...p[i + 1], (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) c.set(x + a, y + b, C.cyan[f > 0.6 ? 4 : f > 0.35 ? 3 : 2]); }); } });
}

export default function biceps(c, step, t) {
  const n = step - 24, go = n >= 24, k = go ? Math.round(wave(t) * POSES) : 0;
  const still = once(`titanium-biceps-${n}-${k}`, (s) => {
    const p = pose(k); base(s, n, p);
    if (go) AURA.forEach((m, i) => p.mask(m).each((x, y) => { if (s.get(x, y) < 0 && y < 46 && y > 2 - (2 - i) * 2) s.set(x, y, GLOW[i]); }));
    if (n >= 17) machine(s, n, p, 0.78 - 0.56 * (k / POSES));
  });
  c.data.set(still.data);
  const P = turnBy((CURL * k) / POSES);
  if (n >= 20) { const own = new Canvas(W, H); reactor(own, 58, 102, 13, go ? 1.6 : n >= 23 ? 1 : 0, n >= 23 ? t : 0); O(58, 102, 14.2).each((x, y) => { const v = own.get(x, y); if (v >= 0) c.set(x, y, v); }); }
  if (!go) return;
  const at = P([115, 27]), free = (x, y) => still.get(x, y) < 0 || GLOW.includes(still.get(x, y));
  flow(c, P, t); rays(c, P([115, 22]), t, free); halfRing(c, at, -0.2, t, false, free); halfRing(c, at, -0.2, t, true);
}
