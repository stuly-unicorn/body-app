// Level 3: air and blood have to meet. Two alveoli from different places in the lung, each with its own airway and its own vessel. The blood of both mixes on the right.
//
//   draw({ sec, block, pick }) -> Canvas, W x H.   block: null, 'air' (mucus plugs the upper airway) or 'blood' (a clot plugs the vessel to the upper alveolus)
//   hit(x, y, block) -> the id of the part there, or null.   parts: { id: [x, y] }
//   flow(block)  for the upper and the lower alveolus: how many red cells are under way, how wide the arteriole is, and how full of oxygen the blood leaves (0 to 1). mixed: the blood of both
//
// Real anatomy: airway with a ciliated lining and smooth muscle, arteriole with smooth muscle, one layer of thin type I cells, type II cells that make surfactant, and a
// capillary along one side. When the air fails, the arteriole narrows by itself (hypoxic vasoconstriction). Not to scale, and two alveoli stand for whole regions of the lung.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, oval, curve, field, clamp, lerp, TAU, SEED } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const W = 296, H = 304;
const MID = [148, 84], BIG = 42, CAP = 7.5, GAP = 5, TRUNK = 11, BREATH = 5; // the lower half is the mirror image of the upper one, around y = 152
const AIR = shades('#0e0c1e', '#16182e', '#212840', '#303c56', '#42546e', '#5c7488'), STALE = shades('#120e1a', '#1e1a2a', '#2c2838', '#3c3848', '#504c5c'), CELL = shades('#4a1c30', '#84404e', '#b8686e', '#dc9490', '#f4c2b8', '#ffeae0'), TISSUE = shades('#241018', '#3e1e2a', '#5a303e', '#784654', '#98626c', '#b88688');
const FILM = shades('#1c5a78', '#3494b8', '#6cc8e0', '#b0ecf6', '#f0ffff'), LINING = shades('#4a1a2c', '#8a3c4c', '#c06c74', '#e49c98', '#f8c8bc', '#fff0e8'), MUSCLE = shades('#3c0c18', '#702030', '#a03c44', '#c4605c', '#e08c80', '#f8c0b0'), SLIME = shades('#1c4a5a', '#3a8494', '#6cc0c8', '#a8e6e6', '#e4ffff');
const DARK = shades('#1a0c2c', '#3a1c4c', '#5c2c62', '#7e4076', '#a45c8c', '#c888a8'), FRESH = shades('#3a040c', '#8a101c', '#d02430', '#f4503e', '#ff8e70', '#ffd4bc'), PLASMA = [shades('#1c1440', '#2e2460', '#443a80', '#5c549c', '#7c78b8'), shades('#4a101c', '#74202a', '#9c363c', '#c05450', '#dc8070')], EMPTY = shades('#2c2430', '#443a48', '#625664', '#847682', '#a89aa4');
const OXY = shades('#0c4a7a', '#1c88c8', '#50c4f8', '#a8e8ff', '#ffffff'), WASTE = shades('#3a3448', '#645c78', '#948ca8', '#c4bcd0', '#f0ecf8'), TWO = shades('#4a3410', '#8a681c', '#c89c3c', '#ecc870', '#fcecb8', '#ffffff'), CLOT = shades('#24040a', '#4c0c14', '#7a1a20', '#a43a34', '#d88870');

export const flow = (block) => ({ null: { up: { cells: 8, bore: 7, oxygen: 1 }, low: { cells: 8, bore: 7, oxygen: 1 }, mixed: 1 }, air: { up: { cells: 3, bore: 3.4, oxygen: 0.06 }, low: { cells: 11, bore: 8, oxygen: 1 }, mixed: 0.62 }, blood: { up: { cells: 0, bore: 7, oxygen: 0 }, low: { cells: 13, bore: 8, oxygen: 1 }, mixed: 0.94 } })[block];

