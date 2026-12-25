// The buttock from behind: the gluteus maximus in coarse bundles from the edge of the sacrum down and out to the
// iliotibial tract, the gluteus medius above it under its fascia, the iliac crest, the sacrum and the fold below.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

export const region = { back: [[[0, 107.6], [4, 105.2], [7.6, 103.4], [10, 101.2], [15, 101], [19.8, 100], [22, 106.5], [22.8, 113], [22.8, 119], [21, 123.4], [17, 125.6], [8, 126.4], [1.4, 123], [0, 121.6], [0, 119], [0, 116], [0, 113], [0, 111], [0, 109], [0, 107.9]]] };

const VEIN = [[7, 105.6], [10, 108.4], [13.4, 109.6], [16, 113], [18.8, 114.6]];

export function front() {}
export function back(p) {
  // Bed: dark depth under everything, so no hole stays open.
  p.lump([[0, 105], [9, 101], [20, 99], [24, 112], [23, 125], [8, 128], [0, 123]], { round: 2, tone: -0.4 });
  // Gluteus medius: a fan from the iliac crest that dives under the maximus towards the hip.
  p.belly([[4.6, 104.4], [9.5, 106.4], [15, 110], [19.5, 114]], [[20.4, 99.6], [22.4, 104], [23.2, 109], [22.6, 115]], { n: 8, round: 0.5, tone: 0.02, seed: 4 });
  for (const c of [[[11, 102], [13.4, 105], [17, 109]], [[15, 101.6], [17, 105], [19.6, 110]], [[19, 101], [20.6, 105], [21.4, 110]]]) p.ridge(c, { width: 0.8, k: 0.16 }); // sheen of the fascia
  p.line([[8.8, 102.8], [10.6, 101.7], [13, 101.3], [16, 101.1], [20.2, 100.3]], { kind: 'bone', width: 1, tone: -0.08 });
  // Gluteus maximus, from the fold upwards: each part lies over the one below it.
  p.belly([[1.6, 116.4], [6, 120.4], [12, 123], [20.6, 122.4]], [[0.5, 119.4], [2, 123.8], [9, 126.8], [16, 126], [21.4, 123.4]], { n: 3, round: 0.8, tone: -0.08, seed: 7 });
  p.belly([[2.6, 112.6], [8, 117], [14, 119.6], [21.4, 119.8]], [[1, 118], [4, 121.8], [10, 124.4], [16, 124.4], [21.2, 122.6]], { n: 4, round: 0.6, tone: -0.02, seed: 5 });
  p.belly([[3.8, 108.6], [9, 112.6], [15, 116], [22, 118]], [[2, 114.6], [6, 118.4], [12, 121.2], [17, 121.8], [21.6, 121]], { n: 3, round: 0.6, tone: 0.03, seed: 3 });
  p.belly([[5.4, 104.8], [11.6, 107], [17.4, 110.8], [22, 116]], [[3.4, 110.6], [8, 114.6], [14, 117.8], [21.8, 119.4]], { n: 5, round: 0.5, tone: 0.05, seed: 9 });
  p.ridge([[8, 109.6], [12, 112.4], [15.6, 115.4]], { width: 3.4, k: 0.13 }); p.groove([[3, 123.4], [9, 125.6], [16, 125]], { width: 1.8, k: 0.25 }); // the dome and its shaded underside
  p.line(VEIN, { width: 0.5 }); p.line([[10, 108.4], [10.6, 110.6], [12.6, 112]], { width: 0.3 });
  // Iliotibial tract: a white sheet that takes up the upper bundles.
  p.lump([[21.6, 110.6], [23.6, 110], [23.8, 118], [23, 125], [20.6, 124.6], [20.2, 121], [20.8, 116.6]], { kind: 'tendon', round: 1.6, fiber: 88, step: 0.7, tone: -0.1 });
  // Sacrum with its crest and holes, and the white edge where the maximus begins.
  p.line([[5, 105.4], [4, 109], [2.6, 113], [1.2, 117.4]], { kind: 'tendon', width: 1.1, tone: -0.05 });
  p.lump([[0, 105.5], [3.6, 105.2], [4.5, 107], [3.2, 111], [1.3, 116], [0, 118.4]], { kind: 'bone', round: 1.6, tone: -0.12 });
  for (const [d, y] of [[2.5, 108], [2.1, 110.4], [1.6, 112.8]]) p.groove([[d, y], [d + 0.2, y + 0.4]], { width: 0.6, k: 0.6 });
  for (const y of [107.6, 110, 112.4, 114.8]) p.ridge([[0, y], [0.3, y + 0.9]], { width: 0.7, k: 0.5 });
}


