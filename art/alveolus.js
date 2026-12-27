// The strongest view of the lungs: one alveolus with the capillary that runs around it, where oxygen crosses into the blood.
//
//   draw(level, { t }) -> Canvas, W x H, with its own background. level: 0 to 24. t: 0 to 1, one breath without a seam
//   parts()  where the things are that can be named: { id: [x, y] }.  crossing(level)  how many oxygen particles cross in one breath
//
// Real anatomy: the wall of the alveolus is one layer of very thin type I cells. Type II cells make surfactant, a film that keeps the sac from sticking shut. A macrophage
// cleans up dust. Oxygen passes the film, the type I cell, a shared membrane and the wall of the capillary, about half a thousandth of a millimeter in all. Red cells come
// in dark, in single file, and are bright red well before they leave. Carbon dioxide goes the other way.
import { Canvas, hex, mix, noise } from './pixel.js';
import { soft, turn } from './gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, oval, curve, field, clamp, lerp, TAU, WHITE, SEED, GUARD, SCAR } from './micro-kit.js';
import { W, H } from './airways.js';

export { W, H };
const AIR = shades('#0e0c1e', '#16182e', '#212840', '#303c56', '#42546e', '#5c7488'), CELL = shades('#4a1c30', '#84404e', '#b8686e', '#dc9490', '#f4c2b8', '#ffeae0'), GAP = shades('#241018', '#3e1e2a', '#5a303e', '#784654', '#98626c', '#b88688'), FILM = shades('#1c5a78', '#3494b8', '#6cc8e0', '#b0ecf6', '#f0ffff');
const DARK = shades('#1a0c2c', '#3a1c4c', '#5c2c62', '#7e4076', '#a45c8c', '#c888a8'), FRESH = shades('#3a040c', '#8a101c', '#d02430', '#f4503e', '#ff8e70', '#ffd4bc'), PLASMA = [shades('#1c1440', '#2e2460', '#443a80', '#5c549c', '#7c78b8'), shades('#4a101c', '#74202a', '#9c363c', '#c05450', '#dc8070')];
const OXY = shades('#0c4a7a', '#1c88c8', '#50c4f8', '#a8e8ff', '#ffffff'), WASTE = shades('#3a3448', '#645c78', '#948ca8', '#c4bcd0', '#f0ecf8'), TWO = shades('#4a3410', '#8a681c', '#c89c3c', '#ecc870', '#fcecb8', '#ffffff'), EAT = shades('#2c3a18', '#546c2c', '#84a04c', '#b4cc7c', '#e0f0b4');

const MID = [148, 122], BIG = 86, PIPE = 14; // the alveolus, and half the width of the capillary
const reach = (a) => BIG + 3.5 * Math.sin(2 * a + 0.8) + 2.5 * Math.sin(3 * a + 2); // it is not quite round
const at = (a, r) => [MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r];
const FROM = Math.PI * 1.06, TO = -Math.PI * 0.1; // the capillary runs from here, below the alveolus, to there
const LINE = curve([[-30, 60], [8, 84], ...Array.from({ length: 13 }, (_, i) => { const a = lerp(FROM - 0.14, TO + 0.14, i / 12); return at(a, reach(a) + PIPE + 9.5); }), [288, 78], [326, 46]]), PATH = field(LINE, W, H, PIPE + 6);
const DOOR = [-Math.PI * 0.64, -Math.PI * 0.36]; // the opening to the alveolar duct
const POLAR = (() => { const e = new Float32Array(W * H), a = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.atan2(y + 0.5 - MID[1], x + 0.5 - MID[0]), i = y * W + x; a[i] = v; e[i] = reach(v) - Math.hypot(x + 0.5 - MID[0], y + 0.5 - MID[1]); } return { e, a }; })(); // e: how far inside the alveolus
const NEXT = [[-14, 176, 66], [30, 292, 62], [148, 330, 78], [270, 288, 66], [316, 170, 58], [12, -8, 72], [286, -14, 78]]; // the alveoli next door

