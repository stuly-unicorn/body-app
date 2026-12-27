// The heart from the front, beating. The person faces us, so its left side is on our right.
//
//   draw(part, { t, slug }) -> Canvas, W x H, transparent background
//     part   how much plaque there is: 0 clean, 1 closed
//     t      0 to 1, one loop: three heartbeats
//     slug   0 to 1 while fat from a meal runs through the coronary arteries, otherwise null
//
// The still picture is painted once for every state. Each beat then squeezes the finished pixels, most at the chambers and not at all at the top of the big vessels.
import { Canvas, Mask, blob, curve, depth, hex, limb, mix, noise, ramp } from './pixel.js';
import { C, lerp } from './tissue.js';
import { fine, soft, clamp, turn, TAU } from './gut-kit.js';

export const W = 332, H = 288;
const N = 13, shades = (...c) => fine(ramp(...c), N), B = (p) => blob(W, H, p), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const MEAT = shades('#2a0610', '#5e1220', '#96222c', '#c23c3c', '#e2645a', '#f79a84', '#ffd8c4'), ATRIUM = shades('#260a1c', '#561830', '#8a2c42', '#b44a56', '#d87870', '#f2ac98', '#ffe0d0');
const RED = shades('#3a0610', '#86121e', '#c62a30', '#ee5a4c', '#ff9a80', '#ffd0bc', '#ffffff'), BLUE = shades('#0c1440', '#1e3278', '#3558ae', '#5c86d6', '#92b6f0', '#c8def8', '#ffffff'), CROWN = shades('#5a0a14', '#a81c26', '#e23c38', '#ff7a5c', '#ffb898', '#ffe6d4', '#ffffff');
const FAT = shades('#4a3208', '#8a641a', '#c0962e', '#e2be54', '#f4da84', '#fdf0b8', '#ffffff'), PALE = shades('#241a26', '#4a3a48', '#74606a', '#9a848a', '#bca6a6', '#d8c6c0', '#f0e4dc'), DEAD = shades('#100a14', '#241828', '#3a283a', '#523c4c', '#6a5260', '#846a74', '#a08890');
const GLOW = hex('#ff7a5a'), WHITE = hex('#ffffff'), BRIGHT = hex('#ffd9c0'), DROP = hex('#ffe27a'), SEAM = hex('#1c0410');

