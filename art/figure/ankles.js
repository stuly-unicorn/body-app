// Ankle and foot. Front: the shin tendon, the toe extensors that fan out from under the ankle band, the short toe extensor, five
// toes with nails, both ankle bones (the inner one higher) and the vein arch. Back: the Achilles tendon into the heel, the
// tendons that hook around both ankle bones, the round heel and the outer edge of the foot.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

// The toes from big to small: middle of the base, middle of the tip, half the width.
const TOES = [[10, 201.6, 9.7, 207.1, 1.75], [12.65, 202, 12.75, 207.2, 0.95], [14.7, 201.8, 14.95, 206.8, 0.92], [16.6, 201.4, 17, 206.1, 0.88], [18.2, 200.9, 18.9, 205.1, 0.88]];
const toe = ([a, y, b, z, r]) => [[a - r * 0.85, y], [a + r * 0.85, y], [b + r * 0.8, z - r * 2.1], [b + r, z - r * 1.15], [b + r * 0.85, z - r * 0.5], [b + r * 0.4, z - 0.05], [b - r * 0.4, z - 0.05], [b - r * 0.85, z - r * 0.5], [b - r, z - r * 1.15], [b - r * 0.8, z - r * 2.1]];
export const region = {
  front: [[[8.6, 185], [15.2, 184], [15.2, 190], [16.2, 194.5], [16.7, 197.5], [18.6, 200.4], [19.6, 203], [18, 204], [13, 204.8], [8.4, 205], [7.9, 202], [8.4, 197.5], [7.8, 192.5], [8.4, 189]], ...TOES.map(toe)],
  back: [[[9.2, 186.5], [14.9, 186.5], [15, 191], [15.7, 194.5], [15.2, 198], [16.8, 201.6], [18.4, 204.8], [17.6, 206.7], [13, 207.2], [9.6, 207], [7.7, 204.6], [7.8, 200.6], [8.7, 197], [8, 192.4], [8.8, 189]]],
};

