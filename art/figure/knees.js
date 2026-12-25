// The knees. Front: the kneecap in its hood of tendon, the thigh tendon above and the shin tendon below, the drop of the
// inner thigh muscle, the side ligaments, the two fat pads and the ends of the thigh bone and shin bone under the skin.
// Back: the diamond hollow with nerve, vein and artery, between the hamstring tendons and the two calf heads.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

// A little wider than the old shapes, so the knee joins the thigh and the shin without a gap.
export const region = {
  front: [[[5.2, 147.8], [8.4, 148.4], [11, 145.6], [13, 144.8], [16.4, 143.8], [19.5, 145.6], [19.3, 151], [18.3, 158.8], [12, 161], [6, 159.2], [4.9, 153.4]]],
  back: [[[5.3, 148.8], [8, 148.4], [11, 147.6], [13, 147.5], [15.4, 147.7], [19.4, 148.2], [19.2, 154], [18.6, 158], [12.4, 158.8], [5.6, 158.3], [4.9, 153.4]]],
};
const CAP = [[12.3, 147.8], [14.6, 148.5], [15.5, 150.7], [14.4, 153], [12.4, 154.8], [10.5, 153], [9.4, 150.7], [10.2, 148.5]];

export function front(p) {
  // The deep bed: joint capsule, with the round ends of the thigh bone (above) and the shin bone (below) pushing through.
  p.lump([[4, 147], [12, 143], [20.6, 143], [20, 153], [19, 160], [12, 163], [5, 161], [4, 153]], { round: 2.5, tone: -0.25 });
  p.lump([[13.2, 157], [15.4, 155.4], [18.6, 155], [18.2, 159], [14.4, 161.6], [13, 160]], { round: 1.8, tone: 0, fiber: 60, step: 1.1 });
  p.lump([[5.2, 156], [8.6, 155.4], [11.4, 157.6], [11.2, 161.4], [6.2, 160]], { round: 1.8, tone: 0.04, fiber: 115, step: 1.1 });
  p.lump([[14.6, 149.6], [17.4, 148.4], [19.4, 150.4], [18.6, 154.6], [15.6, 155.6], [14, 153.6]], { round: 2.2, tone: 0.02, fiber: 65, step: 1.2 });
  p.lump([[4.9, 152], [8, 150.4], [10.6, 152.4], [10.4, 155], [7.4, 156.4], [5, 155]], { round: 2.2, tone: 0.06, fiber: 110, step: 1.2 });
  // Fat pads beside the shin tendon.
  p.lump([[9.3, 154.2], [11, 154.6], [11.5, 157.6], [10.2, 158.6], [8.7, 156.6]], { round: 1.2, tone: 0.14 });
  p.lump([[15.4, 154.2], [13.8, 154.6], [13.2, 157.4], [14.4, 158.4], [16, 156.4]], { round: 1.2, tone: 0.1 });
  // Side ligaments: flat bands from the thigh bone to the shin.
  p.lump([[5.9, 152.6], [6.9, 152.6], [7.4, 156], [8.3, 159.6], [7, 159.4], [6.1, 156]], { kind: 'tendon', round: 0.7, tone: -0.12, fiber: 82, step: 0.6 });
  p.lump([[18.2, 145.4], [19, 147], [18.8, 152], [17.4, 157.4], [16.5, 157], [17.6, 152]], { kind: 'tendon', round: 0.7, tone: -0.14, fiber: 100, step: 0.6 });
  // Outer and inner thigh muscles hold the kneecap from both sides; the inner one hangs lower, as a drop.
  p.belly([[14, 143], [14.2, 146], [14, 149]], [[19, 143.6], [18.4, 147.6], [15, 151.4]], { n: 5, tone: 0.03, seed: 3 });
  p.lump([[4, 146.6], [11, 144.6], [11, 149], [10.6, 152.4], [8.6, 153.8], [6.2, 153], [4.6, 150.6]], { round: 2.6, tone: 0.06, fiber: 38, step: 1.25, seed: 4 });
  // Thigh tendon, bump of the shin, shin tendon and kneecap.
  p.lump([[11, 142.6], [14, 142.6], [14.3, 146], [15, 149.6], [9.8, 149.6], [10.6, 146]], { kind: 'tendon', round: 1.2, tone: -0.1, fiber: 90, step: 0.8 });
  p.lump([[10.4, 159.6], [12.2, 158.2], [14, 159.4], [14, 162], [10.6, 162]], { kind: 'bone', round: 1.3, tone: -0.02 });
  p.lump([[10.4, 152.6], [14.6, 152.6], [13.7, 156], [13.3, 159.4], [12.3, 160], [11.4, 159.4], [11.2, 156]], { kind: 'tendon', round: 1.1, tone: -0.1, fiber: 90, step: 0.8 });
  p.lump(CAP, { kind: 'bone', round: 2.6, tone: -0.06 });
  p.groove([[10.4, 151], [12.3, 151.9], [14.6, 151]], { width: 0.6, k: 0.26 });
  for (const [d, a, b] of [[11.3, 148.9, 150.4], [12.5, 148.6, 150.8], [13.7, 148.9, 150.3], [12, 152.4, 153.8]]) p.groove([[d, a], [d + 0.05, b]], { width: 0.32, k: 0.28 });
  p.groove([[15.1, 150.6], [14.2, 152.8], [12.5, 154.3], [10.8, 152.8]], { width: 0.7, k: 0.28 });
  p.ridge([[10.4, 149.6], [11.4, 148.6], [12.4, 148.4]], { width: 0.4, k: 0.6 });
  // A net of thin veins over the inner side.
  p.line([[5.6, 158.6], [6, 155], [7.4, 152.6], [7, 149]], { width: 0.45, k: 0.4 });
}
const NERVE = [[12.9, 147], [12.8, 150], [12.6, 154], [12.4, 159]], VEIN = [[11.8, 147], [11.6, 150], [11.6, 154], [11.8, 159]], ARTERY = [[10.7, 147], [10.4, 150], [10.5, 153.6], [11.1, 157.6]], BRANCH = [[13.1, 149], [14.6, 151.6], [16, 154.4], [17.4, 158.4]];

