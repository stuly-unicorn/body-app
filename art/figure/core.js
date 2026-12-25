// The core. Front: the straight belly muscle in blocks with tendon lines between them, the white line and the navel, the long
// lower part down to the pubis, and at the side the fingers of the serratus that grip into the external oblique, whose fibers
// run down and inward into a flat tendon. Back: the rear edge of the oblique between the last rib and the hip bone.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

export const region = { front: [
  [[8.4, 71], [15, 70.8], [19, 69.4], [23.6, 67.8], [23, 73], [21.4, 78.5], [19.6, 83], [18.2, 88], [18, 92.5], [19.4, 98.4], [13.6, 99.2], [9.6, 97], [8.2, 97]],
  [[0, 71], [7.8, 71], [8.9, 75], [8.8, 84], [9, 90], [8.8, 97], [8, 100.6], [5.2, 106], [2.4, 110.4], [0, 110.6]],
] };
// The tendon lines. The two halves of a real belly are never quite level.
const cuts = (side) => (side < 0 ? [78.7, 86.3, 94.3] : [78.2, 86.7, 94.8]);

export function front(p) {
  const [a, b, c] = cuts(p.side);
  // The flat tendon, and on it the slips of the oblique from the lowest to the highest.
  p.lump([[7, 70], [15, 70], [19, 84], [20, 100], [7, 100]], { kind: 'tendon', round: 1, tone: -0.2, fiber: 125, step: 1.3 });
  p.belly([[17.4, 84], [14, 89], [11.8, 94], [11, 99.6]], [[21, 84], [20, 89], [19.8, 94], [21, 99.6]], { n: 5, round: 0.5, tone: -0.02, grain: 0.55, seed: 4 });
  p.belly([[18.4, 79.4], [14.4, 84.6], [10.8, 89.4], [9.6, 92]], [[20.4, 82], [18, 88.6], [14.8, 94.4], [11, 99]], { n: 5, round: 0.5, grain: 0.55, seed: 5 });
  p.belly([[17.2, 76.2], [13, 80.6], [10, 84.6], [9.3, 86.4]], [[20, 80], [16.6, 85.4], [12.6, 90.4], [9.6, 93.4]], { n: 5, round: 0.5, tone: 0.02, grain: 0.55, seed: 6 });
  p.belly([[15.4, 73], [12, 76.2], [9.6, 79.2], [9.1, 80.4]], [[18.4, 77], [15, 81.4], [11.4, 85.6], [9.3, 87.8]], { n: 5, round: 0.5, tone: 0.04, grain: 0.55, seed: 7 });
  p.belly([[10.4, 67], [9.4, 68.6], [8.9, 70.4], [8.8, 72]], [[17.6, 70], [13.4, 77.2], [10.6, 80.2], [9.1, 81.8]], { n: 5, round: 0.5, tone: 0.04, grain: 0.55, seed: 8 });
  // Serratus: each finger comes from under the arm and ends on its rib, between two slips of the oblique.
  p.belly([[22.4, 75.8], [20, 77.8], [18, 80.8], [16.6, 84]], [[22, 81.4], [20.4, 83], [18.6, 84], [16.6, 84.2]], { n: 3, round: 0.8, tendon: [0, 0.08], grain: 0.6, tone: -0.02, seed: 9 });
  p.belly([[23.6, 71.6], [20, 73.4], [17, 76.6], [15.2, 80]], [[22.8, 77.2], [20, 79], [17.4, 80], [15.2, 80.2]], { n: 3, round: 0.8, tendon: [0, 0.08], grain: 0.6, seed: 10 });
  p.belly([[24, 66.6], [19.4, 68.6], [15.6, 72], [13.6, 75.4]], [[23.8, 73], [19.6, 74.8], [16.4, 75.7], [13.6, 75.6]], { n: 4, round: 0.8, tendon: [0, 0.08], grain: 0.6, tone: 0.04, seed: 11 });
  // Rectus: a tendon sheet, then the blocks, each with rounded corners.
  p.lump([[0, 70], [8, 70], [9.2, 76], [9.2, 96], [8, 101], [5.2, 106.4], [2.4, 111], [0, 111]], { kind: 'tendon', round: 1, tone: -0.16 });
  const block = (points, tone, seed) => p.lump(points, { round: 2.4, fiber: 90, step: 1.35, tone, seed });
  block([[0.4, c + 1.6], [1.6, c + 0.5], [4.6, c + 0.9], [7.6, c], [8.9, c + 1.6], [8.6, 98.6], [7.6, 102], [5.4, 106], [3.4, 109], [2, 110.8], [0.3, 110.8], [0.25, 104]], 0, 12);
  block([[0.4, b + 1.7], [1.5, b + 0.5], [4.6, b + 0.1], [7.4, b + 0.5], [8.9, b + 1.7], [9.2, b + 4.4], [8.8, c - 1.6], [7.4, c - 0.6], [4.6, c + 0.3], [1.5, c - 0.2], [0.35, c - 1.5], [0.3, b + 4.4]], 0.02, 13);
  block([[0.4, a + 1.6], [1.5, a + 0.4], [4.4, a + 0.6], [7.2, a - 0.5], [8.7, a + 0.7], [9.2, a + 3.8], [8.9, b - 1], [7.4, b - 0.1], [4.6, b - 0.5], [1.5, b - 0.1], [0.35, b - 1.4], [0.3, a + 4]], 0.04, 14);
  block([[0.5, 69.6], [2, 68], [7, 68], [8.7, 70.4], [9.1, 74], [8.5, a - 2.2], [7, a - 1.1], [4.4, a], [1.5, a - 0.2], [0.35, a - 1.4], [0.35, 73]], 0.05, 15);
  p.groove([[4.2, 97], [4.4, 100], [3.4, 105]], { width: 0.45, k: 0.3 });
  p.belly([[0.4, 103.4], [0.4, 107], [0.4, 110.6]], [[0.7, 103.4], [1.6, 107.4], [2.2, 110.8]], { n: 2, tendon: [0.06, 0], tone: 0.04, seed: 16 }); // pyramidalis
  p.lump([[0, 70.4], [0.4, 71], [0.4, 93], [0.2, 100], [0.2, 110], [0, 110]], { kind: 'tendon', round: 0.6, tone: -0.1 });
  // Navel.
  p.lump([[0, 93.7], [0.9, 94], [1.2, 95.1], [0.8, 96.4], [0, 96.8]], { round: 0.8, tone: 0.06 });
  p.groove([[0, 94.7], [0, 95.9]], { width: 0.75, k: 0.95 });
  p.line([[6.6, 104], [7.2, 100], [6.2, 96.4], [6.9, 92.6], [6, 89]], { width: 0.3, tone: -0.12 });
  p.line([[17.4, 98.8], [15.4, 94.6], [15.8, 90], [14.4, 86.4]], { width: 0.3, tone: -0.12 });
  p.line([[15.6, 92], [13.8, 90.4], [13, 88]], { width: 0.25, tone: -0.15 });
}
export function back(p) {
  p.lump([[10, 87], [15, 87], [15, 102], [10, 102]], { round: 1.4, tone: -0.22, fiber: 60 }); // the inner oblique, deeper
  p.lump([[11, 99.6], [15, 99.4], [21, 98.6], [21, 101.6], [11, 102]], { kind: 'tendon', round: 0.9, tone: -0.1 });
  p.belly([[12.6, 88.8], [12.8, 93], [12.8, 97], [14, 100]], [[16.6, 87], [17.4, 92.6], [18, 96.4], [19, 99.6]], { n: 4, round: 0.55, grain: 0.6, tendon: [0, 0.04], seed: 3 });
  p.belly([[15.6, 88], [16, 92.6], [16.6, 96.4], [17.6, 99.8]], [[19, 87], [19.8, 93], [20, 96.4], [21, 99.4]], { n: 3, round: 0.6, grain: 0.6, tendon: [0, 0.04], tone: 0.04, seed: 4 });
}

