// The chest: the large chest muscle as one rounded fan. Its collarbone part lies on top, two breastbone parts below it, and the
// belly part turns under the others toward the upper arm. Collarbone, breastbone with its rib joints, and a vein.
// Real view: torn fibers near the arm, a cracked breastbone and tape; later a metal breastbone, carbon fibers and a reactor.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

export const region = { front: [[[0, 46.4], [4, 46], [10, 45.7], [17, 46.8], [22, 53], [26, 60.5], [23.4, 67], [18.5, 70], [13, 71.2], [6, 70.8], [0, 69.4]]] };
const FAN = [ // one curve per fiber path, from the origin to the arm
  [[13, 47.4], [18, 50.8], [21.6, 54.4], [24.4, 57.6]], [[8.4, 48], [14, 51.6], [19.6, 55.4], [24.4, 58]], [[4.4, 48.8], [11, 53], [18, 56.6], [24.4, 58.4]],
  [[2.2, 53.4], [9, 56], [17, 58.2], [24.6, 58.8]], [[2, 57], [9, 59.6], [17, 60.4], [24.8, 59.2]], [[2, 61], [9, 63.8], [17, 63.4], [25, 59.8]], [[3, 65.4], [9, 67.6], [17, 66.4], [25, 60.4]],
];
const part = (c, a, b) => { // a piece of a curve of four points, between the shares a and b
  const at = (t) => { const q = Math.min(2.999, t * 3), i = Math.floor(q), f = q - i; return [0, 1].map((n) => c[i][n] + (c[i + 1][n] - c[i][n]) * f); };
  return [0, 1, 2, 3].map((i) => at(a + ((b - a) * i) / 3));
};
const lane = (u) => { const i = Math.min(5, Math.floor(u)), f = u - i; return FAN[i].map((q, n) => q.map((v, k) => v + (FAN[i + 1][n][k] - v) * f)); }; // the fiber path at u, 0 top to 6 bottom

export function front(p) {
  const left = p.side < 0;
  p.belly([[0.6, 64.4], [8, 66], [15, 65.6], [21, 62.6], [25.4, 59.6]], [[0.4, 69.8], [8, 71.8], [15, 71.4], [21, 68.8], [24.8, 64.6], [26, 61]], { n: 5, tone: -0.12, grain: 0.6, round: 0.5, seed: 5 });
  p.belly([[1.2, 57.4], [8, 59.6], [15, 60.6], [21, 60], [25.6, 58.8]], [[1.2, 66.4], [7, 69], [14, 69], [20, 66.4], [24, 62.6], [25.8, 60.4]], { n: 7, tone: -0.03, grain: 0.6, round: 0.42, seed: 4 });
  p.belly([[1.2, 50], [8, 52.4], [15, 54.8], [20, 56.6], [25, 58]], [[1.2, 59.6], [8, 62.6], [15, 63.4], [20.5, 61.8], [25.6, 59.4]], { n: 8, tone: 0.03, grain: 0.55, round: 0.36, seed: 3 });
  p.belly([[17, 46.6], [20.4, 50], [23, 54], [25.2, 57.8]], [[2, 48.8], [8, 52.8], [15, 56.6], [20.5, 58.4], [25.4, 59]], { n: 7, tone: 0.04, grain: 0.6, round: 0.4, seed: 2 });
  // Fine fibers of unequal length on the bundles.
  for (let i = 0; i < 26; i++) { const a = p.wave(i * 2.3, 9, 4) * 0.55 + 0.04, s = part(lane((i % 6) + p.wave(i * 1.7, 3, 7)), a, Math.min(0.96, a + 0.25 + 0.3 * p.wave(i, 5, 2))); i % 3 ? p.groove(s, { width: 0.32, k: 0.22 }) : p.ridge(s, { width: 0.32, k: 0.18 }); }
  // One large form: bright on the dome, dark at the lower edge, toward the arm and beside the breastbone.
  p.groove([[1, 70], [8, 72], [15, 71.8], [21, 69.4], [25.4, 64], [26.4, 60]], { width: 5, k: 0.5 });
  p.groove(left ? [[1, 52], [1, 58], [1.4, 65]] : [[25, 55], [26, 60], [24, 66]], { width: 4.4, k: 0.42 });
  p.ridge(left ? [[7, 55], [12, 54.6], [17, 56.6]] : [[5, 55], [10, 55.6], [15, 57.4]], { width: 5.4, k: 0.24 });
  p.ridge(left ? [[9, 62.6], [14, 63], [18, 61.8]] : [[6, 62], [11, 63.4], [15, 63]], { width: 3.4, k: 0.14 });
  p.line([[20.6, 51.6], [18, 54.6], [17.6, 57.6], [14.6, 60], [13.8, 63.4]], { width: 0.4, tone: 0 });
  p.line([[17.6, 57.6], [19.6, 60], [19, 62.4]], { width: 0.25, tone: -0.05 });
  // Bones.
  for (const [y, d, z] of [[51.6, 4.6, 51.8], [54.8, 4.8, 55.6], [58, 4.6, 59.4], [60.9, 4.8, 63], [63.2, 4.4, 66]]) { p.groove([[1.6, y + 1.7], [d, z + 1.5]], { width: 0.7, k: 0.34 }); p.line([[0.6, y], [2.1, y + (z - y) * 0.25]], { kind: 'bone', width: 1.6, tone: -0.26 }); }
  p.lump([[1.8, 46.6], [5, 46.4], [10, 45.4], [14, 45.4], [18, 46.4], [18, 47.6], [14, 46.9], [10, 47], [6, 48.2], [2, 48.7]], { kind: 'bone', round: 0.9, tone: -0.04 });
  p.lump([[0, 63], [0.9, 63.4], [0.8, 66], [0, 68]], { kind: 'bone', round: 0.7, tone: -0.12 });
  p.lump([[0, 50], [1.6, 50.2], [1.4, 53.2], [1.6, 56.4], [1.9, 60], [1.8, 63], [0.8, 64.6], [0, 64.8]], { kind: 'bone', round: 1, tone: -0.08 });
  p.lump([[0, 46.9], [1.4, 46.4], [2.8, 47], [2.6, 48.8], [1.4, 50.4], [0, 50.6]], { kind: 'bone', round: 1.1, tone: -0.02 });
  p.groove([[0, 50.5], [1.5, 50.4]], { width: 0.4, k: 0.4 });
}
export function back() {}