export function back(p) {
  p.lump([[4, 147], [12, 146], [20, 147], [20, 153], [19, 160], [12, 161], [5, 160], [4, 153]], { round: 2, tone: -0.42 });
  p.lump([[8, 151], [12, 148.4], [16, 151], [15, 154.6], [12, 156.6], [9, 154.6]], { round: 1.4, tone: -0.3, fiber: 20, step: 1.3 });
  // The two calf heads rise from the ends of the thigh bone and close the diamond below.
  p.belly([[6, 151], [4.4, 155], [4, 161]], [[8.4, 151.2], [11.4, 155.4], [11.9, 161]], { n: 5, tone: 0.06, seed: 6 });
  p.belly([[15.8, 151.4], [13.2, 155.4], [12.5, 161]], [[18, 151], [19.6, 155], [20, 161]], { n: 5, tone: 0.02, seed: 7 });
  p.line(ARTERY, { kind: 'muscle', width: 0.8, tone: 0.2 });
  p.line(VEIN, { width: 1, tone: 0.12 });
  p.line([[11.6, 153], [9.6, 154.6], [8.6, 157], [8.4, 159]], { width: 0.45, k: 0.6 });
  p.line(NERVE, { kind: 'tendon', width: 0.8, tone: 0 });
  p.line(BRANCH, { kind: 'tendon', width: 0.6, tone: -0.1 });
  // Hamstrings: the inner pair and the outer one narrow into cords that frame the diamond.
  p.belly([[4, 146], [4.6, 150], [5.4, 155]], [[10.6, 146], [8.8, 150], [7, 155]], { n: 4, tone: 0.04, seed: 8 });
  p.belly([[14.6, 146], [16, 150], [17.4, 155]], [[20, 146], [19.8, 150], [18.8, 155]], { n: 4, tone: 0.02, seed: 9 });
  p.lump([[8.2, 147], [9.2, 147.4], [8.2, 151.4], [7.2, 155.4], [6.6, 159.4], [5.6, 159.4], [6.2, 155], [7.2, 151]], { kind: 'tendon', round: 0.7, tone: -0.06 });
  p.lump([[16.4, 148.4], [17.2, 149.6], [18.4, 153], [18.8, 157], [18.2, 158.6], [17.4, 157.4], [17.2, 153.6]], { kind: 'tendon', round: 0.8, tone: -0.06 });
}

