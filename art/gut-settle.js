// Steps 25 to 33: the first settlers build villages, then the first reactor switches on and the city lights up, one place at a time.
// The villages make room when the high-rises come. From then on the small huts, ledges and streets at the end of still() stay as the low front row.
import { mix, noise, hex, ramp } from './pixel.js';
import { done, amount, lerp } from './tissue.js';
import { W, TAU, FAR, MID, FRONT, STREET, turn, clamp, soft, glow, ball, base, DECK, fine } from './gut-kit.js';
import { building, SK, N, WARM, plant, lamp } from './gut-towers.js';

export const FROM = 25;
// The mood of the whole picture, used by gut.js. Dusk falls quickly at first and is full night when the power lines are ready.
export const night = (step) => [24, 20, 18, 16, 12, 10].reduce((sum, v, i) => sum + v * amount(step, 25 + i), 0) / 100; // how dark it is inside the gut and around it
export const sea = (step) => amount(step, 29); // the acid turns into the glowing sea
export const shine = (step) => (done(step, 29, 33) / 5) * (0.75 + 0.25 * amount(step, 48)); // light that spills out around the gut

// Every place: the step its village is founded, the step its lights go on and the step the high-rises take over.
const PLACES = { mid: [25, 31, 34], left: [26, 32, 35], lower: [27, 33, 37], right: [28, 32, 36], lake: [28, 30, 38] };
const placeAt = (s) => (s < 152 ? 'left' : s < 358 ? 'mid' : s < 502 ? 'right' : 'lower'); // s: how far along the large intestine

const SKINS = ['indigo', 'plum', 'teal', 'glass', 'rose', 'indigo', 'gold', 'teal'], NEONS = ['cyan', 'pink', 'lime', 'amber', 'violet', 'cyan', 'pink'];
const HOMES = [{ x: 31, w: 11, h: 17, kind: 'block', skin: 'gold', neon: 'pink' }, { x: 42, w: 16, h: 9, kind: 'dome', skin: 'teal', neon: 'lime' }, { x: 58, w: 11, h: 13, kind: 'shop', skin: 'rose', neon: 'amber' }];
const DECK_HOMES = [{ x: 260, w: 11, h: 9, kind: 'dome', skin: 'teal', neon: 'lime' }, { x: 294, w: 11, h: 11, kind: 'shop', skin: 'rose', neon: 'amber' }];
const huts = (row, xs, skins) => xs.map((x, i) => ({ x, w: 10, h: 7, kind: 'pod', skin: skins[i % 3], neon: 'amber', y: base(row, x, 10) }));

function ledge(p, x, y, dir, id, power) { // a small neighborhood on a fold of the wall
  const n = 9; for (let i = -2; i < n; i++) { p(x + dir * i, y, SK.indigo[6]); p(x + dir * i, y + 1, i % 2 ? SK.indigo[3] : N.amber, 0.95); if (i < n - 2) p(x + dir * i, y + 2, SK.indigo[1]); if (i < n - 5) p(x + dir * i, y + 3, SK.indigo[0]); }
  building(p, { x: dir > 0 ? x - 1 : x - 6, y: y - 1, w: 7, h: 7 + (id % 3), kind: id % 2 ? 'pod' : 'capsule', skin: SKINS[id % 8], neon: NEONS[id % 7] }, 1, power, id, []); lamp(p, x + dir * 7, y - 1, power); if (id % 3 === 0) plant(p, x + dir * 5, y - 1, id);
}
function street(p, row, from, to, seed, k, power) { // a road with lamps and little trees along the ground
  for (let x = from; x < to; x++) { const y = row[x]; if (!y) continue; p(x, y, mix(SK.gold[3], hex('#ff9a4a'), 0.5)); p(x, y - 1, x % 6 < 3 ? N.amber : hex('#3a1c50')); p(x, y - 2, hex('#1a0d38'), 0.85); }
  if (k > 0.5) for (let x = from + 5, i = 0; x < to - 3; x += 11, i++) if (row[x]) (i % 2 ? lamp : plant)(p, x, row[x] - 2, i % 2 ? power : seed + i);
}
function deck(p, p0, S, power) { // the platform, with a frame underneath
  for (let x = 246; x < 318; x++) { p(x, DECK, x % 6 < 4 ? SK.indigo[7] : N.amber); p(x, DECK + 1, SK.indigo[4]); p(x, DECK + 2, x % 4 ? SK.indigo[3] : power ? N.cyan : SK.indigo[5]); p(x, DECK + 3, SK.indigo[1]); const q = x % 10; p(x, DECK + 4 + (q < 5 ? q : 10 - q), SK.indigo[4]); p(x, DECK + 9, SK.indigo[2]); p(x, DECK + 10, SK.indigo[0], 0.7); }
  if (power) for (let x = 254; x < 312; x += 9) glow(p0, x, DECK + 12, 6, N.cyan, 0.5 * power);
}

// ---- the village homes ----------------------------------------------------------------

const MUD = fine(ramp('#2a1224', '#7d4a66', '#c48a86', '#f0cba0', '#fff6dc')), WOOD = fine(ramp('#190a16', '#4e2630', '#86503a', '#c48a50', '#f3d092')), LEAF = fine(ramp('#06281f', '#12694a', '#2fb45c', '#8cf06a', '#f0ffc0'));
const tone = (col, v, i, j) => col[clamp(Math.round(v + ((i + j) % 2 ? 0.22 : -0.22)), 1, 8)];

// Homes are drawn with q(i, j, color, strength): i to the right, j up from the ground.
function orb(q, x, y, rx, ry, col, from = -99, band = 0) { // a round body, lit from the top left
  for (let j = Math.max(from, Math.floor(y - ry - 1)); j <= y + ry + 1; j++) for (let i = Math.floor(x - rx - 1); i <= x + rx + 1; i++) {
    const dx = (i - x) / rx, dy = (j - y) / ry, d = Math.hypot(dx, dy);
    if (d <= 1) q(i, j, tone(col, 4.8 - dx * 2.1 + dy * 2.3 - (band && j % band === 0 ? 1.4 : 0), i, j)); else if (d < 1 + 1.05 / Math.min(rx, ry)) q(i, j, col[0]);
  }
}
function wall(q, a, z, from, to, col) { for (let j = from; j < to; j++) { q(a - 1, j, col[0]); q(z + 1, j, col[0]); for (let i = a; i <= z; i++) q(i, j, tone(col, 6.4 - ((i - a) / (z - a || 1)) * 3.4 - (j === to - 1 ? 2.4 : 0), i, j)); } }
function eye(q, x, y, big, frame, dark) { // a round window with warm light behind it
  const r = big ? 1 : 0; for (let j = -1 - r; j <= 2; j++) for (let i = -1 - r; i <= 2; i++) { const edge = i === -1 - r || i === 2 || j === -1 - r || j === 2; if (edge && (i === -1 - r || i === 2) && (j === -1 - r || j === 2)) continue; q(x + i, y + j, edge ? frame : dark ? mix(frame, hex('#2b3f86'), 0.4) : i === -r && j === 1 ? N.white : i + (1 - j) > 1 + r ? WARM[1] : WARM[0]); }
}
function door(q, x, col) { for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) if (j < 5 || (i > -1 && i < 3)) q(x + i, j, i === -1 || i === 3 || j === 5 ? col[1] : i === 2 && j === 2 ? col[3] : j > 3 ? N.white : WARM[j % 2]); }
function pole(q, x, h, col) { for (let j = 0; j < h; j++) { q(x, j, col[6]); q(x + 1, j, col[2]); } }

