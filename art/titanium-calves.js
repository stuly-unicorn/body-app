// Titanium upgrades for the calf: steps 25 to 48. Its two bulging halves become two big barrel-shaped jump springs.
import { Canvas, mix } from './pixel.js';
import { W, H, C, L, O, fan, band, bone, muscle, skinFill, skinEdge, layer } from './tissue.js';
import { M, poly, put, glowLine, halo, tint, bolt, once } from './kit.js';
import { plate, carbon, reactor, slab, slice, weave, anchor, over, outside } from './metal.js';
import { shapes as S } from './calves.js';

const skin = S.skin(), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => (1 - Math.cos(clamp(v) * Math.PI)) / 2;

// ---- 1 to 16: plates, carbon fiber and the braided strap ---------------------------------

const KNOB = slab(S.TIBIA, (x, y) => y >= 121 && x < 65), FOOT = [slice(S.HEEL, 0, 147), slice(S.HEEL, 147, 200)];
const PLATES = [ // [part, level, bolts]
  [FOOT[0], 1, [[80, 141]]], [FOOT[1], 1, [[62, 150], [84, 150]]], [KNOB, 2, [[57, 138]]], [slice(S.FIBULA, 116, 200), 3, [[90, 121], [90, 138]]],
  [slab(S.TIBIA, (x, y) => y >= 88 && (y < 121 || x >= 65)), 4, [[67, 94], [67, 116]]], [slice(S.TIBIA, 48, 88), 5, [[68, 54], [67, 82]]], [slice(S.TIBIA, -30, 48), 6, [[68, 12], [68, 42]]],
  [slice(S.FIBULA, 58, 116), 7, [[96, 64], [91, 108]]], [slice(S.FIBULA, -9, 58), 8, [[104, 6], [98, 52]]],
];
// The Achilles tendon as a flat braided strap, wide at both ends like the real one. pulse 0..1 is a flash of light running down it.
function braid(c, { from, to, r }, pulse = -1) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy);
  for (let y = Math.floor(from[1]); y <= Math.min(H - 1, to[1]); y++) for (let x = Math.floor(from[0] - r * 2); x <= to[0] + r * 2; x++) {
    const px = x + 0.5 - from[0], py = y + 0.5 - from[1], f = (px * dx + py * dy) / len / len, o = (py * dx - px * dy) / -len, half = r * (0.85 + 0.6 * Math.abs(2 * f - 1) ** 3);
    if (f < 0 || Math.abs(o) > half + 1) continue;
    if (Math.abs(o) > half) { c.set(x, y, C.carbon[0]); continue; }
    const s = f * len, a = (((s + o * 1.1) % 6) + 6) % 6, b = (((s - o * 1.1) % 6) + 6) % 6, on = a < 2.2 ? 4 : b < 2.2 ? 3 : a < 3.2 || b < 3.2 ? 1 : 2, glow = pulse < 0 ? 0 : clamp(1 - Math.abs(f - pulse) * 3.4);
    c.set(x, y, C.carbon[o > half * 0.55 ? Math.max(1, on - 1) : on]);
    if (glow > 0) c.blend(x, y, on > 2 ? C.cyan[4] : C.cyan[3], glow);
  }
}
const STRAP = { ...S.CORD, from: [71.4, 115] };
function base(c, n) {
  skinFill(c, skin);
  S.DEEP.forEach((m, i) => (n >= 13 + i ? weave(c, m, i ? 98 : 80) : muscle(c, m, { angle: i ? 98 : 80, round: 4 })));
  const bones = new Canvas(W, H);
  bone(bones, S.FIBULA, 4); bone(bones, S.HEEL, 7); bone(bones, S.TIBIA, 7);
  S.TIBIA.edge().each((x, y) => { if (y > 126 && x > 60) bones.set(x, y, C.cartilage[3]); });
  for (const [m, at, bolts] of PLATES) if (n >= at) plate(bones, m.shrink(1), bolts, 6);
  c.draw(bones, 0, 0);
  const pull = (def, at, seed, see) => over(c, bones, see, (k) => { if (n >= at) carbon(k, def, seed); else fan(k, def, 3, seed); });
  over(c, bones, 0.42, (k) => { // the wide muscle below changes on its inner side first
    fan(k, S.SOLE, 3, 3); if (n < 13) return;
    const done = new Canvas(W, H); carbon(done, S.SOLE, 3); done.data.forEach((v, i) => { if (v >= 0 && (n >= 14 || i % W < 72)) k.data[i] = v; });
  });
  pull(S.OUTER, 11, 2, 0.3); pull(S.INNER, 9, 1, 0.3);
  if (n >= 10) anchor(c, 50, 7, 0, 11, 5.5); if (n >= 12) anchor(c, 93, 7, 0, 11, 5.5);
  if (n >= 15) braid(c, n >= 18 ? STRAP : S.CORD); else band(c, S.CORD, 3, 4);
  if (n >= 16) { if (n < 18) anchor(c, 71, 108, 2, 9, 5); anchor(c, 73, 149, 0, 11, 4.5); }
  skinEdge(c, skin);
}