// ---- the real view ---------------------------------------------------------------
const GAUZE = ramp('#8a7c6c', '#c4b8a4', '#e6dcc8', '#f6f0e2', '#ffffff'), BLOOD = ramp('#3a0210', '#8a0a20', '#d0203a', '#ff6a6a', '#ffe0d8'), ICE = hex('#8cf0ff'), LIGHT = hex('#4fe3ff');
// Gauze: n turns, each one lying a little askew over the last. lean: how much lower it sits on the inner side.
const wrap = (o, y, bow, n, lean = 0) => { for (let i = 0; i < n; i++) { const a = y + i * 1.05, q = i % 2 ? 0.25 : -0.1; o.plate(`w${y}/${i}`, [[3.6, a + lean + q], [12, a + bow + lean / 2], [21, a - q], [21, a + 1.35 - q], [12, a + bow + lean / 2 + 1.35], [3.6, a + lean + 1.35 + q]], GAUZE, { round: 0.6 }); } };
const along = (c, s) => { const q = Math.min(0.9999, Math.max(0, s)) * (c.length - 1), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };
// A shock absorber: a wide sleeve above, a bright rod that slides in it, and a ball at each end.
const piston = (o, a, b, move, live) => { const m = 0.5 + 0.1 * move, c = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]; o.rod(a, b, 0.32, METAL.titan); o.rod(a, c, 0.62, METAL.steel); o.disc(c, 0.72, live ? METAL.cyan : METAL.titan); o.disc(a, 0.85, METAL.titan); o.disc(b, 0.8, METAL.titan); };
const bolt = (o, at) => { o.disc(at, 0.5, METAL.steel); o.dot(at, hex('#0b111b')); };
const cuff = (o, key, y, bow, live, t, lean = 0) => { const low = (d) => (lean * (20 - d)) / 16;
  o.plate(key, [[3.6, y + low(3.6)], [12, y + bow + low(12)], [21, y - 0.2], [21, y + 2.3], [12, y + bow + 2.5 + low(12)], [3.6, y + 2.5 + low(3.6)]], METAL.steel, { round: 0.9 });
  for (const d of [8.6, 15.8]) o.line([[d, y + low(d) + bow * 0.7 + 0.4], [d, y + low(d) + bow * 0.7 + 2.1]], 0.25, hex('#0b111b'));
  if (live) { o.line([[5, y + low(5) + 1.3 + bow * 0.2], [12, y + low(12) + 1.25 + bow], [19.4, y + 1.1 + bow * 0.1]], 0.3, LIGHT, 0.55); const s = swing(t); o.glow([5.5 + 13 * s, y + low(5.5 + 13 * s) + 1.2 + bow * 4 * s * (1 - s)], 1.6, hex('#ffffff'), 0.8); }
};
const drop = (o, at, t) => { const s = t % 1, r = 0.55 * Math.sin(Math.PI * s); if (r > 0.12) o.disc([at[0], at[1] + 1.8 * s * s], r, BLOOD); };

