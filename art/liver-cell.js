// The microscope view of the liver: one single cell, with its neighbors on the left and a channel of blood on the right.
//
//   draw({ v, near, seed }, { t, clear, slug, hit }) -> Canvas, W x H, with its own background
//     v      0 healthy, 1 full of fat, 2 inflamed, 3 scarred, 4 gone. Fractions are in between
//     near   the same for its six neighbors
//     t, clear, slug  as in art/liver.js.  hit: 0 to 1, a soft light on the cell while it changes
import { Canvas, hex, mix, noise, ramp } from './pixel.js';
import { lerp } from './tissue.js';
import { fine, soft, clamp, turn, TAU } from './gut-kit.js';
import { W, H, LOOKS, SCAR, BLOOD } from './liver.js';

export { W, H };
const CX = 166, CY = 146, R = 132, N = 13, FILM = hex('#04060b'), shades = (...c) => fine(ramp(...c), N), WHITE = hex('#ffffff');
const HOME = [139, 146], AROUND = [[0, -156], [-137, -80], [-139, 76], [2, 157]].map(([x, y]) => [HOME[0] + x, HOME[1] + y]), FAR = [352, 140];
const GOLD = shades('#4a2204', '#9a5a0c', '#e0981c', '#ffc93e', '#ffe88a', '#fffbe0'), POWER = shades('#04252e', '#0a5a68', '#12a0ac', '#3fdcd8', '#a6fff0', '#ffffff'), HURT = shades('#300a04', '#7a1e0c', '#c8481a', '#f58a34', '#ffc87a', '#fff0d0'), HUSK = shades('#0c080c', '#22181e', '#3a2a32', '#544048', '#6e5860', '#8a747a');
const FAT = shades('#7a4c0a', '#c08a20', '#e8bc44', '#f8dc78', '#fff2b8', '#ffffff'), GUARD = shades('#1c1440', '#4a3c8c', '#8878cc', '#bcb0f0', '#e4defc', '#ffffff'), LOBE = shades('#22084a', '#4c1a94', '#7c3cd0', '#a872f0', '#d8b8ff');
const DISC = shades('#30040c', '#7a0c1c', '#bc1e2c', '#e8483c', '#ff8a6c', '#ffd0b8'), BILE = shades('#08200f', '#1a5a2a', '#3c9c40', '#80dc5c', '#c8f890', '#ffffff'), SLUDGE = shades('#14120a', '#3a341a', '#5c5228', '#7a6e3c', '#988c5c', '#b8ae88');
const CLOUD = shades('#2a1804', '#6a4210', '#a87420', '#d8a648', '#f0d088', '#fff4d0'), AMBER = hex('#ffcf5a'), ROPE = shades('#5a1030', '#a82c58', '#e0608a', '#ffa8c0', '#ffe4ec'), HOT = hex('#ff6a2c'), DARK = hex('#0b0609');

const between = (list, v) => { const a = Math.min(list.length - 2, Math.floor(v)); return [list[a], list[a + 1], v - a]; };
const blendRamp = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : a.map((c, i) => mix(c, b[i], k)));
const lane = (y) => 249 + 9 * Math.sin((y - 40) / 52); // the middle of the blood channel
const inLens = (x, y) => (x + 0.5 - CX) ** 2 + (y + 0.5 - CY) ** 2 < R * R;
const wide = (v) => 23 - 15 * clamp((v - 2) / 1.8); // scars squeeze the channel

// ---- small bodies ------------------------------------------------------------------

