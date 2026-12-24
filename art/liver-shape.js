// The shape of the liver and everything that follows from it: the rounded surface, the honeycomb of cells wrapped around it, and
// the river of blood that runs between the cells. The person faces us, so the big right lobe is on our left.
import { Mask, curve, fill, depth, noise } from './pixel.js';
import { soft, clamp, TAU } from './gut-kit.js';

export const W = 332, H = 288, R = 11.4; // R: how big a cell is
export const CX = 150, CY = 128;
const TOP = 3 ** 0.5;
const EDGE = [[60, 50], [98, 32], [140, 30], [174, 41], [190, 47], [208, 45], [242, 47], [278, 58], [306, 78], [315, 97], [298, 113], [264, 126], [234, 143], [208, 163], [190, 174], [172, 176], [156, 188], [134, 208], [104, 232], [72, 244], [45, 233], [29, 204], [22, 168], [24, 128], [32, 90], [44, 66]];
export const HILUM = [178, 172]; // where the blood comes in
const FOLD = [[190, 40], [187, 80], [186, 120], [189, 178]]; // the groove between the two lobes

// grow: how swollen or shrunken it is (1 is healthy). lumps: 0 smooth, 1 full of knobs.
export function shapeOf(grow, lumps) {
  const p = curve(EDGE.map(([x, y]) => [CX + (x - CX) * grow, CY + (y - CY) * grow]), true, 10);
  if (lumps > 0) for (let i = 0, before = p.map((q) => [...q]); i < p.length; i++) {
    const a = before[(i + p.length - 3) % p.length], b = before[(i + 3) % p.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = lumps * (Math.abs(Math.sin((i / p.length) * 19 * Math.PI)) ** 0.7 * 7 - 4.4 + 2.4 * noise(i >> 3, 5, 61));
    p[i] = [before[i][0] + ((b[1] - a[1]) / n) * k, before[i][1] - ((b[0] - a[0]) / n) * k];
  }
  return fill(W, H, p);
}

function blur(a, r) { // a soft average, first along the rows and then along the columns
  const out = new Float32Array(W * H), n = 2 * r + 1;
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { s += (x + r < W ? a[y * W + x + r] : 0) - (x - r - 1 >= 0 ? a[y * W + x - r - 1] : 0); if (x >= 0) out[y * W + x] = s / n; } }
  const end = new Float32Array(W * H);
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { s += (y + r < H ? out[(y + r) * W + x] : 0) - (y - r - 1 >= 0 ? out[(y - r - 1) * W + x] : 0); if (y >= 0) end[y * W + x] = s / n; } }
  return end;
}
const toFold = (x, y) => { let best = 99; for (let i = 0; i + 1 < FOLD.length; i++) { const [ax, ay] = FOLD[i], [bx, by] = FOLD[i + 1], dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); best = Math.min(best, Math.hypot(x - ax - dx * k, y - ay - dy * k)); } return best; };

// For every pixel: how the surface leans (gx, gy) and which cell it belongs to, seen as if the honeycomb were wrapped around it.
export function surface(mask, grow = 1) {
  const round = 44, d = depth(mask, round), h = new Float32Array(W * H);
  mask.each((x, y) => { const i = y * W + x, k = d[i] / round; h[i] = round * 0.92 * Math.sqrt(1 - (1 - k) ** 2); });
  const s = blur(blur(h, 3), 3), gx = new Float32Array(W * H), gy = new Float32Array(W * H), U = new Float32Array(W * H), V = new Float32Array(W * H), groove = new Float32Array(W * H);
  mask.each((x, y) => {
    const i = y * W + x, X = CX + (x - CX) / grow, Y = CY + (y - CY) / grow; gx[i] = clamp((s[Math.min(i + 1, W * H - 1)] - s[Math.max(0, i - 1)]) / 2, -3, 3); gy[i] = clamp(((s[i + W] ?? 0) - (s[i - W] ?? 0)) / 2, -3, 3);
    if (Math.abs(X - 188) < 16) groove[i] = (Math.exp(-((toFold(X + 1, Y) / 6) ** 2)) - Math.exp(-((toFold(X - 1, Y) / 6) ** 2))) * -3.4; // it only bends the light, not the honeycomb
    U[i] = CX + (x + 0.5 - CX) / grow - gx[i] * 6.5 + (soft(x, y, 26, 71) - 0.5) * 7; V[i] = CY + (y + 0.5 - CY) / grow - gy[i] * 6.5 + (soft(x, y, 26, 72) - 0.5) * 7;
  });
  return { gx, gy, U, V, groove };
}

// ---- the honeycomb ---------------------------------------------------------------

const middle = (q, r) => [R * TOP * (q + r / 2), R * 1.5 * r];
export function hexAt(u, v) {
  const q = ((TOP / 3) * u - v / 3) / R, r = ((2 / 3) * v) / R, s = -q - r; let a = Math.round(q), b = Math.round(r); const c = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s);
  if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
  return [a, b];
}
const NEXT = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // the neighbor behind each side. Side k faces the angle k * 60 degrees
const FACE = NEXT.map((_, k) => [Math.cos((k * TAU) / 6), Math.sin((k * TAU) / 6)]);
const corner = (q, r, k) => { const [x, y] = middle(q, r), a = ((k - 0.5) * TAU) / 6; return [x + R * Math.cos(a), y + R * Math.sin(a)]; }; // side k runs from corner k to corner k + 1
const spot = ([x, y]) => `${Math.round(x)},${Math.round(y)}`;
const name = (q, r) => q * 1000 + r;

