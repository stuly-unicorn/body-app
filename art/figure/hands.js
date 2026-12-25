// The forearm and the hand, thumb nearest the body.
// Front, palm toward us: brachioradialis along the thumb side, pronator teres that dives under it, flexor carpi radialis,
// the slim palmaris longus that opens into the palm fascia, the finger flexors below it and flexor carpi ulnaris outside.
// In the hand the thumb and little finger pads, the adductor of the thumb, lumbricals, tendon sheaths and finger pads.
// Back: the long and short wrist extensors, the finger extensor with its fan of tendons under the wrist band, extensor carpi
// ulnaris, the two thumb muscles that come up from the deep, muscles between the hand bones, knuckles, nails and veins.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

const CLOTH = ramp('#4a4644', '#8d857c', '#c4bbab', '#e6dfcf', '#fbf7ea'), LIGHT = hex('#8cf0ff'), WHITE = hex('#e2fcff'), BLOOD = hex('#c01830'), SPARK = hex('#ffb09a');
const mixed = (a, b, t) => a + (b - a) * t;
// The forearm between its two edges: arm(0, y) lies on the thumb side, arm(1, y) on the little finger side.
const EDGE = [[88, 31.4, 40.6], [92, 31.8, 42.2], [96, 32, 43.8], [100, 33.2, 44.9], [104, 35, 45.4], [108, 36.8, 45.3], [112.5, 38.4, 45]];
const arm = (u, y) => { let i = 0; while (i < EDGE.length - 2 && y > EDGE[i + 1][0]) i++; const [a, b] = [EDGE[i], EDGE[i + 1]], t = (y - a[0]) / (b[0] - a[0]); return [mixed(mixed(a[1], b[1], t), mixed(a[2], b[2], t), u), y]; };
const arms = (...list) => list.map(([u, y]) => arm(u, y));
// Fingers: knuckle, a point that bends them, tip, half width, and the share of the length of the two joints.
const FINGERS = [
  [[41.5, 120.9], [41.3, 127], [41.7, 133.9], 1.14, 0.45, 0.74], [[43.9, 120.4], [44.3, 128], [45, 135.9], 1.18, 0.45, 0.74],
  [[46.2, 120.8], [47.2, 127.6], [48.1, 134.7], 1.12, 0.45, 0.74], [[48.2, 121.5], [49.8, 126], [51, 131.7], 1, 0.44, 0.72],
];
const THUMB = [[39.6, 114.2], [38.2, 120.4], [35.2, 127.4], 1.28, 0.42, 0.7];
const on = ([a, b, c], s, off = 0) => { // a place on a finger: share of the length, and distance to the side (away from the body)
  const q = 1 - s, x = q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], y = q * q * a[1] + 2 * q * s * b[1] + s * s * c[1], dx = 2 * q * (b[0] - a[0]) + 2 * s * (c[0] - b[0]), dy = 2 * q * (b[1] - a[1]) + 2 * s * (c[1] - b[1]), l = Math.hypot(dx, dy);
  return [x + (dy / l) * off, y - (dx / l) * off];
};
const outline = (f, from) => { // a little wider at the joints, round at the tip
  const [, , , w, p, d] = f, form = [[from, 1.04], [(from + p) / 2, 0.96], [p, 1.08], [(p + d) / 2, 0.92], [d, 0.98], [0.88, 0.92], [0.97, 0.62]];
  return [...form.map(([s, k]) => on(f, s, -w * k)), on(f, 1), ...form.reverse().map(([s, k]) => on(f, s, w * k))];
};
const AREA = [
  [[32, 92.6], [34, 94], [36.6, 94.7], [39.4, 93.8], [40.9, 91.6], [40.6, 89.4], [42.2, 92], [43.8, 96], [45, 100], [45.5, 104], [45.4, 108], [45, 112.6], [38.4, 113], [36.7, 108], [34.9, 104], [33.1, 100], [31.9, 96]],
  [[38.4, 112], [45, 111.8], [46.4, 114.6], [48.6, 118], [49.6, 122], [48.4, 123.6], [45.2, 124], [42.6, 124], [40.4, 123.2], [39.6, 121], [38.2, 120], [37.4, 116]],
  outline(THUMB, 0), ...FINGERS.map((f) => outline(f, 0.1)),
];
export const region = { front: AREA, back: AREA };