const reach = (a) => BIG + 1.6 * Math.sin(2 * a + 0.8) + 1.2 * Math.sin(3 * a + 2), at = (a, r) => [MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r], A0 = 2.72, A1 = 0.42;
const LINE = curve([[-24, 152], [6, 152], [32, 151], [56, 141], [76, 122], ...Array.from({ length: 11 }, (_, i) => { const a = lerp(A0, A1, i / 10); return at(a, reach(a) + GAP + CAP + 1); }), [220, 122], [240, 141], [264, 151], [290, 152], [320, 152]]);
const F = field(LINE, W, H, 22), near = (x, y) => { let least = 1e9, s = 0; for (let l = 0; l <= LINE.len; l++) { const [X, Y] = LINE.at(l), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; s = l; } } return s; };
const FORK = near(44, 147), IN = near(...at(A0, BIG + 13)), OUT = near(...at(A1, BIG + 13)), JOIN = near(252, 147), PLUG = lerp(FORK, IN, 0.52);
const bore = (s, unit) => { const art = smooth((s - FORK + 12) / 16), cap = smooth((s - IN + 12) / 14), out = smooth((s - OUT) / 20), end = smooth((s - JOIN + 8) / 18); return lerp(lerp(lerp(lerp(TRUNK, unit.bore, art), unit.cells ? CAP : 5, cap), unit.cells ? CAP + 0.6 : 5, out), TRUNK, end); };
const muscle = (s) => clamp((s - FORK + 6) / 10) * clamp((IN - 4 - s) / 10); // where the wall of the vessel is an arteriole
const pipeX = (y) => 148 + (42 - y) * 0.16, GATE = 13, LIN = 5, MUS = 6, FLAT = [0.72, 1.6, 2.5], TWOS = [-0.42, -2.62]; // the airway above the alveolus; cores of the type I cells; type II cells
const NEXT = [[20, 74, 44], [276, 74, 44], [62, -4, 34], [236, -4, 34]]; // alveoli next door
const POLAR = (() => { const e = new Float32Array(W * 152), a = new Float32Array(W * 152); for (let y = 0; y < 152; y++) for (let x = 0; x < W; x++) { const i = y * W + x, v = Math.atan2(y + 0.5 - MID[1], x + 0.5 - MID[0]); a[i] = v; e[i] = reach(v) - Math.hypot(x + 0.5 - MID[0], y + 0.5 - MID[1]); } return { e, a }; })();
const inPipe = (x, y) => (y < MID[1] - 30 ? Math.abs(x + 0.5 - pipeX(y)) - GATE : 99);

