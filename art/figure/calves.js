// The lower leg. Front: the shin bone lies bare on the inner side, next to it tibialis anterior, the long toe extensor and
// fibularis longus, with the calf looking out on both sides. Back: the two heads of gastrocnemius (the inner one reaches
// lower) over soleus, and the white sheet that narrows down into the Achilles tendon.
// Real view: shin splints, a torn inner calf and hard knots that heal; then a plated shin, carbon heads with anchors, a
// braided strap, two jump springs and a power core.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

// The old outline without the holes between its shapes.
export const region = {
  front: [[[5.6, 159.4], [8.5, 160.4], [12, 161], [15.5, 160.2], [17.6, 159.2], [19.4, 162.6], [20.2, 168], [19.8, 174.5], [18.2, 181.5], [16.4, 187.6], [15.5, 187.6], [15, 184.8], [12, 184.4], [9, 185.2], [8.5, 186.4], [6.6, 180.6], [4.6, 174], [3.9, 168.4], [4.5, 163]]],
  back: [[[5.6, 158.2], [12, 158.5], [18, 158.2], [20, 162], [20.8, 167], [20, 174], [18.2, 180], [15.9, 187.6], [15, 187.4], [14.4, 186.4], [9.6, 186.4], [9, 187.4], [8.2, 187.2], [6.2, 180.4], [4.4, 174.4], [3.6, 168], [4.2, 162]]],
};

export function front(p) {
  // Behind: soleus and the inner and outer edge of gastrocnemius.
  p.belly([[5, 166], [4.6, 173], [6, 180], [7.8, 186], [8.6, 191]], [[10.4, 165], [10.4, 173], [10.4, 181], [10.6, 187], [10.6, 191]], { n: 4, round: 0.6, tone: -0.08, seed: 3 });
  p.belly([[17, 158], [20.4, 163.4], [20.8, 170], [19.8, 177], [16.6, 190]], [[15, 160], [16, 167], [16.2, 174], [15.6, 181], [14.6, 190]], { n: 4, round: 0.7, tone: -0.08, seed: 5 });
  p.belly([[5.4, 158], [3.6, 163.4], [3.5, 169], [4.8, 174.6], [7.6, 181]], [[9.6, 159], [9.8, 165], [9.6, 170.4], [9, 175.6], [8, 181.2]], { n: 4, round: 0.85, tone: 0.05, grain: 0.8, seed: 4 });
  // Outer side: fibularis longus with its long tendon, then the toe extensor.
  p.belly([[17.4, 158], [18.9, 163.6], [18.8, 170], [17.5, 178], [16, 190]], [[15, 160], [15.2, 166], [15.2, 172], [15, 179], [14.9, 190]], { n: 3, round: 0.85, tone: 0.02, seed: 6 });
  p.line([[17.2, 173.6], [17, 176.6], [16.6, 180]], { kind: 'tendon', width: 0.5, tone: -0.12 }); p.line([[16.9, 178.4], [16.3, 183], [15.7, 189]], { kind: 'tendon', width: 1, tone: -0.08 });
  p.belly([[15, 159], [16.4, 164], [16.4, 171], [15.7, 179], [14.6, 191.5]], [[12.8, 161], [12.6, 168], [12.4, 176], [12, 183], [12, 191.5]], { n: 3, round: 0.8, tendon: [0, 0.17], tone: -0.07, seed: 7 });
  // The shin bone, and tibialis anterior rolling over its sharp edge.
  p.lump([[8.4, 158.6], [12, 158.6], [11.4, 164], [11, 172], [11.4, 182], [11.6, 192], [9.2, 192], [9.7, 183], [9.3, 174], [8.9, 166]], { kind: 'bone', round: 1.1, tone: -0.1 });
  p.belly([[11.2, 159], [10.3, 163.6], [10.2, 170], [10.8, 178], [11, 185], [10.8, 192]], [[13.8, 159], [15.2, 163.6], [15.3, 169.6], [14.2, 177], [12.8, 184], [12.2, 192]], { n: 5, round: 0.95, tendon: [0, 0.22], tone: 0.06, grain: 0.85, seed: 8 });
  p.groove([[12.8, 161], [13.5, 166], [13.2, 172], [12.2, 180]], { width: 0.35, k: 0.4 });
  p.ridge([[11.3, 163], [11.2, 168], [11.5, 173]], { width: 0.7, k: 0.18 });
  p.line([[5.4, 159], [6.6, 164], [6.2, 169], [7.6, 174], [8.4, 181], [9.4, 188]], { width: 0.5 });
}

