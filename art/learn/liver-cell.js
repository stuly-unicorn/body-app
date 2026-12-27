// One liver cell for studying, from the bile canaliculus on the left to the blood on the right. Healthy, in the colors of art/liver-cell.js.
//
//   first     { W, H, parts, draw({ sec, pick, fed }), hit }     fed: true after a meal (glucose goes in, glycogen fills up), false when fasting (glycogen is used, glucose goes out)
//   medicine  { W, H, parts, draw({ sec, pick, dose }), hit }    dose: null, or 'over' for a paracetamol overdose. Shows the transporters, bilirubin, bile salts and glutathione
//   STORE, GUARDS, HIT  how much glycogen and glutathione there is, and how many mitochondria are damaged, in each state (the tests compare them)
//
// Real anatomy: the cell has a side toward the blood (basolateral), with microvilli in the space of Disse behind an endothelium with open pores, and a side toward the bile (canalicular), where two
// neighbors enclose a tiny canal that is sealed by tight junctions. Not to scale: transporters, pores, sugar and all other molecules are drawn far too large, and there are far more of everything.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, oval, disc, curve, clamp, lerp, TAU, SEED } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const W = 332, H = 288;
const CYTO = shades('#240a16', '#54182a', '#8a2f38', '#b85046', '#dc8060', '#f4b890'), PLASMA = shades('#2a0a14', '#4a121e', '#6a1e28', '#8a3034', '#aa4a44'), FLUID = shades('#1a1a2c', '#2c3048', '#444c68', '#64708c', '#8c9cb4'), LINING = shades('#4a1828', '#84344a', '#bc5c64', '#e8948a', '#ffd0c0');
const GOLD = shades('#4a2204', '#9a5a0c', '#e0981c', '#ffc93e', '#ffe88a', '#fffbe0'), POWER = shades('#04252e', '#0a5a68', '#12a0ac', '#3fdcd8', '#a6fff0', '#ffffff'), HURT = shades('#300a04', '#6a2010', '#a4481c', '#d0803c', '#ecb880', '#fff0d0'), PLATE = shades('#4a1238', '#94285e', '#d85a86', '#ffa0a8', '#ffd8c8'), ROUGH = shades('#3a1430', '#6a2c50', '#a0506c', '#d08488', '#f4bca8');
const TUBES = shades('#3a2408', '#70481a', '#ac7c34', '#dcb45c', '#fce8a4'), BILE = shades('#08200f', '#1a5a2a', '#3c9c40', '#80dc5c', '#c8f890', '#ffffff'), SEAL = shades('#6a5410', '#a88a20', '#e4c848', '#fff0a0', '#ffffff'), STAR = shades('#2c2a18', '#565230', '#8a8450', '#bcb47c', '#e8e2b4'), FAT = shades('#7a4c0a', '#c08a20', '#e8bc44', '#f8dc78', '#fff2b8', '#ffffff');
export const SWEET = shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa'), GLYCO = shades('#5a3404', '#a87010', '#f0b428', '#ffe07c', '#fffbe0'), ALB = shades('#5a4a3a', '#a08a6c', '#d8c4a0', '#f4e8cc', '#ffffff');
const SALT = shades('#14401c', '#2c7a34', '#5cc05c', '#a8ec94', '#f0ffe8'), PIGMENT = shades('#5c2c00', '#a45c04', '#f0a010', '#ffd45c', '#fff8d8'), DRUG = shades('#3c4458', '#7884a0', '#b8c4dc', '#e4ecfa', '#ffffff'), TOXIC = shades('#4c0008', '#a00c1c', '#f02c38', '#ff8478', '#ffe4dc'), GSH = shades('#0c2c6c', '#1c5cb8', '#3c98f0', '#94d0ff', '#f0faff');
const VIOLET = shades('#241452', '#5040a0', '#8c80d8', '#c4bcf4', '#f0ecff'), MINT = shades('#0a4a44', '#128478', '#26c4ac', '#7cf0d8', '#e0fff8'), SKY = shades('#0c3c6c', '#1c70b4', '#48acec', '#a4dcff', '#f4fcff');

