// The finished brain: all eight regions work together. It is drawn twice as sharp as the brain before it.
// Dark, finely carved folds, and electric currents that run through the real grooves, from region to region and down the spine.
import { Canvas, Mask, blob, depth, limb, mix, noise, ramp, hex } from './pixel.js';
import { TAU, clamp, fine, glow, soft, turn } from './gut-kit.js';
import { lerp } from './tissue.js';
import { W, H, OUTLINE, cortex, lobe } from './brain-shape.js';
import { foldAt, groove, skull } from './brain-tissue.js';
import { along, bow, bright, pearl, point, shades, speed, star, tree } from './brain-cells.js';
import { ARC, COIL, strand, TREE } from './brain-lights.js';
import { REGIONS } from '../data/brain.js';

export const S = 2, SW = W * S, SH = H * S;
const WHITE = hex('#ffffff'), ELECTRIC = hex('#7fe6ff'), NIGHT = hex('#03030c'), HUES = REGIONS.map((r) => mix(hex(r.color), ELECTRIC, 0.22));
const GLASS = fine(ramp('#03030d', '#0a0b26', '#171a48', '#2c3478', '#5564b4', '#a9b8f4'), 20), CORD = fine(ramp('#050618', '#10133c', '#232a6c', '#4a57a8', '#93a4ea'), 14);
const big = ([x, y]) => [x * S, y * S], pick = (colors, v, x, y) => colors[clamp(Math.floor(v * (colors.length - 1) + 0.5 + ((x + y) % 2 ? 0.24 : -0.24)), 0, colors.length - 1)];
const once = (make) => { let v; return () => (v ??= make()); };

const shapes = once(() => {
  const top = blob(SW, SH, OUTLINE.map(big)), low = blob(SW, SH, [[206, 214], [212, 201], [232, 194], [262, 194], [284, 200], [291, 214], [286, 232], [270, 246], [248, 251], [226, 246], [212, 232]].map(big));
  const cord = blob(SW, SH, [[178, 206], [196, 196], [212, 202], [213, 222], [215, 244], [218, 262], [221, 290], [225, 330], [228, 372], [209, 372], [207, 330], [203, 290], [198, 266], [190, 246], [177, 232], [172, 218]].map(big));
  return { top, low, cord, all: top.or(low).or(cord) };
});
const lobeAt = (x, y) => { const n = lobe[clamp(y >> 1, 0, H - 1) * W + clamp(x >> 1, 0, W - 1)]; return n > 7 ? 3 : n; };