export function back(p) {
  // Fibularis along the outer edge, soleus on both sides.
  p.belly([[18.6, 160], [21.2, 165], [20.8, 173], [18.8, 180], [15.8, 191]], [[17, 162], [17.6, 168], [17, 175], [15.6, 182], [14.4, 191]], { n: 3, round: 0.7, tone: -0.12, seed: 2 });
  p.belly([[3.6, 166], [4, 174], [5.8, 180], [7.8, 186], [9, 191]], [[12.4, 166], [12.4, 175], [12, 181], [11.4, 186], [11, 191]], { n: 5, round: 0.6, tone: 0, seed: 3 });
  p.belly([[19, 166], [18.8, 174], [17.4, 180], [15.8, 185.4], [14.8, 191]], [[12, 166], [12.2, 175], [12.4, 181], [12.8, 186], [13, 191]], { n: 5, round: 0.6, tone: 0, seed: 4 });
  // The tendon sheet, broad under the two heads and narrow at the bottom.
  p.lump([[7.6, 176.5], [12, 170], [16.6, 174.6], [15.3, 179], [13.9, 183.4], [13.6, 192], [10.4, 192], [10.4, 184.6], [9.2, 181]], { kind: 'tendon', round: 1.6, tone: -0.05, fiber: 90, step: 1 });
  p.groove([[12.3, 174], [12.1, 180], [12, 187]], { width: 0.45, k: 0.25 });
  // The two heads, each with a deep furrow and a shine on the bulge.
  p.belly([[12.4, 157], [12.1, 163], [12.1, 169], [12.9, 174], [15.4, 177.8]], [[17.6, 157], [20.3, 162.6], [20.6, 169], [19.2, 174.4], [16, 177.8]], { n: 5, round: 0.85, tone: 0.02, grain: 0.85, seed: 5 });
  p.belly([[6, 157], [3.7, 162.6], [3.6, 169.4], [5.2, 176], [8.8, 181.2]], [[12, 157], [12.3, 163], [12.4, 169], [12, 175.6], [9.6, 181.2]], { n: 6, round: 0.85, tone: 0.05, grain: 0.85, seed: 6 });
  p.groove([[8.6, 160], [9.6, 166], [9.8, 172], [9.4, 177]], { width: 0.45, k: 0.4 });
  p.groove([[15.4, 160], [15, 166], [15.2, 171], [15.7, 175]], { width: 0.4, k: 0.35 });
  p.line([[12, 157], [12.3, 162], [12.1, 168], [12.6, 173], [13.9, 178.6], [13.8, 187]], { width: 0.55 });
}

