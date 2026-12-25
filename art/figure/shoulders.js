// The shoulders. Front: the deltoid as a round cap of four bundles that run from the collarbone and the roof of the shoulder
// to one point on the upper arm, with the cephalic vein in the furrow beside the chest. Back: the rear deltoid, the spine of
// the shoulder blade, and below it infraspinatus, teres minor and teres major, which fan in under the deltoid.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

// On the back the pieces join into one shoulder blade, so no gap shows between muscles that touch in the body.
export const region = { back: [
  [[20.5, 47], [25, 44.5], [30, 46.5], [33.5, 53], [34, 61], [31.5, 67.5], [28.5, 61], [24, 53]],
  [[9.8, 57], [12.6, 53.6], [16, 50.4], [20.6, 47], [25, 52], [28, 59], [28.6, 63.6], [23, 66.3], [16, 69.8], [10.5, 69.3], [7.5, 66], [8.6, 61]],
] };

export function front(p) {
  p.belly([[27, 44.4], [31, 49], [33, 55.5], [33, 62], [31.6, 68.4]], [[30, 45], [34.8, 52], [35.4, 61], [32.4, 68.6]], { n: 3, tone: -0.16, round: 0.5, seed: 4 });
  p.belly([[17, 45.4], [19.6, 50.8], [24.2, 56.4], [27.8, 63.2], [31.2, 68.6]], [[22, 44.4], [24.8, 50], [28.2, 56.6], [30.4, 63], [31.8, 68.6]], { n: 4, tone: 0, round: 0.75, seed: 2 });
  p.belly([[25, 44], [28.8, 49], [31.2, 55.6], [31.7, 62], [31.5, 68.4]], [[28.6, 44.4], [32.4, 49.4], [34, 56], [33.6, 62.4], [32, 68.4]], { n: 3, tone: -0.06, round: 0.7, seed: 3 });
  p.belly([[21.2, 44.2], [24, 50], [27.4, 56.6], [29.9, 63], [31.4, 68.4]], [[25.8, 43.8], [29.8, 49.6], [32, 56], [32.3, 62], [32, 68.4]], { n: 5, tone: 0.09, round: 0.85, seed: 6 });
  p.groove([[21.8, 46.4], [24.2, 50.8], [27.4, 57], [29.8, 63]], { width: 0.6, k: 0.5 });
  p.groove([[27.2, 46.6], [30, 50.4], [32, 56], [32.3, 61.6]], { width: 0.55, k: 0.45 });
  p.line([[18.9, 46.4], [20.7, 50], [23.6, 53.4], [25.6, 57.1], [27.7, 60.2], [30.2, 65.6]], { width: 0.6, tone: 0.1 });
  // The end of the collarbone and the roof of the shoulder.
  p.lump([[16.8, 45.6], [20.4, 44], [24.4, 43], [27.8, 44.5], [27.8, 46.1], [25.4, 46.3], [22.4, 45.3], [18.4, 46.3]], { kind: 'bone', round: 0.8, tone: -0.06 });
}

export function back(p) {
  p.belly([[7, 64.4], [14, 65.8], [21, 64], [29.5, 60]], [[9.6, 70.4], [16, 70.8], [23, 67.4], [30, 64.4]], { n: 3, tone: 0.07, round: 0.95, grain: 0.8, seed: 5 });
  p.belly([[8.6, 65], [16, 62.9], [23, 59.6], [29.5, 57]], [[8.8, 66], [16.6, 66], [24, 63], [29.5, 60.6]], { n: 2, tone: -0.06, round: 0.8, grain: 0.7, seed: 7 });
  p.belly([[8.4, 59.8], [14, 58.4], [21, 57.2], [29, 56.6]], [[7.8, 65], [14, 64.4], [21, 61.4], [29, 58]], { n: 3, tone: 0.03, round: 0.8, grain: 0.8, seed: 8 });
  p.belly([[10.6, 55.6], [16, 51.4], [22, 51], [29, 54]], [[8.4, 61], [14, 60.2], [21, 58.6], [29, 57]], { n: 4, tone: 0.09, round: 0.7, grain: 0.85, seed: 9 });
  p.groove([[10, 65.4], [14.6, 64.7], [21, 61.8], [25, 59.8]], { width: 0.6, k: 0.6 });
  p.groove([[10.4, 67.3], [15, 67], [21, 65], [27, 62]], { width: 0.6, k: 0.6 });
  p.line([[10, 67.8], [14, 68.7], [18, 67.4], [22, 66], [28, 62.4]], { width: 0.5, tone: 0.05 });
  p.line([[9.7, 57.6], [8.6, 61.4], [8.1, 65.4], [9.7, 68.6]], { kind: 'bone', width: 0.9, tone: -0.06 });
  p.belly([[27.5, 44.6], [31.4, 50], [33, 56], [32.8, 62], [31.4, 68.2]], [[30, 45], [34.8, 52], [35.4, 61], [32.2, 68.4]], { n: 3, tone: -0.06, round: 0.5, seed: 3 });
  p.belly([[14.8, 52.6], [20.6, 54.8], [26, 59.4], [29, 63.4], [31.4, 68.2]], [[21, 48.4], [25.4, 52.6], [29, 58], [30.8, 63], [31.8, 68.2]], { n: 4, tone: -0.02, round: 0.75, seed: 4 });
  p.belly([[20.4, 48], [24.8, 52.6], [28.4, 58], [30.4, 63], [31.4, 68.2]], [[28.4, 44.4], [32.2, 50], [33.7, 56], [33.4, 62], [32, 68.2]], { n: 5, tone: 0.07, round: 0.8, seed: 6 });
  p.groove([[21.6, 49.6], [25, 53], [28.5, 58.4], [30.5, 63.4]], { width: 0.6, k: 0.5 });
  // The spine of the shoulder blade: thin at the inner edge, broad where it becomes the roof of the shoulder.
  p.lump([[9.6, 56.6], [13, 52.6], [17, 49.2], [21, 46.2], [25, 44], [28, 45], [27, 47], [23.4, 47.9], [20.6, 48.6], [17, 50.9], [13.4, 53.8], [10.4, 57.3]], { kind: 'bone', round: 1.1, tone: -0.1 });
  p.ridge([[13, 53], [17, 49.9], [21, 47.2], [25, 45.2]], { width: 0.35, k: 0.5 });
}

