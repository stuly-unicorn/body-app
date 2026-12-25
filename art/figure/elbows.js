// The elbows. Front: the hollow of the elbow. The biceps tendon dives in between the brachioradialis (outer side) and the
// pronator teres (inner side), its flat sheet crosses the pronator, the flexors start at the inner bone knob, and the median
// cubital vein runs over it all. Back: the elbow tip with the triceps tendon, the ulna below it, the anconeus as a small
// fan from the outer bone knob, the extensors beside it and the ulnar flexor on the inner side.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

export function front(p) {
  p.lump([[29.5, 81.5], [41, 81.5], [42, 95.5], [31, 95.5]], { round: 3, tone: -0.32, fiber: 74 }); // the deep floor
  p.belly([[33.6, 81], [34.8, 85], [36, 90.6]], [[38.6, 81], [38.6, 85], [36.8, 90.8]], { n: 4, tone: -0.14, seed: 3 }); // brachialis, outer part
  p.belly([[29.6, 81.5], [30.6, 85], [34.6, 90.6]], [[33.8, 81], [34.6, 85], [35.8, 90.6]], { n: 4, tone: -0.1, seed: 4 }); // inner part
  p.lump([[31, 82.6], [31.7, 84.2], [32.7, 85.8], [32.5, 87.4], [31.4, 88], [30.4, 87.4], [30.2, 85]], { kind: 'bone', round: 1, tone: -0.02 }); // inner knob with its ridge
  p.belly([[30.5, 86.9], [31, 90], [32.4, 96]], [[31.8, 87], [33.8, 91], [35.6, 96]], { n: 3, tone: -0.06, seed: 6 }); // flexors
  p.belly([[31.4, 87.2], [33, 90.6], [35, 96]], [[32.5, 86], [35.8, 89], [38.8, 95.4]], { n: 4, round: 0.75, tone: 0.09, seed: 7 }); // pronator teres
  p.belly([[37.4, 81], [37.2, 86], [36.9, 90], [37.6, 96]], [[40, 81.5], [41, 87], [41.2, 91], [40.6, 96]], { n: 4, round: 0.75, tone: 0.06, seed: 8 }); // brachioradialis
  p.lump([[39.9, 85.4], [40.9, 85.8], [41, 87.8], [40.1, 87.8]], { kind: 'bone', round: 0.7, tone: -0.05 }); // outer knob
  p.belly([[34.4, 84.4], [33.6, 86.8], [31.8, 91.4]], [[36, 87], [35.4, 89.2], [32.4, 92]], { n: 4, round: 0.4, tendon: [0.6, 0], tone: 0.03, grain: 0.8, seed: 9 }); // flat sheet
  p.belly([[33.2, 81], [34.5, 84.6], [35.8, 90.4]], [[36, 81], [36.1, 84.6], [36.8, 90.4]], { n: 3, round: 0.8, tendon: [1, 0], tone: 0.04, seed: 5 }); // biceps tendon
  p.line([[38.6, 96], [38.2, 92], [38.8, 88], [38.4, 82]], { width: 0.55, tone: 0.05 });
  p.line([[38.2, 91.8], [36.4, 89], [34, 86.6], [32.8, 82]], { width: 0.6, tone: 0.08 });
}
export function back(p) {
  p.lump([[29.5, 83], [41.5, 83], [42, 97], [31, 97]], { round: 3, tone: -0.3, fiber: 74 });
  p.belly([[30.4, 83], [30.8, 85.6], [33, 88.6]], [[34, 83], [34.4, 86], [34.6, 88.4]], { n: 4, tone: -0.02, seed: 2 }); // triceps, inner head
  p.belly([[35.4, 83], [35.8, 86], [36, 88.4]], [[38.6, 83], [38.6, 86], [36.8, 88.8]], { n: 4, tone: -0.02, seed: 3 }); // outer head
  p.belly([[31.2, 89], [31.6, 92], [33.2, 97]], [[34, 90], [35, 93], [37, 97]], { n: 4, round: 0.7, tone: 0.03, seed: 6 }); // ulnar flexor
  p.belly([[38.2, 82.5], [38.8, 87], [39.6, 91], [39.8, 97]], [[39.8, 82.5], [41.2, 88], [41.4, 92], [41, 97]], { n: 3, round: 0.75, tone: 0, seed: 7 }); // long wrist extensor
  p.belly([[38.6, 88], [38.2, 92], [38.2, 97]], [[39.8, 87.8], [40.6, 91.6], [40.4, 97]], { n: 3, round: 0.75, tendon: [0.1, 0], tone: 0.07, seed: 8 }); // finger extensors
  p.belly([[36.4, 88.6], [36, 91], [37, 95.6]], [[39.2, 87.6], [38.8, 91.4], [37.6, 95.8]], { n: 5, round: 0.7, tone: 0.1, seed: 9 }); // anconeus
  p.lump([[38.7, 84], [39.4, 85.4], [40, 86.8], [39.7, 88.1], [38.8, 88.4], [38.3, 87.2]], { kind: 'bone', round: 0.8, tone: -0.04 });
  p.lump([[31.2, 84.4], [32.1, 86.2], [32.7, 87.8], [32.2, 89.2], [31.2, 89], [30.7, 87]], { kind: 'bone', round: 0.9, tone: -0.04 });
  p.belly([[33.4, 83], [33.5, 85.6], [33.8, 88]], [[36.4, 83], [36.7, 85.6], [36.8, 88]], { n: 4, round: 0.35, tendon: [1, 0], tone: -0.05, seed: 5 }); // triceps tendon
  p.line([[32.6, 82], [33, 86], [33.2, 89], [33.6, 91.4]], { kind: 'tendon', width: 0.5, tone: -0.02 }); // ulnar nerve in its groove
  p.lump([[33.8, 87], [35.2, 86.4], [36.7, 87.1], [36.9, 89.4], [36.3, 91.2], [37.4, 96.5], [36.6, 96.5], [35, 91.6], [33.9, 89.6]], { kind: 'bone', round: 1.5, tone: 0.05 }); // elbow tip and ulna
}