const oxygenAt = (s, unit, mixed) => (s > JOIN - 10 ? lerp(unit.cells ? unit.oxygen : mixed, mixed, smooth((s - JOIN + 10) / 26)) : unit.oxygen * smooth((s - IN) / ((OUT - IN) * 0.34)));
const kept = new Map();
function still(block) {
  if (kept.has(block)) return kept.get(block); const c = new Canvas(W, H), q = flow(block), steps = 24, BLOOD = Array.from({ length: steps + 1 }, (_, i) => blend(PLASMA[0], PLASMA[1], i / steps));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const low = y > 151, m = low ? 303 - y : y, i = m * W + x, unit = low ? q.low : q.up, stale = !low && block === 'air', e = POLAR.e[i], d = F.d[i], s = F.s[i], w = inPipe(x, m), r = d < 99 ? bore(s, unit) : 0, o = d - r, sq = !low && block === 'air' ? 5 * smooth(1 - Math.abs(m - 18) / 26) : 0, ww = w + sq; let v;
    if (e > 0 || ww < 0) v = tone(stale ? STALE : AIR, 5 + (soft(x, y, 34, 261) - 0.5) * 3 - (y - (low ? 220 : 84)) / 50, x, y);
    else if (e > -GAP - 2 && !(w < 0)) v = CELL[6]; // the thin wall is drawn new for every frame
    else if (w < LIN + MUS + 1.4 && m < MID[1] - 34) { // the airway: tall cells with cilia, then smooth muscle
      const side = x < pipeX(m) ? 1 : -1; if (ww < LIN) { const f = turn(m / 4.4), h = ww / LIN; v = Math.hypot((f - 0.5) * 4.4, (h - 0.66) * LIN) < 1.2 ? SEED[7] : Math.min(f, 1 - f) * 4.4 < 0.5 ? LINING[4] : noise(Math.floor(m / 4.4), side + 2, 262) < 0.2 && h < 0.6 ? SLIME[7] : tone(LINING, 9.4 - h * 3.4 + side * 0.5, x, y); }
      else if (w < LIN + MUS) v = tone(MUSCLE, 7 + Math.sin(m * 0.95 + ww * 1.2 * side) * 1.7 + side * 0.7, x, y); else v = TISSUE[2]; }
    else if (o < 0) v = !unit.cells && s > PLUG ? tone(s > JOIN - 10 ? BLOOD[Math.round(steps * q.mixed)] : EMPTY, 6 - (d / r) ** 2 * 2 + (soft(x, y, 8, 263) - 0.5) * 2, x, y) : tone(BLOOD[Math.round(steps * oxygenAt(s, unit, q.mixed))], 5.8 - (d / r) ** 2 * 1.9 + (soft(x, y, 13, 264) - 0.5) * 1.6, x, y);
    else if (d < 99 && o < 2.4 + muscle(s) * (4 + (7 - Math.min(7, unit.bore)) * 0.75)) { const mus = muscle(s); if (o < 2.2) v = turn(s / 26) < 0.05 ? CELL[2] : tone(CELL, 8.6 - o, x, y); else v = mus > 0.05 ? tone(MUSCLE, (turn(s / 5.2) < 0.2 ? 3 : 8) + (F.e[i] < 0 ? 0.8 : -0.8) * (low ? -1 : 1) - (o - 2) * 0.3, x, y) : CELL[3]; } // rings of smooth muscle around the arteriole
    else { let n = 1e9; for (const [X, Y, R] of NEXT) n = Math.min(n, Math.hypot(x - X, m - Y) - R - 2 * Math.sin(Math.atan2(m - Y, x - X) * 3 + X)); v = n < -4 ? tone(AIR, 3.4 + (soft(x, y, 30, 265) - 0.5) * 2.4, x, y) : n < 0 ? tone(CELL, 5.2 + n * 0.5, x, y) : tone(TISSUE, 5 + (soft(x + y * 0.4, y, 10, 266) - 0.5) * 3.2 + (Math.sin((x + 2 * y) * 0.5 + soft(x, y, 14, 267) * 9) > 0.93 ? 1.6 : 0), x, y); }
    c.data[y * W + x] = v;
  }
  const p = pen(c); // the cores of the vessel wall cells
  for (const s of [IN + 20, IN + 62, IN + 104, OUT + 22]) for (const low of [false, true]) { const [x, y, dx, dy] = LINE.at(s), o = -(bore(s, low ? q.low : q.up) + 1.4), X = x + dy * o, Y = y - dx * o; oval(p, X, low ? 304 - Y : Y, 4.4, 1.7, Math.atan2(dy, dx) * (low ? -1 : 1), (k) => (k > 0.8 ? SEED[2] : SEED[7])); }
  if (block === 'air') for (let y = 0; y < 44; y++) for (let x = 120; x < 180; x++) { const sq = 5 * smooth(1 - Math.abs(y - 18) / 26), w = inPipe(x, y) + sq, k = Math.abs(y - 20) - 13 + 2.4 * Math.sin(x * 0.45); if (w < 0.6 && k < 0) p(x, y, k > -1.2 ? SLIME[3] : tone(SLIME, 7 + (soft(x, y, 5, 268) - 0.5) * 6 - (x - 148) * 0.09, x, y)); } // the plug of mucus
  if (block === 'blood') { for (let s = PLUG - 9; s < PLUG + 11; s += 0.5) { const [x, y, dx, dy] = LINE.at(s), r = bore(s, q.up) * Math.sqrt(clamp(1 - ((s - PLUG - 1) / 11) ** 2) * 0.6 + 0.4); for (let o = -r; o <= r; o += 0.5) { const X = Math.floor(x - dy * o), Y = Math.floor(y + dx * o); p(X, Y, Math.sin(X * 0.9 + Y * 0.5 + soft(X, Y, 5, 269) * 8) > 0.72 ? CLOT[9] : tone(CLOT, 6 - (o / r) * 2 + (soft(X, Y, 4, 270) - 0.5) * 4, X, Y)); } } } // the clot: red cells held in threads of fibrin
  kept.set(block, c); return c;
}