const penOf = (c) => (x, y, color, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (k <= 0 || !inLens(x, y)) return; const i = y * W + x; c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); };
function sphere(p, x0, y0, r, colors, { k = 1, clip = () => true, spark = true } = {}) { // a round, glossy body, lit from the top left
  if (r < 0.6) return;
  for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
    const dx = (x + 0.5 - x0) / r, dy = (y + 0.5 - y0) / r, d = Math.hypot(dx, dy); if (d > 1 || !clip(x, y)) continue;
    const z = Math.sqrt(1 - d * d); let s = 2.2 + (-dx * 0.5 - dy * 0.6 + z * 0.62) * 8 + ((x + y) % 2 ? 0.25 : -0.25); s += 3.4 * clamp((dx * 0.7 + dy * 0.7 - 0.35) / 0.5) * clamp((0.97 - d) / 0.12); if (d > 1 - 1.3 / r) s = 1.2; // some light shines through to the far side
    p(x, y, colors[Math.round(clamp(s, 0, N - 1))], k);
  }
  if (spark && r > 3) for (const [i, j] of [[0, 0], [1, 0], [0, 1], ...(r > 9 ? [[1, 1], [2, 0], [0, 2], [-1, 1], [1, -1], [2, 1]] : [])]) p(x0 - r * 0.42 + i, y0 - r * 0.46 + j, WHITE, 0.85 * k);
}
function bean(p, x0, y0, a, long, r, colors, { broken = 0, clip = () => true } = {}) { // a power plant: a capsule with folded walls inside
  const cx = Math.cos(a), cy = Math.sin(a);
  for (let y = Math.floor(y0 - long - r - 1); y <= y0 + long + r + 1; y++) for (let x = Math.floor(x0 - long - r - 1); x <= x0 + long + r + 1; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = dx * cx + dy * cy, w = -dx * cy + dy * cx, m = clamp(u, -long, long), d = Math.hypot(u - m, w); if (d > r + 0.4 || !clip(x, y)) continue;
    if (broken > 0 && noise(x >> 1, y >> 1, 91) < broken * 0.3) continue;
    let s = 5.4 - ((dx * 0.55 + dy * 0.75) / r) * 3 + ((x + y) % 2 ? 0.25 : -0.25); if (d > r - 1) s = 1; else if (d < r - 1.8) { const fold = Math.abs(((u + 40) % 5) - 2.5 - (w > 0 ? 0.6 : -0.6)); s = fold < 1 && Math.sign(w) === (Math.floor((u + 40) / 5) % 2 ? 1 : -1) * 1 ? 9.6 : fold < 1 ? 8.2 : 4; }
    p(x, y, colors[Math.round(clamp(s, 0, N - 1))]);
  }
}
function guard(p, x0, y0, r, seed) { // a defender from the blood, with its lobed core
  if (r < 2) return; sphere(p, x0, y0, r, GUARD, { spark: false });
  for (let i = 0; i < 9; i++) p(x0 + (noise(seed, i, 92) - 0.5) * r * 1.5, y0 + (noise(seed, i, 93) - 0.5) * r * 1.5, LOBE[9], 0.7);
  for (let i = 0; i < 3; i++) { const a = seed * 1.7 + i * 1.9; sphere(p, x0 + Math.cos(a) * r * 0.38, y0 + Math.sin(a) * r * 0.38, r * 0.36, LOBE, { spark: false }); }
}
function rope(p, pts, r, colors, k = 1) { // a wavy fiber
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1, nx = -(by - ay) / n, ny = (bx - ax) / n; for (let q = 0; q <= n; q += 0.6) for (let o = -r - 1; o <= r + 1; o += 0.6) { const s = Math.abs(o) > r ? 0 : 7 - (o * (nx * 0.6 + ny * 0.8) * 3.4) / r + (Math.floor((q + i * n + o) / 2.4) % 2 ? 1 : -1); p(lerp(ax, bx, q / n) + nx * o, lerp(ay, by, q / n) + ny * o, colors[Math.round(clamp(s, 0, colors.length - 1))], k * (Math.abs(o) > r ? 0.6 : 1)); } }
}

// ---- where everything is --------------------------------------------------------------