// ---- where everything is ---------------------------------------------------------------------------------------------------------------------------
const right = (y) => 246 + 2.5 * Math.sin((y - 20) / 38), left = (y) => 32 + 2 * Math.sin(y / 27), top = (x) => 19 + 2 * Math.sin(x / 40), low = (x) => 270 + 2 * Math.sin(x / 34 + 1), GAP = 15, SKIN = 5; // the borders of the cell, the space of Disse, and the endothelium
const CANAL = [32, 146, 21, 50], C = [138, 146], CORE = 27;
const ringOf = (x, y) => Math.hypot((x - CANAL[0]) / CANAL[2], (y - CANAL[1]) / CANAL[3]), rim = (y, r = 1) => CANAL[0] + CANAL[2] * r * Math.sqrt(Math.max(0, 1 - ((y - CANAL[1]) / (CANAL[3] * r)) ** 2));
const GLUT = 92, INS = 50, GLUC = 134, OATP = 62, NTCP = 172, MRP2 = 122, BSEP = 170, OUT = 226; // the heights of the things in the membrane
const POWERS = [[166, 40, 0.2, 7], [208, 38, -0.25, 6], [222, 114, 1.3, 6], [220, 196, 1.7, 6], [92, 214, -0.4, 7], [66, 238, 0.5, 6], [122, 246, 0.12, 7], [58, 206, 1.2, 5], [132, 98, 0.1, 6]];
const SER = [92, 66, 46, 30], GOLGI = [176, 228], STELLATE = [254, 258];
const pores = (y) => { const m = turn((y + 6) / 45) * 45; return y < 178 || y > 226 ? m < 21 && m % 7 < 3.6 : false; };

const own = new Uint8Array(W * H), edge = new Float32Array(W * H); // 0 the cell, 1 to 3 its neighbors, 4 the canal, 5 the space of Disse, 6 endothelium, 7 blood, 8 between two cells
const least = (list, k = 5) => -k * Math.log(list.reduce((s, d) => s + Math.exp(-d / k), 0));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, X = x + 0.5, Y = y + 0.5, out = X - right(Y), q = ringOf(X, Y), way = (q - 1) * 24;
  if (out > GAP + SKIN) { own[i] = 7; edge[i] = out - GAP - SKIN; continue; } if (out > GAP) { own[i] = 6; edge[i] = out - GAP; continue; } if (q < 1) { own[i] = 4; edge[i] = (1 - q) * 24; continue; }
  const a = X - left(Y), b = Y - top(X), d = low(X) - Y; let who = 0, e;
  if (a < 0) { who = 3; e = least([-a, way]); } else if (b < 0) { who = 1; e = least([-b, a, -out]); } else if (d < 0) { who = 2; e = least([-d, a, -out]); } else e = least([a, b, d, -out, way], 6);
  own[i] = out > 0 ? 5 : e < 1.6 ? 8 : who; edge[i] = out > 0 ? out : e - 1.6;
}
const at = (x, y) => clamp(Math.floor(y), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1);
const fans = (x, y) => { const dx = x - C[0], dy = y - C[1], r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return { r, a }; }, inRough = (x, y, more = 0) => { const { r, a } = fans(x, y); return r > CORE + 5 - more && r < 65 + more && Math.abs(a) < 1.12 + more * 0.02; }, inTubes = (x, y, more = 0) => Math.hypot((x - SER[0]) / (SER[2] + more), (y - SER[1]) / (SER[3] + more)) < 1;
const free = (x, y, room = 0) => own[at(x, y)] === 0 && edge[at(x, y)] > 9 + room && Math.hypot(x - C[0], y - C[1]) > CORE + 9 + room && !inRough(x, y, 5 + room) && !inTubes(x, y, 5 + room) && Math.hypot((x - GOLGI[0]) / (31 + room), (y - GOLGI[1]) / (21 + room)) > 1 && POWERS.every(([a, b, w, l]) => { const u = clamp((x - a) * Math.cos(w) + (y - b) * Math.sin(w), -l, l); return Math.hypot(x - a - u * Math.cos(w), y - b - u * Math.sin(w)) > 10.5 + room; });
const scatter = (n, apart, seed, test) => { const out = []; for (let i = 0; i < 4000 && out.length < n; i++) { const x = lerp(36, 244, noise(i, 1, seed)), y = lerp(22, 268, noise(i, 2, seed)); if (test(x, y) && out.every(([a, b]) => Math.hypot(a - x, b - y) > apart)) out.push([x, y]); } return out; };
const ALL = scatter(130, 7, 31, (x, y) => free(x, y)), clear = ([x, y]) => x > 178 && (y < 86 || x > 206) && y < 178, STARCH = (() => { const a = ALL.filter(clear), b = ALL.filter((q) => !clear(q)), first = a.slice(0, 9); return [...first, ...b.slice(0, 7), ...a.slice(9), ...b.slice(7)].map((q, i, l) => (i < 16 ? q : l[16 + (((i - 16) * 47) % (l.length - 16))])); })(), /* the first ones stay when fasting; nine of them lie between the nucleus and the blood */ POOL = scatter(30, 14, 37, (x, y) => free(x, y, -1.5));
export const STORE = { true: STARCH.length, false: Math.round(STARCH.length * 0.12), null: Math.round(STARCH.length * 0.35), over: Math.round(STARCH.length * 0.35) }, GUARDS = { null: POOL.length, over: 3 }, HIT = { null: 0, over: 6 };
const HOMES = POWERS.map((_, i) => [0, 8, 4, 5, 6, 1].includes(i)); // the mitochondria that NAPQI reaches in an overdose