// ---- where the currents run ---------------------------------------------------------------
// From the middle of every region the cheapest way to 22 places around it. Grooves are cheap, so the currents follow them, and
// ways to different places share their first part, just like a river and its arms.
function ways(hub) {
  const cost = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), heap = [];
  const push = (i, d) => { let k = heap.length; heap.push([d, i]); while (k) { const up = (k - 1) >> 1; if (heap[up][0] <= heap[k][0]) break; [heap[up], heap[k]] = [heap[k], heap[up]]; k = up; } };
  const pop = () => { const out = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; let k = 0; for (;;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return out; };
  const start = Math.round(hub[1]) * W + Math.round(hub[0]); cost[start] = 0; push(start, 0);
  while (heap.length) {
    const [d, i] = pop(); if (done[i]) continue; done[i] = 1; if (d > 1400) break;
    for (const [a, b, far] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]]) {
      const n = i + b * W + a; if (!cortex.d[n] || done[n]) continue;
      const e = d + far * (0.6 + foldAt(n % W, (n / W) | 0) ** 1.5 * 13 + noise(n % W, (n / W) | 0, 141) * 2.4 + soft(n % W, (n / W) | 0, 5, 142) * 3); if (e < cost[n]) { cost[n] = e; from[n] = i; push(n, e); }
    }
  }
  return { cost, from };
}
const calmLine = (pts) => { let q = pts; for (let k = 0; k < 2; k++) q = q.map((p, i) => (i === 0 || i === q.length - 1 ? p : [(q[i - 1][0] + p[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + p[1] * 2 + q[i + 1][1]) / 4])); return q; };
const inner = cortex.shrink(4);

// Every pixel that carries a current: where, which region it belongs to, how far from the source, and how strong.
const currents = (hubs) => {
  const at = new Map(), { all } = shapes();
  const put = (x, y, n, far, k) => { x = Math.floor(x); y = Math.floor(y); if (!all.has(x, y)) return; const i = y * SW + x, old = at.get(i); if (!old || old.k < k) at.set(i, { i, n, far, k }); };
  const free = []; inner.each((x, y) => { if (groove[y * W + x] > 0.45 && (x + y) % 2) free.push([x, y]); });
  hubs.slice(0, 7).forEach((hub, n) => {
    const { cost, from } = ways(hub), ends = [], used = new Map();
    const near = free.filter(([x, y]) => { const d = Math.hypot(x - hub[0], y - hub[1]); return d > 16 && d < 112 && cost[y * W + x] < 1400; });
    for (let k = 0; k < 22 && near.length; k++) { let best = null, most = -1; for (const q of near) { let d = 90; for (const e of ends) d = Math.min(d, Math.hypot(e[0] - q[0], e[1] - q[1])); d += noise(q[0], q[1], 150 + n) * 14; if (d > most) { most = d; best = q; } } ends.push(best); }
    const lines = ends.map(([x, y]) => { const line = []; for (let i = y * W + x; i >= 0; i = from[i]) { line.push([i % W + 0.5, Math.floor(i / W) + 0.5]); used.set(i, (used.get(i) ?? 0) + 1); } return line.reverse(); });
    lines.forEach((line, m) => {
      const smooth = calmLine(line).map(big); let far = 0;
      for (let i = 0; i + 1 < smooth.length; i++) {
        const a = smooth[i], b = smooth[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), many = used.get(Math.floor(line[i][1]) * W + Math.floor(line[i][0])) ?? 1, end = clamp((smooth.length - i) / 14), k = clamp(0.66 + many * 0.1) * (0.45 + 0.55 * end);
        for (let s = 0; s < len; s += 0.5) { const x = lerp(a[0], b[0], s / len), y = lerp(a[1], b[1], s / len); put(x, y, n, far + s, k); if (many > 1) put(x + 1, y, n, far + s, k * 0.85); if (many > 4) put(x, y + 1, n, far + s, k * 0.8); }
        far += len;
        if (noise(i, m, 160 + n) > 0.9) { // a fine spark leaves the current and dies out on top of a fold
          let [x, y] = a, v = Math.atan2(b[1] - a[1], b[0] - a[0]) + (noise(i, m, 161) > 0.5 ? 1 : -1) * (0.7 + noise(i, m, 162) * 0.6), run = 0; const long = 8 + noise(i, m, 163) * 20;
          while (run < long) { v += (noise(run | 0, i + m * 50, 164) - 0.5) * 1.5; x += Math.cos(v) * 0.7; y += Math.sin(v) * 0.7; run += 0.7; put(x, y, n, far + run, 0.42 * (1 - run / long) + 0.08); }
        }
      }
    });
  });
  for (const b of TREE) { const line = b.pts.map(big); let far = b.level * 34; along(line, (x, y, u) => { put(x, y, 4, far + u * 34, 1 - b.level * 0.13); if (b.level < 3) put(x, y + 1, 4, far + u * 34, 0.8 - b.level * 0.15); }); } // the cerebellum has its own tree
  return [...at.values()];
};

// ---- the still part ----------------------------------------------------------------------------

const base = (hubs) => {
  const { c: bones, hollow } = skull(S), c = new Canvas(SW, SH), { top, low, cord, all } = shapes(); c.data.set(bones.data);
  const rim = depth(all, 14), edge = depth(top, 14), under = depth(low, 16), side = depth(cord, 12), light = [-0.5, -0.66, 0.56];
  { // blue light between the brain and the skull
    const out = depth(hollow.minus(all), 40), near = all.grow(16); near.minus(all).each((x, y) => { const i = y * SW + x; if (hollow.d[i]) c.data[i] = mix(c.data[i], hex('#1f6fd0'), 0.34 * clamp(1 - out[i] / 26)); });
  }
  const up = new Float32Array(SW * SH); // the folds, with fine wrinkles on top that the smaller picture had no room for
  top.each((x, y) => { const i = y * SW + x, f = foldAt((x + 0.5) / S - 0.5, (y + 0.5) / S - 0.5), wrinkle = 1 - Math.abs(soft(x + soft(x, y, 13, 171) * 16, y + soft(x, y, 13, 172) * 16, 7, 170) * 2 - 1); up[i] = (1 - (1 - Math.min(1, f / 0.8)) ** 2) * 9.2 * (0.35 + 0.65 * Math.min(1, edge[i] / 12)) - wrinkle ** 5 * 1.1 * clamp(f * 1.6) + soft(x, y, 4, 173) * 0.5; });
  const h = (x, y) => up[clamp(y, 0, SH - 1) * SW + clamp(x, 0, SW - 1)];
  top.each((x, y) => {
    const i = y * SW + x, gx = (h(x + 1, y) - h(x - 1, y)) / 2, gy = (h(x, y + 1) - h(x, y - 1)) / 2, nx = -gx * 1.2 + (x / S - 160) / 175, ny = -gy * 1.2 + (y / S - 118) / 125, l = Math.hypot(nx, ny, 1), lit = (nx * light[0] + ny * light[1] + light[2]) / l, f = foldAt(x / S, y / S), deep = clamp(1 - f / 0.42) ** 1.3;
    const v = clamp(0.13 + lit * 0.5 - deep * 0.42 + (1 - Math.min(1, rim[i] / 9)) * 0.12), hue = HUES[lobeAt(x, y)], shine = clamp((lit - 0.72) * 2.6);
    let out = mix(pick(GLASS, v, x, y), hue, 0.05 + 0.13 * v); if (shine > 0) out = mix(out, mix(hue, WHITE, 0.35), Math.floor(shine * 5 + ((x + y) % 2 ? 0.3 : 0)) / 5 * 0.4); if (rim[i] <= 2) out = mix(out, hex('#6fb4ff'), 0.55); c.data[i] = out;
  });
  low.each((x, y) => { // the cerebellum: thin leaves
    const i = y * SW + x, X = x / S, Y = y / S, a = Math.atan2(Y - 206, X - 206), r = Math.hypot((X - 206) * 0.8, (Y - 206) * 1.5), leaf = Math.sin((r + soft(X, Y, 14, 6) * 5 + Math.sin(a * 5) * 2) * 1.55), nx = (X - 250) / 52, ny = (Y - 220) / 34, l = Math.hypot(nx, ny, 1);
    const v = clamp(0.24 + ((nx * light[0] + ny * light[1] + light[2]) / l) * 0.32 + leaf * 0.15 - (1 - Math.min(1, under[i] / 12)) * 0.14); let out = mix(pick(GLASS, v, x, y), HUES[4], 0.12 + 0.22 * clamp(leaf)); if (rim[i] <= 2) out = mix(out, hex('#ffc27a'), 0.45); c.data[i] = out;
  });
  cord.each((x, y) => { const i = y * SW + x; if (top.d[i] || low.d[i]) return; const v = clamp(0.62 - (1 - Math.min(1, side[i] / 11)) * 0.4 + (soft(x * 3, y, 9, 8) - 0.5) * 0.2 - clamp((214 - y / S) / 14) * 0.3); c.data[i] = pick(CORD, v * 0.7, x, y); if (side[i] <= 1) c.data[i] = hex('#5f86e6'); });
  // Two parts deep inside show through as conduits: the hippocampus and the limbic ring.
  for (const [pts, r, hue] of [[COIL, 7, HUES[0]], [ARC, 5.4, HUES[5]]]) {
    let m = new Mask(SW, SH); const q = pts.map(big), wide = (i) => (pts === COIL ? lerp(1, 0.45, (i / (q.length - 1)) ** 1.2) : 1) * r * S; for (let i = 0; i + 1 < q.length; i++) limb(SW, SH, q[i], q[i + 1], wide(i), wide(i + 1), m);
    const d = depth(m, 14); m.grow(3).minus(m).each((x, y) => { const i = y * SW + x; if (all.d[i]) c.data[i] = mix(c.data[i], NIGHT, 0.6); });
    m.each((x, y) => { const i = y * SW + x, e = Math.min(1, d[i] / (r * 1.3)), rings = Math.sin((x * 0.7 + y) * 0.55) * 0.5 + 0.5; c.data[i] = d[i] <= 1 ? mix(hue, WHITE, 0.25) : mix(mix(NIGHT, hue, 0.16 + 0.3 * e), c.data[i], 0.25 - 0.1 * rings); });
  }
  // A dark bed and a soft halo under every current, so the light stands out.
  const flow = currents(hubs), halo = new Map();
  for (const q of flow) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = Math.hypot(a, b), i = q.i + b * SW + a; if (d > 3.4 || !all.d[i]) continue; const k = q.k * (1 - d / 3.8), old = halo.get(i); if (!old || old[1] < k) halo.set(i, [q.n, k]); }
  for (const [i, [n, k]] of halo) c.data[i] = mix(c.data[i], mix(HUES[n], hex('#1536b8'), 0.35), k * 0.62);
  return { c, flow };
};
let ground = null;