function where(x, y, block) {
  x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return null; const low = y > 151, m = low ? 303 - y : y, i = m * W + x, unit = flow(block)[low ? 'low' : 'up'], e = POLAR.e[i], a = POLAR.a[i], d = F.d[i], s = F.s[i], w = inPipe(x, m);
  if (TWOS.some((f) => { const [X, Y] = at(f, reach(f) - 5); return Math.hypot(X - x, Y - m) < 12; })) return 'two';
  if (m < MID[1] - 40 && w < LIN + MUS + 1.4) return 'airway'; if (e > 9) return 'air'; if (e > 5) return 'film'; if (e > -GAP - 2) return a > -0.2 || a < -2.9 ? 'wall' : null;
  if (d < bore(s, unit) + 2.4 + muscle(s) * 5) return s > JOIN - 6 ? 'vein' : s < FORK - 8 ? 'artery' : s < IN - 2 ? 'arteriole' : 'cells'; return null;
}
const dim = dimmer(W, H, (x, y, block) => { const id = where(x, y, block); return id === 'film' ? 'two' : id; }), find = around(where, 8);
export const hit = (x, y, block = null) => { const id = find(x, y, block); return id === 'film' ? 'two' : id; };
const breath = (t) => (t < 0.44 ? smooth(t / 0.44) : 1 - smooth((t - 0.44) / 0.5));

