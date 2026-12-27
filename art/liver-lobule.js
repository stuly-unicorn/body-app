// The first microscope view of the liver: one section of a lobule, from a portal triad on the left to the central vein on the right.
//
//   draw(part, { t, clear }) -> Canvas, W x H, with its own background
//     part   the share of the yearly limit that is used, as in art/liver.js: 0 untouched, 1 all of it
//     t      0 to 1, one loop without a seam.  clear: 0 to 1, how clean the blood runs again after days without a drink
//   parts()  where the things are that can be named: { id: [x, y] }.  open(part)  how much of the flow still gets through
//
// Real anatomy: the portal triad holds a branch of the portal vein, of the hepatic artery, and a bile duct. Blood runs from there through the sinusoids, between plates of
// liver cells two cells thick, to the central vein. Bile runs the other way, in a fine canal where two cells meet. Damage from alcohol starts around the central vein, where
// there is the least oxygen: first fat, then inflammation, then scars that reach from the vein to the triad.
import { Canvas, hex, mix, noise } from './pixel.js';
import { soft, turn } from './gut-kit.js';
import { W, H } from './liver.js';
import { N, shades, smooth, blend, tone, pen, orb, oval, tube, disc, curve, clamp, lerp, TAU, RED, BLUE, SEED, GUARD, SCAR } from './micro-kit.js';

export { W, H };
const CELL = shades('#321620', '#5c2c30', '#884844', '#a86656', '#c4866e', '#dcac94'), FATTY = shades('#3c2616', '#68482a', '#906e42', '#b2925e', '#ccb282', '#e2cea6'), SORE = shades('#380c0c', '#6e221a', '#a0402a', '#c06644', '#d49068', '#eac09c'), DEAD = shades('#1c1418', '#362a2e', '#524246', '#6e5c5e', '#8a7878', '#a89896');
const DROP = shades('#806230', '#b49250', '#d6ba7c', '#ead8a8', '#fbf4dc'), BILE = shades('#142c1c', '#285030', '#3f8048', '#74b468', '#c4eca0'), DUCT = shades('#26381c', '#4a6436', '#76945a', '#a4c088', '#d8e8c0'), SINUS = shades('#22080e', '#3c0f18', '#5a1a24', '#782a30', '#964240'), MURK = shades('#1c1216', '#30202a', '#483238', '#604648', '#7a5e5a'), WALL = shades('#4c1c2c', '#86404c', '#b86e70', '#dca09a', '#f6d0c4'), STROMA = shades('#3c2a34', '#604a54', '#866e74', '#a89294', '#ccbab4', '#e8dcd4'), POWER = hex('#d08a48');