// ---- lightning -----------------------------------------------------------------------------------

// A bolt from a to b that breaks in the middle again and again, with side arms.
const bolts = new Map();
function bolt(a, b, seed, rough = 0.17, arms = 5) {
  const name = `${a}/${b}/${seed}`; if (bolts.has(name)) return bolts.get(name);
  let pts = [a, b], n = 0; const rnd = () => noise(n++, seed, 181) - 0.5, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let push = len * rough; push > 1.1; push *= 0.54) pts = pts.flatMap((p, i) => { if (!i) return [p]; const o = pts[i - 1], dx = p[0] - o[0], dy = p[1] - o[1], l = Math.hypot(dx, dy) || 1, v = rnd() * 2 * push; return [[(o[0] + p[0]) / 2 - (dy / l) * v, (o[1] + p[1]) / 2 + (dx / l) * v], p]; });
  const side = []; for (let k = 0; k < arms; k++) { const i = Math.floor(lerp(0.12, 0.88, (k + 0.5 + rnd() * 0.8) / arms) * (pts.length - 1)), o = pts[i], q = pts[Math.min(pts.length - 1, i + 3)], v = Math.atan2(q[1] - o[1], q[0] - o[0]) + (rnd() > 0 ? 1 : -1) * (0.5 + Math.abs(rnd())), far = len * (0.1 + Math.abs(rnd()) * 0.2); side.push(bolt(o.map(Math.round), [Math.round(o[0] + Math.cos(v) * far), Math.round(o[1] + Math.sin(v) * far)], seed * 7 + k + 1, 0.2, 0).pts); }
  const made = { pts, side }; bolts.set(name, made); return made;
}
const AROUND = [[2, 0, 0.16], [-2, 0, 0.16], [0, 2, 0.16], [0, -2, 0.16], [1, 0, 0.42], [-1, 0, 0.42], [0, 1, 0.42], [0, -1, 0.42]];
function strike(p, a, b, seed, k, color, arms) {
  const { pts, side } = bolt(a, b, seed, 0.17, arms), hot = mix(color, WHITE, 0.82);
  const pale = mix(color, WHITE, 0.45);
  along(pts, (x, y) => { for (const [i, j, v] of AROUND) p(x + i, y + j, color, v * k); });
  for (const s of side) along(s, (x, y, u) => { p(x, y, pale, 0.85 * k * (1 - u * 0.75)); p(x + 1, y, color, 0.3 * k * (1 - u)); });
  along(pts, (x, y) => p(x, y, hot, k));
}
const LINKS = [[6, 5], [6, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 5], [5, 3], [6, 1], [2, 0], [4, 5]], HOLD = 8; // a bolt holds for 8 frames and fades softly into the next, so nothing blinks fast
const RIM = Array.from({ length: 15 }, (_, k) => { const a = Math.PI * (0.98 + k * 0.072); const from = [164 + Math.cos(a) * 128, 134 + Math.sin(a) * 103], to = [164 + Math.cos(a + 0.05) * 139, 136 + Math.sin(a + 0.05) * 114]; return [from, to].map((q) => big(q).map(Math.round)); });