// ---- the still part ------------------------------------------------------------------------------------------------------------------------------------
function bean(p, [x0, y0, a, long], ill) { // a mitochondrion with folds inside. ill: swollen, with few folds and a torn wall
  const cx = Math.cos(a), cy = Math.sin(a), r = ill ? 8.4 : 6.2, l = ill ? long - 1 : long, col = ill ? HURT : POWER;
  for (let y = Math.floor(y0 - l - r - 1); y <= y0 + l + r + 1; y++) for (let x = Math.floor(x0 - l - r - 1); x <= x0 + l + r + 1; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = dx * cx + dy * cy, w = dy * cx - dx * cy, d = Math.hypot(u - clamp(u, -l, l), w); if (d > r + 1) continue; if (d > r) { p(x, y, CYTO[1], 0.6); continue; }
    const tear = ill && noise(Math.floor(u / 3 + 20), w > 0 ? 1 : 0, Math.floor(x0)) < 0.24, shade = 6 - ((dx * 0.55 + dy * 0.75) / r) * 2.4; let s = shade;
    if (d > r - 1.1) { if (tear) continue; s = 1.4; } else if (d > r - 2.2) s = shade + 2; else if (d > r - 3.1) s = 2.4; else { const f = turn((u + 40) / (ill ? 9 : 4.6)) * (ill ? 9 : 4.6), up = Math.floor((u + 40) / (ill ? 9 : 4.6)) % 2 ? 1 : -1; s = f < 1.5 && w * up > (ill ? 1.5 : -r + 5) ? 10 : f < 2.5 && w * up > (ill ? 2 : -r + 5) ? 3 : 4.6 + (ill ? soft(x, y, 4, 12) * 1.6 : 0); }
    p(x, y, tone(col, s, x, y));
  }
}
const rosette = (p, x, y, k = 1) => { for (const [i, j] of [[-1.6, 0], [1.4, -1], [0.4, 1.5], [-0.4, -1.9]]) orb(p, x + i, y + j, 1.5, GLYCO, k); }; // glycogen: small grains in a rosette
// Proteins in a membrane. dir: 1 the outside is on the right, -1 on the left. pump: with the two heads that split ATP, on the inside
function gate(p, x, y, dir, col, { pump = false } = {}) { for (const s of [-1, 1]) oval(p, x, y + s * 3.9, 7.2, 3.3, 0, (d, u, v, dx, dy) => (d > 0.84 ? col[1] : col[Math.round(clamp(7.6 - dx * 0.22 - dy * 0.7, 3, 12))])); if (pump) for (const s of [-1, 1]) orb(p, x - dir * 9, y + s * 3.6, 3.3, col); }
function insulinReceptor(p, x, y) { for (const s of [-1, 1]) { for (let i = -7; i <= 6; i += 0.5) { p(x + i, y + s * 1.9, VIOLET[8]); p(x + i, y + s * 1.9 + 1, VIOLET[4]); } orb(p, x - 8, y + s * 2.6, 2.3, VIOLET); for (let i = 0; i < 6; i += 0.5) { p(x + 5 + i, y + s * (2 + i * 0.75), VIOLET[9]); p(x + 5 + i, y + s * (2 + i * 0.75) + 1, VIOLET[4]); } } }
function glucagonReceptor(p, x, y) { for (let j = 0; j < 7; j++) { const Y = y - 7.5 + j * 2.5; for (let i = -5; i <= 5; i += 0.5) p(x + i, Y, SKY[j % 2 ? 6 : 9]); p(x + (j % 2 ? 5.5 : -5.5), Y + 1.2, SKY[7]); } orb(p, x - 9, y + 2, 2.8, SKY); }