const PORTAL = [30, 190], VEIN = [312, 108], RV = 47, TRACT = [16, 186, 66, 76]; // the branch of the portal vein, the central vein, and the oval of soft tissue around the triad
const LINES = [ // the sinusoids, from top to bottom, each from left to right
  [[-20, -64], [120, -50], [240, -20], [350, 0]], [[-20, 44], [50, 22], [130, 12], [210, 30], [270, 66], [312, 96]], [PORTAL, [62, 134], [104, 84], [160, 72], [220, 84], [268, 100], [312, 104]], [PORTAL, [74, 168], [120, 146], [180, 142], [232, 128], [312, 112]],
  [PORTAL, [70, 206], [120, 218], [182, 206], [234, 168], [272, 138], [312, 116]], [[-20, 296], [60, 282], [130, 288], [200, 272], [250, 224], [286, 164], [312, 124]], [[-20, 372], [130, 366], [230, 334], [290, 270], [350, 214]], [[-20, 450], [200, 440], [350, 330]],
].map(curve);
const TABLE = LINES.map((l) => { const y = new Float32Array(W + 1).fill(NaN), s = new Float32Array(W + 1), n = new Float32Array(W + 1); for (let d = 0; d <= l.len; d += 0.4) { const [x, Y, dx, dy] = l.at(d), X = Math.round(x); if (X >= 0 && X <= W) { y[X] = Y; s[X] = d; n[X] = dy; } } for (let x = 1; x <= W; x++) if (Number.isNaN(y[x])) { y[x] = y[x - 1]; s[x] = s[x - 1] + 1; n[x] = n[x - 1]; } for (let x = W - 1; x >= 0; x--) if (Number.isNaN(y[x])) { y[x] = y[x + 1]; s[x] = s[x + 1] - 1; n[x] = n[x + 1]; } return { y, s, n }; });
const LONG = 29; // how long a cell is
// For a point: the plate it lies in, how far across (u: 0 at the sinusoid above, 1 at the one below), and which cell of the plate
function spot(x, y) {
  const X = clamp(Math.floor(x), 0, W); let k = 0; while (k < LINES.length - 2 && y > TABLE[k + 1].y[X]) k++;
  const a = TABLE[k], b = TABLE[k + 1], room = Math.max(1, b.y[X] - a.y[X]), u = clamp((y - a.y[X]) / room), dip = lerp(a.n[X], b.n[X], u), slope = Math.sqrt(Math.max(0.2, 1 - dip * dip)), wide = room * slope, side = u < 0.5 ? 0 : 1, s = lerp(a.s[X], b.s[X], u) + (y - (a.y[X] + b.y[X]) / 2) * dip * 0.8 + (soft(x, y, 17, 60) - 0.5) * 6, v = s / LONG + noise(k, side, 61) + 9, row = Math.floor(v);
  return { k, u, side, wide, row, v: v - row, id: k * 200 + side * 100 + row, off: Math.min(u, 1 - u) * wide };
}
const near = (x, y) => clamp((Math.hypot(x - VEIN[0], y - VEIN[1]) - RV) / 230); // 0 at the central vein, 1 at the triad
const harm = (part, z, j) => (part <= 0 ? 0 : clamp(part * 4.9 - z * 1.2 + (j - 0.5) * 0.8, 0, 4) * clamp(part * 12)); // 1 fat, 2 inflamed, 3 scarred, 4 gone
export const open = (part) => 1 - 0.8 * smooth((part - 0.45) / 0.6);
const inTract = (x, y, grow = 0) => Math.hypot((x - TRACT[0]) / (TRACT[2] + grow), (y - TRACT[1]) / (TRACT[3] + grow)) + (soft(x, y, 16, 62) - 0.5) * 0.24;

// The middle of every cell, so that each one gets its core and its drop of fat once and whole
const CELLS = (() => { const sum = new Map(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = spot(x + 0.5, y + 0.5); if (o.off < 5) continue; const q = sum.get(o.id) ?? [0, 0, 0, o.id, 1e9]; q[0] += x; q[1] += y; q[2]++; q[4] = Math.min(o.wide, q[4]); sum.set(o.id, q); } return [...sum.values()].map(([x, y, n, id, wide]) => ({ id, x: x / n, y: y / n, n, r: Math.min(Math.sqrt(n / Math.PI), wide / 4) })); })();