// ---- the real view ---------------------------------------------------------------
const RED = hex('#ff4a50'), BLOOD = ramp('#3a0210', '#8a0a1c', '#d02434', '#ff6a60'), WET = ramp('#1c0008', '#3a0410', '#5e0a18', '#8a1424', '#b02434'), THREAD = hex('#e88a78'), THREAD_LOW = hex('#b8403c'), KNOT = ramp('#8a1c2e', '#b02c38', '#e04a48', '#ff9a80'), ICE = hex('#8cf0ff'), GLOW = hex('#4fe3ff'), SHINE = hex('#ffc0a4');
const CARBON = ramp('#0c1626', '#24405c', '#426a8c', '#6c98b8', '#c0e0f0'), VIEW = {
  front: { vein: [[5.4, 159], [6.6, 164], [6.2, 169], [7.6, 174], [8.4, 181], [9.4, 188]], twitch: [[12.2, 162], [12.4, 168], [12, 174], [11.6, 180]],
    tears: [[13, 167, 2, 1.3, 1, 5, 16], [12.3, 177, 1.3, 1, -0.7, 2, 10], [6.4, 171, 2, 1.2, -0.9, 10, 21]], bruises: [[9.6, 178, 4, 4, 18], [17.4, 168, 4, 2, 13]], knots: [] },
  back: { vein: [[12, 157], [12.3, 162], [12.1, 168], [12.6, 173], [13.9, 178.6], [13.8, 187]], twitch: [[7.4, 161], [6.6, 167], [7.2, 173], [8.8, 178]],
    tears: [[7.8, 172, 3, 1.8, 1.7, 8, 20], [16.2, 164.6, 2.4, 1.4, 1.3, 3, 13], [12, 182.2, 1.3, 0.9, -0.5, 12, 22]], bruises: [[7, 175, 5, 5, 18], [17.6, 172, 4, 2, 12]], knots: [[8.6, 163.4, 14, 23], [17.4, 172, 10, 20]] },
};
const point = (c, k) => { const q = Math.min(c.length - 1.001, k * (c.length - 1)), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };
const slips = (A, B, n) => Array.from({ length: n }, (_, i) => { const at = (u) => A.map((a, j) => [a[0] + (B[j][0] - a[0]) * u, a[1] + (B[j][1] - a[1]) * u]); return [...at((i + 0.06) / n), ...at((i + 0.94) / n).reverse()]; });
const INNER = slips([[6, 160.8], [4.6, 164], [4.5, 169.4], [6, 175], [8.4, 179]], [[11.2, 160.8], [11.4, 164], [11.5, 169.4], [11, 175], [9.6, 179.4]], 3), OUTER = slips([[13, 160.8], [12.9, 164], [13, 169], [13.9, 173.4], [15.4, 176]], [[17.8, 160.8], [19.4, 164], [19.6, 169], [18.5, 173.4], [16.4, 176.4]], 3);
const SHIN = slips([[11.9, 162.8], [11.9, 166], [12, 172], [12, 180]], [[14.4, 162.8], [15, 166], [14.8, 172], [12.9, 180]], 2), SIDE = slips([[5, 162.8], [4.6, 166], [4.8, 171], [6.6, 177.4]], [[8.6, 162.8], [8.6, 166], [8.5, 171], [7.6, 177.6]], 2);
const carbon = (o, key, list, k) => { list.forEach((c, i) => { const q = Math.min(1, Math.max(0, k * list.length - i)); if (q > 0) o.plate(key + i, c, CARBON, { round: 1.3, k: q }); }); }; // one bundle after the other
const run = (o, c, k, r, color, a) => o.glow(point(c, k), r, color, a * Math.sin(k * Math.PI)); // light that fades in and out along a path

