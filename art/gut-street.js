// The microscope view: we look through a round lens at one spot in the gut, which slowly becomes a street of the microbe city.
//   0 to 8 sore and sick, 9 to 16 healing, 17 to 24 the microbes return, 25 to 33 a village, 34 to 48 the city
// Everything has a distance z: 1 is right in front of us, 7 is far down the street. Far things are small, dim and hazy.
//   scene()   draws all that stands still, once, and remembers how near every pixel is
//   draw()    copies that and adds what moves: traffic, citizens, bubbles, light. t runs 0 to 1 and the loop is seamless.
import { Canvas, mix, noise, hex, ramp, line } from './pixel.js';
import { lerp, done } from './tissue.js';
import { W, H, TAU, turn, clamp, fine, soft, glow, ball, tubeLine, KINDS } from './gut-kit.js';
import { SK, N, WARM } from './gut-towers.js';
import { night } from './gut-settle.js';

export { W, H };
const CX = 166, CY = 180, R = 155, EYE = 198, TALL = 150; // the lens, the horizon, and how high above the street we stand
let HAZE = hex('#40297f'), FLESH = null, AIR = null; // the colors of the air and the wall change as the gut heals, see mood()
const GREEN = fine(ramp('#06281f', '#0f4a3a', '#1c8a55', '#4fd06a', '#c4ff8a')), WOOD = fine(ramp('#1c0a14', '#5a2a22', '#94502e', '#cc8444', '#ffcf8a'));
const INK = hex('#12081f'), gx = (X, z) => CX + X / z, gy = (z) => EYE + TALL / z, haze = (z) => clamp((z - 2) * 0.13, 0, 0.62);
const INSIDE = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) INSIDE[y * W + x] = Math.hypot(x + 0.5 - CX, y + 0.5 - CY) < R ? 1 : 0;

// A pen at distance z: hidden by nearer things, and hazier the farther away it is.
const pen = (c, zb, z, keep = false, fog = haze(z)) => {
  const near = Math.fround(100 / z);
  return (x, y, color, k = 1) => {
    x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (!INSIDE[i] || zb[i] > near) return;
    if (fog) color = mix(color, HAZE, fog); c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); if (keep && k >= 0.5) zb[i] = near;
  };
};
const box = (p, x, y, w, h, color, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, color, k); };
const oval = (p, x, y, rx, ry, color, k) => { for (let j = Math.floor(-ry); j <= ry; j++) for (let i = Math.floor(-rx); i <= rx; i++) if ((i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2 <= 1) p(x + i, y + j, color, k); };

// ---- the gut around us ----------------------------------------------------

const MOODS = { // the wall, the air, and the haze far away: sick, calm but dull, healthy, and in the evening light of the city
  sick: [ramp('#2a0610', '#6e1420', '#b83434', '#e8705a', '#ffb494'), ramp('#10040a', '#360a18', '#661a26', '#9c3436', '#d06a58'), hex('#4a1222')],
  dull: [ramp('#1c1522', '#4a3b4b', '#776678', '#a292a2', '#cdc0c9'), ramp('#120d18', '#2c2333', '#4a3d50', '#6e5f72', '#938698'), hex('#3a2f42')],
  well: [ramp('#2c0d28', '#7c3452', '#c46a76', '#ee9f95', '#ffdccd'), ramp('#24102a', '#5e2a4e', '#a05470', '#d88c96', '#ffd6c8'), hex('#8a4a6c')],
  city: [ramp('#2c0d28', '#74304e', '#b8606e', '#e6988f', '#ffd6c6'), ramp('#0b0624', '#1d1048', '#3c1c6c', '#7a3288', '#c8609a'), hex('#40297f')],
};
function mood(step) {
  const calm = done(step, 1, 8) / 8, heal = done(step, 9, 24) / 16, dark = night(step), blend = (n) => (i) => { const [a, b, c, d] = ['sick', 'dull', 'well', 'city'].map((m) => (n < 2 ? MOODS[m][n][i] : MOODS[m][2])); return mix(mix(mix(a, b, calm), c, heal), d, dark); };
  const five = [0, 1, 2, 3, 4]; FLESH = fine(five.map(blend(0))); AIR = fine(five.map(blend(1)), 12); HAZE = blend(2)(0);
}
function sky(p) { // the gut itself is a tunnel: ring after ring of soft folds, lit by the crystal at the end
  const col = AIR;
  for (let y = 0; y < EYE + 4; y++) for (let x = 0; x < W; x++) {
    const dx = x - CX, dy = (y - EYE) * 0.95, a = Math.atan2(-dy, dx), flat = Math.hypot(dx, dy) + 4, bump = Math.abs(Math.sin(a * 3.5 + Math.PI / 4)), q = Math.log(flat * (1 - 0.13 * bump)) * 3.6 + 0.35, f = turn(q), light = Math.max(0, 1 - Math.hypot(dx, y - 104) / 165);
    p(x, y, col[clamp(Math.round(1.2 + light * 3.4 + (f < 0.09 ? 3.4 : f < 0.24 ? 1.9 : f > 0.8 ? -2.2 : 0.7 - f * 1.4) - (bump < 0.16 ? 0.9 : 0) + ((x + y) % 2 ? 0.2 : -0.2)), 0, 11)]);
  }
}
function ground(p, lit, open) { // living gut wall: the road is paved with cells, and soft folds rise beside it
  for (let y = EYE + 1; y < H; y++) for (let x = 0; x < W; x++) {
    const z = TALL / (y + 0.5 - EYE), X = (x + 0.5 - CX) * z, side = Math.abs(X); if (z > 60) { p(x, y, FLESH[3]); continue; }
    const shine = Math.exp(-((X / 34) ** 2)) * clamp(z / 4, 0.25, 1), dim = clamp((z - 3) * 0.12, 0, 0.45);
    let tone;
    if (side < 95) {
      const u = X / 21, v = z / 0.15; let best = 9, next = 9, cell = 0;
      for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) { const cu = i + 0.5 + (noise(i, j, 7) - 0.5) * 0.6 + (j % 2) * 0.25, cv = j + 0.5 + (noise(i, j, 8) - 0.5) * 0.5, d = Math.hypot(u - cu, v - cv); if (d < best) { next = best; best = d; cell = noise(i, j, 9); } else if (d < next) next = d; }
      tone = next - best < 0.13 ? 2.6 : 4.6 + (cell - 0.5) * 1.7 - (best - 0.35) * 1.6; if (best < 0.17 && z < 3.4) tone -= 1.5; tone += shine * 1.5;
      if (z > 3.6) tone = lerp(tone, 4.6 + shine * 1.6, clamp((z - 3.6) / 2, 0, 0.8));
    } else {
      const wave = turn(z * 2.3 + Math.sin(X * 0.03) * 0.5 + soft(X, z * 40, 30, 3) * 0.6); tone = side < 112 ? 6.6 - Math.abs(side - 102) * 0.18 : 3.1 + (Math.sin(wave * TAU) * (open ? 0.8 : 1.5) + (soft(X, z * 90, 9, 4) - 0.5) * 1.6) * (open ? clamp(3 / z, 0, 1) : 1) - clamp((side - 112) / 120, 0, 1.2);
    }
    let color = mix(FLESH[clamp(Math.round(tone + ((x + y) % 2 ? 0.16 : -0.16)), 0, 8)], mix(HAZE, hex('#54206e'), 0.4), dim);
    if (shine > 0.2 && side < 95) color = mix(color, hex('#ff9bd0'), shine * (lit ? 0.24 : 0.1));
    const lineOf = lit ? Math.abs(side - 95) : 1e9, wide = Math.max(1.6, z * 0.6); if (lineOf < wide * 1.7) color = lineOf < wide * 0.7 ? hex('#d4ffff') : N.cyan; else if (lineOf < wide * 1.7 + 10) color = mix(color, N.cyan, 0.34 * (1 - (lineOf - wide * 1.7) / 10));
    if (open) color = mix(color, HAZE, 0.75 * clamp(1 - (y - EYE) / 26, 0, 1)); // far away everything sinks into the haze
    p(x, y, color);
  }
}

// ---- towers ----------------------------------------------------------------

