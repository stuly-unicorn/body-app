// The lungs from the front, in fine detail, breathing. The person faces us, so their right lung (three lobes) is on our left.
// Same picture as ../lungs.js, twice as fine: no ribs, only the lungs, the heart, the windpipe, the diaphragm and faint bones behind them.
//
//   draw(level, { t, air }) -> Canvas, FW x FH
//     level   0 to 24, fractions allowed: 3.4 means "level 4 is 40% done"
//     t       0 to 1, one full breath, in and out. It repeats without a seam
//     air     'calm', 'easy' or 'hard': the color of the breath, and how fast the heart beats
//     lesson  only for the lessons: the fissures and the outer pleura stand out more.  burst  only for the lessons: 0 to 1, a pneumothorax. The left lung has shrunk toward its root, with air around it
//   focus(level) -> { kind, points } where the change for a whole level happens, for the sparks
import { depth } from '../pixel.js';
import { goldSacs, drawEach } from '../extras.js';
import { FW, FH, P, C, Canvas, FILM, INK, WHITE, TAU, B, L, O, T, join, lerp, wave, turn, clamp, mix, hex, soft, noise, tone, tint, between, shades, done, amount, sheet, track, solid, flesh, skinLine, skinInside, flow, halo, sphere, rod, plate, screw, gear, cable, reactor, piston, relief } from './kit.js';

export const LEVELS = 24, FRAMES = 48;
const LUNG = shades('#34101f', '#6e2a3e', '#a44e5c', '#cc7678', '#e6a09a', '#f9cbbf', '#fff0e6'), STORM = shades('#04061a', '#101642', '#1f2c70', '#3448a4', '#5a78d8', '#9cbcff', '#eef6ff');
const AIR = { calm: shades('#0e2c40', '#25607e', '#4f94b4', '#8accdf', '#d2f2fa', '#ffffff'), easy: shades('#06205c', '#1450b4', '#2f7fee', '#6db4ff', '#c4e2ff', '#ffffff'), hard: shades('#4e1802', '#a8430a', '#ee7a1c', '#ffae58', '#ffdcae', '#ffffff') };
const WALL = shades('#381526', '#81485a', '#bd8388', '#e2b5ae', '#f7dcd0', '#fff6ee', '#ffffff'), GRISTLE = shades('#22364e', '#5a7c98', '#94b8ca', '#c9e0e6', '#f0f8f8', '#ffffff');
const SAC = shades('#400c30', '#8e2c6a', '#d062a2', '#f294c6', '#ffc8e4', '#ffffff'), SPARKSAC = shades('#0c0e4a', '#2c34a8', '#5f74ee', '#9cb8ff', '#dcebff', '#ffffff');
const HEART = shades('#26081a', '#5a1428', '#942634', '#c24440', '#e2705c', '#f6a888', '#ffdcc8'), FAT = shades('#6a3c1c', '#b07a3a', '#dcb060', '#f4d890', '#fff0c4');
const ghost = (colors, k = 0.5) => tint(colors, C.fleshIn, k); // things behind the lungs stay quiet
const BEATS = { calm: 4, easy: 6, hard: 8 };
const once = (make) => { let made; return () => (made ??= make()); };
const copy = (s) => { const c = new Canvas(FW, FH); c.data.set(s.data); return c; };
const ray = (c, x, y, color, k) => { x = Math.round(x); y = Math.round(y); if (c.get(x, y) >= 0) c.blend(x, y, color, k); else if (k > 0.3) c.set(x, y, mix(FILM, color, Math.min(1, k * 1.25))); }; // light that also shows on the empty film
// Parts that never change are drawn once, kept as a list of pixels, and put down wherever they are needed.
const pack = (drawIt) => { const s = sheet(drawIt), out = []; s.data.forEach((v, i) => { if (v >= 0) out.push(i % FW, (i / FW) | 0, v); }); return out; };
const put = (c, list, dx = 0, dy = 0) => { dx = Math.round(dx); dy = Math.round(dy); for (let i = 0; i < list.length; i += 3) { const x = list[i] + dx, y = list[i + 1] + dy; if (x >= 0 && y >= 0 && x < FW && y < FH) c.data[y * FW + x] = list[i + 2]; } };

// ---- anatomy ---------------------------------------------------------------------------------------

const RIGHT = { way: -1, root: [124, 132], pts: [[97, 61], [111, 67], [123, 88], [131, 116], [133, 150], [134, 190], [130, 222], [113, 227], [86, 233], [61, 249], [46, 265], [41, 238], [41, 192], [47, 148], [60, 106], [78, 74]] };
const LEFT = { way: 1, root: [172, 134], pts: [[199, 61], [184, 68], [171, 90], [164, 118], [166, 146], [177, 168], [188, 188], [190, 208], [181, 222], [172, 231], [190, 233], [216, 239], [235, 251], [250, 265], [255, 238], [255, 192], [249, 148], [236, 106], [218, 74]] };
RIGHT.fissures = [[[36, 158], [60, 163], [84, 164], [108, 157], [140, 153]], [[34, 186], [56, 200], [80, 213], [102, 222], [124, 232]]];
LEFT.fissures = [[[168, 236], [184, 224], [202, 206], [224, 184], [242, 164], [262, 142]]];
const TORSO = B([[113, -40], [113, -10], [112, 10], [104, 24], [86, 32], [58, 37], [24, 43], [-14, 53], [-60, 80], [-60, 380], [356, 380], [356, 80], [310, 53], [272, 43], [238, 37], [210, 32], [192, 24], [184, 10], [183, -10], [183, -40]]);
const SPLIT = [148, 99], PIPE = 11.5, PITCH = 9.4, RINGS = 11; // where the windpipe divides

// Everything in a lung swells away from its root as it fills, a little more sideways and downward.
const growX = (b) => 1 + 0.055 * b, growY = (b, below) => 1 + (below ? 0.06 : 0.02) * b;
const swell = ({ root: [rx, ry] }, b) => ([x, y]) => [rx + (x - rx) * growX(b), ry + (y - ry) * growY(b, y > ry)];

// The surface of a resting lung, worked out once: how far inside every pixel is, how bright, and the lines of the small lobules.
const dome = (d, round) => { const k = 1 - Math.min(1, d / round); return round * Math.sqrt(1 - k * k); };
const surface = (lung) => (lung.surface ??= (() => {
  const mask = B(lung.pts), cuts = lung.fissures.map((f) => { const line = new Float32Array(FW), p = track(f).points; let k = 0; for (let x = 0; x < FW; x++) { while (k < p.length - 2 && p[k + 1][0] < x) k++; const [a, b] = [p[k], p[k + 1]]; line[x] = lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))); } return line; });
  const lobe = new Uint8Array(FW * FH); mask.each((x, y) => { lobe[y * FW + x] = 1 + cuts.filter((line) => y > line[x]).length; });
  const whole = depth(mask, 46), out = depth(mask.map((i) => !mask.d[i]), 30), own = new Float32Array(FW * FH), height = new Float32Array(FW * FH), edge = new Float32Array(FW * FH);
  for (let n = 1; n <= cuts.length + 1; n++) { const m = mask.map((i) => lobe[i] === n), d = depth(m, 18); m.each((x, y) => { own[y * FW + x] = d[y * FW + x]; }); }
  // Lobules: small many-sided fields, each a soft pillow of its own.
  const S = 10.5, seeds = new Map(), seed = (i, j) => { const k = i * 97 + j; if (!seeds.has(k)) seeds.set(k, [(i + 0.5 + (noise(i, j, 61) - 0.5) * 0.85) * S + (j % 2) * S * 0.5, (j + 0.5 + (noise(i, j, 62) - 0.5) * 0.85) * S, (noise(i, j, 63) - 0.5) * 1.5]); return seeds.get(k); };
  const light = new Float32Array(FW * FH), bump = new Float32Array(FW * FH);
  mask.each((x, y) => {
    let a = 1e9, b = 1e9, who = null; const i0 = Math.floor(x / S), j0 = Math.floor(y / S);
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 2; i <= i0 + 1; i++) { const s = seed(i, j), d = Math.hypot(x + 0.5 - s[0], y + 0.5 - s[1]); if (d < a) { b = a; a = d; who = s; } else if (d < b) b = d; }
    const i = y * FW + x; edge[i] = b - a; bump[i] = who[2]; height[i] = dome(whole[i], 46) * 0.72 + dome(own[i], 15) * 0.62 + Math.min(1, (b - a) / 6) * 1.5;
  });
  const flat = new Float32Array(FW * FH), at = (m, x, y) => m[clamp(y, 0, FH - 1) * FW + clamp(x, 0, FW - 1)];
  mask.each((x, y) => { let v = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += at(height, x + i, y + j); flat[y * FW + x] = v / 9; });
  mask.each((x, y) => {
    const i = y * FW + x, gx = (at(flat, x + 1, y) - at(flat, x - 1, y)) / 2, gy = (at(flat, x, y + 1) - at(flat, x, y - 1)) / 2, lit = clamp((gx * 0.52 + gy * 0.6 + 0.62) / Math.hypot(gx, gy, 1)), e = edge[i], f = own[i];
    let v = 1 + lit * 9.6 + bump[i] * 0.55 + (soft(x, y, 26, 64) - 0.5) * 1.8 + (noise(x, y, 65) - 0.5) * 0.5; v -= 1.7 * clamp(1 - e / 1.7); if (f < 2.2 && whole[i] > 4) v -= 4.4 * clamp(1 - (f - 1) / 1.6); if (whole[i] < 2 && lit < 0.4) v += 2.2; // light from behind on the far edge
    light[i] = v;
  });
  for (let n = 0; n < 3; n++) { const seen = light.slice(); for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++) { const i = y * FW + x; if (seen[i]) continue; const near = [i - 1, i + 1, i - FW, i + FW].find((k) => seen[k]); if (near !== undefined) light[i] = seen[near]; } } // a little past the edge, so nothing dark shows there while it moves
  const far = new Float32Array(FW * FH); for (let i = 0; i < far.length; i++) far[i] = mask.d[i] ? Math.min(6, whole[i]) - 0.5 : 0.5 - out[i];
  return { mask, light, far };
})());