const HOUSES = {
  cap(q, w, h, col, id, note) { // a mushroom house with lamps under its hat
    const m = (w - 1) / 2, s = Math.round(w * 0.31), y = Math.round(h * 0.44); wall(q, Math.round(m - s), Math.round(m + s), 0, y, MUD); note('vent', Math.round(m + w * 0.2), h + 2); for (let j = 0; j < 5; j++) { q(m + w * 0.2, h - 3 + j, MUD[6]); q(m + w * 0.2 + 1, h - 3 + j, MUD[2]); }
    orb(q, m, y, w / 2, h - y, col, y); for (let i = Math.ceil(m - w / 2); i <= m + w / 2; i++) { q(i, y, col[1]); q(i, y - 1, i % 3 ? col[0] : N.amber); }
    for (const [a, b, r] of [[-0.3, 0.5, 1], [0.02, 0.82, 0], [0.34, 0.16, 0], [-0.4, 0.1, 0]]) for (let i = 0; i <= 1 + r; i++) for (let j = 0; j <= r; j++) q(Math.round(m + a * w) + i, Math.round(y + 1 + b * (h - y)) + j, col[8]);
    door(q, Math.round(m - s) + 1, MUD); eye(q, Math.round(m + s) - 2, 3, false, MUD[1]); eye(q, Math.round(m), y + Math.round((h - y) * 0.36), w > 15, col[1], id % 5 === 4);
  },
  duo(q, w, h, col, id) { // two round floors with a balcony between them
    const m = (w - 1) / 2, y = Math.round(h * 0.56); orb(q, m, h * 0.26, w / 2, h * 0.33, MUD, 0); orb(q, m, y + h * 0.17, w * 0.37, h * 0.25, col, y, 3);
    for (let i = -1; i <= w; i++) { q(i, y - 1, col[7]); q(i, y - 2, col[1]); if (i % 3 === 0) q(i, y, col[7]); q(i, y + 1, col[8], i > 2 && i < w - 3 ? 0 : 1); }
    door(q, Math.round(m) - 5, MUD); eye(q, Math.round(m) + 3, 4, w > 14, MUD[1]); eye(q, Math.round(m), y + Math.round(h * 0.17), true, col[1]);
    for (let j = 0; j < 4; j++) q(m, h - 1 + j, j === 3 ? N.red : col[7]);
  },
  rod(q, w, h, col, id, note) { // a rod-shaped microbe house on legs, with a ladder
    const r = (h - 7) / 2, y = 5 + r; for (const i of [2, w - 4]) pole(q, i, 6, WOOD); for (let j = 0; j < 6; j++) { q((w >> 1) - 2, j, WOOD[7]); q((w >> 1) + 1, j, WOOD[5]); if (j % 2) { q((w >> 1) - 1, j, WOOD[7]); q(w >> 1, j, WOOD[7]); } }
    for (let j = 4; j <= h - 1; j++) for (let i = -1; i <= w; i++) { const dx = Math.max(0, Math.abs(i - (w - 1) / 2) - (w / 2 - r)), d = Math.hypot(dx, j - y); if (d <= r) q(i, j, tone(col, 4.8 + ((j - y) / r) * 2.8 - (i / w) * 1.2 - (i % 6 === 5 ? 1.5 : 0), i, j)); else if (d < r + 1) q(i, j, col[0]); }
    for (let i = 3, n = 0; i < w - 2; i += 6, n++) eye(q, i, Math.round(y), r > 4, col[1], (n + id) % 5 === 3); for (let j = 0; j < 4; j++) { q(w - 5, h - 2 + j, col[6]); q(w - 4, h - 2 + j, col[2]); } note('vent', w - 5, h + 3); for (let i = 0; i < 5; i++) q(3 + i, h + 1 - (i % 2), i % 2 ? N.pink : N.amber); for (let j = 0; j < 4; j++) q(3, h - 2 + j, WOOD[6]);
  },
  snail(q, w, h, col, id, note) { // a house in a curled shell
    const r = (h - 2) / 2, x = w - r - 1, y = r + 1; for (let i = 0; i < w; i++) for (let j = 0; j < 3 + (i < 4 ? 3 : 0); j++) q(i, j, tone(MUD, 6.4 - i * 0.14 + j * 0.3, i, j)); for (const i of [0, 3]) { for (let j = 6; j < 10; j++) q(i, j, MUD[5]); q(i, 10, N.amber); }
    orb(q, x, y, r, r, col); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = i - x, dy = j - y, d = Math.hypot(dx, dy), a = turn(Math.atan2(dy, dx) / TAU), u = turn(d / (r * 0.5) - a); if (d < r - 0.4 && u < 0.24) q(i, j, col[1], 0.85); else if (d < r - 1 && u > 0.24 && u < 0.4) q(i, j, col[8], 0.5); }
    door(q, Math.round(x - r * 0.72), col); eye(q, Math.round(x), Math.round(y), true, col[1]); for (const a of [0.02, 0.14, 0.27, 0.4]) { const i = x + Math.cos(a * TAU) * r * 0.76, j = y + Math.sin(a * TAU) * r * 0.76; q(i, j, WARM[2]); q(i, j - 1, WARM[1]); } note('vent', Math.round(x), h + 1);
  },
  green(q, w, h, col, id) { // a garden under glass
    const m = (w - 1) / 2, r = w / 2; for (let j = 0; j < h; j++) for (let i = -1; i <= w; i++) { const d = Math.hypot((i - m) / r, (j - 1) / (h - 1)); if (d > 1.1) continue; q(i, j, d > 1 ? col[0] : d > 0.88 ? col[7] : j < 2 ? (j ? WOOD[2] : i % 3 ? N.amber : N.white) : mix(LEAF[1], hex('#123a5a'), clamp(j / h)), 1); }
    for (let n = 0, i = 2; i < w - 2; i += 3, n++) { const tall = Math.round((h - 5) * Math.sqrt(1 - ((i - m) / r) ** 2) * (0.6 + 0.4 * noise(n, id, 5))), top = [N.pink, N.lime, N.amber, N.cyan][(n + id) % 4]; for (let j = 2; j < 2 + tall; j++) { q(i, j, LEAF[5]); if (j % 2) q(i + (j % 4 === 1 ? 1 : -1), j, LEAF[j > 4 ? 6 : 4]); } q(i, 2 + tall, top); q(i - 1, 1 + tall, top, 0.7); q(i + 1, 1 + tall, top, 0.7); }
    for (const v of [-0.5, 0, 0.5]) for (let j = 2; j < h; j++) { const i = m + v * r * 1.5 * Math.sqrt(Math.max(0, 1 - (j / h) ** 2)); q(i, j, col[8], 0.45); } for (let n = 0; n < 5; n++) q(m - r * 0.62 + n * 0.8, h * 0.45 + n, N.white, 0.85);
  },
  water(q, w, h, col, id) { // a water tower
    const m = (w - 1) / 2, y = h - 6; for (let j = 0; j < y; j++) { const e = (1 - j / y) * 2; q(m - 3 - e, j, WOOD[7]); q(m + 3 + e, j, WOOD[4]); q(m - 2 - e, j, WOOD[3]); const u = j % 8, b = u < 4 ? u : 8 - u; q(m - 2 + b * 1.2, j, WOOD[5]); q(m + 2 - b * 1.2, j, WOOD[3]); if (j % 8 === 0) for (let i = -3; i < 4; i++) q(m + i, j, WOOD[6]); }
    orb(q, m, y, w / 2, 6, col, y - 4, 4); for (let i = 1; i < w - 1; i++) { q(i, y - 1, i % 4 ? N.cyan : N.white); q(i, y, SK.glass[5]); q(i, y + 1, SK.glass[3]); } for (let i = 0; i < w; i++) q(i, y - 4, col[1]); q(m, h + 1, N.white); q(m, h, col[7]);
  },
  stall(q, w, h, col, id) { // a market stall full of glowing fruit
    for (let j = 0; j < h - 3; j++) { q(0, j, WOOD[7]); q(w - 1, j, WOOD[4]); for (let i = 1; i < w - 1; i++) q(i, j, j < 3 ? WOOD[j === 2 ? 8 : (i % 4 ? 5 : 2)] : j < h - 5 ? mix(WARM[0], hex('#7a2a4a'), 0.45 + 0.08 * (j - 3)) : WOOD[0]); }
    for (let i = 1; i < w - 1; i += 2) { const v = [N.pink, N.lime, N.amber, N.cyan][(i + id) % 4]; q(i, 3, v); q(i + 1, 3, v, 0.6); if (i % 4 === 1) q(i, 4, v); }
    for (let i = -2; i < w + 2; i++) { const stripe = (i + 20) % 4 < 2; for (let j = 0; j < 4; j++) if (i >= j - 2 && i < w + 2 - j) q(i, h - 4 + j, stripe ? (j ? N.white : hex('#cfc6ee')) : col[4 + j]); if (stripe) q(i, h - 5, hex('#cfc6ee')); } q(w >> 1, h - 6, N.amber); q(w >> 1, h - 7, N.white);
  },
  well(q, w, h, col) { for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) q(i, j, j === 3 ? (i && i < w - 1 ? N.cyan : MUD[7]) : tone(MUD, 6 - (i / w) * 3 - ((i + (j % 2) * 2) % 4 ? 0 : 2.5), i, j)); pole(q, 1, h - 2, WOOD); pole(q, w - 3, h - 2, WOOD); for (let j = 0; j < 4; j++) for (let i = j; i < w - j; i++) q(i, h - 4 + j, col[j === 3 ? 8 : 6 - (i > w / 2 ? 2 : 0)]); q(w >> 1, h - 5, WOOD[6]); q(w >> 1, h - 6, N.amber); q(w >> 1, h - 7, WARM[2]); },
  farm(q, w, h, col, id) { // beds of glowing plants behind a fence
    for (let i = 0; i < w; i++) { q(i, 0, WOOD[1]); q(i, 1, i % 5 ? WOOD[3] : WOOD[7]); q(i, 2, i % 5 ? LEAF[3] : WOOD[7]); q(i, 3, i % 5 ? LEAF[2] : WOOD[8]); }
    for (let i = 1, n = 0; i < w - 1; i += 3, n++) { const tall = h - 5 + Math.round(noise(n, id, 6) * 4), top = [N.lime, N.lime, N.pink, N.amber][(n + id) % 4]; for (let j = 3; j < tall; j++) q(i, j, LEAF[6]); q(i - 1, 5, LEAF[5]); q(i + 1, 4, LEAF[7]); for (const [a, b, v] of [[0, 1, N.white], [-1, 0, top], [1, 0, top], [0, 0, top], [0, -1, top]]) q(i + a, tall + b, v); }
  },
  mill(q, w, h, col, id, note) { // a windmill whose sails are flagella
    const m = (w - 1) / 2; for (let j = 0; j < h - 5; j++) { const e = (w / 2) * (1 - (0.42 * j) / h), a = Math.round(m - e), z = Math.round(m + e); q(a - 1, j, MUD[0]); q(z + 1, j, MUD[0]); for (let i = a; i <= z; i++) q(i, j, tone(MUD, 6.6 - ((i - a) / (z - a)) * 3.6 - (j % 6 === 0 ? 1.6 : 0), i, j)); }
    orb(q, m, h - 6, w * 0.36, 6, col, h - 6); door(q, Math.round(m) - 1, MUD); eye(q, Math.round(m), 10, false, MUD[1]); note('mill', Math.round(m), h - 5);
  },
  clock(q, w, h, col, id, note) { // a clock tower
    const m = (w - 1) / 2; wall(q, 0, w - 1, 0, h - 7, col); for (let j = 4; j < h - 18; j += 5) for (const i of [2, w - 4]) { for (const a of [0, 1]) for (const b of [0, 1, 2]) q(i + a, j + b, b === 2 ? N.white : WARM[a]); } for (const j of [h - 19, h - 7]) for (let i = -2; i < w + 2; i++) { q(i, j, col[8]); q(i, j - 1, col[1]); }
    for (let j = 0; j < 8; j++) for (let i = Math.round(j * 0.75) - 1; i <= w - Math.round(j * 0.75); i++) q(i, h - 6 + j, col[i > m ? 3 : 6]); for (let j = 0; j < 4; j++) q(m, h + 1 + j, j === 3 ? N.white : N.amber); orb(q, m, h - 13, 4.4, 4.4, fine(ramp('#5a3010', '#ffc452', '#ffe9a0', '#fff6d8', '#ffffff'))); note('clock', Math.round(m), h - 13);
  },
};
const SHINY = new Set([...WARM, ...Object.values(N)]);
// One home: grows up from the ground, gets neon along its roof when the power comes. far homes are a little darker.
function home(p, [kind, x, w, h, skin, neon], y, grown, lit, id, notes, far) {
  const top = h * 1.35 * grown, roof = new Map(), q = (i, j, v, a = 1) => { i = Math.round(i); j = Math.round(j); if (j > top || a <= 0) return; p(x + i, y - j, SHINY.has(v) ? v : mix(v, hex('#2c1258'), (far ? 0.42 : 0.23) * (1 - lit) + (far ? 0.14 * lit : 0)), a); if (a > 0.8 && (roof.get(i) ?? -1) < j) roof.set(i, j); };
  glow(p.halo, x + w / 2, y - h * 0.6, w * (far ? 0.9 : 1.05), hex('#ff9a3c'), 0.62 * grown * (1 - 0.5 * lit)); // warm light in the air around it
  HOUSES[kind](q, w, h, SK[skin], id, (what, i, j) => { if (grown > 0.95) notes.push([what, x + i, y - j, id, far]); });
  if (lit > 0) for (const [i, j] of roof) { if (j < h * 0.4) continue; p(x + i, y - j, N[neon], 0.9 * lit); p(x + i, y - j - 1, N[neon], 0.4 * lit); }
}
function garland(p, g, x1, y1, x2, y2, sag, gap, lit, grown) { // paper lanterns on a string
  for (let x = x1, n = 0; x <= x1 + (x2 - x1) * grown; x++) { const u = (x - x1) / (x2 - x1), y = Math.round(lerp(y1, y2, u) + sag * 4 * u * (1 - u)); p(x, y, WOOD[5]); if ((x - x1) % gap !== gap >> 1) continue; const v = lit ? [N.pink, N.amber, N.cyan, N.lime][n++ % 4] : [N.amber, hex('#ff8a4a')][n++ % 2]; glow(g, x + 1, y + 3, 5 + 2 * lit, v, 0.5); for (let j = 1; j < 5; j++) for (let i = 0; i < 2 + (j === 2 || j === 3); i++) p(x + i, y + j, j === 2 && !i ? N.white : j === 4 ? mix(v, 0, 0.35) : v); }
}
function shelf(p, a, z, y, lit, wood = WOOD) { for (let x = a; x <= z; x++) { p(x, y, wood[8]); p(x, y + 1, x % 5 ? wood[5] : wood[2]); p(x, y + 2, lit && x % 4 < 2 ? N.amber : wood[2]); p(x, y + 3, wood[0], 0.8); } }
function ladder(p, x, y1, y2) { for (let y = y1; y < y2; y++) { p(x, y, WOOD[7]); p(x + 4, y, WOOD[4]); if (y % 3 === 0) for (let i = 1; i < 4; i++) p(x + i, y, WOOD[6]); } }
function bridge(p, g, a, z, y, lit) { for (let x = a; x <= z; x++) { const u = (x - a) / (z - a), s = Math.round(10 * u * (1 - u)); p(x, y + s, x % 2 ? WOOD[8] : WOOD[5]); p(x, y + s + 1, WOOD[2]); p(x, y + s - 5, WOOD[6]); if (x % 3 === 0) for (let j = 1; j < 5; j++) p(x, y + s - j, WOOD[4]); if ((x - a) % 5 === 2) { p(x, y + s + 2, lit ? N.cyan : N.amber); p(x, y + s + 3, N.white); glow(g, x, y + s + 3, 5, lit ? N.cyan : N.amber, 0.45); } } }
function post(p, g, x, y, h, lit, v = N.amber) { for (let j = 0; j < h; j++) p(x, y - j, WOOD[j % 4 ? 5 : 7]); for (const [i, j, c] of [[0, 0, v], [1, 0, v], [-1, 0, v], [0, -1, N.white], [1, -1, v], [-1, -1, v], [0, -2, WOOD[7]], [-1, -2, WOOD[6]], [1, -2, WOOD[4]]]) p(x + i, y - h + j, c); glow(g, x, y - h, 6 + 5 * lit, v, 0.45 + 0.3 * lit); }
function nest(p, g, x, y, drop, skin, neon, id, grown, lit) { // a round home that hangs from the ceiling, with a trailing garden
  for (let j = 0; j < drop * grown; j++) p(x, y + j, WOOD[6]); if (grown < 0.9) return; const q = (i, j, v, a) => p(x + i, y + drop + 6 - j, v, a);
  orb(q, 0, 0, 7, 6, SK[skin], -99, 4); eye(q, 1, 0, true, SK[skin][1]); eye(q, -4, 0, false, SK[skin][1]); for (let i = -7; i <= 7; i++) { q(i, -3, i % 2 ? WOOD[7] : lit ? N[neon] : N.amber); q(i, -4, LEAF[i % 3 ? 5 : 7]); const n = i % 2 ? 1 + Math.floor(noise(i, id, 9) * 4) : 3 + Math.floor(noise(i, id, 9) * 6); for (let j = 1; j < n && Math.abs(i) < 7; j++) q(i, -4 - j, j === n - 1 && !(i % 2) ? [N.pink, N.lime, N.amber][(i + 9) % 3] : LEAF[clamp(5 - (j >> 1) - (i > 1 ? 1 : 0), 1, 8)]); } glow(g, x, y + drop + 9, 12, N[neon], 0.25 + 0.3 * lit);
}