// A tendon that starts as a point inside its muscle and widens softly. Draw it before the muscle, so the flesh runs over it.
const cord = (p, pts, w, tone = 0) => { const n = pts.length - 1, at = (k) => pts.map(([d, y], i) => [d + k * w * 0.5 * Math.min(1, 0.25 + (i / n) * 1.6), y]); p.belly(at(-1), at(1), { n: 1, tendon: [1, 0], tone, grain: 0.4, round: 0.8 }); };
const PALM = [[37.6, 112.4], [45.4, 112.2], [49, 118], [50, 123.6], [45, 125], [40, 124], [37, 118]];

export function front(p) {
  // Forearm, from deep to shallow.
  p.lump(arms([0, 92], [0.5, 90], [1, 92], [1, 100], [1, 112.8], [0, 112.8], [0, 100]), { round: 1.5, tone: -0.14, fiber: 80 });
  p.belly(arms([0.42, 93], [0.4, 100], [0.44, 107], [0.5, 113]), arms([0.88, 93], [0.9, 100], [0.88, 107], [0.8, 113]), { n: 4, grain: 0.8, tone: -0.02, seed: 11 });
  cord(p, arms([0.68, 105], [0.67, 109], [0.64, 113.5]), 0.6, -0.08); cord(p, arms([0.78, 106.4], [0.77, 110], [0.74, 113.5]), 0.6, -0.08);
  p.belly(arms([0.46, 91], [0.3, 95], [0.08, 100]), arms([0.7, 93], [0.46, 98.4], [0.14, 104]), { n: 3, grain: 0.8, tone: 0, seed: 12 });
  cord(p, arms([0.92, 103], [0.92, 108], [0.89, 113.8]), 0.95);
  p.belly(arms([0.76, 90], [0.73, 96], [0.78, 102], [0.88, 109]), arms([1.04, 90], [1.05, 96], [1.04, 102], [0.99, 110]), { n: 3, round: 0.75, grain: 0.75, tone: 0.03, seed: 13 });
  cord(p, arms([0.38, 101], [0.36, 107], [0.3, 113.8]), 0.95);
  p.belly(arms([0.36, 91], [0.25, 96], [0.27, 101], [0.36, 107]), arms([0.58, 91], [0.56, 96], [0.49, 101], [0.4, 107]), { n: 3, round: 0.75, grain: 0.75, tone: 0.06, seed: 14 });
  cord(p, arms([0.62, 98], [0.58, 105], [0.53, 113.8]), 0.75, 0.04);
  p.belly(arms([0.58, 91], [0.56, 95], [0.56, 99], [0.59, 103.4]), arms([0.76, 91], [0.75, 95], [0.69, 99], [0.61, 103.4]), { n: 2, round: 0.75, grain: 0.7, tone: 0.09, seed: 15 });
  cord(p, arms([0.1, 102], [0.1, 108], [0.1, 113]), 0.7);
  p.belly(arms([-0.05, 90], [-0.06, 96], [-0.05, 101], [0.07, 108]), arms([0.3, 90], [0.3, 96], [0.24, 101], [0.13, 108]), { n: 3, round: 0.8, grain: 0.7, tone: 0.07, seed: 16 });
  p.line(arms([0.27, 98], [0.24, 104], [0.22, 108], [0.18, 112]), { width: 0.55, k: 0.95 });
  // Palm: deep muscles, then the fascia that opens from the wrist, then the two pads.
  p.lump(PALM, { round: 2, tone: -0.06 });
  p.belly([[43.6, 115.6], [41, 116.8], [38, 119]], [[43.8, 122.8], [41, 122.4], [37.9, 121.2]], { n: 4, tone: 0.03, seed: 21 });
  FINGERS.forEach((f, i) => { const a = 42.2 + i * 1.5, [x, y] = on(f, 0.16); p.belly([[a - 0.5, 116], [x - 1.3, 119.6], [x - 1, y + 0.4]], [[a + 0.7, 116], [x + 0.7, 119.6], [x + 0.6, y + 0.4]], { n: 2, tone: 0.1, grain: 0.8, round: 0.7, seed: 22 + i }); });
  FINGERS.forEach((f, i) => { const [x, y] = on(f, 0.14), m = mixed(43.2, x, 0.55); p.belly([[42.6 + i * 0.4, 114.2], [m - 0.35, 117.6], [x - 0.3, y]], [[43.2 + i * 0.4, 114.2], [m + 0.35, 117.6], [x + 0.3, y]], { n: 2, tendon: [1, 0], grain: 0.4, tone: 0.04 }); });
  p.belly([[44.8, 113.2], [45.4, 117], [47, 121.8]], [[46.2, 113.2], [48.8, 117], [49.8, 122.6]], { n: 3, grain: 0.7, tone: 0.1, round: 0.8, seed: 27 });
  thumbFront(p);
  p.belly([[41.7, 113], [40.2, 114.6], [38.8, 117], [37.8, 120.4]], [[43, 114.4], [42.6, 117.4], [41, 119.8], [38.4, 121.2]], { n: 3, grain: 0.7, tone: 0.03, round: 0.7, seed: 28 });
  p.belly([[40.4, 112.4], [37.9, 114.2], [36.8, 116.8], [36.7, 120]], [[41.8, 113.4], [40.9, 116], [39.5, 118.4], [37.8, 120.8]], { n: 3, grain: 0.7, tone: 0.11, round: 0.8, seed: 29 });
  p.lump([[40.2, 112], [44.8, 111.7], [45.7, 112.8], [44.4, 114.3], [41.6, 114.3], [40, 113.3]], { kind: 'tendon', round: 0.6, fiber: 4, step: 0.6, tone: -0.02 });
  for (const f of FINGERS) fingerFront(p, f);
}
// The palm side of a finger: three pads, the tendon in its sheath up to the middle joint, a crease at each joint.
function fingerFront(p, f) {
  const [, , , w, a, b] = f, pad = (s0, s1, k, tone) => p.lump([on(f, s0, -w * 0.75), on(f, (s0 + s1) / 2, -w * k), on(f, s1, -w * 0.8), on(f, s1, w * 0.8), on(f, (s0 + s1) / 2, w * k), on(f, s0, w * 0.75)], { round: 1, tone });
  p.lump(outline(f, 0.14), { round: 0.8, tone: -0.1 });
  pad(0.17, a, 1.15, 0.07); pad(a + 0.01, b, 1.12, 0.09);
  p.line([on(f, 0.12), on(f, 0.27), on(f, a - 0.05)], { kind: 'tendon', width: 0.6, tone: 0 });
  p.lump([on(f, b + 0.01, -w * 0.8), on(f, 0.86, -w * 1.02), on(f, 0.96, -w * 0.72), on(f, 1.01), on(f, 0.96, w * 0.72), on(f, 0.86, w * 1.02), on(f, b + 0.01, w * 0.8)], { round: 1.2, tone: 0.13 });
  for (const s of [a, b]) p.groove([on(f, s, -w), on(f, s + 0.012), on(f, s, w)], { width: 0.34, k: 0.55 });
}
function thumbFront(p) {
  const f = THUMB, w = f[3], b = f[5];
  p.lump(outline(f, 0.1), { round: 0.9, tone: -0.06 });
  p.lump([on(f, 0.42, -w), on(f, b, -w * 0.9), on(f, b, w * 0.9), on(f, 0.42, w)], { round: 1.1, tone: 0.08 });
  p.line([on(f, 0.4), on(f, b - 0.05)], { kind: 'tendon', width: 0.6 });
  p.lump([on(f, b + 0.01, -w * 0.85), on(f, 0.86, -w * 1.05), on(f, 1.01), on(f, 0.86, w * 1.05), on(f, b + 0.01, w * 0.85)], { round: 1.3, tone: 0.13 });
  p.groove([on(f, b, -w), on(f, b + 0.01), on(f, b, w)], { width: 0.36, k: 0.55 });
}

