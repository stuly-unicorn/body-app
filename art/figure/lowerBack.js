// The lower back, seen from behind: two strong columns of the erector spinae (iliocostalis outside, longissimus inside), the
// short slips of the multifidus beside the spine, the thoracolumbar fascia over them as a thin light diamond, and the dimple
// at the back corner of the pelvis. The spine itself (up to 1.6 from the midline) is drawn elsewhere.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

export const region = { back: [[[0, 78], [2.9, 75.8], [7.9, 84.8], [12.7, 89.4], [12.7, 95.4], [9.9, 101.4], [5, 105.6], [0, 107.6]]] };

export function front() {}
export function back(p) {
  // a deep floor, then the columns from the outside to the inside
  p.lump([[0, 74], [4, 74], [14, 87], [14, 97], [10, 104], [0, 110]], { round: 1, tone: -0.3, fiber: 80 });
  p.belly([[9.4, 102.6], [12.4, 97.4], [13.1, 91.6], [10.8, 87], [6.4, 81]], [[6.8, 102.8], [7.9, 97.4], [8.3, 91.6], [7.2, 86], [4.6, 80]], { n: 3, round: 0.85, tone: -0.02, seed: 4 });
  p.belly([[6.9, 103.4], [8.1, 97.4], [8.5, 91.4], [7.2, 85], [4.2, 75.6]], [[3, 105], [3.3, 98], [3.2, 91], [2.6, 84], [1.2, 76]], { n: 4, round: 0.9, tone: 0.07, seed: 7 });
  // multifidus: slips that climb from the sacrum and the facet joints towards the spinous processes
  for (const [y, w, s] of [[86, 2.7, 2], [91.4, 3.1, 3], [96.6, 3.6, 5], [101.6, 4.2, 8], [107, 5, 11]]) p.belly([[w, y], [w - 0.4, y - 4], [1.2, y - 9]], [[0.4, y + 1.6], [0.6, y - 3], [0.5, y - 7]], { n: 2, round: 0.75, tone: 0.03, seed: s });
  // the flat tendon of the columns rises from the sacrum in soft tongues
  p.belly([[9.4, 102.4], [9.3, 99.6], [8.2, 95.6]], [[6.6, 103.6], [7, 100], [8, 95.6]], { n: 2, round: 0.25, tendon: [1, 0], tone: -0.2, grain: 0.5, seed: 12 });
  p.belly([[8, 103.4], [7.6, 98.6], [6.2, 92.6]], [[4.6, 104.8], [4.9, 99.4], [6, 92.6]], { n: 3, round: 0.25, tendon: [1, 0], tone: -0.14, grain: 0.5, seed: 13 });
  p.belly([[5.8, 104.4], [5.2, 100], [4.3, 95.4]], [[3, 105.8], [3.6, 101], [4.1, 95.4]], { n: 2, round: 0.25, tendon: [1, 0], tone: -0.12, grain: 0.5, seed: 14 });
  // a furrow between the two columns
  p.groove([[4.8, 79.6], [7.4, 85.8], [8.6, 91.6], [8.2, 97], [7.4, 100]], { width: 0.7, k: 0.5 });
  // the fascia: a veil that lightens what is under it, with a firm edge and a few crossing fibers
  p.ridge([[2.8, 81], [4.6, 87], [6, 92], [5.6, 96.6]], { width: 3, k: 0.17 });
  p.groove([[2.8, 79.6], [6.6, 85.4], [10.5, 91.4], [10.7, 95.6], [9.1, 100.2]], { width: 0.6, k: 0.4 });
  p.ridge([[2.2, 79], [5.8, 85], [8.4, 88.8], [9.7, 91.8], [9.8, 95.4], [8.6, 99.6]], { width: 0.8, k: 0.55 });
  p.line([[5, 83.6], [8.4, 88.8], [9.8, 91.8], [9.9, 95.4], [8.9, 99]], { kind: 'tendon', width: 0.36, tone: -0.2 });
  for (const [c, d] of [[[4.2, 82.8], [2.2, 86]], [[6.2, 85.8], [2.8, 91]], [[8, 88.4], [3.8, 95.2]], [[9.6, 91.4], [6.4, 97]]]) p.ridge([c, d], { width: 0.3, k: 0.26 });
  // the dimple: a small hollow with a lit lower rim, at the corner of the pelvis
  p.groove([[6.7, 101], [7, 101.5]], { width: 2, k: 0.55 }); p.groove([[6.6, 100.9], [6.8, 101.1]], { width: 1.2, k: 0.6 });
  p.ridge([[6, 102.9], [7.2, 103.1], [8.3, 102]], { width: 0.5, k: 0.5 });
}