// Who lives where: kind, left edge, width, height, color, neon color.
const TOWN = {
  mid: { row: 'floor', back: [['duo', 86, 15, 29, 'plum', 'pink'], ['water', 101, 13, 31, 'teal', 'cyan'], ['cap', 116, 18, 28, 'indigo', 'violet'], ['mill', 139, 11, 28, 'rose', 'pink'], ['water', 188, 13, 29, 'rose', 'amber'], ['duo', 203, 15, 30, 'glass', 'cyan'], ['cap', 222, 17, 27, 'plum', 'violet'], ['duo', 238, 13, 24, 'gold', 'amber']],
    front: [['cap', 75, 16, 19, 'rose', 'pink'], ['stall', 94, 11, 13, 'teal', 'lime'], ['duo', 107, 15, 23, 'gold', 'amber'], ['well', 123, 9, 13, 'indigo', 'cyan'], ['rod', 132, 21, 17, 'teal', 'lime'], ['snail', 180, 19, 18, 'gold', 'amber'], ['stall', 202, 12, 13, 'rose', 'pink'], ['cap', 216, 18, 21, 'teal', 'cyan'], ['green', 234, 16, 14, 'glass', 'lime'], ['cap', 250, 13, 16, 'rose', 'pink']] },
  lower: { row: 'lower', back: [['duo', 192, 15, 28, 'indigo', 'violet'], ['mill', 211, 12, 31, 'gold', 'amber'], ['water', 230, 13, 30, 'plum', 'cyan'], ['duo', 248, 14, 27, 'teal', 'lime']],
    front: [['cap', 187, 14, 17, 'rose', 'pink'], ['farm', 202, 17, 11, 'teal', 'lime'], ['snail', 220, 18, 17, 'glass', 'cyan'], ['farm', 239, 13, 12, 'teal', 'lime'], ['green', 253, 18, 15, 'glass', 'lime'], ['farm', 272, 10, 10, 'teal', 'lime']] },
};