let blinks, signs; // windows and signs that change their light
// A round tower. mid(j) and wide(j) give its middle and half width at height j, so it can bend, swell and end in a dome.
function tower(p, { base, h, mid, wide, col, id, fh = 9, ww = 5, neon = N.cyan, dna = null, band = 0, lit = 0.62, trim = true }) {
  let far = 0; for (let j = 0; j <= h; j += 3) far = Math.max(far, wide(j) + Math.abs(mid(j) - mid(0)));
  const x0 = Math.floor(mid(0) - far - 2), x1 = Math.ceil(mid(0) + far + 2);
  for (let y = Math.floor(base - h * 1.06); y <= base + 12; y++) for (let x = x0; x <= x1; x++) {
    const jj = clamp(base - y, 0, h), m = mid(jj), r = wide(jj); if (r < 0.6) continue; const u = (x + 0.5 - m) / r; if (Math.abs(u) > 1 + 1 / r) continue;
    const c = Math.sqrt(Math.max(0, 1 - u * u)), y0 = EYE + (y - EYE) / (1 + (r / 330) * c), j = base - y0; if (j < 0 || j > h) continue; // floors curve, because we look up or down at them
    if (Math.abs(u) > 1) { p(x, y, col[0], 0.9); continue; }
    let tone = 5.3 - u * 2.9 + (u < -0.82 ? -0.8 : 0) + (u > 0.9 ? 1.3 : 0); const q = j % fh, floor = Math.floor(j / fh), a = Math.asin(u) / Math.PI + 0.5, count = Math.max(2, Math.round((r * Math.PI) / (ww + 3))), k = Math.floor(a * count), f = (a * count - k) * ((r * Math.PI) / count);
    let color = col[clamp(Math.round(tone), 1, 8)];
    if (dna && j > dna[0] && j < dna[1]) { // a tall window with the DNA of the tower inside
      const s = Math.sin((j * 3) / r + id) * 0.6, g1 = Math.abs(u - s), g2 = Math.abs(u + s), thin = Math.max(2.1 / r, 0.1); color = mix(hex('#0a1040'), col[4], 0.25 + 0.2 * c); if (Math.floor(j) % 6 === 0 && Math.abs(u) < Math.abs(s)) color = mix(neon, N.white, 0.2); if (g2 < thin) color = g2 < thin * 0.5 ? N.white : N.pink; if (g1 < thin) color = g1 < thin * 0.5 ? N.white : neon;
      if (Math.abs(u + 0.72) < 0.07) color = mix(color, N.white, 0.6); if (j - dna[0] < 1.6 || dna[1] - j < 1.6) color = col[8]; p(x, y, color); continue;
    }
    if (trim && q < 1) color = col[clamp(Math.round(tone - 2.6), 0, 8)]; else if (trim && q < 2) color = col[clamp(Math.round(tone + 1.5), 1, 8)];
    else if (q > 2.4 && q < fh - 1.4 && f > 1.1 && f < ww + 1.1 && j < h - r * 0.72 && c > 0.3) {
      const n = noise(k + id * 17, floor, 21), on = n < lit, tint = noise(k + id * 5, floor, 22) > 0.88 ? neon : WARM[Math.floor(noise(k, floor + id, 23) * 3)], up = (q - 2.4) / (fh - 3.8);
      color = on ? mix(tint, hex('#ff8a4a'), up > 0.75 ? 0.45 : up < 0.25 && ww > 3 ? 0.12 : 0) : mix(col[1], hex('#3a4fa0'), up > 0.6 ? 0.5 : 0.2); if (on && ww > 4 && noise(k, floor, id) > 0.7 && up < 0.55 && f > 2 && f < 4.6) color = mix(col[1], tint, 0.3); // somebody is home
      if (on && noise(k, floor, id + 31) > 0.86) blinks.push([Math.floor(y) * W + Math.floor(x), noise(k, floor, 6), color]);
    }
    if (band && turn(a * 0.9 + j / band) < 0.1) color = turn(a * 0.9 + j / band) < 0.05 ? N.white : neon;
    p(x, y, color);
  }
}
function balcony(p, x, y, r, col, neon, green, id) { // a ring around a tower, with a railing and plants that hang down
  const s = (y - EYE) / 330;
  for (let i = -Math.ceil(r); i <= r; i++) { const c = Math.sqrt(Math.max(0, 1 - (i / r) ** 2)), yy = Math.round(y + s * r * c), tone = 5.4 - (i / r) * 2.6; for (let j = 0; j < 3; j++) p(x + i, yy + j, col[clamp(Math.round(tone + [2.4, 0, -3][j]), 0, 8)]); if (i % 3 === 0) { p(x + i, yy - 1, col[7]); p(x + i, yy - 2, col[7]); } p(x + i, yy - 3, neon);
    if (green && noise(i, id, 41) > 0.3) { const n = 1 + Math.floor(noise(i, id, 42) ** 2 * green); for (let j = 0; j < n; j++) p(x + i, yy + 2 + j, GREEN[clamp(Math.round(6.5 - (j / n) * 3 - (i / r) * 1.5 + (noise(i, j, 43) - 0.5) * 2), 1, 8)]); if (noise(i, id, 44) > 0.86) p(x + i, yy + 2 + n, noise(i, id, 45) > 0.5 ? N.pink : N.amber); if (i % 2) p(x + i, yy - 1, GREEN[6]); } }
}
function sphere(p, x, y, r, col, id, neon) { // a round home: a belt of windows, and panels that follow the curve
  for (let yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (let xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) {
    const nx = (xx + 0.5 - x) / r, ny = (yy + 0.5 - y) / r, d = Math.hypot(nx, ny); if (d > 1 + 0.9 / r) continue; if (d > 1) { p(xx, yy, col[0], 0.9); continue; }
    const nz = Math.sqrt(1 - d * d), tilt = clamp((y - EYE) / 420, -0.4, 0.4), lat = Math.asin(clamp(ny * Math.cos(tilt) - nz * Math.sin(tilt), -1, 1)), lon = Math.atan2(nx, nz) + 0.1 * id, tone = 1.3 + 6.6 * clamp(0.3 - nx * 0.45 - ny * 0.5 + nz * 0.35, 0, 1) + (nx > 0.75 ? 0.9 : 0);
    let color = col[clamp(Math.round(tone), 1, 8)]; const n = Math.max(6, Math.round((r * TAU) / 7.5)), k = Math.floor((lon / TAU + 1) * n), f = (lon / TAU + 1) * n - k;
    for (const [lo, hi, row] of [[-0.2, 0.2, 1], [0.44, 0.7, 2], [-0.7, -0.46, 3]]) if (lat > lo && lat < hi) { const on = noise(k, row, id) < 0.7; if (f > 0.2 && f < 0.85) { color = on ? (lat > lerp(lo, hi, 0.7) ? hex('#ffa04e') : WARM[Math.floor(noise(k, id, row) * 3)]) : mix(col[1], hex('#3a4fa0'), 0.35); if (on && noise(k, row, id + 9) > 0.8) blinks.push([yy * W + xx, noise(k, id, 6), color]); } else color = col[clamp(Math.round(tone - 1.4), 1, 8)]; }
    if (Math.abs(lat + 0.3) < 0.8 / r || Math.abs(lat - 0.31) < 0.8 / r) color = lat < 0 ? col[clamp(Math.round(tone + 1.6), 1, 8)] : neon;
    p(xx, yy, color);
  }
  for (const [a, b, k] of [[-0.45, -0.72, 1], [-0.52, -0.66, 0.9], [-0.38, -0.76, 0.6], [-0.6, -0.58, 0.5]]) p(x + a * r, y + b * r, N.white, k);
}
function helix(p, x, base, h, wide, r, a, b, id) { // two tubes that wind around each other
  const strand = (j, s, front) => { const w = j * (1.05 / wide) + s * Math.PI + id, deep = Math.cos(w); if (deep >= 0 !== front) return; const o = Math.sin(w) * wide, hw = r * (1 + 0.45 * Math.abs(deep)), col = s ? a : b; for (let i = Math.floor(-hw) - 1; i <= hw + 1; i++) p(x + o + i, base - j, Math.abs(i) > hw ? col[0] : j % 5 < 2 && Math.abs(i) < hw * 0.5 && i % 2 === 0 && front ? WARM[(j + i + 40) % 3] : col[clamp(Math.round(4.8 - (i / hw) * 2.6 + deep * 1.3), 1, 8)]); };
  for (const front of [false, true]) { if (front) for (let j = 2; j < h; j++) { const w = j * (1.05 / wide) + id, o = Math.abs(Math.sin(w) * wide); if (j % 6 < 2) for (let i = -o; i <= o; i++) p(x + i, base - j, j % 6 ? hex('#5a3a90') : i * Math.sin(w) > 0 ? N.amber : N.cyan); } for (let j = 0; j < h; j++) for (const s of [0, 1]) strand(j, s, front); }
}
function sign(p, z, x, y, n, color, id, across = false) { // a neon board with made-up symbols
  const w = across ? n * 7 + 3 : 9, h = across ? 9 : n * 7 + 3; box(p, x - 1, y - 1, w + 2, h + 2, INK); box(p, x, y, w, h, color); box(p, x + 1, y + 1, w - 2, h - 2, mix(color, INK, 0.82)); const spots = [];
  for (let g = 0; g < n; g++) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (noise(i + g * 3, j, id + 60) > 0.42) for (const m of [i, 4 - i]) spots.push([x + 2 + m + (across ? g * 7 : 0), y + 2 + j + (across ? 0 : g * 7)]);
  for (const [a, b] of spots) p(a, b, mix(color, N.white, 0.72)); signs.push({ color, z: Math.fround(100 / z), n: noise(id, 3, 61), at: spots.map(([a, b]) => b * W + a) });
}
function phage(p, x, foot) { // the crystal tower: it stands over the end of the street on six long legs
  const col = SK.plum, leg = [col[1], col[4], col[5], col[6], col[7], col[7], col[8], N.white, N.white], up = foot - 42;
  for (const [kx, ky, fx] of [[-30, -10, -36], [30, -10, 36], [-22, -2, -25], [22, -2, 25]]) { const s = Math.sign(kx); tubeLine(p, x + s * 8, up + 2, x + kx, up + ky + 6, 1.8, leg); tubeLine(p, x + kx, up + ky + 6, x + fx, foot - 2 + (Math.abs(kx) < 25 ? 3 : 0), 1.8, leg); ball(p, x + kx, up + ky + 6, 3.6, SK.glass); p(x + kx - 1, up + ky + 5, N.white); oval(p, x + fx, foot + (Math.abs(kx) < 25 ? 3 : 0), 4, 1, col[6]); }
  for (const [j, half, tone] of [[-4, 10, 3], [-3, 13, 5], [-2, 16, 8], [-1, 17, 6], [0, 17, 4], [1, 16, 4], [2, 13, 2], [3, 9, 1], [4, 6, 1]]) for (let i = -half; i <= half; i++) p(x + i, up + j, j === 0 && i % 3 === 0 ? N.cyan : col[clamp(tone - (i > half * 0.5 ? 1 : 0), 1, 8)]);
  for (let j = 0; j < 40; j++) for (let i = -10; i <= 10; i++) { const rib = j % 6, wide = rib === 5 ? 7.5 : 9; if (Math.abs(i) > wide) { if (Math.abs(i) < wide + 1.5) p(x + i, up - 5 - j, col[0]); continue; } const v = i / 9, a = turn((j + Math.asin(v) * 7) / 20); p(x + i, up - 5 - j, a < 0.14 ? (a < 0.07 ? N.white : N.cyan) : rib === 5 ? col[1] : rib === 2 && (i + 12) % 4 < 2 ? WARM[(j + i + 12) % 3] : col[clamp(Math.round(5.4 - v * 3 + (rib === 0 ? -1 : rib === 4 ? 1.4 : 0)), 1, 8)]); }
  for (const [j, half, tone] of [[-45, 9, 3], [-46, 13, 7], [-47, 14, 5], [-48, 10, 3]]) for (let i = -half; i <= half; i++) p(x + i, up + j, j === -47 && i % 2 ? N.pink : col[tone]);
  const hy = up - 76, r = 29, hot = SK.rose, V = [[0, -1.06], [0.9, -0.52], [0.9, 0.52], [0, 1.06], [-0.9, 0.52], [-0.9, -0.52]].map(([a, b]) => [x + 0.5 + a * r, hy + b * r]), [A, D, E] = [1, 3, 5].map((k) => [lerp(x + 0.5, V[k][0], 0.6), lerp(hy, V[k][1], 0.6)]);
  const faces = [[A, D, E, 6], [E, A, V[0], 7.4], [A, D, V[2], 4], [D, E, V[4], 5], [A, V[0], V[1], 5.6], [A, V[1], V[2], 3.2], [D, V[2], V[3], 2.4], [D, V[3], V[4], 3], [E, V[4], V[5], 6.2], [E, V[5], V[0], 8]], cross = ([ax, ay], [bx, by], u, v) => (bx - ax) * (v - ay) - (by - ay) * (u - ax);
  for (let v = Math.floor(hy - r - 2); v <= hy + r + 2; v++) for (let u = Math.floor(x - r); u <= x + r + 1; u++) for (const [a, b, d, tone] of faces) { const e = [cross(a, b, u + 0.5, v + 0.5), cross(b, d, u + 0.5, v + 0.5), cross(d, a, u + 0.5, v + 0.5)]; if (!(e.every((n) => n >= 0) || e.every((n) => n <= 0))) continue; const g = Math.min(...e.map(Math.abs)) / 60; p(u, v, hot[clamp(Math.round(tone - 1.2 + (g < 2.2 ? 1 : 0) - (v - hy) / 22 + ((u + v * 2) % 5 === 0 ? 0.7 : 0)), 1, 8)]); break; }
  for (const [a, b, d] of faces) for (const [m, n] of [[a, b], [b, d], [d, a]]) line(...m, ...n, (u, v) => p(u, v, hex('#ffe2f2'), 0.9));
  for (const [u, v] of [...V, A, D, E]) { p(u, v, N.white); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(u + i, v + j, N.white, 0.75); }
}

// ---- villi: they grow along the road like trees, and some carry a lamp -------

const LAMPS = [[-1, 1.62], [1, 1.62], [1, 2.5], [-1, 3.9], [1, 3.7], [-1, 5.3], [1, 5.3]].map(([s, z]) => ({ s, z, x: gx(s * 105, z), y: gy(z), h: 66 / z }));
function villus(p, x, y, h, r, lean, tip) { // a soft pink finger with a paler tip
  for (let j = 0; j < h; j++) { const u = j / h, e = Math.max(0, j - (h - r)), hw = Math.sqrt(Math.max(0, r * r - e * e)) * (1.25 - 0.4 * u + 0.35 * (1 - u) ** 6), m = x + lean * u * u; for (let i = Math.floor(-hw - 1); i <= hw + 1; i++) { const v = i / (hw || 1), n = clamp(Math.round(4.6 - v * 2.8 + u * 1.6 - (r > 3 && Math.round(j + v * v * 2) % 6 === 0 ? 1.3 : 0)), 1, 8); p(m + i, y - j, Math.abs(i) > hw ? FLESH[0] : tip ? mix(FLESH[n], tip[n], clamp((u - 0.45) * 1.6, 0, 0.75)) : FLESH[n]); } }
}
function bush(p, x, y, r, id) { // a round glowing plant
  const col = id % 3 ? GREEN : SK.rose; for (let j = -r * 1.5; j <= 0; j++) for (let i = -r * 1.5; i <= r * 1.5; i++) { const u = i / (r * 1.4), v = j / (r * 1.4), d = Math.hypot(u, v), n = noise(Math.floor(i / 2), Math.floor((j + (i % 3)) / 2), id); if (d > 0.82 + n * 0.25) continue; p(x + i, y + j, d > 0.8 + n * 0.12 ? col[1] : n > 0.93 ? (id % 3 ? N.pink : N.white) : col[clamp(Math.round(4.6 - u * 1.8 - v * 2 - 1 + (n - 0.5) * 4), 1, 8)]); }
}

// ---- the three food stalls ----------------------------------------------------

function awning(p, x, y, w, h, a, b, step) { // a striped roof with a scalloped edge
  for (let j = 0; j < h; j++) { const grow = (j / h) * 5; for (let i = Math.floor(-grow); i < w + grow; i++) { const u = (i + grow) / (w + grow * 2), n = Math.floor(u * step), col = n % 2 ? a : b; p(x + i, y + j, col[clamp(Math.round(7.4 - (j / h) * 2.6 - u * 1.2), 1, 8)]); } }
  for (let i = -5; i < w + 5; i++) { const u = (i + 5) / (w + 10), f = turn(u * step), n = Math.floor(u * step), drop = Math.round(Math.sqrt(Math.max(0, 1 - (f * 2 - 1) ** 2)) * 4), col = n % 2 ? a : b; for (let j = 0; j <= drop; j++) p(x + i, y + h + j, j === drop ? INK : col[5]); } for (let i = 0; i < w; i++) p(x + i, y - 1, INK);
}
function jar(p, x, y, w, h, col, id) { // a glass jar of fermenting food with a cloth lid
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = (i + 0.5) / w * 2 - 1, corner = (j === 0 || j === h - 1) && Math.abs(v) > 0.8; if (corner) continue; const full = j < h - 4, rim = i === 0 || i === w - 1; p(x + i, y - j, rim ? SK.glass[7] : full ? (j === h - 5 ? col[8] : col[clamp(Math.round(5 - v * 2 + (noise(Math.floor(i / 2), Math.floor(j / 2), id) - 0.5) * 5), 1, 8)]) : mix(SK.glass[3], col[4], 0.3)); if (Math.abs(v + 0.6) < 0.14 && j > 1) p(x + i, y - j, N.white, 0.75); }
  for (let i = -1; i <= w; i++) { p(x + i, y - h, i % 3 ? SK.gold[7] : SK.gold[4]); if (i >= 0 && i < w) { p(x + i, y - h - 1, SK.gold[8]); p(x + i, y - h - 2, SK.gold[6]); } } p(x + (w >> 1), y - h, N.red);
}
const JARS = [[40, 262, 14, 20, 'red'], [56, 262, 14, 17, 'lime'], [85, 262, 13, 20, 'gold']], BREW = { red: fine(ramp('#3a0a12', '#a8261e', '#ee5a30', '#ffa050', '#ffe0a0')), lime: fine(ramp('#12300c', '#3f8a24', '#86cc3c', '#c8f260', '#f6ffc8')), gold: fine(ramp('#3a1c04', '#b0640e', '#f0a02c', '#ffd460', '#fff6c8')) };
function fermentStall(p, front) { // left: jars of fermented food
  box(p, 34, 224, 64, 40, hex('#3a1238')); for (let i = 0; i < 60; i++) for (let j = 0; j < 24; j++) p(36 + i, 226 + j, mix(hex('#ffb45a'), hex('#6a2450'), clamp(Math.hypot((i - 30) / 34, (j - 2) / 24), 0, 1)));
  { const y = 240; box(p, 36, y, 60, 2, WOOD[6]); for (let k = 0; k < 7; k++) { const col = [BREW.gold, SK.teal, BREW.red, SK.plum, BREW.lime, SK.rose, BREW.gold][k]; if (k > 1 && k < 5) continue; box(p, 38 + k * 8, y - 7, 6, 7, col[5]); box(p, 38 + k * 8, y - 7, 1, 7, N.white, 0.6); box(p, 38 + k * 8, y - 9, 6, 2, WOOD[7]); } }
  for (const x of [33, 97]) box(p, x, 220, 3, 58, WOOD[5]); for (const x of [33, 97]) box(p, x, 220, 1, 58, WOOD[8]);
  for (const [x, y, w, h, k] of JARS) jar(front, x, y, w, h, BREW[k], x);
  box(p, 31, 262, 71, 3, WOOD[7]); box(p, 31, 262, 71, 1, WOOD[8]); box(p, 33, 265, 67, 15, WOOD[4]); for (let i = 0; i < 67; i++) for (let j = 0; j < 15; j++) if (i % 11 === 0 || j === 14) p(33 + i, 265 + j, WOOD[1]); else if (noise(Math.floor(i / 11), j, 81) > 0.75) p(33 + i, 265 + j, WOOD[3]); for (let i = 1; i < 67; i += 4) p(33 + i, 266, N.amber);
  awning(p, 32, 211, 68, 11, SK.rose, fine(ramp('#5a4a6a', '#a08aa8', '#e0d0dc', '#fff4f4', '#ffffff')), 11);
  box(p, 86, 200, 5, 12, SK.gold[4]); box(p, 86, 200, 2, 12, SK.gold[7]); box(p, 85, 199, 7, 2, SK.gold[8]);
  box(p, 52, 195, 28, 15, INK); box(p, 53, 196, 26, 13, SK.gold[3]); box(p, 54, 197, 24, 11, hex('#2a0c30')); jar(p, 57, 207, 9, 9, BREW.lime, 3); for (const [i, j, r] of [[71, 204, 2.4], [74, 200, 1], [69, 199, 0.8]]) { oval(p, i, j, r, r, N.amber); p(i - 1, j - 1, N.white); }
}
const CART = { x: 121, y: 252 };
function fiberCart(p) { // middle: a cart full of glowing plant fiber
  const { x, y } = CART; for (const s of [-13, 13]) { for (let a = 0; a < TAU; a += 0.08) p(x + s + Math.cos(a) * 5.4, y - 5 + Math.sin(a) * 5.4, SK.gold[7]); oval(p, x + s, y - 5, 4, 4, INK); for (let a = 0; a < 6; a++) for (let q = 1; q < 5; q++) p(x + s + 0.5 + Math.cos(a * 1.047) * q, y - 4.5 + Math.sin(a * 1.047) * q, SK.gold[5]); p(x + s, y - 5, N.white); }
  for (let j = 0; j < 11; j++) for (let i = -19 - (10 - j) * 0.2; i <= 19 + (10 - j) * 0.2; i++) p(x + i, y - 18 + j, j === 0 ? SK.teal[8] : j === 10 ? SK.teal[1] : Math.floor(i + 40) % 7 === 0 ? SK.teal[2] : SK.teal[clamp(Math.round(5.4 - i / 9), 1, 8)]); for (let i = -16; i < 17; i += 4) p(x + i, y - 13, N.lime);
}
function strands(p, t) { // the fiber itself sways and shimmers
  const { x, y } = CART;
  for (const [bx, n, tall, a, b] of [[-12, 11, 19, N.lime, hex('#2f9a4a')], [12, 11, 18, N.amber, hex('#b8641e')], [0, 13, 24, hex('#8dffe0'), hex('#1c9a8a')]]) {
    for (let j = 0; j < tall * 0.93; j++) { const v = j / tall, q = 1.6 + Math.abs(v - 0.26) * 11.2 + 1; for (let i = -q; i <= q; i++) p(x + bx + i, y - 18 - j, mix(b, INK, Math.abs(i) > q - 1 ? 0.75 : 0.35)); }
    for (let k = 0; k < n; k++) { const u = (k / (n - 1)) * 2 - 1, h = tall * (1 - 0.22 * u * u) + noise(k, bx, 5) * 3, sway = Math.sin(t * TAU + k * 0.5 + bx) * 0.9; for (let j = 0; j < h; j++) { const v = j / h, pinch = Math.abs(v - 0.26) * 1.5; p(x + bx + u * (1.6 + pinch * 7.5) + sway * v * v, y - 18 - j, mix(b, a, clamp(v * 1.3 + ((k + j) % 3) * 0.12, 0, 1))); } const tx = x + bx + u * (1.6 + 0.74 * 11) + sway, shine = 0.6 + 0.4 * Math.sin(t * TAU + k * 1.7); p(tx, y - 18 - h, N.white); p(tx, y - 19 - h, a, shine); p(tx + 1, y - 18 - h, a, shine * 0.6); p(tx - 1, y - 18 - h, a, shine * 0.6); }
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) p(x + bx + i, y - 23 - j - (tall > 20 ? 2 : 0), j ? N.pink : SK.rose[4]);
  }
}
function fruit(p, x, y, kind, r = 5) { // new and unusual foods
  if (kind === 0) { ball(p, x, y, r, SK.rose); for (const [i, j] of [[-3, -3], [2, -4], [4, 0], [-1, 0], [-4, 1], [1, 3]]) { p(x + i, y + j, GREEN[7]); p(x + i, y + j - 1, GREEN[8]); } p(x, y - r - 1, GREEN[6]); p(x - 1, y - r - 2, GREEN[7]); p(x + 1, y - r - 2, GREEN[7]); } // dragon fruit
  if (kind === 1) { oval(p, x, y, r, r, INK); oval(p, x, y, r - 0.6, r - 0.6, SK.rose[6]); oval(p, x, y, r - 1.8, r - 1.8, N.white); for (const [i, j] of [[-2, -1], [0, -2], [1, 0], [-1, 1], [2, 1], [0, 2], [2, -2], [-2, 2]]) p(x + i, y + j, INK); } // cut open
  if (kind === 2) for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const a = Math.atan2(j, i) + Math.PI / 2, d = Math.hypot(i, j), q = Math.abs(turn((a / TAU) * 5 + 0.5) - 0.5) * 2, edge = (r + 1.4) * (1 - 0.55 * q); if (d < edge) p(x + i, y + j, q < 0.12 ? N.white : i + j < 0 ? hex('#ffe85e') : hex('#f0b020')); else if (d < edge + 1) p(x + i, y + j, hex('#7a4206')); } // star fruit
  if (kind === 3) { for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; p(x + 0.5 + Math.cos(a) * (r + 1.2), y + 0.5 + Math.sin(a) * (r + 1.2), N.cyan); } ball(p, x, y, r - 0.4, SK.glass); p(x - 1, y - 2, N.white); } // blue and spiky
  if (kind === 4) { ball(p, x, y, r, SK.plum); for (let i = -3; i <= 3; i++) p(x + i, y - r + (Math.abs(i) > 1 ? 1 : 0), GREEN[Math.abs(i) > 2 ? 7 : 5]); p(x, y - r - 1, GREEN[7]); } // purple with a green cap
  if (kind === 5) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; p(x + i, y + j, turn(d / 2.6 - Math.atan2(j, i) / TAU) < 0.4 ? hex('#1c8a55') : d > r - 0.6 ? INK : hex('#c4ff8a')); } // a spiral gourd
}
function exoticStall(p, front) { // right: foods nobody here has tasted before
  const x = 231, y = 280; box(p, x, y - 56, 64, 38, hex('#1c1450')); for (let i = 0; i < 60; i++) for (let j = 0; j < 26; j++) p(x + 2 + i, y - 54 + j, mix(hex('#c878ff'), hex('#2a1a66'), clamp(Math.hypot((i - 30) / 34, (j - 2) / 26), 0, 1)));
  for (const s of [-1, 62]) { box(p, x + s, y - 60, 3, 58, SK.indigo[4]); box(p, x + s, y - 60, 1, 58, SK.indigo[8]); }
  for (let j = 0; j < 20; j++) box(p, x - 2 - (j >> 3), y - 24 + j, 68 + (j >> 3) * 2, 1, j % 10 === 0 ? WOOD[8] : j % 10 === 9 ? WOOD[1] : WOOD[3]); box(p, x - 4, y - 4, 72, 5, SK.indigo[3]); for (let i = 0; i < 72; i += 4) p(x - 4 + i, y - 2, N.violet);
  [[6, 0], [18, 2], [47, 5], [59, 4]].forEach(([i, k]) => fruit(front, x + i, y - 27, k, 5)); [3, 1, 5, 0, 2].forEach((k, i) => fruit(front, x + 5 + i * 13.4, y - 13, k, 6)); [[6, 2], [16, 3], [48, 0], [57, 4]].forEach(([i, k], n) => { box(p, x + i, y - 56, 1, 6 + n % 2 * 4, SK.gold[7]); fruit(p, x + i, y - 47 + n % 2 * 4, k, 3); });
  awning(p, x - 1, y - 69, 66, 11, SK.indigo, SK.gold, 11);
  box(p, x + 20, y - 86, 26, 16, INK); box(p, x + 21, y - 85, 24, 14, N.violet); box(p, x + 22, y - 84, 22, 12, hex('#1a0c40')); fruit(p, x + 33, y - 78, 2, 4);
}