const RED = hex('#d8203a'), CYAN = hex('#6fe9ff'), WARM = hex('#ffc2a8'), CLOTH = [hex('#6f6a70'), hex('#a8a29e'), hex('#d8d0c4'), hex('#efe8da'), hex('#fffaf0')];
const at = (c, t) => { const q = Math.min(0.9999, Math.max(0, t)) * (c.length - 1), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };
const FRONT = {
  tears: [[[[21.4, 51.6], [23.2, 52], [27, 50.4], [29, 50.6]], 1, 9], [[[26.4, 58.2], [28, 58.8], [31.2, 57.4], [33.2, 57.6]], 7, 16], [[[28.6, 49.6], [29.8, 49.4], [31.8, 48], [33, 48]], 12, 22]],
  bruises: [[[27, 54], 6.5, 3, 18], [[31, 62], 4, 8, 22]], vein: [[18.9, 46.4], [20.7, 50], [23.6, 53.4], [25.6, 57.1], [27.7, 60.2], [30.2, 65.6]], twitch: [[24, 46], [27.4, 52], [30, 58], [31.4, 65]],
};
const BACK = {
  tears: [[[[17.4, 53.2], [17.4, 55], [18.8, 58.4], [18.6, 60.6]], 4, 13], [[[21, 60.4], [21.2, 62], [22.6, 64.6], [22.6, 66.4]], 9, 19], [[[25.6, 53], [27.4, 53], [30.8, 51.4], [32.8, 51.6]], 14, 23]],
  bruises: [[[15, 60], 6, 5, 19], [[29, 56], 5.5, 2, 16]], vein: [[10, 67.8], [14, 68.7], [18, 67.4], [22, 66], [28, 62.4]], twitch: [[10.6, 59.6], [16, 57.6], [21, 56], [26, 56]],
};
// A wheel with a dark bed, a ring of bolts and a core of light that breathes.
function joint(o, c, r, k, step, t, beat) {
  o.disc(c, r * k + 0.5, METAL.dark); o.wheel(c, r * k, 15, t / 5, METAL.titan); if (k < 1) return;
  o.disc(c, r * 0.62, METAL.dark); o.wheel(c, r * 0.52, 10, -t / 5, METAL.steel); o.disc(c, r * 0.24, step >= 42 ? METAL.cyan : METAL.gold);
  if (step >= 42) o.glow(c, r * (1.35 + 0.25 * beat), CYAN, (0.4 + 0.35 * beat) * stage(step, 41, 45));
}
// A piston: a sleeve at a, a bright bar that slides, a bolt on both ends.
function piston(o, a, b, r, move) {
  const m = [a[0] + (b[0] - a[0]) * move, a[1] + (b[1] - a[1]) * move]; o.rod(a, b, r * 0.55, METAL.steel); o.rod(a, m, r, METAL.titan); o.disc(a, r * 1.25, METAL.steel); o.disc(b, r * 1.15, METAL.steel);
}

