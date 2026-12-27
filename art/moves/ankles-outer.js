// The 20 ankle moves by injury level, in the order of levels.mjs. t goes from 0 (start) to 1 (end). arms and feet: [their left, their right]. Heat is an estimate from anatomy.
// The right ankle works, seen from its outer side, because the outer shin muscles (outer) are what these moves are about.
import { V } from './geometry.js';
import { MOVING, mid, lie, post, chair, floor, REST, both, easy } from './poses.js';
const A_SIT = { pelvis: [0, 51, 0], hips: [2, 0, 0], chest: [4, 0, 0], head: [10, 0, 0] }, A_deg = Math.PI / 180, A_wave = (t, k = 1) => Math.sin(t * k * 2 * Math.PI);
// a foot at the end of a shin: sh = where the shin points, fw = where the toes point at a right angle. point: toes away from the knee. roll: + sole turns out, - sole turns in. out: toes turn out
const A_foot = (sh, fw, side, point, roll = 0, out = 0) => {
  const cs = (a) => [Math.cos(a * A_deg), Math.sin(a * A_deg)], mix = (a, b, [c, s]) => V.unit(V.add(a.map((v) => v * c), b, s)), s = V.unit(sh), f = V.unit(V.add(fw, s, -V.dot(fw, s)));
  let dir = mix(f, s, cs(point)), up = mix(s.map((v) => -v), f, cs(point)); const x = V.unit(V.cross(up, dir)).map((v) => v * side); dir = mix(dir, x, cs(out)); const x2 = V.unit(V.cross(up, dir)).map((v) => v * side); up = mix(up, x2, cs(-roll)); return { dir, up };
};
// sitting with the right foot in the air
const A_air = (point, roll, out) => ({ ...A_SIT, arms: REST(), feet: [{ at: [10, 8, 40] }, { th: [-0.06, 0.12, 1], sh: [-0.02, -0.42, 1], front: [0, 1, 0.4], ...A_foot([-0.02, -0.42, 1], [0, 1, 0.42], -1, point, roll, out) }] });
// a foot on the floor (y: height of what it stands on) whose heel lifts by a degrees; the ball of the foot stays where it is
const A_ball = (x, z, a, out = 0, y = 0) => { const d = [Math.sin(out * A_deg), 0, Math.cos(out * A_deg)], c = Math.cos(a * A_deg), s = Math.sin(a * A_deg), dir = [d[0] * c, -s, d[2] * c], up = [d[0] * s, c, d[2] * s]; return { at: V.add(V.add([x + 12 * d[0], y + 1, z + 12 * d[2]], dir, -12), up, 7), dir, up }; };
// the foot is one stiff bone, so while a heel is up this bends the toes back until they lie flat
const A_toes = (B, sides = 'LR') => { const go = B.go; B.go = (bone, q) => { const k = q[0] < 0 ? 'R' : 'L'; if (bone !== 'foot' || q[2] <= 11 || !sides.includes(k)) return go(bone, q); const a = Math.asin(Math.max(0, Math.min(1, -B['foot' + k].R[2][1]))), y = q[1] - 1, z = q[2] - 11; return go(bone, [q[0], 1 + y * Math.cos(a) + z * Math.sin(a), 11 + z * Math.cos(a) - y * Math.sin(a)]); }; return []; };
// smooth way through moments [time, value]; it rests at every top and bottom
const A_keys = (u, K) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const sl = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), tan = (j) => j === 0 || j === K.length - 1 || sl(j - 1) * sl(j) <= 0 ? 0 : 2 * sl(j - 1) * sl(j) / (sl(j - 1) + sl(j)), [a, b] = [K[i], K[i + 1]], d = b[0] - a[0], x = Math.max(0, Math.min(1, (u - a[0]) / d)), x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * a[1] + (x3 - 2 * x2 + x) * d * tan(i) + (3 * x2 - 2 * x3) * b[1] + (x3 - x2) * d * tan(i + 1); };
const A_LETTERS = [[-1, -1], [0, 1], [1, -1], [0.5, 0], [-0.5, 0], [-1, -1], [-1, 1], [0.7, 0.6], [-1, 0.1], [0.9, -0.5], [-1, -1], [1, -0.7], [0, -1], [-1, 0], [0, 1], [1, 0.7], [-1, -1]];
const A_sway = (w) => [{ u: [0.75, -0.7 + 0.3 * w, 0.1], f: [0.8, -0.35 + 0.4 * w, 0.4] }, { u: [-0.75, -0.7 - 0.3 * w, 0.1], f: [-0.8, -0.35 - 0.4 * w, 0.4] }];
const A_rail = { box: [[-34, 0, 37], [34, 92, 45]] }, A_onRail = (s) => ({ hand: [15 * s, 97, 35], pole: [s, -0.6, -0.5], curl: 0.6, wrist: [0, -0.15, 1], thumb: [-s, 0, 0] });
Object.assign(MOVING, {
  // very injured
  'Ankle pumps': { kind: 'M', near: true, loop: 4, yaw: -62, pitch: 12, mid: [0, 48, 46], half: 54,
    pose: (t) => A_air(16 + 28 * Math.cos(t * 2 * Math.PI), 0, 0),
    props: () => [chair, floor(-44, -34, 44, 100)], heat: { shinR: 0.55, calvesR: 0.5, outerR: 0.35 }, labels: [['Shin', 'pulls the toes up', 'shinR', 0], ['Calf', 'points the toes', 'calvesR', 2]] },
  'Ankle alphabet': { kind: 'M', near: true, loop: 14, yaw: -62, pitch: 12, mid: [0, 48, 46], half: 54,
    pose: (t) => { const x = t * (A_LETTERS.length - 1), i = Math.min(A_LETTERS.length - 2, Math.floor(x)), f = x - i, [a, b] = [A_LETTERS[i], A_LETTERS[i + 1]], e = f * f * (3 - 2 * f), h = a[0] + (b[0] - a[0]) * e, v = a[1] + (b[1] - a[1]) * e; return A_air(16 - 16 * v, -10 * h, -14 * h); },
    props: () => [chair, floor(-44, -34, 44, 100)], heat: { outerR: 0.55, shinR: 0.5, calvesR: 0.45 }, labels: [['Outer shin', 'draws the letters', 'outerR', 0], ['Shin', 'draws the letters', 'shinR', 0]] },
  'Seated heel raises': { kind: 'T', near: true, go: 1.6, hold: 0.6, yaw: -62, pitch: 10, mid: [0, 36, 34], half: 50,
    pose: (t) => ({ ...A_SIT, arms: REST(), feet: both((s) => ({ ...A_ball(10 * s, 38, 32 * t), pole: [0, 0.2, 1] })) }),
    props: (B) => [...A_toes(B), chair, floor(-44, -34, 44, 78)], heat: { calves: 0.6, outer: 0.45, foot: 0.3 }, labels: [['Calf', 'lifts the heels', 'calvesR', 2], ['Outer shin', 'helps a little', 'outerR', 0]] },
  'Outward wall press': { kind: 'T', near: true, go: 1.4, hold: 2.2, rest: 0.9, yaw: -46, pitch: 32, mid: [-6, 32, 34], half: 48,
    pose: () => ({ ...A_SIT, arms: REST(), feet: [{ at: [10, 8, 40], pole: [0, 0.2, 1] }, { at: [-12, 8, 40], pole: [0, 0.2, 1], dir: [0, 0, 1] }] }),
    props: () => [chair, floor(-44, -34, 44, 78), { box: [[-24, 0, 16], [-17.6, 7, 78]] }], heat: { outerR: 0.6, footR: 0.3, calvesR: 0.25 }, labels: [['Outer shin', 'presses outward', 'outerR', 0]] },
  'Heel-to-toe stand': { kind: 'T', near: true, loop: 5, yaw: -68, pitch: 8, mid: [0, 58, 2], half: 68,
    pose: (t) => { const w = A_wave(t); return { pelvis: [0.9 * w, 88, 1], hips: [2, 0, w], chest: [2, 0, -1.5 * w], head: [0, 0, 0], arms: [{ hand: [40, 104, 12], pole: [0.5, -1, -0.4], curl: 0.7, thumb: [0, 1, 0] }, { u: [-0.6, -0.8 - 0.05 * w, 0.1], f: [-0.6, -0.5 - 0.08 * w, 0.4] }], feet: [{ at: [0, 8, -14], dir: [0, 0, 1] }, { at: [0, 8, 14], dir: [0, 0, 1] }] }; },
    props: () => [post(46, 12), floor(-40, -44, 60, 56)], heat: { outer: 0.6, shin: 0.5, calves: 0.45, foot: 0.4 }, labels: [['Outer shin', 'stops the wobble', 'outerR', 0], ['Shin', 'keeps you steady', 'shinR', 0]] },
  // weak
  'Banded outward turns': { kind: 'T', near: true, go: 1.5, hold: 0.7, yaw: -48, pitch: 26, mid: [0, 22, 62], half: 46,
    pose: (t) => ({ pelvis: [0, 12, 0], hips: [-12, 0, 0], chest: [-14, 0, 0], head: [6, 0, 0], arms: both((s) => ({ hand: [24 * s, 8, -32], pole: [0.4 * s, 0.2, -1], wrist: [0.4 * s, -0.15, -1], thumb: [-s, 0, 0], curl: 0.05 })), feet: both((s) => { const sh = [0.02 * s, -0.04, 1]; return { th: sh, front: [0, 1, 0], ...A_foot(sh, [0, 1, 0], s, 12, s < 0 ? -6 + 32 * t : 0, s < 0 ? -4 + 32 * t : 0) }; }) }),
    props: (B) => { const f = (s, y) => B.go('foot', [13.6 * s, y, 8.6]); return [{ rope: [f(-1, -1.4), f(1, -1.4)], r: 1.3 }, { rope: [f(-1, 6), f(1, 6)], r: 1.3 }, ...both((s) => ({ rope: [f(s, 6), B.go('foot', [14.8 * s, 2.3, 8.6]), f(s, -1.4)], r: 1.3 })), floor(-44, -44, 44, 112)]; }, heat: { outerR: 1, shinR: 0.4, footR: 0.45 }, labels: [['Outer shin', 'turns the foot out', 'outerR', 0]] },
  'Side-lying foot lifts': { kind: 'T', go: 1.6, hold: 0.7, yaw: -58, pitch: 28, mid: [-8, 36, 4], half: 64,
    pose: (t) => ({ pelvis: [0, 41, 0], hips: [0, 0, -90], chest: [0, 0, -74], head: [0, 0, -84], arms: [{ u: [0.3, 0.02, 1], f: [1, 0.02, 0.05], thumb: [0, 1, 0] }, { hand: [36, 32, 36], pole: [-0.3, 1, 0.4], wrist: [0, -0.1, 1], thumb: [1, 0, 0], curl: 0.05 }],
      feet: [{ th: [-0.45, -0.02, 0.9], sh: [-0.8, 0, -0.6], front: [-0.8, 0, 0.6], dir: [-0.6, 0, 0.8], up: [0.8, 0, 0.6] }, { th: [-1, -0.23, 0], front: [0, 0, 1], ...A_foot([-1, -0.23, 0], [0, 0, 1], -1, 12, -14 + 44 * t, 0) }] }),
    props: () => [{ box: [[-73, 0, -20], [80, 24, 50]] }, { box: [[60, 24, -14], [80, 34, 12]] }, floor(-104, -34, 92, 62)], heat: { outerR: 1, footR: 0.45, shinR: 0.35 }, labels: [['Outer shin', 'lifts the outer edge', 'outerR', 0]] },
  'Two-leg heel raises': { kind: 'T', near: true, go: 1.6, hold: 0.7, yaw: -64, pitch: 8, mid: [0, 56, 10], half: 66,
    pose: (t) => { const f = both((s) => A_ball(9 * s, 0, 36 * t)), d = f[0].at; return { pelvis: [0, 82 + d[1], d[2]], hips: [2, 0, 0], chest: [2, 0, 0], head: [2, 0, 0], arms: both(A_onRail), feet: f }; },
    props: (B) => [...A_toes(B), A_rail, floor(-44, -36, 44, 62)], heat: { calves: 1, outer: 0.8, foot: 0.45 }, labels: [['Calf', 'lifts the heels', 'calvesR', 2], ['Outer shin', 'stops the tipping', 'outerR', 0]] },
  'One-leg balance': { kind: 'T', loop: 4.5, yaw: -50, pitch: 6, mid: [2, 86, 4], half: 94,
    pose: (t) => { const w = A_wave(t) / 2; return { pelvis: [-8 + 2 * w, 90, 0], hips: [0, 0, 2 * w], chest: [2, 0, -6 * w], head: [0, 0, 0], arms: A_sway(w), feet: [{ th: [0.05, -0.35, 0.95], sh: [0, -1, -0.12] }, { at: [-9, 8, 0], dir: [-0.08, 0, 1] }] }; },
    props: () => [post(66, -8), floor(-56, -44, 78, 56)], heat: { outerR: 0.95, shinR: 0.7, footR: 0.6, hipSideR: 0.5 }, labels: [['Outer shin', 'keeps you steady', 'outerR', 0], ['Shin', 'helps to steady', 'shinR', 0], ['Side of hip', 'keeps you level', 'hipSideR', 0], ['Foot', 'grips the floor', 'footR', 0]] },
  'Knee-to-wall rocks': { kind: 'M', near: true, hold: 0.7, yaw: -78, pitch: 6, mid: [0, 54, 8], half: 68,
    pose: (t) => ({ pelvis: [0, 76 - 10 * t, 2 + 13 * t], hips: [8, 0, 0], chest: [8, 0, 0], head: [2, 0, 0], arms: both((s) => ({ hand: [17 * s, 112 - 6 * t, 50], pole: [s, -0.8, -0.2], wrist: [0, 1, 0.1], thumb: [-s, 0, 0], curl: 0.05 })), feet: [A_ball(9, -46, 30), { at: [-9, 8, 28], pole: [0, 0, 1], dir: [0, 0, 1] }] }),
    props: (B) => [...A_toes(B, 'L'), { box: [[-24, 0, 53], [44, 150, 59]] }, floor(-44, -60, 44, 59)], heat: { calvesR: 0.95, outerR: 0.5, shinR: 0.35 }, labels: [['Calf', 'stretches', 'calvesR', 2], ['Outer shin', 'keeps the foot flat', 'outerR', 0]] },
  // a bit tight
  'Towel outer ankle stretch': { kind: 'S', near: true, hold: 2.6, yaw: -58, pitch: 18, mid: [0, 36, 42], half: 66,
    pose: (t) => ({ pelvis: [0, 12, 0], hips: [0, 0, 0], chest: [4 - 6 * t, 0, 0], head: [4, 0, 0], arms: both((s) => ({ hand: [-7 + 8 * s, 34 + (s > 0 ? 3 * t : 0), 46 - (s > 0 ? 11 : 5) * t], pole: [s, -0.4, -0.5], curl: 0.95, thumb: [0, 1, 0] })), feet: [{ at: [2, 8, 36], pole: [1, 0.12, 0.1], dir: [-0.5, 0.05, 1], up: [0.8, 0.6, 0] }, { th: [-0.04, -0.04, 1], front: [0, 1, 0], ...A_foot([-0.04, -0.04, 1], [0, 1, 0], -1, 22 - 18 * t, -34 * t, -12 * t) }] }),
    props: (B) => [...both((s) => ({ rope: [lie(B, s), B.go('foot', [-9 + 4.6 * s, 1.5, 11]), B.go('foot', [-9, -0.6, 11])], r: 1.3 })), floor(-40, -30, 58, 112)], heat: { outerR: 1, calvesR: 0.5, footR: 0.4 }, labels: [['Outer shin', 'stretches', 'outerR', 0], ['Calf', 'stretches a little', 'calvesR', 2]] },
  'Sole-in holds': { kind: 'S', near: true, go: 1.8, hold: 2.4, yaw: -58, pitch: 12, mid: [0, 48, 46], half: 54,
    pose: (t) => A_air(16 + 6 * t, -40 * t, -16 * t),
    props: () => [chair, floor(-44, -34, 44, 100)], heat: { outerR: 0.95, footR: 0.5, shinR: 0.35 }, labels: [['Outer shin', 'stretches', 'outerR', 0], ['Foot', 'stretches outside', 'footR', 0]] },
  'Wall calf stretch': { kind: 'S', hold: 2.6, yaw: -72, pitch: 6, mid: [0, 88, 0], half: 92,
    pose: (t) => { const d = 24 + 13 * t; return { pelvis: [0, 8 + Math.sqrt(82.4 ** 2 - d * d), -42 + d], hips: [4 + 12 * t, 0, 0], chest: [4 + 12 * t, 0, 0], head: [2 + 4 * t, 0, 0], arms: both((s) => ({ hand: [17 * s, 122, 38], pole: [s, -0.8, -0.2], wrist: [0, 1, 0.1], thumb: [-s, 0, 0], curl: 0.05 })), feet: [{ at: [9, 8, 3], pole: [0, 0, 1], dir: [0, 0, 1] }, { at: [-9, 8, -42], pole: [0, 0, 1], dir: [0, 0, 1] }] }; },
    props: () => [{ box: [[-24, 0, 41], [44, 166, 47]] }, floor(-44, -62, 44, 47)], heat: { calvesR: 1, outerR: 0.5, hamstringsR: 0.35 }, labels: [['Calf', 'stretches', 'calvesR', 2], ['Outer shin', 'stretches a little', 'outerR', 0]] },
  'Foot wipers': { kind: 'M', near: true, go: 1.1, hold: 0.2, rest: 0.2, yaw: -44, pitch: 26, mid: [0, 32, 34], half: 50,
    pose: (t) => ({ ...A_SIT, arms: REST(), feet: both((s) => { const a = (-22 + 60 * t) * A_deg, d = [Math.sin(a) * s, 0, Math.cos(a)]; return { at: [11 * s + 5 * d[0], 8.5, 35 + 5 * d[2]], pole: [0, 0.2, 1], dir: [d[0], 0.1, d[2]], up: [-(0.16 * t - 0.04) * s - 0.1 * d[0], 1, -0.1 * d[2]] }; }) }),
    props: () => [chair, floor(-44, -34, 44, 74)], heat: { outer: 0.85, shin: 0.5, calves: 0.35 }, labels: [['Outer shin', 'turns the feet out', 'outerR', 0], ['Shin', 'turns them back in', 'shinR', 0]] },
  'Ankle circles': { kind: 'M', near: true, loop: 3.6, yaw: -62, pitch: 12, mid: [0, 48, 46], half: 54,
    pose: (t) => { const a = t * 2 * Math.PI; return A_air(16 - 28 * Math.cos(a), 24 * Math.sin(a), 22 * Math.sin(a)); },
    props: () => [chair, floor(-44, -34, 44, 100)], heat: { outerR: 0.75, shinR: 0.65, calvesR: 0.55 }, labels: [['Outer shin', 'turns the foot out', 'outerR', 0], ['Shin', 'pulls the foot up', 'shinR', 0], ['Calf', 'points the foot', 'calvesR', 2]] },
  // good
  'One-leg heel raises': { kind: 'T', near: true, loop: 5.6, yaw: -64, pitch: 8, mid: [-2, 56, 6], half: 66,
    pose: (t) => { const k = t < 0.22 ? easy(t / 0.22) : t < 0.32 ? 1 : t < 0.86 ? 1 - easy((t - 0.32) / 0.54) : 0, f = A_ball(-9, 0, 38 * k), d = f.at; return { pelvis: [-7, 82 + d[1], d[2]], hips: [2, 0, 0], chest: [2, 0, 0], head: [2, 0, 0], arms: both((s) => ({ ...A_onRail(s), hand: [15 * s - 5, 97, 35] })), feet: [{ th: [0.03, -1, 0.08], sh: [0, -0.62, -0.78] }, f] }; },
    props: (B) => [...A_toes(B, 'R'), A_rail, floor(-44, -46, 44, 62)], heat: { calvesR: 1, outerR: 0.9, footR: 0.5 }, labels: [['Calf', 'lifts all your weight', 'calvesR', 2], ['Outer shin', 'guides the ankle', 'outerR', 0]] },
  'Star reaches': { kind: 'T', loop: 9, yaw: -54, pitch: 10, mid: [6, 80, 0], half: 92,
    pose: (t) => { const i = Math.min(2, Math.floor(t * 3)), u = t * 3 - i, e = A_keys(u, [[0, 0], [0.12, 0], [0.45, 1], [0.6, 1], [0.92, 0], [1, 0]]), home = { at: [7, 15, 4], dir: [0, -0.1, 1], up: [0, 1, 0.1] }, to = [{ at: [-1, 9.5, 42], dir: [0, 0.18, 1], up: [0, 1, -0.18] }, { at: [44, 8.5, 2], dir: [0.12, 0, 1], up: [0, 1, 0] }, A_ball(4, -54, 42)][i], lean = [8, 14, 34][i];
      return { pelvis: V.mix([-8, 90, 0], [[-8, 75, -8], [-12, 75, -8], [-8, 77, -4]][i], e), hips: [lean * e, 0, 0], chest: [2 + lean * e, 0, 0], head: [lean * 0.5 * e, 0, 0], arms: A_sway(0), feet: [{ at: V.mix(home.at, to.at, e), dir: V.mix(home.dir, to.dir, e), up: V.mix(home.up, to.up, e) }, { at: [-9, 8, 0], pole: [-0.05, 0, 1], dir: [-0.08, 0, 1] }] }; },
    props: (B) => [...A_toes(B, 'L'), floor(-52, -66, 66, 66)], heat: { outerR: 1, quadsR: 0.65, hipSideR: 0.6, shinR: 0.5 }, labels: [['Outer shin', 'steadies every reach', 'outerR', 0], ['Front thigh', 'bends and lifts you', 'quadsR', 1], ['Side of hip', 'keeps you level', 'hipSideR', 0], ['Shin', 'helps to steady', 'shinR', 0]] },
  'Cushion balance': { kind: 'T', loop: 3, yaw: -58, pitch: 8, mid: [2, 90, 4], half: 96,
    pose: (t) => { const w = (A_wave(t) + 0.5 * A_wave(t, 2)) / 2; return { pelvis: [-8 + 3 * w, 98, 0], hips: [0, 0, 3 * w], chest: [2, 0, -8 * w], head: [0, 0, 0], arms: A_sway(1.5 * w), feet: [{ th: [0.05, -0.8, 0.6], sh: [0, -0.75, -0.66] }, { at: [-9, 16, 0], dir: [-0.05, 0, 1], up: [0.05 * w, 1, 0] }] }; },
    props: () => [{ box: [[-24, 0, -14], [6, 8, 26]] }, post(66, -8), floor(-56, -44, 78, 56)], heat: { outerR: 1, shinR: 0.75, footR: 0.65, calvesR: 0.5 }, labels: [['Outer shin', 'reacts to each wobble', 'outerR', 0], ['Shin', 'helps to steady', 'shinR', 0], ['Foot', 'grips the cushion', 'footR', 0]] },
  'Slow step-downs': { kind: 'T', loop: 5.8, yaw: -66, pitch: 8, mid: [0, 90, 6], half: 99,
    pose: (t) => { const k = t < 0.52 ? easy(t / 0.52) : t < 0.6 ? 1 : t < 0.86 ? 1 - easy((t - 0.6) / 0.26) : 0; return { pelvis: [-6, 105 - 25 * k, -1 - 8 * k], hips: [3 + 15 * k, 0, 0], chest: [3 + 15 * k, 0, 0], head: [2 + 6 * k, 0, 0], arms: both((s) => ({ u: [0.25 * s, -1, 0.15 + 0.6 * k], f: [-0.05 * s, -0.6 + 0.3 * k, 0.9] })), feet: [{ at: [7, 27 - 18 * k, 27 + 3 * k], pole: [0.05, 0, 1], dir: [0.05, 0.22, 1], up: [0, 1, -0.22] }, { at: [-9, 23, -2], pole: [0, 0, 1], dir: [0, 0, 1] }] }; },
    props: () => [{ box: [[-26, 0, -20], [24, 15, 19]] }, floor(-44, -40, 44, 66)], heat: { quadsR: 0.9, outerR: 0.8, calvesR: 0.6, glutesR: 0.5 }, labels: [['Front thigh', 'lowers you slowly', 'quadsR', 1], ['Outer shin', 'guides the ankle', 'outerR', 0], ['Calf', 'slows the ankle', 'calvesR', 2], ['Glutes', 'help', 'glutesR', 0]] },
  'Side-to-side hops': { kind: 'T', loop: 4.8, yaw: -42, pitch: 10, mid: [0, 92, 4], half: 100,
    pose: (t) => { const back = t >= 0.5, u = t * 2 - (back ? 1 : 0), f = Math.max(0, Math.min(1, (u - 0.28) / 0.18)), side = (back ? -1 : 1) * (1 - 2 * f), lift = 44 * f * (1 - f), a = Math.max(0, A_keys(u, [[0, 0], [0.2, 0], [0.28, 38], [0.37, 26], [0.46, 26], [0.53, 0], [1, 0]])), low = A_keys(u, [[0, 0], [0.18, 1], [0.28, 0], [0.46, 0.12], [0.57, 1], [0.8, 0], [1, 0]]), feet = both((s) => { const q = A_ball(16 * side + 7 * s, 0, a); return { ...q, at: V.add(q.at, [0, lift, 0]), pole: [0.05 * s, 0, 1] }; });
      return { pelvis: [16 * side, feet[0].at[1] + 81 - 15 * low, feet[0].at[2] * 0.7 - 9 * low], hips: [3 + 24 * low, 0, 0], chest: [3 + 26 * low, 0, 0], head: [2 + 10 * low, 0, 0], arms: both((s) => ({ u: [0.45 * s, -1, 0.15 - 0.4 * low + lift * 0.03], f: [0.1 * s, -0.25 + lift * 0.02, 1] })), feet }; },
    props: (B) => [...A_toes(B), { box: [[-1.2, 0, -36], [1.2, 0.5, 48]] }, floor(-46, -40, 46, 52)], heat: { outer: 1, calves: 0.8, quads: 0.6, foot: 0.45 }, labels: [['Outer shin', 'controls the landing', 'outerR', 0], ['Calf', 'pushes off', 'calvesR', 2], ['Front thigh', 'softens landings', 'quadsR', 1]] },
});