// ---- before the city ---------------------------------------------------------------

const SORES = [[-52, 1.32, 20, 15], [44, 1.62, 17, 13], [-20, 2.15, 14, 11], [58, 2.7, 15, 9], [-66, 3.3, 14, 11], [8, 4.2, 13, 9], [70, 1.2, 16, 15]]; // X, distance, size, and the step that closes it
function sore(p, X, z, size) { // an open sore: a red rim around a yellow middle
  const x = gx(X, z), y = gy(z), rx = size * 1.5 / z, ry = size * 0.62 / z;
  oval(p, x, y, rx * 1.3, ry * 1.4, hex('#c23a34'), 0.55); oval(p, x, y, rx, ry, hex('#6a0c1a')); oval(p, x, y + ry * 0.12, rx * 0.8, ry * 0.76, hex('#d8a83a')); oval(p, x - rx * 0.15, y, rx * 0.5, ry * 0.42, hex('#ffe89a')); for (let k = 0; k < 7; k++) p(x + (noise(k, X, 5) - 0.5) * rx * 1.4, y + (noise(k, X, 6) - 0.5) * ry * 1.2, hex('#fff6cc'));
}
const GRUMPS = [[150, 306, 1.9, 15], [214, 292, 1.6, 13], [104, 284, 1.4, 11], [184, 262, 1.1, 14], [136, 250, 0.9, 9], [240, 268, 1.1, 7], [84, 304, 1.6, 6], [160, 236, 0.7, 12], [196, 318, 1.7, 5], [206, 240, 0.7, 4]]; // x, y, size, and the step from which it is gone
const MOLD = fine(ramp('#141a0a', '#3a4a16', '#6e7c28', '#a4ac44', '#dcdc84'));
function grump(p, x, y, s, w) { // a sick microbe: spiky, green and in a bad mood
  const m = y - 6.6 * s + Math.sin(w) * 0.7 * s, r = 5.4 * s; oval(p, x, y + 0.4 * s, r, s * 1.1, INK, 0.36);
  for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU + Math.sin(w) * 0.06; for (let q = r * 0.8; q < r + 2.7 * s; q += 0.5) p(x + Math.cos(a) * q, m + Math.sin(a) * q, q > r + 1.6 * s ? MOLD[7] : MOLD[3]); }
  flesh(p, [[[x, m]]], r, MOLD, { spots: 4 });
  for (const e of [-1, 1]) { const ex = x + e * 2.1 * s; oval(p, ex, m - 0.2 * s, 1.2 * s, 1.2 * s, hex('#fff3b0')); oval(p, ex - e * 0.3 * s, m + 0.1 * s, 0.5 * s, 0.6 * s, INK); for (let q = -1.6 * s; q <= 1.6 * s; q += 0.5) for (let j = 0; j < Math.max(1, s * 0.7); j++) p(ex + q, m - 1.7 * s - q * e * 0.45 + j, INK); }
  for (let q = -1.7 * s; q <= 1.7 * s; q += 0.5) p(x + q, m + 3.1 * s + (q / (1.7 * s)) ** 2 * 0.9 * s, INK);
}
// Homes of the village: x, distance, height, half width, color of the cap, first step, and the step when a tower takes its place.
const HOMES = [[20, 1.78, 128, 25, 'indigo', 28, 37], [313, 1.78, 122, 24, 'gold', 28, 35], [57, 2.0, 104, 25, 'rose', 25, 36], [268, 2.0, 98, 24, 'teal', 26, 38], [99, 2.75, 70, 17, 'gold', 25, 35], [235, 2.75, 76, 17, 'plum', 25, 34], [124, 4.1, 44, 11, 'teal', 26, 35], [207, 4.1, 46, 11, 'rose', 27, 36]];
const STEM = fine(ramp('#2a1a2e', '#6a5266', '#a88f98', '#dcc8bc', '#fff4e2'));
function mushroom(p, [x, z, h, r, cap], id, power) { // a mushroom home with round lit windows, a door and a lantern
  const y = gy(z) - 2, col = SK[cap], neck = Math.round(h * 0.62), high = h - neck, unit = r / 17;
  for (let j = 0; j < neck + 3; j++) { const hw = r * (0.6 + 0.14 * (1 - j / neck) ** 3); for (let i = Math.floor(-hw - 1); i <= hw + 1; i++) { const v = i / hw; p(x + i, y - j, Math.abs(v) > 1 ? STEM[0] : STEM[clamp(Math.round(5.4 - v * 2.8 - (j > neck - 5 ? 2.2 : 0)), 1, 8)]); } }
  for (let j = -4 * unit; j <= high; j++) for (let i = -r - 2; i <= r + 2; i++) { const v = i / r, u = j < 0 ? -j / (4 * unit) : j / high, d = Math.hypot(v, u); if (d > 1.05) continue; const yy = y - neck - j; if (d > 1) { p(x + i, yy, col[0]); continue; } p(x + i, yy, j < 0 ? col[clamp(Math.round(3 - u * 1.6), 1, 8)] : col[clamp(Math.round(4.6 - v * 2.3 + u * 1.9 - (u < 0.1 ? 1.4 : 0) + ((x + i + j) % 2 ? 0.2 : -0.2)), 1, 8)]); }
  for (let k = 0; k < 6; k++) { const a = noise(k, id, 71) * 1.7 - 0.85, b = 0.2 + noise(k, id, 72) * 0.55, q = (1.3 + noise(k, id, 73) * 1.6) * unit; if (Math.hypot(a, b) < 0.86) oval(p, x + a * r, y - neck - b * high, q * 1.3, q, col[8], 0.85); } // pale dots
  const pane = (a, b, q) => { oval(p, a, b, q + 1.2, q + 1.2, STEM[1]); oval(p, a, b, q, q, WARM[1]); oval(p, a - q * 0.2, b - q * 0.2, q * 0.6, q * 0.6, WARM[2]); for (let i = -q; i <= q; i++) { p(a + i, b, STEM[2]); p(a, b + i, STEM[2]); } }; pane(x, y - neck - high * 0.36, 3.6 * unit); for (const m of [-1, 1]) pane(x + m * r * 0.36, y - neck * 0.68, 2.3 * unit);
  const dw = 3.3 * unit, dh = 9 * unit; for (let j = 0; j < dh + dw; j++) { const hw = j > dh ? Math.sqrt(Math.max(0, dw * dw - (j - dh) ** 2)) : dw; for (let i = -hw - 1; i <= hw + 1; i++) p(x + i, y - j, Math.abs(i) > hw ? WOOD[2] : WOOD[clamp(Math.round(5.6 - i / dw * 2), 2, 8)]); } p(x + dw * 0.5, y - dh * 0.5, N.amber);
  if (power) for (let i = -r; i <= r; i++) if (Math.abs(i) > 1) p(x + i, y - neck + 1, (Math.floor(i) & 3) < 2 ? N[['cyan', 'pink', 'lime', 'amber'][id % 4]] : N.white); // neon under the cap
}
const SEED = { x: CX + 0.5, y: 196 }; // the founding stone at the end of the street, until the crystal tower takes its place
function stone(p) { const col = SK.plum; for (const [j, half, tone] of [[27, 17, 3], [26, 17, 7], [25, 15, 4], [23, 14, 7], [22, 12, 4], [21, 11, 3]]) for (let q = 0; q < 2; q++) for (let i = -half; i <= half; i++) p(SEED.x + i, SEED.y + j - q, q && tone > 6 ? SK.gold[7] : col[clamp(tone - (i > half / 2 ? 1 : 0), 1, 8)]); for (let j = 8; j < 22; j++) { const half = 4 + ((21 - j) / 13) ** 3 * 8; for (let i = -half; i <= half; i++) p(SEED.x + i, SEED.y + j, col[clamp(Math.round(5.6 - (i / half) * 2.8), 1, 8)]); } for (const m of [-1, 1]) tubeLine(p, SEED.x + m * 9, SEED.y + 10, SEED.x + m * 15, SEED.y - 3, 1.5, col); }