// ---- branching tubes ---------------------------------------------------------------------------------

// Grown inside the resting lung once, from its root to its edges. pts: the bend of each piece. Paths run from the root to every tip.
function grow(lung, starts, { seed, reach, deep, spread, margin = 6 }) {
  const inside = surface(lung).mask.shrink(margin), out = [], tips = [], paths = [];
  const go = (x, y, a, len, gen, id, before) => {
    const bend = (noise(id, gen, seed) - 0.5) * 0.5, ex = x + Math.cos(a + bend) * len, ey = y + Math.sin(a + bend) * len;
    if (gen > 0 && !inside.has(Math.round(ex), Math.round(ey))) { if (len > 7) go(x, y, a + (noise(id, 7, seed) - 0.5) * 1.1, len * 0.62, gen, id + 31, before); else if (before.length) { tips.push([x, y]); paths.push(before); } return; }
    const n = Math.max(2, Math.ceil(len / 3)), bow = (noise(gen, id, 8) - 0.5) * len * 0.34, mx = (x + ex) / 2 - Math.sin(a + bend) * bow, my = (y + ey) / 2 + Math.cos(a + bend) * bow;
    const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * x + 2 * u * t * mx + t * t * ex, u * u * y + 2 * u * t * my + t * t * ey]; }), now = [...before, ...pts.slice(before.length ? 1 : 0)];
    out.push({ pts, gen, len }); if (gen >= deep) { tips.push([ex, ey]); paths.push(now); return; }
    const open = spread * (0.75 + noise(id, gen + 20, seed) * 0.5);
    go(ex, ey, a + bend - open, len * 0.8, gen + 1, id * 2 + 1, now); go(ex, ey, a + bend + open, len * 0.8, gen + 1, id * 2 + 2, now);
  };
  starts.forEach(([a, len], i) => go(...lung.root, a, len * reach, 0, i + 1, []));
  return { lung, out, tips, paths };
}
const STARTS = [[RIGHT, [[-2.15, 34], [2.75, 34], [1.95, 40]]], [LEFT, [[-1.0, 34], [0.95, 40], [0.25, 30]]]];
const tree = (options) => STARTS.map(([lung, s]) => grow(lung, s, options));
const AIRWAY = tree({ seed: 3, deep: 5, spread: 0.5, reach: 0.92, margin: 7 });
// Blue blood runs out from the heart, red blood full of oxygen runs back.
const BLUE = tree({ seed: 29, deep: 5, spread: 0.64, reach: 0.88, margin: 4 }), RED = tree({ seed: 11, deep: 5, spread: 0.6, reach: 0.92, margin: 4 });
// Air sacs sit at the ends of the smallest tubes, listed from the bottom of the lungs to the top.
const SACS = []; for (const [trees, least] of [[AIRWAY, 2], [RED, 3]]) for (const { lung, tips, out } of trees) for (const at of [...tips, ...out.filter((s) => s.gen >= least).map((s) => s.pts.at(-1))]) if (surface(lung).far[Math.round(at[1]) * FW + Math.round(at[0])] > 4 && SACS.every((o) => Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) >= 18.5)) SACS.push({ lung, at });
SACS.sort((a, b) => b.at[1] - a.at[1]);

// Many tubes in a single pass, so they flow into each other without joints. color(i, v, piece, along) paints one pixel; v is its brightness, 0 to 12.
const HIGH = new Float32Array(FW * FH), DX = new Float64Array(FW * FH), DY = new Float64Array(FW * FH), THICK = new Float64Array(FW * FH), WHO = new Uint16Array(FW * FH), FAR = new Float32Array(FW * FH);
function tubes(c, list, move, radius, color, line = 0.8, reach = () => 1) {
  const hit = [];
  list.forEach((s, n) => {
    const [r1, r2] = radius(s), k = reach(s); if (k <= 0) return; const pts = s.pts.map(move), last = (pts.length - 1) * k; let along = 0;
    for (let q = 0; q < last; q++) {
      const [ax, ay] = pts[q], [bx, by] = pts[q + 1], long = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.ceil(long * 1.3));
      for (let j = 0; j <= m; j++) {
        const f = j / m; if (q + f > last) break; const x = lerp(ax, bx, f), y = lerp(ay, by, f), r = lerp(r1, r2, (q + f) / (pts.length - 1)), rr = r * r;
        const top = Math.min(FH - 1, y + r), left = Math.max(0, Math.floor(x - r)), right = Math.min(FW - 1, x + r);
        for (let py = Math.max(0, Math.floor(y - r)); py <= top; py++) { const dy = py + 0.5 - y, dd = dy * dy, row = py * FW; for (let px = left; px <= right; px++) {
          const dx = px + 0.5 - x, h = rr - dx * dx - dd, i = row + px; if (h <= 0 || h <= HIGH[i]) continue; if (!HIGH[i]) hit.push(i);
          HIGH[i] = h; WHO[i] = n; FAR[i] = along + long * f; DX[i] = dx; DY[i] = dy; THICK[i] = r;
        } }
      }
      along += long;
    }
  });
  if (line) for (const i of hit) for (const o of [1, -1, FW, -FW]) if (HIGH[i + o] === 0 && c.data[i + o] >= 0) c.data[i + o] = mix(c.data[i + o], INK, line * 0.55);
  const lit = (i) => { const dx = DX[i], dy = DY[i], r = THICK[i]; return Math.fround(0.6 + 11.2 * clamp((-dx * 0.52 - dy * 0.6 + 0.62 * Math.sqrt(r * r - dx * dx - dy * dy)) / r)); }; // only for the tube that ends up on top
  for (const i of hit) { const v = color(i, lit(i), list[WHO[i]], FAR[i]); if (v !== undefined) c.data[i] = v; }
  for (const i of hit) HIGH[i] = 0;
}

// ---- behind the lungs ------------------------------------------------------------------------------------

