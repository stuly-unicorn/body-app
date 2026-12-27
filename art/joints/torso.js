// The trunk that the chest and core close-ups share. Middle of the body x = 0, top of the breastbone y = 12, their left = +x. Both halves.
import { S, P3, vertebra, disc, rib, placed } from './shapes.js';
import { shoulder } from './shoulder.js';
import { hip } from './hip.js';
const FLIP = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const pair = (bone, c) => [placed(bone, c), placed(bone, [-c[0], c[1], c[2]], FLIP)];
export const left = (lines, [x, y, z] = [0, 0, 0]) => lines.map((l) => (typeof l === 'string' ? P3(l) : l).map((q) => [q[0] + x, q[1] + y, q[2] + z]));
export const right = (lines, at) => left(lines, at).map((l) => l.map((q) => [-q[0], q[1], q[2]]));
export const AT = [16, 8.6, -0.8]; // where the shoulder of shoulder.js sits
const deep = [4.4, 5.6, 6.4, 7, 7.4, 7.6, 7.7, 7.7, 7.6, 7.3, 6.6, 5.6], wide = [5.2, 7.6, 9.2, 10.4, 11.2, 11.8, 12.2, 12.4, 12.4, 12, 11, 8.6], drop = [3.6, 4.8, 5.8, 6.8, 7.6, 8.4, 9.2, 9.8, 10, 10, 8.6, 6.6], to = [150, 154, 151, 147, 142, 137, 131, 125, 119, 113, 82, 58];
const RIB = (side) => wide.map((w, i) => rib({ x: 0, y: 15 - i * 2.45, z: 0, wide: w, deep: deep[i], drop: drop[i], from: 18, to: to[i], side }));
export const L = RIB(1), R = RIB(-1); // ribs[i].at(degrees from the back, 1 = on the rib) is a point on it
const bend = (i) => (i > 0 && i < 10 ? 0.8 * Math.sin((i - 1) / 9 * Math.PI) : 0);
export const CHEST = Array.from({ length: 12 }, (_, i) => [0, 15.2 - i * 2.5, -deep[i] + 2.6 - bend(i) * 0.4]), LOW = [0, 1, 2, 3, 4].map((i) => [0, -15.6 - i * 3.55, [-3, -2.4, -2, -2.2, -3][i]]), NECK = [0, 1, 2].map((i) => [0, 17.6 + i * 1.95, -1.5 + i * 0.35]);
const between = (A, k) => A.slice(1).map((c, i) => disc(k, c.map((v, e) => (v + A[i][e]) / 2)));
const NOTCH = [11, 8.8, 6.3, 4, 1.9, 0.1, -1.4], front = (y) => 4.9 + (11.5 - y) * 0.27; // how far forward the breastbone is at a height
const cartilage = [L, R].flatMap((side, s) => side.slice(0, 10).reduce((all, r, i) => { all.push((() => { const e = r.at(to[i] - 2), k = s ? -1 : 1; if (i < 7) { const end = [k * 1.5, NOTCH[i], front(NOTCH[i])]; return [e, [(e[0] * 0.55 + end[0] * 0.45), Math.min(e[1], end[1]) * 0.75 + Math.max(e[1], end[1]) * 0.25 - (i > 3 ? 0.6 : 0), (e[2] + end[2]) / 2 + 0.35], end]; }
  const u = all[i - 1][1]; return [e, [(e[0] + u[0]) / 2, (e[1] + u[1]) / 2 - 0.7, (e[2] + u[2]) / 2 + 0.4], [u[0], u[1] - 0.3, u[2]]]; })()); return all; }, []));
export const BONES = {
  ribs: [L, R].map((side) => ({ key: side === L ? 'ribs' : 'ribsR', tubes: side.map((r) => r.tubes[0]), normals: side.map((r) => r.normals[0]), w: 0.62, h: 0.32, long: 28, end: 0.92 })),
  sternum: { key: 'sternum', solid: [S.join(0.4, S.ell([0, 10, front(10)], [2.7, 1.9, 0.7]), S.ell([0, 11.2, 4.9], [2.2, 0.8, 0.8]), ...[7.4, 5.2, 3, 0.9, -0.9].map((y, i) => S.ell([0, y, front(y)], [1.35 + i * 0.12, 1.5, 0.62])), S.cap([0, -2, front(-2)], [0, -4.6, front(-3.6)], 0.62, 0.34)), [-3.4, -5.6, 3.4], [3.4, 12.8, 10.6], 0.3] },
  spine: [...NECK.map((c) => ({ key: 'spine', solid: vertebra('C', c, -4, 1.15) })), ...CHEST.map((c, i) => ({ key: 'spine', solid: vertebra('T', c, 14 - i * 2.4) }))],
  low: LOW.map((c, i) => ({ key: 'low', solid: vertebra('L', c, [-4, -2, 2, 8, 14][i]) })),
  arms: [...[0, 1].flatMap((i) => pair(shoulder.bones[i], AT)), ...pair(shoulder.bones[2], AT).map((solid) => ({ key: 'hum', solid }))],
  stump: { key: 'stump', solid: placed([S.cut(0.1, shoulder.bones[2][0], (q) => q[1] + 8.4), [-3, -10, -3.2], [4.2, 3.2, 3.4], 0.3], AT) }, // the upper arm, sawn off so the ribs behind it show
  pelvis: [...pair(hip.bones[0], [9, -34, 0]), placed(hip.bones[1], [9.4, -34, 0])],
};
export const SOFT = {
  cart: { name: 'Rib cartilage', latin: 'joins ribs and breastbone', lig: 1, w: 0.62, h: 0.42, n: [0, 0, 1], end: 0.95, lines: cartilage },
  discs: { name: 'Discs', latin: 'cushions of the spine', lig: 1, solid: [...between(CHEST, 'T'), ...between(LOW, 'L')], at: [0, -20, -2] },
  icl: { name: 'Intercostals', latin: 'muscles between the ribs', w: 0.78, h: 0.18, n: [0.6, 0, 0.8], end: 0.9, lines: [L, R].flatMap((side) => side.slice(0, 9).map((r, i) => Array.from({ length: 8 }, (_, k) => { const d = 22 + (Math.min(to[i], to[i + 1]) - 22) * k / 7, a = r.at(d, 0.965), b = side[i + 1].at(d, 0.965); return a.map((v, e) => (v + b[e]) / 2); }))) },
  icf: { name: 'Intercostals', latin: 'muscles between the ribs', w: 0.8, h: 0.2, n: [0, 0, 1], end: 0.9, lines: [0, 1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2].map((k) => { const a = cartilage[s * 10 + i][k], b = cartilage[s * 10 + i + 1][k]; return a.map((v, e) => (v + b[e]) / 2 - (e === 2 ? 0.15 : 0)); }))) },
};
// the rounded wall of the belly: degrees from the front, height, how far in (1 = outer layer)
export const wall = (deg, y, k = 1) => { const a = deg * Math.PI / 180, w = 10.9 + 1.5 * Math.min(1, Math.abs(y + 17) / 9) ** 2, d = Math.cos(a) > 0 ? 8.2 - Math.max(0, -26 - y) * 0.32 : 6.4; return [w * Math.sin(a) * k, y, d * Math.cos(a) * k]; };