export function front(p) {
  // The sole edge and the deep muscles between the long foot bones.
  p.lump([[8.6, 184], [15.4, 184], [16, 194], [18.4, 199.6], [19, 202], [14, 203.2], [8.4, 202.6], [8, 197]], { round: 3, tone: -0.22, fiber: 80 });
  p.belly([[8.6, 184], [8.2, 189], [8.6, 193]], [[10.8, 184], [10.4, 189], [9.6, 193]], { n: 3, tone: 0.02, seed: 2 });
  p.belly([[13.4, 184], [13.6, 189], [14, 194]], [[15.6, 184], [15.4, 189], [15.6, 194]], { n: 3, tone: -0.05, seed: 3 });
  p.belly([[8.4, 195.5], [7.7, 199], [7.9, 203]], [[10, 195.5], [10, 199], [9.6, 203]], { n: 3, tone: 0.04, seed: 4 });
  p.belly([[15.8, 196.4], [18.2, 199.6], [19.8, 203]], [[14.6, 197.4], [16.6, 200.4], [18, 203]], { n: 3, tone: -0.02, seed: 5 });
  for (const [a, b, s] of [[10.6, 12.3, 1], [12.7, 14.3, 2], [14.7, 16.2, 3]]) p.belly([[11 + s * 0.6, 195.6], [a + 0.1, 199], [a, 202.6]], [[12 + s * 0.6, 195.6], [b, 199], [b, 202.6]], { n: 2, tone: 0.02, seed: 6 + s });
  // The ankle bones.
  p.lump([[8.7, 188.6], [9.3, 189.4], [9.9, 191.6], [9.5, 193.6], [8.6, 194.2], [7.9, 193], [8, 190.8]], { kind: 'bone', round: 1.5, tone: -0.06 });
  p.lump([[15, 190], [15.6, 191.6], [16.2, 194.2], [15.8, 196.2], [15, 196.4], [14.5, 194.8], [14.5, 192.4]], { kind: 'bone', round: 1.5, tone: -0.04 });
  // The short toe extensor, a small round belly on the outer side of the foot.
  p.belly([[15.6, 196.6], [16.4, 198.8], [16.2, 201.6]], [[13.6, 195.8], [13.2, 198.6], [13.2, 201.4]], { n: 4, round: 0.8, tone: 0.08, seed: 11 });
  // Toes.
  [...TOES].reverse().forEach((q, i) => {
    const [a, y, b, z, r] = q, big = i === 4; p.lump(toe(q), { round: r * 1.1, tone: 0.06 });
    p.lump((big ? [[-0.42, 1.2], [0, 1.4], [0.42, 1.2], [0.5, 0.75], [0.36, 0.36], [0, 0.26], [-0.36, 0.36], [-0.5, 0.75]] : [[-0.55, 1.35], [0, 1.55], [0.55, 1.35], [0.5, 0.5], [0, 0.35], [-0.5, 0.5]]).map(([u, v]) => [b + u * r, z - v * r]), { kind: 'nail', round: 0.8, tone: -0.1 });
    for (const w of big ? [0.42] : [0.3, 0.55]) { const x = a + (b - a) * w, h = y + (z - y) * w; p.groove([[x - r * 0.7, h], [x, h - 0.15], [x + r * 0.7, h]], { width: 0.3, k: 0.35 }); }
  });
  // The long tendons: four to the small toes, one to the big toe, and the thick one of tibialis anterior to the inner edge.
  p.belly([[12.3, 184], [12.4, 188], [12.6, 191.6]], [[14.6, 184], [14.4, 188], [13.6, 191.6]], { n: 3, tone: 0.06, tendon: [0, 0.2], seed: 12 });
  TOES.slice(1).forEach(([a, y], i) => p.line([[12.8 + i * 0.22, 190.8], [12.7 + i * 0.4, 194.6], [a - 0.3 + i * 0.1, 199.4], [a, y + 1.6]], { kind: 'tendon', width: 0.55, tone: -0.02 }));
  p.line([[12, 187], [11.9, 191], [11.2, 196], [10.3, 200.5], [10, 204]], { kind: 'tendon', width: 0.7 });
  p.belly([[9.8, 184], [10, 188], [10.2, 191]], [[12.4, 184], [12.2, 188], [11.5, 191]], { n: 3, tone: 0.1, tendon: [0, 0.25], seed: 13 });
  p.line([[10.9, 189.6], [10.8, 192.6], [9.9, 196], [8.7, 199]], { kind: 'tendon', width: 1.1, tone: 0.04 });
  // The band across the ankle: a flat strap above, and a flat Y below it.
  const strap = (c, w, seed) => p.belly(c.map(([d, y]) => [d, y - w / 2]), c.map(([d, y]) => [d, y + w / 2]), { n: 3, round: 0.22, grain: 0.5, tone: 0.06, seed });
  strap([[8.5, 187], [11.6, 187.8], [15.3, 187]], 1.9, 21);
  strap([[12.6, 193.9], [10.6, 195.4], [8.1, 196.6]], 1.1, 22); strap([[15.7, 196], [14.2, 194.8], [12.4, 193.7], [9.4, 192.8]], 1.3, 23);
  // Veins: the arch over the foot, up along the inner ankle.
  p.line([[9, 184.5], [9.6, 188.6], [10.1, 191.6], [9.4, 195], [8.9, 198.4], [10.4, 200.7], [12.6, 200.4], [14.6, 201], [16.6, 199.9], [17, 198.4]], { width: 0.4 });
  p.line([[11.4, 200.6], [11.5, 203]], { width: 0.35 }); p.line([[15.3, 200.8], [15.7, 203]], { width: 0.35 });
}

