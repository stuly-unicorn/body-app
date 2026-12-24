// The liver, seen through the ribs. It is a honeycomb of about a hundred cells with rivers of blood in between.
//
//   draw(part, { t, clear, slug }) -> Canvas, W x H, transparent background
//     part   how much of the yearly limit is used: 0 untouched, 1 all of it, more than 1 past the limit
//     t      0 to 1, one loop of the moving parts
//     clear  0 to 1, how clean the blood is. It follows the days since the last drink
//     slug   0 to 1 while a drink travels up the vein, otherwise null
//     hit    { from, k } lights up the cells that changed since `from`, with strength k
import { Canvas, Mask, blob, limb, ellipse, depth, paint, ramp, hex, mix, noise, line } from './pixel.js';
import { C, lerp } from './tissue.js';
import { fine, soft, clamp, TAU } from './gut-kit.js';
import { W, H, R, CX, CY, HILUM, shapeOf, surface, look, CELLS } from './liver-shape.js';

export { W, H };
const N = 13, shades = (...colors) => fine(ramp(...colors), N);
export const LOOKS = [ // what a cell is made of as it goes from healthy to gone
  shades('#1c0310', '#4c0a20', '#8c1a32', '#c4303e', '#ea5a4c', '#ff9a76', '#ffe4c8'), // healthy
  shades('#2e1a0c', '#6e4416', '#a87428', '#d6a53e', '#f0cc68', '#fbe69c', '#fffbe0'), // full of fat
  shades('#300606', '#741010', '#b42214', '#e2491e', '#fa7c30', '#ffb458', '#ffe9b0'), // inflamed
  shades('#1c1016', '#40262c', '#64403f', '#865a52', '#a67a6a', '#c49c88', '#e0c4b0'), // scarred
  shades('#100a10', '#261a20', '#3e2c34', '#584148', '#745a5e', '#927674', '#b49892'), // gone
];
export const SCAR = shades('#3c2c36', '#766270', '#a8949c', '#cdbcbc', '#e8dcd4', '#fbf4ea', '#ffffff');
const CORE = ramp('#ffd766', '#fff0a0', '#ff9a40', '#c8452c', '#3a1a20'), WARM = hex('#ff8a3c'), WHITE = hex('#ffffff');
export const BLOOD = shades('#062a4e', '#0b5c9c', '#1b98dc', '#4fd0fa', '#a8f0ff', '#e8fdff', '#ffffff'), MURK = shades('#2e1a04', '#6a4210', '#a06c1c', '#c8963a', '#e4c06c', '#f6e2a8', '#fff8dc'), DARK = hex('#12080e'), SPOT = hex('#ffe9a8');
const DROP = ramp('#a87a20', '#f0cf6a', '#fff2b4', '#ffffff'), GUARD = ramp('#3a1470', '#8a4cd8');

const SPAN = 0.8, HEAD = 0.45; // every cell takes 80% of the limit to go all the way, and the last one starts at 45%
export const harm = (cell, part) => 4 * clamp((part - cell.turn * HEAD) / SPAN) ** 0.86; // 0 healthy, 1 fat, 2 inflamed, 3 scarred, 4 gone
const between = (list, v) => { const a = Math.min(list.length - 2, Math.floor(v)); return [list[a], list[a + 1], v - a]; };
const swell = (part) => 1 + 0.045 * clamp(part / 0.4) - 0.125 * clamp((part - 0.45) / 0.55) - 0.03 * clamp((part - 1) / 0.4);

// ---- behind the liver ----------------------------------------------------------------------