const C = [0, 57.4], CYAN = hex('#4fe3ff'), PALE = hex('#d8fbff'), BLOOD = hex('#c01830'), DEEP = hex('#24020c'), RAW = hex('#e8786c'), INK = hex('#0b0f17');
const TAPE = ramp('#5a5448', '#948c78', '#c8c0a8', '#e6dfca', '#fbf7ea'), CARBON = ramp('#05070c', '#141a25', '#2b3646', '#4c5b70', '#8a9cb0'), GOLD = ramp('#3a1a04', '#8a4a12', '#d08428', '#f6b850', '#fff0c0');
const ring = (r) => Array.from({ length: 20 }, (_, i) => [Math.cos((i * Math.PI) / 10) * r, C[1] + Math.sin((i * Math.PI) / 10) * r]);
const RINGS = new Map(), circle = (o, r, c, round) => { r = Math.round(r * 4) / 4; if (!RINGS.has(r)) RINGS.set(r, ring(r)); o.plate(`ring${r}`, RINGS.get(r), c, { round }); };
// Tears run across the fibers: the ragged ends are short pieces of fiber path. [from lane, to lane, place on the path, healed at step]
const TEARS = [[0.2, 2.3, 0.56, 13], [2.8, 5, 0.7, 20], [4.6, 5.9, 0.34, 10]].map(([a, b, at, end]) => ({ end, ends: Array.from({ length: 9 }, (_, i) => { const l = lane(a + ((b - a) * i) / 8), m = at + [0, 0.03, -0.02, 0.02, -0.03, 0.01, 0.03, -0.01, 0.02][i], w = [0.03, 0.07, 0.05, 0.1, 0.06, 0.09, 0.05, 0.08, 0.03][i]; return [l, m, w]; }) }));
const CLAVICLE = [[2.6, 46.5], [6, 46], [10, 45.3], [14, 45.3], [18, 46.3], [18, 47.8], [14, 47.2], [10, 47.4], [6, 48.6], [2.8, 48.9]], TOP = [[-2.9, 46.6], [0, 46.4], [2.9, 46.6], [2.8, 49], [1.4, 51], [-1.4, 51], [-2.8, 49]], BAR = [[-2, 51], [2, 51], [2.3, 57], [1.9, 64], [0.8, 67], [-0.8, 67], [-1.9, 64], [-2.3, 57]];
const CAPS = [[[21, 52.4], [23.4, 54.6], [25.2, 58.2], [23.2, 58.8], [20.6, 56]], [[22.4, 59.4], [26, 59.8], [25.2, 63.4], [22.6, 65], [21, 61.8]]], AT = [[22.8, 56], [23.8, 61.8]];
// Carbon slips between the living bundles. [lane, half as wide]
const SLIPS = [[0.5, 0.3], [1.7, 0.3], [3.1, 0.24], [4.2, 0.24], [5.4, 0.26]], shapes = new Map();
const slip = (i, share) => { const id = i * 10 + share; if (!shapes.has(id)) { const [u, w] = SLIPS[i], e = 0.1 + 0.082 * share; shapes.set(id, [...part(lane(u - w), 0.02, e), ...part(lane(u + w), 0.02, e).reverse()]); } return shapes.get(id); };
const LIGHT = SLIPS.map(([u]) => lane(u)), CYANS = Array(5).fill(CYAN), INKS = Array(5).fill(INK), PALES = Array(5).fill(CARBON[4]);
const strip = (c, w) => [...c.map(([d, y]) => [d, y - w]), ...c.map(([d, y]) => [d, y + w]).reverse()]; // a thin line as a plate, because a plate is remembered
const BLOODS = Array(5).fill(BLOOD), DEEPS = Array(5).fill(DEEP), RAWS = Array(5).fill(RAW), torn = ([l, m, w], a, b, wide) => strip(part(l, m + w * a, m + w * b), wide);
const SHINE = SLIPS.map(([u, w]) => strip(part(lane(u - w * 0.45), 0.06, 0.86), 0.13)), SEAM = SLIPS.map(([u, w]) => strip(part(lane(u + w * 0.35), 0.06, 0.86), 0.13)), RUN = LIGHT.map((c) => strip(part(c, 0.08, 0.9), 0.22));
const ARCS = Array.from({ length: 16 }, (_, i) => [-1, -0.4, 0.4, 1].map((g) => ((i + 0.5 + g * 0.3) / 16) * Math.PI * 2)).map((w) => [...w.map((v) => [v, 0.94]), ...[...w].reverse().map((v) => [v, 0.86])]);
const arcs = new Map(), arc = (i, r) => { const id = `${i}/${r}`; if (!arcs.has(id)) arcs.set(id, ARCS[i].map(([v, q]) => [Math.cos(v) * q * r, C[1] + Math.sin(v) * q * r])); return arcs.get(id); };