export const crossing = (level) => Math.round(lerp(10, 32, clamp(level / 24)));
const breath = (t) => (t < 0.44 ? smooth(t / 0.44) : 1 - smooth((t - 0.44) / 0.5));
const kept = new Map();
function still(level, scar = false, lesson = false) {
  const key = Math.round(clamp(level, 0, 24) * 10) + (scar ? 1000 : 0) + (lesson ? 2000 : 0); if (kept.has(key)) return kept.get(key);
  const u = (key % 1000) / 240, c = new Canvas(W, H), p = pen(c), ready = scar ? 1.5 : lesson ? 0.3 : lerp(0.72, 0.4, u); // the share of the way after which a red cell is full of oxygen
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = POLAR.e[i], a = POLAR.a[i], d = PATH.d[i], s = PATH.s[i], door = a > DOOR[0] && a < DOOR[1] && e < 14, side = Math.min(Math.abs(a - DOOR[0]), Math.abs(a - DOOR[1])) * (reach(a) - e); let v;
    if (!door && e < 4 && side < 5.5) v = side > 4.6 ? CELL[2] : tone(CELL, 9 - side * 0.7, x, y); // the way in from the duct
    else if (e > 0 || door) v = tone(AIR, 5 + (soft(x, y, 44, 161) - 0.5) * 3 - (y - MID[1]) / 70, x, y);
    else if (d < PIPE) v = tone(blend(PLASMA[0], PLASMA[1], smooth((s / LINE.len - 0.12) / ready)), 5.6 - (d / PIPE) ** 2 * 1.8 + (soft(x, y, 14, 162) - 0.5) * 1.6, x, y);
    else if (d < PIPE + 3.2) { v = tone(CELL, 7.4 - (d - PIPE) * 0.7, x, y); if (turn(s / 44) < 0.03) v = CELL[2]; } // the wall of the capillary
    else {
      let near = 1e9; for (const [X, Y, r] of NEXT) near = Math.min(near, Math.hypot(x - X, y - Y) - r); if (near < -4.4) v = tone(AIR, 3.4 + (soft(x, y, 40, 163) - 0.5) * 2.4, x, y); else if (near < 0) v = tone(CELL, 5.4 + near * 0.5, x, y); else v = tone(GAP, 5 + (soft(x + y * 0.4, y, 10, 164) - 0.5) * 3, x, y);
    }
    c.data[i] = v;
  }
  // elastic fibers in the wall pull the sac small again when you breathe out
  for (const [a0, a1, off] of [[-2.7, -2.1, 14], [-1.05, -0.42, 15], [-2.55, -2.05, 21]]) for (let a = a0; a < a1; a += 0.004) { const [x, y] = at(a, reach(a) + off + Math.sin(a * 21) * 1.6); if (PATH.d[Math.floor(y) * W + Math.floor(x)] > PIPE + 4) { p(x, y, hex('#e8cc9c'), 0.75); p(x, y + 1, GAP[2], 0.6); } }
  const made = { c, u, ready }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}
const TWOS = [-2.42, -0.5]; // where the type II cells sit
const FLAT = [0.35, 1.15, 1.95, 2.72]; // the cores of the type I cells

