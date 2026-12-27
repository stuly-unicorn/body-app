// Their left wrist and hand, palm forward. Middle of the wrist = 0 0 0; the thumb side is x+.
import { V } from '../moves/geometry.js';
import { S } from './shapes.js';
const box = (P, e) => [[0, 1, 2].map((i) => Math.min(...P.map((p) => p[i])) - e), [0, 1, 2].map((i) => Math.max(...P.map((p) => p[i])) + e)];
// fingers: base and head of the hand bone, then how far each finger bone reaches sideways and forward, and its length
const RAYS = [
  { a: [1.45, -3.5, 0], b: [2.15, -9.5, 0.1], r: 0.5, dir: [[0.1, 0.1], [0.06, 0.34], [0.02, 0.5]], l: [4.1, 2.4, 1.8] },
  { a: [0.4, -3.6, 0], b: [0.55, -9.8, 0.1], r: 0.5, dir: [[0.02, 0.12], [0, 0.36], [0, 0.52]], l: [4.5, 2.9, 1.9] },
  { a: [-0.5, -3.4, 0], b: [-1.05, -9.3, 0.1], r: 0.44, dir: [[-0.08, 0.16], [-0.04, 0.4], [-0.02, 0.56]], l: [4.2, 2.7, 1.9] },
  { a: [-1.25, -3.2, 0], b: [-2.45, -8.5, 0.1], r: 0.42, dir: [[-0.2, 0.2], [-0.12, 0.42], [-0.08, 0.56]], l: [3.3, 1.9, 1.6] },
  { a: [2.75, -3.1, 0.75], b: [4.85, -6.6, 1.5], r: 0.55, dir: [[0.42, 0.06], [0.3, 0.1]], l: [3.1, 2.3] },
].map((o) => { const P = [o.a, o.b]; o.l.forEach((l, i) => P.push(V.add(P.at(-1), V.unit([o.dir[i][0], -1, o.dir[i][1]]), l))); return { ...o, P }; });
const fingerBones = RAYS.flatMap(({ P, r }) => P.slice(1).map((q, i) => { const a = P[i], d = V.unit(V.sub(q, a)), last = i === P.length - 2, k = [1, 0.92, 0.76, 0.62][i], R = r * k, A = V.add(a, d, i ? R * 1.35 : 0.1), B = V.add(q, d, last ? -0.2 : -R * 0.9), m = V.mix(A, B, 0.5);
  const f = last ? S.join(0.35, S.ell(A, [R * 1.3, R * 1.1, R * 1.15]), S.cap(A, B, R * 0.8, R * 0.6), S.ell(V.add(B, d, -0.1), [R * 1.05, R * 0.9, R * 0.6])) : S.join(0.4, S.ell(A, [R * 1.35, R * 1.15, R * 1.3]), S.cap(A, m, R * 0.85, R * 0.72), S.cap(m, B, R * 0.72, R * 0.85), S.ell(V.add(V.add(B, d, -0.05), [R * 0.42, 0, 0]), [R * 0.85, R * 1.05, R * 1.15]), S.ell(V.add(V.add(B, d, -0.05), [-R * 0.42, 0, 0]), [R * 0.85, R * 1.05, R * 1.15]));
  return [f, ...box([A, B], r * 1.7 + 0.35), 0.17]; }));