// ---- neurons ------------------------------------------------------------------------------------------

const ball = (p, x, y, r, col) => { for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) { const d = Math.hypot(i, j); if (d > r + 0.6) continue; const v = Math.hypot(i + r * 0.35, j + r * 0.4) / r; p(x + i, y + j, d > r - 0.4 ? col[0] : v < 0.35 ? col[4] : v < 0.75 ? col[3] : v < 1.15 ? col[2] : col[1]); } };
const best = (q) => q.branches ?? q.wiring, wireOf = (q) => q.wire.map(big), REACH = 25;
function stillCell(p, q) {
  const x = q.x * S, y = q.y * S, b = best(q), hue = q.seed * 0.137, col = shades(b?.shine, hue), w = shades((q.wiring ?? b)?.shine, hue + 0.2), wire = wireOf(q), k = bright(b?.shine);
  glow(p, x, y, 30, NIGHT, 0.62); glow(p, x, y, 13 + 12 * k, col[2], 0.42 * k);
  const len = wire.reduce((s, v, i) => s + (i ? Math.hypot(v[0] - wire[i - 1][0], v[1] - wire[i - 1][1]) : 0), 0), beads = Math.max(2, Math.round(len / 11)); // the insulated wire, bead by bead
  along(wire, (a, c) => p(a, c, w[2], 0.9));
  if (q.wiring) for (let n = 0; n < beads; n++) for (let s = 0; s <= 14; s++) { const [a, c] = point(wire, lerp(n + 0.2, n + 0.88, s / 14) / beads), r = s < 2 || s > 12 ? 1 : 1.8; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(i, j); if (d <= r) p(a + i, c + j, i + j < -1 ? w[3] : i + j > 1 ? w[0] : w[1]); } }
  if (q.branches) for (const t of tree(q.seed, REACH, 7)) {
    along(t.pts, (a, c, u) => { p(x + a, y + c, t.level === 0 ? col[3] : t.level === 1 ? col[2] : mix(col[2], col[1], 0.35), t.level > 2 ? 0.8 : 1); if (t.level === 0) { p(x + a + 1, y + c, col[2]); if (u < 0.5) p(x + a, y + c + 1, col[1]); } });
    t.pts.forEach(([a, c], i) => { if (t.level && i % 2) p(x + a + (i % 4 > 1 ? 1 : -1), y + c + 1, col[3], 0.75); }); // tiny spines along the branches
    if (t.level > 2) { const [a, c] = t.pts.at(-1); p(x + a, y + c, col[4], 0.9); }
  }
  q.extras.forEach((e, n) => { const [a, c] = extra(q, n), s = shades(e.shine, hue + n * 0.17); along([[a, c], [x, y]], (i, j) => p(i, j, s[1], 0.9)); if (e.shine) { glow(p, a, c, 11, s[2], 0.4 * bright(e.shine)); for (const t of tree(q.seed + 40 + n, 10, 6)) along(t.pts, (i, j) => p(a + i, c + j, s[2], 0.9)); } ball(p, a, c, 3.4, s); });
  ball(p, x, y, 5.6, col); ball(p, x + 0.6, y + 0.8, 2.2, [col[0], col[1], col[2], col[3], WHITE]);
}
const extra = (q, n) => { const a = noise(q.seed, n, 62) * TAU + n * 2.4, r = 19 + (n % 3) * 3; return [q.x * S + Math.cos(a) * r, q.y * S + Math.sin(a) * r]; };
function liveCell(p, q, t) {
  const b = best(q); if (!b?.shine) return; const x = q.x * S, y = q.y * S, hue = q.seed * 0.137, w = t * TAU, col = shades(b.shine, hue + (b.shine.pass ? t : 0)), k = bright(b.shine), wire = wireOf(q);
  if (q.branches) tree(q.seed, REACH, 7).forEach((d, n) => { if (d.level > 2) return; const u = turn(t * speed(q.branches.shine) + n * 0.29); for (let s = 0; s < 4; s++) { const [a, c] = point(d.pts, clamp(1 - u + s * 0.08)); p(x + a, y + c, s ? col[4] : WHITE, (1 - s / 4) * (0.35 + 0.65 * k)); } }); // signals coming in
  if (q.wiring) for (let m = 0; m < 3; m++) { const u = turn(t * speed(q.wiring.shine) + m / 3 + q.seed * 0.21); for (let d = 0; d < 9; d++) { const [a, c] = point(wire, u - d * 0.014); p(a, c, d < 2 ? WHITE : col[3], 1 - d / 9); p(a, c - 1, col[3], 0.5 * (1 - d / 9)); if (!d) glow(p, a, c, 8, col[3], 0.5 * k); } } // and going out
  if (b.shine.pass) ball(p, x, y, 5.6, col); glow(p, x, y, 8 + 3 * k + Math.sin(w + q.seed) * 1.2, col[4], 0.5 * k); if (b.shine.power > 0.82) star(p, x, y, 9 + Math.sin(w + q.seed) * 2, 0.7);
}

