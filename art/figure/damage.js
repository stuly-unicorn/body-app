// The damage on the real body, step by step, the same story as data/steps/ and the big pictures of every section:
//   1 to 6    heat, bruises and swelling go away, one per step
//   7 to 18   four torn muscles join, three steps each: first threads, half joined, whole
//   19 to 22  four knots let go, or four cracks in the bone are sealed with gold
//   23, 24    the wrap comes loose, then it is off and full color returns
// TEARS gives the four tears of a section in the order of its steps: lists of [x, height, half width, half height] in the units
// of art/body.js. x is the distance from the midline; in sections without a left and right, below 0 is the left of the screen.
import { hex, ramp } from '../pixel.js';
import { swing } from './kit.js';

export const TEARS = {
  neck: { front: [[[0, 40, 2.8, 2.6]], [[6.2, 34, 1.8, 2.6]], [[-4, 36, 2.2, 3]], [[-6.4, 40.5, 2, 2]]], back: [[[3.6, 38.5, 2, 2]], [[-3.8, 34, 2, 2.6]], [[3.8, 33.5, 2, 2.2]], [[-3.4, 39.5, 2.4, 1.8]]] },
  shoulders: { front: [[[24.5, 48, 3.6, 2]], [[31, 54, 2.2, 3.4]], [[30.4, 62.5, 2, 3]], [[26, 55, 2.4, 3.6]]], back: [[[27, 48.5, 3.6, 2]], [[17, 55.4, 4, 2]], [[17.5, 64.4, 4.6, 2.4]], [[30.4, 57, 2.4, 4]]] },
  chest: { front: [[[-13, 53.6, 5, 3.2]], [[-12, 64.6, 5.4, 2.8]], [[13, 53.6, 5, 3.2]], [[12, 64.6, 5.4, 2.8]]] },
  upperBack: { front: [[[12, 42, 3.4, 1.5]], [[-12, 42, 3.4, 1.5]], [], []], back: [[[-7, 53, 4, 3.4]], [[7, 53, 4, 3.4]], [[-5, 65, 3, 4], [-16, 77, 5, 3.4]], [[5, 65, 3, 4], [16, 77, 5, 3.4]]] },
  biceps: { front: [[[33.6, 73, 1.7, 3]], [[29.4, 75.5, 2, 3.2]], [[36.8, 77, 1.5, 3]], [[28.2, 70, 1.5, 2.8]]], back: [[[37, 81, 1.5, 2.4]], [[33, 83.5, 1.8, 1.8]], [[35.8, 72.5, 1.8, 3.4]], [[30.4, 75, 2.2, 3.8]]] },
  elbows: { front: [[[35.6, 86, 1.8, 1.6]], [[39, 88.4, 1.4, 2.2]], [[32.2, 88, 1.4, 2.2]], [[35.4, 90.2, 1.7, 1.3]]], back: [[[35.6, 86.6, 1.8, 1.4]], [[39, 89.4, 1.4, 2.2]], [[32.4, 89, 1.4, 2.2]], [[35.6, 91, 1.8, 1.2]]] },
  hands: { front: [[[38.4, 111.6, 1.6, 1.8], [34.4, 98, 1.7, 3.6]], [[44.2, 110.6, 1.3, 2.2]], [[42, 118.2, 1.4, 2.8], [40.2, 101, 1.9, 3.8]], [[46.2, 119, 1.5, 2.6]]], back: [[[38.4, 111.6, 1.6, 1.8], [34.4, 98, 1.7, 3.6]], [[44.2, 110.6, 1.3, 2.2]], [[42, 118.2, 1.4, 2.8], [40.2, 101, 1.9, 3.8]], [[46.2, 119, 1.5, 2.6]]] },
  core: { front: [[[16, 85, 3.6, 5]], [[-16, 85, 3.6, 5]], [[4.2, 77.5, 3.4, 3.4], [-4.2, 80.5, 3.4, 2.6]], [[-3.6, 98, 3.2, 3.6], [3.6, 94, 3.2, 2.8]]], back: [[[-16.4, 94, 2.4, 3]], [[16.4, 94, 2.4, 3]], [], []] },
  lowerBack: { back: [[[-5.4, 88, 2.6, 4]], [[5.6, 95, 3, 4]], [[2.6, 86.6, 1.6, 3.4]], [[-5, 99, 3, 2.4]]] },
  hips: { front: [[[10, 107, 2.2, 3]], [[14.4, 103.6, 2.2, 2.4]], [[19.6, 106, 1.8, 3.4]], [[16.6, 110, 2.2, 1.8]]] },
  glutes: { back: [[[15, 103.8, 4.2, 1.8]], [[10, 111, 5, 2.4]], [[10, 119.4, 5.4, 2.6]], [[20.4, 115.5, 1.8, 4]]] },
  quads: { front: [[[14.4, 125, 2.8, 5]], [[21, 129, 1.8, 5]], [[7.4, 138.6, 2.2, 3.6]], [[12.6, 141.6, 1.9, 2.4]]] },
  hamstrings: { back: [[[18, 133, 2.4, 5]], [[11, 135, 2.2, 4.6]], [[4.6, 136, 1.8, 5]], [[10.6, 128, 3, 1.6]]] },
  knees: { front: [[[17, 152.4, 1.4, 3.2]], [[8, 150, 1.7, 2.2]], [[8, 156, 2, 1.8]], [[12.4, 158, 2, 1.3]]], back: [[[16.8, 152.6, 1.4, 3]], [[8, 151.4, 1.6, 2.2]], [[12.4, 152.6, 1.8, 2.4]], [[10, 156.4, 2.6, 1.1]]] },
  calves: { front: [[[6, 169, 1.6, 4.4]], [[18, 170, 1.6, 4.6]], [[14, 175, 1.9, 4]], [[12, 185, 2.4, 1.8]]], back: [[[8, 167, 2.8, 4.4]], [[16.6, 167, 2.8, 4.4]], [[16.4, 180.6, 1.8, 2.4]], [[12, 185, 2, 2.4]]] },
  ankles: { front: [[[12, 193, 2.2, 1.6]], [[15.6, 197, 1.5, 2]], [[9.6, 197, 1.4, 2]], [[12, 188, 2.2, 1.8]]], back: [[[12, 194, 1.6, 2]], [[15, 196.5, 1.3, 2.2]], [[9.2, 196.5, 1.3, 2.2]], [[12, 188.6, 2, 1.8]]] },
};
// Where the fibers run from side to side. Everywhere else they run up and down.
export const SIDEWAYS = new Set(['chest', 'upperBack', 'glutes', 'shoulders']);
// Steps 19 to 22. Cracked bones that gold seals, or joints and discs that go back into place. The other sections have cramped
// knots in the middle of their tears, and the core has a gap down the middle that closes from the top.
const GOLD = new Set(['chest', 'elbows', 'hands', 'ankles']), JOINT = new Set(['neck', 'shoulders', 'upperBack', 'lowerBack', 'hips', 'knees']);
const SPOTS = {
  chest: { front: [[0, 57], [9.6, 67.6], [-9.6, 67.6], [13.6, 60.6]] }, neck: { front: [[0, 43], [0, 40.4], [0, 37.6], [0, 34.8]], back: [[0, 41.4], [0, 38.6], [0, 35.8], [0, 32.8]] },
  upperBack: { back: [[0, 75], [0, 66], [0, 56], [0, 46]] }, lowerBack: { back: [[0, 102.4], [0, 96.6], [0, 91], [0, 85.4]] },
  shoulders: { front: [[25, 48], [28.4, 48.4], [30.6, 51], [28, 52.6]], back: [[13, 65], [10.6, 59.6], [13.4, 54], [22, 50.6]] },
  hips: { front: [[14.6, 107.4], [12.4, 104.8], [16.8, 104.8], [14.6, 102.4]] }, knees: { front: [[8.4, 155.6], [15.8, 155.6], [9.4, 151.6], [12, 149.4]], back: [[8.4, 154.6], [15.8, 154.6], [10, 151.6], [14, 151.6]] },
};
// Wraps: [from height, to height, from x, to x, slope]. They follow the outline of the body.
const WRAPS = {
  shoulders: [[62, 66.4, 26, 40]], chest: [[50, 52.4, -19, -9, 0.9], [50, 52.4, 9, 19, -0.9], [67.2, 70]], biceps: [[78.6, 82.4]], elbows: [[92, 94.6]], hands: [[103.4, 108.6], [124.6, 126, 45, 49], [128.4, 129.8, 45.4, 50]],
  core: [[88.4, 93.2]], lowerBack: [[89.6, 94.2]], glutes: [[106.2, 109.4]], quads: [[131, 136]], hamstrings: [[139, 143.4]], knees: [[146.6, 149], [157, 158.8]], calves: [[176, 180.4]], ankles: [[190, 192.6], [199, 201.6]],
};
// How far tear z is still open: 1 = fully, 0 = whole again.
export const opening = (step, z) => (step == null ? 0 : Math.max(0, Math.min(1, 1 - (step - 6 - 3 * z) / 3)));
// What a pixel at depth d of tear z gets from heat (red) and bruises (purple).
export const heat = (step, z) => (step < 1 + z ? 1.1 : (z < 2 ? step < 5 : step < 6) ? 0.6 : 0); // the swelling stays a little longer than the heat
// The evolution, as in data/titanium.js: bones and tendons get plates in steps 1 to 8, muscles turn to carbon fiber in 9 to 16.
export const plated = (step, z) => Math.max(0, Math.min(1, (step - 24 - 2 * z) / 2)), woven = (step, z) => Math.max(0, Math.min(1, (step - 32 - 2 * z) / 2));
// Steps 17 to 24: energy runs into the fibers, first faint and then bright, one muscle per step.
export const powered = (step, z) => (step >= 45 + z ? 0.78 : step >= 41 + z ? 0.38 : 0), ENERGY = hex('#5ff0ff');
export const CARBON = ramp('#080c14', '#1a2838', '#34506c', '#5b82a2', '#a4cade');
export const HOT = hex('#ff2a1c'), BRUISE = hex('#4a1a7a'), RAW = hex('#ff4436'), CAVE = ramp('#17040b', '#300813', '#4c101c');