const ROPES = [[70, 64, 246, 45, 9], [94, 45, 268, 74, 6]], LOW = [[56, 170, 236, 158, 13], [98, 164, 270, 176, 12]]; // strings of lanterns over the street, lower in the village: from, to, and how far they hang down
const line2 = ([x1, y1, x2, y2, sag], fn) => { for (let k = 0; k <= 200; k++) { const u = k / 200; fn(lerp(x1, x2, u), lerp(y1, y2, u) + sag * 4 * u * (1 - u), k); } };

// ---- the street that stands still -------------------------------------------------

const bases = new Map(); let tint = null;
function scene(step) {
  const c = new Canvas(W, H), zb = new Float32Array(W * H), from = (n) => step >= n, lit = from(31), towns = Math.round((clamp(step - 33, 0, 5) / 5) * 34); c.data.fill(-1); blinks = []; signs = []; mood(step);
  const at = (z, fog) => pen(c, zb, z, true, fog), straight = (x) => () => x, rod = (h, r) => (j) => (j > h - r ? Math.sqrt(Math.max(0, r * r - (j - h + r) ** 2)) : r);
  sky(at(900, 0)); glow(at(800, 0), CX, from(29) ? 105 : 190, from(29) ? 92 : 50 + step, mix(hex('#ff9a7a'), hex('#ff7ac8'), night(step)), from(9) ? 0.55 : 0.25);
  for (let k = 0; k < towns; k++) { const x = 46 + k * 7.3, far = Math.abs(x - CX), h = far < 30 ? 5 + noise(k, 1, 91) * 13 : 12 + far * 0.75 + noise(k, 1, 91) * 26, w = (far < 30 ? 2.4 : 4) + noise(k, 2, 91) * 3; tower(at(30, 0.45), { base: 205, h, mid: straight(x), wide: rod(h, w), col: [SK.indigo, SK.plum, SK.glass][k % 3], id: k, fh: 5, ww: 1.8, trim: false, lit: 0.6 }); } // the skyline
  ground(at(700, 0), lit, step < 34);
  if (step < 34) for (let y = EYE - 22; y < EYE + 2; y++) for (let x = 0; x < W; x++) at(690, 0)(x, y, HAZE, 0.75 * clamp(1 - Math.abs(EYE - y) / 22, 0, 1) * clamp(Math.abs(x - CX) / 40, 0, 1));
  if (from(34)) { const far = at(7.5); for (const s of [-1, 1]) tower(far, { base: 219, h: 70 - s * 8, mid: straight(CX + s * 31), wide: rod(70, 6), col: s < 0 ? SK.teal : SK.gold, id: 40 + s, fh: 5, ww: 2 }); }
  if (step < 16) for (const [X, z, size, until] of SORES) if (step < until) sore(at(z, 0), X, z, size);
  if (step < 8) for (let k = 0; k < 46; k++) { const X = (noise(k, 1, 45) - 0.5) * 260, z = 1.15 + noise(k, 2, 45) * 4, q = (5 + noise(k, 3, 45) * 13) / z; if (noise(k, 4, 45) * 8 > step) oval(at(z, 0.1), gx(X, z), gy(z), q * 1.7, q * 0.55, hex(k % 3 ? '#8c9a34' : '#b8b454'), 0.62); } // slime
  if (from(24)) glow(at(6.2, 0), CX, 202, 40, from(45) ? hex('#ffb3dc') : hex('#ffd68a'), 0.85); // light at the end of the street
  if (from(45)) phage(at(6, 0.06), CX, 224); else if (from(24)) stone(at(6, 0.06));
  HOMES.forEach((h, id) => { if (from(h[5]) && !from(h[6])) mushroom(at(h[1], haze(h[1]) * 0.6), h, id, lit); });
  if (from(35)) { const p = at(4.6); tower(p, { base: 231, h: 96, mid: straight(127), wide: rod(96, 9), col: SK.glass, id: 5, fh: 6, ww: 2.6, neon: N.pink, band: 26 }); tower(p, { base: 231, h: 84, mid: straight(205), wide: rod(84, 9), col: SK.gold, id: 6, fh: 6, ww: 2.6 }); balcony(p, 205, 176, 12, SK.gold, N.pink, 5, 6); }
  if (from(44)) { helix(at(3.4), 106, 243, 136, 11, 5, SK.plum, SK.rose, 1); { const p = at(3.4); balcony(p, 106, 108, 13, SK.plum, N.cyan, 0, 2); ball(p, 106, 100, 6, SK.glass); } }
  if (from(36)) { const p = at(3.3); tower(p, { base: 244, h: 122, mid: straight(219), wide: (j) => 12 - j * 0.035 + (j > 116 ? -2 : 0), col: SK.teal, id: 9, fh: 7, ww: 3, neon: N.lime, band: 40 }); balcony(p, 219, 124, 10, SK.teal, N.lime, 7, 9); }
  if (from(35)) tower(at(2.1), { base: 270, h: 128, mid: straight(316), wide: rod(128, 20), col: SK.plum, id: 14, fh: 9, ww: 4, neon: N.pink, band: 60 });
  if (from(36)) { // a pile of round homes, left
    const p = at(2.3); box(p, 74, 96, 5, 170, SK.gold[3]); let y = 250; [27, 25, 22, 19, 15].forEach((r, k) => { y -= k ? r * 0.86 : 0; sphere(p, 76, y - (k ? 0 : 6), r, SK.gold, k + 3, k % 2 ? N.pink : N.cyan); if (k) balcony(p, 76, y + r * 0.86, r * 0.86, SK.gold, N.cyan, 9, k); y -= r * 0.86; }); for (let j = 0; j < 16; j++) p(76, y - j, j > 13 ? N.red : SK.gold[7]);
    sign(p, 2.3, 93, 128, 5, N.pink, 4);
  }
  if (from(34)) { const p = at(2.2); tower(p, { base: 266, h: 150, mid: straight(243), wide: rod(150, 15), col: SK.rose, id: 12, fh: 9, ww: 4, dna: [66, 112] }); balcony(p, 243, 205, 18, SK.rose, N.amber, 10, 12); balcony(p, 243, 152, 18, SK.rose, N.amber, 8, 13); }
  if (from(38)) { // the forked tower, right, with a garden bridge between its arms
    const p = at(1.7), split = 112, bend = (j) => { const u = clamp((j - split) / 40, 0, 1); return u * u * (3 - 2 * u) * 21; }; tower(p, { base: 292, h: 130, mid: straight(287), wide: (j) => 19 + Math.max(0, j - 100) * 0.16, col: SK.glass, id: 21, fh: 10, ww: 5, neon: N.pink });
    for (const [s, h] of [[1, 196], [-1, 214]]) tower(p, { base: 292, h, mid: (j) => 287 + s * bend(Math.max(split, j)), wide: (j) => (j < split ? 0 : rod(h, 13)(j)), col: SK.glass, id: 23 + s, fh: 10, ww: 5, neon: N.pink }); balcony(p, 287, 178, 24, SK.glass, N.pink, 12, 22); balcony(p, 266, 116, 16, SK.glass, N.cyan, 9, 23); for (let i = 0; i < 34; i++) { for (let j = 0; j < 4; j++) p(270 + i, 147 + j, [SK.glass[8], i % 4 < 2 ? N.amber : SK.glass[3], SK.glass[3], INK][j]); if (noise(i, 4, 98) > 0.5) for (let j = 0; j < 7 * noise(i, 5, 98); j++) p(270 + i, 151 + j, GREEN[6 - (j >> 1)]); } bush(p, 281, 146, 6, 1); bush(p, 294, 146, 5, 2); sign(p, 1.7, 262, 192, 5, N.lime, 8, true);
  }
  if (from(37)) { const p = at(1.6); tower(p, { base: 300, h: 214, mid: straight(29), wide: rod(214, 34), col: SK.teal, id: 31, fh: 13, ww: 7, neon: N.lime, dna: [112, 166] }); balcony(p, 29, 197, 39, SK.teal, N.lime, 13, 31); balcony(p, 29, 128, 38, SK.teal, N.lime, 13, 32); }
  for (const [x, y, r, id] of [[212, 262, 6, 2], [104, 262, 5, 1], [226, 268, 7, 3], [201, 246, 4, 4]].slice(0, clamp(step - 16, 0, 4))) bush(at(TALL / (y - EYE)), x, y, r, id);
  const tall = from(9) ? 0.24 + 0.76 * (clamp(step - 9, 0, 7) / 7) : 0.2, grown = (k) => step > 15 || noise(k, 7, 96) < tall; // villi: stumps at first, then more and taller
  for (let k = 0; k < 34; k++) { const s = k % 2 ? 1 : -1, z = 2 + noise(k, 1, 95) * 5, X = 116 + noise(k, 2, 95) * 34; if (s > 0 || z > 2.8 || z < 2.2) villus(at(z), gx(s * X, z), gy(z), (18 + noise(k, 3, 95) * 20) / z * 1.4 * (grown(k) ? tall : 0.2), 5.4 / z, (noise(k, 4, 95) - 0.5) * 5, null); }
  if (step < 38) for (let k = 0; k < 150; k++) { // a forest of villi on both sides, until the towers need the room
    const z = 7.5 - Math.sqrt(noise(k, 1, 97)) * 5.9, X = (k % 2 ? 1 : -1) * (150 + noise(k, 2, 97) * 90 * z * 0.75), up = grown(k) ? tall : 0.2; if (step > 33 && noise(k, 3, 97) < (step - 33) / 5) continue;
    villus(at(z), gx(X, z), gy(z), ((62 + noise(k, 4, 97) * 50) * up) / z, (11 + noise(k, 5, 97) * 4) / z, (noise(k, 6, 97) - 0.5) * 14 / z, from(17) && k % 5 === 0 ? SK[['teal', 'gold', 'violet', 'rose', 'lime'][k % 5]] ?? SK.rose : null);
  }
  if (from(25)) fermentStall(at(1.5, 0), at(1.44, 0)); if (from(26)) fiberCart(at(2.75, 0)); if (from(27)) exoticStall(at(1.5, 0), at(1.44, 0));
  for (const l of LAMPS) { const p = at(l.z, haze(l.z) * 0.5); villus(p, l.x, l.y, l.h * tall, 5.8 / l.z, -l.s * 6 / l.z, null); }
  for (const [x, y, h, r, lean] of [[78, 344, 66, 5, -5], [90, 346, 56, 5, -2], [101, 348, 43, 4.4, 3], [112, 350, 30, 4, 4], [254, 344, 66, 5, 5], [242, 346, 56, 5, 2], [231, 348, 43, 4.4, -3], [220, 350, 30, 4, -4]]) villus(at(1.05), x, y, h * tall, r, lean, from(17) ? SK.rose : null); // villi right in front of us
  if (from(25)) for (const l of from(38) ? ROPES : LOW) line2(l, (x, y) => at(1.7, 0)(x, y, SK.indigo[4]));
  if (from(41)) { const p = at(3.35), y = 163; for (let i = 0; i <= 92; i++) { const x = 116 + i, u = (i / 92) * 2 - 1, d = Math.round(y - 5 * (1 - u * u)); for (let j = -8; j < 0; j++) p(x, d + j, j === -8 ? SK.glass[8] : i % 7 === 0 ? SK.glass[7] : j < -5 && i % 7 < 3 ? SK.glass[7] : mix(SK.glass[3], N.cyan, 0.15), i % 7 && j > -8 ? 0.6 : 1); for (let j = 0; j < 3; j++) p(x, d + j, j === 1 ? (i % 4 < 2 ? N.amber : SK.indigo[3]) : SK.indigo[j ? 2 : 8]); if (noise(i, 1, 99) > 0.55) for (let j = 0; j < 2 + noise(i, 2, 99) * 5; j++) p(x, d + 3 + j, GREEN[6 - (j >> 1)]); } }
  for (const s of signs) s.spots = s.at.filter((i) => zb[i] === s.z).map((i) => [i, c.data[i]]); const rays = []; for (let y = 0; y < EYE; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.hypot(x - CX, y - 106); if (INSIDE[i] && zb[i] < 0.2 && d > 24 && d < 125) rays.push([i, Math.atan2(y - 106, x - CX), 0.24 * (1 - d / 125)]); }
  return { c, zb, blinks, signs, rays };
}