export function back(p) {
  p.lump(arms([0, 92], [0.5, 90], [1, 92], [1, 100], [1, 112.8], [0, 112.8], [0, 100]), { round: 1.5, tone: -0.12, fiber: 80 });
  p.belly(arms([0.9, 90], [0.9, 97], [0.93, 104], [0.96, 111]), arms([1.06, 90], [1.06, 97], [1.05, 104], [1.03, 111]), { n: 2, grain: 0.7, tone: -0.02, seed: 31 });
  cord(p, arms([0.24, 102], [0.33, 108], [0.42, 114]), 0.8); cord(p, arms([0.07, 101], [0.15, 108], [0.27, 114]), 0.75);
  p.belly(arms([-0.05, 90], [-0.06, 95], [-0.05, 100], [0.06, 107]), arms([0.2, 90], [0.22, 95], [0.18, 100], [0.1, 107]), { n: 2, round: 0.8, grain: 0.7, tone: 0.06, seed: 32 });
  p.belly(arms([0.16, 91], [0.15, 96], [0.14, 101], [0.24, 107.6]), arms([0.42, 91], [0.43, 96], [0.37, 101], [0.28, 107.6]), { n: 3, round: 0.75, grain: 0.7, tone: 0.03, seed: 33 });
  cord(p, arms([0.88, 102], [0.9, 108], [0.9, 113.6]), 0.8);
  p.belly(arms([0.72, 91], [0.7, 97], [0.77, 103], [0.88, 109.6]), arms([0.94, 91], [0.96, 97], [0.97, 103], [0.92, 109.6]), { n: 3, round: 0.75, grain: 0.7, tone: 0.03, seed: 34 });
  for (const [a, b] of [[0.55, 0.5], [0.6, 0.6], [0.65, 0.7]]) cord(p, arms([a, 103.6], [(a + b) / 2, 108], [b, 113.5]), 0.7);
  p.belly(arms([0.38, 91], [0.36, 97], [0.43, 103], [0.55, 109.6]), arms([0.7, 91], [0.73, 97], [0.71, 103], [0.65, 109.6]), { n: 4, round: 0.75, grain: 0.75, tone: 0.09, seed: 35 });
  p.belly(arms([0.46, 101.4], [0.26, 104.6], [0.08, 108], [-0.05, 112.4]), arms([0.5, 105.6], [0.38, 108], [0.2, 110.4], [0.08, 113.4]), { n: 2, round: 0.8, grain: 0.7, tone: 0.08, seed: 36 });
  p.line(arms([0.8, 96], [0.72, 100], [0.76, 105], [0.7, 109]), { width: 0.5, k: 0.9 });
  p.lump([[43.3, 109.4], [44.8, 109.2], [45.6, 110.8], [44.8, 112.2], [43.4, 111.8]], { kind: 'bone', round: 1.1, tone: -0.08 });
  // Back of the hand: muscles between the bones, then the tendons, the wrist band and the knuckles.
  p.lump(PALM, { round: 2, tone: -0.08 });
  thumbBack(p);
  p.belly([[40.4, 113.8], [38.5, 117], [38.5, 119.6], [40, 122.6]], [[41.6, 114.2], [41.5, 117.4], [41.3, 119.6], [41, 122.6]], { n: 3, grain: 0.7, round: 0.8, tone: 0.1, seed: 41 });
  for (const [i, x0, x1] of [[0, 41.9, 42.7], [1, 43.4, 45], [2, 44.8, 47.2]]) p.belly([[x0, 114], [x1 - 0.95, 118], [x1 - 0.45, 122.8]], [[x0 + 0.9, 114], [x1 + 0.85, 118], [x1 + 0.35, 122.8]], { n: 2, tone: 0.09, round: 0.8, grain: 0.7, seed: 42 + i });
  p.belly([[45.2, 113], [47, 117], [48.6, 122]], [[46.2, 113.2], [48.8, 117], [49.8, 122.6]], { n: 2, tone: 0.08, grain: 0.7, round: 0.8, seed: 46 });
  for (const f of FINGERS) fingerBack(p, f);
  p.line([[44.6, 118.2], [45.6, 118.9]], { kind: 'tendon', width: 0.4, tone: -0.1 }); p.line([[46, 118.4], [47.1, 119.4]], { kind: 'tendon', width: 0.4, tone: -0.1 });
  FINGERS.forEach((f, i) => { const a = 41.9 + i * 0.8, [x, y] = on(f, 0.02), m = mixed(a, x, 0.55), w = i === 3 ? 0.28 : 0.34; p.belly([[a - w, 112.6], [m - w, 117], [x - w, y]], [[a + w, 112.6], [m + w, 117], [x + w, y]], { n: 1, tendon: [1, 0], grain: 0.3, round: 0.9, tone: 0.04 }); });
  p.line([[47, 115.4], [46.7, 117.4], [47.6, 119.4], [47.4, 121.8]], { width: 0.55, k: 0.95 }); p.line([[46.7, 117.4], [45.2, 119], [45.1, 121.8]], { width: 0.5, k: 0.9 });
  p.lump([[38.6, 110], [42, 110.7], [45.5, 111.9], [45.6, 113.9], [42, 113.2], [38.3, 112.3]], { kind: 'tendon', round: 0.5, fiber: 12, step: 0.6, tone: -0.04 });
}
// The back of a finger: the hood of tendon over the knuckle, two flat joints with creases, and the nail.
function fingerBack(p, f) {
  const [, , , w, a, b] = f;
  p.lump(outline(f, 0.06), { round: 1.1, tone: 0.06 });
  p.lump([on(f, -0.05, -w * 0.4), on(f, 0.02, -w * 0.95), on(f, 0.12, -w * 0.7), on(f, 0.24), on(f, 0.12, w * 0.7), on(f, 0.02, w * 0.95), on(f, -0.05, w * 0.4)], { kind: 'bone', round: 1.2, tone: -0.06 });
  p.line([on(f, 0.16), on(f, a), on(f, b)], { kind: 'tendon', width: 0.45, tone: -0.06 });
  knob(p, f, a, 0.85); knob(p, f, b, 0.7); nail(p, f);
}
function knob(p, f, s, k) { const w = f[3] * k; p.lump([on(f, s - 0.045, -w * 0.6), on(f, s, -w), on(f, s + 0.045, -w * 0.6), on(f, s + 0.045, w * 0.6), on(f, s, w), on(f, s - 0.045, w * 0.6)], { kind: 'tendon', round: 0.9, tone: -0.02 }); p.groove([on(f, s, -w * 0.7), on(f, s + 0.01), on(f, s, w * 0.7)], { width: 0.28, k: 0.35 }); }
function nail(p, f) { const w = f[3]; p.lump([on(f, 0.86, -w * 0.5), on(f, 0.94, -w * 0.52), on(f, 0.98), on(f, 0.94, w * 0.52), on(f, 0.86, w * 0.5), on(f, 0.84)], { kind: 'nail', round: 0.7, tone: 0.06 }); }
function thumbBack(p) {
  const f = THUMB;
  p.lump(outline(f, 0), { round: 1.2, tone: 0.07 });
  p.line([[39.6, 112], on(f, 0.2, 0.1), on(f, 0.42), on(f, 0.7)], { kind: 'tendon', width: 0.6 });
  knob(p, f, 0.42, 0.85); knob(p, f, 0.7, 0.75); nail(p, f);
}

