// The core. Their left half keeps the outer layer, on their right half it is taken off, so the deep belt shows. The trunk is in torso.js.
import { BONES, SOFT, L, left, right, wall } from './torso.js';
const rect = ['.5 -3 8.6/.5 -14 9/.5 -24 8.4/.5 -36 5', '3 -3.4 8.3/3.3 -14 8.8/3 -24 8.2/1.5 -35.9 4.8', '6.2 -4.4 6.8/6.4 -14 7.9/5 -24 7.5/2.6 -35.6 4.5'];
const obl = [[[56, -0.6], [43, -9], [35, -17], [30, -25.6]], [[70, -3.6], [58, -12], [47, -19.4], [36, -28]], [[84, -7], [73, -14], [62, -20], [50, -26.8]], [[100, -10], [89, -15.5], [79, -20], [68, -23.8]], [[118, -12.6], [106, -16.6], [98, -19], [90, -20.8]]].map((l) => l.map(([d, y], i) => wall(d, y, [1.2, 1.17, 1.06, 1.0][i])));
const inner = (k) => [[[132, -19.6], [116, -14.6], [98, -9.6]], [[116, -19.4], [96, -13.6], [76, -7.6]], [[96, -20], [74, -14.4], [50, -9]], [[76, -22.4], [58, -18.6], [38, -16]], [[62, -25], [48, -24], [34, -23.6]], [[52, -27], [40, -28.4], [28, -30]]].map((l) => l.map(([d, y]) => wall(d, y, k)));
const line = (P, d) => { let i = 0; while (i < P.length - 2 && d > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); };
const TOP = [[4, -5.6], [26, -8.6], [50, -12.4], [80, -15.4], [150, -16.4]], LOW = [[4, -35], [22, -32], [42, -28], [64, -24.4], [86, -21.6], [150, -21.4]]; // under the ribs, and along the groin and the top of the pelvis
const belt = (k) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [150, 122, 94, 68, 44, 24, 5].map((d) => wall(d, line(TOP, d) + (line(LOW, d) - line(TOP, d)) * i / 7, k)));
export const core = { mid: [0, -18, 0], half: 17,
  bones: [...BONES.ribs, BONES.sternum, ...BONES.spine, ...BONES.low, ...BONES.pelvis],
  soft: {
    ...SOFT,
    psoas: { name: 'Psoas', latin: 'spine to thigh', w: 1.5, h: 1.3, n: [0, 0, 1], end: 0.4, lines: [...left(['2 -14 -2.4/3.6 -22 -.6/6 -30 2/8 -42 3.4']), ...right(['2 -14 -2.4/3.6 -22 -.6/6 -30 2/8 -42 3.4'])], t: 0.5 },
    ql: { name: 'Quadratus lumborum', latin: 'last rib to pelvis', sheet: 0.35, h: 0.9, end: 0.5, n: [0, 0, -1], split: [0.5], lines: right(['3.4 -15 -4.4/3.6 -20 -4.6/4.6 -26 -5.6', '5.2 -14.6 -5/5.4 -20 -5/6.8 -24 -5.6', '7 -15.4 -5/7.4 -19 -4.8/8.8 -22 -4.8']), at: [-5, -18.6, -6] },
    mult: { name: 'Multifidus', latin: 'deep, along the spine', w: 0.85, h: 0.7, n: [0, 0, -1], end: 0.4, lines: [0, 1, 2, 3, 4].flatMap((i) => [[0.6, -14.4 - i * 3.5, -6.2 + Math.sin(i / 4 * Math.PI) * 0.6], [1.7, -18 - i * 3.5, -5.6 + Math.sin(i / 4 * Math.PI) * 0.6], [2.7, -21.6 - i * 3.4, -5.4 - i * 0.35]]).reduce((o, q, k) => { (o[Math.floor(k / 3)] ??= []).push([-q[0], q[1], q[2]]); return o; }, []), at: [-1.8, -24.8, -6.4] },
    erec: { name: 'Erector spinae', latin: 'keeps the spine upright', w: 1.5, h: 1.2, n: [0, 0, -1], end: 0.7, lines: left(['1.7 12 -8.4/1.9 -10 -8/2 -20 -6.8/1.8 -34 -8.6', '4 12 -8.2/4.6 -10 -7.8/4.4 -20 -6.6/3.2 -32 -8']), at: [4.6, -7, -9.2] },
    tlf: { name: 'Back fascia', latin: 'thoracolumbar fascia', lig: 1, sheet: 0.2, h: 0.35, end: 0.6, n: [0, 0, -1], lines: left(['.2 -9 -9/.2 -20 -8.4/.2 -33 -9.6', '3 -10.6 -9.2/3.6 -20 -8.2/2.6 -31.4 -9.6', '5.8 -13 -8.4/6.8 -20 -7/6 -27 -8.2']), at: [3.8, -21, -8.6] },
    trar: { name: 'Transversus', latin: 'the deep belt', sheet: 0.3, h: 0.4, end: 0.7, n: [-1, 0, 0.4], lines: belt(0.9).map((l) => l.map((q) => [-q[0], q[1], q[2]])), at: [-5.6, -20, 8] },
    tral: { name: 'Transversus', latin: 'the deep belt', sheet: 0.3, h: 0.4, end: 0.7, n: [1, 0, 0.4], lines: belt(0.87), at: [9, -17, 3] },
    iol: { name: 'Internal oblique', latin: 'middle layer', sheet: 0.35, h: 0.6, end: 0.45, n: [1, 0, 0.3], split: [0.3, 0.6], lines: inner(0.95), at: wall(80, -15, 1.02) },
    eol: { name: 'External oblique', latin: 'outer layer', sheet: 0.45, h: 0.9, end: 0.35, n: [1, 0, 0.4], split: [0.24, 0.48, 0.72], lines: obl, at: wall(56, -15, 1.12) },
    recl: { name: 'Rectus abdominis', latin: 'six-pack muscle', sheet: 0.4, h: 1.1, end: 0.12, n: [0, 0, 1], bands: [0.24, 0.42, 0.6], lines: rect, at: [3.2, -17, 9.8] },
    alba: { name: 'Linea alba', latin: 'seam in the middle', lig: 1, w: 0.55, h: 0.3, n: [0, 0, 1], end: 0.7, lines: ['0 -4.4 8.3/0 -14 8.7/0 -24 8.1/0 -35.6 4.8'], t: 0.62 },
    serl: { name: 'Serratus anterior', latin: 'holds the blade to the ribs', w: 1.15, h: 0.6, n: [1, 0, 0.3], end: 0.25, lines: [3, 4, 5, 6, 7, 8].map((i) => [[126, 1.05], [108, 1.09], [84, 1.08], [58, 1.05]].map(([d, k], j) => { const q = L[i].at(d, k); return [q[0], q[1] + j * 0.5, q[2]]; })), at: L[7].at(106, 1.15) },
    latl: { name: 'Latissimus dorsi', latin: 'broadest back muscle', sheet: 0.45, h: 0.8, end: 0.5, n: [0.6, 0, -1], split: [0.5], lines: ['11 -20.6 -5.4/12.6 -10 -5.6/14.8 9 -4', '8 -20.6 -7.8/10.6 -9 -8/13.8 9 -5.6', '5.6 -16 -8.8/8 -6 -9.4/12.4 9 -7.4'], at: [12.6, -9.4, -6.8] },
  },
  views: {
    anterior: { yaw: 6, pitch: 2, hot: ['recl', 'eol', 'trar', 'alba'], off: ['iol', 'tral', 'tlf', 'latl', 'mult', 'erec'] },
    lateral: { yaw: 78, pitch: 4, mid: [0, -15.4, 0], hot: ['iol', 'serl', 'latl'], off: ['eol', 'trar', 'ql', 'mult'] },
    posterior: { yaw: 176, pitch: 2, mid: [0, -17, 0], hot: ['ql', 'mult', 'erec', 'tlf'], off: ['recl', 'latl', 'eol', 'alba', 'serl'] },
  } };
