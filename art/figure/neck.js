// The neck. Front: the sternocleidomastoid runs from behind the ear to the breastbone and, with a second head behind it, to
// the collarbone. In the middle the sternohyoid and omohyoid hang from the tongue bone, with the larynx and windpipe between
// them. Scalenes at the side, the jugular vein on top. Back: the upper trapezius with its free edge, then semispinalis,
// splenius and levator scapulae beside it.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

export const region = {
  front: [[[0, 32.4], [4, 32], [7, 29.8], [8, 32], [8, 35.4], [6.6, 39.4], [5.2, 43], [3.6, 45], [0, 45]]],
  back: [[[0, 29.4], [4.6, 29], [6.6, 30.2], [7.6, 33], [7.3, 36], [5.4, 41], [3, 42.2], [0, 42.6]]],
};

export function front(p) {
  // Deep: scalenes at the side, then the windpipe and the larynx in the middle.
  p.belly([[7, 32], [6.6, 36], [5, 40], [3.4, 44]], [[8.3, 32], [8, 36], [6.8, 40], [5.2, 45]], { n: 3, tone: -0.16, seed: 11 });
  p.belly([[4.4, 32], [3.2, 36], [2.8, 40], [2.6, 45]], [[6, 32], [5.6, 36], [4.6, 40], [4, 45]], { n: 3, tone: -0.2, seed: 12 });
  p.lump([[0, 39], [1.2, 39], [1.1, 42], [1, 45.4], [0, 45.4]], { kind: 'tendon', round: 0.9, tone: -0.12 });
  for (const y of [40.2, 41.5, 42.8, 44.1]) p.groove([[0, y], [1.2, y - 0.1]], { width: 0.35, k: 0.6 });
  p.lump([[0, 35.8], [0.5, 35.2], [1.7, 34.7], [1.8, 36.6], [1.1, 38.8], [0, 39.4]], { kind: 'tendon', round: 1, tone: -0.05 });
  p.ridge([[0, 36], [0, 38.4]], { width: 0.5, k: 0.5 }); p.groove([[0, 34.8], [0, 35.7]], { width: 0.5, k: 0.7 }); p.groove([[0, 39.3], [1.2, 38.9]], { width: 0.4, k: 0.6 });
  // Straps: omohyoid slips under the big muscle, sternohyoid runs down beside the windpipe.
  p.belly([[1.6, 33.8], [2.4, 36], [3, 39], [4, 42]], [[2.7, 33.8], [3.5, 36], [4.3, 39], [5, 41]], { n: 2, tone: -0.06, seed: 6 });
  p.belly([[0.6, 33.9], [1.25, 36.2], [0.85, 39.6], [0.75, 45.2]], [[1.9, 33.9], [2.8, 36.4], [2.6, 40], [2.1, 45.2]], { n: 3, tone: 0.02, seed: 7 });
  p.belly([[0, 31.6], [0, 33.6]], [[4.8, 31.4], [2.4, 33.8]], { n: 4, tone: -0.05, seed: 8 });
  p.line([[0, 33.9], [1.2, 33.8], [2.4, 33.3]], { kind: 'bone', width: 0.6 });
  p.line([[4.9, 32.4], [3.9, 36], [3.2, 39.5], [2.9, 43]], { width: 0.6 });
  // The two heads: the flat one to the collarbone lies behind the round one to the breastbone.
  p.belly([[5.6, 32], [4.8, 36], [3.9, 40], [3.2, 45.2]], [[7.4, 32], [7.1, 36], [6.2, 40], [5, 45.2]], { n: 3, round: 0.75, tone: 0, tendon: [0, 0.07], seed: 4 });
  p.belly([[5.4, 29.6], [4.5, 34], [2.9, 39], [0.9, 45]], [[7.6, 29.4], [6.9, 34.4], [4.4, 39.8], [2, 45.4]], { n: 4, round: 0.75, tone: 0.07, tendon: [0, 0.13], seed: 3 });
  p.groove([[5.4, 38.6], [3.9, 41.4], [2.8, 44.4]], { width: 0.45, k: 0.5 });
  p.line([[5.3, 31.6], [6, 34.6], [6.5, 37.6], [6.1, 40.6], [5.1, 44.4]], { width: 0.55, tone: 0.12 });
}

