// The chest. Their left half keeps the big chest muscle, on their right half it is taken off, so the small one below shows. Both halves of the trunk in torso.js.
import { shoulder } from './shoulder.js';
import { BONES, SOFT, L, R, AT, left, right } from './torso.js';
const from = (k) => shoulder.soft[k].lines, long = (L) => L.map((l) => [...l, [l.at(-1)[0], l.at(-1)[1] - 10, l.at(-1)[2]]]), slip = (side) => [2, 3, 4, 5, 6, 7, 8].map((i) => [[126, 1.04], [108, 1.08], [84, 1.07], [58, 1.05]].map(([d, k], j) => { const q = side[i].at(d, k); return [q[0], q[1] + j * 0.5, q[2]]; }));
export const chest = { mid: [0, 2.4, 0], half: 14.6,
  bones: [...BONES.ribs, BONES.sternum, ...BONES.spine, ...BONES.arms, BONES.stump],
  soft: {
    ...SOFT, cart: { ...SOFT.cart, at: [-3.4, 3, 7.6] },
    recl: { name: 'Rectus abdominis', latin: 'six-pack muscle', sheet: 0.4, h: 0.9, end: 0.12, n: [0, 0, 1], bands: [0.34, 0.6], lines: ['.6 -4 8.8/.6 -14 9/.5 -26 8.4', '3.2 -3.8 8.4/3.4 -14 8.8/3.2 -26 8.2', '6.4 -4.6 6.8/6.4 -14 7.8/5.6 -26 7.2'] },
    recr: { name: 'Rectus abdominis', latin: 'six-pack muscle', sheet: 0.4, h: 0.9, end: 0.12, n: [0, 0, 1], bands: [0.34, 0.6], lines: right(['.6 -4 8.8/.6 -14 9/.5 -26 8.4', '3.2 -3.8 8.4/3.4 -14 8.8/3.2 -26 8.2', '6.4 -4.6 6.8/6.4 -14 7.8/5.6 -26 7.2']) },
    subr: { name: 'Subscapularis', latin: 'front rotator cuff', ...{ sheet: 0.35, h: 1.2, end: 0.35, split: [0.3, 0.55, 0.78], n: [0, 0, 1] }, lines: right(from('sub'), AT) },
    armr: { name: 'Biceps', latin: 'biceps brachii', w: 1.25, h: 1, n: [0, 0, 1], taper: [0.3, 1.35], lines: long([...right(from('bicl'), AT), ...right(from('bics'), AT)]) },
    arml: { name: 'Biceps', latin: 'biceps brachii', w: 1.25, h: 1, n: [0, 0, 1], taper: [0.3, 1.35], lines: long([...left(from('bicl'), AT), ...left(from('bics'), AT)]) },
    deltr: { name: 'Deltoid', latin: 'shoulder cap', sheet: 0.5, h: 1.4, end: 0.35, n: [-1, 0, 0], split: [0.3, 0.6], lines: right(from('delt'), AT) },
    deltl: { name: 'Side deltoid', latin: 'shoulder cap', sheet: 0.5, h: 1.4, end: 0.35, n: [1, 0, 0], split: [0.3, 0.6], lines: left(from('delt'), AT) },
    deltf: { name: 'Front deltoid', latin: 'lifts the arm forward', sheet: 0.5, h: 1.2, end: 0.35, n: [0.3, 0, 1], split: [0.5], lines: left(from('deltf'), AT) },
    neckl: { name: 'Sternomastoid', latin: 'front of the neck', w: 0.95, h: 0.8, n: [0, 0, 1], end: 0.45, lines: [...left(['1.4 11.6 5.6/3.2 17 4/5.6 24 0', '4.4 12 5/4.8 17 3.2/6 24 -.6']), ...right(['1.4 11.6 5.6/3.2 17 4/5.6 24 0', '4.4 12 5/4.8 17 3.2/6 24 -.6'])], at: [-2.6, 14.8, 5.6] },
    serl: { name: 'Serratus anterior', latin: 'holds the blade to the ribs', w: 1.15, h: 0.6, n: [1, 0, 0.3], end: 0.25, lines: slip(L), at: [...L[6].at(104, 1.15)] },
    serr: { name: 'Serratus anterior', latin: 'holds the blade to the ribs', w: 1.15, h: 0.6, n: [-1, 0, 0.3], end: 0.25, lines: slip(R), at: [...R[6].at(112, 1.15)] },
    latl: { name: 'Latissimus dorsi', latin: 'broadest back muscle', sheet: 0.5, h: 0.9, end: 0.5, n: [1, 0, -0.4], split: [0.5], lines: left(['12.6 -22 -5/13.6 -10 -5.4/14.8 0 -4/16.8 3.6 -1', '10.6 -22 -7.2/12 -9 -7.4/14 1.4 -5.4/16.8 5 -1', '7 -22 -8.6/8.8 -7 -9/12.6 2.6 -7.2/16.6 6.4 -1.2']), at: [14.6, -8, -5.4] },
    pmin: { name: 'Pectoralis minor', latin: 'tips the blade forward', sheet: 0.35, h: 0.8, end: 0.4, n: [0, 0, 1], split: [0.35, 0.65], lines: right(['14.6 10.8 2.2/11.4 8.4 4.6/8.4 5 5.9', '14.6 10.6 2/11.4 6.6 4.5/8.6 1.9 6.2', '14.7 10.4 1.8/11.6 5 4.1/8.8 -1.4 6.3']), at: [-11.2, 6.6, 5.4] },
    pecc: { name: 'Pec major, upper', latin: 'from the collarbone', sheet: 0.4, h: 1.3, end: 0.35, n: [0, 0, 1], split: [0.5], lines: ['1.6 10.6 5.8/8 9.4 6.6/13.6 6.6 4.8/17.8 2 .4', '4.4 11.4 5.6/9.6 9.9 6.4/14.2 6.8 4.7/17.9 1.6 .5', '7.8 12.2 4.6/11.6 10.2 5.7/15 6.8 4.4/18 1.2 .6'], at: [9.4, 9.8, 7.6] },
    pecs: { name: 'Pec major, lower', latin: 'from the breastbone', sheet: 0.45, h: 1.8, end: 0.32, n: [0, 0, 1], split: [0.26, 0.5, 0.74], lines: ['.6 9 6.4/7.4 8.2 6.8/13.2 6 4.6/17.7 2.4 .2', '.6 5.6 7.3/7.8 5.4 7.2/13.4 4.8 4.6/17.8 2.8 .1', '.6 2.2 8.1/7.8 2.4 7.4/13.4 3.6 4.4/17.8 3.2 0', '1 -.8 8.7/7.6 -.6 7.3/13 2.4 4/17.7 3.6 -.1', '3 -3.4 8.4/7.8 -3 7/12.6 1.4 3.6/17.6 4 -.2'], at: [8.6, 2.6, 9.2] },
  },
  views: {
    anterior: { yaw: 10, pitch: 4, mid: [0, 2.2, 0], half: 16.4, hot: ['pecc', 'pecs', 'pmin'], off: ['stump', 'serr', 'deltf', 'deltl', 'latl'] },
    lateral: { yaw: 72, pitch: 6, mid: [4, 0.6, 0], half: 13.6, hot: ['serl', 'pecs', 'latl'], off: ['hum', 'deltl', 'deltr', 'deltf', 'arml', 'armr', 'pmin', 'subr'] },
    medial: { yaw: -24, pitch: 6, mid: [0, 3.2, 3], half: 11, hot: ['cart', 'pecs', 'neckl'], off: ['stump', 'pmin', 'serr', 'deltf', 'latl'] },
  } };