// ---- the real view ----------------------------------------------------------------
// Injuries: a bruised wrist, a cut in the palm or over the hand bones, broken thumb and index finger, a torn forearm muscle,
// a splint on the ring finger and a bandage above the wrist. Each heals at its own time and the bandage comes off turn by turn.
const VEIN = { front: arms([0.27, 98], [0.24, 104], [0.22, 108], [0.18, 112]), back: [[47, 115.4], [46.7, 117.4], [47.6, 119.4], [47.4, 121.8]] };
const CUTS = { // points, heals from step, until step
  front: [[arms([0.26, 96.4], [0.38, 97.6], [0.46, 97.2], [0.58, 98.8], [0.66, 98.2], [0.78, 98.8]), 13, 22], [[[41.4, 118], [42.6, 119], [43.4, 118.5], [44.5, 119.5], [45.8, 118.8]], 8, 16], [[[38.2, 116], [39.2, 117.6], [40.4, 118]], 3, 11]],
  back: [[arms([0.32, 97], [0.42, 98.4], [0.5, 98], [0.6, 99.6], [0.68, 98.8], [0.78, 99.4]), 13, 22], [[[40.8, 116.8], [41.9, 118], [42.8, 117.5], [43.8, 118.6], [44.9, 117.9]], 8, 16], [[[46, 119.6], [47.4, 119.2], [48.6, 120]], 3, 11]],
};
const BREAKS = [[FINGERS[0], 0.27, 6, 14], [THUMB, 0.55, 10, 18]].map(([f, s, a, b]) => [[on(f, s - 0.03, -f[3] * 0.8), on(f, s + 0.02, -0.2), on(f, s - 0.02, 0.2), on(f, s + 0.03, f[3] * 0.8)], a, b]);
const WRAP = [0, 1, 2, 3].map((i) => { const y = 102.8 + i * 1.6, z = i % 2 ? 0.5 : -0.3; return arms([-0.12, y], [0.5, y + 0.6], [1.12, y + z], [1.12, y + z + 1.9], [0.5, y + 2.5], [-0.12, y + 1.9]); });
const RINGS = [0.22, 0.32, 0.6, 0.7].map((s) => { const f = FINGERS[2]; return [on(f, s, -1.4), on(f, s + 0.015), on(f, s - 0.01, 1.4), on(f, s + 0.1, 1.4), on(f, s + 0.12), on(f, s + 0.11, -1.4)]; });
const TWITCH = arms([0.42, 93], [0.4, 97], [0.38, 101], [0.4, 105]);
const along = (c, q) => { const n = c.length - 1, i = Math.min(n - 1, Math.floor(q * n)), t = q * n - i; return [mixed(c[i][0], c[i + 1][0], t), mixed(c[i][1], c[i + 1][1], t)]; };
const until = (c, q) => { if (q >= 1) return c; const n = Math.max(1, Math.floor(q * (c.length - 1))); return [...c.slice(0, n), along(c, q)]; }; // the first part of a line that grows

