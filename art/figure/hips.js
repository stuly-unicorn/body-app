// The hips from the front, opened like an anatomy plate: the edge of the hip bone with its front point, the iliacus fan in the
// bowl of the bone with the psoas beside it, both running under the inguinal ligament; outside the gluteus medius and the
// tensor fasciae latae, below the start of the sartorius, the femoral vein, the pectineus and the pubic bone.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

// One area instead of two, so the groin fold under the ligament is flesh and not a dark gap.
export const region = { front: [[[8.8, 97.6], [14, 99.4], [19.2, 99], [21.3, 104.5], [22.8, 111], [20, 114.8], [16, 112.4], [12.6, 111.4], [9.6, 113.8], [6.5, 113.5], [3.8, 113], [1.6, 111.4], [4.4, 107.8], [6.8, 104], [8.4, 100.8]]] };

const LIGAMENT = [[17.6, 102.4], [13, 105.6], [8, 107.8], [3.6, 109.6]];
export function front(p) {
  p.lump([[6, 97], [22, 97], [24, 112], [20, 116], [9, 115], [0, 113], [3, 107]], { round: 1, tone: -0.35 });
  // Outside: gluteus medius from under the crest, then the tensor.
  p.belly([[17.6, 99.2], [18.2, 104], [19.4, 109], [20.6, 113.4]], [[19.6, 98.4], [22, 103.6], [23.4, 109], [22.6, 113.6]], { n: 4, tone: -0.02, seed: 2 });
  // The straight thigh muscle starts deep between the tensor and the sartorius.
  p.belly([[15.6, 104], [14.8, 109], [14.4, 115]], [[18.4, 104], [19.6, 109], [20, 115]], { n: 4, round: 0.6, tone: -0.04, seed: 9 });
  // Deep: iliacus fan and psoas.
  p.belly([[18, 101.4], [16.6, 104.6], [14.6, 108.4], [12.4, 113]], [[10.4, 98.4], [10.6, 103], [10.8, 108], [10.4, 113]], { n: 6, round: 0.45, seed: 3 });
  p.belly([[11.6, 97.6], [12, 103], [12, 108], [11, 113.4]], [[8, 97.4], [7.4, 102.6], [8.2, 108], [9.4, 113.4]], { n: 4, round: 0.75, tone: 0.05, seed: 4 });
  // The lowest slips of the inner abdominal wall arch from the ligament to the pubic bone.
  p.belly([[8, 99.6], [6.8, 103.4], [4.6, 107], [1.6, 110.4]], [[9.6, 103.6], [9.4, 106.6], [7, 108], [3, 110]], { n: 4, round: 0.7, seed: 10 });
  // Pubic bone, pectineus and the first slip of the long adductor.
  p.lump([[1, 109.6], [3, 108.8], [5.6, 108.6], [8.4, 107.8], [8, 109.4], [5, 110.6], [3, 111.4], [1.8, 112.6], [1, 112]], { kind: 'bone', round: 0.9, tone: 0.04 });
  p.belly([[7.8, 108.4], [9, 110.4], [10, 113.8]], [[3.4, 109.8], [4.6, 111.8], [6.4, 114]], { n: 4, round: 0.6, tone: 0.04, seed: 5 });
  p.belly([[3.4, 110], [5, 112], [6, 114]], [[1.6, 110.8], [2, 112.4], [2.6, 114]], { n: 2, round: 0.7, seed: 6 });
  p.line([[9, 107], [9, 110], [8.6, 114]], { width: 1.15, tone: 0.06 });
  p.line([[8.8, 110.6], [7.2, 111.4], [6.2, 113.4]], { width: 0.45 });
  // From the front point: the tensor outward, the sartorius inward over the thigh.
  p.belly([[17.6, 102.4], [17.8, 107], [18.6, 111], [19.4, 115]], [[18.6, 101.8], [20.8, 105.6], [21.8, 110], [21.6, 115]], { n: 4, round: 0.8, tendon: [0.06, 0], tone: 0.05, seed: 7 });
  p.belly([[17.2, 102.6], [14.4, 106.4], [12.2, 110], [10.8, 113.6]], [[18.4, 102.8], [17.4, 107.4], [15.4, 111], [13.6, 114]], { n: 4, round: 0.8, tendon: [0.06, 0], tone: 0.06, seed: 8 });
  p.lump([[1.2, 110.4], [2.6, 109], [4.2, 108.8], [5, 109.6], [4, 110.8], [2.6, 111.8], [1.4, 112]], { kind: 'bone', round: 1, tone: 0.03 });
  // The ligament and the crest with the front point lie on top.
  p.line(LIGAMENT, { kind: 'tendon', width: 0.85 });
  p.line([[9.6, 98], [13.6, 99.5], [17, 99.6], [18.6, 100.8], [18.2, 102.4]], { kind: 'bone', width: 1.7 });
  p.groove([[10.4, 98.9], [13.6, 100.1], [16.8, 100.3]], { width: 0.3, k: 0.3 });
  p.lump([[17.1, 101.2], [18.6, 100.6], [19.2, 102], [18.3, 103.4], [17.2, 102.8]], { kind: 'bone', round: 0.9, tone: 0.05 });
}
export function back() {}