// ---- the citizens -------------------------------------------------------------------

function flesh(p, lines, r, col, { spots = 0 } = {}) { // a soft round body along lines of points
  const segs = lines.flatMap((q) => (q.length < 2 ? [[...q[0], ...q[0]]] : q.slice(1).map((b, i) => [...q[i], ...b]))); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [a, b, d, e] of segs) { x0 = Math.min(x0, a, d); x1 = Math.max(x1, a, d); y0 = Math.min(y0, b, e); y1 = Math.max(y1, b, e); }
  for (let y = Math.floor(y0 - r - 2); y <= y1 + r + 1; y++) for (let x = Math.floor(x0 - r - 2); x <= x1 + r + 1; x++) {
    let best = 1e9, ox = 0, oy = 0; for (const [ax, ay, bx, by] of segs) { const dx = bx - ax, dy = by - ay, k = clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), u = x + 0.5 - ax - dx * k, v = y + 0.5 - ay - dy * k, d = u * u + v * v; if (d < best) { best = d; ox = u; oy = v; } }
    const d = Math.sqrt(best) / r; if (d > 1 + 1.15 / r) continue; if (d > 1) { p(x, y, col[0]); continue; }
    const nx = ox / r, ny = oy / r, nz = Math.sqrt(1 - d * d); let v = 1.6 + 6.4 * clamp(0.34 - nx * 0.42 - ny * 0.5 + nz * 0.3, 0, 1); if (nx > 0.55 && ny > -0.3 && d > 0.78) v += 1.6; if (spots && d < 0.75 && noise(Math.floor((x - x0) / 2.4), Math.floor((y - y0) / 2.4), spots) > 0.86) v -= 1.7; p(x, y, col[clamp(Math.round(v + ((x + y) % 2 ? 0.12 : -0.12)), 1, 8)]);
  }
}
const thread = (p, x, y, n, dx, dy, wave, color) => { for (let j = 0; j < n; j += 0.5) { const w = Math.sin(j * 0.45 - wave) * Math.min(3, j * 0.22); p(x + dx * j + dy * w, y + dy * j - dx * w, color, 1 - (j / n) * 0.4); } };
function face(p, x, y, s, look = 0, shut = false, mouth = 1) { // two eyes, a smile and rosy cheeks
  if (s < 0.95) { for (const m of [-1, 1]) { const ex = Math.round(x + m * 1.7 + look); box(p, ex - 1, y - 2, 3, 3, N.white, 0.85); box(p, ex, y - 1, 1, 2, INK); } return; }
  const r = 1.25 * s, gap = 2.3 * s; for (const m of [-1, 1]) { const ex = x + m * gap; if (shut) { for (let i = -r; i <= r; i++) p(ex + i, y, INK); continue; } oval(p, ex, y, r, r * 1.2, N.white); oval(p, ex + look * s * 0.5, y + 0.3 * s, r * 0.55, r * 0.7, INK); p(ex + look * s * 0.5 - (s > 1.4 ? 1 : 0), y - (s > 1.4 ? 1 : 0), N.white); if (s > 1.2) for (let i = 0; i < s; i++) p(ex + m * r * 1.1 + i - s / 2, y + r * 1.9, N.pink, 0.55); }
  const w = Math.max(1, s * 1.1); for (let i = -w; i <= w; i++) { const v = y + s * 2.5 + (1 - (i / (w + 0.01)) ** 2) * mouth * s * 0.6; p(x + i, v, INK); if (mouth > 1 && Math.abs(i) < w) p(x + i, v - 1, hex('#c0305a')); }
}
const arm = (p, x1, y1, x2, y2, col, s) => { const bx = (x1 + x2) / 2 + (y2 - y1) * 0.15, by = (y1 + y2) / 2 + 2 * s; for (let u = 0; u <= 1; u += 0.04) { const x = lerp(lerp(x1, bx, u), lerp(bx, x2, u), u), y = lerp(lerp(y1, by, u), lerp(by, y2, u), u); p(x, y, col[4]); p(x, y + 1, col[2]); if (s > 1.5) p(x + 1, y, col[5]); } oval(p, x2, y2, s * 0.9, s * 0.9, col[6]); };
// x, y: where it stands. s: size, 1 is about 16 pixels. wave: -1 to 1, a slow swing. Kinds as in the city: 0 rod, 1 balls, 2 spiral, 3 fork, 4 chain, 5 hairy.
export function citizen(p, kind, x, y, s, w, { look = 0, shut = false, mouth = 1, wave = 0, legs = true, back = false } = {}) {
  const col = KINDS[kind].colors, bob = Math.sin(w) * 0.8 * s, foot = (dx) => { if (!legs) return; for (let j = 0; j < 4.8 * s; j++) { p(x + dx * s, y - j, col[2]); p(x + dx * s + 1, y - j, col[3]); } oval(p, x + dx * s + 0.5, y, s * 0.9, s * 0.4, col[3]); }; let fx = x, fy = y;
  if (legs) oval(p, x, y + s * 0.4, 5.4 * s, 1.2 * s, INK, 0.38);
  if (kind === 0) { const top = y - 14.6 * s + bob; thread(p, x + 3 * s, y - 4 * s, 12 * s, 0.85, 0.32, w * 2, col[6]); thread(p, x + 3 * s, y - 5 * s, 10 * s, 0.95, 0.1, w * 2 + 2, col[5]); foot(-2); foot(1.6); flesh(p, [[[x, y - 6.6 * s + bob * 0.4], [x + Math.sin(w) * 0.4 * s, top + 3 * s]]], 4.3 * s, col, { spots: 3 }); fx = x + look * 0.6 * s; fy = top + 3.4 * s; arm(p, x - 4 * s, y - 7.5 * s + bob, x - (7.5 + 0.8 * wave) * s, y - (wave ? 13 + 1.5 * wave : 4) * s + bob, col, s); arm(p, x + 4 * s, y - 7 * s + bob, x + 6.6 * s, y - 4.4 * s + bob, col, s); }
  else if (kind === 1) { foot(-2.4); foot(2); for (const [a, b] of [[-3.6, -11.5], [3.4, -12], [0, -15], [-4.6, -6.4], [4.8, -6.8], [0.2, -8.4]]) flesh(p, [[[x + a * s, y + b * s + bob * (1 + Math.sin(w + a) * 0.3)]]], (a === 0.2 ? 4.3 : 3.4) * s, col); fx = x + 0.2 * s; fy = y - 9.2 * s + bob; }
  else if (kind === 2) { const n = 26, pts = Array.from({ length: n }, (_, i) => [x + Math.sin(i * 0.56 + w) * 3.5 * s * (1 - (i / n) * 0.3), y - 2 * s - (i / (n - 1)) * (12 * s + bob * 1.6)]); foot(0); flesh(p, [pts], 1.55 * s, col); const [a, b] = pts.at(-1); flesh(p, [[[x, b - 1 * s]]], 3.6 * s, col); fx = x; fy = b - 1.6 * s; }
  else if (kind === 3) { foot(-1.6); foot(1.4); const q = Math.sin(w) * 0.9 * s; flesh(p, [[[x, y - 4 * s], [x, y - 9 * s + bob]], [[x, y - 9 * s + bob], [x - 5 * s, y - 15.5 * s + bob + q]], [[x, y - 9 * s + bob], [x + 5 * s, y - 15.5 * s + bob - q]]], 3 * s, col, { spots: 4 }); fx = x; fy = y - 8.6 * s + bob; }
  else if (kind === 4) { for (let i = 4; i >= 0; i--) { const a = x + (i - 2) * 4.3 * s, b = y - 3.6 * s - Math.max(0, Math.sin(w + i * 1.25)) * 1.8 * s - (i ? 0 : 1.4 * s); if (legs) for (let j = 0; j < 2 * s; j++) p(a + Math.sin(w + i) * s * 0.7, y - j, col[2]); flesh(p, [[[a, b]]], (i ? 2.7 : 3.5) * s, col); if (!i) { fx = a; fy = b - 0.6 * s; for (const m of [-1, 1]) { p(a + m * s * 1.5, b - 4.2 * s, col[5]); p(a + m * s * 1.8, b - 5 * s, N.white); } } } }
  else { const m = y - 9.4 * s + bob; foot(-3); foot(2.6); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, far = (8.6 + 1.2 * Math.sin(k * 2.3) + 0.5 * Math.sin(w * 1 + k)) * s, bend = Math.sin(w + k * 0.6) * 0.09; for (let j = 5.5 * s; j < far; j += 0.5) p(x + Math.cos(a + bend * (j / far)) * j * 1.08, m + Math.sin(a + bend * (j / far)) * j * 0.94, col[j > far - 1.4 ? 7 : 4]); } flesh(p, [[[x - 1.2 * s, m], [x + 1.2 * s, m]]], 6.1 * s, col, { spots: 6 }); fx = x + look * 0.8 * s; fy = m - 0.8 * s; if (wave) arm(p, x + 6.5 * s, m + s, x + (10 + wave) * s, m - (5 + 1.5 * wave) * s, col, s); }
  if (!back) face(p, fx, fy, s, look, shut, mouth); return [fx, fy];
}

