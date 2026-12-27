// Level 1: how the kidney filters, as simple as it can be drawn. One filter, one tube, and the blood vessel that takes the good things back.
//
//   draw({ sec, pick }) -> Canvas, W x H.   hit(x, y) -> the id of the part there, or null.   parts: { id: [x, y] }
//   fates()  where every dot leaves the tube (Infinity: it ends up in the urine)
//
// Simplified on purpose: the loop, the names of the tube parts and the hormones come at level 2. What stays true: blood cells never enter the tube, all sugar goes
// back, nearly all water and salt go back, and most of it leaves in the first part of the tube.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, disc, tube, curve, field, clamp, lerp, TAU, RED, BLUE, SEED } from '../micro-kit.js';
import { NA, WATER, SWEET } from './nephron.js';

export const W = 296, H = 304;
export const WASTE = shades('#2c4a10', '#4c7c1c', '#7cb038', '#b4dc74', '#ecffc8');
const G = [74, 82], RG = 46, R = 13, WALL = 6; // the filter, and the tube: its opening and its wall
const GROUND = shades('#101a2c', '#18263e', '#22344e', '#2e4460', '#3c5674'), SKIN = shades('#5a2a20', '#94503c', '#c8805c', '#eaac84', '#ffd8b8');
const THIN = shades('#4c8c94', '#64a8ac', '#80c0be', '#a0d6d0', '#c8ece6'), GOLD = shades('#8a5a14', '#ac7a20', '#cc9a34', '#e4b850', '#f8dc88');

const LINE = curve([[74, 122], [74, 150], [76, 196], [92, 226], [122, 236], [152, 226], [170, 200], [176, 166], [196, 144], [222, 148], [236, 172], [238, 210], [238, 260], [238, 330]]);
const IN = curve([[-8, 34], [14, 40], [34, 58], [52, 72]]), OUT = curve([[96, 72], [112, 88], [118, 118], [117, 156], [120, 178], [131, 187], [142, 178], [145, 146], [152, 106], [176, 84], [220, 76], [306, 72]]);
const F = field(LINE, W, H, 24), TUFT = [[-17, 10, 11, 0.4], [16, 10, 11, -0.4], [-18, -10, 11, -0.3], [18, -10, 11, 0.3], [0, -20, 11, 0], [0, 0, 11, 0], [0, 20, 10, 0]];
const near = (line, x, y) => { let least = 1e9, at = 0; for (let s = 0; s <= line.len; s += 1) { const [X, Y] = line.at(s), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; at = s; } } return [at, least]; };
const BACK = near(LINE, 172, 190)[0]; // up to here the tube gives things back
const fluid = (s) => blend(THIN, GOLD, smooth((s - 60) / (LINE.len - 190)));

const kept = new Map();
function still(pick) {
  if (kept.has(pick)) return kept.get(pick);
  const c = new Canvas(W, H), p = pen(c), LIQUID = Array.from({ length: 32 }, (_, i) => fluid((i / 31) * LINE.len));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.data[y * W + x] = tone(GROUND, 3.6 + (soft(x, y, 40, 9) - 0.5) * 3, x, y);
  const owner = new Array(W * H).fill(null), part = (id, fn) => { const old = c.data.slice(); fn(c, p); for (let i = 0; i < W * H; i++) if (c.data[i] !== old[i]) owner[i] = typeof id === 'function' ? id(i) : id; }; // which part every pixel belongs to
  const pipe = (q, line, r, from, to) => { const n = Math.ceil(line.len / 4); for (let i = 0; i < n; i++) tube(q, [line.at((i / n) * line.len), line.at(Math.min(line.len, ((i + 1) / n) * line.len + 1))], r, blend(RED, BLUE, lerp(from, to, i / n))); };
  part((i) => (F.s[i] > BACK ? 'urine' : 'tube'), (d) => { for (let i = 0; i < W * H; i++) { const far = F.d[i], x = i % W, y = (i / W) | 0, s = F.s[i]; if (far > R + WALL + 0.8) continue; const out = far - R, step = turn(s / 11);
    if (out < 0) d.data[i] = tone(LIQUID[Math.round((s / LINE.len) * 31)], 7.4 - (far / R) ** 2 * 2.6 + (soft(x, y, 7, 13) - 0.5), x, y); else if (out > WALL) d.data[i] = mix(d.data[i], SKIN[0], 0.75);
    else d.data[i] = Math.hypot((step - 0.5) * 11, out - WALL * 0.55) < 1.9 ? SEED[7] : Math.min(step, 1 - step) * 11 < 0.6 ? SKIN[2] : tone(SKIN, 9.4 - (out / WALL) * 4, x, y); } });
  part('back', (d, q) => pipe(q, OUT, 7, 0, 1));
  part('blood', (d, q) => pipe(q, IN, 8, 0, 0));
  part('filter', (d, q) => {
    for (let y = G[1] - RG - 2; y <= G[1] + RG + 2; y++) for (let x = G[0] - RG - 2; x <= G[0] + RG + 2; x++) { const far = Math.hypot(x - G[0], y - G[1]), a = Math.atan2(y - G[1], x - G[0]); if (far > RG + 0.5) continue; const open = Math.abs(x - G[0]) < R && y > G[1]; if (far > RG - 6 && !open) q(x, y, far > RG - 0.6 ? SKIN[1] : Math.abs(Math.sin(a * 13)) < 0.16 ? SKIN[3] : tone(SKIN, 9 - (far - RG + 6) * 0.7, x, y)); else q(x, y, tone(THIN, 6.6 + (soft(x, y, 9, 5) - 0.5) * 2, x, y)); }
    tube(q, [IN.at(IN.len - 26), IN.at(IN.len - 12), IN.at(IN.len)], 8, RED); tube(q, [OUT.at(0), OUT.at(9), OUT.at(20)], 7, RED);
    for (const [dx, dy, r, a] of TUFT) tube(q, Array.from({ length: 23 }, (_, i) => { const w = (i / 22) * TAU, x = Math.cos(w) * r * 1.12, y = Math.sin(w) * r * 0.82; return [G[0] + dx + x * Math.cos(a) - y * Math.sin(a), G[1] + dy + x * Math.sin(a) + y * Math.cos(a)]; }), 4.4, RED);
  });
  for (let i = 0; i < W * H; i++) if (Math.hypot((i % W) - G[0], ((i / W) | 0) - G[1]) <= RG) owner[i] = 'filter';
  if (pick) for (let i = 0; i < W * H; i++) if (owner[i] !== pick) c.data[i] = mix(c.data[i], hex('#141f33'), 0.62);
  const arrow = (s, side, col, id) => { if (pick && pick !== id) return; const [x, y, dx, dy] = LINE.at(s), n = [-dy * side, dx * side]; for (let j = 0; j <= 13; j += 0.5) { const wide = j < 7 ? 1.6 : (13 - j) * 0.95; for (let o = -wide - 1.2; o <= wide + 1.2; o += 0.5) p(x + n[0] * (R + WALL + 1 + j) + dx * o, y + n[1] * (R + WALL + 1 + j) + dy * o, Math.abs(o) > wide ? hex('#0c1220') : col[8], Math.abs(o) > wide ? 0.6 : 1); } };
  for (const [y, col] of [[142, WATER], [166, SWEET], [190, NA]]) arrow(near(LINE, 74, y)[0], -1, col, 'tube');
  kept.set(pick, c); return c;
}