// Titanium: joints, finger plates, cables, a wrist with gears, a gauntlet with a piston, claws, and a reactor that feeds it all.
const ALL = [THUMB, ...FINGERS], WRIST = [42, 112.6];
const PLATES = ALL.map((f) => { const [, , , w, a, b] = f, seg = (s0, s1) => [on(f, s0, -w * 0.5), on(f, (s0 + s1) / 2, -w * 0.62), on(f, s1, -w * 0.45), on(f, s1, w * 0.45), on(f, (s0 + s1) / 2, w * 0.62), on(f, s0, w * 0.5)]; return [seg(f === THUMB ? 0.2 : 0.1, a - 0.05), seg(a + 0.05, b - 0.03)]; });
const CLAWS = ALL.map((f) => { const w = f[3]; return [on(f, f[5] + 0.04, -w * 0.85), on(f, 0.88, -w * 0.9), on(f, 1.01), on(f, 0.88, w * 0.9), on(f, f[5] + 0.04, w * 0.85)]; });
const CABLES = ALL.map((f, i) => (i ? [[41.3 + (i - 1) * 0.75, 113.4], [mixed(41.6 + (i - 1) * 0.75, f[0][0], 0.6), 117.2], on(f, 0.03)] : [[40.4, 113.2], on(f, 0.2), on(f, 0.4)]));
const LINES = ALL.map((f, i) => [...CABLES[i], on(f, f[4]), on(f, f[5]), on(f, 0.95)]);
const RAILS = [0.2, 0.8].map((u) => arms([u, 95], [u, 100], [u, 105], [u, 110]));
const CUFF = arms([0, 109.8], [0.5, 110.2], [1, 109.8], [1.06, 112]).concat([[46, 114], [42.4, 114.8], [38.6, 114.4]], arms([-0.06, 112]));
const GAUNTLET = arms([0.34, 98], [0.5, 96.8], [0.68, 98], [0.74, 103], [0.68, 107.6], [0.5, 108.8], [0.32, 107.6], [0.28, 103]);