// ---- what flies ---------------------------------------------------------------------

function car(p, x, y, w, col, coming) { // a round flying car, seen from the front or from behind
  if (w < 5) { box(p, x - w / 2, y, w, Math.max(1, w * 0.4), col[6]); p(x - w / 2, y + 1, coming ? N.white : N.red); p(x + w / 2 - 1, y + 1, coming ? N.white : N.red); return; }
  const h = w * 0.24; for (let j = 0; j < w * 0.42; j++) for (let i = -w * 0.42; i <= w * 0.42; i++) p(x + i, y + h + j, coming ? N.cyan : N.pink, 0.32 * (1 - j / (w * 0.42)) * (1 - Math.abs(i) / (w * 0.44)));
  for (let j = -w * 0.36; j <= h + 1; j++) for (let i = -w / 2 - 1; i <= w / 2 + 1; i++) { const u = i / (w / 2), body = (Math.abs(u) ** 2.6) + (Math.abs(j / h) ** 2.2), dome = (u / 0.6) ** 2 + ((j + h * 0.35) / (w * 0.34)) ** 2; if (body < 1) p(x + i, y + j, col[clamp(Math.round(5.6 - (j / h) * 2.6 - u * 1.2), 1, 8)]); else if (dome < 1 && j < 0) p(x + i, y + j, dome > 0.72 ? col[7] : u + j / w < -0.3 ? N.white : SK.glass[clamp(Math.round(4 - u * 2 - j / 3), 2, 7)]); else if (body < 1.35 || (dome < 1.3 && j < 0)) p(x + i, y + j, col[0]); }
  const l = Math.max(1, w * 0.085); for (const m of [-1, 1]) { oval(p, x + m * w * 0.33, y + h * 0.1, l, l, coming ? hex('#fff6c8') : N.red); if (l > 1.6) oval(p, x + m * w * 0.33, y + h * 0.1, l * 0.45, l * 0.45, coming ? N.white : hex('#ffb0a8')); if (w > 9) glow(p, x + m * w * 0.33, y + h * 0.1, w * 0.2, coming ? N.amber : N.red, 0.6); for (let i = 0; i < w * 0.16; i++) p(x + m * (w * 0.5 + i), y - i * 0.5, col[7]); } for (let i = -w * 0.16; i <= w * 0.16; i++) p(x + i, y + h * 0.55, col[1]);
}
const LANES = [ // X and height above the eye, both at distance 1, then colors, and if the cars come toward us
  { X: 62, up: 58, n: 4, col: [SK.gold, SK.gold, SK.gold, SK.gold], coming: true, off: 0.35 }, { X: -76, up: 46, n: 4, col: [SK.teal, SK.teal, SK.teal, SK.teal], coming: false, off: 0.1 }, { X: 30, up: 108, n: 3, col: [SK.rose, SK.rose, SK.rose], coming: true, off: 0.62 },
];
function airship(p, x, y, t) { // shaped like a rod-shaped microbe, pushed along by its own tail
  const col = SK.gold, w = t * TAU; for (const [dy, f] of [[-3, 0], [0, 2], [4, 4]]) thread(p, x + 30, y + dy, 30, 0.98, 0.06 * dy - 0.05, w * 2 + f, f === 2 ? N.white : col[7]);
  flesh(p, [[[x - 20, y + 1], [x + 20, y - 1]]], 13, col, {});
  for (let j = -12; j <= 12; j++) { const c = Math.sqrt(1 - (j / 13) ** 2); for (const i of [-20, -7, 7, 20]) p(x + i + c * 2.4, y + j, col[2], 0.7); } for (let i = -31; i <= 31; i++) if (Math.abs(i) < 30) { p(x + i, y + 3, N.cyan, 0.9); p(x + i, y + 4, INK, 0.4); }
  for (let i = -24; i <= 24; i++) { const s = Math.sin(i * 0.3 + w), c = -Math.sin(i * 0.3 + w); p(x + i, y - 4 + s * 3, N.pink); p(x + i, y - 4 + c * 3, N.white); if (i % 5 === 0) for (let j = -Math.abs(s) * 3; j < Math.abs(s) * 3; j++) p(x + i, y - 4 + j, col[8], 0.6); }
  box(p, x - 13, y + 14, 24, 7, INK); box(p, x - 12, y + 14, 22, 6, SK.gold[5]); box(p, x - 12, y + 14, 22, 1, SK.gold[8]); for (let i = 0; i < 5; i++) box(p, x - 10 + i * 4, y + 16, 3, 2, WARM[2]);
  face(p, x - 25, y - 1, 1.7, -0.6, false, 1); glow(p, x - 1, y + 21, 9, N.amber, 0.5);
}