const NECK = [[[131, -8], [131, 30], [134, 62], [142, 104]], [[165, -8], [165, 30], [163, 62], [158, 104]]], JUGULAR = [[[122, -8], [122, 26], [124, 52], [131, 84]], [[174, -8], [174, 26], [172, 52], [160, 82], [138, 96]]];
const room = once(() => sheet((c) => {
  flesh(c, TORSO); const dim = ghost(P.bone, 0.62), disc = ghost(P.cartilage, 0.66);
  for (let y = -6; y < FH + 10; y += 18) { solid(c, L([139, y + 14], [157, y + 14], 2.6), disc, { round: 3, grain: 0.2, rim: 0 }); for (const s of [-1, 1]) solid(c, L([148 + s * 8, y + 5], [148 + s * 21, y + 3], 2.6, 1.8), dim, { round: 3, grain: 0.4, rim: 0 }); solid(c, B([[137, y - 2], [148, y - 1], [159, y - 2], [157.5, y + 5], [159, y + 11], [148, y + 10], [137, y + 11], [138.5, y + 5]]), dim, { round: 6, grain: 0.7, rim: 0 }); }
  for (const s of [-1, 1]) solid(c, T([[148 + s * 18, 62], [148 + s * 34, 57], [148 + s * 62, 53], [148 + s * 96, 50], [148 + s * 132, 55], [148 + s * 164, 64]], (k) => 4.8 + 1.8 * Math.abs(2 * k - 0.9) ** 2), ghost(P.bone, 0.5), { round: 6, grain: 0.8, rim: 0.2 });
  for (const v of JUGULAR) solid(c, T(v, 3.4), ghost(P.vein, 0.42), { round: 4, grain: 0.2, rim: 0 });
  for (const v of NECK) solid(c, T(v, 2.7), ghost(P.blood, 0.38), { round: 3, grain: 0.2, rim: 0 });
  solid(c, T([[142, 200], [141, 228], [141, 262]], 5.8), ghost(P.vein, 0.25), { round: 6, grain: 0.3 }); // the big vein from below comes up through the diaphragm
  skinInside(c, TORSO, 0.8); skinLine(c, TORSO);
}));
const NECK_FLOW = NECK.map(track), JUGULAR_FLOW = JUGULAR.map(track);

// The diaphragm: a dome of muscle around a pale tendon. It pulls down as the lungs fill.
const FLOOR = track([[-4, 313], [14, 290], [40, 265], [72, 240], [104, 229], [128, 232], [148, 238], [170, 233], [200, 232], [230, 243], [258, 267], [282, 290], [300, 313]]);
const floorLine = once(() => { const line = new Float32Array(FW).fill(400); for (const [x, y] of FLOOR.points) for (let q = -3; q <= 3; q++) { const i = Math.round(x) + q; if (i >= 0 && i < FW) line[i] = Math.min(line[i], y); } for (let n = 0; n < 6; n++) { const o = line.slice(); for (let x = 1; x < FW - 1; x++) line[x] = (o[x - 1] + 2 * o[x] + o[x + 1]) / 4; } return line; });
const MEAT = tint(P.muscle, C.fleshIn, 0.16), CORD = tint(P.tendon, C.fleshIn, 0.18);
const meat = once(() => { // brightness of the resting dome, straightened out: [distance below the edge][x]
  const line = floorLine(), v = new Float32Array(FW * 80), white = new Float32Array(FW * 80);
  for (let e = 0; e < 80; e++) for (let x = 0; x < FW; x++) {
    const side = (x - 148) / 148, slope = line[Math.min(FW - 1, x + 3)] - line[Math.max(0, x - 3)], u = (x - 148) / (1 + e * 0.0075) + 1.4 * Math.sin(e / 13 + x / 21), f = turn(u / 6.4), thread = turn(u / 1.7);
    v[e * FW + x] = 7.6 - e * 0.055 + slope * 0.14 - side * 1.2 + Math.sin(f * Math.PI) * 2.3 - (f < 0.14 ? 2.6 : 0) + (thread < 0.4 ? -0.6 : 0.3) + (Math.floor(e + soft(x, e, 9, 66) * 4) % 5 === 0 ? -0.7 : 0) + (e < 1 ? -5 : e < 3 ? 2.2 : 0) + (noise(Math.floor(u / 1.7), e >> 3, 67) - 0.5) * 1.6;
    white[e * FW + x] = clamp((1 - Math.hypot(side * 2.1, (e - 3) / 26)) * 5 + (noise(Math.floor(u / 1.7), 3, 68) - 0.5) * 2.2);
  }
  return { v, white };
});
function diaphragm(c, b) {
  const line = floorLine(), { v, white } = meat(), pull = 7.4 * b;
  for (let x = 0; x < FW; x++) { const top = Math.round(line[x] + pull * (1 - ((x - 148) / 170) ** 2)); for (let y = top; y < Math.min(FH, top + 80); y++) { const i = (y - top) * FW + x, q = white[i], a = tone(MEAT, v[i], x, y); c.data[y * FW + x] = q > 0 ? mix(a, tone(CORD, v[i] * 0.7 + 3.4, x, y), q) : a; } if (top > 0 && top <= FH) c.blend(x, top - 1, MEAT[0], 0.9); }
}

// The heart. It squeezes on every beat. Five sizes are enough, and each is drawn once.
const BODY = [[143, 152], [157, 146], [171, 150], [183, 165], [193, 188], [198, 210], [194, 227], [182, 233], [165, 230], [149, 222], [138, 207], [132, 188], [133, 167]];
const hearts = new Map();
const heart = (k) => { if (!hearts.has(k)) hearts.set(k, pack((c) => {
  const size = 1.018 - k * 0.018, at = ([x, y]) => [160 + (x - 160) * size, 188 + (y - 188) * size], move = (pts) => pts.map(at), swellOut = 1 + k * 0.05; // the big vessels swell while the heart squeezes
  solid(c, T([[134, 92], [133, 120], [134, 150], [138, 170]], 5.6), ghost(P.vein, 0.2), { round: 6, grain: 0.3 }); // from the head and arms
  solid(c, T([[156, 168], [155, 146], [156, 126], [166, 115], [178, 120], [181, 140]], 7.6 * swellOut), P.blood.map((v) => mix(v, HEART[4], 0.25)), { round: 9, grain: 0.4 }); // the aorta
  for (const e of [[126, 134], [172, 136]]) solid(c, T([[162, 160], [163, 146], [e[0] < 148 ? 146 : 168, 139], e], 5.2 * swellOut), P.vein, { round: 6, grain: 0.3 }); // blue blood to the lungs
  const m = B(move(BODY)), veil = relief(m, 26); solid(c, B(move([[136, 158], [146, 152], [152, 164], [148, 184], [143, 204], [135, 204], [130, 184]])), HEART.map((v) => mix(v, hex('#4a1838'), 0.25)), { round: 12, grain: 0.8 });
  solid(c, m, HEART, { round: 26, grain: 1.1, seed: 5 });
  m.each((x, y) => { const f = Math.sin((x * 0.62 - y * 0.5) * 0.9 + soft(x, y, 16, 69) * 7); if (f > 0.55) c.blend(x, y, HEART[Math.round(clamp(2 + veil.lit[y * FW + x] * 5, 0, 12))], 0.3); }); // muscle turning around it
  for (const [pts, r] of [[[[160, 153], [167, 172], [177, 194], [187, 214], [190, 226]], 3.4], [[[146, 160], [141, 176], [140, 196], [147, 214], [160, 225]], 3.2]]) { const f = T(move(pts), (s) => r * (1.15 - s * 0.8)); f.each((x, y) => { if (m.has(x, y) && soft(x, y, 4, 70) > 0.25) c.set(x, y, tone(FAT, 5.5 + veil.lit[y * FW + x] * 5 + (noise(x, y, 71) - 0.5) * 3, x, y)); }); }
  const line = (pts, r, colors) => T(move(pts), (s) => r * (1.1 - s * 0.6)).each((x, y) => { if (m.has(x, y)) { c.set(x, y, tone(colors, 6 + veil.lit[y * FW + x] * 5, x, y)); c.blend(x + 1, y + 1, HEART[0], 0.45); } });
  line([[163, 152], [170, 172], [180, 194], [189, 214], [191, 227]], 1.9, P.vein); for (const pts of [[[160, 153], [167, 173], [177, 195], [186, 215], [188, 228]], [[165, 168], [176, 172], [186, 180]], [[172, 185], [183, 190], [193, 200]], [[179, 199], [187, 206], [194, 216]], [[168, 175], [162, 188], [160, 202]], [[177, 196], [170, 206], [169, 218]], [[147, 158], [142, 176], [141, 196], [148, 214], [162, 225]], [[141, 194], [150, 200], [156, 210]]]) line(pts, 1.5, P.blood);
  for (const [x, y, r] of [[146, 172, 5], [152, 166, 3]]) { const [px, py] = at([x, y]); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j * 1.5) < r && m.has(Math.round(px + i), Math.round(py + j))) c.blend(px + i, py + j, WHITE, 0.24); } // wet shine
})); return hearts.get(k); };
const squeeze = (p) => (p < 0.22 ? Math.sin((p / 0.22) * Math.PI) : p < 0.4 ? -0.35 * Math.sin(((p - 0.22) / 0.18) * Math.PI) : 0);

// ---- the windpipe -----------------------------------------------------------------------------------------------

