// Their left thigh, from the pelvis to just below the knee. Middle of the hip ball = 0 0 0, middle of the knee at y = -42.
import { S } from './shapes.js';
import { PELVIS, THIGHTOP, HIPSOFT } from './glute.js';
const bones = [...PELVIS,
  [S.cut(0.6, S.join(1.3, ...THIGHTOP, S.chain([[5.2, -4, -0.6], [4.5, -11, 0.5], [3.4, -20, 1.2], [2, -29, 1.1], [0.7, -36, 0.3]], 1.6, 1.75), S.ell([-2.3, -40, -1.1], [2.1, 2.5, 3.2]), S.ell([2.6, -39.9, -1], [2.1, 2.4, 3.1]), S.ell([0.2, -38.6, 1], [3.4, 2.1, 2.1]), S.ell([-3.4, -38.2, -0.6], [0.8, 1, 0.9])), S.ell([0.1, -42.6, -2.6], [1, 2.6, 2.6])), [-5.4, -43.4, -5.2], [8, 3.2, 4.4], 0.4],
  [S.join(1.4, S.ell([0.1, -44.2, -0.4], [4.2, 1.5, 2.9]), S.cap([0.1, -45.4, 0], [-0.2, -58, 0.2], 2.1, 1.6), S.ell([0.1, -47.4, 2.1], [1.1, 1.8, 1.1])), [-5, -54, -4], [5, -42, 4], 0.4],
  [S.join(0.8, S.ell([4.3, -45.6, -2], [1, 1.2, 1.1]), S.cap([4.2, -46, -2], [3.9, -58, -1.6], 0.65)), [2, -54, -4], [6, -43.6, 0.4], 0.34],
  [S.ell([0.2, -39.6, 4.6], [2, 2.2, 1]), [-2.4, -42.4, 3], [2.8, -36.8, 6.2], 0.28]];