const ICE = hex('#8cf0ff'), RED = hex('#e0304a'), RAW = hex('#e8808a'), HOLE = hex('#1c0109'), EDGE = hex('#a01228');
// Tears: middle, half length, half height, tilt, fiber direction [d, y], step where it starts to close, step where it is gone.
const TEARS = [[4.6, 82.6, 3.5, 1.5, -0.08, [0, 1], 9, 21], [4.4, 100.6, 2.7, 1.2, 0.1, [0, 1], 7, 17], [13.4, 87.6, 4.4, 1.3, 1.35, [-0.75, 0.66], 5, 15], [4, 74.4, 1.9, 0.7, 0.12, [0, 1], 2, 9], [19.2, 72.4, 2.2, 0.8, -0.5, [-0.8, 0.6], 5, 13]];
// A tear pulls open across the fibers: a dark gap with ragged red edges, and a few strands that still hold.
function tear(o, [d, y, len, high, tilt, [fd, fy], a, b], step, beat) {
  const k = 1 - stage(step, a, b); if (k <= 0) return; const at = (u, v) => [d + Math.cos(tilt) * u * len + fd * v, y + Math.sin(tilt) * u * len + fy * v], n = Math.round(len * 3.4);
  for (const [c, more] of [[EDGE, 0.45], [HOLE, 0]]) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, h = (high * (1 - u * u) * (0.85 + 0.15 * Math.sin(i * 2.4 + d)) + more) * k; o.line([at(u, -h), at(u, h * (i % 2 ? 0.8 : 1.15))], 0.7, c, Math.min(1, k * 2)); }
  for (let i = 1; i < n; i += 3) { const u = (i / n) * 2 - 1, h = high * (1 - u * u) * k; o.line([at(u, -h), at(u, -h * (i % 2 ? 0.2 : -1))], 0.32, RAW, 0.8 * k); }
  o.disc(at(0.15, high * k * 0.5 + beat * 0.8), 0.3 + 0.4 * beat * k, RED, k);
}
// A frame around one block, open in the middle so the muscle shows.
const ring = (x0, y0, x1, y1, w) => { const box = (q) => { const a = x0 + q, b = y0 + q, c = x1 - q, d = y1 - q, m = (a + c) / 2, r = 0.7; return [[m, b], [m, b], [c - r, b], [c, b + r], [c, (b + d) / 2], [c, d - r], [c - r, d], [m, d], [a + r, d], [a, d - r], [a, (b + d) / 2], [a, b + r], [a + r, b], [m, b], [m, b]]; }; return [...box(0), ...box(w).reverse()]; };
const FRAMES = [-1, 1].map((side) => { const [a, b, c] = cuts(side); return [ring(0.9, 69.6, 8.7, a - 0.4, 1.3), ring(0.9, a + 0.5, 8.9, b - 0.4, 1.3), ring(0.9, b + 0.6, 8.9, c - 0.4, 1.3)]; });
const LOW = [[[1.4, 97.4], [8, 96.6], [7.8, 99], [1.4, 100.4]], [[1.4, 101.2], [7.6, 99.9], [6.4, 102.8], [1.4, 104]], [[1.4, 104.8], [6, 103.6], [4.6, 106], [1.4, 107.4]]]; // three slats
const SPINE = [[0, 70.8], [0.7, 71], [0.7, 110], [0, 110]];
const RAIL = [[10, 80], [11, 80.4], [12, 88], [13.4, 96.4], [12.4, 97], [11, 88.4]];
const JOINTS = [[22, 70], [20.8, 74.6], [19.4, 79.2], [18, 84], [17, 89], [17.6, 94.6]];

