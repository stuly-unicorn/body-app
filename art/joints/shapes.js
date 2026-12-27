// Bones carved from soft shapes, and straps, cords and sheets laid over them. Centimeters. x = away from the middle of the body, y = up, z = forward.
import { V, M, Mesh, spline, tube, sheet } from '../moves/geometry.js';
export const S = { // distance to simple shapes
  ell: (c, r) => (q) => { const a = [(q[0] - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2]], k = Math.hypot(...a); return (k - 1) * Math.min(...r); },
  cap: (a, b, r, r2 = r) => { const d = V.sub(b, a), l = V.dot(d, d); return (q) => { const t = Math.max(0, Math.min(1, V.dot(V.sub(q, a), d) / l)); return Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t, q[2] - a[2] - d[2] * t) - r - (r2 - r) * t; }; },
  chain: (P, r, r2 = r) => S.join(0.3, ...P.slice(1).map((p, i) => S.cap(P[i], p, r + (r2 - r) * i / (P.length - 1), r + (r2 - r) * (i + 1) / (P.length - 1)))),
  plate: (A, B, C, t) => { const n = V.unit(V.cross(V.sub(B, A), V.sub(C, A))), E = [[A, B], [B, C], [C, A]], caps = E.map(([a, b]) => S.cap(a, b, 0)), inn = E.map(([a, b]) => [a, V.cross(n, V.sub(b, a))]); return (q) => (inn.every(([a, m]) => V.dot(V.sub(q, a), m) >= 0) ? Math.abs(V.dot(V.sub(q, A), n)) : Math.min(...caps.map((f) => f(q)))) - t; }, // a flat triangle with thickness
  drum: (c, rx, h, rz, soft = 0.25, waist = 0.08) => (q) => { const y = q[1] - c[1], k = 1 - waist * Math.cos(Math.PI * Math.min(1, Math.abs(y) / h) ), a = (Math.hypot((q[0] - c[0]) / (rx * k), (q[2] - c[2]) / (rz * k)) - 1) * Math.min(rx, rz) + soft, b = Math.abs(y) - h / 2 + soft; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - soft; }, // an oval drum with round edges and a slim middle
  tilt: (c, m, f) => (q) => { const d = V.sub(q, c); return f([V.dot(d, m[0]), V.dot(d, m[1]), V.dot(d, m[2])]); },
  join: (k, ...f) => (q) => f.reduce((d, g) => { const b = g(q), h = Math.max(k - Math.abs(d - b), 0) / k; return Math.min(d, b) - h * h * k / 4; }, 1e3),
  cut: (k, f, g) => (q) => { const a = -f(q), b = g(q), h = Math.max(k - Math.abs(a - b), 0) / k; return -(Math.min(a, b) - h * h * k / 4); },
};
// surface of a shape inside a box, as corners and triangles
export function carve(f, lo, hi, s) {
  const n = [0, 1, 2].map((e) => Math.ceil((hi[e] - lo[e]) / s) + 1), val = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => i + n[0] * (j + n[1] * k), id = new Int32Array(val.length).fill(-1), pos = [], tri = [];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) val[at(i, j, k)] = f([lo[0] + i * s, lo[1] + j * s, lo[2] + k * s]);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => [[a & 1, a >> 1 & 1, a >> 2], [b & 1, b >> 1 & 1, b >> 2]]);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { let c = [0, 0, 0], m = 0; for (const [A, B] of E) { const u = val[at(i + A[0], j + A[1], k + A[2])], v = val[at(i + B[0], j + B[1], k + B[2])]; if (u < 0 === v < 0) continue; const t = u / (u - v); for (let e = 0; e < 3; e++) c[e] += A[e] + (B[e] - A[e]) * t; m++; }
    if (m) { id[at(i, j, k)] = pos.length; pos.push([lo[0] + (i + c[0] / m) * s, lo[1] + (j + c[1] / m) * s, lo[2] + (k + c[2] / m) * s]); } }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const u = val[at(i, j, k)] < 0; for (const [d, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) if (u !== val[at(i + d[0], j + d[1], k + d[2])] < 0) { const q = (x, y) => id[at(i - a[0] * x - b[0] * y, j - a[1] * x - b[1] * y, k - a[2] * x - b[2] * y)]; tri.push(q(0, 0), q(1, 0), q(1, 1), q(0, 0), q(1, 1), q(0, 1)); } }
  const e = 0.06; return { pos, tri, nor: pos.map(([x, y, z]) => V.unit([f([x + e, y, z]) - f([x - e, y, z]), f([x, y + e, z]) - f([x, y - e, z]), f([x, y, z + e]) - f([x, y, z - e])])) };
}
// One vertebra: body, arch, spinous process, two transverse processes and the small joints. c = middle of its body, lean = degrees it tips forward.
// kind: C neck, T chest, L lower back. Returns a bone for the list of a close-up.
export function vertebra(kind, c, lean = 0, size = 1) {
  const [rx, h, rz] = { C: [1.05, 1.35, 0.8], T: [1.5, 2, 1.4], L: [2.3, 2.7, 1.65] }[kind], b = -rz, parts = [S.drum([0, 0, 0], rx, h, rz)], two = (f) => { parts.push(f(1), f(-1)); };
  two((s) => S.cap([s * rx * 0.62, h * 0.14, b * 0.75], [s * rx * 0.7, h * 0.08, b - 0.75], h * 0.17)); // pedicles
  two((s) => S.cap([s * rx * 0.68, h * 0.02, b - 0.8], [0, -h * 0.12, b - 1.55], h * 0.17)); two((s) => S.cap([s * rx * 0.6, -h * 0.24, b - 0.95], [0, -h * 0.34, b - 1.6], h * 0.15)); // the arch
  two((s) => S.cap([s * rx * 0.74, h * 0.5, b - 0.78], [s * rx * 0.68, -h * 0.62, b - 1.05], { C: 0.34, T: 0.3, L: 0.5 }[kind])); // the small joints
  if (kind === 'T') { parts.push(S.chain([[0, -h * 0.2, b - 1.5], [0, -h * 0.55, b - 2.5], [0, -h * 0.95, b - 3.4]], 0.42, 0.32)); two((s) => S.join(0.3, S.cap([s * rx * 0.72, h * 0.08, b - 0.85], [s * (rx + 1.25), h * 0.2, b - 1.75], 0.4, 0.34), S.ell([s * (rx + 1.4), h * 0.2, b - 1.8], [0.5, 0.52, 0.42]))); }
  if (kind === 'L') { parts.push(S.ell([0, -h * 0.2, b - 2.9], [0.36, 0.95, 1.55]), S.ell([0, -h * 0.24, b - 4], [0.5, 0.8, 0.5])); two((s) => S.cap([s * rx * 0.75, h * 0.08, b - 0.7], [s * (rx + 1.9), h * 0.16, b - 1.3], 0.44, 0.3)); }
  if (kind === 'C') { parts.push(S.cap([0, -h * 0.2, b - 1.5], [0, -h * 0.5, b - 2.3], 0.3)); two((s) => S.cap([0, -h * 0.5, b - 2.3], [s * 0.35, -h * 0.62, b - 2.75], 0.26)); two((s) => S.cap([s * rx * 0.75, 0, b * 0.2], [s * (rx + 0.75), -h * 0.12, b * 0.5], 0.34)); two((s) => S.cap([s * rx * 0.72, 0, b - 0.5], [s * (rx + 0.75), -h * 0.12, b * 0.7], 0.32)); two((s) => S.cap([s * rx * 0.86, h * 0.42, -0.1], [s * rx * 0.8, h * 0.55, -0.35], 0.24)); }
  const w = { C: 2.5, T: 3.7, L: 4.9 }[kind], up = { C: 2.4, T: 3.4, L: 3 }[kind], back = { C: 4.4, T: 5.8, L: 6.8 }[kind], r = -lean * Math.PI / 180;
  cast[kind] ??= [S.join(0.4, ...parts), [-w, -up, -back], [w, up * 0.75, rz + 0.9], { C: 0.17, T: 0.24, L: 0.3 }[kind]];
  return placed(cast[kind], c, [[1, 0, 0], [0, Math.cos(r), -Math.sin(r)], [0, Math.sin(r), Math.cos(r)]], size);
}
const cast = {}; // every vertebra of one kind is a copy of the same carving
// A copy of a carved bone somewhere else: moved to c, turned by the three columns m, made larger by size.
export const placed = (bone, c, m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], size = 1) => Object.assign([...bone], { from: bone, place: { c, m, size } });
// The cushion between two vertebrae, for { solid: [...] }.
export function disc(kind, c, size = 1) { const [rx, h, rz] = { C: [1.02, 0.55, 0.82], T: [1.46, 0.6, 1.38], L: [2.3, 1.1, 1.68] }[kind]; cast['disc' + kind] ??= [S.drum([0, 0, 0], rx, h, rz, 0.2, -0.05), [-rx - 0.5, -h - 0.3, -rz - 0.5], [rx + 0.5, h + 0.3, rz + 0.5], 0.2]; return placed(cast['disc' + kind], c, undefined, size); }
// One rib as a flat, bent bar: from the spine (degrees 0) round the side (90) to the front (180). o: { x, y, z } its middle at the back, wide, deep, drop = how far it sinks, from, to.
export function rib({ x, y, z, wide, deep, drop, from = 12, to = 150, side = 1, w = 0.62, h = 0.28 }) {
  const at = (d, k = 1) => { const a = d * Math.PI / 180; return [x + side * wide * Math.sin(a) * k, y - drop * (1 - Math.cos(a)) / 2, z - deep * Math.cos(a) * k]; }, D = Array.from({ length: 9 }, (_, i) => from + (to - from) * i / 8);
  return { tubes: [D.map((d) => at(d))], normals: [D.map((d) => V.unit(V.sub(at(d, 1.1), at(d))))], w, h, long: 26, at };
}
export const P3 = (s) => s.split('/').map((q) => q.trim().split(' ').map(Number));
// JOINT[id] = { bones: [[shape, lo, hi, step] or { tubes, normals, w, h }], soft: { key: { name, latin, at, lig, ...form } }, views }
//   form: { lines, w, h, n, taper } cords, { lines, sheet, h, n } one wide sheet, or { solid: [shape, lo, hi, step] } carved like a bone
//   a bone may have a name too: { key, solid } or { key, tubes }. A side can leave parts out: views[side].off = [keys], so what lies below shows
const carved = new WeakMap(); let shared = null; // the corners of the close-up on screen. Only one is kept
export function build(J, tint, off = []) { // tint: { key: 0..1 }, everything else stays paper
  const without = off.join(), m = shared ??= new Mesh(1 << 20); if (m.joint !== J || m.without !== without) { m.i = []; m.joint = J; m.without = without; } m.start(); J.spots = {}; let id = 1;
  const solid = (o, bone, heat) => { const key = bone.from ?? bone, b = carved.get(key) ?? carve(key[0], key[1], key[2], key[3] ?? 0.4), spot = bone.place, at = m.n; carved.set(key, b); b.pos.forEach((q, i) => m.corner(spot ? V.add(spot.c, M.mul(spot.m, q), spot.size) : q, spot ? M.mul(spot.m, b.nor[i]) : b.nor[i], id, 0, heat, 0)); if (m.first) for (const t of b.tri) m.new.push(at + t); };
  for (const b of J.bones) { const o = Array.isArray(b) ? { solid: b } : b; if (o.key && off.includes(o.key)) continue; if (o.solid) solid(o, o.solid, -1); else o.tubes.forEach((l, k) => tube(m, l, o.normals[k], o.w, o.h, o.end ?? 0.9, id, 0, -1, 0, o.long ?? 18, true, o.taper)); id++; }
  for (const [key, o] of Object.entries(J.soft)) { if (off.includes(key)) continue; const h = tint[key] ? 1 : o.lig ? 0.2 : 0.1, L = (o.lines ?? []).map((l) => (typeof l === 'string' ? P3(l) : l)), before = m.n;
    if (o.solid) for (const b of Array.isArray(o.solid[0]) ? o.solid : [o.solid]) solid(o, b, h);
    else if (o.sheet) sheet(m, L, { sheet: o.sheet, h: o.h, end: o.end ?? 0.4, split: o.split, bands: o.bands, id, face: o.n }, L.map(() => h));
    else L.forEach((l, k) => { const N = l.map((_, i) => (Array.isArray(o.n[0]) ? o.n[Math.min(i, o.n.length - 1)] : o.n)); tube(m, l, N, o.w, o.h, o.end ?? 0.7, id, k + 1, h, o.lig ? 2.2 : 1.6, 18, true, o.taper); });
    for (let i = before; i < m.n; i++) m.v[i * 10 + 8] = h; // one even color, without a hot middle
    J.spots[key] = o.at ?? spline(L[L.length >> 1], o.t ?? 0.5); id++; }
  m.end(); return m;
}