const CLOTH = ramp('#57524c', '#978f82', '#cfc6b4', '#eee6d4', '#fffbee'), KNOT = ramp('#3a0408', '#8a1018', '#d02a2c', '#ff6a58', '#ffc4b0'), BLOOD = hex('#e01c30'), SEAL = hex('#ffc83c'), CUSHION = ramp('#24506e', '#4a86ac', '#8cc4e4', '#c8ecff', '#ffffff'), SPLIT = hex('#14040a');
// The moving part: glowing heat, blood, knots, cracks and wraps. area: the pixels of the section, W: the width of the picture.
export function drawDamage(o, c, { id, view, step, t, area, K, MID, side }) {
  const tears = TEARS[id][view]; if (!tears || step >= 24) return; const beat = swing(t);
  tears.forEach((list, z) => list.forEach(([x, y, w, h], n) => {
    const open = opening(step, z), q = (t + z * 0.29 + n * 0.5) % 1;
    if (step < 1 + z) o.glow([x, y], Math.max(w, h) * 1.7, z % 2 ? hex('#7a2ac0') : hex('#ff5a30'), 0.18 + 0.3 * swing(t, z * 0.25));
    if (open > 0.3) o.disc([x - w * 0.3 + n * 0.6, y + h * open * 0.75 + q * 2.6], 0.2 + 0.42 * Math.sin(q * Math.PI), BLOOD, Math.sin(q * Math.PI)); // a drop wells up and runs down
    if (n || open > 0 || step >= 23 || id === 'core' || JOINT.has(id) || SPOTS[id]) return;
    const left = step < 19 + z;
    if (GOLD.has(id)) { const p = [[x - w * 0.7, y - h * 0.5], [x - w * 0.15, y + h * 0.1], [x + w * 0.1, y - h * 0.25], [x + w * 0.7, y + h * 0.5]]; o.line(p, 0.85, left ? SPLIT : SEAL, left ? 0.95 : 0.8); if (!left) o.glow([x, y], 2.2, SEAL, 0.25 + 0.2 * beat); }
    else if (left) { const s = Math.min(1.5, w * 0.7), l = Math.min(3, h * 0.8); o.glow([x, y], l * 1.6, HOT, 0.4 + 0.3 * beat); o.plate(`knot${z}`, [[x, y - l], [x + s * 0.7, y - l * 0.45], [x + s, y], [x + s * 0.7, y + l * 0.45], [x, y + l], [x - s * 0.7, y + l * 0.45], [x - s, y], [x - s * 0.7, y - l * 0.45]], KNOT, { round: 1.4, k: 0.85 }); }
  }));
  (step < 23 ? SPOTS[id]?.[view] ?? [] : []).forEach(([x, y], z) => {
    const left = step < 19 + z;
    if (GOLD.has(id)) { o.line([[x - 1.7, y - 0.9], [x - 0.4, y + 0.3], [x + 0.3, y - 0.4], [x + 1.7, y + 0.9]], 0.8, left ? SPLIT : SEAL, 0.95); if (!left) o.glow([x, y], 2.2, SEAL, 0.25 + 0.2 * beat); return; }
    if (left) { o.glow([x, y], 2.6, HOT, 0.45 + 0.3 * beat); o.disc([x, y], 0.85, KNOT, 0.9); } else { o.disc([x, y], 0.8, CUSHION); o.glow([x, y], 1.9, CUSHION[3], 0.3 + 0.2 * beat); }
  });
  if (id === 'core' && view === 'front' && step < 22) { const top = step < 19 ? 72.4 : [79, 86.6, 92.4][step - 19], w = 0.75; o.plate(`gap${top}`, [[-w * 0.4, top], [w * 0.5, top + 0.4], [w, (top + 104) / 2], [w * 0.4, 104], [-w * 0.6, 103.6], [-w, (top + 104) / 2 - 1]], KNOT.slice(0, 3), { round: 0.6 }); for (let y = top + 2; y < 103; y += 3.4) o.line([[-1.6, y], [1.6, y + 0.4]], 0.3, CLOTH[3], 0.8); }
  for (const [y0, y1, x0 = -99, x1 = 99, slope = 0] of WRAPS[id] ?? []) {
    const loose = step >= 23, tall = (y1 - y0) * (loose ? 0.45 : 1), turns = Math.max(2, Math.round((y1 - y0) / 1.3)); let a = 1e9, b = -1e9; const spots = [];
    for (const [px, py] of area) { const d = ((px + 0.5) / K - MID) * (side ?? 1), y = (py + 0.5) / K; if (d < x0 || d > x1) continue; const u = y - y0 - slope * (d - (x0 > -99 ? (x0 + x1) / 2 : 0)); if (u > -1.5 && u < tall + 1.5) { spots.push([px, py, d, u]); a = Math.min(a, px); b = Math.max(b, px); } }
    const m = (a + b) / 2, r = (b - a) / 2 || 1;
    for (const [px, py, , u0] of spots) { const e = (px - m) / r, u = u0 - 0.7 * (1 - e * e) + (loose ? e * 0.8 : 0); if (u < 0 || u > tall) continue; const f = ((u / tall) * turns * (loose ? 0.45 : 1) + e * 0.12) % 1, v = (f < 0.2 ? 0.12 : 0.62 + 0.25 * (1 - f)) - Math.max(0, e) * 0.28 - (e < -0.85 ? 0.12 : 0); c.data[py * c.w + px] = CLOTH[Math.max(0, Math.min(4, Math.floor(v * 5 + ((px + py) & 1) * 0.4)))]; }
  }
}