const TEARS = [[[2.8, 87.6], [4.8, 87.2], [6.8, 85.8]], [[3, 98.8], [4.8, 99.2], [7, 100]], [[8.8, 91.2], [10.4, 90.6], [12, 89.4]]];
const GAUZE = ramp('#5c5a60', '#98949a', '#cbc5bf', '#ece6da', '#fffaf0'), BLOOD = ramp('#2a0210', '#7a0c1e', '#c41e32', '#f04a4a', '#ffb0a0'), CYAN = hex('#8cf0ff'), LIGHT = hex('#4fe3ff');
// A gap in the fibers: dark inside, ragged ends above and below, dark blood around it.
function torn(o, [a, m, b], k, seed) {
  o.glow(m, 2.6, BLOOD[2], 0.6 * k);
  for (let d = a[0]; d <= b[0]; d += 0.25) { const u = (d - a[0]) / (b[0] - a[0]), y = a[1] + (b[1] - a[1]) * u, j = Math.round(d * 4) + seed, h = Math.sin(u * Math.PI) * 1.25 * k, up = h * (0.55 + (j * 7 % 5) * 0.14), down = h * (0.55 + (j * 11 % 5) * 0.14); for (let q = -up; q < down; q += 0.25) o.dot([d, y + q], BLOOD[0], 0.95); if (h > 0.2) { o.dot([d, y - up - 0.2], BLOOD[j % 3 ? 3 : 4], 0.85 * k); o.dot([d, y + down + 0.1], BLOOD[j % 2 ? 3 : 2], 0.85 * k); } }
}
const BOLTS = [[2.9, 81], [3.3, 86], [3.6, 91], [3.7, 96], [3.7, 101]];
export function real(o, { view, step, t }) {
  if (view !== 'back') return;
  const beat = swing(t), run = (at) => (t + at) % 1;
  // a calm twitch climbs the inner column while the muscle is still flesh
  if (step < 40) { const u = run(0.2), y = 101 - u * 20; o.glow([5.6 - u * 2, y], 2.2, hex('#ffd2b8'), 0.3 * Math.sin(u * Math.PI)); }
  if (step < 24) {
    o.bruise([6, 98], 5, 0.85 * (1 - stage(step, 8, 21))); o.bruise([8.6, 91], 3.8, 0.7 * (1 - stage(step, 4, 14)));
    TEARS.forEach((q, i) => { if (i === 2 && o.side > 0) return; const c = q.map(([d, y]) => [d, y + (o.side > 0 && !i ? -2.4 : 0)]), k = 1 - stage(step, 5 + i * 5, 12 + i * 5); if (k > 0) torn(o, c, k, i); if (k > 0.35) { const u = run(i * 0.37), [d, y] = c[1]; o.disc([d, y + 0.5 + u * 2.6], 0.42 * Math.sin(u * Math.PI) * k + 0.05, BLOOD); } });
    // a support bandage in three layers, that comes off one by one
    if (o.side > 0) [[96.7, 20], [94.9, 15], [93.1, 10]].forEach(([y, off]) => { if (step >= off) return; const e = Math.min(1, (off - step) / 2), row = (at) => [-15, -9, -4, 0, 4, 9, 15].map((d) => [d, y + at - d * d * 0.009]); o.plate(`gauze${off}`, [...row(-0.8), ...row(1.1).reverse()], GAUZE, { round: 0.9, k: e }); for (let d = -11.5; d < 12; d += 2.3) o.rod([d, y + 0.3 - d * d * 0.009], [d + 0.5, y + 0.8 - d * d * 0.009], 0.12, GAUZE[1], 0.5 * e); });
  }
  if (step < 25) return;
  // titanium: a rod beside the spine with golden screws, one level at a time from below
  const up = stage(step, 25, 35);
  o.rod([3.7, 101], [3.7 - 0.8 * up ** 2, 101 - 20 * up], 0.5, METAL.steel);
  BOLTS.forEach(([d, y], i) => { const k = stage(step, 33 - i * 2, 35 - i * 2); if (k > 0) { o.rod([d, y], [d + 2.6 * k, y - 1], 0.6, METAL.titan); o.disc([d + 2.6 * k, y - 1], 0.65, METAL.steel); o.disc([d, y], 1.15, METAL.dark); o.disc([d, y], 0.9 * k, METAL.gold); o.dot([d, y], METAL.gold[0]); } });
  // a damper on the outer column: the piston slides in its sleeve
  const damp = stage(step, 31, 36); if (damp > 0) { const s = 1.1 * beat; o.rod([8.4, 100], [10.2, 95 + s], 0.42, METAL.titan); o.rod([10.2, 95.4 + s], [10.5, 95.4 + s - 6 * damp], 0.8, METAL.steel); for (let i = 0; i < 4; i++) o.line([[8.1 + i * 0.42, 99 - i * (1.1 - 0.25 * beat)], [9.7 + i * 0.42, 99.4 - i * (1.1 - 0.25 * beat)]], 0.36, METAL.titan[3]); }
  // blades that unfold from the screws and carry a cyan edge
  BOLTS.slice(0, 4).forEach(([d, y], i) => { const k = stage(step, 38 + i * 1.5, 41 + i * 1.5); if (k <= 0) return; const n = (4 + i * 0.9) * k, a = [d + 1.4, y - 0.6], b = [d + 1.4 + n, y - 1.6 - n * 0.55]; o.line([a, b], 2.4, LIGHT, 0.22 + 0.25 * swing(t, i * 0.2)); const q = Math.ceil(k * 5) / 5, m = (4 + i * 0.9) * q, at = (u, w) => [a[0] + m * u + w * 0.5, a[1] - (1 + m * 0.55) * u + w]; o.plate(`blade${i}/${q}`, [at(0, -0.6), at(0.5, -1.1), at(0.97, -0.1), at(1, 0), at(1, 0), at(0.97, 0.1), at(0.45, 1), at(0, 0.7)], METAL.titan, { round: 1.1 }); o.rod(at(0.12, -0.2), at(0.8, -0.15), 0.14, METAL.titan[4], 0.85); o.rod(at(0.85, 0), at(1.08, 0), 0.2, METAL.titan[3]); if (step >= 43) o.line([at(0.05, 0.8), at(0.5, 0.75), at(1, 0)], 0.32, CYAN, 0.6 + 0.4 * swing(t, i * 0.2)); });
  // the dimple becomes a turbine
  const hub = stage(step, 36, 39); if (hub > 0) { o.disc([6.6, 101.6], 2.5 * hub, METAL.dark); o.wheel([6.6, 101.6], 2.1 * hub, 10, t / 5, METAL.titan); if (step >= 42) { o.glow([6.6, 101.6], 2.6 + 0.8 * beat, LIGHT, 0.25 + 0.3 * beat); o.disc([6.6, 101.6], 0.7, METAL.cyan); } }
  if (step >= 46) for (let i = 0; i < 2; i++) { const u = run(i * 0.5); o.glow([3.7 - 0.8 * u * u, 101 - 20 * u], 1.3, CYAN, 0.9 * Math.sin(u * Math.PI)); }
}