// For every pixel: whose it is (0 the cell itself, 1 to 4 neighbors, 5 the far side, 6 the wall of the channel, 7 blood, 8 a fiber across the blood) and how
// far it is from the border.
function ground(v, seed) {
  const own = new Uint8Array(W * H), edge = new Float32Array(W * H), big = 7 * clamp(v - 0.7) * clamp((3.4 - v) / 1.1) - 9 * clamp((v - 2.7) / 1.3), w = wide(v);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inLens(x, y)) continue;
    const i = y * W + x, X = x + (soft(x, y, 30, 94 + (seed % 7)) - 0.5) * 9, Y = y + (soft(x, y, 30, 101 + (seed % 7)) - 0.5) * 9, o = x + 0.5 - lane(y);
    if (Math.abs(o) < w) { own[i] = 7; edge[i] = w - Math.abs(o); continue; } if (Math.abs(o) < w + 4.5) { own[i] = 6; edge[i] = Math.abs(o) - w; continue; }
    if (o > 0) { own[i] = 5; edge[i] = o - w - 7; continue; }
    const d = Math.hypot(X - HOME[0], Y - HOME[1]); let who = 0, best = d - big; AROUND.forEach(([ax, ay], n) => { const q = Math.hypot(X - ax, Y - ay); if (q < best) { best = q; who = n + 1; } });
    // How far to every border, with the corners rounded off.
    let sum = 0; const me = who ? AROUND[who - 1] : HOME, mine = Math.hypot(X - me[0], Y - me[1]) - (who ? 0 : big);
    for (const [n, [ax, ay]] of [HOME, ...AROUND].entries()) if (n !== who) sum += Math.exp(-(Math.hypot(X - ax, Y - ay) - (n ? 0 : big) - mine) / 2 / 5);
    sum += Math.exp(-(-o - w - 8 + Math.min(0, big)) / 5);
    own[i] = who; edge[i] = -5 * Math.log(sum) - 1.5 - (who ? 0 : 5 * clamp((v - 2.8) / 1.2));
  }
  return { own, edge };
}
const placed = (seed, many, apart, test) => { const out = []; for (let i = 0; i < 900 && out.length < many; i++) { const x = CX - R + noise(i, seed, 95) * 2 * R, y = CY - R + noise(i, seed, 96) * 2 * R; if (inLens(x, y) && test(x, y) && out.every((q) => Math.hypot(q[0] - x, q[1] - y) > apart)) out.push([x, y, noise(i, seed, 97) * TAU, noise(i, seed, 98)]); } return out; };
const homes = new Map();
function places(seed) { // the same for every state of a cell, so it is recognizably the same one
  if (homes.has(seed)) return homes.get(seed);
  const { own, edge } = ground(0, seed), at = (x, y) => Math.floor(y) * W + Math.floor(x), a = noise(seed, 1, 99) * TAU, stack = [HOME[0] - 47 + (seed % 3) * 4, HOME[1] - 30 + (seed % 5) * 14];
  const made = { plants: placed(seed, 24, 19.5, (x, y) => own[at(x, y)] === 0 && edge[at(x, y)] > 11 && Math.hypot(x - HOME[0], y - HOME[1]) > 31 && Math.hypot(x - stack[0], y - stack[1]) > 21), stack, others: placed(seed + 500, 40, 19, (x, y) => [1, 2, 3, 4, 5].includes(own[at(x, y)]) && edge[at(x, y)] > 9),
    drops: [[HOME[0] + Math.cos(a) * 15, HOME[1] + Math.sin(a) * 13, 0, 0.3, 33], ...placed(seed + 900, 15, 17, (x, y) => own[at(x, y)] === 0 && edge[at(x, y)] > 12 && Math.hypot(x - HOME[0] + Math.cos(a) * 49, y - HOME[1] + Math.sin(a) * 45) > 29 && Math.hypot(x - HOME[0] - Math.cos(a) * 15, y - HOME[1] - Math.sin(a) * 13) > 38).map((p, k) => [p[0], p[1], 0, 0.02 + k * 0.036, 5 + p[3] * 8])],
    from: [HOME[0] + 4, HOME[1] - 1], to: [HOME[0] - Math.cos(a) * 49, HOME[1] - Math.sin(a) * 45] };
  homes.set(seed, made); if (homes.size > 6) homes.delete(homes.keys().next().value);
  return made;
}

// ---- the still part ----------------------------------------------------------------------