const spread = (n, a, b) => Array.from({ length: n }, (_, i) => lerp(a, b, (i + 0.5) / n));
export const fates = () => ({ water: [...spread(17, 14, BACK), Infinity], salt: [...spread(9, 20, BACK - 10)], sugar: spread(7, 14, BACK * 0.55), waste: Array(6).fill(Infinity) });
const f = fates(), DOTS = [[f.water, WATER, 1], [f.salt, NA, 2], [f.sugar, SWEET, 3], [f.waste, WASTE, 4]].flatMap(([list, col, seed]) => list.map((stop, i) => ({ stop, col, start: turn(i * 0.618034 + seed * 0.29), off: noise(i, seed, 77) - 0.5, from: noise(i, seed, 78) })));
const TRIP = 17, LEAD = 46; // seconds from the filter to the end; and how far a dot falls before it reaches the tube
export function draw({ sec = 0, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(pick).data); const p = pen(c), on = (id) => !pick || pick === id;
  const cell = (x, y, a) => disc(p, x, y, 4.2, 0.68, a);
  for (let j = 0; j < 14; j++) { const s = turn(j / 14 + sec / 13) * (IN.len + OUT.len + 70); let q; // blood cells: in, through the ball, and out again. Never into the tube
    if (s < IN.len) { if (!on('blood')) continue; q = IN.at(s); } else if (s < IN.len + 70) { if (!on('filter')) continue; const u = (s - IN.len) / 70, a = Math.PI + u * Math.PI; q = [G[0] + Math.cos(a) * 22, G[1] - 8 + Math.sin(a) * 15, 1, 0]; } else { if (!on('back')) continue; q = OUT.at(s - IN.len - 70); }
    cell(q[0], q[1], Math.atan2(q[3], q[2]) + 0.5); }
  for (const e of DOTS) {
    const s = turn(e.start + sec / TRIP) * (LINE.len + LEAD) - LEAD, over = s - e.stop, r = 2.9;
    if (s < 0) { if (!on('filter')) continue; const u = 1 + s / LEAD, a = lerp(-0.5, Math.PI + 0.5, e.from), x0 = G[0] + Math.cos(a) * 24, y0 = G[1] + Math.sin(a) * 20, x1 = G[0] + Math.cos(a) * 36, y1 = G[1] + Math.sin(a) * 36, [tx, ty] = LINE.at(0), k = smooth(u * 2 - 1), m = smooth(u * 2); orb(p, lerp(lerp(x0, x1, m), tx + e.off * 14, k), lerp(lerp(y0, y1, m), ty, k), r, e.col, clamp(u * 5)); continue; }
    if (over > 34) continue; const at = Math.min(s, e.stop); if (!on(at > BACK ? 'urine' : 'tube') && !(over > 0 && pick === 'back')) continue;
    const [x, y, dx, dy] = LINE.at(at), way = over > 0 ? lerp(e.off * 17, -(R + WALL + 20), smooth(over / 30)) : e.off * 17; orb(p, x - dy * way, y + dx * way, r, e.col, clamp((34 - over) / 9)); // everything that leaves goes toward the vessel in the middle
  }
  return c;
}
export const parts = { blood: [18, 42], filter: G, tube: [76, 190], back: [150, 112], urine: [238, 226] };
export function hit(x, y) {
  if (Math.hypot(x - G[0], y - G[1]) < RG + 3) return 'filter'; const [s, d] = near(LINE, x, y), a = near(IN, x, y)[1], b = near(OUT, x, y)[1], least = Math.min(d - R, a - 6, b - 6); if (least > 14) return null;
  return least === d - R ? (s > BACK ? 'urine' : 'tube') : least === a - 6 ? 'blood' : 'back';
}
