// things that all moves use
import { V } from './geometry.js';
export const MOVING = {};
export const DOWN = { L: { u: [0.14, -1, 0], f: [0.05, -1, 0.16] }, R: { u: [-0.14, -1, 0], f: [-0.05, -1, 0.16] } };
export const HIP = { R: { u: [-0.72, -0.72, -0.2], f: [0.72, -0.62, 0.34], thumb: [0, 0, -1] } };
export const mid = V.mix, swing = (a, b, t) => V.unit(V.mix(V.unit(a), V.unit(b), t));
export const lie = (B, side, q) => B.go('hand', [18 * side, 77, 0].map((v, i) => v + (q?.[i] ?? 0)));
export const post = (x, z) => ({ box: [[x - 3, 0, z - 3], [x + 3, 182, z + 3]] }), pulley = (x, y, z) => ({ box: [[x - 5, y - 5, z - 5], [x + 5, y + 5, z + 5]] });
export const chair = { box: [[-22, 0, -24], [22, 40, 14]] }, floor = (x1, z1, x2, z2) => ({ box: [[x1, -2, z1], [x2, 0, z2]] });
export const REST = (y = 0) => [{ u: [0.2, -1, 0.35], f: [-0.1, -0.35 + y, 1], curl: 0.3 }, { u: [-0.2, -1, 0.35], f: [0.1, -0.35 + y, 1], curl: 0.3 }];
export const both = (f) => [1, -1].map(f), KNEEL = { dir: [0, -0.12, -1], up: [0, -1, -0.1] };
export const easy = (x) => x * x * (3 - 2 * x);