export function real(o, { view, step, t }) {
  const v = VIEW[view], beat = swing(t);
  for (const [x, y, r, a, b] of v.bruises) o.bruise([x, y], r, 0.85 * (1 - stage(step, a, b)));
  for (const [x, y, a, b] of v.knots) { const k = 1 - stage(step, a, b); if (k > 0) { o.glow([x, y], 2.6 + 0.5 * beat, RED, 0.55 * k); o.plate(`knot${x}`, [[x, y - 2.4], [x + 1.3, y], [x, y + 2.4], [x - 1.3, y]], KNOT, { round: 1.2, k }); } }
  v.tears.forEach(([x, y, w, h, tilt, a, b], i) => { // an open tear between frayed fibers; new threads close it one by one
    const k = 1 - stage(step, a, b); if (k <= 0) return; const open = Math.min(1, k * 2.5), q = (t + i * 0.37) % 1;
    o.glow([x, y], w * 1.5, RED, 0.45 * k); o.plate(`tear${i}`, [[x - w, y - tilt], [x - w * 0.4, y - h - tilt * 0.4], [x + w * 0.3, y - h * 0.7 + tilt * 0.3], [x + w, y + tilt], [x + w * 0.4, y + h + tilt * 0.4], [x - w * 0.4, y + h * 0.7 - tilt * 0.4]], WET, { round: 0.6, k: open });
    for (let n = 0; n < 5; n++) { const u = (n - 2) / 2.6, X = x + u * w, Y = y + u * tilt, r = h * 1.05, c = n % 2 ? THREAD : THREAD_LOW, len = k < 0.8 - n * 0.13 ? r : r * (0.45 + 0.15 * ((n * 2) % 3)); if (n % 2 || k < 0.7) o.rod([X, Y - r], [X + 0.3 - 0.1 * n, Y - r + len], 0.16, c, open); if (!(n % 2) || k < 0.7) o.rod([X, Y + r], [X - 0.2 + 0.1 * n, Y + r - len], 0.16, c, open); }
    if (k > 0.3) o.disc([x + 0.3, y + h * 0.5 + q * 3.2], 0.55 * Math.sin(q * Math.PI) + 0.05, BLOOD, Math.sin(q * Math.PI)); // a drop wells up and runs down
  });
  run(o, v.vein, t, 1.3, hex('#a8c4ff'), 0.6);
  if (step < 35) run(o, v.twitch, (t + 0.4) % 1, 2.2, SHINE, 0.22);
  if (step > 24) (view === 'front' ? shin : calf)(o, step, t, beat);
}

function shin(o, step, t, beat) {
  // Plates climb the shin bone, a rod follows the thin outer bone.
  for (let i = 0; i < 6; i++) { const k = stage(step, 24.5 + i, 25.5 + i), y = 183.6 - i * 4.2; if (k > 0) { o.plate(`shin${i}`, [[9.1, y - 3.7], [11.4, y - 3.9], [11.6, y - 0.3], [9.4, y]], METAL.titan, { round: 0.7, k }); o.dot([10.4, y - 1.9], METAL.dark[0], k); } }
  const f = stage(step, 30, 33); if (f > 0) { o.rod([16, 184], [16 + f, 184 - 21 * f], 0.5, METAL.steel); for (let i = 0; i < 4; i++) if (f > i / 4) o.disc([16.2 + i * 0.27, 182 - i * 6], 0.75, METAL.titan); }
  // Carbon over tibialis anterior and the inner calf, held by bands.
  const a = stage(step, 33, 36), b = stage(step, 36, 39);
  carbon(o, 'tib', SHIN, a); carbon(o, 'side', SIDE, b);
  if (step >= 40) for (const [y, x0, x1] of [[163.2, 4.6, 19.2], [180.4, 7.2, 17.8]]) { const k = stage(step, 39, 42), m = (x0 + x1) / 2, w = ((x1 - x0) / 2) * k; o.rod([m - w, y], [m + w, y], 0.95, METAL.titan); o.disc([m - w + 0.4, y], 0.7, METAL.steel); o.disc([m + w - 0.4, y], 0.7, METAL.steel); }
  if (step >= 43) { o.disc([11.8, 164], 2.1, METAL.dark); o.wheel([11.8, 164], 1.8, 10, t / 5, METAL.titan); }
  if (step >= 46) { const k = stage(step, 45, 47); o.disc([11.8, 164], 0.85, METAL.cyan, k); o.glow([11.8, 164], 3 + beat, GLOW, 0.45 * k); }
  if (step >= 44) { const c = [[13, 166], [13.6, 171], [12.8, 176], [12.2, 180]]; o.line(c, 0.35, ICE, 0.4 + 0.35 * beat); run(o, c, (t * 2) % 1, 1.5, GLOW, 0.9); const e = [[6.6, 164], [6.5, 169], [7, 176]]; o.line(e, 0.35, ICE, 0.4 + 0.35 * beat); run(o, e, (t * 2 + 0.5) % 1, 1.5, GLOW, 0.9); }
}