const HIP = [13, 107.6];
const TEARS = [ // place, width, first and last step of healing
  [[[10.4, 103.2], [11.6, 102.2], [12.6, 103], [13.8, 101.9], [14.8, 102.8], [16.4, 101.9]], 0.75, 6, 15], [[[8.2, 101.4], [9, 100.6], [9.9, 101.5], [11, 100.7]], 0.75, 2, 10],
  [[[18, 108.2], [18.9, 107.2], [19.8, 108.2], [20.7, 107.2], [21.8, 107.9]], 0.75, 10, 20], [[[4.6, 111.9], [5.6, 111.1], [6.6, 112], [7.8, 111.3]], 0.5, 14, 22]];
const LIGHTS = [[[18.6, 103.4], [18.2, 107], [18.8, 110.6], [19.2, 113.4]], [[9.2, 99], [9.4, 102], [10.4, 105], [11.4, 107]], [[17, 101.4], [16.4, 103.4], [15, 105.6]]];
const VEIN = [[9, 107.6], [9, 110], [8.7, 113.2]];
const on = (c, q) => { const f = q * (c.length - 1), i = Math.min(c.length - 2, Math.floor(f)), g = f - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * g, c[i][1] + (c[i + 1][1] - c[i][1]) * g]; };
const CYAN = hex('#8cf0ff'), WHITE = hex('#e8fdff'), GLOW = hex('#4fe3ff'), RED = hex('#ff5a5a');
export function real(o, { view, step, t }) {
  if (view !== 'front') return;
  const beat = swing(t);
  if (step < 24) {
    o.bruise([20, 106], 4.5, 0.8 * (1 - stage(step, 8, 21))); o.bruise([9.5, 104], 4, 0.7 * (1 - stage(step, 3, 14)));
    for (const [c, w, a, b] of TEARS) { const k = 1 - stage(step, a, b); if (k <= 0) continue; o.wound(c, w, k); const [d, y] = on(c, 0.55); o.disc([d, y + 0.3 + 1.7 * t], 0.32 * k, RED, 0.9 * Math.sin(Math.PI * t)); }
  }
  // A pulse runs down the vein in every phase, very faint in the healthy body.
  const q = on(VEIN, t); o.glow(q, 0.9, step > 24 ? GLOW : hex('#9fb4ff'), 0.55 * Math.sin(Math.PI * t));
  if (step <= 24) return;
  // Titanium: pubic plate, crest, cables, then the hip joint as an open ring with a turning core.
  const a = stage(step, 25, 28), b = stage(step, 29, 33), c = stage(step, 26, 30), e = stage(step, 34, 38), f = stage(step, 39, 42), g = stage(step, 43, 48);
  if (a > 0) { o.plate('pubis', [[0.6, 110.6], [2, 109], [4.4, 107.8], [7.6, 107.8], [7.4, 109.6], [4.6, 110.8], [2.8, 112.2], [1.2, 112.6]], METAL.titan, { k: a }); if (a === 1) for (const s of [[3.6, 109.6], [6.4, 108.8]]) o.disc(s, 0.35, METAL.dark); }
  if (b > 0) { o.plate('crest', [[8.6, 96.9], [13.6, 98.9], [17.4, 98.8], [19.4, 100.6], [18.8, 103.4], [17.2, 103], [17, 101], [13.4, 100.6], [8.8, 98.9]], METAL.titan, { k: b }); if (b === 1) for (const s of [[11.4, 98.9], [14.6, 99.8], [18.2, 101.6]]) o.disc(s, 0.4, METAL.dark); }
  if (e > 0) for (const [x, y, u, v] of [[11.4, 99.4, 11.8, 104.4], [14.6, 100.2, 13.6, 104.2]]) { o.rod([x, y], [x + (u - x) * e, y + (v - y) * e], 0.42, METAL.steel); if (e === 1) { const s = 0.25 + 0.5 * swing(t, x / 9); o.rod([x + (u - x) * s, y + (v - y) * s], [x + (u - x) * (s + 0.22), y + (v - y) * (s + 0.22)], 0.62, METAL.gold); } }
  if (f > 0) { o.rod([19.4, 104.6], [19.4 + 1.2 * f, 104.6 + 7 * f], 0.5, METAL.titan); o.wheel([20.4, 109], 1.7 * f, 10, t / 5, METAL.steel); }
  // Light in the ligament and in two lines over the tensor and the psoas, under the ring.
  if (g > 0) for (const c of [LIGAMENT, ...LIGHTS]) { o.line(c, 0.42, CYAN, (0.45 + 0.35 * beat) * g); for (const s of [0, 0.5]) o.disc(on(c, (t + s) % 1), 0.3, WHITE, g * Math.sin(Math.PI * ((t + s) % 1))); }
  if (c > 0) {
    o.disc(HIP, 3.3 * c, METAL.titan); o.disc(HIP, 2.5 * c, METAL.dark);
    if (step < 39) o.disc(HIP, 2.1 * c, METAL.steel); else o.wheel(HIP, 2.3, 10, t / 5, METAL.titan);
    if (c === 1) for (let i = 0; i < 8; i++) { const w = ((i + 0.5) / 8) * Math.PI * 2; o.dot([HIP[0] + 2.9 * Math.cos(w), HIP[1] + 2.9 * Math.sin(w)], step >= 43 ? CYAN : METAL.dark[1]); }
  }
  if (g > 0) {
    o.disc(HIP, 0.7 + 0.5 * g, METAL.cyan); o.glow(HIP, 3.5 + 1.5 * g + beat, GLOW, (0.3 + 0.3 * beat) * g);
  }
}
