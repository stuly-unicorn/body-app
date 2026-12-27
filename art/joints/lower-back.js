// The lower back, from the last ribs to the sacrum. x = 0 is the middle, the third vertebra is at y = 0.
import { V } from '../moves/geometry.js';
import { S, rib } from './shapes.js';
import { hip } from './hip.js';
import { column, joined, flip, twin } from './neck.js';
const SPINE = [['T', 19.2, -4, 1.02], ['T', 16.5, -3.6, 1.04], ['T', 13.8, -3, 1.06], ['T', 11, -2.2, 1.1], ['L', 7.6, -1.2, 0.98], ['L', 3.8, -0.4, 1], ['L', 0, 0, 1], ['L', -3.8, -0.1, 1.02], ['L', -7.6, -1.1, 1.03]], C = column(SPINE), LUMBAR = SPINE.slice(4);
const RIBS = [[19.7, 12, 7.2, 7.4, 150], [17, 12, 7, 7.6, 140], [14.3, 11.6, 6.8, 7.6, 84], [11.5, 10.6, 6.6, 7, 54]].flatMap(([y, wide, deep, drop, to], i) => [1, -1].map((side) => joined(rib({ x: 0, y, z: 0.6, wide, deep, drop, from: 26, to, side }), side, SPINE[i][1], SPINE[i][2])));
const two = (f) => [1, -1].map(f), hole = (y, z) => two((s) => S.cap([1.75 * s, y, z - 4], [1.75 * s, y, z + 4], 0.42));
let sacrum = S.join(1, S.ell([0, -11.4, -3], [2.5, 1.5, 1.7]), ...two((s) => S.ell([3.4 * s, -11.8, -3.9], [2.7, 1.9, 1.5])), S.ell([0, -13.6, -4.6], [4.2, 2, 1.3]), S.ell([0, -16, -5.8], [3.1, 1.8, 1.1]), S.ell([0, -18.4, -6.2], [2, 1.8, 0.9]), S.cap([0, -20, -5.8], [0, -22, -4.4], 0.7, 0.4), ...[[-12.4, -5.8], [-14.4, -6.6], [-16.4, -7.2]].map(([y, z]) => S.ell([0, y, z], [0.4, 0.8, 0.7])));
for (const h of [...hole(-13.2, -4.4), ...hole(-15.4, -5.6), ...hole(-17.4, -6.2)]) sacrum = S.cut(0.3, sacrum, h);
const HIP = [9, -21, 2.2], bowl = (s, t, up = 1.3) => { const d = V.unit([-0.42, 0, 0.9]), n = V.unit([0.9, -0.12, 0.42]); return V.add(V.add(V.add([-7.6, -12.6, 0.2], d, s), [0, 1, 0], t), n, up); }; // a spot on the inside of the right half of the pelvis
const ql = { name: 'Quadratus lumborum', latin: 'last rib to the pelvis', sheet: 0.35, h: 0.75, end: 0.6, split: [0.5], n: [0, 0, -1], lines: ['2.8 10.8 -4.4/3.6 2 -1.9/4.8 -7.2 -3.2', '5 10.6 -5/5.6 1 -2.6/6.4 -6.6 -2.2', '7.4 9.9 -4.4/7.6 1 -2.6/8.4 -5.8 -1'], at: [5.8, 1.6, -3.4] };
const erec = { name: 'Erector spinae', latin: 'long back muscles', w: 1.6, h: 1.25, n: [0, 0, -1], end: 0.6, lines: ['2 24 -7.4/2.2 12 -6.8/2.3 2 -5.6/2.2 -7 -6.2/1.6 -15 -7.8', '4.8 24 -7/5 12 -6.4/5.1 2 -5/4.6 -7 -5.6/3 -13.4 -7'], at: [3.6, 1.6, -6.4] };
const psoas = { name: 'Psoas', latin: 'deep hip flexor', w: 1.55, h: 1.35, n: [0.3, 0, 1], end: 0.45, lines: ['2 10.4 -1.2/3.2 3 .8/4.6 -6 2/7 -15 5/9.4 -24 5', '2.4 4 .2/3.8 -3 1.2/5.6 -10 2.6/9.6 -24 4.4'], at: [3.9, -1.6, 2.4] };
const tips = LUMBAR.concat([[0, -11.6, -3.4], [0, -14, -4.6], [0, -16, -5.4]]);
export const lowerBack = { mid: [0, -1, 0], half: 13.8,
  bones: [
    ...C.bones, { tubes: RIBS.map((r) => r.tubes[0]), normals: RIBS.map((r) => r.normals[0]), w: 0.64, h: 0.32, long: 28, end: 0.75 },
    [sacrum, [-6.8, -22.6, -9], [6.8, -9.4, -0.8], 0.34], ...twin(hip.bones[0], HIP).map((solid, i) => ({ key: i ? 'pelvisR' : 'pelvis', solid })),
  ],
  soft: {
    discs: { name: 'Discs', latin: 'cushions of the lower back', lig: 1, solid: C.discs, at: [0, -1.9, 1.6] },
    disc5: { name: 'Lowest disc', latin: 'L5-S1, bears the most', lig: 1, solid: [[S.tilt([0, -9.7, -2], [[1, 0, 0], [0, Math.cos(0.42), Math.sin(0.42)], [0, -Math.sin(0.42), Math.cos(0.42)]], S.drum([0, 0, 0], 2.35, 1.1, 1.7, 0.2, -0.05)), [-3, -11.6, -4.6], [3, -7.8, 0.6], 0.2]], at: [0, -9.8, -0.3] },
    ics: { name: 'Intercostals', latin: 'between the ribs', w: 0.85, h: 0.16, n: [0, 0, -1], end: 0.9, lines: [0, 1, 2, 3].map((i) => [24, 40, 56, 70, 82].map((d) => V.mix(RIBS[i].at(d, 0.97), RIBS[i + 2].at(d, 0.97), 0.5))) },
    ql, qlR: flip(ql), erec, erecR: flip(erec), psoas, psoasR: flip(psoas),
    iliac: { name: 'Iliacus', latin: 'lines the pelvis bowl', sheet: 0.35, h: 0.9, end: 0.4, split: [0.35, 0.65], n: [0, 0, 1], lines: [[-5, 3.6], [-2, 5.6], [1.4, 5.8], [4.6, 3.8]].map(([s, t], i) => [bowl(s, t, 0.9), bowl(s * 0.7 + 0.6, -0.6), bowl(s * 0.35 + 2.4, -5, 1.8), [-8.6 - i * 0.5, -20, 5.6], [-9.4 - i * 0.4, -25, 5]]), at: bowl(-1.3, 0.6, 2.2) },
    multi: { name: 'Multifidus', latin: 'steadies each vertebra', w: 0.62, h: 0.55, n: [0, 0, -1], end: 0.45, lines: tips.slice(0, 6).flatMap(([, y, z], i) => { const a = [-0.45, y - 0.6, z - (i < 5 ? 5.2 : 3.2)]; return [2, 3].map((k) => { const [, y2, z2] = tips[Math.min(7, i + k)], b = [i + k > 4 ? -2.4 : -2.2, y2 + 0.4, z2 - (i + k > 4 ? 2.6 : 3)]; return [a, V.add(V.mix(a, b, 0.5), [0, 0, -0.5]), b]; }); }), at: [-1.3, -4.2, -5.4] },
    facet: { name: 'Facet joints', latin: 'small joints at the back', lig: 1, solid: LUMBAR.slice(0, 4).flatMap(([, y, z, s], i) => { const n = LUMBAR[i + 1]; return two((e) => { const c = [1.66 * e * s, (y + n[1]) / 2 + 0.15, (z + n[2]) / 2 - 2.65 * s]; return [S.ell(c, [0.78, 0.95, 0.7]), c.map((v) => v - 1.15), c.map((v) => v + 1.15), 0.2]; }); }), at: [2.3, 2.05, -2.9] },
    nerve: { name: 'Nerve roots', latin: 'form the sciatic nerve', w: 0.34, h: 0.34, n: [1, 0, 0], end: 0.95, lines: LUMBAR.map(([, y, z], i) => [[1.4, y - 1.2, z - 2], [2.9, y - 2, z - 1.6], [3.7, y - 4.6, z - 0.6], [4 - i * 0.05, Math.max(-16, y - 9), Math.min(z, -1.2) - i * 0.3], [4, -19 - i * 0.2, -4]]), at: [3.5, -5, -0.9] },
    si: { name: 'SI ligaments', latin: 'sacrum to pelvis', lig: 1, w: 0.62, h: 0.3, n: [0, 0, -1], end: 0.8, lines: ['-2.2 -12 -5.7/-3.8 -11.8 -5.8/-5.4 -11.2 -5.2', '-2.2 -13.4 -6.1/-4 -13.2 -6/-5.6 -12.8 -5.2', '-1.9 -15 -6.8/-3.8 -14.6 -6.4/-5.4 -14 -5.2', '-1.6 -17 -7/-3.6 -15.8 -6.6/-5.2 -14.8 -5.2'], at: [-4, -13.2, -6.5] },
    ilio: { name: 'Iliolumbar ligament', latin: 'ties L5 to the pelvis', lig: 1, w: 0.5, h: 0.28, n: [0, 0, -1], end: 0.9, lines: two((s) => [[4 * s, -7.2, -2.6], [5.2 * s, -7.8, -3.2], [6 * s, -9.2, -3]]) },
  },
  views: {
    anterior: { yaw: 6, pitch: 2, hot: ['psoas', 'qlR', 'iliac', 'discs'], off: ['psoasR', 'erec', 'erecR', 'multi', 'facet', 'nerve', 'si'] },
    posterior: { yaw: 184, pitch: 2, hot: ['erec', 'multi', 'qlR', 'si'], off: ['erecR', 'psoas', 'psoasR', 'iliac', 'nerve', 'facet'] },
    lateral: { yaw: 84, pitch: 4, mid: [0, -1.6, -1.4], half: 11.6, hot: ['discs', 'disc5', 'facet', 'nerve'], off: ['ql', 'qlR', 'psoas', 'psoasR', 'iliac', 'erec', 'erecR', 'pelvis', 'ilio'] },
  } };
