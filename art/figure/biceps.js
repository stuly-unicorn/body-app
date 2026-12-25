// The upper arm. Front: the biceps with its long head (outside) and short head (inside), the brachialis that looks out
// on both sides of it, the edge of the triceps and the vein in the outer groove. Back: the triceps with its long head
// (inside), lateral head (outside) and medial head (low), around the flat white tendon in the shape of a horseshoe.
import { METAL, stage, swing } from './kit.js';
import { hex, ramp } from '../pixel.js';

// One outline per view, so the furrow under the tip of the shoulder muscle is flesh and not a hole.
export const region = {
  front: [[[34.2, 62.6], [36.7, 69.5], [38.5, 77], [38.4, 82], [34.5, 83.6], [31, 82.2], [28.6, 79], [26.2, 72], [26.2, 62.6], [28, 63.4], [31.5, 68.3]]],
  back: [[[34.3, 62.4], [37.2, 69.5], [39.1, 77], [38.8, 83.4], [34.5, 85], [31, 83.6], [29.2, 80.6], [27, 73.6], [28.2, 64.4], [29.6, 65], [31.5, 67.9]]],
};

export function front(p) {
  p.belly([[24.5, 62], [25, 70], [27.4, 78], [31, 86]], [[29, 62], [30, 70], [32, 78], [34, 87]], { n: 3, tone: -0.14, seed: 2 }); // triceps, inner edge
  p.belly([[33.4, 60], [35.2, 69], [36.4, 77], [37, 87]], [[36, 60], [38.4, 69], [39.8, 77], [39.6, 87]], { n: 2, tone: -0.02, seed: 3 }); // triceps, outer edge
  p.belly([[31, 65], [33, 72], [33.6, 79], [33.4, 88]], [[34.6, 65], [37.2, 73], [38.4, 80], [37.6, 88]], { n: 4, round: 0.7, tone: 0, seed: 4 }); // brachialis, outside
  p.belly([[28, 75], [28.8, 79], [31, 83], [33, 88]], [[32, 75], [33, 79], [34, 83], [35, 88]], { n: 3, tone: -0.04, seed: 5 }); // brachialis, inside
  p.belly([[29.6, 61], [30.8, 67], [31.6, 73], [32.8, 79], [34.1, 86]], [[31.6, 61], [34.4, 68], [36, 73.4], [35.9, 78], [35.1, 86]], { n: 3, round: 1, tone: 0.05, seed: 6 }); // long head
  p.belly([[26, 61], [26.4, 68], [27.6, 74], [30.6, 79.6], [33.9, 86]], [[29.8, 61], [31.6, 67], [32.4, 73], [33.2, 79], [34.9, 86]], { n: 4, round: 0.95, tone: 0.07, seed: 7 }); // short head
  p.lump([[33.4, 77.6], [34.3, 79.4], [35.2, 82], [35.4, 87], [33.4, 87], [33, 82.6], [32.9, 79.6]], { kind: 'tendon', round: 0.9 });
  p.groove([[31.2, 67], [32, 72], [33.2, 77.4]], { width: 0.4, k: 0.45 });
  p.line([[34.2, 63], [36, 69], [37.2, 75], [36.8, 79], [37.4, 85]], { width: 0.5 });
  p.line([[36.9, 78], [35.6, 80], [35, 83]], { width: 0.3 });
}
export function back(p) {
  p.belly([[26, 60], [26, 70], [28, 79], [31, 88]], [[38, 60], [40, 70], [40.4, 79], [39.6, 88]], { n: 6, tone: -0.12, seed: 8 }); // the deep layer, in the furrows
  p.belly([[28, 74], [29.4, 79], [31.4, 83], [33.4, 88]], [[33, 74], [34, 79], [35, 83], [35.6, 88]], { n: 3, tone: -0.06, seed: 2 }); // medial head, inside
  p.belly([[34, 74], [35.6, 79], [36, 83], [36, 88]], [[39, 74], [40, 79], [39.6, 83], [38, 88]], { n: 3, tone: -0.04, seed: 3 }); // medial head, outside
  p.lump([[32, 71], [33.8, 69.4], [35.6, 72], [36.9, 80], [37, 88], [33.8, 88], [33, 82], [32, 76]], { kind: 'tendon', round: 1.6, tone: -0.02 });
  p.groove([[33.8, 75], [34.7, 80], [35, 86]], { width: 0.25, k: 0.25 });
  p.groove([[34.7, 76], [36, 80.5], [36.4, 86]], { width: 0.25, k: 0.2 });
  p.belly([[28, 61], [26.4, 69], [27.6, 76], [30.2, 80.8], [33.4, 83.4]], [[30.8, 61], [33, 67.6], [33.5, 72], [33.2, 77], [33.8, 83]], { n: 5, round: 0.85, tone: 0.05, seed: 4 }); // long head
  p.belly([[31, 61], [32.8, 66.6], [34.6, 71], [35.8, 75.6], [37, 80.4]], [[35, 60], [38.2, 68], [39.8, 73], [39.8, 77.6], [38, 80.4]], { n: 4, round: 0.85, tone: 0.03, seed: 5 }); // lateral head
}

