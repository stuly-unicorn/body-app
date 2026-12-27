// Bones carved from soft shapes, and straps, cords and sheets laid over them. Centimeters. x = away from the middle of the body, y = up, z = forward.
import { V, Mesh, spline, tube, sheet } from '../moves/geometry.js';
export const S = { // distance to simple shapes
  ell: (c, r) => (q) => { const a = [(q[0] - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2]], k = Math.hypot(...a); return (k - 1) * Math.min(...r); },
  cap: (a, b, r, r2 = r) => { const d = V.sub(b, a), l = V.dot(d, d); return (q) => { const t = Math.max(0, Math.min(1, V.dot(V.sub(q, a), d) / l)); return Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t, q[2] - a[2] - d[2] * t) - r - (r2 - r) * t; }; },
  chain: (P, r, r2 = r) => S.join(0.3, ...P.slice(1).map((p, i) => S.cap(P[i], p, r + (r2 - r) * i / (P.length - 1), r + (r2 - r) * (i + 1) / (P.length - 1)))),
  plate: (A, B, C, t) => { const n = V.unit(V.cross(V.sub(B, A), V.sub(C, A))), E = [[A, B], [B, C], [C, A]], caps = E.map(([a, b]) => S.cap(a, b, 0)), inn = E.map(([a, b]) => [a, V.cross(n, V.sub(b, a))]); return (q) => (inn.every(([a, m]) => V.dot(V.sub(q, a), m) >= 0) ? Math.abs(V.dot(V.sub(q, A), n)) : Math.min(...caps.map((f) => f(q)))) - t; }, // a flat triangle with thickness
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
export const P3 = (s) => s.split('/').map((q) => q.trim().split(' ').map(Number));
// JOINT[id] = { bones: [[shape, lo, hi, step]], soft: { key: { name, latin, strap|cord|sheet..., n } }, views }
export function build(J, tint) { // tint: { key: 0..1 }, everything else stays paper
  const m = J.mesh ??= new Mesh(); m.start(); J.spots = {}; let id = 1;
  J.carved ??= J.bones.map(([f, lo, hi, s = 0.4]) => carve(f, lo, hi, s));
  for (const b of J.carved) { const at = m.n; b.pos.forEach((q, i) => m.corner(q, b.nor[i], id, 0, -1, 0)); if (m.first) for (const t of b.tri) m.new.push(at + t); id++; }
  for (const [key, o] of Object.entries(J.soft)) { const h = tint[key] ? 1 : o.lig ? 0.2 : 0.1, L = o.lines.map(P3), before = m.n;
    if (o.sheet) { const face = o.n; sheet(m, L, { sheet: o.sheet, h: o.h, end: o.end ?? 0.4, id, face }, L.map(() => h)); }
    else L.forEach((l, k) => { const N = l.map(() => o.n); tube(m, l, N, o.w, o.h, o.end ?? 0.7, id, k + 1, h, o.lig ? 2.2 : 1.6, 18, true, o.taper); });
    for (let i = before; i < m.n; i++) m.v[i * 10 + 8] = h; // one even color, without a hot middle
    J.spots[key] = o.at ?? spline(L[L.length >> 1], o.t ?? 0.5); id++; }
  m.end(); return m;
}