// A round pipe from a to b with hoops around it. ring(n) -> 0 living cartilage, 1 titanium. glow(n) -> 0 to 1, light in a metal ring.
function pipe(c, a, b, r, { pitch = PITCH, ring = () => 0, glow = () => 0, air, breeze = 0, full = 0.7 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, R = r + 2.4;
  for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(FH - 1, Math.max(a[1], b[1]) + R); y++) for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
    const px = x + 0.5 - a[0], py = y + 0.5 - a[1], s = px * ux + py * uy, o = -px * uy + py * ux; if (s < 0 || s > len) continue;
    const q = Math.min(1, Math.abs(o) / r), round = Math.sqrt(1 - q * q), h = s - 2.6 * round, n = Math.floor(h / pitch), f = turn(h / pitch), hoop = f < 0.66, metal = ring(n), wide = r + (hoop ? (metal ? 2 : 1) : 0); if (Math.abs(o) > wide + 1) continue; if (Math.abs(o) > wide) { c.blend(x, y, INK, 0.85); continue; }
    const w = o / wide, z = Math.sqrt(1 - w * w), lit = clamp(uy * w * 0.52 - ux * w * 0.6 + 0.62 * z), v = 0.8 + lit * 11.4; // (uy, -ux) points sideways, so light still falls from the top left
    if (hoop) { const belly = Math.sin((f / 0.66) * Math.PI); if (metal) { let m = v * 0.84 + belly * 2.4 - 1.5; if (f > 0.55) m -= 3.4; c.set(x, y, tone(P.titan, m, x, y)); const g = glow(n); if (g > 0 && Math.abs(f - 0.34) < 0.13 && Math.abs(w) < 0.5) c.blend(x, y, P.cyan[Math.round(6 + 5 * g)], 0.9); else if (belly > 0.8 && Math.abs(Math.abs(w) - 0.74) < 0.06) c.set(x, y, P.titan[w < 0 ? 2 : 0]); } else c.set(x, y, tone(GRISTLE, v * 0.82 + belly * 2.2 - 1.6, x, y)); }
    else if (metal) c.set(x, y, mix(tone(P.carbon, v * 0.5 + (turn(h / 2) < 0.5 ? 1 : -0.6), x, y), air[6], Math.abs(w) < 0.6 ? 0.22 + 0.3 * breeze * z : 0)); else c.set(x, y, tone(WALL, v * 0.86 - 0.4, x, y));
    if (!hoop && !metal && Math.abs(w) < 0.74) c.blend(x, y, tone(air, 2.6 + 3.4 * z + 2.4 * breeze, x, y), full * (0.55 + 0.45 * z)); // the breath shines through between the rings
  }
}
const AIR_PATHS = AIRWAY.map(({ lung, paths }) => paths.filter((_, i) => i % 2 === 0).map((p) => ({ lung, before: [[148, -8], [148, 40], SPLIT, lung.root], rest: p })));

// Little gusts that run in while the lungs fill and out again while they empty.
function breeze(c, b, air, fill = () => b) {
  AIR_PATHS.forEach((list) => list.forEach(({ lung, before, rest }, i) => {
    const pts = [...before.slice(0, 3), ...rest.map(swell(lung, fill(lung)))], at = [0]; for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    for (let n = 0; n < 3; n++) { const s = turn(n / 3 + noise(i, 4, 72) + b * 0.85) * at.at(-1); let k = 1; while (k < at.length - 1 && at[k] < s) k++; const f = (s - at[k - 1]) / (at[k] - at[k - 1] || 1), late = s > 130, side = late ? 0 : (noise(i, n, 73) - 0.5) * 11, x = lerp(pts[k - 1][0], pts[k][0], f) + side, y = lerp(pts[k - 1][1], pts[k][1], f); if (!late) { if (n || i % 2) continue; for (let q = 0; q < 7; q++) c.blend(x, y - q, q < 2 ? WHITE : air[9], 0.75 * (1 - q / 7)); } else { c.blend(x, y, WHITE, 0.95); c.blend(x + 1, y, air[9], 0.75); c.blend(x, y + 1, air[8], 0.75); c.blend(x - 1, y, air[8], 0.5); c.blend(x, y - 1, air[8], 0.5); } }
  }));
}

// ---- air sacs -------------------------------------------------------------------------------------------------------

const GRAPES = Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 7.4 * Math.sqrt((11.5 - i) / 11.5); return [Math.cos(a) * r, Math.sin(a) * r * 0.92, 2.7 + (i % 3) * 0.35]; });
function sacs(c, x0, y0, k, id, b, colors, glowing) { // one bunch, like grapes, in a net of the finest vessels. It fills with every breath
  const n = GRAPES.length * k, puff = 0.9 + 0.2 * b, spin = noise(id, 1, 74) * TAU, ca = Math.cos(spin), sa = Math.sin(spin); halo(c, x0, y0, 15, colors[8], (0.3 + 0.16 * glowing) * k);
  GRAPES.forEach(([gx, gy, r], i) => {
    const grown = clamp(n - (11 - i)); if (grown <= 0) return; const x = x0 + (gx * ca - gy * sa) * puff, y = y0 + (gx * sa + gy * ca) * puff, q = r * puff * (0.4 + 0.6 * grown);
    for (let j = Math.floor(y - q - 1); j <= y + q + 1; j++) for (let h = Math.floor(x - q - 1); h <= x + q + 1; h++) { const dx = h + 0.5 - x, dy = j + 0.5 - y, d = Math.hypot(dx, dy); if (d > q + 0.7 || h < 0 || j < 0 || h >= FW || j >= FH) continue; if (d > q) { c.blend(h, j, colors[0], 0.7); continue; } c.set(h, j, tone(colors, 2.4 + 9.2 * clamp((-dx * 0.5 - dy * 0.58 + 0.62 * Math.sqrt(q * q - d * d)) / q) + (dx + dy > q * 0.7 ? 1.6 : 0), h, j)); }
    c.blend(x - q * 0.35, y - q * 0.4, WHITE, 0.8); if (i % 3 === 0) for (let s = -3; s <= 3; s++) c.blend(x + s * 0.8, y + q * 0.55 + Math.sin(s + i) * 0.7, i % 2 ? P.blood[7] : P.vein[8], 0.6);
  });
}

// ---- machines ----------------------------------------------------------------------------------------------------------------

const DIGITS = { O: ['0110', '1001', '1001', '1001', '1001', '1001', '0110'], 2: ['110', '001', '010', '100', '111'] };
const letters = (c, x, y, rows, color) => rows.forEach((row, j) => [...row].forEach((on, i) => { if (on === '1') c.set(x + i, y + j, color); }));

// Level 11: sleeves around both main branches. Level 12: the hub where the airway splits.
const sleeves = (c, k, power, t) => { for (const lung of [RIGHT, LEFT]) { const [ex, ey] = lung.root, dx = ex - SPLIT[0], dy = ey - SPLIT[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n, at = (s, o) => [SPLIT[0] + dx * s + nx * o, SPLIT[1] + dy * s + ny * o];
  rod(c, at(0.2, 0), at(0.2 + 0.86 * k, 0), 8.4, P.armor, { caps: false }); [0.52, 0.78, 1.04].forEach((s, i) => { const grown = clamp(k * 3 - i); if (grown <= 0) return; const w = 10.2 * (0.6 + 0.4 * grown); rod(c, at(s, -w), at(s, w), i === 1 ? 2.6 : 3.2, P.titan, { caps: false }); if (i !== 1) for (const o of [-5.6, 5.6]) screw(c, ...at(s, o), 1.4); });
  if (k >= 1) for (const s of [0.65, 0.91]) rod(c, at(s, -4.5), at(s, 4.5), 1.3, power ? P.cyan : P.carbon, { outline: false, bias: power ? 3 * wave(t * 2 - s) - 1 : 2 });
} };
const hubPlate = once(() => pack((c) => { const [x, y] = SPLIT, ring = O(x, y, 18.5); for (const a of [-90, 45, 135]) { const q = (a * Math.PI) / 180, e = [x + Math.cos(q) * 23, y + Math.sin(q) * 23]; plate(c, L([x, y], e, 7.5, 5.4), { screws: [[x + Math.cos(q) * 22.4, y + Math.sin(q) * 22.4]], bevel: 3, engrave: 0, size: 2.2 }); } solid(c, ring, P.titan, { round: 5, grain: 0.3 }); solid(c, O(x, y, 15), P.armor, { round: 3, grain: 0 }); }));
function hub(c, k, t) {
  const [x, y] = SPLIT; if (k < 1) { for (let q = 0; q < 1; q += 0.02) { const r = 18.5 * k; rod(c, [x - r * 0.4, y], [x + r * 0.4, y], Math.max(0.6, r * 0.8), P.titan); break; } halo(c, x, y, 30 * k, P.cyan[8], 0.6); if (k < 0.6) return; }
  halo(c, x, y, 34, P.cyan[7], 0.42 * k); put(c, hubPlate()); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.31, on = wave(t * 2 - i / 10); for (let j = -1; j <= 1; j++) for (let h = -1; h <= 1; h++) if (Math.abs(h) + Math.abs(j) < 2) c.blend(x + Math.cos(a) * 16.8 + h, y + Math.sin(a) * 16.8 + j, h || j ? P.cyan[7] : P.cyan[11], 0.35 + 0.65 * on); }
  reactor(c, x, y, 14, k, t * 2, { blades: 7 });
}

