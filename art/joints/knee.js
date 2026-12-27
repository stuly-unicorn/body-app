// Their left knee. Middle of the joint = 0 0 0.
import { S } from './shapes.js';
const arc = (cx, cz, r, a, b, y) => Array.from({ length: 7 }, (_, i) => { const t = (a + (b - a) * i / 6) * Math.PI / 180; return [cx + r * Math.sin(t), y, cz + r * Math.cos(t)].map((v) => +v.toFixed(2)).join(' '); }).join('/');
export const knee = { mid: [0, 0, 0], half: 15,
  bones: [
    [S.cut(0.8, S.join(2, S.cap([0.8, 28, -0.2], [0.2, 6, 0.2], 1.7, 2), S.ell([-2.4, 2, -1.1], [2.2, 2.6, 3.3]), S.ell([2.5, 2.1, -1], [2.2, 2.5, 3.2]), S.ell([0, 3.4, 1], [3.6, 2.2, 2.2])), S.ell([0, -0.6, -2.6], [1, 2.6, 2.6])), [-5.4, -1.4, -5.4], [5.6, 21, 4.4], 0.42],
    [S.join(1.6, S.ell([0, -2.2, -0.4], [4.3, 1.5, 2.9]), S.cap([0, -3.4, 0], [-0.4, -28, 0.2], 2.2, 1.5), S.ell([0, -5.4, 2.2], [1.1, 1.9, 1.1])), [-5, -21, -4], [5, 0, 4], 0.4],
    [S.join(0.8, S.ell([4.2, -3.6, -2], [1, 1.2, 1.1]), S.cap([4.1, -4, -2], [3.5, -28, -1.2], 0.65)), [2, -21, -4], [6, -2, 0.4], 0.32],
    [S.ell([0.1, 2.5, 4.7], [2.1, 2.3, 1]), [-2.6, -0.4, 3], [2.8, 5.4, 6.4], 0.3],
  ],
  soft: {
    menM: { name: 'Medial meniscus', latin: 'inner cushion', lig: 1, w: 0.45, h: 0.5, n: [0, 1, 0], end: 0.8, lines: [arc(-1.9, -0.4, 2.3, -10, -200, -0.55)], t: 0.35 },
    menL: { name: 'Lateral meniscus', latin: 'outer cushion', lig: 1, w: 0.45, h: 0.5, n: [0, 1, 0], end: 0.8, lines: [arc(2, -0.4, 2.2, 10, 200, -0.55)], t: 0.35 },
    mcl: { name: 'MCL', latin: 'inner ligament', lig: 1, w: 1, h: 0.35, n: [-1, 0, 0], end: 0.8, lines: ['-4.6 2.6 -.6/-4.7 -.4 -.3/-4.3 -3 0/-2.7 -7.4 .5'], t: 0.45 },
    lcl: { name: 'LCL', latin: 'outer ligament', lig: 1, w: 0.5, h: 0.45, n: [1, 0, 0], end: 0.9, lines: ['4.7 2.4 -.8/5 -.4 -1.4/4.8 -3 -2'], t: 0.5 },
    pcl: { name: 'PCL', latin: 'deep back ligament', lig: 1, w: 0.75, h: 0.4, n: [0, 0, -1], end: 0.9, lines: ['-.9 1 -1.6/-.3 -.6 -2.6/.1 -2.6 -3.3'], t: 0.6 },
    pat: { name: 'Patellar tendon', latin: 'kneecap to shin', lig: 1, w: 1.3, h: 0.4, n: [0, 0, 1], end: 0.9, lines: ['.1 .8 5.2/0 -2.2 4.2/0 -5.8 3.1'], t: 0.5 },
    quad: { name: 'Quadriceps tendon', latin: 'rectus femoris', w: 2.1, h: 1.2, n: [0, 0, 1], taper: [1, 0.6], lines: ['.6 28 3/.4 14 3.8/.1 7 4.5/.1 4 5.2'], t: 0.72 },
    vmo: { name: 'VMO', latin: 'inner quad, guides the kneecap', w: 1.9, h: 1.5, n: [-0.5, 0, 1], end: 0.35, lines: ['-2 26 1.8/-3 13 2.6/-3.2 7 3.4/-1.5 3.4 4.8'], t: 0.62 },
    vl: { name: 'Vastus lateralis', latin: 'outer quad', w: 2, h: 1.6, n: [0.6, 0, 1], end: 0.35, lines: ['3.4 28 1/3.5 16 2/2.9 9 3.4/1.6 4.4 4.8'], t: 0.5 },
    mpfl: { name: 'Retinaculum', latin: 'holds the kneecap', lig: 1, w: 0.8, h: 0.25, n: [-0.6, 0, 1], lines: ['-4.6 2.6 .6/-3.6 2.8 3.4/-1.8 2.6 5'], t: 0.55 },
    itb: { name: 'IT band', latin: 'iliotibial band', lig: 1, w: 1.2, h: 0.35, n: [1, 0, 0.1], end: 0.9, lines: ['4.4 28 -.4/4.8 14 -.2/5 5 .2/4.8 0 1.2/3 -3.6 2.5'], t: 0.55 },
    bic: { name: 'Biceps femoris', latin: 'outer hamstring', w: 1.6, h: 1.3, n: [0.4, 0, -1], taper: [1, 0.45], lines: ['2.4 28 -3.6/3.4 14 -4.4/4.6 4 -4/4.6 -2.8 -2.6'], t: 0.55 },
    semi: { name: 'Semimembranosus', latin: 'inner hamstring', w: 1.7, h: 1.3, n: [-0.3, 0, -1], taper: [1, 0.5], lines: ['-1.8 28 -3.6/-2.4 14 -4.6/-3.2 4 -4.8/-3.2 -2.6 -3.2'], t: 0.55 },
    pes: { name: 'Pes anserinus', latin: 'three inner thigh tendons', w: 0.6, h: 0.45, n: [-1, 0, -0.2], end: 0.8, lines: ['-3.8 26 -1.4/-5 8 -2.2/-5.1 0 -1.6/-4 -5 .8/-1.8 -7.6 2.4', '-3.8 26 -2.6/-5 8 -3.2/-5 -.6 -2.6/-4 -6 .2/-1.8 -8.6 2.2', '-3.2 26 -3.6/-4.4 8 -4.4/-4.7 -1.2 -3.4/-3.8 -7 -.4/-1.8 -9.6 2'], t: 0.55 },
    pop: { name: 'Popliteus', latin: 'unlocks the knee', w: 1.4, h: 0.6, n: [0, 0, -1], end: 0.4, lines: ['4.2 1 -2.6/1.6 -2.6 -3.6/-1.4 -6.8 -2.4'], t: 0.5 },
    gas: { name: 'Gastrocnemius', latin: 'two-headed calf muscle', w: 2, h: 1.5, n: [0, 0, -1], end: 0.35, lines: ['-2.7 3.4 -4/-2.9 -3 -5/-2.2 -14 -4.6/-1.4 -28 -3.8', '2.8 3.2 -4/3 -3 -5/2.2 -14 -4.6/1.4 -28 -3.8'], t: 0.4 },
  },
  views: { anterior: { yaw: 8, pitch: 4, hot: ['quad', 'pat', 'vmo', 'vl'] }, lateral: { yaw: 84, pitch: 4, hot: ['itb', 'lcl', 'bic', 'menL'] }, posterior: { yaw: 182, pitch: 4, hot: ['semi', 'gas', 'pop', 'pcl'] }, medial: { yaw: 276, pitch: 4, hot: ['mcl', 'pes', 'menM', 'mpfl'] } } };