export function draw({ sec = 0, block = null, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(block).data); const p = pen(c), q = flow(block), t = turn(sec / BREATH);
  for (const low of [false, true]) {
    const stuck = !low && block === 'air', noBlood = !low && block === 'blood', unit = low ? q.low : q.up, fy = (y) => (low ? 304 - y : y), full = stuck ? 0 : breath(t), thick = lerp(5.4, 4, full);
    for (let m = 34; m < 134; m++) for (let x = 98; x < 200; x++) { // the wall: shared membrane, type I cells, surfactant
      const i = m * W + x, e = POLAR.e[i], a = POLAR.a[i]; if (e > 8 || e < -GAP - 2 || inPipe(x, m) < 0) continue; const y = low ? 303 - m : m, inn = e + GAP; let bump = 0; for (const f of FLAT) { const g = Math.atan2(Math.sin(a - f), Math.cos(a - f)); bump = Math.max(bump, 3 * Math.exp(-(((g * BIG) / 6) ** 2))); } const top = thick + bump;
      if (inPipe(x, m) < LIN && m < 48) continue; c.data[y * W + x] = inn < 0 ? CELL[11] : inn < 1.1 ? CELL[3] : inn < top ? tone(CELL, 6 + (inn / top) * 3, x, y) : inn < top + 2 ? tone(FILM, 7.4 + Math.sin(a * 34 + t * TAU * 2), x, y) : c.data[y * W + x];
    }
    for (const f of FLAT) { const [x, y] = at(f, reach(f) + GAP - thick * 0.5 - 2.4); oval(p, x, fy(y), 4.6, 2.2, (f + Math.PI / 2) * (low ? -1 : 1), (d, m, n, dx, dy) => (d > 0.8 ? SEED[2] : SEED[Math.round(clamp(6.6 - (dx + dy) * 0.4, 3, 10))])); }
    for (const [n, f] of TWOS.entries()) { // type II cells with their packets of surfactant
      const [x, y] = at(f, reach(f) - 2.6), Y = fy(y); oval(p, x, Y, 9.4, 7.8, (f + Math.PI / 2) * (low ? -1 : 1), (d, m, o, dx, dy) => (d > 0.88 ? TWO[1] : tone(TWO, 7 - (dx + dy) * 0.2, Math.floor(dx + 40), Math.floor(dy + 40)))); oval(p, x + Math.cos(f) * 2.4, Y + Math.sin(f) * 2.4 * (low ? -1 : 1), 3.6, 3.2, 0, (d, m, o, dx, dy) => (d > 0.82 ? SEED[2] : SEED[Math.round(clamp(6.6 - (dx + dy) * 0.5, 3, 10))]));
      for (let j = 0; j < 4; j++) { const v = turn(t + j / 4 + n * 0.3), b = f + (j - 1.5) * 0.075, [X, Z] = at(b, reach(b) - lerp(2, 11, v)); orb(p, X, fy(Z), 1.7, FILM, clamp(v * 6) * clamp((1 - v) * 5)); }
    }
    for (let m = 0; m < 40; m++) for (const side of [-1, 1]) { const sq = stuck ? 5 * smooth(1 - Math.abs(m - 18) / 26) : 0; if (stuck && Math.abs(m - 20) < 13) continue; for (let o = 0; o < 2.6 + 0.6 * Math.sin(m * 0.5 - t * TAU * 5); o++) if ((m + (o >> 1)) % 2 === 0) p(pipeX(m) + side * (GATE - sq - o - 0.6), fy(m), LINING[9], 0.7); } // cilia
    // red cells: dark on the left, bright once they have passed the air
    const n = unit.cells; for (let j = 0; j < n; j++) { const s = turn((j + (low ? 0.5 : 0)) / n + (sec * 17) / LINE.len) * LINE.len, [x, y, dx, dy] = LINE.at(s), r = bore(s, unit), off = r > 9 ? -(r - 8.6) * 1.5 : 0, ry = Math.min(4.7, r - 0.7), rx = Math.min(8, 32 / ry), col = blend(DARK, FRESH, oxygenAt(s, unit, q.mixed)); oval(p, x, fy(y + off), rx, ry, Math.atan2(dy, dx) * (low ? -1 : 1), (d, u, v, ox, oy) => (d > 0.86 ? col[1] : col[Math.round(clamp((d < 0.5 ? 4.6 : 7.8) - (ox * 0.5 + oy * 0.8) * 0.24, 2, 11))])); }
    // oxygen goes in and carbon dioxide goes out
    const many = stuck ? 0 : 9; for (let j = 0; j < many; j++) { const u = turn(t + j * 0.618034), y0 = -4, x0 = pipeX(0) + (noise(j, 2, 271) - 0.5) * 14, k = smooth(u), gate = 40; let X, Y; const a = lerp(2.7, 1.5, noise(j, 1, 271)), [x1, y1] = noBlood ? [MID[0] + (noise(j, 5, 271) - 0.5) * 50, MID[1] + (noise(j, 6, 271) - 0.3) * 34] : at(a, reach(a) + GAP + CAP - 1); const z = noBlood ? smooth(1 - Math.abs(u * 2 - 1)) : k; if (z < 0.4) { X = lerp(x0, 148 + (noise(j, 2, 271) - 0.5) * 14, z / 0.4); Y = lerp(y0, gate, z / 0.4); } else { X = lerp(148 + (noise(j, 2, 271) - 0.5) * 14, x1, (z - 0.4) / 0.6); Y = lerp(gate, y1, (z - 0.4) / 0.6); } orb(p, X, fy(Y), 1.9, OXY, clamp(u * 8) * clamp((1 - u) * 9)); }
    for (let j = 0; j < (stuck ? 7 : noBlood ? 0 : 6); j++) { const u = turn(t + j * 0.618034 + 0.5), a = lerp(2.6, 0.9, noise(j, 3, 272)), [x0, y0] = at(a, reach(a) + GAP + 5); if (stuck) { const g = j * 2.4, R = 9 + 3.4 * j; orb(p, MID[0] + Math.cos(g + 0.2 * Math.sin(t * TAU)) * R, MID[1] + 4 + Math.sin(g + 0.2 * Math.sin(t * TAU)) * R * 0.8, 1.9, WASTE); continue; } const k = smooth(u), x1 = pipeX(0) + (noise(j, 4, 272) - 0.5) * 16, z = clamp(k / 0.6), z2 = clamp((k - 0.6) / 0.4); orb(p, lerp(lerp(x0, 148 + (noise(j, 4, 272) - 0.5) * 16, z), x1, z2), fy(lerp(lerp(y0, 40, z), -4, z2)), 1.9, WASTE, clamp(u * 8) * clamp((1 - u) * 9)); }
  }
  return dim(c, pick, block);
}
const two = at(TWOS[0], reach(TWOS[0]) - 5), of = (s, low) => { const [x, y] = LINE.at(s); return [x, low ? 304 - y : y]; };
export const parts = { airway: [pipeX(20) + 1, 20], air: [148, 84], two: [two[0], 304 - two[1]], wall: [at(1.3, BIG + 1)[0], 304 - at(1.3, BIG + 1)[1]], artery: [12, 152], arteriole: of(PLUG), cells: of((IN + OUT) / 2 + 26), vein: [280, 152] };