const TEARS = [ // middle, half length, angle of the gap, half width, step where it starts to close, step where it is gone
  [[14.6, 105.6], 3.6, 0.35, 1.3, 4, 12], [[9.6, 112], 4, 1.9, 1.5, 8, 17], [[13, 121.6], 3.2, 1.35, 1.3, 12, 21], [[19, 116.8], 2.3, 1.75, 0.9, 15, 23],
];
const RAW = ramp('#160108', '#2c0410', '#4a0a18', '#7a1624', '#a02a34'), THREAD = [-0.42, 0.25];
const tear = ([[d, y], len, angle, wide], k) => { // a jagged opening that gets narrower as it heals: points and a map along and across it
  const c = Math.cos(angle), s = Math.sin(angle), put = (a, b) => [d + a * c - b * s, y + a * s + b * c], w = wide * (0.25 + 0.75 * k), l = len * (0.5 + 0.5 * k), e = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75], j = (i) => (i % 2 ? 1.15 : 0.6);
  return { put, w, l, edge: [put(-l, 0), ...e.map((a, i) => put(a * l, -w * j(i) * (1 - a * a * 0.6))), put(l, 0), ...e.map((a, i) => put(-a * l, w * j(i + 1) * (1 - a * a * 0.6)))] };
};
const CREST = [[8.4, 104.4], [9.6, 101.8], [15, 100.6], [20.6, 99.6], [21.4, 102], [20.4, 103.2], [15, 103.4], [11, 104.6]];
const SACRUM = [[0, 106.4], [3.4, 105.8], [4.4, 107.2], [3.2, 111.4], [1.5, 116], [0, 118]];
const BANDS = [[[5.6, 107], [11, 109.4], [16.6, 113.4], [21, 117.4]], [[4, 111.6], [9, 115.6], [15, 118.8], [21, 119.8]], [[2.4, 116.6], [6.6, 120.6], [13, 122.8], [20.6, 121.8]]];
const FAN = [[[12.4, 104], [14.4, 106.6], [16, 109]], [[16.4, 103.6], [17.4, 106.4], [18, 109]], [[20.2, 103], [20.4, 106.6], [19.8, 109.6]]];
const LIGHT = [hex('#4fe3ff'), hex('#4fe3ff')];
const HIP = [17.6, 112.6], SPARK = hex('#e2fdff'), GLOW = hex('#4fe3ff'), BLOOD = hex('#d8203a'), WARM = hex('#ff9a8a');
const at = (c, u) => { const q = Math.min(0.9999, Math.max(0, u)) * (c.length - 1), i = Math.floor(q), f = q - i, [a, b] = [c[i], c[i + 1]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
const part = (c, k) => { const out = []; for (let i = 0; i <= 5; i++) out.push(at(c, (i / 5) * k)); return out; };

const tube = (c, w) => { // the outline of a bent tube, for a plate
  const side = (f) => c.map(([d, y], i) => { const [a, b] = [c[Math.max(0, i - 1)], c[Math.min(c.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [d - ((b[1] - a[1]) / l) * w * f, y + ((b[0] - a[0]) / l) * w * f]; });
  return [...side(0.5), ...side(-0.5).reverse()];
};
const pipe = (o, key, c, w) => o.plate(key, tube(c, w), METAL.titan, { round: w * 0.5 });

export function real(o, { view, step, t }) {
  if (view !== 'back') return;
  const beat = swing(t), run = (c, u, r, color, k) => o.glow(at(c, u), r, color, k * Math.sin(Math.PI * u)); // fades in and out at the ends
  // Injuries: tears across the bundles, bruises, blood that wells up and runs down.
  if (step < 24) {
    o.bruise([7, 121], 5, 0.85 * (1 - stage(step, 8, 22))); o.bruise([16.6, 109], 4.4, 0.8 * (1 - stage(step, 3, 15)));
    TEARS.forEach((q, i) => {
      const k = 1 - stage(step, q[4], q[5]); if (k <= 0) return; const { put, w, l, edge } = tear(q, k), u = (t + i * 0.3) % 1, [d, y] = put(0, 0);
      o.glow([d, y], l * 1.25, BLOOD, (0.6 + 0.25 * swing(t, i * 0.25)) * (0.4 + 0.6 * k)); o.plate(`tear${i}/${step}`, edge, RAW, { round: 0.8, k: Math.min(1, k * 3) });
      for (const a of THREAD) o.line([put(a * l, -w), put(a * l + 0.3, 0), put(a * l, w)], 0.28, hex('#d8606a'), 0.8 * Math.min(1, k * 3)); // fibers that still hold, or grow back
      if (k > 0.3) o.disc([d, y + 0.6 + u * 3], 0.45, BLOOD, Math.sin(Math.PI * u));
    });
  }
  run(VEIN, t, 1.1, hex('#9db4ff'), 0.7); if (step < 38) run(BANDS[0], (t + 0.45) % 1, 1.6, WARM, 0.4);
  if (step <= 24) return;
  // Titanium: the sacrum with a piston, the iliac crest, metal bundles, a cable for the tract and a geared hip.
  const sacrum = stage(step, 25, 27), crest = stage(step, 27, 30), hip = stage(step, 31, 34), cable = stage(step, 34, 37);
  BANDS.forEach((c, i) => { const k = stage(step, 35 + i * 2, 39 + i * 2); if (k <= 0) return; const q = part(c, k); pipe(o, `band${i}/${k}`, q, 1.9); if (step >= 42) o.plate(`light${i}/${k}`, tube(q, 0.55), LIGHT, { k: 0.5 + 0.35 * swing(t, i / 3) }); if (k >= 1) { o.disc(c[0], 1, METAL.steel); run(c, (t + i / 3) % 1, 1.7, SPARK, 0.9); } });
  FAN.forEach((c, i) => { const k = stage(step, 36 + i, 39 + i); if (k <= 0) return; pipe(o, `fan${i}/${k}`, part(c, k), 1.4); if (step >= 44) run(c, (t + i / 3) % 1, 1.4, SPARK, 0.9); });
  if (sacrum > 0) { o.plate('sacrum', SACRUM, METAL.titan, { round: 1.2, k: sacrum }); if (sacrum >= 1) { const y = 109.4 + beat * 1.2; o.rod([1.5, 108], [1.2, 113], 0.75, METAL.dark); o.rod([1.4, y], [1.2, 113.4], 0.4, METAL.gold); o.disc([1.5, 107.8], 0.7, METAL.steel); } }
  if (crest > 0) { o.plate('crest', CREST, METAL.titan, { round: 1, k: crest }); for (let i = 0; i < 4; i++) if (step >= 28 + i) o.disc([10.8 + i * 3, 102.9 - i * 0.45], 0.55, METAL.steel); }
  if (cable > 0) { const c = part([[21.8, 112.6], [22.2, 117], [21.6, 123.6]], cable); pipe(o, `cable/${cable}`, c, 2.2); for (let i = 0; i < 4 * cable; i++) o.rod([21, 115 + i * 2.3], [23, 115 + i * 2.3], 0.4, METAL.titan); }
  if (hip > 0) {
    const r = 3.8 * hip; o.disc(HIP, r + 0.5, METAL.dark); o.wheel(HIP, r, 15, t / 5, METAL.titan); o.disc(HIP, r * 0.42, step >= 40 ? METAL.cyan : METAL.steel);
    if (step >= 36) o.wheel([13, 110.6], 1.6, 5, 0.1 - t * 3 / 5, METAL.gold);
    if (step >= 40) o.glow(HIP, 5 + beat, GLOW, 0.3 + 0.3 * beat);
  }
}