const at = (k, i, t = 0) => V.mix(RAYS[k].P[i], RAYS[k].P[i + 1] ?? RAYS[k].P[i], t), front = (q, z) => [q[0], q[1], q[2] + z];
const flexor = (k, x) => [[x * 1.5 + 0.1, 15, 1.5], [x + 0.1, 6, 1.4], [x * 0.55 + 0.1, 1, 1.05], [x * 0.55 + 0.1, -2, 1], front(at(k, 0, 0.5), 0.95), front(at(k, 1), 0.85), front(at(k, 1, 0.6), 0.62), front(at(k, 2), 0.66), front(at(k, 2, 0.6), 0.5), front(at(k, 3, 0.35), 0.45)];
const extensor = (k, x) => [[x * 1.5 + 0.2, 15, -1.6], [x + 0.2, 6, -1.4], [x * 0.7 + 0.2, 1, -1.35], [x * 0.7 + 0.2, -1.6, -1.05], front(at(k, 0, 0.5), -0.72), front(at(k, 1), -0.78), front(at(k, 1, 0.6), -0.52), front(at(k, 2), -0.6), front(at(k, 2, 0.6), -0.5), front(at(k, 3), -0.6), front(at(k, 3, 0.4), -0.42)];
const volar = RAYS.slice(0, 4).flatMap((_, k) => [1, 2].map((i) => { const c = front(at(k, i), 0.42), w = i === 1 ? 0.48 : 0.38; return [S.ell(c, [w, 0.55, 0.22]), ...box([c], 0.8), 0.16]; }));
export const hand = { mid: [1.2, -7.6, 0.4], half: 11.2,
  bones: [
    [S.join(0.8, S.chain([[2.6, 16, 0], [2.2, 8, 0.1], [1.5, 3.4, 0]], 0.72, 0.95), S.ell([1, 1.1, 0], [1.75, 1.15, 1]), S.cap([2.2, 1.2, 0], [2.65, 0, 0.1], 0.65, 0.42), S.cap([1.1, 1.6, -0.8], [1.1, 0.7, -0.95], 0.35)), [-1.4, -0.9, -2], [4, 14.6, 1.9], 0.24],
    [S.join(0.5, S.cap([-1.4, 16, -0.2], [-1.4, 1.8, -0.2], 0.68, 0.58), S.ell([-1.35, 0.95, -0.15], [0.8, 0.65, 0.78]), S.cap([-1.9, 0.8, -0.5], [-2, -0.05, -0.55], 0.3, 0.2)), [-2.8, -0.7, -1.4], [0, 14.6, 1.1], 0.22],
    ...[[[1.55, -0.95, 0.05], [0.62, 0.98, 0.6], -28], [[0.25, -0.75, 0], [0.68, 0.62, 0.78], 0], [[-1.05, -1.15, -0.2], [0.6, 0.62, 0.55], 20], [[-1.4, -1.35, 0.7], [0.44, 0.52, 0.42], 0], [[2.3, -2.3, 0.4], [0.72, 0.62, 0.6], -20], [[1.4, -2.55, -0.1], [0.46, 0.6, 0.6], 0], [[0.45, -2.3, -0.05], [0.56, 1.1, 0.68], 0]].map(([c, r, tip]) => { const a = -tip * Math.PI / 180; return [S.tilt(c, [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]], S.ell([0, 0, 0], r)), c.map((v) => v - 1.4), c.map((v) => v + 1.4), 0.17]; }),
    [S.join(0.4, S.ell([-0.75, -2.4, -0.05], [0.66, 0.85, 0.65]), S.cap([-0.8, -2.6, 0.3], [-0.65, -2.6, 1.05], 0.3)), [-2, -3.8, -1.2], [0.4, -1, 1.7], 0.17],
    ...fingerBones,
  ],
  soft: {
    iom: { name: 'Interosseous membrane', latin: 'joins the two bones', lig: 1, sheet: 0.3, h: 0.12, n: [0, 0, 1], end: 0.9, lines: ['2 15 0/1.6 8 0/.7 2.6 0', '-1 15 -.1/-1 8 -.1/-1 2.6 -.1'], at: [0.4, 8, 0.2] },
    tfcc: { name: 'TFCC', latin: 'little finger side cushion', lig: 1, solid: [S.join(0.3, S.ell([-1.2, 0.05, -0.1], [1, 0.32, 0.8]), S.cap([-2, 0, -0.4], [-1.75, -1, -0.35], 0.28)), [-2.8, -1.6, -1.4], [0.2, 0.7, 1.1], 0.15], at: [-2.15, -0.35, -0.3] },
    sl: { name: 'Scapholunate ligament', latin: 'between two wrist bones', lig: 1, w: 0.42, h: 0.2, n: [0, 0, -1], end: 0.9, lines: ['1.6 -.7 -.62/.95 -.62 -.85/.3 -.6 -.82'], t: 0.5 },
    dorl: { name: 'Back wrist ligaments', latin: 'dorsal carpal ligaments', lig: 1, w: 0.34, h: 0.14, n: [0, 0, -1], end: 0.9, lines: ['1.3 .5 -1/.2 -.5 -.95/-1 -1.2 -.8', '-1 -1.4 -.8/.3 -1.7 -.85/1.5 -2.4 -.75'], t: 0.5 },
    ocl: { name: 'Front wrist ligaments', latin: 'volar carpal ligaments', lig: 1, w: 0.36, h: 0.15, n: [0, 0, 1], end: 0.9, lines: ['2.2 .5 .9/1.2 -1 .9/.5 -2 .8', '-1.2 .3 .7/-.4 -.8 .9/.4 -1.9 .8'], t: 0.5 },
    vol: { name: 'Volar plates', latin: 'stop fingers bending back', lig: 1, solid: volar, at: front(at(1, 2), 0.66) },
    tucl: { name: 'Thumb UCL', latin: "skier's thumb ligament", lig: 1, w: 0.36, h: 0.22, n: [[-0.8, -0.4, -0.5]], end: 0.8, lines: ['4.2 -6.2 1.15/4.45 -6.95 1.15/4.85 -7.7 1.2'], t: 0.5 },
    inter: { name: 'Interossei', latin: 'spread the fingers', w: 0.42, h: 0.5, n: [0, 0, -1], end: 0.3, lines: [['2.2 -4.4 -.1', '2.7 -6.4 -.1', '2.6 -9.4 0'], ['.95 -4.2 -.1', '1.3 -6.6 -.15', '1.15 -9.5 0'], ['-.1 -4.2 -.1', '-.2 -6.6 -.15', '0 -9.6 0'], ['-1 -4 -.1', '-1.35 -6 -.1', '-1.6 -8.9 0']].map((l) => l.join('/')), at: [2.65, -6.6, -0.5] },
    addp: { name: 'Thumb adductor', latin: 'adductor pollicis', sheet: 0.3, h: 0.45, end: 0.4, n: [0, 0, 1], lines: ['.6 -4 .7/2.6 -5 1/4.9 -7.2 1.4', '.6 -6 .7/2.6 -6.4 1/4.9 -7.4 1.4', '.6 -8.6 .7/2.8 -7.9 1/5 -7.6 1.4'], at: [2.4, -6.8, 1.4] },
    fcr: { name: 'Flexor carpi radialis', latin: 'bends the wrist', w: 0.9, h: 0.7, n: [0.3, 0, 1], taper: [1, 0.32], lines: ['1.6 16 2.1/2 7 1.9/2 1 1.3/2 -1.4 1/1.5 -3.4 .6'], t: 0.4 },
    fcu: { name: 'Flexor carpi ulnaris', latin: 'wrist, little finger side', w: 0.85, h: 0.75, n: [-1, 0, 0.6], taper: [1.1, 0.36], lines: ['-2.2 16 .9/-2.2 7 1.1/-1.9 2 1.1/-1.45 -1 1.1'], t: 0.5 },
    flex: { name: 'Finger flexor tendons', latin: 'run through the carpal tunnel', w: 0.36, h: 0.3, n: [0, 0, 1], taper: [1.7, 0.62], lines: [flexor(0, 1.15), flexor(1, 0.45), flexor(2, -0.3), flexor(3, -1)], at: front(at(1, 0, 0.55), 1.2) },
    fpl: { name: 'Long thumb flexor', latin: 'flexor pollicis longus', w: 0.34, h: 0.28, n: [0, 0, 1], taper: [1.8, 0.7], lines: ['2.6 15 1.1/2.2 6 1.2/1.6 0 1.1/2.2 -3 1.3/4 -5.6 1.95/5.2 -7.4 2.25/5.9 -9.6 2.35/6.6 -11 2.2'], t: 0.5 },
    median: { name: 'Median nerve', latin: 'pressed in carpal tunnel', lig: 1, w: 0.26, h: 0.2, n: [0, 0, 1], end: 1, lines: ['.9 15 1.9/.9 7 1.85/.85 2 1.55/.8 -1 1.38/1 -3.6 1.4'], t: 0.68 },
    tcl: { name: 'Carpal ligament', latin: 'roof of the carpal tunnel', lig: 1, sheet: 0.25, h: 0.2, n: [0, 0, 1], end: 0.85, lines: ['2.3 -1.2 .95/.4 -1.1 1.62/-1.4 -1.1 1.2', '2.5 -2 1.1/.5 -1.9 1.65/-1.2 -1.9 1.3', '2.5 -2.7 1.1/.5 -2.8 1.6/-.7 -2.8 1.35'], at: [0.1, -2.1, 1.95] },
    thenar: { name: 'Thumb muscles', latin: 'thenar eminence', sheet: 0.35, h: 0.95, end: 0.35, split: [0.5], n: [0.4, 0, 1], lines: ['2.8 -1.8 1.1/4.1 -4.2 2/5.2 -7 2', '2.2 -2.2 1.4/3.5 -4.8 2.2/5 -7.2 2.1', '1.4 -2.9 1.5/2.9 -5.4 2/4.8 -7.4 1.9'], at: [3.5, -4.6, 3] },
    hypo: { name: 'Little finger muscles', latin: 'hypothenar eminence', sheet: 0.3, h: 0.8, end: 0.35, split: [0.5], n: [-0.7, 0, 0.8], lines: ['-1.5 -1.8 .5/-2.6 -5 .5/-3 -8.8 .3', '-1.4 -1.8 1.1/-2.2 -5 1.1/-2.6 -8.9 .7', '-.7 -2.8 1.3/-1.4 -5 1.2/-2.2 -8.4 .8'], at: [-2.7, -5, 1.4] },
    ext: { name: 'Finger extensor tendons', latin: 'open the hand', w: 0.36, h: 0.22, n: [0, 0, -1], taper: [1.8, 0.7], lines: [extensor(0, 1), extensor(1, 0.4), extensor(2, -0.2), extensor(3, -0.75)], at: front(at(1, 0, 0.6), -0.95) },
    ecr: { name: 'Wrist extensors', latin: 'extensor carpi radialis', w: 0.48, h: 0.4, n: [0.3, 0, -1], taper: [1.6, 0.8], lines: ['3.2 15 -1.2/2.8 6 -1.2/2.1 1 -1.25/1.7 -1.6 -.95/1.5 -3.9 -.6', '2.6 15 -1.7/2.3 6 -1.4/1.5 1 -1.4/1 -1.6 -1/.7 -3.9 -.65'], t: 0.42 },
    ecu: { name: 'ECU tendon', latin: 'extensor carpi ulnaris', w: 0.5, h: 0.42, n: [-0.6, 0, -1], taper: [1.8, 0.75], lines: ['-1.6 15 -1.5/-1.7 6 -1.3/-1.75 1 -1.15/-1.9 -1 -.9/-1.6 -3.6 -.55'], t: 0.6 },
    apl: { name: 'APL and EPB tendons', latin: 'De Quervain hurts here', w: 0.36, h: 0.32, n: [1, 0, -0.2], taper: [1.9, 0.8], lines: ['1 14 -1.4/2.6 6 -1.1/3 1.6 -.1/2.95 -.4 .45/2.9 -3 1', '.4 12 -1.4/2.4 5 -1.4/3.05 1.6 -.55/3 -.4 .05/3.6 -3.8 .7/4.7 -6.4 1.05/5.5 -8 1.3'], t: 0.55 },
    epl: { name: 'Long thumb extensor', latin: 'extensor pollicis longus', w: 0.32, h: 0.28, n: [0.5, 0, -1], taper: [1.8, 0.8], lines: ['-.4 12 -1.5/.5 5 -1.5/1 1.2 -1.45/2 -1 -1/3.4 -3.9 .1/4.7 -6.5 .85/6.2 -10.4 1.3'], t: 0.57 },
    scaph: { name: 'Scaphoid', latin: 'can break in a fall', lig: 1, solid: [S.tilt([1.55, -0.95, 0.05], [[Math.cos(0.489), Math.sin(0.489), 0], [-Math.sin(0.489), Math.cos(0.489), 0], [0, 0, 1]], S.ell([0, 0, 0], [0.68, 1.04, 0.66])), [0, -2.6, -1.4], [3.1, 0.6, 1.4], 0.16], at: [2.1, -1, -0.1] },
    ret: { name: 'Extensor retinaculum', latin: 'strap over the tendons', lig: 1, sheet: 0.25, h: 0.18, n: [0, 0, -1], end: 0.9, lines: ['3.2 1.7 -.4/1.8 1.5 -1.7/-.4 1.1 -1.75/-2.1 .7 -1.2', '3.2 .8 -.4/1.8 .6 -1.6/-.4 .2 -1.65/-2.1 -.2 -1.1'], at: [0.2, 0.8, -1.95] },
  },
  views: {
    anterior: { yaw: 0, pitch: 4, hot: ['flex', 'median', 'tcl', 'thenar'], off: ['scaph', 'ret', 'vol'] },
    lateral: { yaw: 104, pitch: 4, mid: [0.8, -7.4, 0.8], half: 11, hot: ['apl', 'epl', 'scaph', 'thenar'], off: ['ret', 'ecr'] },
    posterior: { yaw: 180, pitch: 4, hot: ['ext', 'ret', 'ecr', 'inter'], off: ['scaph'] },
    medial: { yaw: 262, pitch: 4, mid: [0, -7.2, 0.8], half: 11, hot: ['tfcc', 'ecu', 'fcu', 'hypo'], off: ['scaph', 'ret'] },
  } };