function redCell(p, x, y, a, k) { // a coin with a dip in the middle, squeezed a little by the narrow capillary
  const col = blend(DARK, FRESH, k); oval(p, x, y, 11, 8, a, (d, u, v, dx, dy) => (d > 0.9 ? col[1] : col[Math.round(clamp((d < 0.5 ? 4.6 : 7.6) - (dx * 0.5 + dy * 0.8) * 0.16, 2, 11))]));
}
const dot = (p, x, y, col, k = 1) => orb(p, x, y, 2.1, col, k);
export { POLAR, PATH, PIPE, TWOS, DOOR, MID, reach };
// Only for the lessons, both off by default. scar: scar tissue between the capillary and the alveolus makes the wall thick and stiff, as in fibrosis, so less oxygen gets across.
// lesson: the blood is full of oxygen after about a third of its way, as in the textbooks, and more gas is on its way
export function draw(level, { t = 0, scar = false, lesson = false } = {}) {
  const { c: base, u, ready } = still(level, scar, lesson), c = new Canvas(W, H); c.data.set(base.data); const p = pen(c), full = breath(t) * (scar ? 0.5 : 1), thick = lerp(6.4, 4.4, full) + (scar ? 8 : 0); // a deep breath stretches the wall thin
  for (let i = 0; i < W * H; i++) { // the wall: film, type I cells, shared membrane
    const e = POLAR.e[i], a = POLAR.a[i], x = i % W, y = (i / W) | 0; if (e > 9 || e < -7 || (a > DOOR[0] && a < DOOR[1])) continue; const inn = e + 6.4; // 0 at the capillary side
    let bump = 0; for (const f of FLAT) bump = Math.max(bump, 5.2 * Math.exp(-((((a - f) * BIG) / 9) ** 2))); const top = thick + bump, wave = 0.5 * Math.sin(a * 60 + t * TAU * 2);
    if (inn < 0) c.data[i] = CELL[11]; else if (scar && inn >= 1.2 && inn < 9.4) c.data[i] = tone(SCAR, 5.4 + Math.sin(a * 30 + inn * 1.7 + soft(x, y, 8, 166) * 7) * 1.9 + (soft(x, y, 4, 167) - 0.5) * 2, x, y); /* collagen */ else if (inn < top) c.data[i] = inn < 1.2 ? CELL[3] : tone(CELL, 6 + (inn / top) * 3 + (Math.floor((a + 4) * 7) % 5 === 0 && turn((a + 4) * 7) < 0.05 ? -3 : 0), x, y); else if (inn < top + 2.4 + wave) c.data[i] = tone(FILM, 7.4 + wave * 2, x, y); // the film
  }
  for (const f of FLAT) { const [x, y] = at(f, reach(f) - 1.4 - (thick - 5) * (scar ? 0.8 : 0.4)); oval(p, x, y, 7, 3.4, f + Math.PI / 2, (d, m, n, dx, dy) => (d > 0.84 ? SEED[2] : SEED[Math.round(clamp(6.6 - (dx + dy) * 0.3, 3, 10))])); }
  for (const [n, f] of TWOS.entries()) { // type II cells: round, full of small packets of surfactant
    const [x, y] = at(f, reach(f) - 6 - (scar ? 4 : 0)); oval(p, x, y, 15, 12, f + Math.PI / 2, (d, m, o, dx, dy) => (d > 0.92 ? TWO[1] : tone(TWO, 7 - (dx + dy) * 0.12, Math.floor(dx + 40), Math.floor(dy + 40)))); oval(p, x + Math.cos(f) * 3, y + Math.sin(f) * 3, 5.6, 5, 0, (d, m, o, dx, dy) => (d > 0.86 ? SEED[2] : SEED[Math.round(clamp(6.6 - (dx + dy) * 0.4, 3, 10))]));
    for (let j = 0; j < 5; j++) { const v = turn(t + j / 5 + n * 0.3), b = f + (j - 2) * 0.052, r = reach(b) - lerp(4, 17.5, v), [X, Y] = at(b, r); orb(p, X, Y, 2.5, FILM, clamp(v * 6) * clamp((1 - v) * 5)); } for (let j = -4; j <= 4; j++) { const [X, Y] = at(f + j * 0.027, reach(f) - 18.6 + Math.abs(j) * 0.9); p(X, Y, TWO[10]); }
  }
  const eat = 2.32 + 0.1 * Math.sin(t * TAU), [mx, my] = at(eat, reach(eat) - 18.5); for (let y = -14; y <= 14; y++) for (let x = -16; x <= 16; x++) { const a = Math.atan2(y, x), r = 10.4 + 1.5 * Math.sin(a * 5 + 1) + 1.2 * Math.sin(a * 3 + t * TAU), d = Math.hypot(x, y); if (d < r) p(mx + x, my + y, tone(EAT, 7 - (x + y) * 0.16 - (d > r - 1.1 ? 4 : 0), x + 40, y + 40)); } // the macrophage on patrol
  oval(p, mx - 2, my - 1, 4.4, 3.8, 0.4, (d, m, n, dx, dy) => (d > 0.84 ? SEED[2] : SEED[Math.round(clamp(6.6 - (dx + dy) * 0.4, 3, 10))])); for (const [x, y] of [[4, 3], [5, -3], [0, 6], [-5, 5], [6, 0]]) { p(mx + x, my + y, hex('#2c2418')); p(mx + x + 1, my + y, hex('#5a4a34')); } // with the dust it has eaten
  // red blood cells, one after another
  const cells = 9 + Math.round(4 * u); for (let j = 0; j < cells; j++) { const s = turn((j + t * 3) / cells), [x, y, dx, dy] = LINE.at(s * LINE.len); redCell(p, x, y, Math.atan2(dy, dx) + 1.15 + 0.2 * Math.sin(s * 19), smooth((s - 0.12) / ready)); }
  // oxygen: from the air into the blood. Carbon dioxide: out of the dark blood, into the air
  const many = Math.round((lesson ? 20 : crossing(level)) * (scar ? 0.5 : 1)); for (let j = 0; j < many; j++) { const v = turn(t + j * 0.618034), a = lerp(FROM - 0.2, TO + 0.25, 0.04 + (0.42 + 0.5 * u) * noise(j, 1, 165)), r1 = reach(a) + 20, k = smooth(v), x0 = MID[0] + (noise(j, 2, 165) - 0.5) * 50, y0 = 24 + noise(j, 3, 165) * 20, [x1, y1] = at(a, r1), bend = Math.sin(k * Math.PI) * 14 * (noise(j, 4, 165) - 0.5); dot(p, lerp(x0, x1, k) + bend, lerp(y0, y1, k), OXY, clamp(v * 8) * clamp((1 - v) * 9)); }
  for (let j = 0; j < Math.round(many * 0.6); j++) { const v = turn(t + j * 0.618034 + 0.5), a = lerp(FROM - 0.15, TO + 0.4, 0.06 + 0.55 * noise(j, 5, 165)), k = smooth(v), [x0, y0] = at(a, reach(a) + 18), x1 = MID[0] + (noise(j, 6, 165) - 0.5) * 44; dot(p, lerp(x0, x1, k), lerp(y0, 6, k), WASTE, clamp(v * 8) * clamp((1 - v) * 9)); }
  return c;
}
export function parts() {
  const of = (a, off) => at(a, reach(a) + off); return { oxygen: [MID[0], 96], one: of(FLAT[1], -2), two: of(TWOS[0], -6), film: of(0.75, -8.5), eater: of(2.32, -18.5), dark: LINE.at(LINE.len * 0.13).slice(0, 2), bright: LINE.at(LINE.len * 0.86).slice(0, 2), fibers: of(-0.72, 15) };
}