const BASE = shapeOf(1, 0), flat = surface(BASE);
export const CELLS = new Map(); // every cell: where it is on the picture, how far the blood has to travel to it, and its place in line
{
  const sums = new Map();
  BASE.each((x, y) => { const i = y * W + x, [q, r] = hexAt(flat.U[i], flat.V[i]), k = name(q, r), c = sums.get(k) ?? { q, r, x: 0, y: 0, n: 0 }; c.x += x; c.y += y; c.n += 1; sums.set(k, c); });
  for (const [k, c] of sums) CELLS.set(k, { id: k, q: c.q, r: c.r, x: c.x / c.n, y: c.y / c.n, size: c.n, seed: CELLS.size });
}
// The river: from the place where the blood comes in, along the borders of the cells, to every corner. Where many branches meet it is wide.
const SIDES = new Map(); // "cell:side" -> { width, from, to }  distances along the river at both corners
{
  const corners = new Map(), add = (key, p) => { if (!corners.has(key)) corners.set(key, { p, next: [], far: Infinity, flow: 1, up: null }); return corners.get(key); };
  for (const c of CELLS.values()) for (let k = 0; k < 6; k++) {
    const a = corner(c.q, c.r, k), b = corner(c.q, c.r, k + 1), A = spot(a), B = spot(b);
    add(A, a).next.push(B); add(B, b).next.push(A);
  }
  const i = (HILUM[1] - 6) * W + HILUM[0], home = [flat.U[i], flat.V[i]], start = [...corners].reduce((m, [k, c]) => { const d = Math.hypot(c.p[0] - home[0], c.p[1] - home[1]); return d < m[1] ? [k, d] : m; }, ['', Infinity])[0];
  corners.get(start).far = 0; const open = new Set([start]), order = [];
  while (open.size) {
    const k = [...open].reduce((a, b) => (corners.get(b).far < corners.get(a).far ? b : a)); open.delete(k); order.push(k); const me = corners.get(k); me.done = true;
    for (const n of new Set(me.next)) { const o = corners.get(n); if (o.done) continue; const [a, b] = [k, n].sort(), w = R * (1 + 3.4 * noise(Number(a.split(',')[0]) * 7 + Number(b.split(',')[0]), Number(a.split(',')[1]) * 5 + Number(b.split(',')[1]), 63)); if (me.far + w < o.far) { o.far = me.far + w; o.up = k; open.add(n); } }
  }
  for (const k of order.reverse()) { const c = corners.get(k); if (c.up) corners.get(c.up).flow += c.flow; }
  const most = Math.max(...[...corners.values()].map((c) => c.far));
  for (const c of CELLS.values()) {
    const all = []; for (let k = 0; k < 6; k++) {
      const A = spot(corner(c.q, c.r, k)), B = spot(corner(c.q, c.r, k + 1)), a = corners.get(A), b = corners.get(B), flow = a.up === B ? a.flow : b.up === A ? b.flow : 0;
      SIDES.set(`${c.id}:${k}`, { flow, width: flow ? Math.min(4.6, 0.35 + 0.36 * Math.sqrt(flow)) : 0, from: a.far, to: b.far }); all.push(a.far);
    }
    c.far = Math.min(...all); c.reach = c.far / most;
  }
  // Drink reaches the cells nearest the inlet first, with some luck in it.
  const line = [...CELLS.values()].sort((a, b) => a.reach * 0.62 + noise(a.seed, 3, 64) * 0.38 - (b.reach * 0.62 + noise(b.seed, 3, 64) * 0.38));
  line.forEach((c, k) => { c.turn = k / (line.length - 1); });
  // Groups of cells that end up squeezed together into one lump.
  const seeds = line.filter((c) => noise(c.seed, 8, 65) < 0.24);
  for (const c of CELLS.values()) c.lump = seeds.reduce((m, s) => { const d = Math.hypot(s.x - c.x, s.y - c.y); return d < m[1] ? [s, d] : m; }, [seeds[0], Infinity])[0].id;
  for (const s of seeds) { const mine = line.filter((c) => c.lump === s.id), x = mine.reduce((n, c) => n + c.x, 0) / mine.length, y = mine.reduce((n, c) => n + c.y, 0) / mine.length, size = R * 1.1 * Math.sqrt(mine.length); for (const c of mine) c.knob = [x, y, size]; }
}

// Everything the painter needs to know about one pixel of the honeycomb.
export function look(u, v) {
  const [q, r] = hexAt(u, v), c = CELLS.get(name(q, r)); if (!c) return null;
  const [mx, my] = middle(q, r), dx = u - mx, dy = v - my; let side = 0, most = -Infinity;
  for (let k = 0; k < 6; k++) { const d = dx * FACE[k][0] + dy * FACE[k][1]; if (d > most) { most = d; side = k; } }
  const s = SIDES.get(`${c.id}:${side}`), along = clamp((-dx * FACE[side][1] + dy * FACE[side][0]) / R + 0.5), other = CELLS.get(name(q + NEXT[side][0], r + NEXT[side][1]));
  return { c, dx, dy, face: FACE[side], edge: (R * TOP) / 2 - most, tip: Math.min(along, 1 - along) * R, width: s.width, flow: s.flow, far: s.from + (s.to - s.from) * along, other };
}
