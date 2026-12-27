// The strongest view of the kidneys: one cell of the proximal tubule, where most of the sodium goes back into the blood.
//
//   draw(level, { t, lesson }) -> Canvas, W x H, with its own background. level: -12 to 0 to 24, t: 0 to 1, one loop without a seam
//   parts(level)  where the things are that can be named: { id: [x, y] }.  PUMPS(level), DOORS(level)  how many work in the middle cell
//
// On the left the filtrate, on the right a capillary. Real physiology: the sodium pumps on the blood side push three sodium out for every two potassium they let in, and pay
// with ATP from the many mitochondria. That keeps sodium low inside, so it flows in from the filtrate: through NHE3, in trade for hydrogen, and through SGLT2, which pulls a
// sugar along. Water follows through aquaporins on both sides. Sugar leaves through GLUT2.
import { Canvas, hex, mix, noise } from './pixel.js';
import { soft, turn } from './gut-kit.js';
import { N, shades, smooth, blend, tone, pen, orb, oval, disc, sugar as hexagon, clamp, lerp, TAU, SEED, NA, KA, SCAR, GUARD } from './micro-kit.js';
import { W, H } from './nephron.js';

export { W, H };
const SALT = NA, LESSON = { salt: shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4'), sugar: shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa') }; // in the lessons salt is yellow and sugar pink, as in art/learn/
const SKIN = shades('#4a1a1c', '#8a3c30', '#c46c4c', '#ec9c70', '#ffc89c', '#fff0d8'), BODY = shades('#34141c', '#582830', '#824444', '#a86458', '#cc8c74', '#ecbc9c'), SORE = shades('#400808', '#8a1c14', '#cc4422', '#f07838', '#ffb068', '#ffe4b8'), GONE = shades('#1e181c', '#40343a', '#665459', '#8c787a', '#b09c9a', '#d8c8c2');
const FILTER = shades('#2c2a10', '#484418', '#6c6824', '#948e38', '#bcb65c', '#e4e094'), PURE = shades('#0e2a38', '#1a4658', '#2e6c80', '#54a0b0', '#94d8dc', '#e0fffc'), MURK = shades('#1e1008', '#3a2210', '#5c381a', '#805428', '#a67a44', '#ccaa78'), PLASMA = shades('#5a1420', '#7e2430', '#a43c40', '#c45c54', '#e08a74');
const BEAN = shades('#4a1c04', '#94420c', '#d8782a', '#ffae5c', '#ffe2b0'), HOT = shades('#4a0c04', '#a02408', '#e84c18', '#ff9048', '#ffd49c'), NHE = shades('#1a2a7a', '#3450c4', '#5c80f4', '#a4bcff', '#e8f0ff'), SGLT = shades('#5a0a5a', '#9c249c', '#d850d0', '#f4a0ec', '#ffe4fc'), AQUA = shades('#0a4a6a', '#1484a8', '#3cc4e4', '#94ecff', '#e8fcff'), HYDRO = shades('#7a1e08', '#d0440c', '#ff7c2c', '#ffb478', '#ffecd8'), STEEL = shades('#1c222c', '#4c5866', '#8492a2', '#b8c4d0', '#e4ecf2', '#ffffff'), ATP = hex('#fff27a'), DROP = shades('#0e5a7c', '#2494bc', '#64d0f0', '#b4f0ff', '#ffffff');

const EDGE = 100, FOOT = 216, TOP = 62, LOW = 250, PITCH = 11; // the cell: the side with the hairs, the side toward the blood, and its upper and lower border
const look = (level) => { const h = clamp(-level / 12), u = clamp(level / 24); return { h, u, sore: smooth(h / 0.45) * (1 - smooth((h - 0.5) / 0.5)), dead: smooth((h - 0.35) / 0.65), hair: 44 - 32 * smooth(h * 1.1) + 12 * u }; };
export const PUMPS = (level) => (level < 0 ? Math.round(lerp(4, 1, clamp(-level / 12))) : Math.round(lerp(4, 8, clamp(level / 24))));
export const DOORS = (level) => (level < 0 ? Math.round(lerp(7, 2, clamp(-level / 12))) : Math.round(lerp(7, 14, clamp(level / 24))));
const hairs = Array.from({ length: Math.ceil(H / PITCH) + 1 }, (_, i) => ({ i, y: i * PITCH + 2 + (noise(i, 1, 121) - 0.5) * 1.6, k: 0.9 + 0.14 * noise(i, 2, 121) })), mine = hairs.filter((q) => q.y > TOP + 8 && q.y < LOW - 6);
const longOf = (m, q) => m.hair * q.k * (noise(q.i, 3, 121) < 0.6 * m.h ? 0.3 : 1), sway = (q, x, t) => Math.sin(t * TAU + q.i * 0.5) * 1.5 * clamp((EDGE - x) / 50) ** 1.5;
const PUMP_Y = [92, 208, 130, 227, 111, 189, 73, 148], SUGAR_OUT = 168;
const spots = (level) => { const m = look(level); return { m, pumps: Array.from({ length: PUMPS(level) }, (_, i) => ({ i, y: PUMP_Y[i] })), doors: Array.from({ length: DOORS(level) }, (_, i) => { const q = mine[(i * 7 + 2) % mine.length]; return { i, q, kind: [0, 1, 0, 2][i % 4], x: EDGE - 7 - Math.max(2, longOf(m, q) - 14) * (0.25 + 0.6 * noise(i, 4, 121)), side: i % 2 ? 1 : -1 }; }) }; }; // kind 0: NHE3, 1: SGLT2, 2: water