// ---- shapes ---------------------------------------------------------------------------------
const tube = (pts, r1, r2 = r1) => { const p = curve(pts, false, 10), m = new Mask(W, H); for (let i = 1; i < p.length; i++) limb(W, H, p[i - 1], p[i], lerp(r1, r2, (i - 1) / p.length), lerp(r1, r2, i / p.length), m); return m; };
const VENTRICLES = B([[121, 142], [142, 122], [172, 110], [206, 108], [236, 120], [257, 146], [266, 180], [264, 214], [254, 244], [238, 263], [218, 268], [188, 259], [150, 246], [116, 230], [99, 208], [101, 176]]);
const ATRIUM_R = B([[96, 88], [116, 92], [130, 108], [130, 132], [120, 160], [111, 188], [104, 210], [88, 206], [74, 184], [67, 154], [69, 122], [80, 100]]);
const EAR_R = B([[112, 100], [130, 96], [148, 104], [156, 118], [148, 130], [136, 128], [130, 138], [120, 132], [114, 118]]), EAR_L = B([[214, 98], [226, 90], [243, 92], [254, 104], [256, 118], [248, 124], [241, 118], [234, 126], [226, 117], [219, 118], [212, 110]]);
const CONE = B([[158, 118], [170, 100], [186, 92], [203, 98], [210, 114], [206, 138], [190, 152], [166, 148], [154, 134]]); // where the right chamber leads into the lung artery
const TREE = { // front to back is the order of painting
  lad: [[196, 116], [203, 132], [208, 150], [213, 170], [221, 192], [231, 214], [239, 236], [242, 256]],
  rca: [[152, 122], [138, 131], [127, 146], [119, 166], [111, 186], [107, 206], [114, 224], [132, 234]],
  circ: [[197, 117], [212, 117], [230, 124], [246, 136], [258, 154]],
  d1: [[205, 140], [221, 149], [237, 164], [249, 184]], d2: [[214, 172], [230, 183], [244, 202], [253, 222]], d3: [[226, 204], [239, 214], [250, 234]],
  s1: [[210, 158], [196, 166], [183, 178]], s2: [[222, 194], [206, 200], [194, 212]], conus: [[146, 126], [154, 142], [168, 154]],
  d4: [[208, 150], [222, 166], [232, 182]], s3: [[232, 216], [220, 226], [210, 240]], s4: [[206, 142], [194, 148], [180, 158], [172, 170]], rv3: [[108, 206], [122, 214], [138, 224]], m2: [[164, 240], [172, 230], [186, 226]], ob: [[246, 136], [252, 152], [258, 172], [259, 192]], sad: [[122, 156], [108, 148], [94, 150], [82, 160]],
  marginal: [[108, 210], [134, 226], [164, 240], [196, 250]], rv: [[121, 162], [138, 174], [152, 192], [160, 210]], rv2: [[112, 184], [128, 198], [142, 214]],
};
const VEINS = [[[206, 122], [213, 146], [219, 168], [228, 190], [238, 212], [247, 236]], [[219, 168], [236, 172], [252, 192]], [[124, 172], [146, 190], [170, 202]], [[228, 190], [246, 212]], [[120, 214], [150, 230], [182, 242]]];
const THICK = { lad: [3.7, 1.2], rca: [3.8, 1.6], circ: [3.1, 1.8], d1: [2.2, 1], d2: [2.1, 1], d3: [1.6, 0.8], s1: [1.6, 0.7], s2: [1.5, 0.7], conus: [1.6, 0.7], marginal: [2.2, 1], rv: [1.7, 0.7], rv2: [1.5, 0.6], d4: [1.3, 0.5], s3: [1.2, 0.5], s4: [1.2, 0.5], rv3: [1.2, 0.5], m2: [1.1, 0.5], ob: [1.9, 0.8], sad: [1.2, 0.5] };
const START = { lad: 0, rca: 0, circ: 0.02, d1: 0.17, d2: 0.38, d3: 0.62, s1: 0.28, s2: 0.54, conus: 0.05, marginal: 0.62, rv: 0.3, rv2: 0.45, d4: 0.24, s3: 0.68, s4: 0.2, rv3: 0.62, m2: 0.8, ob: 0.35, sad: 0.25 }; // how far from the aorta each branch begins

// Plaque along the arteries: [artery, place 0 to 1, when it starts, how big it gets]. The first is the one the lens looks into.
const SPOTS = [['lad', 0.27, 0, 1], ['rca', 0.3, 0.16, 0.8], ['circ', 0.45, 0.28, 0.7], ['lad', 0.6, 0.4, 0.75], ['rca', 0.72, 0.5, 0.8], ['d1', 0.4, 0.58, 0.6], ['marginal', 0.35, 0.68, 0.6], ['d2', 0.45, 0.76, 0.6], ['rv', 0.4, 0.84, 0.5]];
const along = (pts, k) => { const p = curve(pts, false, 12), f = clamp(k) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)); return [lerp(p[i][0], p[i + 1][0], f - i), lerp(p[i][1], p[i + 1][1], f - i)]; };
export const LENS = along(TREE.lad, 0.27).map(Math.round); // where a look inside begins

