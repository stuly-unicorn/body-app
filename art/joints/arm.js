// Their left upper arm, palm forward. Middle of the shoulder ball = 0 0 0, elbow at y = -29.
import { S, placed } from './shapes.js';
import { shoulder } from './shoulder.js';
import { elbow } from './elbow.js';
const E = [1.6, -29, 0], fore = elbow.bones.slice(1).map((b) => placed(b, E));
export const arm = { mid: [0.6, -14.4, 0], half: 17,
  bones: [
    shoulder.bones[0], shoulder.bones[1],
    [S.cut(0.3, S.join(0.8, S.ell([0, 0.1, 0], [2.35, 2.35, 2.35]), S.ell([2, 0, -0.3], [1.15, 1.9, 1.7]), S.ell([0.75, -0.7, 1.9], [0.75, 1.15, 0.7]), S.cap([0.8, -2, 0], [1.6, -8, 0], 1.6, 1.15), S.cap([1.6, -8, 0], [1.8, -20, 0], 1.15, 1.1), S.ell([2.3, -11.5, 0.2], [0.8, 2.2, 0.8]),
      S.plate([1.7, -20, 0], [-1.1, -27.8, -0.3], [3.9, -27.8, 0], 0.55), S.chain([[1.8, -20, 0], [0.2, -25, -0.2], [-1.4, -28.1, -0.5]], 0.85, 0.8), S.chain([[1.9, -20, 0], [3.1, -25, 0], [4.1, -28.1, -0.2]], 0.85, 0.8), S.cap([-0.3, -29.1, 0.1], [1.8, -29, 0.1], 1.15, 0.95), S.ell([3.05, -29, 0.35], [1.05, 1.1, 1.1])), S.cap([1.75, 0.6, 2.5], [1.75, -5, 1.9], 0.42)), [-3, -31, -3], [5.6, 3.2, 3.4], 0.36],
    ...fore,
  ],
  soft: {
    cap: shoulder.soft.cap, cal: shoulder.soft.cal, acl: shoulder.soft.acl, cc: shoulder.soft.cc, supra: shoulder.soft.supra, infra: shoulder.soft.infra, tmin: shoulder.soft.tmin, tmaj: shoulder.soft.tmaj, sub: shoulder.soft.sub, deltf: shoulder.soft.deltf, delt: shoulder.soft.delt, deltr: shoulder.soft.deltr,
    bicl: { name: 'Biceps, long head', latin: 'through the shoulder groove', sheet: 0.3, h: 1.55, end: 0.16, n: [0.3, 0, 1], lines: ['1.4 1.2 2.4/1.6 -4 2.5/1.7 -13 3/2 -21 3/2.3 -27 2.5/2.6 -33.2 1.4', '1.7 1.1 2.4/2 -4 2.4/3.3 -13 2.5/3.4 -21 2.5/2.7 -27 2.4/2.8 -33.4 1.4'], at: [2.8, -14.5, 4.3] },
    bics: { name: 'Biceps, short head', latin: 'from the coracoid', sheet: 0.3, h: 1.45, end: 0.16, n: [-0.3, 0, 1], lines: ['-1.6 1.6 3.3/-1.4 -4 3.3/-1.1 -13 3/-.4 -21 2.9/1.4 -27 2.5/2.4 -33.2 1.4', '-1.2 1.6 3.3/-.5 -4 3.4/.5 -13 3.4/.9 -21 3.2/1.9 -27 2.6/2.6 -33.4 1.4'], at: [-0.4, -14, 4.6] },
    bict: { name: 'Distal biceps tendon', latin: 'pulls on the radius', w: 0.5, h: 0.4, n: [0, 0, 1], taper: [1.1, 0.7], lines: ['2 -25.6 3.6/2.2 -28 3.1/2.5 -31 2.2/2.7 -33.6 1.3'], t: 0.35 },
    cor: { name: 'Coracobrachialis', latin: 'coracoid to arm', w: 0.95, h: 0.85, n: [-0.6, 0, 0.8], end: 0.35, lines: ['-1.7 1.5 3/-1.6 -4 2.2/-.3 -10 1/.9 -14.5 .3'], t: 0.5 },
    brach: { name: 'Brachialis', latin: 'under the biceps', sheet: 0.6, h: 1.6, end: 0.3, split: [0.5], n: [0, 0, 1], lines: ['.3 -12.6 .7/-.6 -20 1.1/.1 -26 1.6/.8 -31.6 1.4', '2 -11.6 1/1.6 -20 1.6/1.6 -26 2/1 -32 1.5', '3.3 -11.6 .3/3.9 -20 .5/3 -26 1.5/1.2 -32.2 1.4'], at: [4.7, -18.8, 0.8] },
    brrad: { name: 'Brachioradialis', latin: 'thumb-side forearm', sheet: 0.4, h: 1.05, end: 0.3, n: [0.7, 0, 0.7], lines: ['2.8 -20.4 .3/4.3 -27 1.9/4.6 -34 2.6/5.8 -46 1.4', '3.2 -22 -.1/5.2 -27 1.2/5.6 -34 2/6.4 -46 1'], at: [5.4, -28.4, 2.3] },
    fexl: { name: 'Forearm extensors', latin: 'start on the outer bump', sheet: 0.35, h: 0.9, end: 0.35, n: [0.7, 0, -0.8], lines: ['4.6 -27.9 -.1/5.9 -33 .2/6.2 -40 -.2/6.4 -50 -.4', '4.6 -28.3 -.6/5.1 -33 -1.5/5 -40 -1.9/4.4 -50 -1.6'], at: [5.6, -32, -1] },
    fflx: { name: 'Forearm flexors', latin: 'start on the inner bump', sheet: 0.4, h: 1.05, end: 0.3, n: [-0.6, 0, 0.7], lines: ['-1.9 -28.1 .1/-.4 -34 2.2/1.4 -41 2.2/3.4 -52 1.5', '-2.3 -28.4 -.3/-2 -34 1.3/-.6 -41 1.7/1.4 -52 1.4', '-2.2 -28.7 -.9/-1.8 -34 -.5/-.9 -41 .4/.8 -52 .5'], at: [-2.2, -32, 1] },
    trd: { name: 'Triceps, deep head', latin: 'caput mediale', sheet: 0.6, h: 1.5, end: 0.35, n: [-0.3, 0, -1], lines: ['.6 -10 -.9/-.5 -19 -1.1/-.4 -25 -1.6/.4 -27.6 -2.3', '2.4 -12 -1/2.6 -20 -1.2/2.6 -25 -1.6/1.2 -27.6 -2.4'], at: [-1.3, -21.6, -1.8] },
    trl: { name: 'Triceps, long head', latin: 'from the shoulder blade', sheet: 0.35, h: 2, end: 0.25, n: [-0.4, 0, -1], lines: ['-2.9 -2.2 -1.6/-2.6 -7 -2.6/-1.4 -14 -2.8/-.4 -20.6 -2.8/.4 -24.4 -2.7', '-2.6 -2.2 -1.8/-1.4 -7 -3.3/.4 -14 -3.4/.8 -20.6 -3/.9 -24.4 -2.8'], at: [-1.6, -12.4, -4.8] },
    trlat: { name: 'Triceps, outer head', latin: 'caput laterale', sheet: 0.35, h: 1.8, end: 0.25, n: [0.6, 0, -1], lines: ['2 -3.4 -1.4/1.9 -8 -2.6/1.6 -14 -3.2/1.4 -20 -3/1.2 -24 -2.8', '2.7 -3.4 -1/3.5 -8 -1.8/3.8 -14 -2.1/3 -20 -2.4/1.8 -24 -2.7'], at: [3.6, -12.4, -4] },
    trt: { name: 'Triceps tendon', latin: 'to the elbow tip', lig: 1, sheet: 0.25, h: 0.35, n: [0, 0, -1], end: 0.8, lines: ['.1 -17 -3.5/.1 -22 -3.3/.3 -27.6 -2.8', '1.3 -16 -4/1.1 -22 -3.5/.9 -27.6 -3', '2.5 -18 -3.2/1.9 -22 -3.2/1.4 -27.6 -2.8'], at: [0.9, -23.4, -3.8] },
    nerve: { name: 'Median nerve', latin: 'runs beside the biceps', lig: 1, w: 0.28, h: 0.24, n: [-1, 0, 0.4], end: 1, lines: ['-3 0 1.4/-2.4 -7 1.7/-1.7 -16 1.8/-1 -24 2.2/-.4 -29 2.6/.4 -36 2'], t: 0.55 },
  },
  views: {
    anterior: { yaw: 4, pitch: 2, hot: ['bicl', 'bics', 'brach', 'bict'], off: ['trt', 'infra', 'tmin', 'nerve', 'deltf', 'delt', 'deltr'] },
    lateral: { yaw: 82, pitch: 4, mid: [0, -14.4, 0], hot: ['trlat', 'brach', 'bicl', 'brrad'], off: ['nerve', 'infra', 'tmin'] },
    posterior: { yaw: 178, pitch: 2, hot: ['trl', 'trlat', 'trt', 'trd'], off: ['nerve', 'deltf', 'delt', 'deltr'] },
    medial: { yaw: 274, pitch: 2, mid: [0, -14.4, 0], hot: ['bics', 'cor', 'trl', 'nerve'], off: ['tmaj', 'deltf', 'delt', 'deltr'] },
  } };