export function back(p) {
  // From deep to shallow: levator scapulae and scalenes at the side, splenius to the skull behind the ear, semispinalis.
  p.belly([[4.4, 31], [4.6, 35], [4.4, 38], [4, 42]], [[8, 31], [7.8, 35], [6.8, 38], [5.6, 42]], { n: 4, tone: -0.12, seed: 21 });
  p.belly([[3.4, 28.8], [2.4, 33], [1.6, 37], [1, 41]], [[7.4, 28.8], [6.7, 33.4], [5.2, 37], [3, 41.6]], { n: 4, round: 0.8, tone: 0.03, grain: 0.75, seed: 26 });
  p.belly([[0.8, 28.8], [0.8, 33], [0.8, 37]], [[4.2, 28.8], [3.8, 32.6], [2.4, 37]], { n: 3, round: 0.8, tone: 0.02, grain: 0.75, seed: 23 });
  // The upper trapezius: narrow at the skull, wide at the shoulder.
  p.belly([[0.25, 28.8], [0.25, 34], [0.25, 38], [0.25, 43.4]], [[2.1, 28.8], [2.5, 33.4], [3.7, 37.4], [6.4, 42.6]], { n: 4, round: 0.75, tone: 0.09, seed: 24 });
  p.line([[0, 30], [0, 42.4]], { kind: 'tendon', width: 0.5, k: 0.55 });
}

// Torn places: which side (0: both), a jagged line, width, and the steps in which it heals.
const TEARS = {
  front: [[-1, [[4.2, 35.2], [5, 36.2], [5.2, 35.6], [6.2, 37.2]], 0.7, 9, 21], [1, [[2.6, 40], [3.2, 41.2], [3.6, 40.6], [4.4, 42]], 0.6, 6, 17], [1, [[5.4, 32], [6.1, 33.4], [6.4, 33], [6.8, 34.4]], 0.5, 2, 12], [-1, [[1.2, 38.8], [1.8, 39.4], [2.3, 40.8]], 0.5, 1, 10]],
  back: [[-1, [[0.8, 36.6], [1.7, 37.6], [2, 37], [3.4, 39]], 0.7, 9, 21], [1, [[3.4, 33], [4.3, 34.2], [4.7, 33.6], [5.6, 35.2]], 0.6, 6, 17], [1, [[0.8, 39.2], [1.5, 40.2], [2.6, 40.8]], 0.5, 2, 12], [-1, [[4.6, 31.4], [5.2, 32.6], [5.9, 33]], 0.5, 1, 10]],
};
const CYAN = hex('#8cf0ff'), GLOW = hex('#4fe3ff'), BLOOD = hex('#d3202e'), WHITE = hex('#e8fdff');
const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// A shock absorber from a to b: it grows with k and breathes with `move`.
function piston(o, a, b, k, move, lit) {
  const end = mid(a, b, k), c = mid(a, end, 0.52 + 0.1 * move);
  o.rod(a, end, 0.3, lit ? METAL.cyan : METAL.steel); o.rod(c, end, 0.62, METAL.titan);
  for (let i = 0; i < 6; i++) { const [d, y] = mid(a, c, (i + 0.6) / 6); o.line([[d - 0.75, y + 0.2], [d + 0.75, y - 0.25]], 0.34, METAL.titan[3]); }
  o.disc(a, 0.75, METAL.steel); if (k >= 1) o.disc(b, 0.8, METAL.steel);
}