// ---- 17 to 24: the jump springs ------------------------------------------------------------

const LOW = 92, TRAVEL = 15, SPRINGS = [{ top: [47, 9], mid: 44.5, low: 48, wide: 18 }, { top: [98, 9], mid: 100, low: 96, wide: 18 }];
// The middle line and the width of a spring. f runs from 0 (top) to 1 (bottom), squeeze from 0 to 1.
const shapeOf = ({ top, mid, low, wide }, squeeze) => (f) => {
  const bow = Math.sin(Math.PI * clamp(f) ** 0.86), end = top[0] + (low - top[0]) * f;
  return [end + (mid - (top[0] + low) / 2) * bow, top[1] + (LOW - Math.round(TRAVEL * squeeze) - top[1]) * f, 8.5 + (wide - 8.5 + 4 * squeeze) * bow ** 0.9];
};
// A thick round wire along a line of points: every pixel is lit by how far across the nearest piece it lies.
//   color(tone, f, across)   tone 1 to 4, f = 0 to 1 along the wire, across = -1 (top) to 1 (bottom)
const far = new Float32Array(W * H).fill(99), own = new Int16Array(W * H);
function wire(c, pts, r, color, dark) {
  const seen = [];
  pts.forEach(([x, y], k) => {
    for (let py = Math.max(0, Math.floor(y - r - 1)); py <= Math.min(H - 1, y + r + 1); py++) for (let px = Math.max(0, Math.floor(x - r - 1)); px <= Math.min(W - 1, x + r + 1); px++) {
      const i = py * W + px, d = Math.hypot(px + 0.5 - x, py + 0.5 - y); if (d > r + 1 || d >= far[i]) continue;
      if (far[i] === 99) seen.push(i); far[i] = d; own[i] = k;
    }
  });
  for (const i of seen) {
    const k = own[i], d = far[i], px = i % W, py = (i / W) | 0, [ax, ay] = pts[Math.max(0, k - 1)], [bx, by] = pts[Math.min(pts.length - 1, k + 1)], long = Math.hypot(bx - ax, by - ay) || 1; far[i] = 99;
    if (d > r) { if (k > 0 && k < pts.length - 1) c.data[i] = dark; continue; }
    const ux = (bx - ax) / long, uy = (by - ay) / long, v = ((py + 0.5 - pts[k][1]) * ux - (px + 0.5 - pts[k][0]) * uy) / r, side = ux < 0 ? -v : v; // seen from above, whichever way the wire runs
    const light = v * uy * 0.5 - v * ux * 0.72 + Math.sqrt(Math.max(0, 1 - v * v)) * 0.6;
    c.data[i] = color(light > 0.82 ? 4 : light > 0.36 ? 3 : light > -0.1 ? 2 : 1, k / (pts.length - 1), side);
  }
}
const TURNS = 4.5, TILT = 0.03, INNER_GLOW = C.armor.map((v, i) => mix(v, C.cyan[Math.min(2, i)], 0.6)); // the far side of the coils faces the cell, so it catches its light
function spring(c, def, squeeze, cell, run = -1) { // run: where bursts of light are on their way down the wire
  const at = shapeOf(def, squeeze), half = (j) => Array.from({ length: 49 }, (_, i) => { const a = j + i / 48, f = a / 2 / TURNS, [x, y, r] = at(f); return [x - Math.cos(a * Math.PI) * r, y + Math.sin(a * Math.PI) * r * TILT]; });
  for (let y = def.top[1]; y < at(1)[1]; y++) { const [x, , r] = at((y - def.top[1]) / (at(1)[1] - def.top[1])); for (let px = Math.round(x - r); px <= x + r; px++) c.blend(px, y, C.carbon[0], 0.7); } // the hollow inside
  const burst = (j, f) => run >= 0 && ((((j + f) / TURNS - run * 2) % 1) + 1) % 1 > 0.8, glow = cell > 0 ? INNER_GLOW : C.armor;
  for (let j = 1; j < TURNS * 2; j += 2) wire(c, half(j), 3, (tone, f) => (burst(j, f) ? C.cyan[Math.max(1, tone - 1)] : glow[tone]), C.carbon[0]);
  if (cell !== undefined) energy(c, at, cell);
  for (let j = 0; j < TURNS * 2; j += 2) wire(c, half(j), 3.5, (tone, f, across) => {
    if (burst(j, f)) return C.cyan[tone];
    if (cell > 0 && across > 0.5 && Math.abs(f - 0.5) < 0.24) return C.cyan[cell > 0.8 ? 3 : 2]; // lit from inside
    return C.titan[Math.max(1, tone - (f > 0.9 ? 1 : 0))];
  }, C.titan[0]);
}
function energy(c, at, power) { // a glowing cell, barrel-shaped like the spring around it
  const f0 = 0.13, f1 = 0.88, [x0, y0] = at(f0), [x1, y1] = at(f1);
  if (power) halo(c, (x0 + x1) / 2, (y0 + y1) / 2, 26, C.cyan[2], 0.3 * power, false);
  for (let y = Math.round(y0); y <= y1; y++) {
    const [x, , wide] = at(f0 + (f1 - f0) * (y - y0) / (y1 - y0)), r = 3 + wide * 0.2;
    for (let o = -Math.ceil(r); o <= r; o++) { const d = Math.abs(o) / r; if (d <= 1) c.set(x + o, y, !power ? (d > 0.86 ? C.armor[0] : o < -2 && o > -5 ? C.cyan[1] : C.cyan[0]) : C.cyan[d < 0.14 + 0.36 * power ? 4 : d < 0.68 ? 3 : d < 0.9 ? 2 : 1]); }
  }
  for (const [x, y] of [[x0, y0], [x1, y1]]) put(c, L([x - 3.5, y], [x + 3.5, y], 3.2), C.titan, 3);
}
function core(c, x, y, r, power, t) { // the shared reactor, with its own softer light so that the socket stays sharp
  if (power) halo(c, x, y, r * 2, C.cyan[2], 0.25 * power, false);
  put(c, poly([[x - 7, y - 17], [x + 7, y - 17], [x + 10, y - 9], [x + 10, y + 9], [x + 5, y + 17], [x - 5, y + 17], [x - 10, y + 9], [x - 10, y - 9]]), C.armor, 4); for (const o of [-14, 13]) bolt(c, x, y + o);
  reactor(c, x, y, r, 0, t); if (!power) return;
  O(x, y, r - 5).each((px, py) => { const d = Math.hypot(px + 0.5 - x, py + 0.5 - y) / (r - 5), a = Math.atan2(py + 0.5 - y, px + 0.5 - x) / Math.PI / 2; c.set(px, py, C.cyan[d < 0.4 ? 4 : (((a * 6 + d * 0.9 - t * 2) % 1) + 1) % 1 < 0.35 ? 3 : d > 0.86 ? 1 : 2]); });
}
function bracket(c, lit) { // holds both springs, bolted to the shin just below the knee
  put(c, poly([[35, 2], [111, 2], [112, 8], [88, 10], [82, 21], [63, 21], [57, 10], [33, 8]]), C.armor, 5);
  for (const [x, y] of [[67, 16], [77, 16], [67, 6], [77, 6]]) bolt(c, x, y);
  for (const { top: [x] } of SPRINGS) { put(c, L([x - 9, 8], [x + 9, 8], 3.6), C.titan, 4); for (const o of [-8, 7]) bolt(c, x + o, 7); }
}
function yoke(c, lit) { // joins the lower ends of both springs and pulls on the strap
  put(c, poly([[36, 92], [60, 92], [67, 98], [77, 98], [84, 92], [107, 92], [105, 102], [88, 108], [81, 118], [63, 118], [56, 108], [38, 102]]), C.armor, 5);
  if (lit) { glowLine(c, [[44, 100], [58, 102], [65, 108]]); glowLine(c, [[99, 100], [86, 102], [79, 108]]); }
  for (const { low: x } of SPRINGS) { put(c, L([x - 9, 94], [x + 9, 94], 3.8), C.titan, 4); for (const o of [-8, 7]) bolt(c, x + o, 93); }
  put(c, O(72, 109, 6.5), C.titan, 4); put(c, O(72, 109, 3), lit ? C.cyan : C.carbon, 2);
}
const piece = (name, drawIt, lit) => layer(`titanium-calves-${name}-${lit}`, (c) => drawIt(c, lit));