// Levels 13 to 16: a tank of oxygen beside each lung, with a valve, a gauge, a strap and a level window. Then braided hoses. Then full pressure.
const TANKS = [[19, 1], [277, -1]], TOP = 158, PORT = [[64, 158], [232, 158]];
const tank = [0, 1].map((n) => once(() => pack((c) => { // way 1: the lung is to its right
  const [x, way] = TANKS[n], body = L([x, TOP + 23], [x, TOP + 92], 13.2);
  solid(c, L([x, TOP + 96], [x, TOP + 104], 13.6), P.carbon, { round: 6, grain: 0.2 }); solid(c, body, P.titan, { round: 13, grain: 0.35, bias: 0.3 });
  body.each((a, y) => { const o = (a - x) / 13.2; for (const [y0, h] of [[TOP + 24, 3], [TOP + 29, 1]]) { const e = y - y0 + 2.4 * o * o - 2.4; if (e >= 0 && e < h) c.set(a, y, tone(P.cyan, 7.6 - o * 3 + (o < -0.2 && o > -0.5 ? 2 : 0), a, y)); } const seam = y - TOP - 84 + 2.4 * o * o - 2.4; if (seam >= 0 && seam < 1) c.set(a, y, P.titan[2]); });
  letters(c, x - 6, TOP + 35, DIGITS.O, P.armor[2]); letters(c, x - 7, TOP + 35, DIGITS.O, P.armor[3]); letters(c, x, TOP + 39, DIGITS[2], P.armor[2]);
  for (const y of [TOP + 47, TOP + 78]) { rod(c, [x - 13.6, y], [x + 13.6, y], 2.7, P.armor, { caps: false }); for (const o of [-9, 9]) screw(c, x + o, y, 1.6); } // straps
  solid(c, O(x - way * 0.6, TOP + 62.5, 9.6), P.titan, { round: 3, grain: 0.2 }); O(x - way * 0.6, TOP + 62.5, 7.4).each((a, y) => c.set(a, y, P.carbon[1])); // the gauge
  solid(c, L([x, TOP + 5], [x, TOP + 10], 6.2), P.copper, { round: 5, grain: 0.2 }); for (let q = -5; q <= 5; q += 2) for (let y = TOP + 3; y < TOP + 11; y++) c.blend(x + q, y, P.copper[1], 0.5); // the collar, with a grip
  solid(c, L([x - 5, TOP - 3], [x + 5, TOP - 3], 4.2), P.titan, { round: 4, grain: 0.2 }); solid(c, L([x, TOP - 10], [x, TOP - 5], 2.2), P.chrome, { round: 2, grain: 0 }); // the valve
  solid(c, L([x - 7.5, TOP - 13], [x + 7.5, TOP - 13], 2.7), P.blood, { round: 3, grain: 0.2 }); for (let q = -8; q <= 8; q += 3) for (let y = TOP - 15; y < TOP - 10; y++) c.blend(x + q, y, P.blood[1], 0.6); // the red wheel
  solid(c, L([x + way * 9, TOP - 3], [x + way * 11, TOP - 3], 3.4), P.gold, { round: 3, grain: 0.2 }); // where the hose goes in
})));
const HOSE = TANKS.map(([x, way], n) => [[x + way * 12, TOP - 3], [x + way * 19, TOP - 12], [x + way * 27, TOP - 23], [x + way * 38, TOP - 20], [PORT[n][0], PORT[n][1] - 9]]);
function oxygen(c, n, dock, hose, press, t, b) {
  const [x, way] = TANKS[n], slide = 150 * (1 - dock * dock * (3 - 2 * dock)), y = TOP + 62.5 + slide, gx = x - way * 0.6, lung = n ? LEFT : RIGHT, port = swell(lung, b)(PORT[n]);
  if (press) halo(c, x, y - 6, 34, P.cyan[6], 0.34 * press); put(c, tank[n](), 0, slide);
  const side = x + way * 11; for (let j = 0; j < 30; j++) { const fill = press ? 0.2 + 0.8 * press : 0.2, on = 1 - j / 30 < fill; for (let i = -1; i <= 1; i++) c.set(side + i, y - 20 + j + (j > 5 ? 8 : 0), i === 1 ? P.titan[2] : on ? tone(P.cyan, 5 + 3 * wave(j / 15 + t * 2) + (i < 0 ? 1.5 : 0), side + i, j) : P.carbon[2]); if (on && j % 9 === Math.floor(turn(t * 2) * 9)) c.set(side - 1, y - 20 + j + (j > 5 ? 8 : 0), WHITE); }
  if (press) O(gx, y, 7.4).each((a, q) => c.blend(a, q, P.cyan[2], 0.75 * press)); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.75 + (i / 8) * 1.5); c.set(gx + Math.cos(a) * 6.2, y + Math.sin(a) * 6.2, i > 6 ? P.blood[7] : P.cyan[9]); }
  { const a = Math.PI * (0.85 + press * (1.02 + 0.1 * b)); for (let q = -1.5; q <= 5; q += 0.5) c.set(gx + Math.cos(a) * q, y + Math.sin(a) * q, WHITE); sphere(c, gx, y, 1.7, P.copper); }
  if (hose <= 0) return; const line = track([...HOSE[n].slice(0, -1), [port[0], port[1] - 9]]), cut = Array.from({ length: 12 }, (_, i) => line.at((i / 11) * hose).slice(0, 2)); cable(c, cut, 3.1, { ends: false }); { const [hx, hy] = line.at(0.02); solidRing(c, hx, hy, 4.4, P.gold); }
  if (hose < 1) { sphere(c, ...cut.at(-1), 4, P.titan); return; }
  if (press) { flow(c, line, t, { colors: P.cyan, gap: 14, size: 3, k: 0.9 * press, trips: 3 }); halo(c, ...port, 20, P.cyan[8], 0.35 * press); }
  sphere(c, ...port, 8.4, P.titan); solidRing(c, ...port, 6.2, P.armor); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; c.set(port[0] + Math.cos(a) * 7, port[1] + Math.sin(a) * 7, P.titan[1]); } sphere(c, ...port, 3.4, press ? between(P.titan, P.cyan, press) : P.titan); rod(c, [port[0], port[1] - 11], [port[0], port[1] - 6], 3.8, P.gold);
}
const solidRing = (c, x0, y0, r, colors) => { for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d <= r) c.set(x, y, d > r - 1 ? colors[0] : tone(colors, 6.5 - (dx * 0.5 + dy * 0.6) / r * 4.5, x, y)); } };