const kept = new Map();
function still({ v, near, seed }, clear) {
  const key = `${seed}:${Math.round(v * 50)}:${near.map((n) => Math.round(n * 5)).join()}:${Math.round(clear * 5)}`; if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H), p = penOf(c), { own, edge } = ground(v, seed), { plants, others, drops, from, to, stack } = places(seed), fat = clamp(v / 1.05), melt = clamp((3.3 - v) / 1.1), hot = clamp((v - 0.8) / 0.9) * clamp((3.5 - v) / 0.8), scar = clamp((v - 1.9) / 1.6), gone = clamp((v - 3) / 0.95), life = clamp(1 - v / 3.2);
  c.data.fill(FILM);
  const states = [v, near[4], near[3], near[2], near[1], near[0]], push = clamp((v - 0.25) / 0.8), core = [lerp(from[0], to[0], push), lerp(from[1], to[1], push)], size = 21 - 3 * push - 7 * gone, blood = blendRamp(BLOOD, CLOUD, (1 - clear) * 0.95 + scar * 0.15), powers = [], flow = [], glowing = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inLens(x, y)) continue;
    const i = y * W + x, who = own[i], e = edge[i], chk = (x + y) % 2 ? 0.25 : -0.25; let color;
    if (who === 7) { // blood: darker along the walls
      const s = 0.7 + clamp(e / 15) * 2.7 + (soft(x, y, 9, 103) - 0.5) * 1.2 + chk; color = blood[Math.round(clamp(s, 0, N - 1))]; flow.push(i, x, y, clamp(e / 8));
    } else if (who === 6) { // the thin wall, with its little windows
      const gap = scar < 0.5 && (y + (x > lane(y) ? 9 : 0)) % 19 < 4; color = gap ? blood[2] : mix(LOOKS[0][Math.round(clamp(8.4 - Math.abs(e - 2.2) * 2 + chk, 0, N - 1))], SCAR[6], scar * 0.9);
    } else {
      const state = states[who], [a, b, k] = between(LOOKS, state), px = (edge[i + 1] ?? e) - (edge[i - 1] ?? e), py = (edge[i + W] ?? e) - (edge[i - W] ?? e), slope = clamp(1 - e / 26) * 1.15, lit = (px * slope * 0.36 + py * slope * 0.42 + 0.62) / Math.hypot(slope * 0.8, 1);
      if (e < 0) { const o = Math.abs(e); color = scar > 0.02 ? mix(LOOKS[0][1], SCAR[Math.round(clamp(5 + Math.sin(o * 1.5 + soft(x, y, 16, 104) * 9) * 2.6 + (soft(x, y, 5, 124) - 0.5) * 2 + chk - gone * 2.6, 0, N - 1))], clamp(scar * 1.6)) : LOOKS[0][o > 0.8 ? 0 : 1]; c.data[i] = color; continue; }
      const grain = (soft(x, y, 6, 105) - 0.5) * 1.5 + (soft(x, y, 17, 106) - 0.5) * 1.8, s = (who ? 1.4 : 2.7) + lit * 5.2 + grain + chk - (who === 5 ? 0.8 : 0); color = mix(a[Math.round(clamp(s, 0, N - 1))], b[Math.round(clamp(s, 0, N - 1))], k);
      if (e < 2.4) color = mix(color, state > 2.6 ? SCAR[6] : hex('#ffd0b8'), e < 1.2 ? 0.62 : 0.3); // the membrane catches light
      if (!who) {
        const dx = x + 0.5 - core[0], dy = y + 0.5 - core[1], d = Math.hypot(dx, dy), folds = Math.sin(d * 1.02 + 2.2 * Math.sin(Math.atan2(dy, dx) * 4 + seed) + soft(x, y, 14, 107) * 5);
        const warm = clamp(1 - (d - size) / 46) ** 1.5 * 0.58 * life; if (warm > 0) { color = mix(color, GOLD[8], warm); glowing.push(i, warm); }
        if (d > size + 3 && d < size + 25 && folds > 0.45) color = mix(color, folds > 0.8 ? a[1] : a[10], 0.5 * clamp((size + 25 - d) / 8) * clamp(1.4 - v)); // layered folds around the core, where proteins are made
        else if (noise(x, y, 108) < 0.02 * clamp(1.2 - v)) color = mix(color, GOLD[10], 0.8); // stored sugar
        if (hot > 0) color = mix(color, LOOKS[2][Math.round(clamp(s + 1.4, 0, N - 1))], clamp(1 - e / 15) * hot * 0.75);
        if (-(x + 0.5 - lane(y)) - wide(v) < 17 && e < 5 && (y >> 1) % 3 === 0 && v < 2.4) color = mix(color, hex('#ffd8c0'), 0.55); // tiny fingers that reach for the blood
      }
    }
    c.data[i] = color;
  }
  // Bile leaves between the cells, away from the blood.
  const bile = blendRamp(BILE, SLUDGE, clamp(v / 2.4));
  for (let y = 0; y < H; y++) for (let x = 0; x < 200; x++) { const i = y * W + x; if (own[i] > 4 || !inLens(x, y) || edge[i] > 3.4 || scar > 0.85) continue; const near2 = Math.hypot(x - HOME[0] + 79, y - HOME[1] + 3), w = 1.2 + 3.4 * clamp(1 - near2 / 52) * (1 - scar); if (edge[i] < w - 1.2 && near2 < 84) { p(x, y, bile[Math.round(clamp(7.5 - edge[i] * 1.6, 1, N - 1))], (1 - scar) * clamp((84 - near2) / 12)); if (v < 2) powers.push(i, 2, y / 90); } }
  // Power plants.
  const inside = (n) => (x, y) => inLens(x, y) && (n ? own[y * W + x] !== 0 && own[y * W + x] < 6 : own[y * W + x] === 0) && edge[y * W + x] > 1.5;
  for (const [x, y, a, n] of others) { const s = states[own[Math.floor(y) * W + Math.floor(x)]] ?? 0; if (s > 0.35 && n < 0.72 * clamp(s) && s < 3) sphere(p, x, y, 4 + n * 9 * clamp(s), FAT, { clip: inside(1), k: 0.8 }); else bean(p, x, y, a, 5, 4, blendRamp(blendRamp(POWER, HURT, clamp(s - 0.6)), HUSK, clamp((s - 2.2) / 1.2)).map((q) => mix(q, LOOKS[0][2], 0.45)), { clip: inside(1), broken: clamp((s - 3) / 1) }); }
  const tint = blendRamp(blendRamp(POWER, HURT, clamp((v - 0.9) / 0.9)), HUSK, clamp((v - 2.3) / 1.1));
  for (const [x, y, a, n] of plants) { const pull = 1 - 0.13 * clamp((v - 2.7) / 1.3); bean(p, HOME[0] + (x - HOME[0]) * pull, HOME[1] + (y - HOME[1]) * pull, a, 6 + n * 2.4, 5 + 1.4 * hot, tint, { clip: inside(0), broken: gone }); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (own[i] === 0 && inLens(x, y) && v < 2.6 && c.data[i] === tint[10]) powers.push(i, 0, noise(x >> 4, y >> 4, 109)); }
  // The packing station: a stack of curved plates that sends off little parcels.
  const plates = blendRamp(blendRamp(shades('#4a1238', '#94285e', '#d85a86', '#ffa0a8', '#ffd8c8'), HURT, clamp(v - 1)), HUSK, clamp((v - 2.2) / 1.2)), whole = clamp((3.4 - v) / 0.8);
  if (whole > 0) { for (let n = 0; n < 5; n++) { const q = 9 + n * 4.6; for (let k = -0.75 + n * 0.04; k <= 0.75 - n * 0.04; k += 0.02) for (let o = -1.5; o <= 1.5; o += 0.5) { const x = stack[0] - 16 + Math.cos(k) * (q + o + 6), y = stack[1] + Math.sin(k) * (q + o + 12); if (inside(0)(Math.floor(x), Math.floor(y))) p(x, y, plates[Math.round(clamp(8 - o * 3 - n * 0.5, 0, N - 1))], whole); } } for (const [i, j, r] of [[17, -12, 2.4], [20, 3, 3], [16, 15, 2.2], [-9, -13, 2.2], [-10, 12, 2.6]]) sphere(p, stack[0] + i, stack[1] + j, r, plates, { clip: inside(0), spark: false, k: whole }); }
  // The core: a golden ball. Fat pushes it aside, and later it shrivels.
  sphere(p, core[0], core[1], size, blendRamp(blendRamp(GOLD, HURT, clamp((v - 1.4) / 1.2) * 0.8), HUSK, clamp((v - 2.6) / 1.1)), { spark: v < 2.6 });
  for (let i = 0; i < 26; i++) { const a = noise(i, seed, 110) * TAU, d = Math.sqrt(noise(i, seed, 111)) * (size - 5); p(core[0] + Math.cos(a) * d, core[1] + Math.sin(a) * d, GOLD[1], 0.45 * life + 0.1); p(core[0] + Math.cos(a) * d + 1, core[1] + Math.sin(a) * d, GOLD[2], 0.4 * life); }
  sphere(p, core[0] + 4, core[1] + 3, 5.4 - 2 * gone, blendRamp(HURT, HUSK, clamp((v - 2.4) / 1.2)), { spark: false, k: 0.9 });
  // Fat.
  for (const [x, y, , late, r] of [...drops].reverse()) sphere(p, x, y, r * clamp((fat - late) / 0.5) ** 0.7 * melt ** 0.6, FAT, { clip: inside(0), k: 0.94 });
  // Knotted ropes inside a cell in trouble.
  if (v > 1.3 && v < 3.7) for (let n = 0; n < 4; n++) { const [x, y, a] = plants[(n * 4 + 1) % plants.length], k = clamp(v - 1.3 - n * 0.2) * clamp((3.7 - v) / 0.5); if (k > 0.1) rope(p, Array.from({ length: 9 }, (_, i) => [x + (i - 4) * 4.2 * Math.cos(a + 1) + Math.sin(i * 1.9) * 4, y + (i - 4) * 4.2 * Math.sin(a + 1) + Math.cos(i * 1.6) * 4]), 1.7, ROPE, k); }
  // Cracks and holes in what is left.
  if (gone > 0) for (let n = 0; n < 9; n++) { let [x, y] = [HOME[0] + (noise(n, seed, 112) - 0.5) * 90, HOME[1] + (noise(n, seed, 113) - 0.5) * 90], a = noise(n, seed, 114) * TAU; for (let i = 0; i < 30 * gone; i++) { x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.3; a += (noise(i >> 2, n, 115) - 0.5) * 0.9 + (i % 7 === 0 ? (noise(i, n, 125) - 0.5) * 2 : 0); if (inside(0)(Math.floor(x), Math.floor(y))) { p(x, y, DARK, 0.9); p(x + 1, y, DARK, 0.9); p(x, y + 1, LOOKS[4][9], 0.5); } } }
  // Long pale fibers grow right across.
  for (let n = 0; n < 8; n++) { const k = clamp(scar * 1.5 - n * 0.09); if (k <= 0.05) continue; const a = noise(n, seed, 116) * 2.4 - 1.2 + (n % 2 ? Math.PI / 2 : 0), off = (noise(n, seed, 117) < 0.5 ? -1 : 1) * (62 + noise(n, seed, 118) * 46), pts = Array.from({ length: 26 }, (_, i) => { const s = (i - 12.5) * 11.5, w = Math.sin(i * 0.7 + n * 2) * 6; return [CX - 12 + Math.cos(a) * s - Math.sin(a) * (off + w), CY + Math.sin(a) * s + Math.cos(a) * (off + w)]; }); rope((x, y, q, m) => { p(x, y, q, m); x = Math.floor(x); y = Math.floor(y); if (inLens(x, y) && own[y * W + x] === 7) own[y * W + x] = 8; }, pts.slice(0, Math.ceil(26 * clamp(k * 1.6))), 1.4 + 1.5 * k, SCAR.map((q) => mix(q, LOOKS[4][4], gone * 0.35))); }
  const made = { c, own, edge, powers, flow, glowing, core, size, hot, life, scar, blood, v };
  kept.set(key, made); if (kept.size > 4) kept.delete(kept.keys().next().value);
  return made;
}

