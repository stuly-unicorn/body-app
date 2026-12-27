// The upper back, from the last neck vertebra to the first of the lower back. x = 0 is the middle, the sixth chest vertebra is at y = 0.
import { V } from '../moves/geometry.js';
import { S, rib, placed } from './shapes.js';
import { shoulder } from './shoulder.js';
import { column, joined, move, flip, twin } from './neck.js';
const z = (i) => -3.4 - 1.3 * Math.sin(Math.max(0, i) / 11 * Math.PI), T = Array.from({ length: 12 }, (_, i) => ['T', 13.1 - i * 2.62, z(i), 1.02]), SPINE = [['C', 18.8, -1.8, 1.25], ['C', 17, -2.2, 1.25], ['C', 15.2, -2.8, 1.28], ...T, ['L', -19.4, -2.8, 0.85], ['L', -22.8, -2, 0.88]], C = column(SPINE);
const ribs = (to) => T.flatMap(([, y, zz], i) => [1, -1].map((side) => joined(rib({ x: 0, y: y + 0.5, z: 0.4, wide: [5.4, 7.6, 9, 9.9, 10.6, 11.1, 11.5, 11.8, 12, 12, 11.6, 10.8][i], deep: [5.4, 6, 6.4, 6.7, 6.9, 7.1, 7.2, 7.2, 7.1, 7, 6.8, 6.6][i], drop: [4, 5, 5.6, 6, 6.4, 6.8, 7, 7.2, 7.4, 7.6, 8, 8][i], from: 26, to: Math.min(to, i > 10 ? 62 : i > 9 ? 92 : 170), side }), side, y, zz)));
const FULL = ribs(170), OPEN = ribs(96), HERE = [16, 6.7, 0], from = (key, more = {}) => { const o = shoulder.soft[key]; return { ...o, lines: move(o.lines, HERE), at: o.at && V.add(o.at, HERE), ...more }; };
const between = (list, D) => list.slice(0, 20).map((r, i) => D.map((d) => V.mix(r.at(d, 0.97), list[i + 2].at(d, 0.97), 0.5)));
const bars = (key, list) => ({ key, tubes: list.map((r) => r.tubes[0]), normals: list.map((r) => r.normals[0]), w: 0.62, h: 0.3, long: 28, end: 0.92 });
const rhom = from('rhom'), serrAt = [118, 122, 124, 124, 122, 118, 114, 110], edge = [[7.4, 10.4, -5], [6.6, 8.6, -5.6], [6.3, 6.8, -6], [6.4, 4.6, -6.2], [6.6, 2.4, -6.4], [7, 0.2, -6.6], [7.5, -2, -6.7], [8.1, -4.2, -6.8]];
const serr = { name: 'Serratus anterior', latin: 'holds the blade to the ribs', w: 1.3, h: 0.42, n: [1, 0, -0.2], end: 0.6, lines: serrAt.map((d, i) => { const r = FULL[(i + 1) * 2]; return [r.at(d, 1.05), r.at(d * 0.72, 1.06), r.at(d * 0.45, 1.04), edge[i]]; }), at: [11.7, -1.4, 3] };
const lat = { name: 'Latissimus dorsi', latin: 'broadest back muscle', sheet: 0.5, h: 0.8, end: 0.45, n: [0.4, 0, -1], split: [0.3, 0.6], lines: ['.3 -3 -9.8/6 -4 -9/11.6 -2.8 -6.2/16.6 -.2 .8', '.3 -8 -9.6/6.6 -7.6 -8.6/12 -5 -5.6/16.6 -.9 1.1', '.3 -14 -8.8/7.6 -12.4 -7.8/12.8 -8 -4.2/16.6 -1.8 1.3', '.6 -21 -8/9 -18 -6.6/13.2 -11 -2.6/16.6 -2.8 1.5', '4 -27 -7/11 -22 -4.4/13.4 -13 -1/16.4 -3.8 1.6'], at: [3, -9.6, -10] };
const erec = { name: 'Erector spinae', latin: 'keeps the spine upright', w: 1.35, h: 0.95, n: [0, 0, -1], end: 0.85, lines: ['2 26 -4.4/2.1 14 -6.6/2.3 1 -7.9/2.3 -13 -7.4/2.2 -30 -6', '4.3 24 -3.8/4.4 13 -6/4.9 1 -7.1/4.8 -13 -7/4.4 -30 -5.8'] };
export const upperBack = { mid: [0, 0, 0], half: 16.4,
  bones: [
    ...C.bones, bars('full', FULL), bars('open', OPEN),
    ...twin(shoulder.bones[0], HERE).map((solid, i) => ({ key: i ? 'bladeR' : 'blade', solid })), ...twin(shoulder.bones[1], HERE).map((solid) => ({ key: 'collar', solid })), ...twin(shoulder.bones[2], HERE).map((solid) => ({ key: 'arms', solid })),
    { key: 'sternum', solid: [S.join(0.5, S.plate([-2.4, 9, 5.4], [2.4, 9, 5.4], [0, 3.4, 6.6], 0.55), S.cap([0, 5, 6.3], [0, -5, 7.4], 1.2, 1.3)), [-4, -7.4, 4], [4, 10.6, 9.6], 0.32] },
  ],
  soft: {
    discs: { name: 'Discs', latin: 'cushions of the spine', lig: 1, solid: C.discs, at: [0.5, -1.35, -3.2] },
    all: { name: 'Front spine ligament', latin: 'anterior longitudinal', lig: 1, sheet: 0.1, h: 0.16, end: 0.9, n: [0, 0, 1], lines: [-0.65, 0, 0.65].map((x) => SPINE.map(([k, y, zz, s]) => [x, y, zz + { C: 0.86, T: 1.44, L: 1.7 }[k] * s - x * x * 0.3])), at: [0, 5.2, -2.6] },
    head: { name: 'Rib joints', latin: 'costovertebral joints', lig: 1, w: 0.55, h: 0.3, n: [0, 0, 1], end: 0.9, lines: T.slice(1).flatMap(([, y, zz]) => [1, -1].map((s) => [[1.2 * s, y + 0.9, zz + 0.3], [1.9 * s, y + 0.8, zz - 0.5], [2.8 * s, y + 0.5, zz - 1.2]])), at: [-1.9, -1.8, -4.6] },
    ics: { name: 'Intercostals', latin: 'between the ribs', w: 0.78, h: 0.16, n: [0.5, 0, 0.4], end: 0.9, lines: between(FULL, [24, 50, 76, 102, 128, 160]), at: [11, -13, 1] },
    icsO: { name: 'Intercostals', latin: 'between the ribs', w: 0.78, h: 0.16, n: [0, 0, 1], end: 0.95, lines: between(OPEN, [22, 40, 58, 76, 95]), at: [8.2, -4.5, -4.2] },
    trap: { name: 'Trapezius', latin: 'moves the shoulder blade', sheet: 0.35, h: 0.8, end: 0.6, split: [0.34, 0.66], n: [0, 0, -1], lines: ['.3 22 -5/4.4 16.6 -6/10 13.4 -3.4/18 12 -.6', '.3 17 -7/5 14 -8.2/11 12.4 -6.4/18.6 11.4 -3', '.3 12 -9/5 11.7 -9.6/10 11.2 -8.4/16 11 -5.8', '.3 7 -9.9/4 8.6 -10.4/8 9.9 -9.4/12.6 10.4 -7.4', '.3 1 -10.4/3 5 -10.8/6 8.2 -9.8/9.2 9.4 -7.9', '.3 -6 -10.4/2.2 0 -11/4.6 5.6 -10.3/7.4 8.8 -8.3', '.3 -14 -9.4/1.6 -6.6 -10.8/3.6 2 -10.7/6.4 8.4 -8.5'], at: [4.6, 8.4, -11] },
    rhomL: rhom, rhom: flip(rhom), erecL: { ...erec, at: [5.6, -12.6, -7.6] }, erec: { ...flip(erec), at: [-2.4, -9.6, -8.8] }, lat, infra: from('infra'), infraR: flip(from('infra')), tmin: from('tmin'), tminR: flip(from('tmin')), tmaj: from('tmaj'), tmajR: flip(from('tmaj')), supra: from('supra'), supraR: flip(from('supra')), sub: from('sub'), subR: flip(from('sub')), lev: from('lev'), levR: flip(from('lev')),
    serr, serrR: flip(serr),
  },
  views: {
    anterior: { yaw: 5, pitch: 4, mid: [0, -1, 0], half: 13.6, hot: ['all', 'discs', 'head'], off: ['full', 'ics', 'sternum', 'collar', 'blade', 'bladeR', 'arms', 'trap', 'rhomL', 'rhom', 'erecL', 'erec', 'lat', 'infra', 'infraR', 'tmin', 'tminR', 'tmaj', 'tmajR', 'supra', 'supraR', 'sub', 'subR', 'lev', 'levR', 'serr', 'serrR'] },
    posterior: { yaw: 180, pitch: 4, mid: [0, 2.6, 0], half: 14.2, hot: ['trap', 'rhom', 'erec', 'lat'], off: ['open', 'icsO', 'rhomL', 'sub', 'subR', 'sternum', 'all', 'lev', 'head'] },
    lateral: { yaw: 92, pitch: 4, mid: [0, 0, -3], half: 14.6, hot: ['serr', 'ics', 'erecL'], off: ['open', 'icsO', 'arms', 'collar', 'bladeR', 'infraR', 'tminR', 'tmajR', 'supraR', 'subR', 'levR', 'serrR', 'rhom', 'erec', 'trap', 'lat', 'sub', 'tmaj', 'tmin', 'infra', 'supra', 'rhomL'] },
  } };