const bean = (p, x, y, a, hot, gone) => { const col = blend(blend(BEAN, HOT, hot), GONE, gone); oval(p, x, y, 13, 6, a, (d, u, v, dx, dy) => (d > 0.86 ? col[2] : d > 0.72 ? col[9] : Math.abs(Math.sin(u * 7.5)) > 0.72 && Math.abs(v) < 0.62 ? col[10] : col[Math.round(clamp(5 - (dx * 0.4 + dy) * 0.25, 2, 8))])); };
const kept = new Map();
function still(level) {
  const key = Math.round(clamp(level, -12, 24) * 20); if (kept.has(key)) return kept.get(key);
  const m = look(key / 20), { h, u, sore, dead } = m, c = new Canvas(W, H), p = pen(c), hurt = (l) => blend(blend(l, SORE, sore * 0.65), GONE, dead * 0.88), skin = hurt(SKIN), flesh = hurt(BODY), wet = blend(blend(FILTER, PURE, clamp(u * 3) * 0.6), MURK, clamp(h * 1.6)), leak = 0.8 + 3 * h;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wall = Math.min(Math.abs(y - TOP - Math.sin(x / 13) * 2.4), Math.abs(y - LOW - Math.sin(x / 15 + 1) * 2.4)); let v;
    if (x < EDGE) v = tone(wet, 4.4 + (soft(x * 1.6, y, 40, 122) - 0.5) * 5 + (soft(x, y, 12, 123) - 0.5) * 1.6, x, y);
    else if (x < FOOT) {
      if (wall < leak) v = wet[2]; else { v = tone(flesh, 7 - (x - EDGE) / 70 + (soft(x, y, 9, 124) - 0.5) * 2.4 + (soft(x, y, 3, 125) - 0.5) * 1.2, x, y); if (wall < leak + 1.8) v = skin[9]; else if (wall < leak + 3) v = skin[4]; if (x < EDGE + 3) v = skin[11 - (x - EDGE) * 2]; else if (x < EDGE + 10) v = mix(v, skin[9], Math.abs(Math.sin(y * 0.9 + x * 1.7)) > 0.66 ? 0.5 : 0.1); if (x > FOOT - 3) v = skin[8]; }
      const fold = turn(y / 9.4 + 0.2 * Math.sin(x / 9)); if (x > FOOT - 40 + 14 * noise(Math.floor(y / 9.4), 1, 126) + 40 * dead && x < FOOT - 2 && fold < 0.16 && wall > 6) v = skin[fold < 0.08 ? 10 : 4]; // deep folds on the blood side make room for more pumps
    } else if (x < FOOT + 5) v = tone(skin, 9.4 + Math.sin(y * 0.4 + x) * 1.2, x, y);
    else if (x < FOOT + 14 + 10 * dead) v = dead > 0.05 ? mix(tone(BODY, 4, x, y), tone(SCAR, 6 + Math.sin(x * 1.3 + soft(x, y, 12, 127) * 6) * 2, x, y), dead) : tone(BODY, 4.2 + (soft(x * 1.4, y, 7, 128) - 0.5) * 5, x, y);
    else { const d = x - FOOT - 14 - 10 * dead; v = d < 3 ? (turn(y / 14) < 0.14 ? PLASMA[4] : tone(SKIN, 8 - d * 1.6, x, y)) : tone(PLASMA, 5.4 + (soft(x, y, 12, 129) - 0.5) * 2, x, y); } // a capillary with small windows in its wall
    c.data[y * W + x] = v;
  }
  for (const y of [TOP, LOW]) for (let j = 0; j < 3; j++) if (noise(j, y, 130) > h * 1.1) { const x = EDGE + 4 + j * 5, Y = Math.round(y + Math.sin(x / (y === TOP ? 13 : 15) + (y === TOP ? 0 : 1)) * 2.4); for (let i = -4; i <= 4; i++) { p(x, Y + i, NA[Math.abs(i) > 2 ? 5 : 9]); p(x + 1, Y + i, NA[3]); } }
  const core = (x, y, rx, ry) => { const col = blend(SEED, GONE, dead * 0.75); oval(p, x, y, rx, ry, 0, (d, a, b, dx, dy) => (d > 0.93 ? col[2] : d > 0.86 ? col[8] : Math.hypot(dx - 5, dy + 6) < 5.6 ? col[2] : col[Math.round(clamp(6.4 - (dx + dy) * 0.09 + (soft(dx + 60, dy + 60, 5, 131) - 0.5) * 4, 2, 11))])); };
  core(146, 156, 20, 25); core(146, 18, 19, 22); core(146, 296, 19, 22);
  [[192, 100, 0], [192, 212, 0.1], [186, 128, 0.15], [190, 238, -0.1], [188, 188, 0], [190, 82, -0.1], [130, 100, 1.1], [130, 214, -1], [160, 88, 0.5], [160, 226, -0.4]].slice(0, Math.round(6 + 4 * u)).forEach(([x, y, a], i) => bean(p, x, y, a, sore, noise(i, 1, 132) < dead * 1.1 ? 1 : 0));
  for (const [x, y] of [[190, 30], [188, 282]]) bean(p, x, y, 0, sore, dead > 0.5 ? 1 : 0);
  if (sore > 0.3) for (const [x, y] of [[222, 58], [226, 176], [228, 268]].slice(0, Math.round(sore * 3))) orb(p, x, y, 6, GUARD);
  if (dead) for (let j = 0; j < 7 * dead; j++) for (let y = 0; y < H; y++) { const x = FOOT + 5 + j * 3 + Math.sin(y / 17 + j * 2) * 4; for (let i = 0; i < 2; i++) p(x + i, y, SCAR[i ? 5 : 10]); }
  const made = { c, m, skin }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}