// ---- light ------------------------------------------------------------------------------------
const LIGHT = [-0.52, -0.58, 0.63];
// Paints a mask as one rounded body. grain adds texture to the light, color can change the ramp from place to place.
function solid(c, mask, colors, { round = 20, flat = 1, grain = null, color = null, lift = 0, line = true } = {}) {
  const far = depth(mask, round), h = new Float32Array(W * H);
  for (let i = 0; i < h.length; i++) if (far[i]) h[i] = round * flat * Math.sqrt(1 - (1 - Math.min(1, far[i] / round)) ** 2);
  for (let pass = 0; pass < 2; pass++) { const old = h.slice(); mask.each((x, y) => { if (!x || !y || x > W - 2 || y > H - 2) return; const i = y * W + x; h[i] = (old[i] * 4 + old[i - 1] + old[i + 1] + old[i - W] + old[i + W]) / 8; }); }
  if (line) mask.grow(1).minus(mask).each((x, y) => { const i = y * W + x; c.data[i] = c.data[i] < 0 ? SEAM : mix(c.data[i], SEAM, 0.75); });
  mask.each((x, y) => {
    const i = y * W + x, l = x ? h[i - 1] : h[i], r = x < W - 1 ? h[i + 1] : h[i], u = y ? h[i - W] : h[i], d = y < H - 1 ? h[i + W] : h[i], nx = (l - r) / 2, ny = (u - d) / 2, len = Math.hypot(nx, ny, 1);
    const lit = clamp((nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / len), wet = lit > 0.965 ? (lit - 0.965) * 60 : 0, v = 1.2 + lit * 7.6 + lift + wet + (grain ? grain(x, y) : 0) + ((x + y) % 2 ? 0.22 : -0.22);
    const list = color ? color(x, y) : colors, s = Math.round(clamp(v, 0, N - 1)); c.data[i] = Array.isArray(list[0]) ? mix(list[0][s], list[1][s], list[2]) : list[s];
    if (far[i] < 2 && nx + ny > 0.7) c.data[i] = mix(c.data[i], C.rim, 0.32); // the X-ray light catches the far edge
  });
}
// Muscle fibers run in a spiral around the chambers.
const fibers = (x, y) => { const a = (x - 214) * 0.62 + (y - 150) * 0.78, b = (x - 214) * -0.78 + (y - 150) * 0.62, w = a + 12 * Math.sin(b / 46) + soft(x, y, 13, 21) * 7; return Math.sin(w * 1.15) * 0.42 + (soft(x + b * 0.4, y, 5, 22) - 0.5) * 1.1 + (soft(x, y, 24, 23) - 0.5) * 1.3; };
const ridges = (x, y) => Math.sin((x * 0.35 + y) * 0.85 + soft(x, y, 9, 24) * 5) * 0.45 + (soft(x, y, 5, 25) - 0.5) * 0.9;
const rings = (seed) => (x, y) => (soft(x, y, 4, seed) - 0.5) * 0.7;

// The muscle that the front artery feeds. It suffers first when that artery closes.
const HUNGRY = new Float32Array(W * H);
VENTRICLES.each((x, y) => { const edge = 203 + (y - 130) * 0.27; HUNGRY[y * W + x] = smooth((x - edge + 16 + (soft(x, y, 12, 31) - 0.5) * 18) / 26) * smooth((y - 134) / 34); });
export const pain = (part) => [smooth((part - 0.62) / 0.33), smooth((part - 0.95) / 0.05)]; // pale from too little blood, then dead

const TORSO = blob(W, H, [[30, -30], [20, 20], [12, 80], [8, 140], [8, 200], [12, 260], [18, 330], [314, 330], [320, 260], [324, 200], [324, 140], [320, 80], [312, 20], [302, -30]]);
const back = (() => { // the chest behind it, painted once
  const c = new Canvas(W, H), rim = depth(TORSO, 7), faint = fine(ramp('#142546', '#20406e', '#2e5a92', '#4a80bc'), N).map((v) => mix(v, C.flesh, 0.45));
  TORSO.each((x, y) => { const d = rim[y * W + x]; c.set(x, y, mix(C.flesh, C.fleshIn, d < 6 && (d < 3.5 || (x + y) % 2) ? 0.85 : 0)); });
  for (const lung of [[[22, 40], [44, 8], [70, 14], [84, 60], [82, 130], [76, 196], [62, 262], [24, 276], [14, 200], [14, 110]], [[310, 40], [288, 8], [266, 14], [262, 60], [280, 116], [286, 190], [284, 262], [310, 274], [318, 200], [318, 110]]]) { // the lungs on both sides, only a shadow here
    const m = B(lung).and(TORSO.shrink(2)), d = depth(m, 16); m.each((x, y) => c.set(x, y, faint[Math.round(clamp(2.5 + d[y * W + x] * 0.24 + (soft(x, y, 6, 41) - 0.5) * 3, 0, N - 1))]));
  }
  TORSO.edge().each((x, y) => c.set(x, y, C.rim)); return c;
})();

// ---- the still heart ---------------------------------------------------------------------------
const TUBES = Object.entries(TREE).map(([name, pts]) => { const p = curve(pts, false, 12), [a, b] = THICK[name], m = tube(pts, a, b), far = new Float32Array(W * H).fill(-1), side = new Float32Array(W * H);
  m.grow(3).each((x, y) => { let best = 1e9; for (let i = 0; i < p.length; i++) { const d = Math.hypot(p[i][0] - x - 0.5, p[i][1] - y - 0.5); if (d < best) { best = d; const k = i / (p.length - 1); far[y * W + x] = k; side[y * W + x] = d / lerp(a, b, k); } } }); return { name, p, m, far, side }; });
const kept = new Map();
function still(part) {
  const key = Math.round(part * 420); if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H), [pale, dead] = pain(part), dull = clamp(part * 0.5 - 0.1);
  const vessel = (pts, r1, r2, colors, seed, extra) => solid(c, tube(pts, r1, r2), colors, { round: Math.max(r1, r2) * 1.05, grain: rings(seed), ...extra });
  // Behind the heart: the lower hollow vein, the aorta on its way down, and the lung veins and arteries.
  vessel([[112, 200], [114, 240], [112, 300]], 12, 12, BLUE, 51); vessel([[222, 52], [234, 84], [238, 136]], 13, 13, RED, 52);
  for (const [y, s] of [[104, 53], [126, 54]]) { vessel([[24, y + 16], [50, y + 7], [74, y + 2], [98, y]], 4, 7, RED, s); vessel([[314, y + 12], [292, y + 2], [268, y - 2], [240, y]], 4, 7, RED, s + 2); }
  vessel([[92, 75], [70, 60], [48, 52], [26, 50]], 6, 3.5, BLUE, 58, { lift: -0.8 }); vessel([[196, 84], [146, 78], [104, 74], [62, 80], [26, 92]], 11, 5, BLUE, 57, { lift: -0.8 });
  // The upper hollow vein, the three branches of the arch, and the aorta.
  vessel([[80, -8], [94, 16], [102, 34]], 7, 9, BLUE, 61); vessel([[134, -8], [118, 14], [104, 36]], 6.5, 9, BLUE, 62); vessel([[103, 32], [105, 66], [106, 106]], 12, 13, BLUE, 63);
  vessel([[157, 34], [150, 12], [146, -10]], 8, 7, RED, 64); vessel([[180, 24], [180, 8], [180, -10]], 5.6, 5, RED, 65); vessel([[204, 30], [212, 10], [220, -10]], 6, 5.4, RED, 66);
  vessel([[164, 132], [153, 100], [149, 66], [160, 40], [184, 29], [208, 36], [222, 54], [231, 78], [237, 106], [238, 130]], 18, 12.5, RED, 67);
  solid(c, ATRIUM_R, ATRIUM, { round: 26, flat: 0.95, grain: ridges });
  const sick = (x, y) => { const k = HUNGRY[y * W + x]; return k * dead > 0.02 ? [mixed(MEAT, PALE, k), DEAD, k * dead] : [MEAT, PALE, Math.max(k * pale * 0.95, dull * 0.35)]; };
  solid(c, VENTRICLES, MEAT, { round: 58, flat: 0.92, grain: fibers, color: sick });
  solid(c, CONE, MEAT, { round: 26, flat: 0.62, grain: fibers, line: false, lift: 0.3 }); blendEdge(c, CONE);
  vessel([[262, 78], [282, 92], [312, 98]], 6, 3.5, BLUE, 60); vessel([[184, 122], [189, 98], [204, 79], [230, 71], [262, 70], [312, 58]], 17, 5, BLUE, 68); fade(c);
  solid(c, EAR_L, ATRIUM, { round: 10, grain: ridges }); solid(c, EAR_R, ATRIUM, { round: 12, grain: ridges });
  // Grooves with a little natural fat, where the arteries lie bedded.
  for (const [name, w] of [['rca', 6.2], ['circ', 5.4], ['lad', 5.2]]) { const pts = curve(TREE[name], false, 6); pts.forEach(([x, y], i) => { const r = w * (1 - i / pts.length * 0.5) * (0.8 + noise(i, 3, 71) * 0.4); bed(c, x, y, r * (1 + part * 0.25), i); }); }
  for (const pts of VEINS) solid(c, tube(pts, 1.9, 0.9), BLUE, { round: 2.4, lift: 0.4 });
  for (const v of [...TUBES].reverse()) { v.m.grow(1).minus(v.m).each((x, y) => c.blend(x, y, SEAM, 0.6)); v.m.each((x, y) => { const i = y * W + x, gone = v.name === 'lad' || /^[ds]\d/.test(v.name) ? passed(v, v.far[i]) : 0; c.data[i] = mix(CROWN[Math.round(clamp(8.6 - v.side[i] * 5 - (gone ? pale * 2 : 0), 1, N - 1))], DEAD[5], gone * (pale * 0.45 + dead * 0.4)); }); }
  // Plaque shines yellow through the wall of the arteries and makes them bulge.
  SPOTS.forEach(([name, at, from, size], n) => {
    const grown = clamp((part - from) / (1 - from)); if (grown <= 0) return; const v = TUBES.find((q) => q.name === name), len = (0.05 + 0.13 * grown) * size + 0.02, thick = 0.75 + 1.05 * grown * size;
    v.m.grow(3).each((x, y) => { const i = y * W + x, d = Math.abs(v.far[i] - at) / len; if (d > 1) return; const fat = Math.sqrt(1 - d * d) * thick, s = v.side[i]; if (s > fat + (soft(x, y, 2.5, 80 + n) - 0.5) * 0.5) return;
      const rock = part > 0.7 && noise(x >> 1, y >> 1, 81) < (part - 0.7) * 1.4, light = 9.6 - (s / fat) * 5.6 + (soft(x, y, 2, 82) - 0.5) * 2.4; c.data[i] = mix(c.data[i], (rock ? PALE : FAT)[Math.round(clamp(light, 1, N - 1))], clamp(0.35 + grown * 1.4)); });
  });
  if (dead > 0) { const [x0, y0] = LENS; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 4.6 && c.get(x0 + x, y0 + y) >= 0) c.set(x0 + x, y0 + y, DEAD[Math.round(clamp(5 - (x + y) * 0.5, 0, 9))]); }
  const made = { c, body: new Mask(W, H).map((i) => c.data[i] >= 0) }; made.halo = depth(new Mask(W, H).map((i) => { const x = i % W, y = (i / W) | 0; return !made.body.d[i] || (y > 36 && y < 150 && (x < 66 || x > 266)); }), 30);
  kept.set(key, made); if (kept.size > 5) kept.delete(kept.keys().next().value); return made;
}
const mixed = (a, b, k) => { const n = Math.round(k * 12); return (mixed.kept ??= new Map()).get(n) ?? mixed.kept.set(n, a.map((v, i) => mix(v, b[i], n / 12))).get(n); };
const passed = (v, k) => (v.name === 'lad' ? (k > SPOTS[0][1] ? 1 : 0) : v.name === 'd1' || v.name === 's4' ? 0 : 1); // beyond the narrow place
// The vessels disappear into the lungs.
function fade(c) { for (let y = 36; y < 150; y++) for (let x = 0; x < W; x++) { const i = y * W + x, k = smooth((x < 166 ? 72 - x : x - 260) / 46); if (k > 0 && c.data[i] >= 0) c.data[i] = k > 0.97 || !TORSO.d[i] ? -1 : mix(c.data[i], back.data[i], k); } }
function blendEdge(c, m) { const d = depth(m, 7), old = c.data.slice(); m.each((x, y) => { const i = y * W + x; if (d[i] < 7 && y > 116) { let r = 0, g = 0, b = 0, n = 0; for (let j = -4; j <= 4; j += 2) for (let k = -4; k <= 4; k += 2) { const v = old[(y + j) * W + x + k]; if (v >= 0) { r += v >> 16; g += (v >> 8) & 255; b += v & 255; n++; } } if (n) c.data[i] = mix(old[i], ((r / n) << 16) | ((g / n) << 8) | (b / n), 0.7 * (1 - d[i] / 7)); } }); }
function bed(c, x0, y0, r, seed) { for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r; if (d < 1 && c.get(x, y) >= 0) c.blend(x, y, FAT[Math.round(clamp(6.5 - (x - x0 + y - y0) / r * 2.2 + (noise(x, y, seed % 7) - 0.5) * 1.6, 1, 10))], 0.62 * (1 - d ** 3)); } }