export function real(o, { view, step, t }) {
  const beat = swing(t), heal = (a, b) => 1 - stage(step, a, b);
  if (view === 'back') {
    if (step < 24) { o.bruise([16, 95], 4, 0.8 * heal(5, 19)); tear(o, [15.8, 93, 2, 1, 0.15, [0.1, 1], 6, 16], step, beat); return; }
    [[14.6, 91], [15.4, 94.4], [16.4, 97.8]].forEach(([d, y], i) => { if (stage(step, 27 + i * 3) > 0) { o.rod([d - 1, y], [d + 2, y - 0.6], 0.55, METAL.titan); o.disc([d - 1, y], 0.8, METAL.steel); if (step >= 42) o.dot([d - 1 + 3 * ((t + i / 3) % 1), y - 0.4], ICE); } });
    return;
  }
  if (step < 24) {
    o.bruise([14.6, 93], 5.5, 0.85 * heal(6, 20)); o.bruise([5, 98], 4.5, 0.7 * heal(4, 18)); o.bruise([19.6, 74], 4, 0.6 * heal(3, 15));
    for (const q of TEARS) tear(o, q, step, beat);
    return;
  }
  if (step < 25) return;
  // First a chain of joints down the side, then a rail with pistons, then a frame around each block, a reactor in the navel.
  const n = stage(step, 25, 30) * JOINTS.length;
  JOINTS.forEach((q, i) => { if (n < i + 0.5) return; const r = JOINTS[i + 1]; if (r && n >= i + 1.5) o.rod(q, r, 0.5, METAL.titan); });
  const rail = step >= 31;
  if (rail) {
    o.plate('rail', RAIL, METAL.titan, { round: 0.5 });
    [[10.9, 83, 2], [11.7, 88, 3], [12.6, 93, 4]].forEach(([d, y, j], i) => { if (step < 31 + i) return; const [e, z] = JOINTS[j + 1], g = 0.45 + 0.2 * swing(t, i / 3), m = [d + (e - d) * g, y + (z - y) * g]; o.rod([d, y], [e, z], 0.3, METAL.steel); o.rod([e, z], m, 0.65, METAL.titan); o.disc([d, y], 0.6, METAL.steel); });
  }
  JOINTS.forEach((q, i) => { if (n >= i + 0.5) o.disc(q, 0.95, METAL.steel); });
  { const w = t * (JOINTS.length - 1), i = Math.floor(w), a = JOINTS[i], b = JOINTS[i + 1]; if (b && n >= i + 1.5) o.disc([a[0] + (b[0] - a[0]) * (w - i), a[1] + (b[1] - a[1]) * (w - i)], 0.4, ICE, Math.sin(Math.PI * t)); } // a light runs down the chain
  FRAMES[o.side < 0 ? 0 : 1].forEach((f, i) => { const k = stage(step, 35 + i * 2, 36 + i * 2); if (k <= 0) return; o.plate('frame' + i, f, METAL.titan, { round: 0.8, k }); for (const q of [3, 5, 9, 11]) o.disc([f[q][0] + (q < 8 ? -0.6 : 0.6), f[q][1]], 0.5, METAL.steel, k); });
  LOW.forEach((q, i) => { const k = stage(step, 40.5 + i * 0.7, 41.5 + i * 0.7); if (k > 0) o.plate('low' + i, q, METAL.titan, { round: 1.3, k }); });
  if (step >= 34) { o.plate('spine', SPINE, METAL.dark, { round: 0.5 }); for (let y = 72; y < 110; y += 4.1) o.disc([0, y], 0.7, METAL.titan); const y = 71 + 38 * t; o.line([[0.1, y], [0.1, Math.min(110, y + 3)]], 0.4, ICE, Math.sin(Math.PI * t)); }
  if (step >= 40) { o.disc([0, 95.4], 2.9, METAL.dark); o.wheel([0, 95.4], 2.5, 12, t / 6, METAL.gold); o.disc([0, 95.4], 1.6, METAL.cyan); }
  if (step >= 44) { const k = stage(step, 44, 48); o.glow([0, 95.4], 5 + beat, hex('#4fe3ff'), (0.3 + 0.3 * beat) * k); for (let i = 0; i < 3; i++) for (const d of [3.5, 6]) o.line([[d, 72.6 + i * 8.2], [d, 76.2 + i * 8.2]], 0.35, ICE, (0.3 + 0.55 * swing(t, i / 3)) * k); o.line([[10.5, 82], [11.6, 88], [12.8, 95]], 0.35, ICE, (0.4 + 0.5 * beat) * k); }
}