const drop = (p, x, y, k = 1) => { orb(p, x, y, 1.9, DROP, k); p(x, y - 2.6, DROP[9], k); }; // water
export function draw(level, { t = 0, lesson = false } = {}) {
  const NA = lesson ? LESSON.salt : SALT, sugar = lesson ? (p, x, y, k, size) => hexagon(p, x, y, k, size, LESSON.sugar) : hexagon;
  const at = clamp(level, -12, 24), { c: base, skin } = still(at), { m, pumps, doors } = spots(at), { h, u, dead } = m, c = new Canvas(W, H); c.data.set(base.data); const p = pen(c);
  for (let j = 0; j < 6; j++) { const y = H + 14 - turn(j / 6 + t / 3) * (H + 28), x = 258 + 6 * dead + Math.sin(y / 21) * 5; disc(p, x, y, 12, 0.62, 1.2 + Math.sin(y / 34)); } // blood
  const loose = Math.round(8 + 14 * h); for (let j = 0; j < loose; j++) { const y = turn(noise(j, 1, 133) + t) * (H + 20) - 10, x = 8 + noise(j, 2, 133) * Math.max(24, EDGE - m.hair - 16) + Math.sin(t * TAU + j) * 2.5; if (j % 5 === 1) sugar(p, x, y, 1, 0.8); else if (j % 5 === 3) drop(p, x, y); else orb(p, x, y, 2.2, NA); } // what is not taken back floats on
  // the brush border
  for (const q of hairs) { const long = longOf(m, q), r = 3.3 + 0.4 * u, tip = EDGE - long + r; for (let x = Math.floor(tip - r - 3); x <= EDGE; x++) { const y0 = q.y + sway(q, x, t), hw = x < tip ? Math.sqrt(Math.max(0, r * r - (tip - x) ** 2)) : r + clamp((x - EDGE + 5) / 5) * 1.4; for (let y = Math.floor(y0 - hw - 1); y <= y0 + hw + 1; y++) { const o = y + 0.5 - y0, a = Math.abs(o); if (a <= hw) p(x, y, a > hw - 1.1 ? skin[o < 0 ? 12 : 6] : a < 1 && x % 3 ? skin[6] : skin[Math.round(clamp(9.4 - (o / r) * 1.8, 4, 12))]); } } }
  for (const d of doors) { // the doors, and what comes through them
    const y0 = d.q.y + sway(d.q, d.x, t), y = y0 + d.side * 3.4, col = [NHE, SGLT, AQUA][d.kind], v = turn(t + d.i * 0.381966); for (let j = -4; j <= 4; j++) for (const e of [-1, 1]) { p(d.x + j, y + e * 1.9, col[e < 0 ? 10 : 6]); p(d.x + j, y + e * 2.9, col[4]); } p(d.x, y, col[1]);
    const what = [(a, b, k) => orb(p, a, b, 2.3, NA, k), (a, b, k) => { sugar(p, a, b, k, 0.85); orb(p, a - 1, b - 5.4, 1.9, NA, k); }, (a, b, k) => { drop(p, a, b, k); drop(p, a - 5, b + 2, k); }][d.kind];
    if (v < 0.4) { const k = smooth(v / 0.4); what(lerp(EDGE - m.hair - 22, d.x, k), lerp(y - 20 * d.side * noise(d.i, 6, 121), y, k), clamp(v * 12)); continue; }
    if (d.kind === 0 && v < 0.62) { const k = (v - 0.4) / 0.22; orb(p, lerp(d.x + 6, d.x - 20, k), y + 3 * d.side, 1.7, HYDRO, clamp((1 - k) * 4)); } // hydrogen leaves in trade
    const k = (v - 0.4) / 0.6, goal = d.kind === 1 ? SUGAR_OUT : d.kind === 2 ? 54 + ((d.i * 61) % 180) : pumps[d.i % pumps.length].y, pass = d.y0 ?? (y < 156 ? 122 : 190), in1 = clamp(k / 0.45), in2 = clamp((k - 0.45) / 0.4), out = clamp((k - 0.85) / 0.15), yy = lerp(lerp(y, pass, smooth(in1)), goal, smooth(in2)), xx = lerp(lerp(d.x, 150, in1), FOOT - 6, in2) + out * 34;
    if (d.kind === 0 && out > 0) continue; if (d.kind === 1) sugar(p, xx, yy, clamp((1 - k) * 8), 0.85); else if (d.kind === 2) drop(p, xx, yy, clamp((1 - k) * 8)); else orb(p, xx, yy, 2.3, NA, clamp((0.85 - k) * 10));
  }
  for (let j = -3; j <= 6; j++) for (const e of [-1, 1]) { p(FOOT + j, SUGAR_OUT + e * 5, KA[e < 0 ? 8 : 5]); p(FOOT + j, SUGAR_OUT + e * 6, KA[3]); p(FOOT + j, SUGAR_OUT + e * 4, KA[10], 0.6); } // GLUT2
  for (const q of pumps) { // three sodium out, then two potassium in, one ATP each time
    const v = turn(t * 2 + q.i * 0.37), out = v < 0.5, y = q.y, push = out ? smooth(v / 0.4) : 1 - smooth((v - 0.5) / 0.4), head = lerp(FOOT - 11, FOOT + 5, push), box = (x0, x1, h, fn) => { for (let x = Math.round(x0); x <= x1; x++) for (let j = -h; j <= h; j++) p(x, y + j, fn(x, j)); };
    box(FOOT - 9, FOOT + 10, 8, (x, j) => (Math.abs(j) === 8 || x === FOOT - 9 || x === FOOT + 10 ? STEEL[1] : Math.abs(j) > 4 ? STEEL[Math.round(clamp(9 - j * 0.55 + (x % 6 === 0 ? -2.5 : 0), 3, 12))] : STEEL[1])); // a silver cylinder through the membrane
    box(FOOT - 18 + push * 12, head, 1, (x, j) => STEEL[j < 0 ? 12 : j ? 5 : 9]); box(head - 1, head + 2, 4, (x, j) => STEEL[Math.round(clamp(10 - j * 0.9 - (x > head ? 2 : 0), 3, 12))]); box(FOOT - 20 + push * 12, FOOT - 18 + push * 12, 4, (x, j) => STEEL[Math.round(clamp(9 - j, 3, 12))]); // the piston moves in and out
    if (out) { const k = v / 0.5; for (const e of [-1, 0, 1]) orb(p, lerp(FOOT - 4, FOOT + 30, k) + Math.abs(e) * 2, y + e * lerp(2, 7, k), 2.2, NA, clamp((1 - k) * 5)); const a = clamp(1 - k * 3); if (a) { for (let j = -4; j <= 4; j++) p(FOOT - 15 + (j < 0 ? 1 : -1) - j * 0.4, y + j, ATP, a); for (let i = -2; i <= 2; i++) p(FOOT - 15 + i, y, ATP, a); } }
    else { const k = (v - 0.5) / 0.5; for (const e of [-1, 1]) orb(p, lerp(FOOT + 26, FOOT - 24, k), y + e * lerp(6, 2.4, Math.min(1, k * 2)), 2.2, KA, clamp((1 - k) * 5)); }
  }
  return c;
}

export function parts(level) {
  const { m, pumps, doors } = spots(clamp(level, -12, 24)), of = (kind) => { const d = doors.find((q) => q.kind === kind) ?? doors[0]; return [d.x, d.q.y + d.side * 3.4]; }, q = mine[6];
  return { hairs: [EDGE - longOf(m, q) / 2, q.y], nhe: of(0), sglt: of(1), pump: [FOOT, pumps[0].y], glut: [FOOT + 2, SUGAR_OUT], power: [192, 212], filtrate: [28, 156], blood: [262, 156] };
}