// One jump: a slow squeeze, a quick release that swings a little too far, then rest. Smooth everywhere.
const load = (t) => ease(t / 0.6) - 1.22 * ease((t - 0.64) / 0.16) + 0.22 * ease((t - 0.8) / 0.18);
function shockRing(c, t, front) { // light spreading over the ground around the heel. Its far half passes behind the leg
  for (const late of [0, 0.13]) {
    const p = (((t - 0.74 - late) % 1) + 1) % 1 / 0.5; if (p >= 1) continue;
    const rx = 18 + 44 * p ** 0.7, ry = rx * 0.17, power = Math.min(1, p * 8) * (1 - p) * (late ? 0.7 : 1);
    for (let y = Math.floor(139 - ry - 4); y < H; y++) for (let x = Math.floor(73 - rx - 4); x < 77 + rx; x++) {
      if (front ? y < 139 : y >= 139) continue;
      const dx = (x + 0.5 - 73) / rx, dy = (y + 0.5 - 139) / ry, q = Math.hypot(dx, dy), d = Math.abs(q - 1) * q / Math.hypot(dx / rx, dy / ry); if (d > 3 || (!front && !outside(skin, x, y))) continue;
      const k = Math.min(1, power * (d < 1.1 ? 1.5 : d < 2.2 ? 0.8 : 0.35)); if (k > 0.26 && (d < 1.1 || power > 0.45)) tint(c, x, y, C.cyan[d < 1.1 && power > 0.4 ? 3 : 2], k);
    }
  }
}
export default function calves(c, step, t) {
  const n = step - 24, go = n >= 24, squeeze = go ? load(t) : 0, up = Math.round(TRAVEL * squeeze), lit = n >= 23;
  c.data.set(once(`titanium-calves-${n}`, (k) => base(k, n)).data);
  if (n < 17) return;
  const flare = go ? 0.45 + 0.55 * ease((t - 0.62) / 0.12) * (1 - ease((t - 0.8) / 0.2)) : lit ? 0.55 : 0;
  if (go) { shockRing(c, t, false); braid(c, STRAP, t > 0.64 && t < 0.95 ? (t - 0.7) / 0.14 : -1); anchor(c, 73, 149, 0, 11, 4.5); }
  if (n >= 18) { put(c, L([72, 100 - up], [71.5, 116], 3), M.chrome, 3.4); put(c, L([66, 118], [77, 118], 2.6), C.titan, 3); }
  SPRINGS.forEach((def, i) => { if (n >= 19 + i) spring(c, def, squeeze, n >= 22 ? flare : undefined, go ? t : -1); });
  if (n >= 21) core(c, 72, 67, 11.5, go ? 1.6 : lit ? 1 : 0, t);
  if (n >= 18) c.draw(piece('yoke', yoke, lit), 0, -up);
  c.draw(piece('bracket', bracket, lit), 0, 0);
  if (go) shockRing(c, t, true);
}
