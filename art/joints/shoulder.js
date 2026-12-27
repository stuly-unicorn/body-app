// Their left shoulder. Middle of the ball = 0 0 0, spine at x = -16.
import { turn, sheet } from '../moves/geometry.js';
import { S } from './shapes.js';
export const shoulder = { mid: [-3.6, -4, 0], half: 15,
  bones: [
    [S.join(0.7, S.plate([-8, 4, -5], [-6.8, -11, -6.6], [-2.6, -0.6, -1.4], 0.35), S.chain([[-9, 2, -6], [-4, 3.4, -5.4], [0.6, 4, -4], [2.6, 3.9, -1.6], [2.2, 3.8, 0.4]], 0.45, 0.8), S.ell([-2.5, -0.2, -0.7], [0.8, 2, 1.5]), S.chain([[-3, 2, -0.6], [-2.6, 2.8, 1.4], [-1.6, 1.8, 3]], 0.6), S.cap([-7.4, -4, -5.9], [-6.8, -11, -6.6], 0.5)), [-10.4, -12.6, -8.4], [4.2, 5.6, 4.6], 0.4],
    [S.chain([[1.8, 4.2, 0.6], [-1.6, 4.4, 0.4], [-6, 4, 1.8], [-11, 3.2, 4], [-15, 2.6, 4.4]], 0.7, 0.75), [-17, 1, -1], [3.4, 6, 6.2], 0.36],
    [S.join(0.9, S.ell([0, 0, 0], [2.4, 2.4, 2.4]), S.ell([1.9, -0.4, 0.1], [1.1, 1.8, 1.5]), S.ell([0.9, -0.9, 2], [0.7, 1.1, 0.7]), S.cap([0.9, -2, 0.1], [1.8, -26, 0], 1.7, 1.15)), [-3, -20, -3.2], [4, 3, 3.4], 0.4],
    ...[6, 3, 0, -3, -6, -9, -12, -15].map((y) => [S.join(0.6, S.ell([-16, y, -4.6], [1.5, 1.42, 1.3]), S.cap([-16, y, -5.4], [-16, y - 1, -7.6], 0.4), S.cap([-16, y, -5.4], [-13.8, y + 0.2, -6], 0.4)), [-18.2, y - 2, -8.6], [-12.8, y + 1.8, -2.8], 0.36]),
  ],
  soft: {
    sub: { name: 'Subscapularis', latin: 'front rotator cuff', sheet: 0.4, h: 1, end: 0.35, n: [0.3, 0, 1], lines: ['-7.4 3 -3.8/-3.6 2 -.2/.9 .6 2.7', '-7 -1 -4.4/-3.6 -.4 -.4/1.2 -.6 2.9', '-6.6 -5.6 -5/-3.4 -3 -.8/1.2 -1.6 2.7', '-6.2 -9.6 -5.6/-3.4 -5.4 -1.6/1 -2.6 2.2'], at: [-3, -1.6, 1] },
    bicl: { name: 'Biceps tendon', latin: 'long head', w: 0.95, h: 0.8, n: [0.2, 0, 1], taper: [0.45, 1.6], lines: ['-1.8 2.4 0/.6 2.8 .9/1.7 1 2.5/1.7 -3 2.6/1.8 -13 2.6/1.8 -26 2.8'], t: 0.42 },
    bics: { name: 'Short biceps head', latin: 'from the coracoid', w: 1.1, h: 0.8, n: [-0.2, 0, 1], taper: [0.5, 1.3], lines: ['-1.6 1.2 3.4/-1 -4 3.4/.2 -14 2.8/.8 -26 2.8'], t: 0.35 },
    pec: { name: 'Pectoralis major', latin: 'cut open to show the cuff', sheet: 0.5, h: 1, end: 0.6, n: [0, 0, 1], lines: ['-6 -4.6 5/-2 -5 4.6/1.8 -6 2', '-6.4 -6.6 5/-2 -6.8 4.4/1.9 -7.4 1.8', '-6.6 -8.8 4.8/-2 -8.6 4.2/2 -8.8 1.6'], at: [-4.6, -6.8, 5.8] },
    acl: { name: 'AC joint', latin: 'collarbone to shoulder roof', lig: 1, w: 0.9, h: 0.35, n: [0, 1, 0.3], end: 0.8, lines: ['.2 5.2 .6/1.6 5.1 .4/2.8 4.8 -.2'], t: 0.5 },
    cal: { name: 'Shoulder roof ligament', latin: 'coracoacromial', lig: 1, w: 0.8, h: 0.25, n: [0.3, 1, 0.4], end: 0.9, lines: ['-1.4 2.2 3.2/.6 3.2 2.4/2.4 3.8 .8'], t: 0.5 },
    supra: { name: 'Supraspinatus', latin: 'top of the rotator cuff', w: 1.3, h: 1, n: [0, 1, 0.1], end: 0.4, lines: ['-8 4.2 -4.2/-4 4 -3/-.4 3.2 -1.2/2.6 1 .2'], t: 0.4 },
    delt: { name: 'Side deltoid', latin: 'lifts the arm', sheet: 0.6, h: 1.3, end: 0.4, n: [1, 0, 0], lines: ['2.4 4 -3/3.4 -1 -2.8/2.3 -11.4 -.6', '3 4.2 -1.6/3.9 -1 -.8/2.6 -12 .1', '2.8 4.2 .6/3.6 -1 1.4/2.5 -11.6 .8'] },
    infra: { name: 'Infraspinatus', latin: 'turns the arm out', sheet: 0.5, h: 1.2, end: 0.35, n: [0, 0, -1], lines: ['-8.6 1 -6.8/-4 1.6 -5.2/2.4 1 -1.6', '-8.2 -2.4 -7.2/-4 -.8 -5.6/2.8 0 -1.8', '-7.4 -7 -7.4/-4 -3 -5.4/2.8 -.9 -1.8'] },
    tmin: { name: 'Teres minor', latin: 'helps turn the arm out', w: 0.9, h: 0.75, n: [0, 0, -1], end: 0.4, lines: ['-6.2 -8.4 -7/-3 -5 -5/2.6 -2.2 -1.8'], t: 0.5 },
    tmaj: { name: 'Teres major', latin: 'pulls the arm back', w: 1.3, h: 1, n: [0, 0, -1], end: 0.45, lines: ['-6.8 -10.8 -7/-3 -9 -5/1.4 -6.4 -.8'], t: 0.45 },
    tri: { name: 'Triceps', latin: 'long head', w: 1.7, h: 1.4, n: [0, 0, -1], taper: [0.35, 1.2], lines: ['-2.4 -2.4 -1.6/-1 -8 -2.6/1 -16 -2.4/1.8 -26 -2.2'], t: 0.55 },
    cap: { name: 'Back capsule', latin: 'often tight after throwing', lig: 1, sheet: 0.2, h: 0.4, n: [0, 0, -1], lines: ['-2.6 1.6 -2/-.6 2 -2.4/1.6 1.4 -1.8', '-2.8 -.2 -2.4/-.6 -.2 -3/2 -.4 -2', '-2.6 -2 -2.2/-.6 -2.4 -2.6/1.8 -2.2 -1.6'] },
    rhom: { name: 'Rhomboids', latin: 'pull the blade to the spine', sheet: 0.4, h: 0.8, end: 0.6, n: [0, 0, -1], lines: ['-15.6 7.4 -7.4/-12 5.6 -7.4/-8.8 3 -6.4', '-15.6 4 -7.8/-12 1.6 -7.8/-9 -1.6 -7', '-15.6 0 -8/-12 -3 -8/-8.2 -6 -7.4', '-15.6 -3.4 -8/-11.4 -7 -8/-7.4 -10.4 -7.4'], at: [-13, 3.4, -8.4] },
    lev: { name: 'Levator scapulae', latin: 'neck to blade', w: 0.8, h: 0.6, n: [0, 0, -1], end: 0.6, lines: ['-14.6 16 -5/-12 9.6 -6/-8.6 4.2 -5.6'], t: 0.6 },
    ltrap: { name: 'Lower trapezius', latin: 'pulls the blade down', w: 1.1, h: 0.5, n: [0, 0, -1], end: 0.7, lines: ['-15.8 -15 -8.4/-13 -8 -9/-10.6 -1 -8.6/-9 2 -7.4'], t: 0.35 },
  },
  views: { anterior: { yaw: 10, pitch: 6, hot: ['sub', 'bicl', 'pec', 'bics'] }, lateral: { yaw: 74, pitch: 30, mid: [0, -2.6, 0], half: 12.5, hot: ['supra', 'delt', 'cal', 'acl'] }, posterior: { yaw: 172, pitch: 6, hot: ['infra', 'tmin', 'tmaj', 'tri'] }, medial: { yaw: 192, pitch: 4, mid: [-10.6, -2.6, -4], hot: ['rhom', 'lev', 'ltrap'] } } };