// ---- one frame --------------------------------------------------------------------------

function lens() { // the darker edge of the glass, faint measuring ticks, a soft ring of light and the metal ring
  const over = [], ring = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.hypot(dx, dy), i = y * W + x, a = turn(Math.atan2(dy, dx) / TAU), lit = (-dx * 0.6 - dy * 0.8) / d; if (d > R + 9) continue;
    if (d >= R) { const k = d - R, v = k < 1.2 ? 8 : k < 2.6 ? 6 : k > 7.8 ? 0 : 3 + lit * 2.6 + (k > 6 ? -1 : k > 4 && k < 5 ? 1 : 0); ring.push([i, k < 1.2 ? hex('#d8fbff') : k < 2.6 ? mix(hex('#3cc4f0'), hex('#ff8fd8'), 0.5 - lit * 0.4) : SK.indigo[clamp(Math.round(v), 0, 8)]]); continue; }
    const e = R - d; if (e < 26) { const k = (1 - e / 26) ** 2; let color = hex('#070518'), v = k * 0.62; if (e < 5) { color = hex('#58d4ff'); v = 0.1 + (1 - e / 5) * 0.36; } const tick = a * 72, near = Math.abs(tick - Math.round(tick)) * TAU * d / 72, long = Math.round(tick) % 6 === 0; if (e > 2 && e < (long ? 11 : 6) && near < 0.62) { color = hex('#dffaff'); v = long ? 0.62 : 0.4; } if (v > 0.02) over.push([i, color, v]); }
    if (d > 134 && d < 141 && ((a > 0.565 && a < 0.665) || (a > 0.68 && a < 0.695))) over.push([i, N.white, 0.16 * (1 - Math.abs(d - 137.5) / 3.8)]);
  }
  return { over, ring };
}