function citizen(p, x, y, t, id) { // a tiny microbe out for a walk
  const col = [SK.teal, SK.gold, SK.rose, SK.plum, SK.glass][id % 5], phase = turn(t * 2 + noise(id, 1, 7)), hop = Math.round(Math.abs(Math.sin(phase * TAU)) * 1.6), px = Math.round(x + Math.sin((t + noise(id, 2, 7)) * TAU) * 5), py = y - hop;
  for (const [i, j, v] of [[0, 0, 4], [1, 0, 4], [2, 0, 3], [0, -1, 6], [1, -1, 6], [2, -1, 5], [0, -2, 7], [1, -2, 7], [2, -2, 6], [1, -3, 8]]) p(px + i, py + j, col[v]); p(px, py - 2, 0x0a0618); p(px + 2, py - 2, 0x0a0618);
}
function sun(p, p2, x, y, k, t, rings, fire, soft) { // the first reactor: a small captured star
  const beat = 0.5 + 0.5 * Math.sin(t * TAU), r = 13 * k, ox = Math.cos(t * TAU) * 3, oy = Math.sin(t * TAU) * 3;
  glow(p, x, y, (39 + beat * 3 + fire * 9) * k, N.amber, 0.72); glow(p, x, y, 23 * k, hex('#fff0b8'), 0.55);
  const hoop = (tilt, size, front, color, speed) => { for (let a = 0; a < 260; a++) { const u = (a / 260) * TAU, s = Math.sin(u); if (s > 0 !== front) continue; const hx = Math.cos(u) * size, hy = s * size * 0.3, px = x + hx * Math.cos(tilt) - hy * Math.sin(tilt), py = y + hx * Math.sin(tilt) + hy * Math.cos(tilt), hot = turn((a / 260 - t * speed) * 2); p2(px, py, hot < 0.14 ? N.white : color, front ? 1 : 0.55); p2(px, py + 1, hot < 0.14 ? color : mix(color, 0, 0.45), front ? 1 : 0.4); }
    for (let n = 0; n < 2; n++) { const u = turn(t * speed + n / 2) * TAU, s = Math.sin(u); if (s > 0 !== front) continue; const hx = Math.cos(u) * size, hy = s * size * 0.3; ball(p2, x + hx * Math.cos(tilt) - hy * Math.sin(tilt), y + hx * Math.sin(tilt) + hy * Math.cos(tilt), 1.8, SK.glass); } };
  if (rings) { hoop(-0.45, 25, false, N.cyan, 1); hoop(0.6, 21, false, N.pink, 2); }
  for (let yy = Math.floor(y - r - 5); yy <= y + r + 5; yy++) for (let xx = Math.floor(x - r - 5); xx <= x + r + 5; xx++) {
    const dx = xx + 0.5 - x, dy = yy + 0.5 - y, d = Math.hypot(dx, dy), a = Math.floor(turn(Math.atan2(dy, dx) / TAU) * 40); if (d > r) { if (d < r + 1 + noise(a, Math.floor(t * 8), 3) * 4 * k) p2(xx, yy, d < r + 1.6 ? hex('#ffb03a') : hex('#ff8a2a'), 0.75); continue; }
    const v = d / r + (soft(xx + ox, yy + oy, 4, 5) - 0.5) * 0.5; p2(xx, yy, v < 0.42 ? N.white : v < 0.6 ? hex('#fff8d0') : v < 0.76 ? hex('#ffe680') : v < 0.92 ? hex('#ffc53d') : hex('#ff9d2e')); if (d > r - 1.2) p2(xx, yy, hex('#ff8420'), 0.7);
  }
  if (rings) { hoop(-0.45, 25, true, N.cyan, 1); hoop(0.6, 21, true, N.pink, 2); }
}

// ---- the first reactor and its power lines ----------------------------------------------