// Levels 17 to 20: a turbo in each lung. Air is drawn in at the wheel, runs round the snail shell and leaves through the duct.
const TURBO = [[RIGHT, [84, 186], 1], [LEFT, [218, 186], -1]];
const housing = [0, 1].map((n) => once(() => pack((c) => {
  const [, [x, y], way] = TURBO[n], shell = Array.from({ length: 41 }, (_, i) => { const s = i / 40, a = -0.9 + s * TAU * 0.93, r = 24.5 + s * 1.5; return [x + way * Math.cos(a) * r, y + Math.sin(a) * r, 4.2 + 5.4 * s]; }), m = join(...[0, 1, 2, 3].map((q) => { let u = O(...shell[q]); for (let i = q; i < 41; i += 4) u = u.or(O(...shell[i])); return u; }));
  for (const [ex, ey] of [[x - way * 27, y - 20], [x + way * 24, y + 27]]) plate(c, L([x, y], [ex, ey], 9, 4.6), { screws: [[ex, ey]], bevel: 3, engrave: 0, size: 2.2 }); // two feet
  solid(c, m, P.titan, { round: 9, grain: 0.4 }); for (let i = 3; i < 41; i += 4) { const [px, py, r] = shell[i], a = Math.atan2(py - y, px - x); for (let q = -r + 2; q < r - 1; q += 0.6) { c.blend(px + Math.cos(a) * q, py + Math.sin(a) * q, P.titan[1], 0.55); c.blend(px + Math.cos(a) * q + 1, py + Math.sin(a) * q + 1, P.titan[12], 0.35); } } // ribs along the shell
  solid(c, O(x, y, 22.5), P.titan, { round: 4, grain: 0.2 }); solid(c, O(x, y, 18.6), P.copper, { round: 2, grain: 0 }); O(x, y, 17.2).each((a, b) => c.set(a, b, INK)); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; screw(c, x + Math.cos(a) * 20.6, y + Math.sin(a) * 20.6, 1.5); }
})));
function wheel(c, x0, y0, R, angle, way, power) { // curved blades around a cone, with short ones in between
  for (let y = Math.floor(y0 - R); y <= y0 + R; y++) for (let x = Math.floor(x0 - R); x <= x0 + R; x++) {
    const dx = (x + 0.5 - x0) * way, dy = y + 0.5 - y0, d = Math.hypot(dx, dy) / R; if (d > 1) continue; const f = turn((Math.atan2(dy, dx) / TAU) * 9 + d * d * 1.5 - angle), short = d > 0.6 && f > 0.5, g = turn(f * (d > 0.6 ? 2 : 1)); let v = g < 0.16 ? 11 : g < 0.62 ? 8.6 - g * 7 + (short ? -0.8 : 0) : 0.4; if (d > 0.93) v = g < 0.6 ? v - 2 : 0;
    const metal = tone(P.titan, v - (dx * way + dy) / R * 1.6, x, y); c.set(x, y, power ? mix(metal, tone(P.cyan, g < 0.62 ? 8.5 + 3 * (1 - d) : 1.2 + 7.5 * (1 - d), x, y), power * (g < 0.16 ? 0.3 : g < 0.62 ? 0.46 : 0.95)) : metal);
  }
  sphere(c, x0, y0, R * 0.3, P.titan); solidRing(c, x0, y0, R * 0.17, power ? P.cyan : P.copper); c.set(x0 - 1, y0 - 1, WHITE);
}
function turbo(c, n, k, duct, power, t, b) {
  const [lung, at, way] = TURBO[n], [x, y] = swell(lung, b)(at), dx = x - at[0], dy = y - at[1], [ex, ey] = lung.root;
  if (duct > 0) { const a = [ex, ey], z = [x + way * 13, y - 25], q = [lerp(a[0], z[0], duct), lerp(a[1], z[1], duct)], n1 = Math.hypot(z[0] - a[0], z[1] - a[1]), nx = -(z[1] - a[1]) / n1, ny = (z[0] - a[0]) / n1; rod(c, a, q, 7.4, P.titan); for (const s of [0.16, 0.5, 0.84]) if (s < duct) { const p = [lerp(a[0], z[0], s), lerp(a[1], z[1], s)]; rod(c, [p[0] - nx * 8, p[1] - ny * 8], [p[0] + nx * 8, p[1] + ny * 8], 2.3, P.titan, { caps: false }); for (const o of [-5, 5]) screw(c, p[0] + nx * o, p[1] + ny * o, 1.4); } for (const s of [0.33, 0.67]) if (s < duct) { const p = [lerp(a[0], z[0], s), lerp(a[1], z[1], s)], on = wave(t * 3 - s * 2); rod(c, [p[0] - nx * 4, p[1] - ny * 4], [p[0] + nx * 4, p[1] + ny * 4], 1.5, P.cyan, { outline: false, bias: on * 2 - 1 }); } }
  if (k <= 0) return; if (power) { halo(c, x, y, 48, P.cyan[6], (0.3 + 0.14 * b) * power); }
  if (k < 1) { const drop = (1 - k) ** 2 * 34; halo(c, x, y, 36 * k, P.cyan[8], 0.5); put(c, housing[n](), dx - way * drop, dy - drop); wheel(c, Math.round(x - way * drop), Math.round(y - drop), 16.4, 0, way, 0); return; }
  const px = at[0] + Math.round(dx), py = at[1] + Math.round(dy); { const a = [px - way * 31, py + 17], z = [px + way * 4 + way * 5 * b, py + 41 + 2.2 * b], m = [lerp(a[0], z[0], 0.6), lerp(a[1], z[1], 0.6)]; rod(c, m, z, 1.9, P.chrome); rod(c, a, m, 4.6, P.titan); rod(c, [lerp(a[0], m[0], 0.35), lerp(a[1], m[1], 0.35)], [lerp(a[0], m[0], 0.85), lerp(a[1], m[1], 0.85)], 1.6, power ? P.cyan : P.armor, { outline: false }); sphere(c, ...z, 3.6, P.copper); } // the arm that opens the shell with every breath
  put(c, housing[n](), dx, dy); wheel(c, px, py, 16.4, Math.round(9 + 9 * power) * t + 1.5 * b, way, power);
  gear(c, px - way * 27, py - 20, 9.6, 11, (way * t * TAU * 3) / 11, { colors: P.copper });
  if (power) for (let i = 0; i < 7; i++) { const s = turn(i / 7 + t * 2), a = -0.9 + s * TAU * 0.93, r = 25; const [hx, hy] = [px + way * Math.cos(a) * r, py + Math.sin(a) * r]; halo(c, hx, hy, 6, P.cyan[9], 0.75 * power * Math.sin(s * Math.PI)); } // air racing round the shell
}

// Levels 21 to 24: the storm. Lightning shimmers softly between two shapes; nothing here blinks.
const jag = (points, seed, rough = 0.24) => { let p = points; for (let n = 0; n < 3; n++) p = p.flatMap((a, i) => { const z = p[i + 1]; if (!z) return [a]; const o = (noise(i, n, seed) - 0.5) * 2 * rough * Math.hypot(z[0] - a[0], z[1] - a[1]); return [a, [(a[0] + z[0]) / 2 - ((z[1] - a[1]) / Math.hypot(z[0] - a[0], z[1] - a[1])) * o, (a[1] + z[1]) / 2 + ((z[0] - a[0]) / Math.hypot(z[0] - a[0], z[1] - a[1])) * o]]; }); return p; };
const bolt = (lung, points, seed, forks = []) => ({ lung, shapes: [0, 1].map((v) => [jag(points, seed + v * 7), ...forks.map(([from, to], i) => jag([points[from], to], seed + 20 + i + v * 7, 0.3))]) });
const BOLTS = [
  bolt(RIGHT, [[120, 124], [104, 108], [108, 92], [92, 80], [94, 70]], 81, [[2, [122, 82]], [3, [76, 92]]]), bolt(LEFT, [[176, 126], [194, 110], [188, 94], [206, 82], [204, 70]], 82, [[2, [174, 84]], [3, [224, 94]]]),
  bolt(RIGHT, [[116, 150], [92, 144], [80, 132], [62, 134], [52, 148]], 83, [[2, [70, 112]], [3, [54, 116]]]), bolt(LEFT, [[182, 152], [206, 146], [214, 132], [234, 132], [244, 148]], 84, [[2, [224, 110]], [3, [242, 116]]]),
  bolt(RIGHT, [[120, 190], [108, 214], [90, 212], [70, 230], [52, 246]], 85, [[2, [98, 226]], [3, [50, 220]]]), bolt(LEFT, [[196, 202], [206, 220], [222, 216], [234, 234], [244, 248]], 86, [[2, [208, 234]], [3, [248, 222]]]),
];
const CROWN = [
  bolt(RIGHT, [[92, 64], [84, 46], [94, 34], [80, 16]], 87, [[1, [66, 34]]]), bolt(LEFT, [[204, 64], [212, 46], [202, 34], [216, 16]], 88, [[1, [230, 34]]]),
  bolt(RIGHT, [[56, 112], [38, 102], [40, 84], [18, 70]], 89, [[2, [26, 92]]]), bolt(LEFT, [[240, 112], [258, 102], [256, 84], [278, 70]], 90, [[2, [270, 92]]]),
];
function strike(c, { lung, shapes }, k, t, b, i) {
  if (k <= 0) return; const move = swell(lung, b), first = wave(t * 2 + i * 0.31), power = 0.72 + 0.28 * wave(t * 3 + i * 0.17);
  shapes.forEach((lines, v) => { const a = clamp((v ? 1 - first : first) * 1.7 - 0.35) * power; if (a < 0.05) return; lines.forEach((pts, f) => { const p = pts.map(move); let n = 0; const all = Math.ceil((p.length - 1) * k), thin = f ? 0.62 : 1; for (let q = 0; q < all; q++) { const [x1, y1] = p[q], [x2, y2] = p[q + 1], m = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))) || 1; for (let j = 0; j < m; j++) { const x = lerp(x1, x2, j / m), y = lerp(y1, y2, j / m); n++; for (const [o, h, g] of [[1, 0, 0.6], [-1, 0, 0.6], [0, 1, 0.6], [0, -1, 0.6], [2, 0, 0.26], [-2, 0, 0.26], [0, 2, 0.26], [0, -2, 0.26], [3, 0, 0.12], [-3, 0, 0.12], [0, 3, 0.12], [0, -3, 0.12]]) ray(c, x + o, y + h, P.cyan[8], g * a * thin); ray(c, x, y, n % 9 < 6 ? WHITE : P.cyan[10], a * (f ? 0.8 : 1)); if (!f) ray(c, x + 1, y, WHITE, a * 0.6); } } }); });
}
const GUSTS = Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, r = noise(i, 1, 91), far = noise(i, 2, 91); return { r, line: track([[148 + s * (22 + 10 * r), -6 + 8 * far], [148 + s * (44 + 26 * r), 30 + 10 * far], [148 + s * (88 + 24 * r), 66 + 18 * far], [148 + s * (112 + 26 * r), 126 + 20 * far], [148 + s * (118 + 26 * r), 210 + 30 * far]]) }; });
function wind(c, k, t, b) { for (const [i, { r, line }] of GUSTS.entries()) { const s = turn(b * 0.62 + i * 0.137), long = 0.16 + 0.1 * r, n = Math.ceil(line.len * long); for (let q = 0; q < n; q++) { const u = s - (q / n) * long; if (u < 0) continue; const [x, y] = line.at(u), a = k * Math.sin(clamp(u) * Math.PI) * (1 - q / n) * 0.85; ray(c, x, y, q < 4 ? WHITE : P.cyan[10], a); ray(c, x, y + 1, P.cyan[8], a * (r > 0.5 ? 0.7 : 0.35)); } } }

