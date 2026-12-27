// Their left elbow, straight, palm forward. Middle of the hinge = 0 0 0; the thumb side is x+.
import { S } from './shapes.js';
export const elbow = { mid: [0.4, -1.4, 0], half: 11.6,
  bones: [
    // upper arm bone: shaft, two ridges, the inner and outer bump, the spool and the small ball, with hollows in front and at the back
    [S.cut(0.4, S.cut(0.4, S.join(0.9, S.cap([0.5, 26, 0], [0.1, 7, 0], 1.1, 1.1), S.plate([0.1, 8, 0], [-2.7, 1.2, -0.3], [2.3, 1.2, 0], 0.55), S.chain([[0.1, 8, 0], [-1.4, 4.2, -0.2], [-2.9, 1.1, -0.5]], 0.8, 0.75), S.chain([[0.2, 8, 0], [1.5, 4, 0], [2.5, 1.1, -0.1]], 0.8, 0.8), S.ell([-3, 0.9, -0.6], [0.9, 0.9, 0.75]), S.ell([2.5, 0.8, -0.2], [0.7, 0.9, 0.75]),
      S.join(0.3, S.cap([-1.95, -0.15, 0.1], [-1, 0, 0.1], 1.25, 0.85), S.cap([-1, 0, 0.1], [0.2, 0, 0.1], 0.85, 1.05), S.ell([1.45, 0, 0.35], [1.05, 1.1, 1.1]))), S.ell([-0.7, 1.9, -1.3], [1.05, 1.05, 0.95])), S.ell([-0.8, 1.7, 1.3], [0.9, 0.8, 0.7])), [-4.5, -2, -2.4], [4, 21, 2.4], 0.26],
    // ulna: the hook of the elbow tip that holds the spool
    [S.cut(0.25, S.join(0.8, S.cap([-0.8, 1, -1.9], [-0.7, -2.4, -1.3], 1.05, 1.05), S.ell([-0.8, 1.5, -1.5], [1, 0.85, 1]), S.ell([-0.8, -1.7, 0.6], [1.05, 0.7, 1.05]), S.ell([-1.6, -2.1, 0.1], [0.6, 0.7, 0.7]), S.chain([[-0.7, -2.4, -0.7], [-0.5, -6, -0.8], [-0.1, -13, -0.7], [0.7, -26, -0.3]], 1.05, 0.62)), S.cap([-3.4, 0, 0.1], [1.4, 0, 0.1], 1.12)), [-2.8, -20, -3.6], [2.4, 3.2, 2.4], 0.26],
    [S.join(0.5, S.drum([1.55, -1.75, 0.3], 1.15, 1, 1.15, 0.22, 0.02), S.chain([[1.55, -1.8, 0.3], [1.6, -3.4, 0.1], [2, -6, 0], [3, -12, 0], [3.8, -26, 0.1]], 0.66, 0.8), S.ell([1.15, -4.5, 0.4], [0.65, 1.1, 0.65])), [-0.2, -20, -1.6], [5.4, -0.8, 2], 0.26],
  ],
  soft: {
    cap: { name: 'Front capsule', latin: 'sleeve of the joint', lig: 1, sheet: 0.25, h: 0.25, n: [0, 0, 1], lines: ['-1.9 2.4 .7/-1.9 .4 1.6/-1.6 -1.8 1.5', '-.4 3 .8/-.4 .4 1.4/-.4 -1.8 1.6', '1.5 2.4 .8/1.5 .3 1.6/1.5 -1.5 1.5'], at: [-0.4, 0.4, 1.7] },
    ann: { name: 'Annular ligament', latin: 'ring around the radius', lig: 1, w: 0.42, h: 0.22, n: [[-0.6, 0, 1], [0.4, 0, 1], [1, 0, 0.2], [0.7, 0, -1], [-0.5, 0, -1]], end: 0.9, lines: ['.4 -1.9 1/1.2 -1.9 1.5/2.3 -1.9 1.2/2.75 -1.9 .3/2.3 -1.9 -.6/1.3 -2 -1/.4 -2.1 -1.1'], at: [2.8, -1.9, 0.3] },
    lcl: { name: 'LCL', latin: 'outer ligament', lig: 1, sheet: 0.2, h: 0.26, n: [1, 0, 0], end: 0.7, lines: ['3.1 .8 .1/2.9 -.5 .7/2.7 -1.5 .8', '3.2 .7 -.2/3 -.5 .2/2.8 -1.5 .2', '3.1 .6 -.5/2.8 -.8 -.6/2 -2.4 -1/.4 -4 -1.2'], at: [3.1, -0.4, 0.2] },
    ucl: { name: 'UCL', latin: 'inner ligament', lig: 1, sheet: 0.2, h: 0.32, n: [-1, 0, 0], end: 0.7, lines: ['-3.7 .6 -.2/-3 -.8 .4/-2.1 -2.2 .7', '-3.8 .5 -.6/-3.1 -.6 -.3/-2.1 -1.9 -.1', '-3.7 .8 -1/-3 .2 -1.3/-1.9 -.3 -1.7'], at: [-3.1, -0.3, -0.7] },
    nerve: { name: 'Ulnar nerve', latin: 'the funny bone nerve', lig: 1, w: 0.3, h: 0.26, n: [-1, 0, -0.4], end: 1, lines: ['-1.8 20 -1.2/-2.3 9 -1.5/-2.9 3 -1.8/-2.7 .6 -1.9/-2.2 -1.8 -1.4/-1.8 -6 .1/-1.2 -20 .8'], t: 0.44 },
    brach: { name: 'Brachialis', latin: 'under the biceps', sheet: 0.5, h: 1.2, end: 0.3, split: [0.5], n: [0, 0, 1], lines: ['-1.6 19 .8/-1.8 9 1.5/-1.6 3 1.7/-.9 -2.6 1.3', '.4 20 1.2/.4 9 1.8/0 3 2/-.7 -3 1.4', '2.2 19 .6/2.3 9 1.2/1.4 3 1.8/-.4 -3.2 1.3'], at: [2.2, 7, 2.3] },
    bic: { name: 'Distal biceps tendon', latin: 'biceps brachii', w: 2.2, h: 1.5, n: [0, 0, 1], taper: [1.3, 0.16], lines: ['.2 23 2.6/.1 12 3.4/.3 5 3.2/.6 0 2.4/1 -4.5 1.2'], t: 0.8 },
    lac: { name: 'Biceps aponeurosis', latin: 'flat side strap', lig: 1, sheet: 0.2, h: 0.18, n: [-0.4, 0, 1], end: 0.8, lines: ['0 3.6 3.4/-1.4 1 3.2/-3 -2.4 1.9', '.1 2.4 3.2/-1 -.4 3/-2.5 -3.8 1.9'], at: [-1.3, 0.7, 3.3] },
    pt: { name: 'Pronator teres', latin: 'turns the palm down', sheet: 0.3, h: 0.95, end: 0.3, n: [-0.3, 0, 1], lines: ['-3.3 2 0/-1.6 -1.6 2/1 -5.4 2/3.4 -9.4 .9', '-3.7 1 .1/-2 -2.8 2/.7 -7 2/3.6 -11 .8'], at: [-0.8, -3.8, 2.9] },
    flex: { name: 'Common flexors', latin: "golfer's elbow", sheet: 0.4, h: 1.15, end: 0.3, split: [0.36, 0.68], n: [-0.6, 0, 0.8], lines: ['-3.6 .7 .1/-2.4 -5 2.3/-.4 -12 2.3/2.4 -26 1.5', '-3.9 .6 -.2/-3.4 -5 1.8/-1.6 -12 2.1/1 -26 1.5', '-3.8 .5 0/-3.9 -4.6 1/-2.4 -12 1.4/-.2 -26 1.4'], at: [-3.9, -3.6, 1.7] },
    fcu: { name: 'Flexor carpi ulnaris', latin: 'little finger side', sheet: 0.4, h: 0.95, end: 0.35, n: [-1, 0, -0.4], lines: ['-3.7 .3 -1/-3.6 -5 -.3/-2.6 -12 .5/-.7 -26 .7', '-1.8 .4 -2.5/-2.6 -5 -1.6/-2 -12 -.7/-.6 -26 -.1'], at: [-3.6, -6, -0.9] },
    fdp: { name: 'Deep finger flexors', latin: 'flexor digitorum profundus', w: 1.7, h: 1.2, n: [0, 0, 1], end: 0.4, lines: ['-.8 -3.6 .4/-.6 -9 .8/.6 -26 .8'], t: 0.5 },
    brrad: { name: 'Brachioradialis', latin: 'thumb-side forearm', sheet: 0.4, h: 1.15, end: 0.3, n: [0.6, 0, 0.8], lines: ['1 9.6 .4/2.7 2 2.2/3 -5 2.6/4.2 -14 1.6/4.6 -26 .9', '1.7 7.6 0/3.8 2 1.5/4.1 -5 2/4.8 -14 1.2/4.8 -26 .7'], at: [3.4, -3.8, 3.5] },
    ecrl: { name: 'Long wrist extensor', latin: 'extensor carpi radialis longus', w: 0.85, h: 0.95, n: [1, 0, 0.1], end: 0.3, lines: ['2.2 4.6 -.1/3.9 .6 .6/4.5 -5 .8/5 -14 .4/4.9 -26 -.1'], t: 0.45 },
    ecrb: { name: 'ECRB tendon', latin: 'tennis elbow starts here', w: 0.8, h: 0.75, n: [1, 0, -0.2], taper: [0.45, 1], lines: ['3 1 -.2/3.7 -1.8 .1/4.4 -6 -.2/4.9 -14 -.5/4.6 -26 -.8'], t: 0.22 },
    edc: { name: 'Finger extensors', latin: 'extensor digitorum', sheet: 0.35, h: 1, end: 0.35, split: [0.5], n: [0.6, 0, -1], lines: ['3.1 .7 -.4/4 -4 -1.1/4.2 -12 -1.5/3.4 -26 -1.4', '3 .5 -.7/3 -4 -1.9/3 -12 -2.1/2.4 -26 -1.5'], at: [4, -5.4, -2] },
    ecu: { name: 'Extensor carpi ulnaris', latin: 'back of the forearm', w: 0.9, h: 0.8, n: [0, 0, -1], end: 0.3, lines: ['2.8 .3 -.9/1.7 -4.6 -2.1/1.3 -12 -2/1.3 -26 -1.2'], t: 0.5 },
    anc: { name: 'Anconeus', latin: 'steadies the elbow', sheet: 0.25, h: 0.6, end: 0.4, n: [0.3, 0, -1], lines: ['2.8 1.2 -.8/1.4 .5 -1.9/.3 .2 -2.4', '2.9 .7 -.9/1.6 -1.4 -2/.4 -2.6 -2.2', '2.8 .3 -.9/1.4 -3.2 -1.8/.2 -5.4 -1.8'], at: [1.6, -1.2, -2.7] },
    trd: { name: 'Triceps, deep head', latin: 'caput mediale', sheet: 0.4, h: 0.8, end: 0.4, n: [0, 0, -1], lines: ['-1.4 18 -.8/-2 9 -1.1/-1.6 2.6 -2', '1.6 18 -.8/2 9 -1/.4 2.6 -2'], at: [-2, 7, -1.9] },
    tri: { name: 'Triceps tendon', latin: 'triceps brachii', sheet: 0.45, h: 1.3, end: 0.3, split: [0.48], n: [0, 0, -1], lines: ['-2.2 24 -2/-2.4 12 -2.4/-1.7 5 -2.5/-1.4 1.4 -2.7', '-.2 24 -2.4/-.4 12 -2.6/-.7 5 -2.7/-.8 1.4 -2.9', '2.2 24 -1.9/2.2 12 -2.2/.6 5 -2.4/-.2 1.4 -2.7'], at: [-0.8, 4, -3.6] },
    burs: { name: 'Olecranon bursa', latin: 'cushion on the elbow tip', lig: 1, solid: [S.ell([-0.8, 0, -2.95], [0.75, 1, 0.35]), [-2, -1.6, -3.8], [0.4, 1.6, -2.2], 0.16], at: [-0.8, -0.2, -3.3] },
  },
  views: {
    anterior: { yaw: 0, pitch: 4, hot: ['bic', 'brach', 'pt', 'brrad'], off: ['burs'] },
    lateral: { yaw: 82, pitch: 4, mid: [0, -1.8, 0], half: 10, hot: ['ecrb', 'lcl', 'ann', 'brrad'], off: ['edc', 'ecu', 'anc', 'lac', 'burs', 'ecrl'] },
    posterior: { yaw: 176, pitch: 4, hot: ['tri', 'anc', 'burs', 'edc'], off: ['lac'] },
    medial: { yaw: 282, pitch: 4, mid: [0, -1.4, 0], half: 10, hot: ['flex', 'ucl', 'nerve', 'pt'], off: ['fcu', 'lac', 'burs', 'edc'] },
  } };
