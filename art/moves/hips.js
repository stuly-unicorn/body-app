// The 10 hip moves. t goes from 0 (start) to 1 (end). arms and feet: [their left, their right]. Heat is an estimate from anatomy.
import { V } from './geometry.js';
import { MOVING, HIP, mid, post, floor, both, KNEEL } from './poses.js';
Object.assign(MOVING, {
  'Pigeon pose': { hold: 2.6, yaw: 112, pitch: 18, mid: [4, 32, -6], half: 78,
    pose: (t) => ({ pelvis: [0, 21, 0], hips: [8 + 14 * t, 0, 0], chest: [4 + 46 * t, 0, 0], head: [30 * t, 0, 0], arms: both((s) => ({ hand: [20 * s, 9, 36 + 34 * t], pole: [s, 0.5, -0.5], wrist: [0, -0.1, 1], thumb: [-s, 0, 0], curl: 0.05 })), feet: [{ th: [0.55, -0.3, 0.8], sh: [-0.97, -0.03, 0.24], front: [0.5, 0.75, 0.2], dir: [-0.5, -0.05, 0.9], up: [0.6, 0.7, 0.3] }, { th: [-0.04, -0.34, -0.94], sh: [0, -0.02, -1], front: [0, -1, 0.3], ...KNEEL }] }),
    props: () => [floor(-52, -96, 56, 92)], heat: { glutesL: 0.95, hipSideL: 0.85, hipFrontR: 0.6, quadsR: 0.4 }, labels: [['Glutes', 'stretch', 'glutesL', 0], ['Outer hip', 'stretches', 'hipSideL', 2]] },
  'Half-kneeling hip stretch': { hold: 2.6, yaw: -58, pitch: 8, mid: [0, 62, 4], half: 72,
    pose: (t) => ({ pelvis: [0, 47 - 4 * t, -2 + 17 * t], hips: [2 - 12 * t, 0, 0], chest: [-2 * t, 0, 0], head: [0, 0, 0], arms: both((s) => ({ hand: [9 + 5 * s, 60, 36 + 4 * t], pole: [s, -0.2, -0.6], curl: 0.4, wrist: [0, -0.5, 1], thumb: [-s, 0.4, 0] })), feet: [{ at: [10, 8, 44], pole: [0, 1, 0.8] }, { at: [-9, 6, -43], pole: [0, -1, 0.3], ...KNEEL }] }),
    props: () => [floor(-34, -70, 34, 72)], heat: { hipFrontR: 1, quadsR: 0.75, absR: 0.35 }, labels: [['Front of hip', 'stretches', 'hipFrontR', 0], ['Front thigh', 'stretches', 'quadsR', 2]] },
  'Butterfly stretch': { hold: 2.6, yaw: 24, pitch: 22, mid: [0, 42, 12], half: 64,
    pose: (t) => ({ pelvis: [0, 12, 0], hips: [4 * t, 0, 0], chest: [4 + 8 * t, 0, 0], head: [0, 0, 0], arms: both((s) => ({ hand: [6 * s, 14, 40], pole: [s, -0.1, -0.5], curl: 0.7, thumb: [0, 1, 0] })), feet: both((s) => ({ at: [3.5 * s, 8, 32], pole: [s, 0.95 - 0.9 * t, 0.1], dir: [0, 0.05, 1], up: [s, 0.35, 0] })) }),
    props: () => [floor(-58, -30, 58, 62)], heat: { thighIn: 1, hipFront: 0.35 }, labels: [['Inner thighs', 'stretch', 'thighInR', 2]] },
  'Frog stretch': { hold: 2.6, yaw: 160, pitch: 12, mid: [0, 30, 10], half: 66,
    pose: (t) => ({ pelvis: [0, 34 - 6 * t, 8 - 20 * t], hips: [82, 0, 0], chest: [88, 0, 0], head: [70, 0, 0], arms: both((s) => ({ hand: [15 * s, 7, 84], pole: [s, -0.6, -0.5], wrist: [0, -0.02, 1], thumb: [-s, 0, 0], curl: 0.05 })), feet: both((s) => ({ at: [40 * s, 6, -36], pole: [s, -0.75, 0.75], dir: [s, -0.05, -0.3], up: [0.2 * s, 0.1, -1] })) }),
    props: () => [floor(-66, -62, 66, 104)], heat: { thighIn: 1, glutes: 0.4 }, labels: [['Inner thighs', 'stretch', 'thighInL', 0]] },
  'All-fours hip circles': { loop: 4.5, yaw: 122, pitch: 14, mid: [2, 40, 8], half: 74,
    pose: (t) => { const a = t * 2 * Math.PI, k = (1 - Math.cos(a)) / 2; return { pelvis: [0, 47, 0], hips: [74, 0, 0], chest: [76, 0, 0], head: [66, 0, 0], arms: both((s) => ({ hand: [17 * s, 8, 50], pole: [0.3 * s, 0, -1], wrist: [0, -0.12, 1], thumb: [-s, 0, 0], curl: 0.05 })), feet: [{ th: [0.1 + 0.85 * k, -0.92 + 0.72 * k, 0.12 + 0.6 * Math.sin(a)], sh: [0.1, -0.1, -1], front: [0.2, -0.6, 0.8], dir: [0, -0.5, -1], up: [0, -1, 0.4] }, { at: [-9, 6, -41], pole: [0, -1, 0.3], ...KNEEL }] }; },
    props: () => [floor(-44, -66, 60, 84)], heat: { hipSideL: 0.85, glutesL: 0.65, hipFrontL: 0.6 }, labels: [['Hip joint', 'moves all the way round', 'hipSideL', 0]] },
  'Front leg swings': { go: 0.75, hold: 0, rest: 0, yaw: -66, pitch: 6, mid: [0, 88, 4], half: 98,
    pose: (t) => { const a = -0.42 + 1.25 * t, k = a - 0.35 * (1 - t); return { pelvis: [0, 90, 0], hips: [6 - 10 * t, 0, 0], chest: [2, 0, 0], head: [0, 0, 0], arms: [{ hand: [44, 112, 18], pole: [0.5, -1, -0.4], curl: 0.8, thumb: [0, 1, 0] }, HIP.R], feet: [{ at: [8, 8, 0] }, { th: [-0.06, -Math.cos(a), Math.sin(a)], sh: [-0.04, -Math.cos(k), Math.sin(k)], front: [0, Math.sin(a), Math.cos(a)] }] }; },
    props: () => [post(48, 19), floor(-40, -56, 62, 70)], heat: { hipFrontR: 0.7, hamstringsR: 0.6, glutesR: 0.55, hipSideR: 0.45 }, labels: [['Hip joint', 'loosens', 'hipSideR', 0]] },
  'Clamshells': { hold: 1.2, yaw: 24, pitch: 26, mid: [-10, 20, 10], half: 88,
    pose: (t) => ({ pelvis: [0, 14, 0], hips: [0, 0, 90], chest: [0, 0, 84], head: [0, 0, 90], arms: [{ hand: [-36, 8, 36], pole: [0.3, 1, 0.4], wrist: [0, -0.1, 1], thumb: [-1, 0, 0], curl: 0.05 }, { u: [-0.3, -0.05, 1], f: [-1, 0.02, 0.05], thumb: [0, 1, 0] }], feet: [{ at: [54, 15, 6], pole: [0, 1.15 * t, 1 - 0.5 * t], dir: [0.6, 0.05, 0.9], up: [-0.4, 0.9, 0] }, { at: [54, 6, 6], pole: [0, 0, 1], dir: [0.6, 0, 0.9], up: [-0.4, 0.9, 0] }] }),
    props: () => [{ box: [[-74, 0, -14], [-50, 9, 14]] }, floor(-84, -34, 84, 62)], heat: { hipSideL: 1, glutesL: 0.85 }, labels: [['Side of hip', 'lifts the knee', 'hipSideL', 1]] },
  'Banded side steps': { go: 0.9, hold: 0.4, rest: 0.4, yaw: 18, pitch: 8, mid: [8, 84, 0], half: 96,
    pose: (t) => ({ pelvis: [12 * t, 80, -8], hips: [16, 0, 0], chest: [14, 0, 0], head: [4, 0, 0], arms: [{ u: [0.72, -0.72, -0.2], f: [-0.72, -0.62, 0.34], thumb: [0, 0, -1] }, HIP.R], feet: [{ at: [13 + 24 * t, 8 + 7 * Math.sin(Math.PI * t), 0], pole: [0.15, 0, 1] }, { at: [-13, 8, 0], pole: [-0.15, 0, 1] }] }),
    props: (B) => [...[7.5, -6.5].map((z) => { const l = B.go('femur', [10, 57, z]), r = B.go('femur', [-10, 57, z]); return { rope: [V.add(r, [-4, 0, 0]), V.mix(l, r, 0.5), V.add(l, [4, 0, 0])], r: 1.7 }; }), floor(-50, -44, 70, 50)], heat: { hipSide: 1, glutes: 0.7, quads: 0.45 }, labels: [['Side of hip', 'pushes outward', 'hipSideL', 1]] },
});
