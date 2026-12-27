// The coronary vessels on the beating heart, seen from the front. The person faces us, so the left side of the heart is on our right. The heart itself is art/heart.js without plaque.
//   draw({ sec, block, pick }): block is null, 'lad', 'circ' or 'rca': an artery closed near its start. phase(sec): 'Systole' or 'Diastole'
// In the left coronary artery most blood flows in diastole, because the contracting left ventricle squeezes the vessels inside its wall. The right one flows more evenly.
import { hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import * as Heart from '../heart.js';
import { shades, smooth, clamp, lerp } from '../micro-kit.js';
export const { W, H } = Heart;
const { TREE, THICK, START, VENTRICLES, along } = Heart, BEAT = 1.1, SQUEEZE = 0.4; // seconds for one beat (a little slow, to be easy to follow), and the share that is systole
export const phase = (sec) => (turn(sec / BEAT) < SQUEEZE ? 'Systole' : 'Diastole');
const MAIN = { lad: ['lad', 'd1', 'd2', 'd3', 'd4', 's1', 's2', 's3', 's4'], circ: ['circ', 'ob'], rca: ['rca', 'marginal', 'rv', 'rv2', 'rv3', 'conus', 'm2', 'sad'] }, OWNER = Object.fromEntries(Object.entries(MAIN).flatMap(([k, list]) => list.map((n) => [n, k])));
const STOP = { lad: 0.2, circ: 0.22, rca: 0.2 }, SHUT = Object.fromEntries(Object.keys(STOP).map((k) => [k, along(TREE[k], STOP[k])]));
const edgeA = (y) => 189 + (y - 130) * 0.24, edgeB = (y) => 254 + (y - 150) * 0.02 - Math.max(0, y - 205) * 0.05; // where one territory ends, on the front
const land = Object.fromEntries(Object.keys(MAIN).map((k) => [k, new Float32Array(W * H)]));
VENTRICLES.each((x, y) => { const w = (soft(x, y, 12, 31) - 0.5) * 12, a = smooth((x - edgeA(y) + w) / 16 + 0.5), b = smooth((x - edgeB(y) + w * 0.5) / 12 + 0.5), i = y * W + x, low = smooth((y - 124 - Math.max(0, 200 - x) * 0.12) / 14); land.rca[i] = low * (1 - a); land.lad[i] = low * a * (1 - b); land.circ[i] = low * a * b; });
const LENGTH = (pts) => pts.reduce((n, [x, y], i) => (i ? n + Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]) : 0), 0), VESSELS = Object.entries(TREE).map(([name, pts]) => { const len = LENGTH(pts), n = Math.ceil(len), line = Array.from({ length: n + 1 }, (_, i) => along(pts, i / n)); return { name, len, line, own: OWNER[name], r: THICK[name] }; });
const TINT = { lad: hex('#ffb648'), circ: hex('#5cd0e8'), rca: hex('#9ce06c') }, PALE = hex('#8c8494'), LIGHT = shades('#a02020', '#ff8468', '#ffd8b8', '#fff4e4', '#ffffff');
const VEINLINE = [[206, 122], [213, 146], [219, 168], [228, 190], [238, 212], [247, 236]];
const cut = (v) => (START[v.name] ?? 0) + 0.001 >= (STOP[v.own] ?? 1); // a branch that leaves beyond the closed place
export function draw({ sec = 0, block = null, pick = null } = {}) {
  const b = turn(sec / BEAT), beats = Math.floor(sec / BEAT), flow = (part) => beats + (b < SQUEEZE ? part * (b / SQUEEZE) : part + (1 - part) * ((b - SQUEEZE) / (1 - SQUEEZE)));
  return Heart.draw(0, { t: turn(sec / (BEAT * 3)), over: (px) => {
    const put = (x, y, v, k) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H && px[y * W + x] >= 0) px[y * W + x] = mix(px[y * W + x], v, k); };
    const shown = block ?? (MAIN[pick] ? pick : null); if (shown) for (let i = 0; i < W * H; i++) { const k = land[shown][i]; if (k > 0.02 && px[i] >= 0) px[i] = mix(px[i], block ? PALE : TINT[shown], k * (block ? 0.6 : 0.3)); }
    for (const v of VESSELS) { const shut = block === v.own, from = v.name === block ? STOP[block] : shut && cut(v) ? 0 : 2; v.line.forEach(([x, y], i) => { const u = i / (v.line.length - 1), r = lerp(...v.r, u), dead = u >= from; if (shut || shown === v.own) for (let o = -r; o <= r; o += 0.5) for (let q = -r; q <= r; q += 0.5) if (o * o + q * q <= r * r) put(x + o, y + q, dead ? hex('#4a3844') : LIGHT[7], dead ? 0.35 : 0.05); }); }
    for (const v of VESSELS) { const share = v.own === 'rca' ? 0.36 : 0.16, n = Math.max(1, Math.round(v.len / 22)), move = flow(share) * 24; for (let j = 0; j < n + 1; j++) { const s = ((j * 22 + move + v.name.length * 5) % ((n + 1) * 22)), u = s / v.len; if (u > 1) continue; if (block === v.own && (v.name === block ? u > STOP[block] - 0.03 : cut(v))) continue; const [x, y] = along(TREE[v.name], u), r = Math.max(0.9, lerp(...v.r, u) * 0.62); for (let o = -r; o <= r; o += 0.5) for (let q = -r; q <= r; q += 0.5) if (o * o + q * q <= r * r) put(x + o, y + q, LIGHT[11], 0.5); } }
    if (block) { const [x, y] = SHUT[block]; for (let o = -5; o <= 5; o++) for (let q = -5; q <= 5; q++) if (Math.hypot(o, q) < 5.2) put(x + o, y + q, Math.hypot(o, q) > 4 ? hex('#fff4e4') : hex('#2a0c14'), 1); }
    return px;
  } });
}
// The place on the vein that is farthest from the arteries around it, so that it can be tapped
const VEINSPOT = Array.from({ length: 30 }, (_, i) => along(VEINLINE, 0.08 + i * 0.028)).map(([x, y]) => [x, y, Math.min(...VESSELS.flatMap((v) => v.line.map(([X, Y], i) => Math.hypot(X - x, Y - y) - lerp(...v.r, i / v.line.length))))]).sort((a, b) => b[2] - a[2])[0];
export const parts = { aorta: [146, 58], left: [200, 116], lad: along(TREE.lad, 0.62), diagonal: along(TREE.d1, 0.7), circ: along(TREE.circ, 0.75), rca: along(TREE.rca, 0.45), marginal: along(TREE.marginal, 0.6), vein: VEINSPOT.slice(0, 2) };
export function hit(x, y) {
  if (Math.hypot(x - 200, y - 116) < 6) return 'left'; let best = null, least = 13; const look = (id, line, more = 0) => { for (const [X, Y] of line) { const d = Math.hypot(X - x, Y - y) + more; if (d < least) { least = d; best = id; } } };
  for (const v of VESSELS) look(v.name === 'marginal' ? 'marginal' : /^d\d/.test(v.name) ? 'diagonal' : v.own, v.line, /^(lad|rca|circ)$/.test(v.name) ? 0 : 1.5); look('vein', Array.from({ length: 40 }, (_, i) => along(VEINLINE, i / 39)), -1);
  if (best) return best; if (Math.hypot(x - 146, y - 70) < 34 || (y < 60 && x > 130 && x < 236)) return 'aorta'; for (const k of Object.keys(MAIN)) if (land[k][Math.floor(y) * W + Math.floor(x)] > 0.5) return k; return null;
}