export function real(o, { view, step, t }) {
  const f = view === 'front', S = f ? FRONT : BACK, beat = swing(t), fade = Math.sin(Math.PI * t);
  if (step < 24) {
    for (const [c, r, a, b] of S.bruises) o.bruise(c, r, 0.85 * (1 - stage(step, a, b)));
    S.tears.forEach(([c, a, b], i) => { const k = 1 - stage(step, a, b); if (k <= 0) return; o.wound(c, 0.5, k); o.wound(c.slice(1, -1), 1.25 * k, k); const q = at(c, 0.5), run = (t + i * 0.37) % 1; o.disc(q, (0.35 + 0.3 * swing(t, i * 0.3)) * k, RED); o.disc([q[0] + 0.3, q[1] + 0.4 + run * 4], 0.32, RED, k * Math.sin(Math.PI * run)); });
    // A bandage around the end of the deltoid, until the last tear has closed.
    const wrap = Math.ceil(3 * (1 - stage(step, 12, 21))); for (let i = 0; i < wrap; i++) { const y = 61 + i * 1.9; o.rod([f ? 25 : 29.2 + i * 0.5, y + 0.8], [36, y - 0.4], 0.95, CLOTH); }
  }
  // Blood runs through the vein and a soft twitch moves along the muscle.
  o.glow(at(S.vein, t), 1.2, hex('#8fb0ff'), 0.6 * fade); if (step < 36) o.glow(at(S.twitch, t), 2.4, WARM, 0.22 * fade);
  if (step <= 24) return;
  if (step >= 31) for (const [d, y] of [[21.4, 46.6], [24.4, 46.2], [27.6, 46.8]]) { o.disc([d, y], 0.75, METAL.gold); o.dot([d, y], METAL.dark[0]); } // bolts on the roof of the shoulder
  if (f) {
    // Dark carbon under the cap, the guard over it in three pieces, the joint, and a piston down to the arm.
    if (step >= 27) o.plate('rim1', [[20, 44.6], [25, 43.6], [26.6, 44.6], [26, 46.8], [21.6, 47]], METAL.titan, { round: 1.5 });
    if (step >= 30) o.plate('rim2', [[27, 44.4], [30.4, 46], [32.4, 49], [30.4, 50], [28.4, 47.8], [26.6, 46.8]], METAL.titan, { round: 1.5 });
    if (step >= 33) o.plate('rim3', [[32.8, 49.6], [34.6, 53], [35, 57.6], [32.9, 57.6], [32.4, 54], [31, 50.8]], METAL.titan, { round: 1.5 });
    if (step >= 40) piston(o, [30.6, 65], [28, 56], 0.95, 0.5 + 0.16 * beat);
    if (step >= 44) { o.line([[21, 47.7], [26, 47.6], [29.6, 50], [31.8, 54], [32.4, 58]], 0.4, CYAN, 0.45 + 0.45 * beat); o.glow(at([[21, 47.7], [26, 47.6], [29.6, 50], [31.8, 54], [32.4, 58]], t), 1.3, hex('#ffffff'), fade); }
    const k = stage(step, 34, 38); if (k > 0) joint(o, [27.4, 53], 4, k, step, t, beat);
    if (step >= 30) for (const c of [[22.6, 45.4], [29.4, 47]]) o.disc(c, 0.45, METAL.steel);
    return;
  }
  // The shoulder blade turns to metal: its spine, its inner edge, then the joint, two pistons and a small gold wheel.
  if (step >= 26) o.plate('spine1', [[10, 56], [13, 52.8], [17, 49.6], [18.2, 51], [14, 54.4], [10.8, 57.4]], METAL.titan, { round: 1.5 });
  if (step >= 29) o.plate('spine2', [[17.6, 49.2], [21, 46.4], [25, 44.4], [28, 45.2], [26.4, 47.4], [22.4, 48.8], [18.8, 50.8]], METAL.titan, { round: 1.5 });
  if (step >= 32) o.plate('edge', [[9, 58.4], [10.8, 58.6], [10, 62], [9.8, 65.6], [11.6, 68.8], [9.6, 69], [7.6, 65.6], [8, 61.6]], METAL.titan, { round: 1.5 });
  if (step >= 32) for (const c of [[12.6, 54.4], [16.2, 51.4], [22, 47.6], [9.2, 61.4], [9.2, 66]]) o.disc(c, 0.42, METAL.steel);
  if (step >= 38) piston(o, [11, 66.4], [25.4, 56], 1, 0.5 + 0.12 * beat);
  if (step >= 41) piston(o, [13.4, 68], [28, 56.4], 0.8, 0.62 - 0.12 * beat);
  const k = stage(step, 34, 38); if (k > 0) joint(o, [28, 53], 4.2, k, step, t, beat);
  if (step >= 44) { o.disc([15.6, 57], 2.4, METAL.dark); o.wheel([15.6, 57], 2.1, 10, -t / 5, METAL.gold); o.disc([15.6, 57], 0.7, METAL.cyan); }
  if (step >= 46) { const c = [[11, 58.8], [10.6, 62], [10.6, 65]]; o.line(c, 0.4, CYAN, 0.45 + 0.45 * beat); o.line([[19, 51.4], [22.6, 49.4], [26, 48.2]], 0.4, CYAN, 0.45 + 0.45 * beat); }
}
