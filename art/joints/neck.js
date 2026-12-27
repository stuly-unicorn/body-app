// The neck. x = 0 is the middle, the middle of the fourth neck vertebra is at 0 0 -1.3.
import { V } from '../moves/geometry.js';
import { S, P3, vertebra, disc, rib, placed } from './shapes.js';
import { shoulder } from './shoulder.js';
// A stack of vertebrae along its natural curve, and the discs between them. list: [kind, y, z, size]
export function column(list) {
  const n = list.length - 1, at = (i) => list[Math.max(0, Math.min(n, i))], lean = (i) => Math.atan2(at(i - 1)[2] - at(i + 1)[2], at(i - 1)[1] - at(i + 1)[1]) * 180 / Math.PI;
  return { bones: list.map(([k, y, z, s = 1], i) => (k ? vertebra(k, [0, y, z], lean(i), s) : null)).filter(Boolean),
    discs: list.slice(1).map(([k, y, z, s = 1], i) => { const [, y0, z0] = list[i], a = Math.atan2(z0 - z, y0 - y), d = disc(k, [0, (y + y0) / 2, (z + z0) / 2], s); d.place.m = [[1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)]]; return d; }) };
}
// A rib that starts at the joint with its vertebra (body at y, z).
export const joined = (r, side, y, z) => { const more = [[1.7 * side, y + 0.75, z - 0.7], [2.7 * side, y + 0.55, z - 1.7]], [l] = r.tubes, [n] = r.normals; return { ...r, tubes: [[...more, ...l]], normals: [[n[0], n[0], ...n]] }; };
export const MIRROR = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const move = (lines, [x, y, z], s = 1) => lines.map((l) => (typeof l === 'string' ? P3(l) : l).map((q) => [(q[0] + x) * s, q[1] + y, q[2] + z])); // lines somewhere else, s = -1 on their right
export const flip = (o) => ({ ...o, lines: move(o.lines, [0, 0, 0], -1), n: [-o.n[0], o.n[1], o.n[2]], at: o.at && [-o.at[0], o.at[1], o.at[2]] }); // the same muscle on their right
export const twin = (bone, c) => [placed(bone, c), placed(bone, [-c[0], c[1], c[2]], MIRROR)];

const SPINE = [['C', 3.6, -1.85, 1.1], ['C', 1.75, -1.5, 1.1], ['C', 0, -1.3, 1.1], ['C', -1.8, -1.5, 1.12], ['C', -3.6, -2.05, 1.15], ['C', -5.4, -2.8, 1.2], ['T', -7.5, -3.6, 0.95], ['T', -10, -4.1, 1], ['T', -12.6, -4.5, 1.02], ['T', -15.2, -4.7, 1.02]], C = column(SPINE);
const RIBS = [0, 1, 2, 3].flatMap((i) => [1, -1].map((side) => joined(rib({ x: 0, y: -7 - i * 2.6, z: 0.4, wide: [5.4, 7.6, 9, 9.9][i], deep: [5.4, 6, 6.4, 6.7][i], drop: [4, 5, 5.6, 6][i], from: 26, to: 170, side }), side, SPINE[i + 6][1], SPINE[i + 6][2])));
const UP = 10.6, sym = (f) => (q) => f([Math.abs(q[0]), q[1] - UP, q[2]]); // the skull is carved around its own middle
const skull = sym(S.cut(0.25, S.cut(0.3, S.join(0.9, S.ell([0, 3.4, -1.6], [7.2, 7.6, 9.2]), S.ell([0, 0.6, 4.4], [5.6, 4.4, 4]), S.ell([0, -3.6, 4.6], [3.6, 3.6, 4]), S.ell([4.6, -2.6, 5.4], [1.7, 1.3, 2]), S.cap([5.4, -2.6, 5], [6.8, -2.4, -1], 0.55), S.cap([5.5, -2.6, -3], [5, -5.2, -2.4], 1.3, 0.75), S.ell([1.4, -4.2, -2.3], [0.8, 0.8, 1.2]), S.ell([3, 1.8, 7.3], [2.6, 0.8, 1])), S.ell([2.9, -0.5, 8.6], [2.1, 1.9, 4])), S.ell([0, -3.4, 9.2], [1.1, 1.7, 2.6])));
const jaw = sym(S.cut(0.15, S.join(0.8, S.cap([5.7, -3, -0.2], [5.1, -8, 0.8], 0.95, 1.05), S.cap([5.1, -8.2, 1], [1.6, -10, 7], 1.05, 1.15), S.ell([0, -9.7, 7.2], [2.4, 1.5, 1.4]), S.cap([3.8, -7.6, 4.4], [0, -7.8, 7.8], 0.8)), S.ell([0, -6.9, 9], [5, 0.22, 6])));
const ring = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return [1.75 * Math.sin(a), 5.35, -2.5 + 1.75 * Math.cos(a)]; });