const CRACKS = { front: [[[30.8, 85.6], [31.5, 86.2], [31.3, 87.1]], [[40.2, 86], [40.6, 86.8], [40.3, 87.5]]], back: [[[34.6, 87.2], [35.4, 88.2], [35, 89], [35.9, 90]], [[31.6, 87], [32, 87.9], [31.8, 88.8]]] };
const TEARS = { front: [[[32.6, 90.2], [34, 90], [35.6, 91.4]], [[37.4, 90], [38.8, 89.2], [40.6, 89.8]]], back: [[[37, 91.4], [37.8, 90.6], [38.6, 91]], [[32, 92], [33.4, 91.6], [34.6, 92.6]]] };
const RED = hex('#ff5560'), CYAN = hex('#4fe3ff'), PALE = hex('#d8fbff'), INK = hex('#180810');
const at = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const along = (c, k) => { const q = Math.min(c.length - 1.001, k * (c.length - 1)), i = Math.floor(q); return at(c[i], c[i + 1], q - i); };

export function real(o, { view, step, t }) {
  const f = view === 'front', beat = swing(t);
  if (step !== 24 && step < 41) { const c = f ? [[38.2, 91.8], [36.4, 89], [34, 86.6], [32.8, 82]] : [[37.2, 95], [37.6, 92], [38.2, 89]], q = (t + 0.2) % 1, z = along(c, q); o.glow(z, 1.3, f ? hex('#a9b8ff') : hex('#ffc0a8'), 0.75 * Math.sin(q * Math.PI)); } // a pulse in the vein, a twitch in the anconeus
  if (step < 24) {
    o.bruise(f ? [38.6, 91] : [38.4, 91], 4, 0.9 * (1 - stage(step, 3, 14))); o.bruise(f ? [32.6, 90] : [32.8, 91], 3.4, 0.8 * (1 - stage(step, 6, 18)));
    TEARS[view].forEach((c, i) => { const k = 1 - stage(step, 6 + i * 5, 14 + i * 6); o.wound(c, 0.75, k); if (k > 0.2) { const q = (t + i * 0.5) % 1, s = along(c, 0.55); o.disc([s[0] + q * 0.4, s[1] + 0.4 + q * 2.2], 0.28, RED, k * Math.sin(q * Math.PI)); } });
    // The torn tendon: a dark gap that closes, and threads that grow over it.
    const gap = 1 - stage(step, 4, 17), mid = f ? [35.3, 86.4] : [35, 85.6];
    if (gap > 0) { const w = f ? 1 : 1.6, h = 0.9 * gap; o.line([[mid[0] - w, mid[1] - 0.3], [mid[0], mid[1] + 0.2], [mid[0] + w, mid[1] - 0.2]], h * 2, INK); for (const s of [-1, 1]) o.line([[mid[0] - w, mid[1] - 0.3 + s * h], [mid[0], mid[1] + 0.2 + s * h], [mid[0] + w, mid[1] - 0.2 + s * h]], 0.35, RED, 0.85); if (step > 5) for (const x of [-0.55, 0, 0.55]) o.line([[mid[0] + x, mid[1] - h], [mid[0] + x + 0.2, mid[1] + h]], 0.25, hex('#f4c8bc')); }
    CRACKS[view].forEach((c, i) => o.line(c, 0.3, INK, 0.95 * (1 - stage(step, 12 + i * 3, 19 + i * 3))));
  }
  // Titanium: caps on the bone knobs, the axle, springs, a gear, a piston along the tendon, the frame and at last the core.
  const hub = f ? [36, 88.2] : [35.4, 88.6], a = f ? [31.4, 86.4] : [31.8, 87.4], b = f ? [40.2, 86.8] : [39.2, 87], cap = stage(step, 24.5, 27);
  if (cap <= 0) return;
  if (!f) { const k = stage(step, 26, 29); if (k > 0) { o.plate('tip', [[33.5, 86.8], [35.2, 86], [37, 86.8], [37.2, 89.6], [36.4, 91.4], [35.2, 91.6], [33.8, 89.8]], METAL.titan, { round: 1.1, k }); o.line([[36, 91.4], along([[36, 91.4], [37, 96]], k)], 1, METAL.titan); } }
  if (step >= 28) { const k = stage(step, 28, 31); for (const e of [a, b]) o.rod(hub, at(hub, e, k), 0.5, METAL.steel); }
  if (step >= 38) { const k = stage(step, 38, 42), F = f ? [[36, 83.6], [39.6, 84.4], [40.4, 87], [39.8, 91.4], [36.6, 93.4], [33, 92.2], [31.2, 87.4], [32.4, 84.4], [36, 83.6]] : [[35.2, 84.8], [38.6, 84.8], [40, 87.4], [39.8, 92], [36.8, 94.4], [33, 93], [31.4, 88], [32, 85.2], [35.2, 84.8]], n = Math.ceil(k * 8); for (let i = 0; i < n; i++) o.rod(F[i], i === n - 1 ? at(F[i], F[i + 1], k * 8 - i) : F[i + 1], 0.42, METAL.titan); for (let i = 1; i < n; i += 2) o.disc(F[i], 0.6, METAL.steel); }
  for (const [i, e] of [a, b].entries()) {
    o.plate(`knob${i}`, [[-1, -1.5], [0.6, -1.7], [1.2, 0], [0.7, 1.4], [-0.8, 1.3], [-1.3, 0]].map(([x, y]) => [e[0] + x, e[1] + y]), METAL.titan, { round: 0.9, k: cap }); if (step >= 27) o.disc(e, 0.5, METAL.dark);
    if (step >= 31) { const k = stage(step, 31, 34), end = f ? [[32.8, 91.6], [39.8, 91.8]][i] : [[33.2, 92.6], [39.6, 92.4]][i], n = 5, s = [e[0] + (end[0] - e[0]) * 0.2, e[1] + 1.4], z = at(s, end, k * (0.9 + 0.1 * beat)); for (let q = 0; q < n; q++) { const c = at(s, z, (q + 0.5) / n); o.rod([c[0] - 0.8, c[1] + 0.2], [c[0] + 0.8, c[1] - 0.2], 0.26, METAL.steel); } o.disc(z, 0.6, METAL.titan); }
  }
  if (step >= 35) { const k = stage(step, 35, 38), top = f ? [34.2, 83.4] : [35, 83.6], m = at(hub, top, 0.45 + 0.12 * beat); o.rod(hub, at(hub, top, k), 0.32, METAL.gold); o.rod(m, at(m, top, k), 0.68, METAL.titan); }
  if (step >= 33) { const r = 0.8 + 1.1 * stage(step, 33, 36), q = t / 3; o.disc(hub, r + 0.25, METAL.dark); o.wheel(hub, r, 9, q, METAL.titan); o.disc(hub, r * 0.72, METAL.steel); if (step >= 35) for (let i = 0; i < 3; i++) { const g = (i / 3 + q) * Math.PI * 2; o.disc([hub[0] + Math.cos(g) * r * 0.45, hub[1] + Math.sin(g) * r * 0.45], 0.24, INK); } }
  if (step >= 41) { const k = stage(step, 41, 44); o.disc(hub, 0.5 + 0.5 * k, METAL.cyan); o.glow(hub, 3 + beat, CYAN, k * (0.3 + 0.3 * beat)); }
  if (step >= 43) { const k = stage(step, 43, 47), lines = f ? [[[38.4, 82.8], [39.4, 88], [38.8, 94.6]], [[31.8, 88], [33.6, 91], [36, 94.6]]] : [[[38.8, 88], [39.2, 91], [38.8, 95]], [[32, 89.6], [33, 92], [35, 95]]]; lines.forEach((c, i) => { o.line(c, 0.3, CYAN, k * (0.35 + 0.3 * beat)); const q = (t * 2 + i * 0.5) % 1; o.disc(along(c, q), 0.4, PALE, k * Math.sin(q * Math.PI)); }); }
}