const CLOTH = ramp('#6a6558', '#a59f8c', '#cfc9b6', '#e8e3d2', '#fbf8ec'), CARBON = ramp('#080b12', '#141b27', '#28323f', '#465362', '#8b9aab');
const BLOOD = hex('#d01c38'), WET = hex('#ff7a80'), THREAD = hex('#f4e6d0'), LIGHT = hex('#d8fbff'), CYAN = hex('#4fe3ff');
// Per view: tears [points, healed from, healed at], the bandage, the dark inner bone, the carbon muscle, the piston, the reactor.
const PLAN = {
  front: {
    tears: [[[[27.9, 75.4], [29.6, 76.6], [31.8, 75.8]], 9, 21], [[[33, 75], [34.4, 75.6], [35.8, 74.8]], 5, 15], [[[34.8, 80.4], [36.2, 81], [37.8, 80.2]], 2, 9]],
    bruise: [31.5, 78.5], strap: [[25.8, 68.8], [32, 70], [37.6, 68.4]], bone: [[31.3, 68.6], [32.2, 73], [33.4, 78.4], [34.4, 82.4]],
    carbon: [[32.5, 69.4], [34.4, 70], [35.6, 73.6], [35.4, 77.4], [34.3, 79.8], [33.2, 77.6], [32.4, 73.4]], piston: [[35.4, 67.6], [37.2, 80.6]], core: [30.2, 73.4],
    vein: [[34.2, 63], [36, 69], [37.2, 75], [36.8, 79], [37.4, 85]], twitch: [[28.2, 66], [29.4, 71], [31, 76], [33, 80.6]],
  },
  back: {
    tears: [[[[28, 76], [29.8, 76.8], [31.8, 76.2]], 8, 20], [[[36, 74.4], [37.4, 75.2], [38.8, 74.4]], 5, 15], [[[33.6, 80], [34.8, 80.6], [36, 80]], 3, 11]],
    bruise: [31, 78], strap: [[26.6, 69], [32.6, 70.2], [38, 68.6]], bone: [[33.5, 72.6], [34.2, 76], [35, 80], [35.2, 84]],
    carbon: [[34.2, 66.4], [36.4, 67.4], [38.2, 72], [38.6, 75.6], [37.8, 78], [36.2, 75], [34.8, 71]], piston: [[29, 66.4], [31.4, 80.6]], core: [34, 74.6],
    vein: null, twitch: [[29.6, 66], [29.8, 71], [30.6, 76], [32.4, 81]],
  },
};
// A torn muscle: a dark gap with uneven ends of fibers that stick out from both sides, and closes as k goes to 0.
const ENDS = [0.5, 1.15, 0.8, 1.4, 0.95, 1.25, 0.6], TORN = hex('#1c020c'), RAW = hex('#e8485a');
const tear = (o, c, k) => { o.glow(c[1], 2.8, BLOOD, 0.7 * k); ENDS.forEach((h, i) => { const [d, y] = along(c, (i + 0.5) / 7), up = h * k, low = ENDS[(i + 3) % 7] * k; o.line([[d, y - up], [d, y + low]], 0.6, TORN, Math.min(1, k * 1.6)); o.dot([d, y - up - 0.2], WET, k); o.dot([d, y + low + 0.2], RAW, k); }); };
const along = (c, u) => { const q = Math.min(c.length - 1.001, Math.max(0, u * (c.length - 1))), i = Math.floor(q), f = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f]; };

