// The back of the thigh. From outside to inside: the outer thigh muscle with the iliotibial tract, the biceps femoris (long head over
// short head), the semitendinosus with its long thin tendon on the broad semimembranosus, the adductor magnus and the gracilis.
// Above the knee they part around the hollow, with the vein and the nerve in the depth.
import { METAL, stage, swing } from './kit.js';
import { hex, noise, ramp } from '../pixel.js';

export const region = { back: [[[1, 123], [4.5, 125.2], [8.5, 125.8], [13, 125.4], [17, 124.4], [20.6, 122.4], [23.8, 120.8], [24.4, 129], [22.9, 139], [20, 146], [18.8, 149], [14.5, 148.8], [11, 148.8], [7, 149.2], [5.6, 146.6], [3.6, 141], [1.9, 133]]] };

export function front() {}
export function back(p) {
  // The depth: adductor magnus, and the hollow of the knee.
  p.lump([[1, 122], [24, 119], [25, 135], [20, 150], [5, 150], [1, 135]], { round: 3, tone: -0.42, fiber: 80 });
  p.belly([[2.4, 123], [3, 128], [4, 133], [5.4, 139]], [[9, 125], [9, 129], [8, 134], [6.4, 139.4]], { n: 5, round: 0.45, tone: -0.1, seed: 4 });
  p.line([[12.8, 139], [12.4, 143], [12.2, 149]], { width: 0.9, tone: -0.12 });
  p.line([[13.8, 138], [13.7, 143], [14.2, 149]], { kind: 'tendon', width: 0.7, tone: -0.12 });
  // Gracilis, the slim strap at the inside.
  p.belly([[0.6, 122], [1.2, 129], [2.4, 136], [4, 142], [5.4, 149]], [[3.4, 124], [4, 130], [4.9, 136.4], [5.7, 142], [6.4, 149]], { n: 4, round: 0.55, tendon: [0, 0.12], tone: 0.02, seed: 7 });
  // Outer thigh muscle, with the iliotibial tract along its back edge.
  p.belly([[25, 119], [25, 126], [24.4, 133], [22.6, 140], [19.8, 148]], [[14, 121], [18, 127], [19.6, 133], [19.4, 140], [18.4, 148]], { n: 7, round: 0.5, tone: -0.02, seed: 9 });
  p.line([[21.6, 120], [22, 128], [21.6, 135], [20.7, 141.5], [19.3, 149.4]], { kind: 'tendon', width: 0.9, tone: -0.06 });
  // Semimembranosus: broad and flat, it swells low down.
  p.belly([[8.4, 126], [5.4, 131.5], [4.8, 137], [5.4, 142.6], [7, 149]], [[11, 127], [12.4, 132], [12.8, 137], [12, 142.6], [9.2, 149]], { n: 7, round: 0.62, tone: -0.06, seed: 11 });
  // Biceps femoris: short head from the thigh bone, then the long head over it.
  p.belly([[15, 133], [14.4, 137], [14.8, 141], [16, 145], [17.4, 149]], [[19.6, 134], [20.2, 138], [20, 142], [19.4, 145.6], [18.8, 149]], { n: 5, round: 0.5, tone: -0.1, seed: 13 });
  p.belly([[9.6, 124], [11.4, 130], [13, 135], [15, 140], [17, 144.6], [17.8, 149.4]], [[14, 122.6], [19, 127.4], [20.6, 133], [20, 138.4], [19, 144], [18.8, 149]], { n: 7, round: 0.68, tone: 0.06, seed: 15 });
  p.lump([[17.7, 150], [17.1, 146], [17.4, 142], [18.7, 136.6], [18.7, 142], [18.8, 146], [19, 150]], { kind: 'tendon', round: 0.7 });
  // Semitendinosus: a spindle that ends half way down in a long cord.
  p.belly([[8.4, 125], [6.2, 129], [5.9, 133], [6.8, 137], [7.5, 140]], [[11.2, 125], [12.2, 129], [12, 133], [10.6, 136.6], [8.3, 140]], { n: 6, round: 0.7, tone: 0.07, seed: 17 });
  p.line([[8.6, 137], [7.3, 141], [6.3, 145], [6.2, 150]], { kind: 'tendon', width: 0.9, tone: 0.05 });
  for (const [l, w] of [[[[11.6, 124], [13.4, 127], [15.6, 131]], 0.5], [[[11.2, 124], [12.4, 128], [14, 132]], 0.35], [[[13, 123], [15.4, 126], [17.4, 129]], 0.35], [[[10.6, 124], [10.3, 128], [9.8, 131]], 0.5], [[[9.8, 124], [8.8, 127], [8.2, 129.4]], 0.35]]) p.line(l, { kind: 'tendon', width: w, tone: -0.08 });
  p.lump([[9, 123], [14, 122.6], [13.6, 125.8], [12.2, 127], [10.4, 127], [9.2, 125.8]], { kind: 'tendon', round: 0.8, tone: -0.12 });
  // Fine veins on top.
  p.line([[4.4, 127], [3.9, 132], [4.6, 137], [4.8, 142]], { width: 0.35, k: 0.45 });
  p.line([[17, 129], [18, 133], [17, 137], [17.6, 141]], { width: 0.35, k: 0.4 });
}