const everywhere = { has: (x, y) => x >= 0 && y >= 0 && x < W && y < 360 }, GOLD = [hex('#3a1430'), hex('#d9661c'), hex('#ffc452'), hex('#fff0b0'), hex('#ffb03a')];
const PIPES = [[[226, 87], [180, 89], [136, 94], [122, 95], [112, 101], [107, 112], [107, 134]]]; // from the star across the sea, through the stomach wall and down the first bend
let wire = null;
function wires(COLON) { // the middle of every power line, point by point: x, y, how far along
  if (wire) return wire;
  const run = (n, spot) => { const out = []; let far = 0; for (let i = 0; i <= n; i++) { const [x, y] = spot(i), last = out.at(-1); if (last) far += Math.hypot(x - last[0], y - last[1]); out.push([x, y, far]); } return out; };
  const pts = PIPES[0], first = []; for (let i = 0; i + 1 < pts.length; i++) for (let u = 0; u < 1; u += 0.02) first.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]);
  return (wire = { sea: run(first.length - 1, (i) => first[i]), left: run(338, (i) => COLON.point(176 - i * 0.52, -18.5)), right: run(560, (i) => COLON.point(176 + i * 0.52, -18.5)) });
}
function cable(p, pts, size, upto) { // a thick glowing line with a dark skin
  for (const [r, v] of [[size + 1, GOLD[0]], [size, GOLD[1]], [size - 0.8, GOLD[2]]]) for (const [x, y, far] of pts) { if (far > upto) break; for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (Math.hypot(i, j) <= r) p(x + i, y + j, v); }
}
function clamps(p, pts, gap, upto) { for (let far = gap / 2, i = 0; i < pts.length; i++) if (pts[i][2] >= far && far < upto) { const [x, y] = pts[i], [a, b] = pts[Math.min(i + 3, pts.length - 1)], [c, d] = pts[Math.max(0, i - 3)], n = Math.hypot(a - c, b - d) || 1, nx = -(b - d) / n, ny = (a - c) / n; for (let o = -4; o <= 4; o += 0.5) for (const [s, v] of [[-1, 7], [0, 5], [1, 2]]) p(x + nx * o + ny * s, y + ny * o - nx * s, SK.indigo[v]); p(x - nx * 4, y - ny * 4, N.cyan); p(x + nx * 4, y + ny * 4, N.cyan); far += gap; } }
function station(p, g, x, y, k) { // the power station below the first bend: coils and a round glowing core
  const n = Math.round(24 * k); glow(g, x, y + 14, 20 * k, N.amber, 0.6); for (let j = 0; j < n; j++) for (let i = -15; i <= 15; i++) { const e = Math.abs(i); if (j < 5 ? e > 15 - (j > 3 ? 1 : 0) : j < 17 ? e > 9 : e > 9 - (j - 17) * 1.2) continue; p(x + i, y + j, j === 0 || j === 5 ? SK.indigo[8] : j === 4 ? SK.indigo[1] : tone(SK.indigo, 5 - i * 0.16 - (j > 16 ? 1.4 : 0) - (i % 5 === 0 ? 1.2 : 0), i, j)); }
  for (const s of [-1, 1]) for (let j = 5; j < Math.min(n, 19); j++) for (let i = 0; i < 4 - (j > 16 ? 1 : 0); i++) p(x + s * (11 + i), y + j, j % 3 === 2 ? SK.indigo[1] : [SK.gold[8], SK.gold[6], SK.gold[5], SK.gold[3]][s > 0 ? i : 3 - i]); if (n < 20) return;
  for (const s of [-1, 1]) for (let i = 11; i < 15; i++) p(x + s * i, y + 19, N.cyan); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d < 6.3) p(x + i, y + 11 + j, d > 5.2 ? SK.indigo[0] : d > 4.2 ? SK.gold[7] : d > 2.6 ? N.amber : N.white); }
}

// ---- things that stand still -----------------------------------------------------------------