export function real(o, { view, step, t }) {
  const g = PLAN[view], beat = swing(t); o.glow(along(g.twitch, t), 2, hex('#ffb09a'), 0.28 * Math.sin(t * Math.PI)); // a twitch runs down the fibers
  if (step < 24) {
    o.bruise(g.bruise, 5, 0.85 * (1 - stage(step, 4, 19)));
    g.tears.forEach(([c, from, to], i) => {
      const k = 1 - stage(step, from, to); if (k <= 0) return; tear(o, c, k);
      const u = (t + i * 0.35) % 1, [d, y] = c[1]; if (k > 0.35) { o.disc([d, y + 0.6 + u * 3], 0.32 + 0.12 * (1 - u), BLOOD, k * Math.sin(u * Math.PI)); o.disc(c[1], 0.45 + 0.2 * beat, BLOOD, 0.7 * k); o.dot([d, y - 0.2], WET, k * beat); }
      if (step >= 7) for (const a of [0.2, 0.5, 0.8]) { const [e, z] = along(c, a); o.line([[e, z - 0.9], [e, z + 0.9]], 0.25, THREAD, 0.85 * Math.min(1, k * 2)); } // stitches
    });
    const wrap = 1 - stage(step, 12, 17); if (wrap > 0) for (let i = step < 7 ? 1 : 0; i >= 0; i--) { // two turns of bandage, later one
      const [a, b, c] = g.strap.map(([d, y]) => [d, y + i * 1.7]), low = ([d, y]) => [d, y + 2]; o.plate('wrap' + i, [a, b, c, low(c), low(b), low(a)], CLOTH, { round: 0.7, k: wrap }); o.line([[a[0] + 1, a[1] + 1.2], [b[0], b[1] + 1], [c[0] - 1, c[1] + 0.8]], 0.25, hex('#a59f8c'), 0.7 * wrap);
    }
    return;
  }
  if (g.vein) { const u = t % 1; o.dot(along(g.vein, u), hex('#9fb4ff'), 0.8 * Math.sin(u * Math.PI)); }
  if (step <= 24) return;
  // 24: a rod of titanium in the furrow. 29: carbon muscle. 35: the piston. 41: the reactor.
  const k = stage(step, 24, 29), tip = along(g.bone, k); g.bone.filter(([, y]) => y < tip[1]).forEach((a, i) => { const b = g.bone[i + 1]; o.rod(a, b[1] < tip[1] ? b : tip, 0.6, METAL.titan); });
  g.bone.forEach((q) => { if (q[1] <= tip[1] + 0.01) o.disc(q, 0.75, METAL.steel); });
  const weave = stage(step, 29, 34); if (weave > 0) { o.plate('carbon', g.carbon, CARBON, { round: 1.4, k: weave }); const q = g.carbon; for (const u of [0.14, 0.36, 0.58, 0.8]) { const a = along([q[0], q[6], q[5], q[4]], u), b = along([q[1], q[2], q[3], q[4]], u); o.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.6], b], 0.35, METAL.titan[2], 0.8 * weave); } if (step >= 33) { const u = t % 1; o.disc(along([g.carbon[0], g.carbon[6], g.carbon[4]], u), 0.3, CYAN, Math.sin(u * Math.PI)); } }
  const push = stage(step, 35, 40); if (push > 0) {
    const [a, b] = g.piston, at = (u) => along(g.piston, u), end = 0.5 + 0.4 * push + 0.08 * push * beat;
    o.rod(at(0.4), at(Math.min(0.99, end)), 0.45, METAL.steel); o.rod(a, at(0.55), 0.95, METAL.titan); o.rod(at(0.5), at(0.57), 1.1, METAL.gold); o.disc(a, 1.2, METAL.steel); o.disc(at(Math.min(0.99, end)), 1, METAL.steel);
    if (step >= 40) o.line([at(0.12), at(0.42)], 0.5, CYAN, 0.55 + 0.4 * beat);
  }
  const glow = stage(step, 41, 46); if (glow > 0) {
    const [d, y] = g.core, r = 1.4 + 1.1 * glow; o.line([[d, y], [d + (g.piston[0][0] - d) * 0.5, y - 3.4], along(g.piston, 0.2)], 0.7, METAL.dark);
    o.disc(g.core, r + 0.5, METAL.dark); o.wheel(g.core, r, 10, t / 5, METAL.titan); o.disc(g.core, r * 0.5, METAL.cyan); o.glow(g.core, 3.4 + beat, CYAN, glow * (0.35 + 0.3 * beat));
    if (step >= 45) for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; o.dot(along(g.bone, u), LIGHT, Math.sin(u * Math.PI)); }
  }
}