const soft = { ...HIPSOFT,
  men: { name: 'Menisci', latin: 'knee cushions', lig: 1, solid: [S.cut(0.3, S.ell([0.1, -42.5, -0.4], [4.2, 0.55, 2.9]), S.ell([0.1, -42.5, -0.4], [1.2, 2, 1.4])), [-4.8, -43.6, -4], [5, -41.4, 3.2], 0.3], at: [4, -42.5, 0] },
  vi: { name: 'Vastus intermedius', latin: 'deep quad', sheet: 0.5, h: 1.2, end: 0.4, split: [0.5], n: [0.2, 0, 1], lines: ['3 -8 2.2/1.6 -20 3/.2 -30 2.8/-.4 -37 4', '4.4 -7.4 2/3.4 -20 3.2/1.6 -30 3/.3 -37 4.2', '6 -8 1/5.2 -20 2/3 -30 2.2/1 -37 4'], at: [3.4, -20, 4.4] },
  rect: { name: 'Rectus femoris', latin: 'front quad, crosses the hip', w: 2.5, h: 1.6, n: [0.05, 0, 1], end: 0.16, lines: ['1.1 4 4/2.4 -4 5.2/3 -11 6/2.8 -18 6.5/2 -25 6.4/1 -32 5.6/.3 -37.8 5'], t: 0.5 },
  vl: { name: 'Vastus lateralis', latin: 'outer quad', sheet: 0.6, h: 1.9, end: 0.28, split: [0.34, 0.68], n: [1, 0, 0.6], lines: ['4.8 -5 2.4/5.8 -14 4.4/4.8 -27 4.8/1.5 -37.4 4.9', '6.6 -4 .8/7 -14 2.6/6.2 -27 3.2/2 -38.2 4.6', '6.8 -4.4 -.8/7 -15 .6/6 -28 1/2.4 -39 4', '6 -7 -2.2/6 -17 -1.4/5 -28 -.8/3 -38 2.4'], at: [7.6, -19, 4.4] },
  vmo: { name: 'Vastus medialis', latin: 'inner quad (VMO)', sheet: 0.55, h: 1.6, end: 0.3, split: [0.4, 0.72], n: [-0.7, 0, 0.7], lines: ['2.4 -11 3.6/1.2 -21 5/-.4 -31 5.2/-.6 -37.6 4.9', '1.8 -11 2.4/-.4 -23 3.8/-2.6 -33 4/-1.2 -38.8 4.5', '1.6 -13 1/-1.4 -25 2.2/-3.6 -34.6 2.4/-1.7 -40 4', '1.6 -17 .2/-1.2 -28 .8/-3.8 -36 1/-2.2 -40.8 3.2'], at: [-3, -33, 5.2] },
  pat: { name: 'Patellar tendon', latin: 'kneecap to shin', lig: 1, w: 1.2, h: 0.35, n: [0, 0, 1], end: 0.9, lines: ['.2 -41.2 5/.1 -44.4 4/.1 -48 3'], t: 0.5 },
  sart: { name: 'Sartorius', latin: 'longest muscle', w: 1.35, h: 0.6, n: [[-0.2, 0, 1], [-0.2, 0, 1], [-0.7, 0, 0.7], [-1, 0, 0.1], [-1, 0, -0.1], [-1, 0, 0.5], [-0.7, 0, 0.7]], end: 0.4, lines: ['2.7 7.2 5.3/1 -2 7.2/-2.4 -12 6.8/-5 -23 4/-5.8 -33 .4/-5 -42 -1.4/-2.6 -48.4 2'], t: 0.36 },
  pect: { name: 'Pectineus', latin: 'upper inner thigh', sheet: 0.4, h: 0.9, n: [-0.3, 0, 1], end: 0.4, lines: ['-3.8 -.4 4.8/-.4 -3.6 4/4 -7.4 .8', '-6.4 -1.4 5.2/-1.8 -6.2 4.2/3.6 -11 1'], at: [-1.6, -5, 5] },
  addl: { name: 'Adductor longus', latin: 'the usual groin strain', sheet: 0.45, h: 1.2, n: [-0.6, 0, 0.8], end: 0.3, split: [0.5], lines: ['-6.8 -2.2 5.2/-3.2 -9 4.6/2.6 -17 1.6', '-7.4 -2.8 5.2/-4.2 -12 4.2/2 -22 1.6', '-7.9 -3.4 4.8/-5 -14 3.4/1.4 -26 1'], at: [-4.6, -11, 5.2] },
  addm: { name: 'Adductor magnus', latin: 'large inner thigh', sheet: 0.6, h: 1.4, n: [-1, 0, -0.1], end: 0.35, split: [0.4, 0.7], lines: ['-7 -5.6 2/-3 -11 .8/3.6 -14 -.2', '-6 -7 0/-4.2 -17 -.6/2.2 -25 -.2', '-5 -8.4 -1.8/-5 -22 -1.6/-1.6 -34 -.6', '-4.4 -8.8 -2.8/-5 -24 -2.6/-3.4 -38 -1'], at: [-6, -24, -2] },
  grac: { name: 'Gracilis', latin: 'long inner thigh', w: 1.15, h: 0.65, n: [[-1, 0, 0.1], [-1, 0, 0], [-1, 0, -0.1], [-1, 0, -0.1], [-1, 0, 0.4], [-0.7, 0, 0.7]], end: 0.35, lines: ['-8.2 -3.6 4/-7.6 -14 2/-6.6 -26 -.8/-5.6 -36 -2.4/-4.6 -44 -1.4/-2 -49.4 1.8'], t: 0.32 },
  sm: { name: 'Semimembranosus', latin: 'deep inner hamstring', w: 2.5, h: 1.4, n: [-0.4, 0, -1], end: 0.18, lines: ['-3.6 -8 -4.6/-4 -15 -4.6/-4.2 -23 -4.6/-3.8 -31 -4.6/-3.2 -44 -2.9'], at: [-4.8, -29, -6] },
  stn: { name: 'Semitendinosus', latin: 'inner hamstring', w: 2, h: 1.4, n: [-0.2, 0, -1], end: 0.15, lines: ['-3.7 -8.4 -5/-2.7 -14 -6.4/-2.6 -21 -7/-3.2 -28 -6.6/-4.6 -40 -4/-4.4 -45.4 -1/-1.8 -50.4 2'], at: [-2.6, -16, -8] },
  bf: { name: 'Biceps femoris', latin: 'outer hamstring, long head', w: 2.5, h: 1.6, n: [0.3, 0, -1], end: 0.16, lines: ['-3.3 -8.2 -5/-.8 -14 -6.6/1.4 -21 -7/3 -28 -6.2/4.2 -36 -4.6/4.6 -45 -2.6'], at: [2.4, -25, -8] },
  bfs: { name: 'Biceps, short head', latin: 'only bends the knee', w: 1.4, h: 1.1, n: [0.8, 0, -0.6], end: 0.25, lines: ['3.6 -19 -.6/4.2 -26 -1.8/4.8 -33 -2.8/4.9 -39 -3/4.6 -45 -2.2'], at: [5.8, -32.5, -3] },
  sit: { name: 'Hamstring tendon', latin: 'starts on the sit bone', lig: 1, sheet: 0.2, h: 0.4, n: [0, 0, -1], end: 0.8, lines: ['-4.6 -6.8 -5/-4.2 -9 -5.8/-3.6 -12.4 -6.8', '-2.6 -6.6 -4.9/-2.4 -9 -5.8/-1.8 -12.4 -7.2'], at: [-3.4, -8.6, -6.2] },
  sci: { name: 'Sciatic nerve', latin: 'the long nerve of the leg', w: 0.55, h: 0.3, n: [0, 0, -1], end: 0.9, lig: 1, lines: ['-4.4 1.4 -6/-1.4 -4 -5.8/0 -14 -4.6/0 -26 -4.4/.3 -36 -4.6/.6 -56 -5'], at: [0, -35, -5] },
  max: { name: 'Gluteus maximus', latin: 'buttock', sheet: 0.7, h: 2.2, end: 0.35, split: [0.2, 0.42, 0.64, 0.84], n: [0.3, 0, -1], lines: ['-3.4 10.6 -8.6/.8 7.2 -8.4/5.2 2 -5.4/7.8 -5.4 -.6', '-5.4 8.6 -9.2/-1 4 -9.6/4.6 -1.6 -6.6/7.6 -8.6 -1', '-7.2 5.4 -9.6/-3 .4 -10.2/3.2 -5 -7.2/6.6 -11.4 -1.6', '-8 2 -9.6/-4.4 -3 -10/1.8 -8.2 -7.2/5.6 -14 -1.8', '-8.4 -2 -9/-5.6 -6.4 -9/0 -11 -6.8/4.8 -16.4 -1.6'], at: [0, -2, -11.4] },
  itb: { name: 'IT band', latin: 'iliotibial band', lig: 1, sheet: 0.25, h: 0.28, n: [1, 0, 0], end: 0.75, lines: ['7.9 -5.4 3/9.2 -14 2.8/8.4 -27 2.6/5.8 -38 1.6/3.2 -45.8 2.4', '8.6 -5.2 1.4/9.5 -14 1.2/8.6 -27 1/6 -38 .4/3.8 -45.8 1.6', '8.4 -5.6 -.4/9 -14 -.4/8 -27 -.4/5.8 -38 -.6/4.2 -45.6 .8'], at: [9, -24, 1] },
  gas: { name: 'Gastrocnemius', latin: 'top of the calf', w: 2.1, h: 1.4, n: [0, 0, -1], taper: [0.45, 1.2], lines: ['-2.6 -38.8 -4.2/-2.9 -44 -5/-3 -58 -5.4', '2.8 -39 -4.2/3 -44 -5/3 -58 -5.2'], t: 0.4 },
};
const at = { mid: [-0.4, -18.4, 0], half: 24.4 }, upright = { mid: [0, -18.4, -1], half: 24.4 };
const front = { yaw: 6, pitch: 2, off: ['max', 'sci', 'burs', 'sit'] }, back = { yaw: 174, pitch: 2, off: ['max', 'burs', 'sart'] };
export const quad = { ...at, bones, soft, views: {
  anterior: { ...front, hot: ['rect', 'vl', 'vmo', 'sart'] },
  lateral: { ...upright, yaw: 84, pitch: 2, hot: ['vl', 'itb', 'tfl', 'rect'], off: ['max', 'burs', 'sit', 'sci'] },
  posterior: { ...back, hot: ['bf', 'stn', 'sm', 'sit'] },
  medial: { ...upright, yaw: 292, pitch: 2, hot: ['vmo', 'sart', 'addl', 'grac'], off: ['max', 'burs', 'sit', 'sci'] } } };
export const hamstring = { ...at, bones, soft, views: {
  anterior: { ...front, hot: ['rect', 'vl', 'vmo'], off: [...front.off, 'sart'] },
  lateral: { ...upright, yaw: 106, pitch: 2, hot: ['bf', 'bfs', 'itb', 'sit'], off: ['max', 'burs', 'sci'] },
  posterior: { ...back, hot: ['bf', 'stn', 'sm', 'sit'] },
  medial: { ...upright, yaw: 250, pitch: 2, hot: ['sm', 'stn', 'addm', 'grac'], off: ['max', 'burs', 'sci', 'sart'] } } };