const C = hex, BLOOD = ramp('#3a0210', '#8a0c20', '#d0253a', '#f4505a', '#ffb0a0'), CLOTH = ramp('#5c574f', '#958d80', '#c6bdac', '#e6dfcf', '#fffaf0'), GLOW = C('#8cf0ff'), DEEP = C('#1c0208'), RAW = C('#f0485a'), FRESH = C('#b02a3a');
// [middle, half width, half height, slope, heals from, to]
const TEARS = [[[8.9, 132], 2.8, 1.5, -0.3, 9, 20], [[16.4, 135], 3.3, 1.8, 0.35, 4, 15], [[3.4, 133], 1.1, 0.9, 0.5, 2, 10]];
const KNOTS = [[14.6, 129.6, 12, 22], [8.4, 136.4, 7, 17]];
const at = (list, k) => { const q = k * (list.length - 1), i = Math.min(list.length - 2, Math.floor(q)), f = q - i; return list[i].map((v, n) => v + (list[i + 1][n] - v) * f); };
const LINES = [[[14.6, 128], [16.8, 132], [17.8, 136.4], [17.9, 141], [18.2, 147]], [[9.4, 128.6], [8.2, 132], [8, 136], [7.3, 140.6], [6.3, 147]]];
const FIBERS = [[[17.6, 127.6], [19.4, 132], [19.2, 137]], [[5.6, 133], [5.4, 138]], [[10.4, 137.6], [10.2, 141], [9.4, 146]], [[23, 125], [22.8, 131], [21.8, 137]]];

// A torn muscle: the fibers end in frayed stumps of uneven length, and new strands grow across one by one.
function tear(o, [d, y], w, h, slope, k) {
  for (let i = -w; i <= w; i += 0.25) {
    const n = Math.round(i * 4) + 40, e = Math.min(1, (1 - Math.abs(i / w)) * 2.2), q = noise(n >> 1, 1, w * 9), v = noise(n >> 1, 2, w * 9), a = h * k * e * (0.25 + q * 1.25), b = h * k * e * (0.25 + v * 1.25), m = y + i * slope; if (a + b < 0.25) continue;
    const strand = noise(n >> 1, 3, w * 9) > 0.25 + k * 0.7; for (let j = -a - 0.75; j <= b + 0.75; j += 0.25) { const past = j < -a ? -a - j : j > b ? j - b : 0; o.dot([d + i, m + j], past ? RAW : strand ? FRESH : DEEP, past ? (0.95 - past) * Math.min(1, k * 2) : strand ? 0.7 : 0.95); }
  }
}