const TORSO = blob(W, H, [[30, -30], [22, 20], [14, 80], [8, 140], [6, 200], [12, 260], [18, 330], [314, 330], [320, 260], [326, 200], [324, 140], [318, 80], [310, 20], [302, -30]]);
const GALL = blob(W, H, [[142, 196], [154, 206], [152, 226], [142, 246], [128, 255], [115, 249], [113, 234], [121, 214]]);
const BONES = fine(ramp('#142546', '#20406e', '#2e5a92', '#4a80bc', '#7eb0e2'), 7);
const RIBS = [[20, 66], [60, 112], [102, 160], [146, 208], [190, 258]];
const back = (() => { // never changes, so it is painted once
  const c = new Canvas(W, H), rim = depth(TORSO, 7), faint = BONES.map((v) => mix(v, C.flesh, 0.4));
  TORSO.each((x, y) => { const d = rim[y * W + x]; c.set(x, y, mix(C.flesh, C.fleshIn, d < 6 && (d < 3.5 || (x + y) % 2) ? 0.85 : 0)); });
  TORSO.edge().each((x, y) => c.set(x, y, C.rim));
  paint(c, blob(W, H, [[236, 96], [284, 92], [310, 122], [306, 176], [270, 214], [226, 216], [204, 206], [226, 190], [244, 160], [240, 126]]), faint, { round: 14 }); // the stomach, only a shadow here
  for (let y = 4; y < H + 20; y += 27) { paint(c, limb(W, H, [196, y], [220, y], 9), BONES, { round: 8 }); paint(c, limb(W, H, [186, y + 11], [230, y + 11], 3), BONES, { round: 4 }); }
  for (const [y0, y1] of RIBS) for (const way of [-1, 1]) {
    const m = new Mask(W, H), far = way < 0 ? 208 : 122; let last = null;
    for (let i = 0; i <= 26; i++) { const k = i / 26, p = [208 + way * (12 + far * Math.sin((k * Math.PI) / 2)), lerp(y0 - 22, y1, k ** 1.7)]; if (last) limb(W, H, last, p, 4.4 - k * 0.8, 4.4 - k * 0.8, m); last = p; }
    paint(c, m.and(TORSO.shrink(1)), faint, { round: 5 });
  }
  new Mask(W, H).map((i) => !TORSO.d[i]).each((x, y) => { c.data[y * W + x] = -1; });
  return c;
})();
const line2 = (pts, r, m = new Mask(W, H)) => { for (let i = 0; i + 1 < pts.length; i++) limb(W, H, pts[i], pts[i + 1], r, r, m); return m; };
const bend = (a, b, c, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
const VEIN = bend([204, 304], [180, 246], [HILUM[0] + 1, HILUM[1] - 6]), ARTERY = bend([236, 304], [206, 232], [HILUM[0] + 13, HILUM[1] - 10]), DUCT = bend([176, 304], [160, 250], [HILUM[0] - 12, HILUM[1] - 2]), CAVA = bend([166, 60], [166, 26], [172, -12]);
const CYSTIC = bend([146, 204], [158, 214], [164, 222]);

// Shines light along a tube: how far along it every pixel is.
const along = (pts, r) => { const m = line2(pts, r), far = new Float32Array(W * H), side = new Float32Array(W * H); let total = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push((total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
  m.each((x, y) => { let best = 1e9; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, k = clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / (dx * dx + dy * dy)), ox = x + 0.5 - ax - dx * k, oy = y + 0.5 - ay - dy * k, d = Math.hypot(ox, oy); if (d < best) { best = d; far[y * W + x] = lerp(at[i], at[i + 1], k); side[y * W + x] = (d / r) * (ox + oy * 0.4 < 0 ? -1 : 1); } } });
  return { m, far, side, total }; };
const veinTube = along(VEIN, 8.5), cavaTube = along(CAVA, 11), arteryTube = along(ARTERY, 4), ductTube = along(DUCT, 3.6);
const tube = (c, { m, far, side, total }, colors, wave) => {
  m.grow(1).minus(m).each((x, y) => c.set(x, y, colors[0]));
  m.each((x, y) => { const i = y * W + x, s = side[i], v = 7.4 - Math.abs(s + 0.3) * 6 + (Math.abs(s + 0.45) < 0.16 ? 3 : 0) + wave(far[i] / total); c.set(x, y, colors[Math.round(clamp(v + ((x + y) % 2 ? 0.25 : -0.25), 1, N - 1))]); });
};
const RED = shades('#3a0610', '#86121e', '#c62a30', '#ee5a4c', '#ff9a80', '#ffd0bc', '#ffffff'), BILE = shades('#08200f', '#114420', '#1f6e30', '#3c9c40', '#74cc54', '#b8ee80', '#f4ffd8'), SLUDGE = shades('#14140c', '#2c2c16', '#4a4620', '#6a602c', '#8a7c40', '#a89a60', '#c8bc8c');

// ---- the liver itself ------------------------------------------------------------------------

const drops = new Map();
const dropsOf = (cell) => { // where the fat gathers inside a cell
  if (!drops.has(cell.id)) drops.set(cell.id, Array.from({ length: 6 }, (_, i) => { const a = noise(cell.seed, i, 81) * TAU, r = i ? 3 + noise(cell.seed, i, 82) * 3.6 : 0.8; return [Math.cos(a) * r, Math.sin(a) * r, 1.5 + noise(cell.seed, i, 83) * 1.9, noise(cell.seed, i, 84) * 0.5]; }));
  return drops.get(cell.id);
};
const LIGHT = [-0.5, -0.58, 0.64];
const kept = new Map();
function still(part, clear) {
  const key = `${Math.round(part * 400)}:${Math.round(clear * 6)}`; if (kept.has(key)) return kept.get(key);
  const lumps = clamp((part - 0.6) / 0.4), grow = swell(part), mask = shapeOf(grow, lumps * 0.9), { gx, gy, U, V, groove } = surface(mask, grow), c = new Canvas(W, H), cores = [], rivers = [], sore = [], own = new Int16Array(W * H).fill(-1), out = depth(mask, 4), dark = clamp((part - 1) / 0.35);
  mask.each((x, y) => {
    const i = y * W + x, p = look(U[i], V[i]); if (!p) { c.data[i] = LOOKS[0][1]; return; }
    own[i] = p.c.seed; const { c: cell, dx, dy, face, edge, tip } = p, v = harm(cell, part), v2 = p.other ? harm(p.other, part) : v, both = (v + v2) / 2, [a, b, k] = between(LOOKS, v), far = Math.hypot(dx, dy) / R;
    // Light: the big round surface, the soft pillow of each cell, and later the knobs.
    const bevel = clamp(1 - edge / 4.2) * (0.75 + 0.3 * lumps), pillow = 0.34 * far, knob = cell.knob, kx = lumps * clamp((x - CX) / grow + CX - knob[0], -knob[2], knob[2]) / knob[2], ky = lumps * clamp((y - CY) / grow + CY - knob[1], -knob[2], knob[2]) / knob[2], nx = -(gx[i] + groove[i]) * 0.62 + face[0] * bevel + (dx / R) * pillow + kx * 1.5, ny = -gy[i] * 0.62 + face[1] * bevel + (dy / R) * pillow + ky * 1.5, len = Math.hypot(nx, ny, 1);
    const lit = clamp((nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / len), rough = (soft(x, y, 5, 73) - 0.5) * (0.5 + 1.5 * clamp(v - 2));
    let s = 0.5 + lit * 9 + 1.5 - Math.hypot((x - 104) / 1.35, y - 96) * 0.03 + rough + ((x + y) % 2 ? 0.24 : -0.24) - (out[i] < 2 ? 1.4 : 0);
    const shade = (list, n = s) => list[Math.round(clamp(n, 0, N - 1))];
    let color = mix(shade(a), shade(b), k);
    // Fat: round pale drops that fill the cell and later dissolve.
    const fat = clamp(v / 0.5) * clamp((2.6 - v) / 0.9);
    if (fat > 0) for (const [ox, oy, r, late] of dropsOf(cell)) { const g = r * clamp((fat - late * 0.7) / 0.6), qx = dx - ox, qy = dy - oy, d = Math.hypot(qx, qy); if (d < g + 0.4) { const n = d > g - 0.7 ? 0 : qx + qy < -g * 0.7 ? 3 : qx + qy < 0.4 ? 2 : 1; color = mix(color, DROP[n], 0.55 + 0.4 * clamp(lit * 1.3)); } }
    // Inflammation: the borders glow and defenders gather there.
    const hot = clamp((v - 0.9) / 0.8) * clamp((3.2 - v) / 0.9);
    if (hot > 0) { const h = clamp(1 - edge / 5) * hot; color = mix(color, LOOKS[2][Math.round(clamp(s + 1.5, 0, N - 1))], h * 0.85); if (h > 0.05) sore.push(i, h); if (edge < 5.5 && noise(x >> 1, y >> 1, 85) < hot * 0.17) color = GUARD[(x + y) % 2 && noise(x >> 1, y >> 1, 86) < 0.6 ? 1 : 0]; }
    // The core of a healthy cell shines, and glass catches the light.
    const life = clamp(1 - v / 2.7), shine = clamp(1 - far / 0.78) ** 1.35 * life;
    if (shine > 0.03) { const [e, f, g] = between(CORE, Math.min(3.9, v * 1.15)); const light = mix(e, f, g); color = mix(color, light, shine * 0.86); cores.push(i, shine, cell.far, light); }
    if (v < 1.4 && edge > 2.4 && edge < 4 && face[0] * LIGHT[0] + face[1] * LIGHT[1] > 0.55) color = mix(color, WHITE, 0.34 * (1 - v / 1.4) * clamp(lit * 1.2));
    if (v > 3.1 && edge > 2 && noise(cell.seed, Math.floor((Math.atan2(dy, dx) + Math.PI) * 1.6 + far * 1.1), 87) < 0.2 && far > 0.12) color = mix(color, DARK, 0.75 * clamp((v - 3.1) / 0.6)); // cracks
    // Borders: dark seams, later pale scars that are widest around the lumps.
    const scar = clamp((both - 1.7) / 1.5), rim = p.other && p.other.lump !== cell.lump, wide = 0.75 + scar * (rim ? 3.6 + lumps * 1.2 : 1.5 - lumps * 0.8) * (1 - 0.3 * clamp((both - 3.4) / 0.6)) + scar * (soft(x, y, 4, 74) - 0.5) * 1.8;
    if (edge < wide) { const grain = Math.sin((x * face[1] - y * face[0]) * 1.3 + soft(x, y, 6, 75) * 9) * 0.9; color = scar > 0.02 ? mix(mix(color, a[1], 0.7), SCAR[Math.round(clamp(s - 0.6 + grain - clamp(both - 3) * 2.2, 0, N - 1))], clamp(scar * 1.5)) : mix(color, shade(a, s * 0.3), 0.85); }
    // The river between the cells. Scars squeeze it shut.
    const open = clamp((3.3 - both) / 1.6), w = p.width * open * (0.8 + 0.2 * clear);
    if (p.width && open > 0.05 && edge < w + 0.2) rivers.push(i, p.far, clamp(1 - edge / (w + 0.8)), clamp(0.55 + lit * 0.6) * (0.35 + 0.65 * open) * clamp(0.5 + p.flow / 9, 0, 1), clamp(both / 2.2));
    if (tip < 1.7 && edge < 1.7 && !p.width && v < 2) color = mix(color, BILE[8], 0.5 * (1 - v / 2)); // a drop of bile in the quiet corners
    if (dark) color = mix(color, DARK, dark * (0.5 + 0.25 * soft(x, y, 30, 76)));
    if (out[i] < 2.6 && gx[i] + gy[i] < -0.8) color = mix(color, C.rim, out[i] < 1.5 ? 0.6 : 0.3); // the X-ray light catches the far edge
    c.data[i] = color;
  });
  mask.grow(1).minus(mask).each((x, y) => c.set(x, y, mix(LOOKS[0][0], LOOKS[4][0], clamp(part))));
  const glowMap = depth(new Mask(W, H).map((i) => !mask.d[i]), 30), made = { c, cores, rivers, sore, own, mask, glowMap };
  kept.set(key, made); if (kept.size > 5) kept.delete(kept.keys().next().value);
  return made;
}

const HALO = ramp('#ffb84a', '#ffd45a', '#ffa030', '#ff5a2a', '#c02a38', '#5a2048');
export function draw(part, { t = 0, clear = 1, slug = null, hit = null } = {}) {
  const made = still(part, clear), c = new Canvas(W, H), murk = clamp(1 - clear + part * 0.35), health = clamp(1 - part), wave = (far) => 0.5 + 0.5 * Math.cos((far - t) * TAU);
  c.data.set(back.data);
  // Warm light behind the liver, as long as it is well.
  const [ha, hb, hk] = between(HALO, clamp(part) * 4.99), halo = mix(ha, hb, hk), power = (0.2 + 0.5 * health) * (1 - clamp(part - 1) * 2) * (0.92 + 0.08 * Math.cos(t * TAU));
  if (power > 0) TORSO.each((x, y) => { const i = y * W + x, d = made.glowMap[i]; if (!made.mask.d[i] && d < 30) { const near = (1 - d / 30) ** 1.6 * 7, band = Math.floor(near) + (near % 1 > 0.5 && (x + y) % 2 ? 1 : 0); c.data[i] = mix(c.data[i], halo, (band / 7) * power); } });
  // Vessels: blood from the gut comes up blue (cloudy after a drink), clean blood leaves at the top.
  const portal = BLOOD.map((v, k) => mix(v, MURK[k], clamp(murk) * 0.9)), clean = BLOOD.map((v, k) => mix(mix(v, C.gold[Math.min(4, k >> 1)], 0.25 * health), LOOKS[4][k], clamp((part - 0.55) / 0.6) * 0.85)), at = slug === null ? -9 : slug * 1.5;
  tube(c, cavaTube, clean, (k) => (wave(k * 2) * 3 - 1) * (0.25 + 0.75 * health));
  tube(c, arteryTube, RED, (k) => wave(k * 2) * 2 - 1);
  const bile = BILE.map((v, k) => mix(v, SLUDGE[k], clamp(part * 1.1)));
  tube(c, ductTube, bile, (k) => wave(-k * 2) * 2 * health - 1);
  paint(c, line2(CYSTIC, 2.6), bile.filter((_, k) => k % 2 === 0), { round: 3 });
  paint(c, GALL, bile.filter((_, k) => k % 2 === 0), { round: 15, bias: -0.16 });
  GALL.each((x, y) => { if (Math.hypot(x - 125, y - 226) < 3.2 || (Math.hypot(x - 121, y - 236) < 1.6)) c.blend(x, y, WHITE, 0.7 * health + 0.1); });
  tube(c, veinTube, portal, (k) => wave(k * 2) * 3 - 1);
  if (slug !== null) veinTube.m.each((x, y) => { const i = y * W + x, d = Math.abs(veinTube.far[i] / veinTube.total - at); if (d < 0.22) c.data[i] = mix(c.data[i], MURK[Math.round(clamp(9 - Math.abs(veinTube.side[i]) * 5, 0, N - 1))], clamp((0.22 - d) / 0.1) * 0.95); });
  for (let i = 0; i < c.data.length; i++) if (made.c.data[i] >= 0) c.data[i] = made.c.data[i];
  // The moving light: a wave runs from the inlet through the river, and every core it passes lights up.
  const { cores, rivers, sore } = made;
  for (let n = 0; n < cores.length; n += 4) { const k = wave(cores[n + 2] / 120) ** 3 * cores[n + 1]; if (k > 0.04) c.data[cores[n]] = mix(c.data[cores[n]], mix(cores[n + 3], WHITE, 0.6), k * (0.35 + 0.45 * clear)); }
  for (let n = 0; n < rivers.length; n += 5) {
    const [i, far, mid, k, ill] = [rivers[n], rivers[n + 1], rivers[n + 2], rivers[n + 3], rivers[n + 4]], b = wave(far / 60) ** 2, v = Math.round(clamp(1.2 + mid * 4.4 + b * (2 + 2.6 * clear), 0, N - 2)), s = slug === null ? 0 : clamp(1 - Math.abs(far / 150 - (at - 1) * 2.6) / 0.35);
    c.data[i] = mix(c.data[i], mix(BLOOD[v], MURK[v], clamp(Math.max(murk * 0.5, ill * 0.8, s))), k * (0.72 + 0.25 * mid));
  }
  const beat = 0.5 - 0.5 * Math.cos(t * TAU);
  for (let n = 0; n < sore.length; n += 2) c.data[sore[n]] = mix(c.data[sore[n]], WARM, sore[n + 1] * beat * 0.3);
  if (hit && hit.k > 0) {
    const light = new Float32Array(CELLS.size); for (const cell of CELLS.values()) light[cell.seed] = clamp((harm(cell, hit.to ?? part) - harm(cell, hit.from)) * 9) * hit.k;
    for (let i = 0; i < c.data.length; i++) if (made.own[i] >= 0 && light[made.own[i]] > 0.02) c.data[i] = mix(c.data[i], SPOT, light[made.own[i]]);
  }
  return c;
}

// ---- one cell, for the microscope ------------------------------------------------------------

const LIST = [...CELLS.values()], NEIGHBORS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
// The cell under a point of the picture, or null. A tap just beside the liver still counts.
export function cellAt(part, x, y) {
  const { own } = still(part, 1); x = Math.floor(x); y = Math.floor(y);
  for (let r = 0; r <= 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (Math.max(Math.abs(i), Math.abs(j)) === r && X >= 0 && Y >= 0 && X < W && Y < H && own[Y * W + X] >= 0) return own[Y * W + X]; }
  return null;
}
// Without a tap: a large cell close to the inlet, which is where every change shows first.
export const FIRST_CELL = LIST.filter((c) => c.size > 210 && c.x > 90 && c.x < 230).sort((a, b) => a.turn - b.turn)[0].seed;
export function cellState(seed, part) {
  const cell = LIST[seed], grow = swell(part);
  return { seed, v: harm(cell, part), near: NEIGHBORS.map(([q, r]) => { const c = CELLS.get((cell.q + q) * 1000 + cell.r + r); return c ? harm(c, part) : harm(cell, part); }), x: CX + (cell.x - CX) * grow, y: CY + (cell.y - CY) * grow };
}
export const cellCount = CELLS.size;