export function real(o, { view, step, t }) {
  const beat = swing(t);
  if (step < 24) {
    o.bruise([41.8, 113], 5, 0.9 * (1 - stage(step, 3, 14))); o.bruise(on(FINGERS[0], 0.3), 2.6, 0.8 * (1 - stage(step, 6, 15)));
    [...CUTS[view], ...BREAKS].forEach(([c, a, b], i) => { const k = 1 - stage(step, a, b); if (k <= 0) return; o.wound(c, 0.4 + 0.45 * k, Math.min(1, k * 1.4)); const q = (t + i * 0.37) % 1, [d, y] = c[c.length >> 1]; if (k > 0.35) o.disc([d, y + 0.3 + q * 1.8], 0.16 + 0.34 * Math.sin(q * Math.PI), BLOOD, 0.9 * Math.sin(q * Math.PI)); });
    const f = FINGERS[2], k = 1 - stage(step, 17, 19);
    if (k > 0) { o.line([on(f, 0.2, 0.75), on(f, 0.6, 0.75), on(f, 0.95, 0.6)], 0.6, METAL.steel, k); RINGS.forEach((c, i) => o.plate(`ring${i}`, c, CLOTH, { round: 0.6, k })); }
    WRAP.forEach((c, i) => { const v = 1 - stage(step, 14 + i * 2, 16 + i * 2); if (v > 0) o.plate(`wrap${i}`, c, CLOTH, { round: 0.9, k: v }); });
    const q = (t * 2) % 1; o.line([along(TWITCH, q * 0.8), along(TWITCH, q * 0.8 + 0.2)], 0.5, SPARK, 0.55 * Math.sin(q * Math.PI));
  }
  for (const s of [0, 0.5]) { const q = (t + s) % 1; o.disc(along(VEIN[view], q), 0.22, hex('#9ab4ff'), 0.6 * Math.sin(q * Math.PI)); }
  if (step <= 24) return;

  RAILS.forEach((c, i) => { const k = stage(step, 35 + i, 39 + i); if (k > 0) { o.line(until([...c].reverse(), k), 0.8, METAL.titan); if (k === 1) o.disc(c[0], 0.8, METAL.steel); } });
  if (step >= 40) { // a piston beside the gauntlet pushes calmly up and down
    const y = 100 + 2.2 * beat; o.rod(arm(0.9, 98), arm(0.9, y + 2), 0.28, METAL.gold); o.rod(arm(0.9, y + 2), arm(0.9, 107.6), 0.62, METAL.steel);
  }
  ALL.forEach((f, i) => {
    const cable = stage(step, 30 + i, 32.5 + i); if (cable > 0) o.line(until([...CABLES[i]].reverse(), cable), 0.62, METAL.steel);
    PLATES[i].forEach((c, j) => { const k = stage(step, 27 + i * 0.8 + j, 28.4 + i * 0.8 + j); if (k > 0) o.plate(`bone${i}${j}`, c, METAL.titan, { round: 1, k }); });
    if (step >= 43 + i * 0.6) o.plate(`claw${i}`, CLAWS[i], METAL.titan, { round: 1.4 });
    if (step >= 25 + i * 0.6) for (const s of i ? [0.02, f[4], f[5]] : [f[4], f[5]]) { const r = f[3] * (s < 0.1 ? 0.78 : 0.66); o.disc(on(f, s), r, METAL.steel); o.disc(on(f, s), r * 0.4, METAL.dark); }
  });
  if (step >= 34) { o.plate('cuff', CUFF, METAL.titan, { round: 1.8, k: stage(step, 33, 35) }); for (const u of [0.04, 0.96]) o.disc(arm(u, 111.6), 0.42, METAL.dark); }
  if (step >= 36) { o.disc(WRIST, 2.2, METAL.dark); o.wheel(WRIST, 1.9, 9, t / 5, METAL.titan); o.disc(WRIST, 0.7, METAL.gold); }
  if (step >= 38) o.wheel([44.6, 111.4], 1.25, 7, -t / 5, METAL.gold);
  if (step >= 40) { // the back carries an armored shell, the front only its core with two cables, so the muscles stay in sight
    const c = arm(0.5, 102.8), k = stage(step, 40, 42);
    if (view === 'back') { o.plate('gauntlet', GAUNTLET, METAL.titan, { round: 2.6, k }); if (k === 1) { for (const y of [99.6, 106.2]) { o.line(arms([0.33, y], [0.5, y + 0.4], [0.69, y]), 0.3, METAL.titan[0]); o.line(arms([0.35, y + 0.35], [0.5, y + 0.75], [0.67, y + 0.35]), 0.25, METAL.titan[4], 0.6); } for (const y of [98.2, 107.8]) o.disc(arm(0.5, y), 0.36, METAL.dark); } }
    else for (const u of [0.42, 0.6]) o.line(until(arms([0.5, 103], [u, 106], [u, 110]), k), 0.55, METAL.steel);
    if (k === 1) { o.disc(c, 1.9, METAL.dark); o.wheel(c, 1.7, 10, -t / 5, METAL.steel); }
    if (step >= 44) { o.disc(c, 0.95, METAL.cyan); o.glow(c, 3 + 0.6 * beat, LIGHT, 0.4 + 0.3 * beat); }
  }
  // Light runs through the cables from the wrist to the fingertips.
  LINES.forEach((c, i) => { const k = stage(step, 43 + i * 0.6, 45 + i * 0.6); if (k > 0) o.line(until(c, k), 0.28, LIGHT, 0.6 + 0.3 * beat); if (step >= 37) { const q = (t + i * 0.2) % 1; o.disc(along(c, q * (k || 0.4)), 0.32, WHITE, Math.sin(q * Math.PI)); } if (step >= 47) o.glow(on(ALL[i], 0.95), 1.5, LIGHT, 0.35 + 0.3 * beat); });
  if (step >= 46) { o.disc(WRIST, 0.8, METAL.cyan); o.glow(WRIST, 2.8, LIGHT, 0.35 + 0.35 * beat); }
}