const SPOTS = [[172, 331], [128, 327], [212, 325], [148, 333], [194, 331], [110, 321], [230, 318]];
// guests: the microbes that this week's points brought in, as kinds from gut-kit.js
export function draw(step, { t = 0, guests = [] } = {}) {
  step = clamp(Math.floor(step), 0, 48); tint ??= lens(); mood(step);
  if (!bases.has(step)) { const made = scene(step); for (const [i, color] of tint.ring) made.c.data[i] = color; bases.set(step, made); if (bases.size > 3) bases.delete(bases.keys().next().value); }
  const base = bases.get(step), from = (n) => step >= n;
  const c = new Canvas(W, H), { zb } = base, w = t * TAU, at = (z, fog) => pen(c, zb, z, false, fog); c.data.set(base.c.data);
  const beat = 0.5 + 0.5 * Math.sin(w), hy = 106;
  for (const [i, n, color] of base.blinks) { const k = clamp(Math.sin(w + n * TAU) * 2.4 - 1.2, 0, 1); if (k && c.data[i] === color) c.data[i] = mix(color, hex('#1a1040'), k * 0.8); }
  // the crystal at the end of the street: soft rays turn slowly behind the towers
  const power = [0.15, 0.45, 0.7, 1][clamp(step - 45, 0, 3)]; // the crystal tower switches on from step 45, and fires fully at 48
  if (from(24)) for (const [i, a, k] of base.rays) { const v = Math.sin(a * 10 - w); if (v > 0) c.data[i] = mix(c.data[i], from(45) ? hex('#ff9fd8') : hex('#ffc46a'), Math.round(v * 4) / 4 * k * (from(45) ? power : step === 24 || from(29) ? 1 : 0.4)); }
  if (from(45)) {
  glow(at(500, 0), CX, hy, (60 + beat * 5) * (0.4 + 0.6 * power), hex('#ff8fd0'), 0.4); glow(at(6, 0), CX + 0.5, hy, (19 + beat * 4) * (0.4 + 0.6 * power), hex('#ffd6ee'), 0.85); glow(at(6, 0), CX + 0.5, hy, 8 + beat * 2, N.white, 1);
  if (from(47)) for (const n of [0, 0.5]) { const j = turn(t + n) * 40; for (let i = -8; i <= 8; i++) for (let q = 0; q < 4; q++) at(6, 0)(CX + i, 177 - j + q, N.white, 0.7 - q * 0.16); }
  } else if (from(24)) { // the seed of light, and from step 29 the captured star high above the street
    const p = at(5.9, 0), { x, y } = SEED; glow(at(500, 0), x, y, 34 + beat * 4, N.amber, 0.6); for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const e = Math.hypot(i, j), v = Math.hypot(i + 3.5, j + 4); if (e < 12) p(x + i, y + j, e > 10.8 ? hex('#e8902e') : v < 4 + beat ? N.white : v < 8 ? hex('#fff0b4') : v < 12 ? hex('#ffd65e') : hex('#ffb03c')); } for (let k = 0; k < 6; k++) { const a = (t + k / 6) * TAU; oval(at(Math.sin(a) > 0 ? 5.8 : 6.1, 0), x + Math.cos(a) * 20, y + Math.sin(a) * 5, 1.6, 1.6, KINDS[k].colors[6]); }
    if (step === 24) for (let k = 0; k < 40; k++) { const u = turn(noise(k, 1, 81) + t), a = 60 + noise(k, 2, 81) * 212, p2 = at(1.3, 0); p2(a + Math.sin(u * 6 + k) * 3, 300 - u * 230, k % 3 ? hex('#fff2b0') : N.amber, Math.min(1, 3 * (1 - u))); } // sparks for the founding day
    if (from(29)) { const q2 = at(400, 0), sy = 92; glow(q2, CX, sy, 54 + beat * 5, hex('#ff9a3a'), 0.6); for (let j = -19; j <= 19; j++) for (let i = -19; i <= 19; i++) { const e = Math.hypot(i, j) + soft(i + 40 + t * 0, j + 40, 5, 12) * 3; if (e < 18) q2(CX + i, sy + j, e < 8 ? N.white : e < 12 ? hex('#ffe58a') : e < 15.5 ? hex('#ffae3a') : hex('#f07818')); } if (from(30)) for (const [tilt, color, dir] of [[0.35, N.cyan, 1], [-0.55, N.pink, -1]]) for (let k = 0; k < 150; k++) { const a = (k / 150) * TAU, u = Math.cos(a) * 29, v = Math.sin(a) * 9; if (Math.sin(a) < 0 && Math.hypot(u, v) < 17) continue; q2(CX + u * Math.cos(tilt) - v * Math.sin(tilt), sy + u * Math.sin(tilt) + v * Math.cos(tilt), turn(k / 150 - t * dir) < 0.07 ? N.white : color); } }
  }
  // lanterns, somebody on the bridge, and traffic with the far cars first
  if (from(25)) for (const [n, rope] of (from(38) ? ROPES : LOW).entries()) line2(rope, (x, y, k) => { if (k % 18 !== 9) return; const m = (k - 9) / 18 + n, color = [N.amber, N.pink, N.cyan, N.lime][m % 4], p = at(1.68, 0), b = 0.7 + 0.3 * Math.sin(w + m * 2.1); glow(p, x, y + 4, 7, color, 0.5 * b); oval(p, x, y + 4, 1.4, 2, color); p(x, y + 3, N.white); p(x, y + 1, SK.gold[6]); });
  if (from(41)) for (let k = 0; k < 6; k++) { const u = turn((k + t) / 6), x = 118 + u * 88, y = 163 - 5 * (1 - (u * 2 - 1) ** 2), col = KINDS[0].colors, p = at(3.3, 0); box(p, x, y - 5 - (Math.sin(w * 3 + k) > 0 ? 1 : 0), 3, 5, col[6]); p(x, y - 4, N.white); p(x + 1, y - 4, INK); }
  const cars = LANES.slice(0, clamp(step - 38, 0, 3)).flatMap((l) => l.col.map((col, k) => { const u = turn((k + t) / l.n + l.off), z = Math.exp(lerp(Math.log(9), Math.log(0.42), l.coming ? u : 1 - u)); return { l, col, z }; })).sort((a, b) => b.z - a.z);
  for (const { l, col, z } of cars) car(at(z), gx(l.X, z), EYE - l.up / z + Math.sin(w + l.off * 9) * 0.8, 24 / z, col, l.coming);
  if (from(42)) for (let k = 0; k < 5; k++) { const x = lerp(60, 280, turn((k + t) / 5)), p = at(20, 0.2); box(p, x, 158, 5, 2, N.amber); p(x + 5, 159, N.white); for (let q = 1; q < 9; q++) p(x - q, 159, N.pink, 0.6 - q * 0.06); }
  for (const s of base.signs) { const k = 0.5 + 0.5 * Math.sin(w + s.n * TAU); for (const [i, color] of s.spots) if (c.data[i] === color) c.data[i] = mix(color, s.color, 0.6 * k); }
  if (from(43)) airship(at(1.5, 0), 122 + Math.sin(w) * 3, 60 + Math.cos(w) * 1.6, t);
  // citizens, far to near
  const who = (z, X, kind, s, n, o) => citizen(at(z, haze(z) * 0.25), kind, gx(X, z), gy(z), s, w + n, o);
  if (step < 16) for (const [x, y, size, until] of GRUMPS) if (step < until) grump(at(TALL / (y - EYE), 0.08), x, y, size, w + x);
  if (from(17)) who(6, -44, 0, 0.62, 1); if (from(18)) who(5.6, 20, 1, 0.62, 2); if (from(20)) who(5, 62, 3, 0.7, 3);
  if (from(21)) for (let k = 0; k < 4; k++) citizen(at(3.95, 0), 4, lerp(216, 104, (k + t) / 4), 236, 0.8, w * 2, { look: -0.4 }); // a class of little ones crosses the road
  if (from(22)) citizen(at(3, 0), 5, 170, 250, 1, w + 5, { look: -0.4, mouth: 2 });
  if (from(26)) strands(at(2.7, 0), t); if (from(20)) citizen(at(2.6, 0), 3, 148, 256, 1.15, w, { look: -0.5, mouth: 1.4 });
  if (from(19)) citizen(at(2.3, 0), 2, 191, 262, 1.3, w + 2, { look: 0.5, mouth: 1.5 });
  if (from(18) && !from(25)) citizen(at(1.6, 0), 1, 98, 292, 1.7, w + 1, { look: 0.5, mouth: 1.4 });
  if (from(25)) citizen(at(1.48, 0), 1, 76, 264, 1.4, w + 1, { legs: false, look: 0.5, mouth: 1.4, shut: t > 0.7 && t < 0.78 }); if (from(27)) citizen(at(1.48, 0), 2, 263, 261, 1.6, w + 3, { legs: false, look: -0.5, mouth: 1.5 });
  if (from(42)) { // somebody rides past on a glowing board
    for (const n of [0, 0.5]) { const z = Math.exp(lerp(Math.log(6.5), Math.log(0.96), turn(t / 2 + n))), x = gx(-80, z), y = gy(z) - 5 / z, s = 2.3 / z, p = at(z, haze(z) * 0.6); oval(p, x, y + 5 / z, 8 * s, 1.4 * s, N.cyan, 0.45); citizen(p, 1, x, y + 3 * s, s, w, { look: 0.3, legs: false, mouth: 1.5 }); oval(p, x, y, 7.4 * s, 0.9 * s, N.pink); oval(p, x, y - 0.6 * s, 6.6 * s, 0.4 * s, N.white); }
  }
  if (from(20)) citizen(at(1.4, 0), 3, 222, 298, 1.55, w + 4, { look: 0.9, mouth: 1.5 });
  if (from(22)) citizen(at(1.32, 0), 5, 194, 308, 2, w + 2, { look: -0.8, mouth: 1.6, shut: t > 0.3 && t < 0.38 }); if (from(17)) citizen(at(1.25, 0), 0, 150, 316, 2.25, w, { look: 0.6, wave: Math.sin(w * 2) || 0.01, mouth: 1.5, shut: t > 0.55 && t < 0.63 });
  if (from(25)) { const p = at(1.24, 0), x = 169, y = 307 + Math.sin(w) * 1.4; for (let k = 0; k < 9; k++) for (let j = 0; j < 9; j++) p(x - 4 + k + (k - 4) * j * 0.12 + Math.sin(w + k) * j * 0.08, y - j, j > 7 ? N.white : k % 2 ? N.lime : hex('#3fae4a')); fruit(p, x + 4, y - 1, 2, 3); for (let a = 0; a <= Math.PI; a += 0.06) p(x + Math.cos(a) * 7, y + 1 - Math.sin(a) * 7, WOOD[7]); for (let j = 0; j < 7; j++) for (let i = -7 + (j >> 2); i <= 7 - (j >> 2); i++) p(x + i, y + 1 + j, j === 0 ? WOOD[8] : (i + j * 2 + 40) % 4 < 2 ? WOOD[6] : WOOD[4]); }
  if (from(22)) { const p = at(1.24, 0), x = 176, y = 273 + Math.sin(w + 1); for (let j = -7; j <= 7; j++) for (let i = -10; i <= 10; i++) { const d = (i / 10.4) ** 4 + (j / 7.4) ** 4; if (d <= 1) p(x + i, y + j, d > 0.62 ? INK : hex('#fff6fb')); } for (let j = 0; j < 5; j++) for (let i = 0; i < 5 - j; i++) p(x + 5 + i * 0.8 + j, y + 6 + j, i === 0 || i === 4 - j ? INK : hex('#fff6fb')); const b = 1 + 0.12 * Math.sin(w * 2); for (let j = -4; j <= 5; j++) for (let i = -5; i <= 5; i++) { const u = Math.abs(i) / (4.4 * b), v = j / (4.4 * b), q = v < 0 ? Math.hypot(u - 0.5, v + 0.1) < 0.56 : u + v < 1.06; if (q) p(x + i, y + j - 0.5, i < -1 && j < -1 ? hex('#ffa3d8') : N.pink); } }
  guests.slice(0, SPOTS.length).forEach((kind, k) => { const [x, y] = SPOTS[k], hop = Math.abs(Math.sin(w + k * 1.7)) * 3; glow(at(1.12, 0), x, y - 9, 15, N.amber, 0.45); citizen(at(1.1, 0), kind, x, y - hop, 1.15, w * 2 + k, { look: x < CX ? 0.5 : -0.5, mouth: 1.7, wave: Math.sin(w * 2 + k) || 0.01 }); }); // this week's newcomers, right in front
  // bubbles rise from the jars
  if (from(25)) for (const [x, y, jw, jh] of JARS) for (let k = 0; k < 5; k++) { const u = turn(noise(k, x, 3) + t * (1 + (k % 2))); at(1.43, 0)(x + 2 + noise(k, x, 4) * (jw - 4), y - 1 - u * (jh - 5), N.white, 0.9); }
  if (from(25)) for (let k = 0; k < 7; k++) { const u = turn(k / 7 + t), x = 88 + Math.sin(u * 9 + k) * 4 * u + u * 4, y = 198 - u * 56, r = 1.4 + (k % 3), p = at(1.43, 0), fade = 1 - u ** 3; oval(p, x, y, r, r, hex('#8fe9ff'), 0.4 * fade); for (let a = 0; a < TAU; a += 0.3) p(x + Math.cos(a) * r, y + Math.sin(a) * r, hex('#dff8ff'), 0.95 * fade); p(x - r * 0.4, y - r * 0.4, N.white, fade); }
  // lamps shimmer, and lanterns hang from the cable
  if (from(31)) for (const [k, l] of LAMPS.entries()) { const p = at(l.z * 0.99, 0), x = l.x - l.s * 6 / l.z, y = l.y - l.h, r = Math.max(1.4, 7 / l.z), b = 0.75 + 0.25 * Math.sin(w + k * 1.9); glow(p, x, y, r * 3.6, N.amber, 0.55 * b); oval(p, x, y, r, r * 1.15, mix(N.amber, WARM[2], b * 0.6)); oval(p, x - r * 0.2, y - r * 0.2, r * 0.5, r * 0.5, N.white, b); }
  for (const [i, color, k] of tint.over) c.data[i] = mix(c.data[i], color, k);
  return c;
}

// Zooming in from the picture of the whole gut (a) to the street (b). p runs 0 to 1: the lens opens and the picture inside it grows.
export function zoom(a, b, p) {
  if (p <= 0) return a; if (p >= 1) return b;
  const out = new Canvas(W, H), ease = p * p * (3 - 2 * p), big = 1 + ease * 6, r = 6 + (R + 3) * ease ** 0.8, over = clamp((p - 0.5) / 0.4), fx = 166, fy = 172;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY); let v;
    if (d > r + 4) v = mix(a.data[i], b.data[i], ease); else if (d > r) v = d < r + 1.4 ? hex('#d8fbff') : d < r + 2.8 ? N.cyan : SK.indigo[3];
    else { const u = Math.floor(fx + (x - CX) / big), w = Math.floor(fy + (y - CY) / big); v = noise(x >> 1, y >> 1, 6) < over ? b.data[i] : a.data[clamp(w, 0, H - 1) * W + clamp(u, 0, W - 1)]; }
    out.data[i] = v;
  }
  return out;
}