const scm = { name: 'SCM', latin: 'sternocleidomastoid', w: 1, h: 0.7, n: [0.8, 0, 0.7], end: 0.45, lines: ['5.4 5.6 -2.7/5 1.6 -.2/3.4 -4.6 3.4/1.3 -10 6.1', '5.8 5.6 -3.4/5.7 .6 -1.4/5.2 -5 2/4.4 -9.9 5.4'], at: [4.3, -3, 2.5] };
const scal = { name: 'Scalenes', latin: 'neck to the first ribs', w: 0.75, h: 0.6, n: [0.6, 0, 0.8], end: 0.4, lines: ['1.8 1.9 -1.4/2.5 -2 -.4/3.8 -6.4 1.8/4.7 -9.9 2.8', '2 3.4 -1.9/3.3 -1 -1.5/4.7 -5.4 -.4/5.4 -9 .6', '2 -.2 -2.2/3.8 -3.6 -2.6/5.6 -7.4 -2.4/6.8 -11 -2.2'], t: 0.5 };
const lev = { name: 'Levator scapulae', latin: 'neck to shoulder blade', w: 0.85, h: 0.65, n: [0.6, 0, -0.8], end: 0.45, lines: ['2.9 5.2 -2.8/3.9 1.4 -3.8/5.4 -4 -5.4/7.2 -9.4 -5.2', '1.9 2 -2.4/3.6 -1.4 -4.2/5.2 -6 -6/6.6 -10.8 -6'], t: 0.45 };
const spl = { name: 'Splenius', latin: 'turns and straightens the head', sheet: 0.3, h: 0.65, end: 0.5, split: [0.5], n: [0.4, 0, -1], lines: ['.3 1.6 -5.2/2.6 4.4 -6.4/4 7.6 -6.8', '.3 -2.4 -6/3 1.8 -5.9/5 6.8 -5.2', '.3 -6 -7.6/3 -1.6 -6.4/5.5 6 -3.9', '.3 -10 -8.8/3 -5 -7/5.4 5.2 -3.4'], at: [3.7, 2.2, -5.9] };
const trap = { name: 'Upper trapezius', latin: 'neck to shoulder', sheet: 0.4, h: 0.8, end: 0.55, split: [0.3, 0.62], n: [0.2, 0.2, -1], lines: ['1.6 8 -8.2/3.2 2.6 -6.6/6.8 -4 -4.4/11 -7.8 -.6/16.4 -8.8 -.4', '.4 5.4 -7.4/2.4 0 -7.2/6.8 -5.6 -6.2/11.6 -8.4 -3.4/17 -9.2 -2', '.3 .6 -6.8/2 -3 -7.6/7 -7.6 -7.4/12 -9.4 -5.6/17.4 -9.4 -3.6', '.3 -4.6 -8.2/2.8 -7 -8.8/7.6 -9.6 -8/12.4 -10.4 -6.4/16.6 -10 -4.8', '.3 -9.8 -9.6/3 -10.8 -9.6/7.6 -11.6 -8.4/12 -11.2 -7/15.6 -10.6 -5.6', '.3 -15 -10/2.8 -14.4 -10/6.6 -13.2 -8.8/10 -12.2 -7.6/12.6 -11.4 -6.4'], at: [3.6, -4.2, -8.4] };
export const neck = { mid: [0, 0.2, 0], half: 12.8,
  bones: [
    [skull, [-8.2, 3.6, -11.6], [8.2, 22.4, 9.6], 0.42], { key: 'jaw', solid: [(q) => jaw([q[0], q[1] - 0.7, q[2]]), [-7, -0.8, -2], [7, 9.6, 10], 0.36] },
    [S.join(0.4, S.chain(ring, 0.42), ...[1, -1].flatMap((s) => [S.ell([1.45 * s, 5.4, -2.2], [0.7, 0.62, 0.95]), S.cap([1.7 * s, 5.35, -2.3], [3.1 * s, 5.2, -2.5], 0.42, 0.36)])), [-4, 4.4, -5.2], [4, 6.5, 0], 0.2],
    [S.cap([0, 4, -1.6], [0, 5.9, -1.4], 0.55, 0.45), [-1, 3, -2.6], [1, 6.8, -0.4], 0.2], // the tooth of the axis
    ...C.bones, { key: 'ribs', tubes: RIBS.map((r) => r.tubes[0]), normals: RIBS.map((r) => r.normals[0]), w: 0.6, h: 0.3, long: 28, end: 0.92 },
    ...twin(shoulder.bones[1], [16, -13.7, 0]), ...twin(shoulder.bones[0], [16, -13.7, 0]).map((solid) => ({ key: 'blades', solid })), { key: 'sternum', solid: [S.cut(0.4, S.join(0.4, S.plate([-2.5, -11, 5.4], [2.5, -11, 5.4], [0, -16.5, 6.6], 0.55), S.cap([-2.2, -11.2, 5.4], [2.2, -11.2, 5.4], 0.65), S.cap([0, -14, 6.2], [0, -21, 7.4], 1.2)), S.ell([0, -10, 5.4], [1.5, 0.9, 2])), [-4, -19, 4], [4, -9.6, 8.6], 0.28] },
    { key: 'larynx', solid: [S.join(0.25, S.cut(0.3, S.join(0.5, S.cap([0, -2.6, 3.4], [0, -5, 2.6], 1.25, 1.05), S.ell([0, -3.2, 4.3], [0.4, 0.7, 0.5])), S.ell([0, -2.2, 1.4], [0.8, 3, 1])), S.chain([[1.7, -0.5, 1], [1.3, -0.9, 3.4], [0, -1, 4.2], [-1.3, -0.9, 3.4], [-1.7, -0.5, 1]], 0.28)), [-2.4, -6.6, 0], [2.4, 0.4, 5.4], 0.26] },
  ],
  soft: {
    discs: { name: 'Discs', latin: 'cushions of the neck', lig: 1, solid: C.discs, at: [0.3, -2.7, -0.7] },
    pipe: { name: 'Windpipe', latin: 'trachea', lig: 1, w: 0.95, h: 0.8, n: [0, 0, 1], end: 1, lines: ['0 -5.4 2.6/0 -9 2.4/0 -14 1.2'] },
    ics: { name: 'Intercostals', latin: 'between the ribs', w: 0.7, h: 0.16, n: [0, 0, 1], end: 0.9, lines: RIBS.slice(0, 6).map((r, i) => [24, 50, 76, 102, 128, 160].map((d) => V.mix(r.at(d, 0.97), RIBS[i + 2].at(d, 0.97), 0.5))) },
    long: { name: 'Deep neck flexors', latin: 'longus colli + capitis', w: 0.5, h: 0.32, n: [0, 0, 1], end: 0.4, lines: [1, -1].flatMap((s) => [[[0.5, 5, -0.5], [0.72, 2.4, -0.3], [0.75, -1, -0.1], [0.7, -4.6, -1.1], [0.6, -8.6, -2]], [[1.1, 6.6, -0.6], [1.5, 3.4, -0.4], [1.75, 0, -0.6], [1.8, -2.4, -1.2]]].map((l) => l.map(([x, y, z]) => [x * s, y, z]))), at: [-0.75, -1.4, 0.2] },
    scal, scalR: flip(scal), scm, scmR: flip(scm), levL: lev, lev: flip(lev), spl, splR: flip(spl), trap, trapR: flip(trap),
    semi: { name: 'Semispinalis', latin: 'holds the head up', w: 0.95, h: 0.6, n: [0.2, 0, -1], end: 0.5, lines: ['1.6 7.4 -7.2/1.5 3 -5.4/1.6 -3 -6/1.9 -9.6 -7.6'] },
    sub: { name: 'Suboccipitals', latin: 'small muscles under the skull', w: 0.55, h: 0.45, n: [0, 0, -1], end: 0.45, lines: ['-.4 2.6 -5.4/-1.2 5 -6.3/-2 7.8 -7', '-.4 5.2 -4.9/-.6 6.4 -5.8/-.8 7.9 -7', '-3 5.2 -3.2/-3.2 6.4 -5/-3.4 7.8 -6.6', '-.5 2.6 -5.2/-1.7 3.9 -5/-2.9 5 -3.5'], at: [-1.2, 5, -6.8] },
    facet: { name: 'Facet joints', latin: 'small joints of the neck', lig: 1, solid: SPINE.slice(0, 6).flatMap(([, y, z, s], i) => { const n = SPINE[i + 1]; return [1, -1].map((e) => { const c = [1 * e * s, (y + n[1]) / 2, (z + n[2]) / 2 - 1.95 * s]; return [S.ell(c, [0.58, 0.5, 0.5]), c.map((v) => v - 0.75), c.map((v) => v + 0.75), 0.15]; }); }), at: [-1.1, -2.7, -4.4] },
    nuch: { name: 'Nuchal ligament', latin: 'skull to spine', lig: 1, sheet: 0.1, h: 0.14, end: 1, n: [1, 0, 0], lines: ['0 7.6 -7.8/0 2 -6.6/0 -6 -7.8', '0 6.6 -6/0 2 -5.6/0 -5.6 -7'] },
  },
  views: {
    anterior: { yaw: 6, pitch: 2, hot: ['scm', 'scalR', 'long', 'discs'], off: ['scmR', 'larynx', 'pipe', 'spl', 'splR', 'trapR', 'semi', 'sub', 'nuch', 'facet'] },
    posterior: { yaw: 184, pitch: 2, mid: [0, -1.4, 0], hot: ['trap', 'lev', 'sub', 'facet'], off: ['trapR', 'splR', 'scmR', 'larynx', 'pipe', 'long', 'spl', 'nuch'] },
    lateral: { yaw: 86, pitch: 4, mid: [0, 0.2, -1], hot: ['scm', 'spl', 'levL', 'scal'], off: ['trapR', 'splR', 'scmR', 'lev', 'scalR', 'sub', 'facet'] },
  } };