const mine = new WeakMap(); // per picture: which pixels belong to the villages, and where bubbles rise, sails and clocks turn
export function still(k) {
  const { c, z, step, S, on, at, blinks, ground: G, power, place: { COLON, HOLLOW, POUCH, FOLD, LAKE } } = k;
  const lit = {}, here = {}, later = {}; for (const [name, [from, light, until]] of Object.entries(PLACES)) { lit[name] = S(light); later[name] = S(until); here[name] = S(from) * (1 - S(until)); }
  const TINT = [N.pink, N.cyan, N.violet], calm = 1 - 0.7 * (done(step, 34, 38) / 5); // the light strips step back when the high-rises come
  HOLLOW.each((x, y) => { // the light on the walls: dusk and lantern light first, then colored light from the streets and strips along the folds
    const i = y * W + x, s = COLON.S[i], o = COLON.O[i], name = placeAt(s); if (z[i] && z[i] < 9) return;
    const low = clamp(s > 172 && s < 356 ? (o + 24) / 48 : s <= 172 ? (y - 168) / 148 : s < 500 ? (y - 168) / 120 : (y - 296) / 56), dusk = here[name] * (1 - lit[name]), band = (v) => Math.floor(v * 16 + ((x + y) % 2) * 0.5) / 16;
    let v = c.data[i]; const warm = band(dusk * (0.12 + 0.4 * low)); if (warm > 0) v = mix(v, mix(hex('#8a2f9a'), hex('#ff7a3c'), low), warm);
    const k = band(low * (0.14 * done(step, 25, 28) / 4 * (1 - dusk) + (0.4 + 0.35 * here[name]) * lit[name]) + 0.34 * (1 - low) * here[name] * lit[name]); if (k > 0) v = mix(v, mix(hex('#5a28dc'), hex('#ff4fa4'), clamp(low * 1.35 - 0.35 + 0.15 * here[name] * lit[name])), k);
    if (lit[name] && s < COLON.len - 60) { const q = Math.round(s / FOLD), side = Math.abs(o) / (20.6 + 5.8 * Math.sqrt(Math.abs(Math.sin((Math.PI * s) / FOLD)))), f = s - q * FOLD + 5 * (1 - side), tint = TINT[(q + (o > 0 ? 1 : 0)) % 3], far = Math.abs(f), g = lit[name] * calm * clamp((side - 0.12) * 1.6); if (far < 1) v = mix(v, far < 0.5 && side > 0.35 ? mix(tint, N.white, 0.4) : tint, g > 0.1 ? 0.95 * calm : 0); else if (far < 14) v = mix(v, tint, band(0.62 * g * (1 - far / 14))); }
    c.data[i] = v;
  });

  const before = z.slice(), mark = new Uint8Array(c.data.length), notes = [], own = (shape, layer) => { const p = on(shape, layer), q = (x, y, v, a = 1) => { p(x, y, v, a); if (a >= 0.5) { const i = Math.floor(y) * W + Math.floor(x); if (z[i] === layer) mark[i] = 1; } }; q.at = p.at; q.halo = at(FAR, shape); return q; };
  const rear = own(HOLLOW, MID), near = own(HOLLOW, FRONT), top = own(HOLLOW, STREET), halo = at(FAR), hang = (name, y1, x1, y2, x2, sag = 6, gap = 8) => garland(near, halo, x1, y1, x2, y2, sag, gap, lit[name], here[name]);
  const tubes = here.mid * lit.mid + here.left * lit.left + here.right * lit.right + here.lower * lit.lower; // neon tubes along the folds
  if (tubes) HOLLOW.each((x, y) => { const i = y * W + x, s = COLON.S[i], o = COLON.O[i], name = placeAt(s), g = here[name] * lit[name]; if (!g || s > COLON.len - 60 || s < 20) return; const q = Math.round(s / FOLD), side = Math.abs(o) / 21, f = s - q * FOLD + 6 * (1 - side) ** 1.5; if (side > 1.08 - 0.52 * g && Math.abs(f) < 1.5) { const v = TINT[(q + (o > 0 ? 1 : 0)) % 3]; rear(x, y, Math.abs(f) < 0.7 ? mix(v, N.white, 0.45) : v); } });
  // the power lines come first, so everything else stands in front of them
  if (S(34)) { glow(at(0), 107, 139, 9, N.amber, 0.5 * S(34)); ball(on(HOLLOW, MID), 107, 138, 3.6 * S(34), SK.gold); }
  if (S(30)) { const { left, right } = wires(COLON), slim = done(step, 34, 38) / 5; for (const pts of [left, right]) { const upto = S(30) * 340; if (slim < 1) for (const [x, y] of pts.filter((_, i) => i % 14 === 0)) glow(at(0), x, y, 9, hex('#ff9a3a'), 0.4 * S(30) * (1 - slim)); cable(slim < 1 ? rear : on(HOLLOW, MID), pts, 1.9 - 0.9 * slim, upto); if (slim < 1) clamps(rear, pts, 17, upto); } }
  for (const name of ['mid', 'lower']) if (here[name]) {
    const { row, back, front } = TOWN[name], up = G[row], g = here[name], l = lit[name];
    back.forEach((b, i) => home(rear, b, base(up, b[1], b[2]) - 1, g, l, i * 3 + 1, notes, true)); front.forEach((b, i) => home(near, b, base(up, b[1], b[2]) - 2, g, l, i * 3 + 2, notes));
    for (let x = name === 'mid' ? 74 : 188; x < (name === 'mid' ? 264 : 284) * g; x++) { const y = up[x]; if (!y) continue; top(x, y, WOOD[2]); top(x, y - 1, (x + (y % 2)) % 4 ? (x % 4 === 1 ? MUD[6] : MUD[4]) : WOOD[2]); top(x, y - 2, l && x % 8 < 5 ? [N.amber, N.pink][(x >> 3) % 2] : MUD[7]); }
  }
  if (here.mid) { // the market town
    const g = here.mid, l = lit.mid, y = (x) => G.floor[x] - 2; for (const [x, h, v] of [[92, 14, N.amber], [130, 13, N.amber], [153, 20, N.amber], [179, 20, N.amber], [200, 14, N.amber], [233, 14, N.amber]]) post(top, halo, x, y(x), Math.round(h * g), l, l ? [N.pink, N.cyan][x % 2] : v);
    if (g > 0.9) { hang('mid', 153, 74, 156, 103, 4); hang('mid', 154, 120, 158, 145, 5); hang('mid', 158, 188, 155, 212, 5); hang('mid', 153, 218, 150, 246, 5); }
    if (l) home(rear, ['clock', 126, 11, 38, 'plum', 'pink'], base(G.floor, 126, 11) - 1, l * g, l, 7, notes);
  }
  if (here.left) { // a village on the walls: shelves on the folds with rope bridges and ladders
    const g = here.left, l = lit.left; for (const [y, a, b, z2, e, hl, hr] of [[302, 28, 72, 0, 0], [260, 26, 43, 55, 73, ['cap', 27, 15, 19, 'plum', 'pink'], ['duo', 57, 14, 22, 'teal', 'cyan']], [226, 24, 41, 54, 73, ['rod', 25, 17, 16, 'gold', 'amber'], ['cap', 56, 14, 20, 'rose', 'pink']], [192, 25, 43, 58, 76, ['duo', 27, 14, 22, 'indigo', 'violet'], ['green', 59, 16, 14, 'glass', 'lime']]]) {
      shelf(near, a, a + (b - a) * g, y, l); if (!e) continue; shelf(near, z2 + (e - z2) * (1 - g), e, y, l); for (const [x, s] of [[a + 4, 1], [e - 4, -1]]) for (let j = 0; j < 8; j++) near(x + s * (7 - j), y + 3 + j, WOOD[j % 3 ? 4 : 6]); if (g > 0.9) bridge(near, halo, b + 1, z2 - 1, y, l); home(near, hl, y - 1, g, l, y, notes); home(near, hr, y - 1, g, l, y + 1, notes);
    }
    [['duo', 31, 15, 24, 'rose', 'pink'], ['well', 46, 8, 13, 'indigo', 'cyan'], ['cap', 54, 16, 20, 'teal', 'lime']].forEach((b, i) => home(near, b, 301, g, l, i * 4 + 3, notes)); if (g > 0.9) { ladder(near, 47, 265, 289); ladder(near, 45, 231, 260); ladder(near, 49, 197, 226); }
    for (let x = 32; x < 70; x += 3) { const y = G.pit[x]; for (let j = 0; j < (y - 306) * g; j++) near(x, y - j, x % 2 ? WOOD[4] : WOOD[6]); if (y > 307) { near(x + 1, y, LEAF[5]); near(x + 1, y - 1, [N.lime, N.cyan, N.pink][x % 3]); } } hang('left', 168, 38, 172, 74, 5, 7);
  }
  if (S(28)) deck(near, at(MID), S, lit.right);
  if (here.right) { // the platform, with homes on the folds above it
    const g = here.right, l = lit.right; [['rod', 255, 17, 17, 'glass', 'cyan'], ['duo', 273, 15, 25, 'rose', 'pink'], ['cap', 289, 16, 21, 'gold', 'amber']].forEach((b, i) => home(near, b, DECK - 1, g, l, i * 3 + 4, notes));
    for (const [y, a, b, h] of [[238, 292, 308, ['cap', 293, 15, 20, 'teal', 'lime']], [238, 258, 275, ['snail', 258, 16, 16, 'plum', 'violet']], [204, 258, 274, ['duo', 260, 13, 21, 'gold', 'amber']], [204, 293, 309, ['green', 294, 14, 13, 'glass', 'lime']], [170, 293, 308, ['cap', 293, 14, 18, 'rose', 'pink']]]) { shelf(near, a, b, y, l); home(near, h, y - 1, g, l, y + a, notes); }
    if (g > 0.9) { bridge(near, halo, 276, 291, 238, l); bridge(near, halo, 275, 292, 204, l); ladder(near, 281, 209, 235); ladder(near, 284, 243, 262); hang('right', 160, 268, 158, 296, 6, 7); } for (const x of [270, 304]) post(top, halo, x, DECK - 1, 12, l, l ? N.cyan : N.amber);
  }
  if (here.lower) { const l = lit.lower; [[199, 4, 'plum', 'pink'], [231, 3, 'teal', 'lime']].forEach(([x, drop, skin, neon], i) => nest(rear, halo, x, G.cave[x], drop, skin, neon, i, here.lower, l)); for (const x of [201, 238, 254]) post(top, halo, x, G.lower[x] - 2, 13, l, l ? N.pink : N.amber); // and the gatehouse in the last bend
    shelf(near, 150, 150 + 19 * here.lower, 334, l); home(near, ['duo', 152, 15, 24, 'gold', 'amber'], 333, here.lower, l, 5, notes); shelf(near, 170, 170 + 18 * here.lower, 352, l); home(near, ['cap', 170, 13, 17, 'teal', 'cyan'], 351, here.lower, l, 8, notes); if (here.lower > 0.9) hang('lower', 302, 164, 306, 196, 5, 7); if (here.lower > 0.9 && !l) hang('lower', 304, 246, 300, 282, 6, 7); }
  const shore = own(POUCH, FRONT), pier = own(POUCH, MID), air = at(FAR, POUCH);
  if (here.lake) { // homes on stilts in the lake
    const g = here.lake, l = lit.lake; for (const [a, b] of [[194, 226], [250, 274]]) { for (let x = a + 2; x < b; x += 6) for (let j = 0; j < 10; j++) shore(x, LAKE - 6 + j, WOOD[j % 4 ? 4 : 6]); shelf(shore, a, a + (b - a) * g, LAKE - 7, l); }
    [['cap', 195, 15, 19, 'rose', 'pink'], ['duo', 210, 14, 21, 'teal', 'cyan'], ['rod', 253, 19, 16, 'gold', 'amber']].forEach((b, i) => home(shore, b, LAKE - 8, g, l, i * 4 + 5, notes)); post(shore, air, 226, LAKE - 8, 9, l); post(shore, air, 250, LAKE - 8, 9, l);
  }
  if (S(30)) { // the dish that drinks the light of the star, and the power station it feeds
    for (let i = -15; i <= 15; i++) { shore(238 + i, LAKE, i % 4 ? SK.gold[7] : N.white); shore(238 + i, LAKE + 1, SK.gold[3]); if (Math.abs(i) < 9) shore(238 + i, LAKE - 1, SK.indigo[6]); if (Math.abs(i) < 6) { shore(238 + i, LAKE - 2, i % 2 ? N.amber : SK.indigo[4]); shore(238 + i, LAKE - 3, SK.indigo[7]); } }
    const g = S(30) * (1 - S(38)); if (g) { for (let i = -10; i <= 10; i++) { const y = LAKE - 5 - Math.round((i * i) / 18); for (let j = 0; j < 3; j++) shore(238 + i, y + j, j ? SK.indigo[j > 1 ? 2 : 5 - (i > 2 ? 1 : 0)] : SK.gold[8]); } } if (S(30) * (1 - S(34))) station(near, halo, 107, 134, S(30) * (1 - S(34)));
  }

  // what stays between the high-rises: huts, ledges and streets
  const front = on(HOLLOW, FRONT), road = on(HOLLOW, STREET), all = (p, list, grown, shift) => { if (grown > 0) list.forEach((b, i) => building(p, b, grown, power, i + shift, blinks)); };
  if (step < 38) { all(front, huts(G.floor, [88, 114, 140, 166, 192, 218, 242], ['gold', 'teal', 'rose']), later.mid, 80); all(front, huts(G.lower, [204, 222, 240, 258], ['teal', 'rose', 'gold']), later.lower, 85); }
  all(front, HOMES.map((b) => ({ ...b, y: base(G.pitRow, b.x, b.w) })), later.left, 100); all(front, DECK_HOMES.map((b) => ({ ...b, y: DECK })), later.right, 90);
  if (later.mid) street(road, G.floor, 74, 264, 1, later.mid, power); if (later.lower) street(road, G.lower, 188, 276, 30, later.lower, power); if (later.left) street(road, G.pit, 26, 74, 60, later.left, power);
  if (later.right) for (const [x, tree] of [[262, 0], [282, 1], [304, 0]]) (tree ? plant : lamp)(road, x, DECK - 1, tree ? 7 : power);
  for (let f = 1; f * FOLD < COLON.len - 40; f++) for (const side of [-1, 1]) { const id = f * 2 + (side > 0 ? 1 : 0), s = f * FOLD; if (!later[placeAt(s)] || (s > 150 && s < 366) || s > 500 || s < 40) continue; const [x, y] = COLON.point(s, side * 21); if (S(45) && x > 250 && y > 216 && y < DECK) continue; ledge(front, Math.round(x), Math.round(y), (COLON.way(s)[1] < 0 ? -side : side) > 0 ? 1 : -1, id, power); }
  if (later.lake) [[142, 13, 'teal'], [160, 14, 'rose'], [180, 13, 'gold']].forEach(([x, w, skin], i) => building(on(POUCH, FRONT), { x, w, h: 7, kind: i % 2 ? 'pod' : 'dome', skin, neon: 'lime', y: LAKE + 1 }, later.lake, power, i + 210, blinks));

  const list = [], room = []; for (let i = 0; i < mark.length; i++) if (mark[i]) list.push(i); else if (HOLLOW.d[i] && step < 38 && (!before[i] || before[i] === 9)) { // not the monument in the square
    const n = placeAt(COLON.S[i]), v = 0.26 * S(PLACES[n][0]) + 0.28 * lit[n]; if (v) { const y = Math.floor(i / W), s = COLON.S[i], low = clamp(n === 'mid' ? (COLON.O[i] + 20) / 40 : n === 'lower' ? (y - 296) / 50 : ((y - (n === 'left' ? 150 : 160)) % 34) / 34 + 0.1); room.push([i, v, mix(hex('#5a2cf0'), hex('#ff58b4'), low), Math.floor((0.24 + 0.42 * low) * lit[n] * 12 + (i % 2) * 0.5) / 12]); } }
  mine.set(z, { list, room, notes, lit, here });
}