// ---- all of it -------------------------------------------------------------------------------------------

const kept = new Map(), CABLES = 8;
export const cable = (n, y) => (strand(y / S) + lerp(-7, 7, n / (CABLES - 1)) * lerp(1.2, 1, clamp((y / S - 204) / 60)) + Math.sin(y * 0.045 + n * 1.9) * 1.3) * S;
function still(name, cells, hubs) {
  if (kept.has(name)) return kept.get(name);
  ground ??= base(hubs); const c = new Canvas(SW, SH); c.data.set(ground.c.data);
  const p = pen(c, shapes().all);
  for (let n = 0; n < CABLES; n++) for (let y = 204 * S; y < SH; y += 0.5) { const x = cable(n, y), sheath = (y + n * 9) % 22 < 19; if (sheath) { p(x - 1, y, mix(HUES[n], NIGHT, 0.3)); p(x, y, mix(HUES[n], NIGHT, 0.12)); p(x + 1, y, mix(HUES[n], NIGHT, 0.62)); } else p(x, y, WHITE, 0.8); }
  cells.forEach((q) => stillCell(p, q));
  // The currents that are not hidden behind the body of a neuron.
  const under = new Set(cells.flatMap((q) => { const out = []; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (Math.hypot(i, j) < 6.5) out.push(Math.floor(q.y * S + j) * SW + Math.floor(q.x * S + i)); return out; }));
  const made = { c, flow: ground.flow.filter((q) => !under.has(q.i)) }; if (kept.size > 2) kept.clear(); kept.set(name, made); return made;
}
const pen = (c, clip) => (x, y, color, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (k <= 0 || !clip.has(x, y)) return; const i = y * SW + x; c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); };