const KNOTS = Array.from({ length: 11 * 8 }, (_, n) => { const i = n % 11, j = Math.floor(n / 11); return [SER[0] - 52 + i * 10.6 + (j % 2) * 5.3 + (noise(i, j, 53) - 0.5) * 7, SER[1] - 36 + j * 10.4 + (noise(i, j, 54) - 0.5) * 7]; });
const mesh = (x, y) => { let a = 1e9, b = 1e9; for (const [i, j] of KNOTS) { const d = Math.hypot(i - x, j - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return { gap: b - a, hub: a }; }; // a net: the lines halfway between neighboring points

const kept = new Map();
function still(kind, state) {
  const key = kind + state; if (kept.has(key)) return kept.get(key); const c = new Canvas(W, H), p = pen(c), gates = kind === 'first' ? [INS, GLUT, GLUC] : [OATP, NTCP];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, who = own[i], e = edge[i]; let v;
    if (who === 7) v = tone(PLASMA, 3.4 + clamp(e / 20) * 3.6 + (soft(x, y * 0.6, 13, 41) - 0.5) * 2.2, x, y);
    else if (who === 6) v = pores(y + 0.5) ? tone(PLASMA, 4.6, x, y) : e < 1 || pores(y - 0.5) || pores(y + 1.5) ? LINING[3] : tone(LINING, 9.4 - e * 0.9 + (soft(x, y, 6, 42) - 0.5) * 1.4, x, y);
    else if (who === 8) v = CYTO[0];
    else if (who === 4) { // bile, with short microvilli all around it
      const a = Math.atan2((y + 0.5 - CANAL[1]) / CANAL[3], (x + 0.5 - CANAL[0]) / CANAL[2]), f = turn((a / TAU) * 44), near = x > CANAL[0] && [MRP2, BSEP].some((h) => kind !== 'first' && Math.abs(y - h) < 9), finger = !near && e < 5.4 + noise(Math.floor((a / TAU) * 44 + 44), 3, 43) * 2.4 && f < 0.56;
      v = finger ? tone(CYTO, f < 0.12 || f > 0.46 ? 4 : 9.4 - e * 0.1, x, y) : tone(BILE, 3.6 + clamp(e / 14) * 2.4 + (soft(x, y, 9, 44) - 0.5) * 1.8, x, y);
    } else if (who === 5) { // the space of Disse, with microvilli
      const seam = Math.min(Math.abs(y - top(x)), Math.abs(y - low(x))), n = Math.floor(y / 6), f = y - n * 6, long = 7.5 + noise(n, 4, 45) * 3.5 - clamp((7 - seam) / 7) * 9, finger = e < long && f > 0 && f < 4 && !gates.some((h) => Math.abs(y - h) < 10) && Math.abs(y - OUT) > 7;
      v = finger ? tone(CYTO, f === 3 || e > long - 1 ? 5 : 10 - e * 0.12, x, y) : tone(FLUID, 5.4 + (soft(x, y, 8, 46) - 0.5) * 2.4, x, y); if (!finger && noise(x >> 1, y, 47) < 0.05) v = FLUID[9];
    } else {
      const px = (edge[i + 1] ?? e) - (edge[i - 1] ?? e), py = (edge[i + W] ?? e) - (edge[i - W] ?? e), slope = clamp(1 - e / 22) * 1.1, lit = (px * slope * 0.34 + py * slope * 0.42 + 0.62) / Math.hypot(slope * 0.8, 1), grain = (soft(x, y, 6, 48) - 0.5) * 1.3 + (soft(x, y, 19, 49) - 0.5) * 1.9;
      v = tone(CYTO, (who ? 1.6 : 3) + lit * 4.8 + grain, x, y); if (e < 2.3) v = mix(v, hex('#ffd8c0'), e < 1.1 ? 0.66 : 0.3);
    }
    c.data[i] = v;
  }
  const inside = (x, y, v, k) => { if (own[at(x, y)] === 0 && edge[at(x, y)] > 1.5) p(x, y, v, k); };
  // Smooth endoplasmic reticulum: a net of tubes without ribosomes
for (let y = SER[1] - SER[3] - 2; y <= SER[1] + SER[3] + 2; y++) for (let x = SER[0] - SER[2] - 2; x <= SER[0] + SER[2] + 2; x++) { const { gap, hub } = mesh(x + 0.5, y + 0.5), f = Math.max(0, gap - (3.4 - hub * 0.05)); if (Math.hypot((x - SER[0]) / SER[2], (y - SER[1]) / SER[3]) + (soft(x, y, 12, 50) - 0.5) * 0.16 > 1) continue; if (gap < 3.4) inside(x, y, tone(TUBES, 9.6 - gap * 1.2 - (mesh(x - 0.5, y - 0.8).gap - gap < 0 ? 1.6 : 0), x, y), 1); else if (f < 1.7) inside(x, y, CYTO[1], 0.8); else inside(x, y, CYTO[3], 0.35); }
  // Rough endoplasmic reticulum: flat sacs around the nucleus, covered with ribosomes
  for (let n = 0; n < 5; n++) { const r0 = CORE + 9 + n * 7, span = 1.08 - n * 0.05; for (let a = -span; a <= span; a += 0.008) { const r = r0 + Math.sin(a * 5 + n) * 1.3, end = clamp((span - Math.abs(a)) / 0.06); for (let o = -2.2 * end; o <= 2.2 * end; o += 0.5) inside(C[0] + Math.cos(a) * (r + o), C[1] + Math.sin(a) * (r + o), Math.abs(o) > 1.5 ? ROUGH[2] : tone(ROUGH, 8.6 - (Math.cos(a) * 0.4 + Math.sin(a)) * 1.6, x0(a), n)); } for (let a = -span; a <= span; a += 3.4 / r0) for (const s of [-1, 1]) { const r = r0 + Math.sin(a * 5 + n) * 1.3 + s * 3; inside(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, hex('#fff0c8'), 0.95); inside(C[0] + Math.cos(a) * r + 1, C[1] + Math.sin(a) * r, CYTO[1], 0.6); } }
  STARCH.slice(0, STORE[state]).forEach(([x, y]) => rosette(inside, x, y));
  POWERS.forEach((m, i) => bean(inside, m, HIT[state] > 0 && HOMES[i]));
  // The Golgi apparatus: a stack of curved sacs
  for (let n = 0; n < 5; n++) { const wide = 23 - Math.abs(n - 1.5) * 2.4; for (let u = -1; u <= 1; u += 0.02) { const x = GOLGI[0] + u * wide, y = GOLGI[1] - 10 + n * 4.8 + (u * u) * -7; for (let o = -1.5; o <= 1.5; o += 0.5) inside(x, y + o, o > 1 ? PLATE[2] : PLATE[Math.round(clamp(9 - o * 2.4 - u * 1.4, 1, 12))]); if (Math.abs(u) > 0.95) orb(inside, x, y, 2.3, PLATE); } }
  // The nucleus: an envelope with pores, chromatin and a nucleolus
  oval(p, ...C, CORE + 1.6, CORE + 1.6, 0, () => CYTO[1]); oval(p, ...C, CORE, CORE, 0, (d, u, v, dx, dy) => { const a = Math.atan2(dy, dx); if (d > 0.95) return turn((a / TAU) * 26) < 0.22 ? CYTO[4] : GOLD[2]; if (d > 0.89) return GOLD[10]; return tone(GOLD, 7.4 - (dx * 0.6 + dy * 0.8) * 0.13 - (soft(dx + 60, dy + 60, 6, 52) > 0.62 ? 1.8 : 0) - (d > 0.8 ? 1.4 : 0), Math.floor(dx + 40), Math.floor(dy + 40)); }); orb(p, C[0] + 7, C[1] + 5, 6.4, HURT);
  // The seals at both ends of the canal, and between the cells
  for (const s of [-1, 1]) for (let n = 0; n < 4; n++) { const y = CANAL[1] + s * (CANAL[3] + 1 + n * 3), x = left(y); for (let i = -4; i <= 4; i++) { p(x + i, y, SEAL[Math.abs(i) > 3 ? 4 : 9]); p(x + i, y + 1, SEAL[2], 0.7); } }
  // A stellate cell in the space of Disse, with drops of vitamin A
  for (let y = 214; y < H; y++) { const x = right(y) + 10.5, k = clamp((y - 214) / 20); for (let o = -1.4 * k; o <= 1.4 * k; o += 0.5) p(x + o, y, STAR[Math.round(7 - o * 1.6)]); }
  oval(p, ...STELLATE, 7.4, 17, -0.05, (d, u, v, dx, dy) => (d > 0.9 ? STAR[1] : STAR[Math.round(clamp(7 - dx * 0.4 - dy * 0.1, 3, 11))])); oval(p, STELLATE[0] + 1, STELLATE[1] + 7, 4, 6, 0, (d, u, v, dx, dy) => (d > 0.8 ? SEED[2] : SEED[Math.round(clamp(7 - dx - dy * 0.4, 3, 11))])); for (const [i, j, r] of [[-2, -10, 2.4], [2.4, -6, 2.6], [-2.6, -3.4, 2.2]]) orb(p, STELLATE[0] + i, STELLATE[1] + j, r, FAT);
  // An endothelial cell where its nucleus bulges into the blood
  { const X = right(202) + GAP + SKIN - 1; oval(p, X + 1, 202, 8, 21, 0, (d, u, v, dx, dy) => (dx < -3 ? LINING[6] : d > 0.9 ? LINING[2] : LINING[Math.round(clamp(8 - dx * 0.35 - dy * 0.08, 3, 11))])); oval(p, X + 2, 202, 4.6, 13, 0, (d, u, v, dx, dy) => (d > 0.86 ? SEED[2] : SEED[Math.round(clamp(7.4 - dx * 0.5 - dy * 0.12, 3, 11))])); }
  if (kind === 'first') { insulinReceptor(p, right(INS), INS); gate(p, right(GLUT), GLUT, 1, MINT); glucagonReceptor(p, right(GLUC), GLUC); }
  else { gate(p, right(OATP), OATP, 1, VIOLET); gate(p, right(NTCP), NTCP, 1, SKY); gate(p, rim(MRP2) + 1, MRP2, -1, PLATE, { pump: true }); gate(p, rim(BSEP) + 1, BSEP, -1, MINT, { pump: true }); for (const [x, y] of WORKERS) { orb(p, x, y, 3.4, PLATE); p(x, y, TOXIC[4]); p(x + 1, y, TOXIC[4]); } for (const [x, y] of JOINERS) orb(p, x, y, 3, VIOLET); }
  kept.set(key, c); if (kept.size > 6) kept.delete(kept.keys().next().value); return c;
}
const x0 = (a) => Math.round(a * 40 + 80);
const WORKERS = [[122, 74], [108, 50], [128, 56]], JOINERS = [[76, 60], [84, 82], [62, 72]]; // CYP450 enzymes, and the enzymes that attach glucuronic acid (UGT), on the smooth endoplasmic reticulum

// ---- what moves -----------------------------------------------------------------------------------------------------------------------------------------
const route = (...pts) => curve(pts), ends = (u, k = 14) => clamp(u * k) * clamp((1 - u) * k);
const cellsIn = (p, sec, k = 1) => { for (let j = 0; j < 6; j++) { const y = H + 14 - turn(j / 6 + sec / 26) * (H + 28), a = noise(j, 1, 61); disc(p, 299 + (a - 0.5) * 22 + Math.sin(y / 34 + j) * 3, y, 10, 0.72 + 0.2 * Math.sin(y / 46 + j), Math.sin(y / 60 + j * 2) * 0.9, k); } };
const albumin = (p, x, y, k = 1) => oval((X, Y, v) => p(X, Y, v, k), x, y, 3.6, 2.4, 0.5, (d, u, v, dx, dy) => (d > 0.8 ? ALB[2] : ALB[Math.round(clamp(9 - dx - dy, 5, 12))]));
const export1 = route([GOLGI[0] + 22, GOLGI[1] - 4], [216, 222], [236, OUT]), rough = route([176, 168], [188, 190], [182, 212]);
function parcels(p, sec) { // proteins: from the rough ER to the Golgi, then in vesicles to the blood
  for (let j = 0; j < 3; j++) { const u = turn(j / 3 + sec / 9), [x, y] = rough.at(u * rough.len); orb(p, x, y, 2.6, ROUGH, ends(u, 8)); }
  for (let j = 0; j < 4; j++) { const u = turn(j / 4 + sec / 14); if (u < 0.55) { const v = u / 0.55, [x, y] = export1.at(v * export1.len); orb(p, x, y, 4, PLATE, clamp(v * 8)); albumin(p, x, y, clamp(v * 8)); } else { const v = (u - 0.55) / 0.45; for (const s of [-1, 1]) albumin(p, lerp(right(OUT) - 2, 300, v), OUT + s * 3 * clamp(v * 5) - v * 34, clamp((1 - v) * 5)); } }
}
const bileRun = (p, sec) => { for (let j = 0; j < 7; j++) { const u = turn(j / 7 + sec / 12), y = lerp(CANAL[1] - 40, CANAL[1] + 40, u); orb(p, CANAL[0] - 1 + Math.sin(u * 9 + j) * 3.4, y, 1.7, BILE.slice(3).concat(BILE.slice(-3)), ends(u, 9)); } };
const SUGAR = Array.from({ length: 11 }, (_, i) => { const [x, y] = STARCH[i % 9]; return { start: turn(i * 0.618034), line: route([322, GLUT + 34 - noise(i, 5, 62) * 60], [right(GLUT) + GAP + 3, GLUT - 1], [right(GLUT), GLUT], [212, lerp(GLUT, y, 0.25)], [x, y]) }; });

function first({ sec = 0, pick = null, fed = true } = {}) {
  const c = new Canvas(W, H); c.data.set(still('first', fed).data); const p = pen(c); cellsIn(p, sec); bileRun(p, sec); parcels(p, sec);
  for (const e of SUGAR) { const u = turn(e.start + sec / 13), v = fed ? u : 1 - u, [x, y] = e.line.at(v * e.line.len); orb(p, x, y, 2.9, SWEET, ends(u, 12)); }
  for (let j = 0; j < 5; j++) { const y = H + 6 - turn(j / 5 + sec / 21) * (H + 12); orb(p, 284 + noise(j, 6, 63) * 36, y, 2.1, fed ? VIOLET : SKY, 0.95); } // the hormone in the blood
  const h = fed ? INS : GLUC, k = 0.5 + 0.5 * Math.sin(sec * 1.3); orb(p, right(h) + 9.5 + (fed ? 1 : -1), h, 2.6, fed ? VIOLET : SKY); for (let j = 0; j < 2; j++) { const u = turn(sec / 5 + j / 2); orb(p, right(h) - 13 - u * 22, h + (fed ? 2 : 1) + Math.sin(u * 6) * 1.6, 1.5, fed ? VIOLET : SKY, ends(u, 5) * (0.75 + 0.25 * k)); } // bound to its receptor, and the signal inside
  return dimFirst(c, pick, fed);
}
const taken = { pigment: route([312, 96], [right(OATP) + GAP + 3, OATP + 4], [right(OATP), OATP], [190, 64], [120, 66], [78, 72]), joined: route([78, 72], [64, 96], [66, 114], [rim(MRP2) + 8, MRP2], [rim(MRP2) - 8, MRP2], [CANAL[0], MRP2 + 16]), salt: route([314, 200], [right(NTCP) + GAP + 3, NTCP + 3], [right(NTCP), NTCP], [204, 202], [150, 190], [96, 184], [rim(BSEP) + 9, BSEP], [rim(BSEP) - 8, BSEP], [CANAL[0], BSEP + 12]) };
const paraIn = route([314, 130], [268, 104], [238, 96], [200, 80], [126, 64]), paraOut = route([84, 78], [150, 82], [214, 88], [242, 104], [272, 118], [316, 90]);
const targets = Object.fromEntries([null, 'over'].map((s) => [s, POOL.filter(([x, y]) => x < 92 || y < 86).slice(0, s ? 3 : 8).map(([x, y]) => route([120, 60], [lerp(120, x, 0.5) + 4, lerp(60, y, 0.5)], [x, y]))])), struck = POWERS.filter((_, i) => HOMES[i]).map(([x, y]) => route([122, 62], [lerp(122, x, 0.5) + (y > 160 ? -26 : 0), lerp(62, y, 0.5)], [x, y]));
function spiky(p, x, y, k = 1) { for (let a = 0; a < 6; a++) for (let r = 2; r < 4.4; r += 0.6) p(x + Math.cos((a * TAU) / 6) * r, y + Math.sin((a * TAU) / 6) * r, TOXIC[8], k); orb(p, x, y, 2.4, TOXIC, k); }
function medicine({ sec = 0, pick = null, dose = null } = {}) {
  const c = new Canvas(W, H), over = dose === 'over'; c.data.set(still('medicine', dose).data); const p = pen(c); cellsIn(p, sec); bileRun(p, sec); parcels(p, sec);
  POOL.slice(0, GUARDS[dose]).forEach(([x, y], i) => orb(p, x + Math.sin(sec * 0.6 + i) * 1.2, y + Math.cos(sec * 0.5 + i * 2) * 1.2, 2.5, GSH));
  for (let j = 0; j < 5; j++) { const u = turn(j / 5 + sec / 20), [x, y] = u < 0.55 ? taken.pigment.at((u / 0.55) * taken.pigment.len) : taken.joined.at(((u - 0.55) / 0.45) * taken.joined.len), k = ends(u, 14); orb(p, x, y, 2.8, PIGMENT, k); if (u >= 0.55) { orb(p, x + 3.4, y - 1.6, 1.6, VIOLET, k); orb(p, x - 3.2, y + 1.8, 1.6, VIOLET, k); } } // bilirubin, with two glucuronic acids after the smooth ER
  for (let j = 0; j < 6; j++) { const u = turn(j / 6 + sec / 18), [x, y] = taken.salt.at(u * taken.salt.len); orb(p, x, y, 2.6, SALT, ends(u, 14)); }
  const many = over ? 10 : 3; for (let j = 0; j < many; j++) { const u = turn(j / many + sec / 12), [x, y] = paraIn.at(u * paraIn.len); orb(p, x + (noise(j, 7, 64) - 0.5) * 6, y + (noise(j, 8, 64) - 0.5) * 9, 2.4, DRUG, ends(u, 12)); }
  for (let j = 0; j < (over ? 4 : 3); j++) { const u = turn(j / (over ? 4 : 3) + 0.2 + sec / 13), [x, y] = paraOut.at(u * paraOut.len); orb(p, x, y, 2.3, DRUG, ends(u, 12)); orb(p, x + 3, y - 1.4, 1.5, VIOLET, ends(u, 12)); } // most of it leaves after glucuronic acid is attached
  if (over) struck.forEach((l, j) => { for (let n = 0; n < 2; n++) { const u = turn(j * 0.39 + n / 2 + sec / 9), [x, y] = l.at(clamp(u * 1.25) * l.len); spiky(p, x, y, ends(u, 9)); } }); // NAPQI reaches the mitochondria
  else for (let j = 0; j < 2; j++) { const v = sec / 11 + j / 2, u = turn(v), l = targets[null][(Math.floor(v) * 2 + j) % targets[null].length], [x, y] = l.at(clamp(u * 1.5) * l.len); if (u < 0.66) spiky(p, x, y, ends(u, 9)); else { orb(p, x, y, 2.6, GSH, clamp((1 - u) * 6)); orb(p, x + 3, y, 1.8, DRUG, clamp((1 - u) * 6)); } } // glutathione catches the little NAPQI there is
  return dimMedicine(c, pick, dose);
}

// ---- names ---------------------------------------------------------------------------------------------------------------------------------------------
const near = (x, y, a, b, r) => Math.hypot(x - a, y - b) < r, onPower = (x, y) => POWERS.some(([a, b, w, l]) => { const u = clamp((x - a) * Math.cos(w) + (y - b) * Math.sin(w), -l, l); return near(x, y, a + u * Math.cos(w), b + u * Math.sin(w), 9); });
const base = (x, y) => { const who = own[at(x, y)]; if (who === 4 || (Math.abs(x - left(y)) < 7 && Math.abs(y - CANAL[1]) < 64)) return 'canal'; if (who === 7 || who === 6 || (x > 266 && Math.abs(y - 202) < 22)) return 'blood'; if (who === 5 || Math.hypot((x - STELLATE[0]) / 9, (y - STELLATE[1]) / 18) < 1) return 'disse'; if (who) return null; if (near(x, y, ...C, CORE + 2)) return 'nucleus'; if (onPower(x, y)) return 'mito'; if (inRough(x, y)) return 'rough'; if (inTubes(x, y)) return 'smooth'; if (Math.hypot((x - GOLGI[0]) / 30, (y - GOLGI[1]) / 18) < 1) return 'golgi'; return null; };
const starch = (state) => STARCH.slice(0, STORE[state]), pool = (state) => POOL.slice(0, GUARDS[state]);
const whereFirst = (x, y, fed) => { if (near(x, y, right(GLUT), GLUT, 11)) return 'glut'; if (near(x, y, right(INS), INS, 13) || near(x, y, right(GLUC), GLUC, 13)) return 'receptor'; const b = base(x, y); if (b) return b; return starch(fed).some(([a, d]) => near(x, y, a, d, 5)) ? 'glycogen' : null; };
const whereMedicine = (x, y, dose) => { if (near(x, y, right(OATP), OATP, 11)) return 'oatp'; if (near(x, y, right(NTCP), NTCP, 11)) return 'ntcp'; if (near(x, y, rim(MRP2) + 4, MRP2, 12)) return 'mrp2'; if (near(x, y, rim(BSEP) + 4, BSEP, 12)) return 'bsep'; const b = base(x, y); if (b === 'golgi') return 'rough'; if (b && b !== 'nucleus') return b; return b ? null : pool(dose).some(([a, d]) => near(x, y, a, d, 6)) ? 'gsh' : null; };
const dimFirst = dimmer(W, H, whereFirst), dimMedicine = dimmer(W, H, whereMedicine);
const spots = { canal: [32, 146], blood: [300, 150], disse: [right(110) + 9, 113], mito: [166, 40], rough: [178, 146], smooth: [92, 66], golgi: GOLGI, nucleus: C };
export const FIRST = { W, H, parts: { ...spots, glut: [right(GLUT), GLUT], receptor: [right(INS), INS], glycogen: STARCH[0] }, draw: first, hit: around(whereFirst, 12) };
export const MEDICINE = { W, H, parts: { canal: spots.canal, blood: spots.blood, disse: STELLATE, mito: spots.mito, rough: spots.rough, smooth: spots.smooth, oatp: [right(OATP), OATP], ntcp: [right(NTCP), NTCP], mrp2: [rim(MRP2) + 1, MRP2], bsep: [rim(BSEP) + 1, BSEP], gsh: POOL[0] }, draw: medicine, hit: around(whereMedicine, 12) };
export const places = { STARCH, POOL, POWERS };