// ---- the picture ----------------------------------------------------------------------------------------------------------

// Beyond level 24: golden air sacs, wherever the machines and the big airways leave room.
const onSleeve = (x, y) => [RIGHT, LEFT].some(({ root }) => [0.3, 0.6, 0.9, 1.2].some((s) => Math.hypot(x - lerp(SPLIT[0], root[0], s), y - lerp(SPLIT[1], root[1], s)) < 16));
const GOLDEN = goldSacs([38, 62, 258, 262], 13, (x, y) => !onSleeve(x, y) && [RIGHT, LEFT].some((lung) => surface(lung).far[Math.round(y) * FW + Math.round(x)] > 5) && TURBO.every(([, [a, b]]) => Math.hypot(x - a, y - b) > 41) && Math.hypot(x - SPLIT[0], y - SPLIT[1]) > 30);
function golden(c, extra, t, b) { drawEach(GOLDEN, extra, (at, i, bright) => {
  const [x, y] = swell(at[0] < 148 ? RIGHT : LEFT, b)(at).map(Math.round), r = 3.3 + 0.7 * noise(i, 5, 71) + 0.25 * b; halo(c, x, y, bright ? 9 : 6.5, P.gold[8], (bright ? 0.5 : 0.28) + 0.12 * wave(t + i * 0.37)); sphere(c, x, y, r, P.gold); if (bright) c.set(x - 1, y - 1, WHITE);
}); }

export function draw(level, { t = 0.2, air = 'calm', extra = 0, lesson = false, burst = 0 } = {}) {
  const c = copy(room()), b = wave(t), fill = (lung) => (burst && lung === LEFT ? lerp(b, -7.4 + 0.5 * b, burst) : b), breath = AIR[air], storm = done(level, 21, 24) / 4, beat = turn(t * BEATS[air]), thump = squeeze(beat);
  for (const p of NECK_FLOW) flow(c, p, 1 - t, { gap: 16, k: 0.35, trips: 2 }); for (const p of JUGULAR_FLOW) flow(c, p, t, { colors: P.vein, gap: 18, k: 0.3, trips: 2 });
  if (burst) looseAir(c, b, t, burst); diaphragm(c, b); put(c, heart(Math.round(thump * 4)));

  // The lungs: a pale skin over many small lobules, with the light of what grows inside.
  const skin = between(LUNG, STORM, clamp(storm * 1.25)), lit = done(level, 1, 4);
  for (const lung of [RIGHT, LEFT]) lungs(c, lung, fill(lung), skin, { storm, t, glow: storm ? mix(P.vein[8], P.cyan[8], storm) : mix(P.blood[7], SAC[8], done(level, 5, 8) / 4), power: 0.06 + lit * 0.035 + storm * 0.3 });

  if (lesson || burst) for (const lung of [RIGHT, LEFT]) seams(c, lung, fill(lung), b);

  // Levels 1 to 4: blood vessels light up, branch by branch. Blue runs out from the heart, red runs back.
  const shown = lit ? 0.4 + lit * 1.4 : 0, size = ({ gen }) => [[3.1, 2.4], [2.4, 1.9], [1.9, 1.5], [1.5, 1.15], [1.15, 0.95], [0.95, 0.8]][gen];
  for (const [trees, colors] of [[BLUE, P.vein], [RED, P.blood]]) for (const { lung, out, paths } of trees) {
    const move = swell(lung, fill(lung)), on = (s) => clamp(shown - s.gen + 0.2);
    tubes(c, out.filter((s) => s.gen < 4 && on(s) < 1), move, size, (i, v) => mix(c.data[i], skin[Math.round(clamp(v * 0.42, 0, 12))], 0.5), 0.12);
    if (lit > 2.5) tubes(c, out.filter((s) => s.gen < 3), move, (s) => size(s).map((r) => r + 2.4), (i) => mix(c.data[i], colors[7], 0.17 * (lit - 2)), 0);
    if (shown) { tubes(c, out, move, size, (i, v) => mix(colors[2], tone(colors, v + 0.6, i % FW, (i / FW) | 0), 0.9), 0.6, on); if (lit > 3) paths.forEach((p, n) => { if (n % 3 === 0) flow(c, track(p.filter((_, q) => q % 3 === 0 || q === p.length - 1).map(move)), colors === P.vein ? t : 1 - t, { colors, gap: 24, k: 0.7 * (lit - 3), trips: 2 }); }); }
  }

  // The airways, filled with the color of the breath. The wide ones are held open by small rings.
  const inner = between(WALL, breath, 0.5), wide = ({ gen }) => [[5.2, 4.2], [4.1, 3.2], [3, 2.4], [2.2, 1.7], [1.6, 1.25], [1.2, 0.95]][gen].map((r) => r * (0.97 + 0.07 * b));
  for (const { lung, out } of AIRWAY) tubes(c, out, swell(lung, fill(lung)), wide, (i, v, s, far) => { const x = i % FW, y = (i / FW) | 0, ring = s.gen < 3 && turn(far / (5.4 - s.gen * 0.7)) < 0.42; return tone(ring ? GRISTLE : inner, ring ? v * 0.9 + 0.6 : v * 0.84, x, y); });

  // Levels 5 to 8: air sacs bloom, from the bottom up.
  const bloom = (done(level, 5, 8) / 4) * SACS.length, grapes = between(SAC, SPARKSAC, storm);
  if (bloom) SACS.forEach(({ lung, at }, i) => { const k = clamp(bloom - i); if (k > 0) sacs(c, ...swell(lung, b)(at), k, i, b, grapes, storm); });

  // Levels 9 to 12: the windpipe turns to titanium from the top down, then its branches, then the hub where it splits.
  const metal = (done(level, 9, 10) / 2) * RINGS, sleeve = amount(level, 11), core = amount(level, 12), gauge = amount(level, 16);
  for (const lung of [RIGHT, LEFT]) pipe(c, SPLIT, lung.root, lung === RIGHT ? 8.2 : 7.6, { pitch: 6.6, air: breath, breeze: b, ring: (n) => (sleeve > (n + 1) / 7 ? 1 : 0) });
  pipe(c, [148, -4], [148, 101], PIPE, { air: breath, breeze: b, ring: (n) => (metal - n >= 0.5 ? 1 : 0), glow: (n) => core * wave(t * 2 - n / 8) });
  breeze(c, b, breath, fill);

  // Levels 13 to 20: tanks, hoses, pressure, then the turbos with their ducts.
  const duct = amount(level, 19), speed = amount(level, 20);
  TURBO.forEach((_, n) => turbo(c, n, amount(level, 17 + n), duct, speed, t, b));
  if (sleeve > 0) sleeves(c, sleeve, core, t); if (core > 0) hub(c, core, t);
  TANKS.forEach((_, n) => { const k = amount(level, 13 + n); if (k > 0) oxygen(c, n, k, amount(level, 15), gauge, t, b); });
  golden(c, extra, t, b);

  // Levels 21 to 24: lightning, wind, and a crown of light around both lungs.
  const blow = amount(level, 23), crown = amount(level, 24);
  BOLTS.forEach((s, i) => strike(c, s, i < 2 ? amount(level, 21) : amount(level, 22), t, b, i));
  if (blow) wind(c, blow, t, b); if (crown) { rim(c, crown, t, b); CROWN.forEach((s, i) => strike(c, s, crown, t, b, i + 6)); }
  return c;
}