export function back(p) {
  p.lump([[9, 186], [15, 186], [15.8, 195], [15.4, 199], [14, 201], [9, 201], [8, 192]], { round: 2.6, tone: -0.2, fiber: 88 });
  // The outer edge of the foot with the small toes behind the heel.
  p.lump([[14, 199], [15.6, 199], [17.4, 202.4], [18.6, 205], [17.4, 207], [13.6, 207]], { round: 1.8, tone: -0.04, fiber: 60 });
  p.groove([[15.2, 203.2], [16.6, 204.8], [17, 206.6]], { width: 0.4, k: 0.5 }); p.groove([[14.8, 201], [16.6, 202.6]], { width: 0.35, k: 0.35 });
  // Lowest fibers of soleus and the long toe benders on both sides of the tendon.
  p.belly([[8.8, 186], [8.4, 189.6], [9.6, 194]], [[11.4, 186], [11, 190], [10.6, 194.6]], { n: 3, tone: 0.06, seed: 2 });
  p.belly([[15.2, 186], [15.2, 190], [14.4, 195]], [[12.8, 186], [13, 190], [13.2, 195]], { n: 3, seed: 3 });
  p.lump([[8.8, 188.4], [9.4, 189.6], [9.7, 191.8], [9.3, 193.6], [8.6, 194], [8, 192.8], [8.1, 190.6]], { kind: 'bone', round: 1.5, tone: -0.08 });
  p.lump([[14.7, 190.2], [15.2, 191.8], [15.7, 194.4], [15.3, 196.4], [14.6, 196.6], [14.1, 195], [14.2, 192.6]], { kind: 'bone', round: 1.5, tone: -0.04 });
  p.line([[10.2, 187.5], [10.2, 192], [9.6, 195.4], [8.4, 198.4]], { kind: 'tendon', width: 0.55 });
  p.line([[10.7, 190], [10.6, 194], [9.8, 197], [8.5, 199.8]], { width: 0.4 });
  p.line([[14.2, 188], [13.8, 193], [14, 196.6], [15.2, 199], [16.6, 202]], { kind: 'tendon', width: 0.6 });
  // The heel, then the Achilles tendon that spreads over it.
  p.lump([[10.2, 196.4], [13.2, 196.4], [14.7, 199.4], [15.2, 203], [14.2, 206.6], [11.6, 207.3], [8.8, 206.6], [7.7, 203.4], [8.6, 199]], { round: 3.4, tone: 0.06 });
  p.lump([[9.6, 198.8], [11.8, 198], [14, 198.8], [14.5, 201], [13.6, 203], [11.7, 203.7], [9.7, 203], [8.9, 201]], { kind: 'bone', round: 2.6, tone: -0.1 });
  p.belly([[10.2, 185.5], [10.9, 189.5], [11, 193.6], [10.4, 197.4], [9.5, 200.4], [9.9, 201.6]], [[13.8, 185.5], [13, 189.5], [12.8, 193.6], [13.2, 197.4], [14, 200.4], [13.6, 201.6]], { n: 5, round: 0.75, tendon: [1.2, 0], tone: 0.03, seed: 4 });
  p.lump([[9.8, 200.9], [11.7, 200.5], [13.7, 200.9], [13.1, 202], [11.7, 202.4], [10.3, 202]], { kind: 'tendon', round: 1.6, tone: -0.04, fiber: 90, step: 0.7 });
  p.groove([[8.6, 204.6], [11.6, 205.6], [14.4, 204.6]], { width: 0.35, k: 0.3 });
  p.line([[15, 187], [14.8, 191], [13.4, 195], [14.4, 198.6]], { width: 0.35 });
}

const GAUZE = ramp('#5a5348', '#978d7c', '#c9bfac', '#ebe4d4', '#fffaf0'), BLOOD = hex('#d01838'), DEEP = hex('#2a0210'), CYAN = hex('#6af0ff'), PALE = hex('#d8fbff');
const at = (c, u) => { const q = Math.min(0.9999, Math.max(0, u)) * (c.length - 1), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };
// Straps of a bandage: [step at which it comes off, points].
const WRAP = { front: [[9, [[8.2, 199.4], [12, 200.8], [17.8, 199]]], [15, [[8.2, 197.6], [12, 198.8], [17, 197]]], [13, [[8.4, 185.8], [12, 186.6], [15.4, 185.6]]], [20, [[8.4, 187.8], [12, 188.6], [15.4, 187.6]]]], back: [[13, [[8.8, 187.6], [12, 188.4], [15.2, 187.6]]], [20, [[8.6, 189.6], [12, 190.4], [15.2, 189.6]]]] };
const TEARS = { front: [[14, [[14.8, 193], [15.6, 194.2], [15, 195.2], [15.8, 196.4]]], [18, [[13.4, 196.6], [14.6, 198], [15.8, 198.4]]], [11, [[9, 190.8], [8.8, 192.2], [9.5, 193.2]]], [22, [[9.2, 202.4], [10.4, 203.4], [11, 203]]]], back: [[21, [[10.8, 193.4], [11.8, 194.4], [13, 193.8]]], [15, [[10.6, 199], [11.4, 200.4], [11, 201.6], [12, 202.6]]], [12, [[14.8, 193.4], [15.4, 194.8], [14.8, 196]]]] };
const CABLE = { front: [[14.9, 194.6], [13.6, 197.6], [12.8, 201], [12.8, 204.6]], back: [[15, 194.6], [14.4, 198], [13.6, 201.6], [11.6, 203.4]] };

