// The front of the thigh. From the inside out: gracilis and the adductors, the ribbon of the sartorius, the teardrop of the
// vastus medialis, the rectus femoris with fibers like a feather around its middle tendon, and the vastus lateralis with the
// tight band of the outer thigh. All of the quadriceps ends in one broad tendon above the kneecap.
// Real view: a torn outer thigh, a torn teardrop and a strapped rectus; later steel cables, two pistons and a turbine.
import { METAL, stage, swing } from './kit.js';
import { hex } from '../pixel.js';

// One closed outline, so the furrows between the muscles are flesh and not holes.
export const region = { front: [[[1.2, 112], [4.5, 112.5], [9, 112.9], [11.2, 110.3], [12.6, 109.8], [16, 112.8], [19.8, 115.2], [22.4, 112.8], [23.8, 118], [24.2, 124], [23.4, 133], [21.4, 140], [19.2, 145], [16.4, 144], [12.4, 145.6], [9, 148], [6, 148.2], [4.6, 144], [4, 136], [2.6, 127.5], [1.6, 119]]] };

const MIDDLE = [[13.2, 110], [14.1, 117], [14.1, 125], [13.6, 132], [12.9, 139]];
export function front(p) {
  // Inside: the deep adductor, the long adductor as a fan from the pubic bone, the gracilis along the edge.
  p.belly([[5, 111], [10, 117], [11, 127], [9, 138]], [[2, 111], [3.4, 122], [4.6, 132], [5.6, 142]], { n: 5, tone: -0.2, seed: 11 });
  p.belly([[5.6, 111.6], [10.6, 114], [12, 121], [11.4, 129]], [[2, 111.6], [4.6, 118], [7.4, 125], [10, 132]], { n: 5, tone: 0.02, seed: 12 });
  p.belly([[3.2, 111], [4, 119], [5, 128], [6, 137], [6, 147]], [[0.9, 111], [1.2, 119], [2.2, 127.5], [3.6, 136], [4.2, 146]], { n: 3, tone: 0.03, seed: 13 });
  // Outer thigh: three slips that come from the side and run down and inward, one over the other.
  p.belly([[17, 111], [16.4, 120], [15.4, 131], [13.4, 143]], [[24, 112], [25, 124], [22, 137], [15, 146]], { n: 5, round: 0.8, tone: -0.12, seed: 14 });
  p.belly([[21.6, 112], [20, 120], [18, 130], [14.4, 140.5]], [[23.6, 113], [25, 124], [21.8, 136], [15, 144]], { n: 4, round: 0.8, seed: 15 });
  p.belly([[24, 118], [21.8, 127], [18.6, 136], [14.8, 142]], [[25, 122], [24.6, 133], [22, 141.4], [18.4, 147], [15.4, 147]], { n: 4, round: 0.85, tone: 0.03, seed: 16 });
  // Rectus femoris: the round form first, then the feather.
  const A = [[12.4, 109], [10.3, 116], [9.5, 124], [10.2, 132], [11.4, 138], [12, 143]], B = [[14, 109], [17.8, 116], [18.7, 124], [17.6, 132], [15.4, 138.4], [13.8, 143]];
  p.belly(A, B, { n: 2, round: 0.75, grain: 0.25, tone: 0.04, seed: 20 });
  const on = (c, y) => { let i = 0; while (i < c.length - 2 && c[i + 1][1] < y) i++; const [a, b] = [c[i], c[i + 1]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
  for (const [edge, skew] of [[A, 0], [B, 0.7]]) for (let i = 0; i < 16; i++) {
    const y = 110.5 + skew + i * 1.75 + (p.wave(i * 1.7, skew, 3) - 0.5) * 0.9, e = Math.min(142, y + 6.4), m = (y + e) / 2 + 0.7, x0 = on(MIDDLE, y), x1 = on(edge, e), xm = x0 + (on(edge, m) - x0) * 0.62;
    p.groove([[x0, y], [xm, m - 1], [x1, e]], { width: i % 3 ? 0.3 : 0.42, k: i % 3 ? 0.3 : 0.48 });
    p.ridge([[x0, y + 0.7], [xm, m - 0.3], [x1, e + 0.7]], { width: 0.3, k: 0.13 });
  }
  p.line(MIDDLE, { kind: 'tendon', width: 0.7, tone: -0.04 });
  // Sartorius: a flat ribbon from the hip across to the inside of the knee.
  p.belly([[13.6, 108], [11.8, 114], [9.8, 121], [7.4, 129], [5.8, 137], [5.6, 149]], [[11, 108], [9.2, 114], [7, 121], [4.8, 129], [3.4, 137], [3.8, 149]], { n: 3, round: 0.55, tone: 0.07, seed: 22 });
  // Teardrop: a round bulge that swells out over the sartorius, its fibers run down and outward to the kneecap.
  p.belly([[9.6, 124], [10.2, 131], [11.4, 137], [12.4, 142]], [[9.2, 124], [7, 132], [7.6, 139], [11.8, 144]], { n: 3, tone: -0.04, seed: 17 });
  p.belly([[8.8, 127], [9, 133], [10.2, 138.4], [13, 142]], [[8.2, 127], [5.6, 134], [6.2, 140.4], [13, 145.4]], { n: 4, round: 0.8, tone: 0.02, seed: 18 });
  p.belly([[6.6, 132.4], [6.8, 137.6], [8.6, 141], [13, 143.4]], [[6.2, 132.4], [3.8, 138.4], [3.8, 145], [6.6, 149.4], [13, 149]], { n: 5, round: 0.8, tone: 0.08, seed: 19 });
  // The tendon of all four heads: a clean blade that widens above the kneecap.
  p.lump([[13.1, 131], [13.8, 136], [15, 141], [16, 146.4], [10.8, 147.4], [11.6, 141.4], [12.4, 136]], { kind: 'tendon', round: 1.2, fiber: 92, step: 1.1, tone: -0.02 });
  // The long vein of the leg and a small one on the outer thigh.
  p.line([[8, 112.6], [6.4, 117], [5.8, 122], [4.2, 128], [4.4, 134]], { width: 0.75, tone: 0.05 });
  p.line([[6.1, 119], [4.4, 121.6], [3.2, 123]], { width: 0.5 });
  p.line([[23.2, 121], [22.4, 125], [21.2, 128], [20.8, 132], [19.2, 135.4]], { width: 0.5 });
  p.line([[21.2, 128], [19.8, 130], [19.4, 132]], { width: 0.4 });
}
export function back() {}

const RED = hex('#ff3a3c'), HOLE = hex('#1c0210'), RAW = hex('#ff9a84'), BLOOD = hex('#d8203a'), DROP = hex('#d01830'), CYAN = hex('#8cf0ff'), WHITE = hex('#e6fdff'), CLOTH = [hex('#5c5648'), hex('#a39a84'), hex('#cfc6ae'), hex('#e8e0ca'), hex('#fbf6e6')];
const VEIN = [[8, 112.6], [6.4, 117], [5.8, 122], [4.2, 128], [4.4, 134]];
// Tears: center, how the fibers run there (sideways per unit down), width, height, step where it starts to close, step where it is closed.
const TEARS = [[[20, 130], -0.36, 6.4, 5, 8, 18], [[7.4, 139.4], 0.5, 4.6, 3.6, 13, 22], [[14, 126.6], 0, 5, 3, 3, 11]];
const at = (c, k) => { const q = Math.min(0.9999, Math.max(0, k)) * (c.length - 1), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };
// A steel cable between two ends of a muscle: a thin closed shape, so its metal is remembered.
const cable = (c, w) => [...c.map(([d, y]) => [d - w, y]), ...[...c].reverse().map(([d, y]) => [d + w, y])];
const OUTER = [[[19.4, 118], [18.8, 125], [17.4, 133], [15.4, 140]], [[21, 117.4], [20.6, 126], [18.8, 135], [16, 141.4]], [[22.6, 118], [22.4, 128], [20.4, 136.6], [16.8, 142.6]]];
const INNER = [[[9.6, 130], [8.9, 135], [10, 139.4], [11.8, 142.6]], [[8, 132.6], [7.2, 137.6], [8.4, 141.6], [11.4, 144.2]], [[6.8, 137], [6, 141.4], [7.6, 144], [10.8, 145]]];

export function real(o, { view, step, t }) {
  if (view !== 'front') return;
  const beat = swing(t), run = Math.sin(t * Math.PI);
  // Blood runs up the long vein in every phase.
  o.glow(at(VEIN, 1 - t), 1.1, step > 24 ? CYAN : hex('#9db4ff'), 0.5 * run);
  if (step < 24) {
    o.bruise([21, 135], 5, 0.75 * (1 - stage(step, 5, 18))); o.bruise([7, 143], 4.5, 0.75 * (1 - stage(step, 9, 21)));
    TEARS.forEach(([[d, y], lean, w, h, from, to], n) => { const k = 1 - stage(step, from, to); if (k <= 0) return;
      o.glow([d, y], w * 0.75, RED, (0.3 + 0.25 * swing(t, n / 3)) * k);
      // Each fiber has its own gap: long in the middle, short at the ends, with a raw light tip.
      o.line([[d - w * 0.42, y + 0.38 * 0.9], [d, y], [d + w * 0.42, y - 0.38 * 0.9]], h * k * 0.8, BLOOD, 0.5 * Math.min(1, k * 2)); const many = Math.round(w / 0.62); for (let i = 0; i < many; i++) { const u = (i + 0.5) / many * 2 - 1, open = h * Math.sqrt(1 - u * u) * (0.6 + 0.4 * ((i * 7) % 5) / 4) * (k * 1.25 - Math.abs(u) * 0.25) * 0.42; if (open < 0.25) continue; const x = d + u * w / 2, m = y - u * 0.9 + (((i * 3) % 4) - 1.5) * 0.25; o.rod([x - lean * open, m - open], [x + lean * open, m + open], 0.36, HOLE); o.dot([x - lean * open, m - open - 0.2], RAW); o.dot([x + lean * open, m + open + 0.1], RAW); }
      if (k > 0.35) { const f = (t + n * 0.37) % 1; o.disc([d + lean * f * 4, y + h * 0.35 + f * f * 5], 0.36, DROP, k * Math.sin(f * Math.PI)); } });
    // A strap around the upper thigh. It comes off turn by turn while the tears close.
    for (let i = 0; i < 3; i++) if (step < 21 - i * 3) o.plate(`strap${i}`, [[1, 117.4 + i * 1.7], [12, 118.2 + i * 1.7], [25, 117 + i * 1.7], [25, 118.7 + i * 1.7], [12, 119.9 + i * 1.7], [1, 119.1 + i * 1.7]], CLOTH, { round: 0.6 });
  }
  if (step <= 24) return;
  // Steel cables replace the outer thigh and then the teardrop, strand by strand.
  const grow = (list, id, from, w, round) => list.forEach((c, i) => { const k = stage(step, from + i * 2, from + 2 + i * 2); if (k > 0) o.plate(id + i + (k < 1), cable(k < 1 ? [c[0], c[1], at(c, 0.55)] : c, w), METAL.titan, { round }); });
  grow(OUTER, 'outer', 26, 0.85, 1); grow(INNER, 'inner', 31, 0.75, 0.9);
  // Rings around the cables, and a glint that slides along one cable after the other.
  const all = [...OUTER.map((c, i) => [c, 28 + i * 2]), ...INNER.map((c, i) => [c, 33 + i * 2])];
  all.forEach(([c, from], i) => { if (step < from) return; for (const q of i < 3 ? [0.22, 0.5, 0.76] : [0.3, 0.62]) { const [d, y] = at(c, q + (i % 3) * 0.05); o.rod([d - 0.8, y - 0.1], [d + 0.8, y + 0.1], 0.17, METAL.dark[1]); o.rod([d - 0.6, y + 0.3], [d + 0.5, y + 0.4], 0.12, METAL.titan[4], 0.8); }
    const f = (t + i * 0.29) % 1; o.glow(at(c, f), 1.2, WHITE, 0.85 * Math.sin(f * Math.PI)); });
  // Clamps that hold the cables on the tendon, and at the top of the outer thigh.
  const c1 = stage(step, 25, 27), c2 = stage(step, 34, 36);
  if (c1 > 0) { o.plate('top', [[18.6, 116.4], [22.8, 115], [23.4, 118], [18.8, 119.4]], METAL.titan, { round: 1.2, k: c1 }); o.disc([20.9, 117.2], 0.6, METAL.gold, c1); }
  if (c2 > 0) { o.plate('low', [[10.6, 142.2], [13.2, 141], [16, 141.4], [16, 143.6], [13.2, 143.6], [10.8, 145]], METAL.titan, { round: 1, k: c2 }); for (const d of [11.8, 14.9]) o.disc([d, 142.9], 0.5, METAL.gold, c2); }
  // A piston along the furrow beside the rectus: it works slowly.
  const c3 = stage(step, 37, 40); if (c3 > 0) { const m = 128.5 + 1.6 * beat; o.rod([18.4, 120], [16, 139], 0.45, METAL.steel, c3); o.rod([18.6, 119.4], [18.6 - (m - 119.4) * 0.126, m], 1, METAL.dark, c3); o.disc([18.6, 119.4], 1.1, METAL.titan, c3); o.disc([16, 139.4], 1.1, METAL.titan, c3); if (step >= 42) o.rod([18.4, 121.4], [18.4 - (m - 122.6) * 0.126, m - 1.2], 0.35, METAL.cyan); }
  // The turbine on the rectus, and light that runs down its middle tendon.
  const c4 = stage(step, 40, 42); if (c4 > 0) { o.disc([13.9, 120], 3.3, METAL.dark, c4); o.wheel([13.9, 120], 2.9, 10, t / 5, METAL.titan); o.disc([13.9, 120], 1.2, METAL.cyan); o.glow([13.9, 120], 3.6 + beat, hex('#4fe3ff'), 0.3 + 0.3 * beat); }
  const c5 = stage(step, 43, 47); if (c5 > 0) {
    o.line([[13.9, 123.4], [13.7, 131], [13, 139]], 0.4, CYAN, (0.5 + 0.3 * beat) * c5); o.line([[10.8, 122], [10.4, 128], [11.6, 136]], 0.3, CYAN, (0.35 + 0.3 * swing(t, 0.3)) * c5);
    o.line([[20.2, 121], [19.8, 126], [18, 134], [16, 140]], 0.4, CYAN, (0.6 + 0.35 * swing(t, 0.6)) * c5); o.line([[21.8, 120], [21.6, 127], [19.8, 135], [17, 141]], 0.4, CYAN, (0.6 + 0.35 * swing(t, 0.8)) * c5);
    for (let i = 0; i < 2; i++) { const f = (t + i / 2) % 1; o.glow([13.9 - 0.9 * f * f, 123.4 + 15.6 * f], 1, WHITE, 0.9 * Math.sin(f * Math.PI) * c5); }
  }
}