// ---- the beat ------------------------------------------------------------------------------------
const pump = (b) => (b < 0.3 ? smooth(b / 0.3) : b < 0.62 ? 1 - smooth((b - 0.3) / 0.32) : 0); // 0 full, 1 squeezed
const DOWN = new Float32Array(W * H), SIDE = new Float32Array(W * H); // how much each place belongs to the chambers below, and to the right atrium
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; DOWN[i] = smooth((y - 92 + (x - 170) * 0.05) / 58) * smooth((x - 88) / 44) * (x < 150 ? smooth((262 - y) / 22) : 1); SIDE[i] = smooth((y - 82) / 34) * smooth((232 - y) / 34) * smooth((136 - x) / 34); }
export { TREE, THICK, START, VENTRICLES, along };
// over(pixels): paints on the heart at rest, so that it moves along with the beat
export function draw(part, { t = 0, slug = null, over = null } = {}) {
  const made = still(part), src = over ? over(made.c.data.slice()) : made.c.data, c = new Canvas(W, H), [pale, dead] = pain(part), b = turn(t * 3), squeeze = pump(b), fill = pump(turn(b + 0.24)), strength = 1 - 0.32 * part - 0.22 * dead;
  c.data.set(back.data);
  const power = (0.42 - 0.3 * part) * (0.7 + 0.3 * squeeze);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = made.halo[i]; if (made.body.d[i] || d >= 30 || !TORSO.d[i]) continue; const near = (1 - d / 30) ** 1.6 * 7, band = Math.floor(near) + (near % 1 > 0.5 && (x + y) % 2 ? 1 : 0); if (band) c.data[i] = mix(c.data[i], GLOW, (band / 7) * power); }
  const map = new Int32Array(W * H).fill(-1);
  for (let y = 20; y < H; y++) for (let x = 40; x < 300; x++) { // looks up where each pixel came from
    const i = y * W + x, lame = 1 - HUNGRY[i] * (0.45 * pale + 0.5 * dead), k = squeeze * strength * 0.062 * DOWN[i] * lame, a = fill * 0.05 * SIDE[i] - squeeze * 0.02 * SIDE[i], twist = squeeze * strength * DOWN[i] * 0.016;
    const X = Math.round(x + (x - 196) * k + (x - 104) * a + (y - 170) * twist), Y = Math.round(y + (y - 138) * k * 0.72 + (y - 146) * a - (x - 196) * twist); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const j = Y * W + X; if (src[j] >= 0) { c.data[i] = src[j]; map[i] = j; } else if (made.body.d[i]) { const g = made.body.d[i]; if (g) c.data[i] = mix(back.data[i] < 0 ? SEAM : back.data[i], GLOW, power * 0.9); }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if ((y < 20 || x < 40 || x >= 300) && src[i] >= 0) { c.data[i] = src[i]; map[i] = i; } }
  // Fresh blood runs down the arteries after every beat. Behind the plaque it arrives weaker, and at the end not at all.
  const wave = turn(b - 0.3) * 1.5;
  if (!over) for (const v of TUBES) for (let i = 0; i < map.length; i++) { const j = map[i]; if (j < 0 || !v.m.d[j]) continue;
    const far = START[v.name] + v.far[j] * (v.name === 'lad' || v.name === 'rca' ? 1 : 0.45), beyond = v.name === 'lad' || /^[ds]\d/.test(v.name) ? passed(v, v.far[j]) : 0, k = clamp(1 - Math.abs(far - wave) / 0.2) * (1 - beyond * (0.75 * pale + 0.25 * dead)) * (1 - v.side[j] * 0.45);
    if (k > 0.03) c.data[i] = mix(c.data[i], BRIGHT, k * 0.62);
    if (slug !== null && v.side[j] < 0.95) { const s = clamp(1 - Math.abs(far - slug * 1.7 + 0.2) / 0.26); if (s > 0 && noise(j % W, (j / W) | 0, 90) < 0.35 + s * 0.5) c.data[i] = mix(c.data[i], DROP, s * 0.95); } }
  return c;
}
export const muscle = MEAT;