export function real(o, { view, step, t }) {
  const beat = swing(t), F = view === 'front';
  if (step < 24) {
    o.bruise(F ? [15, 196] : [14.4, 196], 4.6, 0.8 * (1 - stage(step, 6, 20))); o.bruise(F ? [10, 201] : [10, 202], 4, 0.6 * (1 - stage(step, 3, 15)));
    for (const [end, c] of TEARS[view]) { const k = 1 - stage(step, end - 7, end); o.wound(c, 0.5, k); if (step >= end - 7 && step < end + 1) for (const u of [0.25, 0.75]) { const [d, y] = at(c, u); o.line([[d - 0.6, y + 0.4], [d + 0.6, y - 0.4]], 0.3, GAUZE[4]); } }
    for (const [end, c] of WRAP[view]) if (step < end) { o.plate(`wrap${end}`, [...c.map(([d, y]) => [d, y - 0.95]), ...[...c].reverse().map(([d, y]) => [d, y + 0.95])], GAUZE, { round: 0.7 }); [0.12, 0.34, 0.56, 0.78].forEach((u) => { const [d, y] = at(c, u); o.line([[d, y - 0.6], [d + 0.9, y + 0.6]], 0.25, GAUZE[1], 0.55); }); }
    // Blood wells up at the outer ankle and runs down.
    const k = 1 - stage(step, 5, 14); if (k > 0) { const [d, y] = F ? [15.5, 196.6] : [15.2, 196.4]; o.disc([d, y], 0.35 + 0.35 * beat * k, BLOOD, k); const u = t % 1; o.disc([d + u * 1.4, y + u * 5], 0.32, BLOOD, k * Math.sin(u * Math.PI)); }
  }
  // A pulse that runs through the vein (quiet in the healthy body).
  const vein = F ? [[9.4, 197], [10.6, 200.4], [13.4, 200.9], [16, 199.8]] : [[10.6, 191], [10.5, 194], [9.8, 197]], u = t % 1; if (step < 36) o.glow(at(vein, u), 0.8, hex('#ffc0c8'), 0.5 * Math.sin(u * Math.PI));
  if (step < 25) return;
  if (F) {
    // Metal toes, one after another, then long foot bones, ankle caps and plates on the shin.
    TOES.forEach(([a, y, b, z, r], i) => {
      const k = stage(step, 31 + i, 32 + i); if (k > 0) { o.plate(`tip${i}`, [[b - r * 0.8, z - r * 1.5], [b + r * 0.8, z - r * 1.5], [b + r * 0.7, z], [b - r * 0.7, z]], METAL.titan, { round: 0.6, k }); o.line([[b - r * 0.5, z - r * 1.2], [b + r * 0.3, z - r * 1.2]], 0.28, METAL.titan[4], k * 0.8); o.disc([a + (b - a) * 0.4, y + 1.7], r * 0.45, METAL.steel, k); }
      const g = stage(step, 26 + i, 28 + i); if (g > 0) { const x = 12 + (a - 12) * 0.45; o.rod([a, y + 0.6], [a + (x - a) * g, y + 0.6 - 4.4 * g], i ? 0.42 : 0.6, METAL.titan); }
    });
    const a = stage(step, 25, 27), b = stage(step, 28, 30), c = stage(step, 34, 36);
    o.plate('outer', [[14.5, 192], [15.9, 192], [16.5, 194.6], [15.8, 197], [14.7, 196.6], [14.2, 194.4]], METAL.titan, { round: 1, k: a });
    o.plate('inner', [[8, 190.6], [9.4, 189.7], [10.2, 191.8], [9.6, 194.2], [8.5, 194.5], [7.8, 193]], METAL.titan, { round: 1, k: b });
    if (c > 0) { o.plate('shin', [[10.8, 184.6], [13.2, 184.6], [13.4, 188], [12.8, 191.4], [11.2, 191.4], [10.6, 188]], METAL.titan, { round: 0.8, k: c }); o.line([[11.2, 185.4], [11.3, 190]], 0.3, METAL.titan[4], c * 0.8); o.line([[11, 187.4], [13.2, 187.4]], 0.25, METAL.titan[1], c); for (const y of [186, 189]) o.disc([12.2, y], 0.4, METAL.dark, c); o.glow([12, 185 + 6 * u], 1.3, PALE, c * 0.55 * Math.sin(u * Math.PI)); }
  } else {
    const a = stage(step, 25, 27), b = stage(step, 28, 30), c = stage(step, 31, 34);
    o.plate('outer', [[14.6, 192], [15.6, 192.4], [15.9, 195], [15.2, 197.2], [14.3, 196.6], [14, 194]], METAL.titan, { round: 1, k: a });
    o.plate('inner', [[8.1, 190.4], [9.3, 189.8], [9.9, 192], [9.4, 194.4], [8.4, 194.4], [7.8, 192.6]], METAL.titan, { round: 1, k: b });
    if (c > 0) { o.plate('heel', [[10, 198.4], [13.4, 198.4], [14.4, 201], [13.9, 204.4], [11.6, 205.4], [9.2, 204.4], [8.8, 201]], METAL.titan, { round: 1.4, k: c }); o.line([[10, 199.4], [12.8, 199.4]], 0.3, METAL.titan[4], c * 0.8); o.line([[9.2, 202.6], [14, 202.6]], 0.25, METAL.titan[1], c); for (const q of [[10, 203.4], [13.3, 203.4], [11.7, 200.8]]) o.disc(q, 0.35, METAL.dark, c); o.glow([9.6 + 4 * u, 201.4], 1.5, PALE, c * 0.5 * Math.sin(u * Math.PI)); }
    // The Achilles tendon becomes a spring that breathes.
    const s = stage(step, 36, 41); if (s > 0) { const top = 187, len = 9.6 + 0.8 * beat, n = 6; o.rod([11.9, top], [11.9, top + len * s], 0.45, METAL.dark); for (let i = 0; i < n * s; i++) { const y = top + 0.6 + (i / n) * (len - 0.8); o.rod([10.6, y + 0.6], [13.2, y], 0.4, METAL.titan); } o.rod([10.6, top - 0.2], [13.2, top - 0.2], 0.6, METAL.steel); if (s >= 1) o.rod([10.6, top + len], [13.2, top + len], 0.6, METAL.steel); }
  }
  // The gear in the ankle joint, a cable to the foot, and light at the end.
  const g = stage(step, 38, 40), hub = F ? [12, 194.4] : [11.7, 202], lit = stage(step, 41, 45);
  if (g > 0) { o.line(CABLE[view], 0.6, METAL.dark, g); o.disc(hub, 2.3 * g, METAL.dark); o.wheel(hub, 2 * g, 10, t / 5, METAL.titan); if (lit > 0) { o.disc(hub, 0.95 * lit, METAL.cyan); o.glow(hub, 3.2 + 0.8 * beat, CYAN, lit * (0.3 + 0.3 * beat)); } }
  if (lit > 0) { o.line(CABLE[view], 0.3, CYAN, lit * 0.7); o.disc(at(CABLE[view], u), 0.35, PALE, lit * Math.sin(u * Math.PI)); }
  const jet = stage(step, 45, 48); if (jet > 0) for (const d of F ? [9.8, 14.9, 18.6] : [10, 13.4]) o.glow([d, F && d > 18 ? 205.4 : 207], 2.4 + 0.6 * beat, CYAN, jet * (0.75 + 0.25 * beat));
}
