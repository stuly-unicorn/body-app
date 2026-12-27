// The 3D tools: arrows, turns, and the skin of round and flat shapes. Shared by the moving figure and the joint close-ups.
export const V = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a) => Math.hypot(...a), unit: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };
export const M = { mul: (m, v) => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]], by: (a, b) => b.map((c) => M.mul(a, c)) }; // three columns
export const turn = (x = 0, y = 0, z = 0) => { const r = Math.PI / 180, [cx, sx, cy, sy, cz, sz] = [Math.cos(x * r), Math.sin(x * r), Math.cos(y * r), Math.sin(y * r), Math.cos(z * r), Math.sin(z * r)];
  return M.by(M.by([[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]], [[1, 0, 0], [0, cx, sx], [0, -sx, cx]]), [[cz, sz, 0], [-sz, cz, 0], [0, 0, 1]]); };
export const frame = (y, z) => { y = V.unit(y); const x = V.unit(V.cross(y, z)); return [x, y, V.cross(x, y)]; };
// ---- skin it: one list of corners for the graphics chip -------------------------------------
// corner: position 3, normal 3, id, strand, heat, fiber
export const RING = 12, LONG = 14;
export class Mesh {
  constructor(size = 1 << 19) { this.v = new Float32Array(size); this.i = []; this.n = 0; this.first = true; }
  start() { this.first = this.i.length === 0; this.n = 0; this.new = []; }
  corner(p, n, id, sub, heat, fib) { const o = this.n * 10, v = this.v; v[o] = p[0]; v[o + 1] = p[1]; v[o + 2] = p[2]; v[o + 3] = n[0]; v[o + 4] = n[1]; v[o + 5] = n[2]; v[o + 6] = id; v[o + 7] = sub; v[o + 8] = heat; v[o + 9] = fib; return this.n++; }
  grid(at, a, b) { if (!this.first) return; for (let i = 0; i < a - 1; i++) for (let j = 0; j < b - 1; j++) { const q = at + i * b + j; this.new.push(q, q + 1, q + b, q + 1, q + b + 1, q + b); } }
  end() { if (this.first) this.i = new Uint32Array(this.new); }
}
export const spline = (P, t) => { const n = P.length - 1, x = Math.min(n - 1e-6, t * n), i = Math.floor(x), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((k) => { const m0 = (c[k] - a[k]) * (i ? 0.5 : 1), m1 = (d[k] - b[k]) * (i < n - 1 ? 0.5 : 1), f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b[k] + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c[k] + (f3 - f2) * m1; }); };
export function tube(mesh, P, N, w, h, end, id, sub, heat, lines = 1, long = LONG, cap = true, taper = null) {
  const at = mesh.n, pts = []; for (let i = 0; i < long; i++) pts.push(spline(P, i / (long - 1)));
  for (let i = 0; i < long; i++) {
    const s = i / (long - 1), T = V.unit(V.sub(pts[Math.min(long - 1, i + 1)], pts[Math.max(0, i - 1)])), n0 = spline(N, s), n = V.unit(V.add(n0, T, -V.dot(n0, T))), b = V.cross(T, n);
    const shape = taper ? taper[0] + (taper[1] - taper[0]) * s : end + (1 - end) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, s))), 0.8), k = cap && (i === 0 || i === long - 1) ? 0.05 : shape, W = w * k, H = h * k;
    for (let j = 0; j <= RING; j++) { const a = j / RING * 2 * Math.PI - Math.PI, c = Math.cos(a), d = Math.sin(a); mesh.corner(V.add(V.add(pts[i], n, H * c), b, W * d), V.unit(V.add(V.add([0, 0, 0], n, c / h), b, d / w)), id, sub, heat * (0.62 + 0.38 * Math.sin(Math.PI * s)), lines ? d * w * lines : 0); }
  }
  mesh.grid(at, long, RING + 1);
}
// a wide muscle: neighboring strands become one sheet that is thin at its rim, so it runs into whatever lies next to it
export function sheet(mesh, strands, m, heats) {
  const L = 18, A = 26, last = strands.length - 1, rows = strands.map((P) => Array.from({ length: L }, (_, i) => spline(P, i / (L - 1)))), at = mesh.n, mid = [], total = [0];
  for (let i = 0; i < L; i++) { const R = rows.map((r) => r[i]), e = m.sheet * (0.4 + 0.6 * Math.sin(Math.PI * i / (L - 1))), Q = [V.add(R[0], V.unit(V.sub(R[0], R[1])), e), ...R, V.add(R[last], V.unit(V.sub(R[last], R[last - 1])), e)]; mid.push(Array.from({ length: A }, (_, j) => spline(Q, j / (A - 1)))); }
  for (let j = 1; j < A; j++) total.push(total[j - 1] + V.len(V.sub(mid[L >> 1][j], mid[L >> 1][j - 1])));
  const cross = (g, i, j) => V.cross(V.sub(g[Math.min(L - 1, i + 1)][j], g[Math.max(0, i - 1)][j]), V.sub(g[i][Math.min(A - 1, j + 1)], g[i][Math.max(0, j - 1)])), sign = V.dot(cross(mid, L >> 1, A >> 1), m.face) < 0 ? -1 : 1;
  const top = mid.map((r, i) => r.map((q, j) => { const s = i / (L - 1), x = j / (A - 1); let k = (m.end + (1 - m.end) * Math.pow(Math.sin(Math.PI * s), 0.8)) * Math.pow(Math.sin(Math.PI * Math.min(0.9999, x)), 0.45); if (i === 0 || i === L - 1) k *= 0.2;
    for (const c of m.split ?? []) k *= 1 - 0.4 * Math.exp(-(((x - c) / 0.035) ** 2)); for (const c of m.bands ?? []) k *= 1 - 0.8 * Math.exp(-(((s - c) / 0.028) ** 2)); return V.add(q, V.unit(cross(mid, i, j)), m.h * k * sign); }));
  for (let i = 0; i < L; i++) for (let j = 0; j < A; j++) { const x = Math.max(0, Math.min(last, j / (A - 1) * (last + 2) - 1)), a = Math.min(last, Math.floor(x)), h = heats[a] + ((heats[a + 1] ?? heats[a]) - heats[a]) * (x - a), n = V.unit(cross(top, i, j)); mesh.corner(top[i][j], sign < 0 ? [-n[0], -n[1], -n[2]] : n, m.id, 1, h * (0.62 + 0.38 * Math.sin(Math.PI * i / (L - 1))), total[j] * 1.25 + 0.2); }
  mesh.grid(at, L, A); return top;
}