const kept = new Map();
function still(part) {
  const key = Math.round(clamp(part, 0, 1.1) * 240); if (kept.has(key)) return kept.get(key);
  const q = key / 240, c = new Canvas(W, H), p = pen(c), room = open(q), wet = new Uint8Array(W * H), scars = smooth((q - 0.5) / 0.5), heat = smooth((q - 0.36) / 0.2) * (1 - smooth((q - 0.8) / 0.3)), half = 1.6 + 4.6 * room, grow = 14 * scars;
  const skins = Array.from({ length: 41 }, (_, i) => { const h = i / 10; return h < 1 ? blend(CELL, FATTY, h) : h < 2 ? blend(FATTY, SORE, h - 1) : h < 3 ? blend(SORE, DEAD, (h - 2) * 0.8) : blend(SORE, DEAD, 0.8 + (h - 3) * 0.2); }), skinOf = (h) => skins[Math.round(h * 10)], state = new Map(CELLS.map((e) => [e.id, harm(q, near(e.x, e.y), noise(e.id, 1, 63))])), blood = blend(SINUS, MURK, scars * 0.8);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = spot(x + 0.5, y + 0.5), line = o.u < 0.5 ? o.k : o.k + 1, d = Math.hypot(x + 0.5 - VEIN[0], y + 0.5 - VEIN[1]) + (soft(x, y, 26, 64) - 0.5) * 8, tract = inTract(x, y, grow), feeds = line >= 2 && line <= 4 && x > PORTAL[0], h = state.get(o.id) ?? 0, skin = skinOf(h), i = y * W + x; let v;
    if (d < RV) { wet[i] = 2; v = tone(blend(BLUE, SINUS, 0.4), 4.6 + (soft(x, y, 18, 65) - 0.5) * 2.2 - (1 - d / RV) * 1.2, x, y); }
    else if (o.off < half && (tract > 1 || feeds)) { wet[i] = 1; v = tone(blood, 6 - (o.off / half) ** 2 * 2.2 + (soft(x, y, 12, 66) - 0.5) * 1.2, x, y); }
    else if (d < RV + 3 + 11 * scars) v = d < RV + 1.6 ? WALL[8] : tone(STROMA, 5.6 + (soft(x + y, y, 7, 67) - 0.5) * 2.4, x, y); // the wall of the central vein. Scars start here
    else if (o.off < half + 1.7 && (tract > 1 || feeds)) v = turn(o.v * 5) < 0.2 && scars < 0.4 ? blood[5] : mix(WALL[o.u < 0.5 ? 8 : 6], STROMA[6], scars); // the wall of the sinusoid, with small windows
    else if (tract < 1) { v = tone(STROMA, 4.6 + (soft(x + y * 0.6, y * 0.6, 9, 68) - 0.5) * 3 + (soft(x, y, 30, 69) - 0.5) * 2, x, y); if (tract > 0.97) v = mix(v, CELL[4], 0.4); }
    else {
      const across = o.wide / 2 - half, a = (o.off - half) / across, end = Math.min(o.v, 1 - o.v) * LONG, mid = o.wide / 2 - o.off;
      if (o.off < half + 1.7 + 4 * scars) v = tone(STROMA, 5.4 + (soft(x, y, 5, 70) - 0.5) * 2, x, y); // scar fills the space between blood and cells
      else {
        v = tone(skin, 7 + (noise(o.id, 2, 63) - 0.5) * 1.1 - (a - 0.4) * 1.2 + (0.5 - o.v) * 0.8 + (soft(x, y, 8, 71) - 0.5) * 1.6 + (soft(x, y, 3, 72) - 0.5) * 0.6, x, y); if (end < 0.7) v = mix(v, skin[2], 0.65); else if (end < 1.7 && o.v < 0.5) v = mix(v, skin[10], 0.35);
        if (mid < 1.5) v = blend(BILE, DEAD, clamp((h - 1.8) / 1.6))[mid < 0.8 ? 8 : 6]; else if (mid < 2.4) v = skin[3]; // the bile canal
      }
    }
    if (scars > 0 && d > RV && !wet[i] && tract > 1) { const X = clamp(x, 0, W), lane = Math.abs(y - lerp(TABLE[3].y[X], TABLE[4].y[X], 0.5) - (soft(x, y, 34, 73) - 0.5) * 22), band = 19 * scars * scars * (0.7 + 0.5 * soft(x, 3, 40, 74)) - lane; if (band > 0) v = mix(v, tone(STROMA, 5.8 + (soft(x, y * 1.6, 9, 75) - 0.5) * 3, x, y), clamp(band / 4) * 0.94); } // a bridge of scar from the vein to the triad
    c.data[i] = v;
  }
  const dry = (x, y, v, k) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H && !wet[y * W + x]) p(x, y, v, k); }, bridge = (e) => Math.abs(e.y - lerp(TABLE[3].y[Math.round(e.x)], TABLE[4].y[Math.round(e.x)], 0.5)) < 17 * scars * scars;
  for (const e of CELLS) { // inside the cells: a round core, sometimes two, a few power plants, and fat once the drinks add up
    if (e.n < 210 || inTract(e.x, e.y, grow) < 1.1 || Math.hypot(e.x - VEIN[0], e.y - VEIN[1]) < RV + 9 + 9 * scars || bridge(e)) continue;
    const h = state.get(e.id), skin = skinOf(h), fat = clamp(h * 1.15) * clamp((4 - h) / 1.6), drop = Math.min(9, e.r * 0.9) * fat, a = noise(e.id, 3, 63) * TAU, push = fat * e.r * 0.72, core = blend(SEED.map((n) => mix(n, CELL[4], 0.25)), DEAD, clamp((h - 2.4) / 1.4)), r = Math.min(5.4, e.r * 0.5) * (1 - 0.2 * clamp(h - 2)), twin = e.n > 420 && noise(e.id, 4, 63) < 0.22;
    for (let j = 0; j < 7; j++) { const b = a + j * 0.9 + noise(e.id, j, 76), D = e.r * (0.72 + 0.3 * noise(e.id, j, 77)), X = e.x + Math.cos(b) * D * 1.15, Y = e.y + Math.sin(b) * D * 0.85, o = spot(X, Y); if (o.id !== e.id) continue; const col = mix(POWER, skin[h > 2.6 ? 3 : 6], 0.35 + 0.5 * clamp(h - 1.6)); for (let i = -2; i <= 2; i++) { dry(X + i * Math.cos(b * 3), Y + i * Math.sin(b * 3), col, 0.9); dry(X + i * Math.cos(b * 3), Y + 1 + i * Math.sin(b * 3), skin[3], 0.6); } }
    if (drop > 1.5) { const X = e.x + Math.cos(a) * drop * 0.35, Y = e.y + Math.sin(a) * drop * 0.2; orb(dry, X, Y, drop, DROP); for (let j = 0; j < 3; j++) orb(dry, X + Math.cos(a + 1.6 + j * 1.3) * (drop + 3.4), Y + Math.sin(a + 1.6 + j * 1.3) * (drop + 2.4), 1.8 * fat, DROP); }
    for (const m of twin ? [-1, 1] : [0]) { const X = e.x - Math.cos(a) * push + m * 5.4, Y = e.y - Math.sin(a) * push * 0.8, R = twin ? r * 0.8 : r; oval(dry, X, Y, R, R, 0, (d, u, v, dx, dy) => (d > 0.86 ? core[2] : Math.hypot(dx - 1.4, dy + 1) < 1.5 ? core[3] : core[Math.round(clamp(7.4 - (dx + dy) * 0.32, 4, 10))])); }
  }
  // Kupffer cells sit in the sinusoids and clean the blood. Many more defenders come while it is sore
  for (const [n, s] of [[2, 118], [3, 150], [4, 96], [1, 190], [5, 210]]) { const [x, y, dx, dy] = LINES[n].at(s), X = x - dy * half * 0.7, Y = y + dx * half * 0.7; if (room < 0.4) continue; for (let i = -6; i <= 6; i++) p(X + dx * i, Y + dy * i, GUARD[6], 0.9); orb(p, X, Y, 2.9, GUARD); }
  for (let n = 0; n < Math.round(46 * heat); n++) { const x = noise(n, 1, 78) * W, y = noise(n, 2, 78) * H; if (inTract(x, y, grow) > 1.05 && Math.hypot(x - VEIN[0], y - VEIN[1]) > RV + 6) orb(dry, x, y, 3, GUARD, 0.95); }
  // the portal triad
  oval(p, ...PORTAL, 25, 20, -0.3, (d, u, v, dx, dy) => (d > 0.93 ? WALL[3] : d > 0.84 ? WALL[8] : tone(BLUE, 5 + (dx + dy) * 0.04, Math.floor(dx + 40), Math.floor(dy + 40))));
  for (const n of [2, 3, 4]) for (let s = 6; s < 30; s += 0.6) { const [x, y, dx, dy] = LINES[n].at(s); for (let o = -half; o <= half; o += 0.6) p(x - dy * o, y + dx * o, blend(BLUE, blood, clamp((s - 12) / 16))[5]); }
  orb(p, ...ARTERY, 10.4, RED); oval(p, ...ARTERY, 8.8, 8.8, 0, (d) => tone(blend(RED, STROMA, 0.35), 8 - Math.abs(Math.sin(d * 9)) * 2.4, 2, 2)); oval(p, ...ARTERY, 4.8, 4.8, 0, (d) => (d > 0.8 ? WALL[10] : RED[4]));
  for (let k = 0; k < 13; k++) { const b = (k / 13) * TAU, X = BILEWAY[0] + Math.cos(b) * 8.4, Y = BILEWAY[1] + Math.sin(b) * 8.4; orb(p, X, Y, 2.7, DUCT); orb(p, X + Math.cos(b) * 0.7, Y + Math.sin(b) * 0.7, 1.1, SEED); } oval(p, ...BILEWAY, 6, 6, 0, (d, u, v, dx, dy) => BILE[Math.round(clamp(8 - (dx + dy) * 0.25, 4, 11))]);
  tube(p, [[BILEWAY[0] + 6, BILEWAY[1] - 3], ...CANALS[1].slice(0, 2)], 1.6, blend(BILE, DEAD, scars * 0.6));
  const made = { c, room, wet, scars, half, blood }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}