// ---- things that move ------------------------------------------------------------------------

const RIDE = [264, 315, 18]; // the big wheel: x, y, radius
function wheel(p, g, t, k) { // a ferris wheel shaped like the shell of a virus
  const [x, y, r] = RIDE, R = r * k, turnBy = t / 6, at = (n, q) => [x + Math.cos((n / 6 + turnBy) * TAU) * q, y + Math.sin((n / 6 + turnBy) * TAU) * q], line = ([a, b], [c, d], v, wide) => { const n = Math.ceil(Math.hypot(c - a, d - b) * 1.3); for (let i = 0; i <= n; i++) { p(lerp(a, c, i / n), lerp(b, d, i / n), v); if (wide) p(lerp(a, c, i / n), lerp(b, d, i / n) + 1, mix(v, 0, 0.45)); } };
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < R * 0.92) p(x + i, y + j, hex('#1c0b4a'), 0.72);
  glow(g, x, y, r + 8, N.pink, 0.35 * k); for (const s of [-1, 1]) line([x, y], [x + s * 10, y + 27], SK.indigo[7], true);
  for (let n = 0; n < 6; n++) { line([x, y], at(n, R), SK.glass[6]); line(at(n, R), at(n + 1, R), N.cyan, true); line(at(n, R * 0.55), at(n + 1, R * 0.55), N.pink); }
  for (let n = 0; n < 6; n++) { const [a, b] = at(n, R), col = [SK.gold, SK.rose, SK.teal][n % 3]; for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) if (j || Math.abs(i) < 2) p(a + i, b + j, j === 2 && Math.abs(i) < 2 ? WARM[2] : col[j < 2 ? 7 : 4]); } ball(p, x, y, 2.4, SK.gold); p(x, y, N.white);
}
function beam(p, x, y, lean, long, color, k) { for (let j = 0; j < long; j++) { const m = x + Math.tan(lean) * j, w = 0.8 + j * 0.11; for (let i = Math.ceil(m - w); i <= m + w; i++) p(i, y - j, color, k * (1 - j / long)); } } // a searchlight

