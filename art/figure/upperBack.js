// The upper back: the trapezius in its three parts, with the tendon diamond at the base of the neck, over the wide fan of
// the latissimus that winds up toward the armpit. In front only the slope of the trapezius beside the neck.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

export function front(p) {
  p.belly([[5, 38], [6.4, 40.6], [11, 43], [21, 44.8]], [[4, 45], [8, 45.4], [14, 45.4], [21, 45.2]], { n: 3, tone: -0.12, seed: 3 });
  p.belly([[7.2, 33.6], [10, 38.4], [16, 41.4], [22, 44.2]], [[5.4, 41], [8.6, 42.8], [14, 44], [21.6, 45]], { n: 4, tendon: [0, 0.07], tone: 0.04, seed: 2 });
}

export function back(p) {
  // Latissimus: four slips, the outer one steepest. All of them gather below the armpit.
  p.belly([[6.6, 83], [14, 80.6], [20.6, 73.6], [27.4, 65]], [[12, 91], [18.4, 89.6], [22.4, 80.4], [27.8, 66]], { n: 4, tone: -0.04, seed: 3 });
  p.belly([[6.4, 79.6], [12, 77.6], [19, 71.8], [27.2, 64.6]], [[8.4, 87.6], [15, 82.8], [21.4, 74.6], [27.6, 65.6]], { n: 5, tone: 0.02, seed: 4 });
  p.belly([[3, 74], [10, 74], [18, 70.8], [27, 64.4]], [[7, 83.4], [12.4, 79.6], [19.6, 73], [27.4, 65.2]], { n: 4, tone: 0.04, seed: 5 });
  p.belly([[3.4, 66.6], [10, 69.8], [17, 70], [27, 64]], [[2.6, 77], [10, 76], [18.4, 72], [27.2, 64.9]], { n: 4, tone: 0.06, seed: 6 });
  // Trapezius: ascending, transverse and descending part, one over the other.
  p.belly([[0, 79], [4, 69.4], [8, 59.4], [12.6, 53.4]], [[0, 54], [4, 53.6], [8, 52.4], [11.6, 51]], { n: 6, tone: 0.05, seed: 7 });
  p.belly([[0, 58], [5, 56], [10, 53.4], [16, 50.4]], [[0, 44], [6, 45], [13, 46], [21, 46.8]], { n: 6, tendon: [0, 0], tone: 0.03, seed: 8 });
  p.belly([[6, 34.6], [9.6, 38.4], [16, 41.6], [23, 45.4]], [[0, 40.4], [3.4, 45.4], [10, 47.6], [20.6, 47.6]], { n: 6, tone: 0.06, seed: 9 });
  p.line([[9.6, 54], [11.6, 52], [15.4, 50.3]], { kind: 'tendon', width: 0.9, tone: -0.06 }); // where it holds the ridge of the shoulder blade
  // The tendon diamond around the lowest neck vertebra, and the small one at the lower tip.
  p.lump([[0, 41.6], [1.6, 44], [3.6, 47.6], [2, 51.6], [0, 55]], { kind: 'tendon', round: 2, tone: -0.12 });
  for (const y of [45.6, 48, 50.4]) p.groove([[1.4, y], [3.2, y - 0.3]], { width: 0.3, k: 0.22 });
  p.lump([[0, 72.4], [1.3, 74], [0.6, 77.4], [0, 78.4]], { kind: 'tendon', round: 0.6, tone: -0.08 });
  p.line([[17.6, 44.4], [13.4, 43.4], [10.6, 44.4], [7.4, 43]], { width: 0.4, k: 0.35 });
  p.line([[18, 85.6], [18.4, 81], [20.8, 76.6], [22, 72.4]], { width: 0.4, k: 0.35 });
}

const TEARS = [[[6, 48], [8, 50.4], [8.6, 52], [11, 53.4]], [[2, 58.6], [4, 60.6], [4.4, 62.4], [6, 63.6]], [[13, 71.6], [14.4, 74], [16.6, 74.8], [17.4, 77.4]], [[10.6, 40.4], [11.4, 42.6], [13.4, 43.6], [13.8, 45.8]], [[11.6, 80], [13.6, 81.6], [14, 83.6], [16.4, 85.4]]];
const FLAME = ramp('#0a4a8a', '#1590d0', '#38d0f4', '#a8f6ff', '#ffffff'), LIGHT = hex('#8cf0ff');
// Blades along the fan of the latissimus: root, tip, half width.
const BLADES = [[[8.6, 72.8], [24.4, 68.8], 1.3], [[9.6, 76.4], [23.8, 72.2], 1.5], [[11.6, 80.2], [22.4, 76], 1.5], [[14, 84], [20.6, 79], 1.2]];
const blade = ([a, b, w], k) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * w, ny = (dx / l) * w, at = (s, q) => [a[0] + dx * s * k + nx * q, a[1] + dy * s * k + ny * q]; return [at(0, -0.6), at(0.55, -1), at(1, 0), at(0.6, 1), at(0, 0.6)]; };