function realFront(o, step, t) {
  const beat = swing(t);
  // A small twitch runs down the inner thigh muscle into the kneecap.
  if (step < 45) { const s = t * 1.5 - 0.2, on = Math.sin(Math.PI * Math.min(1, Math.max(0, s))); if (on > 0) o.glow(along([[6.6, 148.4], [8, 150], [9.6, 151.6]], s), 1.8, hex('#ffb49c'), 0.5 * on); }
  if (step < 24) {
    const open = (a, b) => 1 - stage(step, a, b), swell = open(2, 7);
    o.bruise([8, 151], 4.6, 0.8 * open(3, 12)); o.bruise([16.6, 156], 3.8, 0.8 * open(5, 15));
    if (swell > 0) { o.glow([15.6, 153.6], 4.4 + 0.5 * beat, hex('#ff2a3a'), 0.6 * swell); o.glow([8.4, 156], 4 + 0.5 * beat, hex('#ff2a3a'), 0.55 * swell); }
    o.wound([[5.4, 155.6], [6.8, 155], [8.2, 154.8]], 0.7, open(7, 10)); // inner side ligament
    o.wound([[16.4, 152.4], [17.8, 152.8], [19.2, 153.8]], 0.7, open(10, 13)); // outer side ligament
    o.wound([[8.8, 153.8], [9.8, 155.4], [10, 157.2]], 0.55, open(13, 16)); // joint cushion
    o.wound([[10.6, 156.4], [12.4, 156.8], [14.2, 156]], 0.95, open(16, 19)); // shin tendon
    o.wound([[10.8, 148.4], [12, 150], [12.2, 151.4], [13.6, 153.2]], 0.5, open(19, 23)); // crack in the kneecap
    if (step < 18) drop(o, [12.6, 156.6], t); if (step < 9) drop(o, [6.8, 155], t + 0.4); if (step < 12) drop(o, [17.8, 153], t + 0.7);
    if (step < 20) { wrap(o, 144.6, 0.3, step < 14 ? 3 : 2, 2.6); wrap(o, step < 14 ? 157.7 : 158.7, 0.7, 3); }
  }
  if (step < 25) return;
  // Plates on the ends of the thigh bone and the shin bone, one after the other.
  if (step >= 28) { o.plate('f1', [[14.9, 151.2], [17.2, 150], [18.4, 151.4], [17.8, 154], [15.4, 154.8], [14.4, 153.4]], METAL.titan); bolt(o, [16.9, 151.6]); bolt(o, [15.9, 153.6]); }
  if (step >= 29) { o.plate('f2', [[6, 152.4], [8.6, 151.6], [10.2, 153.4], [9.8, 155], [7.2, 155.4], [5.8, 154.2]], METAL.titan); bolt(o, [7.4, 153.2]); bolt(o, [8.9, 154.2]); }
  if (step >= 31) { o.plate('t1', [[14.2, 156.6], [17.6, 155.8], [17.8, 158], [14.4, 160.4]], METAL.titan); bolt(o, [16.4, 157.3]); }
  if (step >= 32) { o.plate('t2', [[6.6, 156.6], [10.4, 156.8], [10.9, 160], [7, 159]], METAL.titan); bolt(o, [8, 157.8]); }
  // The shin tendon becomes a pair of cables.
  if (step >= 37) { const q = stage(step, 36, 39); for (const d of [11.6, 13]) o.line([[d, 154], [d * 0.6 + 4.92, 154 + 6 * q]], 0.85, METAL.steel); for (let i = 0; i < 3; i++) if (q > i / 3) o.line([[11, 155.6 + i * 1.5], [13.6, 155.6 + i * 1.5]], 0.45, METAL.titan); }
  if (step >= 34) piston(o, [18.3, 147.4], [17.4, 157.6], beat, step >= 42);
  if (step >= 35) piston(o, [5.9, 150.4], [7.2, 158.2], beat, step >= 42);
  // The kneecap: a shield, later with a turning wheel and a light in it.
  const up = stage(step, 24, 27); o.plate('cap', CAP, METAL.titan, { round: 1.3, k: up });
  if (step >= 27 && step < 40) { bolt(o, [12.4, 148.9]); bolt(o, [10.5, 150.7]); bolt(o, [14.4, 150.7]); bolt(o, [12.4, 153.4]); const s = swing(t); o.glow([10.4 + 4 * s, 149.4 + 2.6 * s], 1.5, hex('#ffffff'), 0.7); }
  if (step >= 40) { o.disc([12.4, 150.8], 2.7, METAL.dark); o.wheel([12.4, 150.8], 2.4, 10, t / 5, METAL.titan); o.disc([12.4, 150.8], 1.2, step >= 43 ? METAL.cyan : METAL.steel); if (step >= 43) o.glow([12.4, 150.8], 3.6 + beat, LIGHT, 0.3 + 0.3 * beat); }
  if (step >= 45) cuff(o, 'c1', 144.7, 0.3, step >= 47, t, 2.8);
  if (step >= 46) cuff(o, 'c2', 158, 0.9, step >= 48, t + 0.5);
}