const ARTERY = [22, 152], BILEWAY = [48, 146];
const CANALS = [0, 1, 2, 3, 4, 5].map((k) => { const pts = []; for (let x = 0; x <= W; x += 4) { const y = (TABLE[k].y[x] + TABLE[k + 1].y[x]) / 2; if (inTract(x, y, 1) > 1.02 && Math.hypot(x - VEIN[0], y - VEIN[1]) > RV + 5) pts.push([x, y]); } return pts; });
const on = (pts, u) => { const v = clamp(u) * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(v)); return [lerp(pts[a][0], pts[a + 1][0], v - a), lerp(pts[a][1], pts[a + 1][1], v - a)]; };

export function draw(part, { t = 0, clear = 1, flow = 1 } = {}) { // flow: only for the lessons, below 1 with less blood
  const { c: base, room, wet, scars, half } = still(part), c = new Canvas(W, H); c.data.set(base.data); const p = pen(c), inside = (x, y, v, k) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H && wet[y * W + x]) p(x, y, v, k); };
  LINES.forEach((l, n) => { // blood: from the triad to the vein. Red cells pass one by one, as they do in a real sinusoid
    const count = Math.round((l.len / 34) * (0.35 + 0.65 * room) * flow); for (let j = 0; j < count; j++) { const s = turn(j / count + t + n * 0.19) * l.len, [x, y, dx, dy] = l.at(s); if (n > 1 && n < 5 && s < 22) continue; disc(inside, x, y, Math.min(5, half * 0.86), 0.66, Math.atan2(dy, dx) + Math.sin(s / 30) * 0.5, clamp((l.len - s) / 14)); if (j % 2 && clear > 0.4) { const [X, Y] = l.at(s + 14); inside(X, Y, hex('#a8d8e0'), 0.7 * clear); inside(X + 1, Y, hex('#a8d8e0'), 0.4 * clear); } }
  });
  CANALS.forEach((pts, i) => { if (pts.length < 6) return; const count = Math.max(1, Math.round(6 * room)); for (let j = 0; j < count; j++) { const [x, y] = on(pts, 1 - turn(j / count + t + i * 0.23)); for (const [a, b, k] of [[0, 0, 1], [1, 0, 0.8], [-1, 0, 0.6], [0, 1, 0.5]]) p(x + a, y + b, BILE[11], k * (1 - 0.5 * scars)); } }); // bile: the other way
  for (let j = 0; j < 7; j++) { const w = (j / 7 + t) * TAU, r = 16 + 13 * noise(j, 1, 79); disc(inside, VEIN[0] - 4 + Math.cos(w) * r, VEIN[1] + Math.sin(w) * r, 5, 0.7, w); }
  for (let j = 0; j < 5; j++) { const w = (j / 5 + t) * TAU; disc(p, PORTAL[0] - 2 + Math.cos(w) * 11, PORTAL[1] + Math.sin(w) * 8, 4.4, 0.7, w); }
  disc(p, ...ARTERY, 2.6 + 0.7 * Math.sin(t * TAU * 2), 0.9, 0); p(BILEWAY[0] - 2, BILEWAY[1] - 2, BILE[12], 0.6 + 0.3 * Math.sin(t * TAU));
  return c;
}

const home = CELLS.filter((e) => e.n > 420).reduce((a, b) => (Math.hypot(a.x - 180, a.y - 108) < Math.hypot(b.x - 180, b.y - 108) ? a : b));
export const CELL_SPOT = [home.x, home.y]; // where the lens opens for one cell
export const parts = () => ({ cell: CELL_SPOT, sinusoid: LINES[3].at(105).slice(0, 2), canal: on(CANALS[2], 0.4), portal: PORTAL, artery: ARTERY, duct: BILEWAY, central: [292, 108] });

export { LINES, CANALS, VEIN, RV, PORTAL, ARTERY, BILEWAY, CELLS, spot, inTract, near }; // for the lessons, art/learn/liver-lobule.js
