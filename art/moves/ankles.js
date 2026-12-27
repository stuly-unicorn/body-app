// The 10 ankle and foot moves. t goes from 0 (start) to 1 (end). arms and feet: [their left, their right]. Heat is an estimate from anatomy.
import { MOVING, HIP, mid, lie, post, chair, floor, REST, both } from './poses.js';
const SIT = { pelvis: [0, 51, 0], hips: [2, 0, 0], chest: [4, 0, 0], head: [10, 0, 0] };
const LETTERS = [[-1, -1], [0, 1], [1, -1], [0.5, 0], [-0.5, 0], [-1, -1], [-1, 1], [0.7, 0.6], [-1, 0.1], [0.9, -0.5], [-1, -1], [1, -0.7], [0, -1], [-1, 0], [0, 1], [1, 0.7], [-1, -1]];
const kick = (x, y) => ({ ...SIT, arms: REST(), feet: [{ at: [10, 8, 40] }, { th: [-0.06, 0.12, 1], sh: [-0.02, -0.42, 1], front: [0, 1, 0.4], dir: [0.5 * x, 0.75 + 0.45 * y, 0.62 - 0.35 * y], up: [0, 0.4, -1] }] });
Object.assign(MOVING, {
  'Toe pull stretch': { near: true, hold: 2.6, yaw: 52, pitch: 20, mid: [2, 58, 18], half: 66,
    pose: (t) => ({ ...SIT, chest: [16, 0, 0], head: [28, 0, 0], arms: [{ hand: [19 - 7 * t, 60 + 3 * t, 53], pole: [1, -0.3, 0], curl: 1, thumb: [-0.5, 1, 0] }, { hand: [2, 64, 36], pole: [-1, -0.2, 0.2], curl: 0.7, thumb: [1, 0, 0.3] }], feet: [{ at: [11, 8, 42], pole: [0, 0.2, 1] }, { at: [16, 58, 36], pole: [-1, 0.05, 0.5], dir: [0.15 - 0.6 * t, 0.1 + 0.15 * t, 1], up: [-1, 0.25, -0.2] }] }),
    props: () => [chair, floor(-50, -34, 50, 70)], heat: { soleR: 1, footR: 0.7, calvesR: 0.45 }, labels: [['Sole of the foot', 'stretches', 'soleR', 3]] },
  'Seated towel stretch': { hold: 2.6, yaw: -58, pitch: 16, mid: [0, 38, 38], half: 72,
    pose: (t) => ({ pelvis: [0, 12, 0], hips: [0, 0, 0], chest: [4 - 6 * t, 0, 0], head: [4, 0, 0], arms: both((s) => ({ hand: [-9 + 7 * s, 34, 46 - 8 * t], pole: [s, -0.4, -0.5], curl: 0.95, thumb: [0, 1, 0] })), feet: [{ at: [2, 8, 36], pole: [1, 0.12, 0.1], dir: [-0.5, 0.05, 1], up: [0.8, 0.6, 0] }, { th: [-0.04, -0.04, 1], front: [0, 1, 0], dir: [0, 1, 0.55 - 0.8 * t], up: [0, 0.4 - 0.6 * t, -1] }] }),
    props: (B) => [...both((s) => ({ rope: [lie(B, s), B.go('foot', [-9 + 5 * s, 3, 11]), B.go('foot', [-9, 0, 11])], r: 1.3 })), floor(-40, -30, 58, 112)], heat: { calvesR: 1, soleR: 0.5, hamstringsR: 0.45 }, labels: [['Calf', 'stretches', 'calvesR', 2]] },
  'Top-of-foot stretch': { near: true, hold: 2.6, yaw: -62, pitch: 8, mid: [0, 54, -4], half: 64,
    pose: (t) => ({ pelvis: [0, 87 - 2 * t, 2], hips: [2, 0, 0], arms: [{ hand: [42, 108, 20], pole: [0.6, -1, -0.4], curl: 0.8, thumb: [0, 1, 0] }, HIP.R], feet: [{ at: [8, 8, 4] }, { at: [-10, 16 - 4 * t, -26 + 8 * t], pole: [0, 0.1, 1], dir: [0, -0.9 + 0.35 * t, -0.35 - 0.5 * t], up: [0, -0.4 - 0.5 * t, 0.9] }] }),
    props: () => [post(48, 20), floor(-40, -56, 62, 50)], heat: { shinR: 1, footR: 0.7 }, labels: [['Front of ankle', 'stretches', 'shinR', 0], ['Top of the foot', 'stretches', 'footR', 2]] },
});