export function real(o, { view, step, t }) {
  const beat = swing(t);
  if (view === 'front') {
    o.wound([[9, 40], [11.6, 42], [14.4, 42.6]], 0.7, 1 - stage(step, 6, 16));
    const k = stage(step, 30, 36); if (k > 0) { o.line([[8, 39], [8 + 5 * k, 39 + 3 * k], [8 + 11 * k, 39 + 4.9 * k]], 0.8, METAL.titan); o.disc([8, 39], 0.8, METAL.steel); }
    if (step >= 42) o.glow([8 + 11 * swing(t), 39 + 4.9 * swing(t)], 1.4, LIGHT, 0.8);
    return;
  }
  // Injuries, each heals in its own time; blood wells up in the open ones.
  o.bruise([14, 76], 6, 0.8 * (1 - stage(step, 8, 21))); o.bruise([8, 45], 4.6, 0.7 * (1 - stage(step, 5, 17)));
  TEARS.forEach((c, i) => { if (i === (o.side > 0 ? 1 : 3)) return; const k = 1 - stage(step, 3 + i * 3, 10 + i * 3.2); o.wound(c, 0.9, k); if (k > 0.3) o.disc([c[1][0], c[1][1] + 0.4 + ((t + i / 5) % 1) * 2], 0.3, hex('#e0304a'), k * Math.sin(((t + i / 5) % 1) * Math.PI)); });
  if (step <= 24) return;
  // Titanium blades slide out along the latissimus.
  BLADES.forEach((b, i) => { const k = Math.ceil(stage(step, 35 + i * 2, 39 + i * 2) * 4) / 4; if (k < 0.5) return; o.plate(`blade${i}/${k}`, blade(b, k), METAL.titan, { round: 1.5 }); const [a, e] = b; if (step >= 43) o.line([[a[0] + 1, a[1]], [a[0] + (e[0] - a[0]) * 0.85, a[1] + (e[1] - a[1]) * 0.85]], 0.3, LIGHT, 0.4 + 0.55 * swing(t, -i / 5)); o.disc(a, 0.8, METAL.steel); });
  // Cable over the upper trapezius to a bolt near the shoulder.
  const c = stage(step, 25, 29); if (c > 0) { o.line([[4.6, 46.6], [4.6 + 6 * c, 46.6 - 3 * c], [4.6 + 14 * c, 46.6 - 1.8 * c]], 0.8, METAL.titan); o.disc([4.6 + 14 * c, 46.6 - 1.8 * c], 1.1, METAL.steel); o.glow([4.6 + 14 * c * t, 46.6 - (3.4 * Math.sin(t * Math.PI * 0.8)) * c], 1.3, LIGHT, 0.8 * Math.sin(t * Math.PI)); }
  // Thruster beside the spine, with a gear, and the reactor between the shoulder blades.
  const h = stage(step, 28, 33); if (h > 0) { const y = 49 + 12 * h; o.rod([5, 49], [5, y], 1.9, METAL.titan); for (let q = 51; q < y - 0.5; q += 3) o.line([[3.2, q], [6.8, q]], 0.5, METAL.dark[1]); o.disc([5, 49], 1.9, METAL.steel); }
  if (step >= 34) { o.rod([5, 61.4], [4.8, 63.4], 1.4, METAL.steel); o.disc([5, 55.4], 1.6, METAL.dark); o.disc([5, 55.4], 1.05, METAL.gold); for (let q = 0; q < 3; q++) { const a = ((t + q) / 3) * Math.PI * 2; o.disc([5 + Math.cos(a) * 1.3, 55.4 + Math.sin(a) * 1.3], 0.32, METAL.gold[3]); } }
  if (step >= 38) { o.disc([0, 55], 3.2, METAL.dark); o.wheel([0, 55], 2.7, 10, t / 5, METAL.titan); o.disc([0, 55], 1.3, METAL.cyan); o.glow([0, 55], 4.4 + beat, LIGHT, 0.3 + 0.3 * beat); }
  if (step >= 44) { const l = 5 + 1.4 * Math.sin(t * Math.PI * 6); o.glow([4.6, 66], 3.4, LIGHT, 0.45); o.line([[4.8, 64], [4.2, 64 + l]], 2.4, FLAME[1], 0.75); o.line([[4.8, 64], [4.3, 63 + l]], 1.5, FLAME[2], 0.9); o.line([[4.8, 64], [4.5, 61.6 + l]], 0.7, FLAME[4]); }
}