export function real(o, { view, step, t }) {
  const beat = swing(t), at = view === 'front';
  if (step < 24) {
    o.bruise(at ? [4.4, 42] : [4.6, 39.6], 3.6, 0.8 * (1 - stage(step, 8, 22))); o.bruise(at ? [6, 34] : [2.4, 33], 2.6, 0.6 * (1 - stage(step, 2, 14)));
    for (const [side, c, w, from, to] of TEARS[view]) { if (side && side !== o.side) continue; const k = 1 - stage(step, from, to); if (k <= 0) continue; o.wound(c, w, k); const [d, y] = c[1], f = (t + from / 7) % 1; o.disc([d, y + 0.3], 0.3 + 0.35 * k * beat, BLOOD, 0.8 * k); o.dot([d, y + 0.6 + 2.4 * f], BLOOD, k * Math.sin(f * Math.PI)); }
  }
  if (at) { const f = t; o.dot([6.3 - 1.8 * (2 * f - 1) ** 2 * (f < 0.5 ? 0.5 : 0.6), 32 + 12 * f], hex('#9db4ff'), 0.6 * Math.sin(f * Math.PI)); } // the pulse in the vein
  if (step <= 24) return;
  if (at) {
    // Rings around the windpipe, a plate over the larynx, clamps and shock absorbers along the big muscle, a cable of light.
    for (let i = 0; i < 4; i++) if (step >= 25 + i) o.line([[0, 44.3 - i * 1.3], [1.1, 44.1 - i * 1.3]], 0.75, METAL.titan);
    if (step >= 30) o.plate('larynx', [[0, 35.6], [0.6, 35], [1.9, 34.6], [1.9, 36.8], [1.1, 38.9], [0, 39.5]], METAL.titan, { round: 1.3 });
    const k = stage(step, 33, 38); if (k > 0) piston(o, [6.5, 32.6], [3.1, 42.6], k, beat, step >= 44);
    if (step >= 31) o.plate('top', [[5.2, 30.6], [7.6, 30.4], [7.6, 32.6], [5, 32.8]], METAL.titan, { round: 1.1 });
    if (step >= 32) o.plate('low', [[1.2, 42.4], [4.6, 42.2], [4.4, 44], [1.1, 44.2]], METAL.titan, { round: 1.1 });
    if (step >= 40) o.line([[2.4, 34.4], [3.2, 37], [2.4, 40], [2.4, 43]], 0.4, step >= 45 ? METAL.cyan[2] : METAL.dark[3], 1);
    if (step >= 42) { o.disc([0, 37], 0.8, METAL.cyan); o.glow([0, 37], 2.2 + 0.6 * beat, GLOW, 0.3 + 0.35 * beat); }
    if (step >= 45) { o.dot([2.5, 34.6 + 8 * t], WHITE, Math.sin(t * Math.PI)); o.glow([2.8, 38.6], 2.6, GLOW, 0.15 + 0.2 * beat); }
  } else {
    // Metal vertebrae from the shoulders up, clamps, a shock absorber on each side, and a turbine at the bottom.
    for (let i = 0; i < 6; i++) { if (step < 25 + i) continue; const y = 41 - i * 1.9; o.line([[0.3, y], [1.7, y + 0.6]], 0.7, METAL.steel); o.plate(`v${i}`, [[0, y - 0.8], [0.8, y - 0.6], [0.9, y + 0.5], [0, y + 0.9]], METAL.titan, { round: 0.5 }); if (step >= 43) o.glow([0, y + 0.95], 1, CYAN, 0.35 + 0.6 * swing(t, i / 6)); }
    const k = stage(step, 33, 38); if (k > 0) piston(o, [4.8, 31.8], [3.4, 39.4], k, beat, step >= 44);
    if (step >= 31) o.plate('skull', [[2.6, 30.4], [6.6, 30.4], [6.4, 32], [2.6, 32.2]], METAL.titan, { round: 1.1 });
    if (step >= 40) { o.disc([3.4, 39.4], 1.8, METAL.dark); o.wheel([3.4, 39.4], 1.6, 10, t / 5, METAL.titan); o.disc([3.4, 39.4], 0.6, METAL.cyan); if (step >= 45) o.glow([3.4, 39.4], 2.6, GLOW, 0.2 + 0.3 * beat); }
    if (step >= 42) { o.line([[6.4, 32], [6.2, 35], [5.2, 38.4]], 0.35, CYAN, 0.4 + 0.4 * beat); }
  }
}