// The crown: a line of light that runs around the edge of both lungs.
const EDGES = [RIGHT, LEFT].map((lung) => once(() => track([...lung.pts, lung.pts[0]])));
function rim(c, k, t, b) { [RIGHT, LEFT].forEach((lung, n) => { const p = EDGES[n](), move = swell(lung, b), m = Math.ceil(p.len * 1.1); for (let i = 0; i < m; i++) { const s = i / m, [x, y] = move(p.at(s)), a = k * (0.5 + 0.5 * wave(s * 5 - t * 2 * lung.way)), j = (noise(i >> 2, 5, 92) - 0.5) * 1.6; ray(c, x + j, y, mix(P.cyan[9], WHITE, a * 0.7), 0.4 + 0.6 * a); for (const [o, h, g] of [[1, 0, 0.5], [-1, 0, 0.5], [0, 1, 0.5], [0, -1, 0.5], [2, 0, 0.22], [-2, 0, 0.22], [0, 2, 0.22], [0, -2, 0.22]]) ray(c, x + j + o, y + h, P.cyan[8], g * a); } }); }

// For the lessons: the fissures as clear lines, and the outer pleura, which lines the chest wall. It stays where it is when the lung shrinks.
const lines = (lung) => (lung.lines ??= { cuts: lung.fissures.map((f) => { const l = track(f); return Array.from({ length: 401 }, (_, i) => l.at(i / 400)).filter(([x, y]) => surface(lung).far[Math.round(y) * FW + Math.round(x)] > 1); }), edge: track([...lung.pts, lung.pts[0]]) });
function seams(c, lung, fill, b) {
  const { cuts, edge } = lines(lung), move = swell(lung, fill), wall = swell(lung, b), cx = lung === RIGHT ? 90 : 210, cy = 150;
  for (const cut of cuts) for (const q of cut) { const [x, y] = move(q); c.blend(x, y - 1, LUNG[1], 0.55); c.blend(x, y, LUNG[0], 0.9); c.blend(x, y + 1, LUNG[9], 0.35); }
  const n = Math.ceil(edge.len * 1.5); for (let i = 0; i < n; i++) {
    const p = edge.at(i / n), q = edge.at(((i + 2) % n) / n), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; if (nx * (p[0] - cx) + ny * (p[1] - cy) < 0) { nx = -nx; ny = -ny; }
    if ((p[0] - lung.root[0]) * lung.way < 6 || ny > 0.55 || (nx * lung.way < -0.1 && ny > -0.3)) continue; const [x, y] = wall(p); c.blend(x + nx * 5, y + ny * 5, P.cyan[8], 0.75); c.blend(x + nx * 6, y + ny * 6, P.vein[4], 0.5);
  }
}
const DRIFT = Array.from({ length: 34 }, (_, i) => [noise(i, 1, 96), noise(i, 2, 96), noise(i, 3, 96)]);
function looseAir(c, b, t, k) { // the air between the two layers of the pleura
  const { far } = surface(LEFT), [rx, ry] = LEFT.root, at = (x, y) => far[Math.round(ry + (y - ry) / growY(b, y > ry)) * FW + Math.round(rx + (x - rx) / growX(b))] ?? -99;
  for (let y = 40; y < FH; y++) for (let x = 160; x < FW; x++) if (at(x, y) > -4) c.blend(x, y, tone(AIR.calm, 2.2 + (soft(x, y, 26, 97) - 0.5) * 2.4, x, y), 0.72 * k);
  for (const [i, [u, v, w]] of DRIFT.entries()) { const x = 200 + u * 58 + 3 * Math.sin((t + w) * TAU), y = 66 + v * 190 + 2.4 * Math.cos((t + u) * TAU); if (at(x, y) < 2) continue; c.blend(x, y, AIR.calm[9], 0.85 * k); c.blend(x + 1, y, AIR.calm[7], 0.6 * k); c.blend(x, y + 1, AIR.calm[7], 0.6 * k); if (i % 3 === 0) c.blend(x - 1, y, AIR.calm[6], 0.5 * k); }
}

function lungs(c, lung, b, colors, { glow, power, storm, t }) {
  const [ex, ey] = lung === RIGHT ? [84, 186] : [218, 186];
  const { light, far } = surface(lung), [rx, ry] = lung.root, sx = 1 / growX(b), X = new Float32Array(FW), bands = 7; for (let x = 0; x < FW; x++) X[x] = rx + (x - rx) * sx; const XI = Int32Array.from(X, Math.floor), XU = Float64Array.from(X, (v, x) => v - XI[x]);
  for (let y = 24; y < FH; y++) {
    const ys = ry + (y - ry) / growY(b, y > ry), j = Math.floor(ys), v = ys - j; if (j < 0 || j >= FH - 1) continue;
    for (let x = 0; x < FW; x++) {
      const xs = X[x], i = XI[x], u = XU[x]; if (i < 0 || i >= FW - 1) continue; const k = j * FW + i, a = (1 - u) * (1 - v), e = u * (1 - v), f = (1 - u) * v, g = u * v, d = far[k] * a + far[k + 1] * e + far[k + FW] * f + far[k + FW + 1] * g, at = y * FW + x; if (d < -29) continue;
      if (d > 0) {
        let shine = light[k] * a + light[k + 1] * e + light[k + FW] * f + light[k + FW + 1] * g;
        if (storm) { const dx = x - ex, dy = (y - ey) * 0.8, r = Math.hypot(dx, dy), w = Math.sin((Math.atan2(dy, dx * lung.way) * 2 + r * 0.085 - t * TAU) + (soft(xs, ys, 17, 93) - 0.5) * 5) * 0.62 + (soft(xs, ys, 9, 94) - 0.5) * 1.5; shine = lerp(shine, clamp(shine * 0.6 + 1.2 + w * 3.4, 0.4, 12), storm); } // clouds that turn around the turbo
        c.data[at] = tone(colors, shine, x, y);
      }
      else if (c.data[at] < 0) continue; else if (d > -1.1) c.data[at] = mix(c.data[at], colors[0], 0.9);
      else { if (y < 214 && Math.abs(d + 5.5) < 0.6 && (x - rx) * lung.way > 0) c.data[at] = mix(c.data[at], C.rim, 0.4); const near = Math.floor((1 + d / 29) ** 1.7 * bands + ((x + y) % 2 ? 0.25 : -0.25)); if (near > 0) c.data[at] = mix(c.data[at], glow, (near / bands) * power); } // the thin sheet around the lung, and its light on the body
    }
  }
}

export function focus(level) {
  if (level <= 4) return { kind: 'knit', points: [BLUE, RED][level % 2].flatMap(({ out }) => out.filter((s) => s.gen === level).map((s) => s.pts.at(-1))).slice(0, 16) }; // which vessels, sacs or parts changed
  if (level <= 8) { const n = SACS.length / 4, i = level - 5; return { kind: 'color', points: SACS.slice(Math.floor(i * n), Math.ceil((i + 1) * n)).map((s) => s.at) }; }
  if (level <= 12) return { kind: 'gold', points: [[[148, 24]], [[148, 70]], [[134, 114], [162, 116]], [SPLIT]][level - 9] };
  if (level <= 16) return { kind: 'power', points: [[[20, 210]], [[276, 210]], PORT, [[20, 220], [276, 220]]][level - 13] };
  if (level <= 20) return { kind: 'power', points: [[TURBO[0][1]], [TURBO[1][1]], [[108, 150], [190, 150]], [TURBO[0][1], TURBO[1][1]]][level - 17] };
  return { kind: 'power', points: [[[96, 96], [200, 96]], [[68, 134], [228, 134], [80, 220], [222, 220]], [[70, 40], [226, 40]], [[88, 62], [208, 62], [148, 100]]][level - 21] };
}