function realBack(o, step, t) {
  const beat = swing(t), pulse = Math.max(0, Math.sin(t * Math.PI * 4)) ** 2;
  // Blood runs through the hollow in every phase: two soft beats per loop.
  const ink = step >= 43; o.line(ARTERY, 0.55 + 0.25 * pulse, ink ? LIGHT : hex('#f0343c'), 0.55 + 0.35 * pulse);
  if (step < 24) {
    const open = (a, b) => 1 - stage(step, a, b), swell = open(2, 7);
    o.bruise([12, 152.4], 4.8, 0.8 * open(4, 14)); o.bruise([7, 154], 3.4, 0.7 * open(3, 11));
    if (swell > 0) { o.glow([15, 154], 4.4 + 0.5 * beat, hex('#ff2a3a'), 0.6 * swell); o.glow([8.4, 151.6], 3.8 + 0.5 * beat, hex('#ff2a3a'), 0.5 * swell); }
    o.wound([[5.6, 153.8], [7.2, 153.2], [8.8, 153]], 0.75, open(8, 12)); // inner cord
    o.wound([[16, 152.2], [17.8, 152.8], [19.2, 153.8]], 0.75, open(11, 15)); // outer cord
    o.wound([[13.8, 154], [14.9, 155], [15.4, 156.8]], 0.65, open(14, 18)); // outer calf head
    o.wound([[8, 154], [8.8, 155.2], [9, 157]], 0.65, open(18, 22)); // inner calf head
    if (step < 14) drop(o, [17.8, 153], t); if (step < 17) drop(o, [15.2, 155], t + 0.5); if (step < 11) drop(o, [7.2, 153], t + 0.75);
    if (step < 20) { wrap(o, step < 14 ? 147.4 : 146.9, 0.3, 3); wrap(o, step < 14 ? 156.6 : 157.5, 0.4, 3); }
  }
  if (step < 25) return;
  if (step >= 28) { o.plate('k1', [[13.8, 150], [16, 150.4], [17, 153.4], [15.4, 155.4], [13.9, 153.8]], METAL.titan); bolt(o, [15, 151.6]); bolt(o, [15.6, 153.8]); }
  if (step >= 30) { o.plate('k2', [[10, 150.2], [8.4, 150.8], [7.6, 153.4], [9, 155.2], [10.2, 153.8]], METAL.titan); bolt(o, [9.3, 151.8]); bolt(o, [8.8, 153.8]); }
  // Clamps on the cords first, then a shock absorber along each of them.
  if (step < 34) for (const [i, a, b] of [[25, [7, 150.6], [8.8, 151.2]], [26, [16.6, 151.2], [18.4, 150.6]], [27, [5.8, 155.6], [7.6, 156]], [27, [17.2, 156], [19, 155.6]]]) { if (step >= i) o.line([a, b], 1, METAL.titan); }
  if (step >= 34) piston(o, [17.4, 149.6], [18.2, 157.2], beat, step >= 42);
  if (step >= 35) piston(o, [7.9, 149.4], [6.4, 157.2], beat, step >= 42);
  // A hinge across the hollow, later with a turning wheel and a light in it.
  if (step >= 37) { o.rod([8.6, 152.6], [15.8, 152.6], 0.55, METAL.steel); o.disc([12.2, 152.6], 2.6, METAL.dark); o.wheel([12.2, 152.6], 2.3, 10, step >= 40 ? t / 5 : 0, METAL.titan); o.disc([12.2, 152.6], 1.1, step >= 43 ? METAL.cyan : METAL.steel); }
  if (step >= 43) o.glow([12.2, 152.6], 3.4 + beat, LIGHT, 0.3 + 0.3 * beat);
  if (step >= 45) cuff(o, 'c1', 147.6, 0.2, step >= 47, t);
  if (step >= 46) cuff(o, 'c2', 156.2, 0.5, step >= 48, t + 0.5);
}
export function real(o, { view, step, t }) { (view === 'front' ? realFront : realBack)(o, step, t); }