export function live(k, part) {
  const { c, z, step, t, S, at, edge, ground: G, power, fire, place: { COLON, HOLLOW, POUCH, LAKE } } = k, town = mine.get(z), { lit, here, notes, list, room } = town;
  if (part === 'back') {
    if (S(28) && lit.right) for (const x of [264, 303]) for (let i = 0; i < 7; i++) for (let j = 0; j < 30; j++) if (turn((j - t * 60) / 10 + noise(i, x, 5)) < 0.6) at(FAR)(x + i, DECK + 10 + j, i % 3 ? N.cyan : N.white, 0.55 * lit.right * (1 - j / 30)); // falls of light
    if (S(30)) for (const pts of [wires(COLON).left, wires(COLON).right]) for (const [x, y, far] of pts) if (turn(far / 26 - t * 2) < 0.34 && far < 340 * S(30)) for (const a of [0, 1]) { const i = Math.floor(y + a * 0.7) * W + Math.floor(x); if (c.data[i] === GOLD[2]) c.data[i] = N.white; } // light races through the power lines
    if (room.length) town.bare ??= c.data.slice();
    if (list.length) { town.keep ??= new Int32Array(list.length); for (let n = 0; n < list.length; n++) town.keep[n] = c.data[list[n]]; }
  } else if (part === 'front') {
    for (const [i, v, haze, h] of room) { const a = c.data[i]; if (a === town.bare[i]) continue; const b = (((a >> 16) * (1 - v)) << 16) | ((((a >> 8) & 255) * (1 - v * 0.95)) << 8) | ((a & 255) * (1 - v * 0.35)); c.data[i] = h ? mix(b, haze, h) : b; } // the microbes sink back into the evening
    for (let n = 0; n < list.length; n++) c.data[list[n]] = town.keep[n]; // the villages stand in front of the microbes
    const sky = at(FAR), show = here.mid * lit.mid, party = S(33) * (1 - S(34));
    if (show) { beam(sky, 150, G.floor[150] - 6, Math.sin(t * TAU) * 0.45 - 0.2, 46, hex('#a8f4ff'), 0.6 * show); beam(sky, 182, G.floor[182] - 6, Math.sin(t * TAU + 2) * 0.45 + 0.2, 46, hex('#ffb0ea'), 0.6 * show); }
    if (here.lower * lit.lower) { wheel(at(MID), sky, t, here.lower * lit.lower); beam(sky, 210, 330, Math.sin(t * TAU + 1) * 0.5, 40, hex('#ffb0ea'), 0.6 * here.lower); }
    if (party) { // the night the whole town is lit: paper lanterns rise and fireworks open
      for (let i = 0; i < 46; i++) { const s = 30 + ((i * 61.8) % 600), o = (noise(i, 1, 21) - 0.5) * 30, [a, b] = COLON.point(s, o), u = turn(t + noise(i, 2, 21)), x = Math.round(a + Math.sin(u * TAU) * 2), y = Math.round(b + 9 - u * 18), v = [N.amber, N.pink, hex('#ff8a4a')][i % 3], q = party * Math.min(1, u * 5, (1 - u) * 5); glow(sky, x + 2, y + 2, 8, v, 0.6 * q); for (let j = 0; j < 5; j++) for (let n = 0; n < 4; n++) if (j < 4 || (n && n < 3)) sky(x + n, y + j, j === 4 ? WOOD[2] : j > 1 && n && n < 3 ? N.white : n === 3 ? mix(v, 0, 0.25) : v, q); }
      [[95, 150, 0], [205, 156, 0.4], [280, 145, 0.75], [48, 180, 0.6], [212, 316, 0.2], [284, 190, 0.1], [170, 316, 0.55]].forEach(([x, y, shift], n) => { const u = turn(t + shift), r = 19 * (1 - (1 - u) ** 3), v = [N.pink, N.cyan, N.amber, N.lime][n % 4]; if (u < 0.8) for (let q = 0; q < 14; q++) for (let j = 0; j < 9; j++) { const d = r * (q % 2 ? 0.62 : 1) - j * 0.8; if (d > 0) sky(x + Math.cos((q / 14) * TAU) * d, y + Math.sin((q / 14) * TAU) * d + u * u * 5, j > 1 ? v : N.white, party * (1 - u / 0.8) ** 0.5 * (1 - j * 0.09)); } });
    }
    for (const [what, x, y, id, far] of notes) {
      const p = at(far ? MID : FRONT);
      if (what === 'vent') for (let n = 0; n < 3; n++) { const u = turn(t + n / 3 + noise(id, 1, 31)), a = x + Math.sin(u * 5 + id) * 2.2, b = y - u * 13, v = hex('#e8d8ff'), q = 0.75 * (1 - u); sky(a, b, v, q); sky(a + 1, b, v, q); sky(a, b + 1, v, q * 0.7); if (u > 0.35) { sky(a + 1, b + 1, v, q * 0.5); sky(a - 1, b, v, q * 0.6); sky(a, b - 1, v, q); } } // bubbles from the chimneys
      else if (what === 'mill') { for (let n = 0; n < 4; n++) for (let q = 0; q < 10; q += 0.5) { const a = (n / 4 + t / 4) * TAU + Math.sin(q * 0.5) * 0.18, [cx, cy] = [Math.cos(a), Math.sin(a)]; p(x + cx * q, y + cy * q, q > 8 ? N.white : WOOD[8]); if (q > 2) for (const w of [1, 2]) p(x + cx * q - cy * w, y + cy * q + cx * w, w > 1 ? SK.rose[5] : SK.rose[7]); } p(x, y, N.amber); }
      else if (what === 'clock') { for (const [turns, long] of [[1, 3.4], [0, 2]]) for (let q = 0; q <= long; q += 0.5) p(x + Math.sin(turns * t * TAU + (turns ? 0 : 2)) * q, y - Math.cos(turns * t * TAU + (turns ? 0 : 2)) * q, SK.plum[1]); }
    }
    if (show) for (let n = 0; n <= 44; n++) { const a = Math.PI * (n / 44), x = 166 - Math.cos(a) * 15.5, y = G.floor[166] - 12 - Math.sin(a) * 31, on = turn(n / 6 - t * 3) < 0.4, p = at(STREET); p(x, y, on ? N.white : [N.pink, N.cyan][Math.floor(n / 6) % 2], show); p(x, y - 1, SK.indigo[7], show); if (n % 4 === 0) glow(sky, x, y, 5, N.pink, 0.35 * show); } // the light arch over the square
    if (S(25)) for (const [row, a, b, name, n, seed] of [[G.floor, 84, 256, 'mid', 25, 0], [G.lower, 196, 268, 'lower', 27, 40], [Array(W).fill(304), 36, 66, 'left', 26, 70], [Array(W).fill(DECK + 1), 262, 304, 'right', 28, 90]]) if (S(n)) {
      const ground = name === 'left' && !here.left ? G.pit : row; if (name !== 'right' || here.right) for (let x = a, i = 0; x < b; x += 19, i++) if (ground[x]) citizen(at(STREET), x, ground[x] - 2, t, seed + i);
      if (here[name] * lit[name]) for (let i = 0; i < 4; i++) { const x = a - 6 + turn(i / 4 + t / 4) * (b - a + 12), y = ground[Math.round(x)], p = at(STREET), v = [N.cyan, N.pink][i % 2]; if (y) for (let q = 0; q < 12; q++) { p(x - q, y - 3, q < 2 ? N.white : v, 1 - q / 12); if (q < 5) p(x - q, y - 4, q < 2 ? v : SK.indigo[7]); } } // lights that hurry through the streets
    }
    if (S(29)) {
      if (S(30)) for (let y = 58; y < LAKE - 5; y++) for (let i = -4; i <= 4; i++) at(MID, POUCH)(238 + i, y, Math.abs(i) < 2 ? N.white : N.amber, S(30) * (1 - Math.abs(i) / 5) * (0.75 + 0.25 * Math.sin((y / 8 - t * 3) * TAU))); // its light falls into the dish
      sun(at(FAR, POUCH), at(MID, POUCH), 238, 48, S(29), t, step >= 30, fire, soft); // the star over the sea
    }
    if (here.lake && S(30) < 1) [[228, 0, SK.rose], [249, 0.5, SK.teal]].forEach(([x0, shift, col], n) => { const x = Math.round(x0 + Math.sin((t + shift) * TAU) * 2), y = LAKE + Math.round(Math.sin((t * 2 + shift) * TAU) * 0.6 + S(30) * 14) + 1, q = (i, j, v, a) => at(STREET, POUCH)(x + i, y - j, v, a); // house boats
      for (let j = 0; j < 4; j++) for (let i = -8 + (3 - j); i <= 8 - (3 - j); i++) q(i, j, j === 3 ? WOOD[8] : WOOD[5 - (i > 2 ? 2 : 0)]); orb(q, 0, 4, 6, 6, col, 4, 3); eye(q, 2, 6, false, col[1]); eye(q, -3, 6, false, col[1]); for (let j = 4; j < 12; j++) q(-7, j, WOOD[6]); q(-7, 12, N.amber); q(-7, 11, N.white); glow(at(FAR, POUCH), x - 7, y - 12, 5, N.amber, 0.5); });
  } else if (part === 'top') {
    if (S(30)) { // the main power line over the sea and down the first bend
      const pts = wires(COLON).sea, slim = done(step, 34, 38) / 5, wet = at(slim < 1 ? FRONT : FAR, POUCH), dry = at(9, everywhere), p = (x, y, v, a) => (POUCH.has(Math.floor(x), Math.floor(y)) ? wet : dry)(x, y, v, a), upto = S(30) * 200; cable(p, pts, 2 - 0.9 * slim, upto); if (slim < 1) clamps(p, pts, 19, upto); // later it is thinner and runs behind the towers
      for (const [x, y, far] of pts) if (far < upto && turn(far / 26 - t * 2) < 0.34) { p(x, y, N.white); p(x, y + 0.7, GOLD[3]); }
    }
    if (here.lake * S(30)) { // a small submarine explores the glowing sea
      const a = t * TAU, x = Math.round(206 + Math.sin(a) * 26), y = Math.round(106 + Math.sin(a * 2) * 2), dir = Math.cos(a) < 0 ? -1 : 1, q = (i, j, v, m = here.lake * S(30)) => at(9, POUCH)(x + i * dir, y - j, v, m);
      for (let i = 10; i < 24; i++) for (let j = -(i - 9) * 0.3; j <= (i - 9) * 0.3; j++) q(i, j, hex('#ffe9a0'), 0.5 * (1 - (i - 9) / 15)); for (let j = -5; j <= 5; j++) for (let i = -10; i <= 10; i++) { const d = Math.hypot(Math.max(0, Math.abs(i) - 5), j); if (d <= 4) q(i, j, tone(SK.gold, 4.8 + j * 0.8 - (i % 5 === 0 ? 1 : 0), i, j)); else if (d < 5) q(i, j, SK.gold[0]); }
      for (const i of [-5, 0, 5]) eye(q, i, 0, false, SK.gold[1]); for (let j = 4; j < 9; j++) q(-1, j, SK.gold[6]); q(0, 8, N.cyan); q(-1, 8, SK.gold[8]); for (let j = -3; j <= 3; j++) q(-11, j * Math.cos(t * TAU * 6), SK.glass[7]);
    }
    for (const [i, u, inGut] of edge) if (inGut) { const l = lit[placeAt(COLON.S[i])]; if (l) c.data[i] = mix(c.data[i], u < 0.5 ? N.pink : N.cyan, (0.35 + 0.5 * here[placeAt(COLON.S[i])]) * l); } // light spills over the cut edge
  }
}