export function real(o, { view, step, t }) {
  if (view !== 'front' || step === 24) return;
  const beat = swing(t);
  if (step < 24) {
    o.bruise([16, 57], 7, 0.8 * (1 - stage(step, 5, 18))); o.bruise([8, 65], 4.5, 0.7 * (1 - stage(step, 2, 13)));
    for (const [i, { end, ends }] of TEARS.entries()) {
      const k = 1 - stage(step, end - 10, end); if (k <= 0) continue;
      const q = Math.ceil(k * 10) / 10; // the shape shrinks in ten sizes, which are remembered
      ends.forEach((e, n) => o.plate(`red${i}${n}/${q}`, torn(e, -1.7 * q, 1.7 * q, 0.4), BLOODS, { k: 0.6 * k }));
      ends.forEach((e, n) => o.plate(`gap${i}${n}/${q}`, torn(e, -q, q, 0.32), DEEPS, { k: 0.4 + 0.6 * k }));
      ends.forEach((e, n) => { if (n % 2) o.plate(`raw${i}${n}/${q}`, torn(e, -1.5 * q, -0.5 * q, 0.15), RAWS, { k: 0.85 * k }); });
      if (step < 10) { const f = (t + i * 0.37) % 1, [d, y] = part(ends[7][0], ends[7][1], 1)[0]; o.disc([d, y + f * 3], 0.45, BLOOD, Math.sin(f * Math.PI)); }
    }
    const tape = 1 - stage(step, 15, 18); if (tape > 0) for (const [i, d] of [10.6, 13.8].entries()) { o.plate(`tape${i}`, [[d, 45], [d + 2.8, 45], [d + 5, 51.8], [d + 2.4, 52.8]], TAPE, { round: 0.9, k: tape }); o.line([[d + 1.9, 46.4], [d + 3.9, 51.8]], 0.25, TAPE[1], 0.6 * tape); }
    o.line(part(FAN[3], beat * 0.5, beat * 0.5 + 0.3), 0.4, hex('#ff9a88'), 0.35 * stage(step, 8, 14) * (1 - stage(step, 21, 24)));
    const crack = 1 - stage(step, 14, 23); if (crack > 0 && o.side > 0) o.line([[-1.8, 57.6], [-0.9, 58.8], [-0.2, 57.4], [0.6, 58.8], [1.8, 57.9]], 0.5, hex('#3a0a14'), crack);
    return;
  }
  SLIPS.forEach((_, i) => {
    const k = stage(step, 30 + i, 34 + i); if (k <= 0) return;
    o.plate(`slip${i}/${Math.round(k * 8)}`, slip(i, Math.max(1, Math.round(k * 8)) * 1.25), CARBON, { round: 0.9 }); if (k < 1) return;
    o.plate(`shine${i}`, SHINE[i], PALES, { k: 0.55 }); o.plate(`seam${i}`, SEAM[i], INKS, { k: 0.7 });
    if (step >= 44) o.plate(`run${i}`, RUN[i], CYANS, { k: 0.5 + 0.4 * swing(t, i / 5) });
    if (step >= 38) { const f = (t + i * 0.4) % 1; o.disc(part(LIGHT[i], 0.88 * f, 1)[0], 0.45, PALE, Math.sin(f * Math.PI)); }
  });
  CAPS.forEach((c, i) => { const k = stage(step, 32 + i, 34 + i); if (k >= 0.5) { o.plate(`cap${i}`, c, METAL.titan, { round: 1.3 }); if (k === 1) { o.disc(AT[i], 1.1, METAL.dark); o.disc(AT[i], 0.7, METAL.steel); if (step >= 44) o.disc(AT[i], 0.3, CYAN); } } });
  const a = stage(step, 24, 26), b = stage(step, 26, 28);
  o.plate('clavicle', CLAVICLE, METAL.titan, { round: 1.1, k: a }); if (a === 1) for (const [d, y] of [[5, 47.4], [8.4, 46.7], [12, 46.3], [15.6, 46.6]]) { o.disc([d, y], 0.42, INK); o.dot([d, y], METAL.titan[4]); }
  if (o.side < 0) return; // what sits in the middle is drawn once, over both halves
  o.plate('bar', BAR, METAL.titan, { round: 1.3, k: a }); o.plate('top', TOP, METAL.steel, { round: 1.3, k: b });
  if (b === 1) {
    o.wheel([-1.25, 48.5], 1.25, 10, t / 5, METAL.titan); o.wheel([1.25, 48.7], 1.25, 10, -t / 5, GOLD);
    if (step < 39) { o.rod([0, 53.2], [0, 62.4], 0.95, METAL.dark); o.rod([0, 54 + beat * 2.2], [0, 58.6 + beat * 2.2], 0.6, METAL.steel); for (const y of [51.9, 64.6]) o.disc([0, y], 0.4, INK); }
  }
  const R = stage(step, 37, 40); if (R <= 0) return;
  const big = stage(step, 43, 48), r = Math.round((4.6 * R + 2.9 * big) * 4) / 4, arm = (r + 1.5) * 0.74;
  if (big > 0) o.glow(C, r + 3.6 + 0.8 * beat, CYAN, big * (1.5 + 0.3 * beat));
  for (const [d, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const e = [d * arm, C[1] + y * arm]; o.rod(C, e, 0.9, METAL.titan); o.disc(e, 1.05, METAL.titan); o.disc(e, 0.45, INK); }
  circle(o, r, METAL.titan, 1.1); circle(o, r * 0.84, METAL.dark, 0.5);
  for (let i = 0; i < 16; i++) o.plate(`arc${i}/${r}`, arc(i, r), big > 0 ? CYANS : INKS, { k: big > 0 ? 0.35 + 0.65 * big * (0.55 + 0.45 * swing(t, -i / 16)) : 0.8 });
  o.wheel(C, r * 0.74, 20, t / 5, GOLD); circle(o, r * 0.5, METAL.dark, 0.5);
  o.wheel(C, r * 0.45, 10, -t / 5, big > 0 ? METAL.cyan : METAL.steel); o.disc(C, r * 0.16, METAL.cyan);
  o.glow(C, r * (0.6 + 0.12 * beat), hex('#e8fdff'), 0.35 * R + 0.5 * big);
}