const coil = (o, [x0, y0], [x1, y1], push, lit) => { // a jump spring that squeezes and lets go
  const n = 5, e = y1 - push; o.rod([x0, y0], [x1, y1], 0.45, METAL.dark);
  for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, x = x0 + (x1 - x0) * q, y = y0 + (e - y0) * q; o.rod([x - 1.2, y - 0.3], [x + 1.2, y + 0.3], 0.42, METAL.gold); }
  o.rod([x1 - 1.3, e], [x1 + 1.3, e], 0.5, METAL.titan); if (lit) o.glow([(x0 + x1) / 2, (y0 + e) / 2], 2.6, GLOW, lit);
};
function calf(o, step, t, beat) {
  // First plates behind, seen as a strip between the heads; then both heads turn to carbon.
  for (let i = 0; i < 4; i++) { const k = stage(step, 24.5 + i * 1.8, 26 + i * 1.8), y = 174 - i * 3.8; if (k > 0) { o.plate(`mid${i}`, [[11.5, y - 3.2], [13.1, y - 3.2], [13.1, y], [11.5, y]], METAL.titan, { round: 0.6, k }); o.dot([12.3, y - 1.6], METAL.dark[0], k); } }
  carbon(o, 'in', INNER, stage(step, 32, 34)); carbon(o, 'out', OUTER, stage(step, 34, 36));
  if (step >= 44) for (const [i, c] of [[[8, 161], [7, 167], [7.4, 173], [8.8, 178]], [[16, 161], [17.4, 166], [17, 171], [16, 175.4]]].entries()) { o.line(c, 0.35, ICE, 0.4 + 0.35 * beat); run(o, c, (t * 2 + i * 0.5) % 1, 1.6, GLOW, 0.9); }
  // Anchors at the lower ends, then the braided strap.
  o.plate('hookIn', [[6.6, 175.8], [8.6, 176.6], [11, 179.6], [11, 182], [8.8, 180.6]], METAL.titan, { round: 0.9, k: stage(step, 33, 35) });
  o.plate('hookOut', [[18, 173.6], [16, 174.6], [13.4, 178.4], [13.4, 181], [15.8, 179]], METAL.titan, { round: 0.9, k: stage(step, 35, 37) });
  const s = stage(step, 38, 40); if (s > 0) for (let i = 0; i < 5; i++) if (s > i / 5) { const y = 186 - i * 1.7; o.rod([10.8, y - 0.7], [12.2, y], 0.6, METAL.steel); o.rod([13.6, y - 0.7], [12.2, y], 0.6, METAL.titan); }
  // The bar below the knee, the bar on the strap, the springs and the core.
  const bar = (y, x0, x1, k) => { if (k <= 0) return; const m = (x0 + x1) / 2, w = ((x1 - x0) / 2) * k; o.rod([m - w, y], [m + w, y], 1.2, METAL.titan); o.disc([m - w + 0.6, y], 0.7, METAL.dark); o.disc([m + w - 0.6, y], 0.7, METAL.dark); };
  const push = step >= 48 ? 1.6 * beat : 0.5 * beat, lit = step >= 47 ? 0.3 + 0.3 * beat : 0;
  if (step >= 43) coil(o, [8, 178.4], [9.4, 186.6], push, lit); if (step >= 44) coil(o, [16.6, 178.4], [15.2, 186.6], push, lit);
  bar(161, 5, 19.2, stage(step, 40, 41)); bar(178, 6.4, 18, stage(step, 41, 42));
  if (step >= 41) for (const [x, d] of [[11.2, 1], [13.2, -1]]) o.wheel([x, 161], 1.1, 5, (d * t) / 5 + (d < 0 ? 0.1 : 0), METAL.steel);
  if (step >= 45) { o.disc([12.3, 169], 2.7, METAL.dark); o.wheel([12.3, 169], 2.3, 10, t / 5, METAL.titan); }
  if (step >= 46) { const k = stage(step, 45, 47); o.disc([12.3, 169], 1.2, METAL.cyan, k); o.glow([12.3, 169], 3.8 + 1.2 * beat, GLOW, 0.5 * k); }
}