// ---- the lens and the moving part -------------------------------------------------------------

let glass = null;
function lens() { // the darker edge of the glass with faint measuring ticks, and the metal ring
  const over = [], ring = [], metal = shades('#0a0c20', '#1c2450', '#38488c', '#6a80c8', '#b0c4f0', '#e8f2ff');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.hypot(dx, dy), i = y * W + x, a = turn(Math.atan2(dy, dx) / TAU), lit = (-dx * 0.6 - dy * 0.8) / d; if (d > R + 9) continue;
    if (d >= R) { const k = d - R; ring.push([i, k < 1.2 ? hex('#d8fbff') : k < 2.6 ? mix(hex('#3cc4f0'), hex('#ffb46a'), 0.5 - lit * 0.4) : metal[Math.round(clamp(k > 7.8 ? 0 : 4.4 + lit * 4 + (k > 6 ? -1.4 : k > 4 && k < 5 ? 1.4 : 0), 0, N - 1))]]); continue; }
    const e = R - d; if (e < 24) { let color = hex('#070518'), v = (1 - e / 24) ** 2 * 0.62; if (e < 4) { color = hex('#58d4ff'); v = 0.1 + (1 - e / 4) * 0.36; } const tick = a * 72, off = Math.abs(tick - Math.round(tick)) * TAU * d / 72, long = Math.round(tick) % 6 === 0; if (e > 2 && e < (long ? 10 : 5.5) && off < 0.62) { color = hex('#dffaff'); v = long ? 0.62 : 0.4; } if (v > 0.02) over.push([i, color, v]); }
    if (d > 111 && d < 118 && ((a > 0.565 && a < 0.665) || (a > 0.68 && a < 0.695))) over.push([i, WHITE, 0.16 * (1 - Math.abs(d - 114.5) / 3.8)]);
  }
  return { over, ring };
}
export function draw(cell, { t = 0, clear = 1, slug = null, hit = 0 } = {}) {
  glass ??= lens();
  const made = still(cell, clear), c = new Canvas(W, H), p = penOf(c), { v } = made, wave = (k) => 0.5 + 0.5 * Math.cos((k - t) * TAU), w = wide(v), top = CY - R - 16, tall = 2 * R + 32;
  c.data.set(made.c.data);
  // Light in the blood, and a cloud of amber while a drink passes.
  for (let n = 0; n < made.flow.length; n += 4) { const i = made.flow[n]; if (made.own[i] !== 7) continue; const x = made.flow[n + 1], y = made.flow[n + 2], k = wave(-y / 88 + soft(x, y, 20, 119) * 0.4) ** 3 * made.flow[n + 3], s = slug === null ? 0 : clamp(1 - Math.abs((CY + R - y) / (2 * R) - (slug * 1.5 - 0.25)) / 0.26); let q = mix(c.data[i], made.blood[8], k * (0.16 + 0.3 * clear)); if (s > 0) q = mix(q, CLOUD[Math.round(5 + 4 * made.flow[n + 3])], s * 0.85); c.data[i] = q; }
  // Red blood cells drift past. Fewer get through as the scars close in.
  const many = 11, slots = Math.round(many * (1 - 0.55 * made.scar));
  for (let n = 0; n < many; n++) { if (n >= slots) continue; const y = CY + R + 16 - turn(n / many + (t * 2) / many) * tall, x = lane(y) + (noise(n % 11, 4, 120) - 0.5) * (w - 11) * 1.5, r = Math.min(10.5, w * 0.66);
    // the picture repeats: after one loop every cell has moved on by two places, so shape and size depend on the place only
    disc(p, x, y, r, 0.72 + 0.24 * Math.sin((y / tall) * TAU * 1.5), Math.sin((y / tall) * TAU) * 0.9, made.own); }
  // Specks of alcohol in cloudy blood.
  const specks = Math.round(16 * (1 - clear)) + (slug === null ? 0 : 18); for (let n = 0; n < specks; n++) { const y = CY + R + 10 - turn(noise(n, 1, 122) + t) * (tall - 12), x = lane(y) + (noise(n, 2, 123) - 0.5) * (2 * w - 8); p(x, y, AMBER, 0.95); p(x + 1, y, AMBER, 0.7); p(x, y + 1, AMBER, 0.55); }
  // Power plants and the core glow in turn, and bile runs off.
  for (let n = 0; n < made.powers.length; n += 3) { const i = made.powers[n], kind = made.powers[n + 1], k = wave(made.powers[n + 2]) ** 2; c.data[i] = mix(c.data[i], kind ? BILE[10] : v < 1 ? WHITE : AMBER, k * (kind ? 0.35 : 0.6) * made.life); }
  const beat = 0.5 - 0.5 * Math.cos(t * TAU); for (let n = 0; n < made.glowing.length; n += 2) c.data[made.glowing[n]] = mix(c.data[made.glowing[n]], GOLD[9], made.glowing[n + 1] * beat * 0.4);
  // Defenders squeeze out of the blood toward a cell that calls for help.
  if (made.hot > 0) [[-1.05, -44], [-1.25, 6], [-1.1, 52], [-2.2, -18], [-2.1, 34], [-3, 8]].forEach(([o, y], n) => { const k = clamp(made.hot * 5.4 - n * 0.8); if (k > 0) guard(p, lane(CY + y) + o * w + Math.sin(t * TAU + n * 2) * 1.4, CY + y + Math.cos(t * TAU + n) * 1.6, 10 * k, n + 1); });
  if (made.hot > 0 || hit > 0) for (let i = 0; i < c.data.length; i++) if (made.own[i] === 0 && made.edge[i] > 0) { if (made.hot > 0 && made.edge[i] < 9) c.data[i] = mix(c.data[i], HOT, (1 - made.edge[i] / 9) * made.hot * beat * 0.32); if (hit > 0) c.data[i] = mix(c.data[i], hex('#ffe9a8'), hit * (0.45 + 0.55 * clamp(1 - made.edge[i] / 16))); }
  for (const [i, color, k] of glass.over) c.data[i] = mix(c.data[i], color, k);
  for (const [i, color] of glass.ring) c.data[i] = color;
  return c;
}
function disc(p, x0, y0, r, flat, a, own) { // a red blood cell: a coin with a dip in the middle
  const cx = Math.cos(a), cy = Math.sin(a);
  for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
    if (!inLens(x, y) || own[y * W + x] !== 7) continue; const dx = x + 0.5 - x0, dy = y + 0.5 - y0, u = (dx * cx + dy * cy) / r, q = (-dx * cy + dy * cx) / (r * flat), d = Math.hypot(u, q); if (d > 1) continue;
    const s = d > 1 - 1.2 / r ? 1.4 : d > 0.45 ? 6.8 - (dx * 0.5 + dy * 0.7) / r * 3.4 : 3.6 + (dx * 0.5 + dy * 0.7) / r * 3; p(x, y, DISC[Math.round(clamp(s + ((x + y) % 2 ? 0.25 : -0.25), 0, N - 1))]);
  }
}

// Zooming in from the whole liver (a) to the cell (b). p runs 0 to 1: a lens opens where the liver was tapped, slides to the
// middle, and the honeycomb inside it grows until the cell itself appears.
export function zoom(a, b, p, [fx, fy]) {
  if (p <= 0) return a; if (p >= 1) return b;
  const out = new Canvas(W, H), ease = p * p * (3 - 2 * p), big = 1 + ease * 7, r = 7 + (R + 2) * ease ** 0.8, over = clamp((p - 0.52) / 0.36), mx = lerp(fx, CX, ease), my = lerp(fy, CY, ease), line = [hex('#d8fbff'), hex('#3cc4f0'), hex('#38488c')];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); let v;
    if (d > r + 4) v = mix(a.data[i], b.data[i], ease); else if (d > r) v = line[d < r + 1.4 ? 0 : d < r + 2.8 ? 1 : 2];
    else { const u = clamp(Math.floor(fx + (x - mx) / big), 0, W - 1), w = clamp(Math.floor(fy + (y - my) / big), 0, H - 1); v = noise(x >> 1, y >> 1, 6) < over ? b.data[i] : a.data[w * W + u]; }
    out.data[i] = v;
  }
  return out;
}
