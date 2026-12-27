// Their left hip and half the pelvis. Middle of the ball = 0 0 0, middle of the body at x = -9.
import { V, sheet } from '../moves/geometry.js';
import { S } from './shapes.js';
const d = V.unit([0.42, 0, 0.9]), n = V.unit([0.9, 0.12, -0.42]), up = V.cross(n, d).map((v) => v * Math.sign(V.cross(n, d)[1])), wing = [d, up, n];
export const hip = { mid: [-1, 0.6, 0], half: 18,
  bones: [
    [S.cut(0.5, S.join(1.6, S.tilt([-1.4, 8.4, -2], wing, S.ell([0, 0, 0], [6.8, 6.6, 0.95])), S.ell([-1.8, 0.4, -0.2], [2.8, 3.6, 3.4]), S.cap([-2.6, -2, -2.4], [-3.4, -7.2, -2.8], 1.4, 1.7), S.cap([-2.6, 0, 2], [-7.9, -2.4, 3.6], 0.9, 1.1), S.cap([-7.9, -3, 3.4], [-4.2, -7.8, -1.8], 0.75), S.cap([-4.4, 7.6, -5.6], [-6.4, 7, -6.2], 1.3)), S.ell([0.5, -0.1, 0.1], [2.8, 2.8, 2.8])), [-9.6, -9.8, -10], [3.4, 16.4, 6], 0.36],
    [S.join(1.4, S.cap([-9.4, 9.4, -5.4], [-9.4, 1, -8], 2.2, 1.2), S.ell([-7.2, 7.2, -6], [2.7, 3.4, 1.6]), S.cap([-9.4, 1, -8], [-9.4, -2.4, -6.6], 0.8, 0.5)), [-12.4, -3.6, -10], [-3.8, 12.4, -2.4], 0.42],
    [S.join(1.2, S.ell([0, 0, 0], [2.35, 2.35, 2.35]), S.cap([0, 0, 0], [4.6, -2.6, -0.6], 1.3, 1.5), S.ell([5.9, -1.6, -1.2], [1.3, 2.3, 1.7]), S.cap([5.3, -4, -0.6], [3, -32, 0.6], 1.6, 1.4), S.ell([3.6, -6.2, -1.6], [0.9, 1.1, 0.9])), [-2.8, -23, -4], [8, 3, 3.2], 0.42],
  ],
  soft: {
    ilio: { name: 'Iliopsoas', latin: 'main hip flexor', w: 1.8, h: 1.3, n: [0, 0, 1], end: 0.45, lines: ['-6.6 16 -.6/-4.8 7 2.6/-1.6 .8 4/2.6 -5.8 .2', '-1.8 12 -.4/-1.8 6 2.2/-.4 .6 3.8/3 -5.6 .4'], t: 0.45 },
    rect: { name: 'Rectus femoris', latin: 'front thigh, crosses the hip', w: 1.9, h: 1.4, n: [0, 0, 1], end: 0.3, lines: ['.8 5.6 4/1.6 -2 4.6/2.4 -14 4.4/2.4 -32 4'], t: 0.45 },
    sart: { name: 'Sartorius', latin: 'longest muscle', w: 1.1, h: 0.7, n: [-0.3, 0, 1], end: 0.6, lines: ['2 9 4.6/.8 0 6/-2.6 -14 5.2/-5.4 -32 2'], t: 0.42 },
    ilf: { name: 'Iliofemoral ligament', latin: 'strongest hip ligament', lig: 1, w: 0.9, h: 0.4, n: [0.2, 0, 1], end: 0.8, lines: ['.4 4 2.6/2.4 .6 3/5 -1.8 1.3', '.2 3.8 2.6/1.6 -.8 3/4.2 -5 1.4'], at: [4.3, -1.2, 2] },
    tfl: { name: 'TFL', latin: 'tensor fasciae latae', w: 1.5, h: 1.1, n: [1, 0, 0.6], end: 0.4, lines: ['2.6 9.6 4/5 4 4/7.2 -4 2.4/7 -9 1.4'], t: 0.45 },
    itb: { name: 'IT band', latin: 'iliotibial band', lig: 1, w: 1.4, h: 0.35, n: [1, 0, 0], end: 0.9, lines: ['7.2 -4 .8/6.9 -10 .8/5.6 -20 .8/4.8 -32 .8'], t: 0.35 },
    med: { name: 'Gluteus medius', latin: 'keeps the pelvis level', sheet: 0.6, h: 1.5, end: 0.4, n: [1, 0.2, 0], lines: ['-2.6 11.6 -7.2/2 5 -5.4/6.4 0 -2.2', '-1.2 14.2 -4.6/3.6 7 -3.4/7.2 0 -1.6', '1 14.6 -1.4/4.8 7 -.6/7.4 -.2 -1', '2.4 12 2.2/5.4 6 1.8/7.2 -.4 -.2'] },
    burs: { name: 'Outer hip bone', latin: 'greater trochanter + bursa', lig: 1, sheet: 0.2, h: 0.5, n: [1, 0, 0], lines: ['7.2 -1 -2.4/7.4 -2.6 -2.4/6.9 -4 -2', '7.4 -1 -1/7.7 -2.6 -1/7.1 -4.2 -.8', '7.1 -1.2 .2/7.3 -2.6 .2/6.8 -4 .2'] },
    max: { name: 'Gluteus maximus', latin: 'cut open to show the layer below', sheet: 0.6, h: 1.6, end: 0.5, n: [0, 0, -1], lines: ['-4 12.6 -7.4/-1.6 9.4 -8.6/1 6.6 -8', '-6.4 10 -8.8/-4.4 7.6 -9.6/-2.2 5.4 -9', '-8.4 6 -9.6/-6.8 4.4 -10/-5 3 -9.4', '-8.8 2 -9.4/-7.6 .8 -9.4/-6.2 -.2 -8.8'] },
    piri: { name: 'Piriformis', latin: 'deep rotator', w: 1.3, h: 1, n: [0, 0.3, -1], end: 0.35, lines: ['-7.6 4.2 -7.4/-3 2.6 -6/2 1.2 -4.4/6 .2 -2.8'], t: 0.55 },
    rot: { name: 'Deep rotators', latin: 'gemelli, obturator, quadratus', w: 0.95, h: 0.8, n: [0, 0, -1], end: 0.45, lines: ['-3.6 -1.4 -4.6/1 -.9 -4/5.6 -.9 -3', '-3.6 -3.4 -4.6/1 -2.8 -3.8/5.6 -2.6 -3', '-3.4 -5.8 -4.4/1 -5 -3.6/5 -4.6 -2.4'], t: 0.45 },
    ham: { name: 'Hamstring tendon', latin: 'starts on the sit bone', w: 1.6, h: 1.4, n: [0, 0, -1], taper: [0.45, 1.1], lines: ['-3.4 -7 -4.8/-2.2 -14 -5.2/-1 -32 -4.6', '-3 -7.2 -4.6/.4 -14 -5/2.6 -32 -4.4'], t: 0.25 },
    pect: { name: 'Pectineus', latin: 'upper inner thigh', w: 1.4, h: 0.8, n: [-0.3, 0, 1], end: 0.5, lines: ['-5.4 -1 3.8/-1.8 -4 3/3 -8 .6'], t: 0.4 },
    addl: { name: 'Adductor longus', latin: 'the usual groin strain', w: 1.5, h: 1.1, n: [-0.7, 0, 0.7], end: 0.3, lines: ['-7.6 -2.6 4.4/-5 -9 3.8/-1.4 -16 2.4/2.2 -22 1'], t: 0.4 },
    addm: { name: 'Adductor magnus', latin: 'large inner thigh', sheet: 0.6, h: 1.3, n: [-1, 0, -0.2], lines: ['-6.4 -5.6 2/-3.4 -9 1/3 -11 -.8', '-5.4 -6.8 .4/-4 -14 -.2/2.4 -19 -.8', '-4.4 -8 -1.8/-4.2 -18 -1.8/1 -32 -.8'], at: [-4.6, -11.5, -1.6] },
    grac: { name: 'Gracilis', latin: 'long inner thigh', w: 0.9, h: 0.6, n: [-1, 0, 0.1], end: 0.6, lines: ['-8 -3.6 3.4/-7 -14 1.4/-5.4 -32 -1'], t: 0.4 },
  },
  views: { anterior: { yaw: 2, pitch: 0, hot: ['ilio', 'rect', 'sart', 'ilf'] }, lateral: { yaw: 88, pitch: 4, mid: [0, -0.4, -0.6], hot: ['med', 'tfl', 'itb', 'burs'] }, posterior: { yaw: 182, pitch: 0, hot: ['max', 'piri', 'rot', 'ham'] }, medial: { yaw: 306, pitch: -2, mid: [-3, -3, 0], hot: ['addl', 'addm', 'grac', 'pect'] } } };