export function real(o, { view, step, t }) {
  if (view !== 'back') return;
  const beat = swing(t);
  // Always: a pulse in the deep vein, and a soft twitch that runs down the long head.
  const calm = at([[12.7, 139.6], [12.3, 143], [12.2, 148]], t), run = at(LINES[0], t), up = Math.sin(Math.PI * t);
  o.glow(calm, 1.1, C('#8fa4ff'), 0.7 * up); o.glow(run, 2.2, C('#ffb090'), 0.3 * up);
  if (step < 24) {
    o.bruise([15.6, 134], 6, 0.85 * (1 - stage(step, 6, 20))); o.bruise([7.6, 132], 4.5, 0.7 * (1 - stage(step, 4, 17)));
    KNOTS.forEach(([d, y, a, b], i) => { const k = 1 - stage(step, a, b); if (k > 0) { o.glow([d, y], 3 + beat * 0.6, C('#ff4a3a'), 0.6 * k); o.plate(`knot${i}`, [[d, y - 2.5], [d + 0.9, y - 0.7], [d + 1, y + 0.6], [d, y + 2.5], [d - 1, y + 0.6], [d - 0.9, y - 0.7]], BLOOD, { round: 1, k: k * (0.65 + 0.35 * beat) }); } });
    for (const [c, w, h, s, a, b] of TEARS) { const k = 1 - stage(step, a, b); if (k > 0) tear(o, c, w, h, s, k); if (k > 0.35) { const f = (t + a * 0.13) % 1; o.disc([c[0] + 0.3, c[1] + h * k + f * 2.6], 0.5 * Math.sin(Math.PI * f), BLOOD, 0.95); } }
    // A bandage low on the thigh, taken off one turn after the other.
    for (let i = 0; i < 3; i++) { const k = 1 - stage(step, 12 + i * 3, 15 + i * 3); if (k > 0) { const y = 144.6 - i * 1.9; o.plate(`cloth${i}`, [[3, y - 1.1], [12, y - 0.3], [23, y - 1.6], [22.6, y + 0.8], [12, y + 1.8], [3.4, y + 1.1]], CLOTH, { round: 0.8, k }); } }
  }
  if (step <= 24) return;
  // Titanium. First a clamp on the shared tendon, then sleeves on the two tendons and a piston in the hollow of the knee.
  const a = stage(step, 24, 27), b = stage(step, 27, 31), c = stage(step, 30, 35), d = stage(step, 35, 39), e = stage(step, 40, 44), f = stage(step, 44, 48);
  if (c > 0) { const y = 136, low = y + 3 + 8 * c, push = 0.9 * beat; o.rod([13.3, y], [13.3, low], 0.45, METAL.steel); o.rod([13.3, y], [13.3, y + 4.6 * c], 0.95, METAL.titan); for (let i = 0; i < 5; i++) { const q = y + 5 * c + push + ((low - y - 5 * c - push) * i) / 5; o.line([[12.4, q + 0.5], [14.2, q]], 0.4, METAL.titan[4], 0.9); } o.disc([13.3, low], 1.1, METAL.steel); }
  if (b > 0) for (const [x, y, u, v] of [[18.1, 141.4, 18.4, 141.4 + 5.6 * b], [7, 141.6, 6.3, 141.6 + 5.4 * b]]) { o.rod([x, y], [u, v], 0.85, METAL.titan); for (const q of [0.15, 0.5, 0.85]) { const m = at([[x, y], [u, v]], q); o.line([[m[0] - 0.8, m[1]], [m[0] + 0.8, m[1]]], 0.3, METAL.dark[1]); } }
  if (a > 0) { o.plate('clamp', [[8.4, 125.6], [15, 125], [15.6, 127], [13, 128.6], [10.8, 128.6], [8.2, 127.4]], METAL.titan, { round: 0.8, k: a }); for (const x of [9.6, 14]) o.disc([x, 126.8], 0.5 * a, METAL.gold); }
  // Then the winch that pulls both muscles, with a cable and a hinge on either side.
  if (d > 0) {
    LINES.forEach((l) => { const n = Math.ceil(d * 4); o.line(l.slice(0, n + 1), 0.55, METAL.steel); });
    o.disc([12.2, 132.4], 4.3 * d, METAL.dark); o.wheel([12.2, 132.4], 4 * d, 15, t / 5, METAL.titan); o.disc([12.2, 132.4], 1.5 * d, step >= 44 ? METAL.cyan : METAL.gold);
  }
  if (e > 0) { o.plate('belt', [[4.6, 139.4], [12, 140.4], [20.6, 138.8], [20.6, 141], [12, 142.6], [4.6, 141.6]], METAL.titan, { round: 0.7, k: e }); for (const [x, y] of [[5.8, 140.6], [19.4, 140]]) { o.disc([x, y], 1.7 * e, METAL.steel); o.wheel([x, y], 1.2 * e, 10, -t / 5, METAL.titan); } }
  // Light in the muscle fibers, down the cables and in the winch.
  if (f > 0) FIBERS.forEach((l, i) => o.line(l, 0.3, GLOW, f * (0.25 + 0.45 * swing(t, i * 0.2))));
  if (step >= 38) for (const l of LINES) for (let i = 0; i < 3; i++) { const q = (t + i / 3) % 1, m = at(l, q); o.disc(m, 0.4, GLOW, Math.min(1, Math.sin(Math.PI * q) * 1.6)); }
  if (f > 0) { for (const l of LINES) o.line(l, 0.4, GLOW, f * (0.4 + 0.35 * beat)); o.line([[7.6, 140.7], [12, 141.5], [17.6, 140.5]], 0.45, GLOW, f * (0.6 + 0.4 * beat)); o.glow([12.2, 132.4], 5.5, C('#4fe3ff'), f * (0.4 + 0.3 * beat)); }
}