// name: tells one set of neurons from another. cells: the neurons. hubs: the middle of every region.
export function storm(name, cells, hubs, t = 0) {
  const c = new Canvas(SW, SH), { all } = shapes(), quiet = still(name, cells, hubs); c.data.set(quiet.c.data);
  const p = pen(c, all), free = pen(c, skull(S).hollow);
  for (const q of quiet.flow) { // the currents: always lit, with brighter waves that travel outward
    const v = Math.max(0, Math.cos((q.far / 74 - t * 2 + q.n * 0.31) * TAU)) ** 5, hue = HUES[q.n];
    c.data[q.i] = mix(c.data[q.i], mix(hue, WHITE, 0.22 + 0.78 * v), clamp(q.k * (0.86 + 0.5 * v))); if (v > 0.3 && q.k > 0.45) { p((q.i % SW) + 1, Math.floor(q.i / SW), hue, 0.5 * v); p((q.i % SW) - 1, Math.floor(q.i / SW), hue, 0.5 * v); p(q.i % SW, Math.floor(q.i / SW) - 1, hue, 0.5 * v); }
  }
  for (const [pts, hue, wide] of [[COIL, HUES[0], 4], [ARC, HUES[5], 3]]) { const q = pts.map(big); for (let r = -wide; r <= wide; r += 2) along(q, (x, y, u) => { const v = Math.max(0, Math.cos((u * 3 - t * 2 + r * 0.09) * TAU)) ** 4; p(x + r * 0.5, y + r, mix(hue, WHITE, v), 0.28 + 0.7 * v); }); } // threads inside the two conduits
  const now = (t * 24) / HOLD, round = Math.floor(now + 1e-6) % 3, age = now - Math.floor(now + 1e-6), H2 = hubs.map((q) => big(q).map(Math.round));
  const both = (draw) => { draw(round, 1 - 0.4 * age); draw((round + 1) % 3, 0.6 * age); };
  LINKS.forEach(([a, b], i) => both((r, k) => strike(p, H2[a], H2[b], i * 9 + r + 1, k, mix(HUES[a], HUES[b], 0.3), 5)));
  RIM.forEach(([a, b], i) => both((r, k) => { if ((i + r) % 3 !== 2) strike(free, a, b, 300 + i * 5 + r, k * 0.8, ELECTRIC, 2); })); // little arcs between the brain and the skull
  for (let n = 0; n < CABLES; n++) for (let y = 204 * S; y < SH; y += 0.5) { const v = Math.max(0, Math.cos((y / 96 - t * 2 + n * 0.37) * TAU)) ** 6; if (v < 0.05) continue; const x = cable(n, y); p(x, y, mix(HUES[n], WHITE, v), v); p(x - 1, y, HUES[n], 0.6 * v); p(x + 1, y, HUES[n], 0.6 * v); }
  H2.slice(0, 7).forEach((q, n) => { glow(p, ...q, 17, HUES[n], 0.6); glow(p, ...q, 7, WHITE, 0.9); star(p, ...q, 9, 0.8); });
  cells.forEach((q) => liveCell(p, q, t));
  c.k = S; return c;
}
