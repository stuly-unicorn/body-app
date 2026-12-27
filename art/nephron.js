// The first microscope view of the kidneys: one nephron, the unit that filters the blood, cut open along its whole length.
//
//   draw(level, { t }) -> Canvas, W x H, with its own background. level: -12 (worst) to 0 (healthy) to 24 (best), as in art/fine/kidneys.js. t: 0 to 1, one loop without a seam
//   parts()  where the things are that can be named: { id: [x, y] }
//   back(level), pumps(level)  the share of the sodium that is taken back, in percent, and how many sodium pumps are drawn
//
// Real anatomy: blood enters the glomerulus through the afferent arteriole and leaves through the efferent one. What is filtered falls into Bowman's capsule and runs through
// the proximal convoluted tubule (brush border), the thin loop of Henle, the thick ascending limb and the distal convoluted tubule, which touches its own glomerulus
// (macula densa), into the collecting duct. A healthy nephron takes back about 65% of the sodium in the proximal tubule, 25% in the ascending limb and most of the rest later.
import { Canvas, hex, mix, noise } from './pixel.js';
import { soft, turn } from './gut-kit.js';
import { N, shades, smooth, blend, tone, pen, orb, oval, disc, curve, field, sugar, clamp, lerp, TAU, WHITE, RED, BLUE, SEED, GUARD, SCAR, NA } from './micro-kit.js';

export const W = 296, H = 304;
const G = [80, 102], RC = 43, POLE = [80, 145], EXIT = [117, 82]; // the glomerulus, its capsule, the side where the vessels come in, and where the filtrate leaves
const PROX = shades('#4a1a1c', '#8a3c30', '#c46c4c', '#ec9c70', '#ffc89c', '#fff0d8'), THIN = shades('#5a3a40', '#96686a', '#c89a92', '#ecc8b8', '#fff0e4'), THICK = shades('#3c1838', '#703460', '#a45c88', '#d08cb0', '#f0c0d4', '#fff0f6'), DIST = shades('#1c2850', '#3c5490', '#6c88c4', '#a0b8e8', '#d4e2fc', '#ffffff'), DUCT = shades('#123c40', '#2a6c6c', '#509c94', '#88c8ba', '#c4ecdc', '#f4fff8');
const SORE = shades('#400808', '#8a1c14', '#cc4422', '#f07838', '#ffb068', '#ffe4b8'), GONE = shades('#1e181c', '#40343a', '#665459', '#8c787a', '#b09c9a', '#d8c8c2'), WATER = shades('#3a3410', '#645a1c', '#90842c', '#bcb04c', '#e4dc84', '#fffccc'), PURE = shades('#1c3c4c', '#346c80', '#5ca4b4', '#98d8dc', '#d8fcf8', '#ffffff'), MURK = shades('#2a1408', '#4c2810', '#74441c', '#9c662c', '#c09050', '#e0c088');
const CORTEX = shades('#1c0a12', '#34141e', '#50222c', '#6e343a', '#8e4c4c'), MEDULLA = shades('#1a0818', '#321230', '#4c2046', '#68325c', '#864a74'), POD = shades('#3a1450', '#6c3090', '#a058c4', '#d090e8', '#f4d4ff'), POWER = hex('#ff9a48'), STEEL = shades('#1c222c', '#4c5866', '#8492a2', '#b8c4d0', '#e4ecf2', '#ffffff'), WASTE = shades('#3a3a0c', '#70701c', '#a8a434', '#dcd868', '#fcfab8');

// ---- the tubes, in the order of the flow ------------------------------------------------------------------------------------------------
const TUBES = [
  { id: 'proximal', col: PROX, R: 12, r: 5, pts: [EXIT, [132, 68], [140, 46], [158, 30], [178, 38], [180, 60], [164, 78], [162, 100], [184, 108], [204, 94], [206, 70], [208, 44], [228, 28], [250, 36], [254, 60], [238, 78], [236, 100], [246, 120], [230, 136], [206, 134], [188, 144], [182, 164], [182, 178]] },
  { id: 'thin', col: THIN, R: 5.4, r: 3.4, pts: [[182, 176], [182, 210], [181, 250], [176, 272], [163, 281], [150, 272], [146, 254], [146, 228]] },
  { id: 'thick', col: THICK, R: 9.6, r: 4, pts: [[146, 230], [146, 200], [143, 178], [130, 164], [110, 160], [92, 157], [82, 156]] },
  { id: 'distal', col: DIST, R: 9.6, r: 4.6, pts: [[84, 156], [68, 160], [58, 173], [68, 188], [90, 186], [110, 184], [120, 198], [110, 213], [90, 212], [70, 212], [52, 222], [37, 234]] },
  { id: 'duct', col: DUCT, R: 13, r: 6.8, pts: [[-16, 172], [6, 174], [24, 184], [29, 210], [32, 250], [36, 312]] },
].map((q) => { const line = curve(q.pts); const f = field(line, W, H, q.R + 2), ends = [[line.at(0), 1], [line.at(line.len), -1]];
  for (let i = 0; i < f.d.length; i++) if (f.d[i] < 1e8) for (const [[x, y, dx, dy], way] of ends) if (Math.hypot(i % W - x, ((i / W) | 0) - y) < q.R + 3 && Math.abs(f.s[i] - (way > 0 ? 0 : line.len)) < 1 && ((i % W + 0.5 - x) * dx + (((i / W) | 0) + 0.5 - y) * dy) * way < -0.6) f.d[i] = 1e9; // cut straight, so one part opens into the next
  return { ...q, line, f }; });
const VESSELS = [
  { id: 'afferent', col: RED, r: 5.4, pts: [[-6, 158], [10, 152], [40, 150], [60, 150], [74, 146], [76, 138]] }, { id: 'efferent', col: blend(RED, BLUE, 0.3), r: 3.8, pts: [[85, 138], [90, 145], [106, 146], [124, 140], [140, 122], [146, 100], [146, 84], [156, 58], [170, 52], [190, 26], [220, 14], [262, 18], [272, 50], [266, 90], [264, 130], [256, 150]] },
  { id: 'down', col: blend(RED, BLUE, 0.2), r: 3.2, pts: [[124, 140], [150, 146], [164, 164], [165, 200], [164, 244], [168, 270], [186, 290], [204, 293], [215, 284]] }, { id: 'recta', col: blend(RED, BLUE, 0.35), r: 3.6, pts: [[190, 122], [206, 152], [204, 200], [204, 262], [214, 284], [228, 270], [230, 220], [232, 176], [256, 150]] },
  { id: 'vein', col: BLUE, r: 5.6, pts: [[256, 148], [274, 158], [300, 164]] }, { id: 'near', col: blend(RED, BLUE, 0.35), r: 3, pts: [[100, 146], [122, 176], [98, 199], [54, 198], [50, 176]] },
].map((q) => ({ ...q, line: curve(q.pts) }));
const NET = [ // fine capillaries around the tubes. The better the kidneys do, the more of them there are
  [[146, 100], [152, 120], [176, 124], [190, 122]], [[146, 84], [172, 92], [194, 80], [194, 46], [190, 26]], [[222, 124], [224, 100], [222, 60], [232, 44]], [[164, 200], [156, 214], [164, 232]], [[204, 200], [194, 214], [194, 246], [204, 262]], [[122, 176], [134, 200], [134, 230], [128, 252], [146, 272]], [[230, 220], [248, 212], [256, 176], [256, 150]], [[50, 176], [48, 200], [78, 200], [98, 199]], [[164, 184], [174, 190], [196, 186], [205, 170]], [[204, 240], [216, 248], [229, 240]], [[134, 230], [112, 238], [84, 230], [62, 234], [54, 250]],
].map((pts) => curve(pts));
const WAY = (() => { let from = 0; return TUBES.map((q) => { const start = q.id === 'duct' ? 103 : 0, a = from; from += q.line.len - start; return { ...q, a, start }; }); })(), ALL = WAY.at(-1).a + WAY.at(-1).line.len - 103;
const along = (s) => { const q = WAY.findLast((w) => s >= w.a) ?? WAY[0]; return [...q.line.at(s - q.a + q.start), q]; };
const span = (id) => { const i = WAY.findIndex((w) => w.id === id); return [WAY[i].a, i + 1 < WAY.length ? WAY[i + 1].a : ALL]; };

// The coils of the glomerulus: loops that leave the pole and come back to it.
const LOOPS = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.62, far = 32 + 3 * noise(i, 1, 81), wide = 0.34, at = (d, o) => [G[0] + Math.cos(a + o) * d, G[1] + 2 + Math.sin(a + o) * d]; return curve([[76, 138], [78, 126], at(13, -wide * 1.6), at(far * 0.8, -wide), at(far, -0.12), at(far, 0.14), at(far * 0.78, wide), at(12, wide * 1.6), [82, 126], [85, 138]]); });
const look = (level) => { const h = clamp(-level / 12), u = clamp(level / 24); return { h, u, sore: smooth(h / 0.45) * (1 - smooth((h - 0.5) / 0.5)), dead: smooth((h - 0.35) / 0.65) }; };
export const pumps = (level) => (level < 0 ? Math.round(lerp(20, 3, clamp(-level / 12))) : Math.round(lerp(20, 40, clamp(level / 24))));
export const back = (level) => (level < 0 ? Math.round(lerp(99, 80, clamp(-level / 12))) : 99);
const PUMPS = (() => { // silver pistons in the wall. The thin limb has none, as in a real nephron. Each one needs free room outside
  const all = []; for (const [id, k] of [['proximal', 0.6], ['thick', 0.2], ['distal', 0.2]]) { const [a, b] = span(id), own = TUBES.find((q) => q.id === id), list = [];
    for (let s = a + 9; s < b - 8; s += 1.5) for (const side of [1, -1]) { const [x, y, dx, dy] = along(s), nx = -dy * side, ny = dx * side, free = [own.R + 3, own.R + 8].every((o) => { const X = x + nx * o, Y = y + ny * o; return X > 9 && X < 287 && Y > 4 && Y < 298 && Math.hypot(X - G[0], Y - G[1]) > RC + 4 && TUBES.every((q) => q.f.d[Math.floor(Y) * W + Math.floor(X)] > q.R + (q === own ? 1.6 : 2)); }); if (free) list.push({ x, y, nx, ny, r: own.r, R: own.R, order: noise(Math.round(s * 2), side + 2, 82) }); }
    const kept = []; for (const q of list.sort((m, n) => m.order - n.order)) if (kept.every((m) => Math.hypot(m.x + m.nx * m.R - q.x - q.nx * q.R, m.y + m.ny * m.R - q.y - q.ny * q.R) > 11.5)) kept.push(q); kept.slice(0, Math.round(40 * k)).forEach((q, i) => all.push({ ...q, rank: (i + 0.5) / k })); }
  return all.sort((m, n) => m.rank - n.rank).map((q, i) => ({ ...q, off: noise(i, 5, 82) }));
})();

// ---- all that stands still --------------------------------------------------------------------------------------------------------------
const kept = new Map();
function still(level) {
  const key = Math.round(clamp(level, -12, 24) * 20); if (kept.has(key)) return kept.get(key);
  const m = look(key / 20), { h, u, sore, dead } = m, c = new Canvas(W, H), p = pen(c), hurt = (list) => blend(blend(list, SORE, sore * 0.62), GONE, dead * 0.86), wets = Array.from({ length: 11 }, (_, i) => blend(blend(blend(WATER, PURE, 0.35), WATER, i / 10).map((v, n) => mix(v, PURE[n], clamp(u * 3) * (0.62 - 0.4 * i / 10))), MURK, clamp(h * 1.6))), wet = wets[0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // the tissue around it: the cortex above, the salty medulla below, soft and quiet, so the tubes stand out
    const low = smooth((y + (soft(x, 3, 40, 83) - 0.5) * 16 - 176) / 50); let v = tone(blend(CORTEX, MEDULLA, low), 4 + (soft(x, y, 62, 84) - 0.5) * 3.4 + (soft(x + y, y, 20, 85) - 0.5) * 0.9, x, y);
    if (sore) v = mix(v, SORE[3], 0.2 * sore * soft(x, y, 40, 89)); if (dead) v = mix(v, tone(SCAR, 3.2 + (soft(x + y * 0.6, y * 0.5, 14, 90) - 0.5) * 2.4, x, y), 0.42 * smooth((dead * 1.2 - soft(x, y, 44, 91)) * 2)); // pale scar tissue
    c.data[y * W + x] = v;
  }
  NET.forEach((l, i) => { if ((i < 4 && dead < 0.3) || u * 11.5 + 4 > i + 0.5 && u > 0) stripe(p, l, 1.7 + 0.5 * u, blend(RED, BLUE, 0.3)); });
  for (const v of VESSELS) stripe(p, v.line, v.r * (1 - 0.35 * dead) * (1 + 0.14 * u), blend(v.col, GONE, dead * 0.55));
  // the tubes: one layer of cells around an open middle. The cells differ, as they do in a real nephron
  for (const q of TUBES.toSorted((a, b) => (b.id === 'duct') - (a.id === 'duct') || (b.id === 'thin') - (a.id === 'thin'))) {
    const way = WAY.find((w) => w.id === q.id), wetAt = (s) => wets[Math.round(clamp((way.a + s - way.start) / ALL) * 10)], col = hurt(q.col), wall = q.R - q.r, open = q.r * (1 + 0.35 * dead - 0.3 * sore), size = q.id === 'thin' ? 15 : q.id === 'proximal' ? 9 : 8;
    for (let i = 0; i < q.f.d.length; i++) { const d = q.f.d[i]; if (d > q.R + 1) continue; const x = i % W, y = (i / W) | 0, s = q.f.s[i], e = q.f.e[i], k = Math.floor(s / size + (e > 0 ? 0.5 : 0)), f = turn(s / size + (e > 0 ? 0.5 : 0)), lost = noise(k, e + 3, 92 + q.id.length) < dead * 0.4; if (d > q.R) { p(x, y, col[0], 0.75); continue; }
      if (d < open) { p(x, y, tone(wetAt(s), 6.4 - d * 0.35 + (soft(x, y, 6, 93) - 0.5) * 2, x, y)); continue; }
      const b = (d - open) / (q.R - open); let v = tone(col, 7.8 - b * 2.2 + (e < 0 ? 0.8 : -0.6) + (noise(k, e, 94) - 0.5) * 1.3 + (soft(x, y, 3, 95) - 0.5) * 1.5, x, y);
      if (lost) v = tone(blend(GONE, wet, 0.3), 4 + (soft(x, y, 4, 96) - 0.5) * 3, x, y);
      else { if (Math.min(f, 1 - f) * size < 0.6) v = col[3]; if (q.id !== 'thin' && q.id !== 'duct' && b > 0.62 && b < 0.9 && Math.floor(s * 1.2) % 3 === 0) v = mix(v, POWER, 0.6 * (1 - dead)); if (b > 0.9) v = col[3]; const n = Math.hypot((f - 0.5) * size, (b - 0.52) * wall * (q.id === 'thin' ? 1.4 : 1)); if (n < (q.id === 'thin' ? 1.5 : 2.3)) v = blend(SEED, GONE, dead * 0.7)[Math.round(clamp(8 - n * 1.4, 3, 11))];
        if (q.id === 'proximal' && b < 0.3 + 0.08 * u && (1 - dead) > noise(k, e, 97)) v = Math.floor(s * 1.4) % 2 ? col[12] : col[7]; // the brush border
        if (q.id === 'duct' && k % 4 === 0 && b < 0.9) v = mix(v, POD[6], 0.4); } // dark cells between the pale ones
      p(x, y, v);
    }
  }
  // Bowman's capsule, the space inside it, and the coils with their podocytes
  const rc = RC * (1 - 0.12 * dead + 0.05 * sore), mouth = Math.atan2(EXIT[1] - G[1], EXIT[0] - G[0]);
  for (let y = G[1] - 50; y <= G[1] + 50; y++) for (let x = G[0] - 50; x <= G[0] + 50; x++) { const dx = x + 0.5 - G[0], dy = y + 0.5 - G[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), off = Math.abs(turn((a - mouth) / TAU + 0.5) - 0.5) * TAU * d; if (d > rc + 1 + 3 * sore) continue; if (off < 5 && d > rc - 6) { p(x, y, tone(wet, 6, x, y)); continue; } if (Math.abs(dx) < 7 && dy > 34 && d > rc - 5) continue;
    if (d > rc - 3.6) { const s = (a / TAU) * 26; p(x, y, d > rc ? PROX[0] : Math.min(turn(s), 1 - turn(s)) < 0.06 ? PROX[3] : tone(hurt(THIN), 8 - (d - rc + 3.6), x, y)); if (Math.abs(turn(s) - 0.5) < 0.16 && d < rc - 0.8 && d > rc - 3) p(x, y, SEED[6]); } else p(x, y, tone(wet, 5 + (soft(x, y, 9, 98) - 0.5) * 2, x, y)); }
  LOOPS.forEach((l, i) => stripe(p, l, (4.7 + 0.5 * u - 0.7 * dead) * (1 + 0.1 * sore), blend(blend(RED, i % 2 ? PROX : RED, 0.14), GONE, noise(i, 2, 99) < dead * 1.1 ? 0.9 : dead * 0.3)));
  LOOPS.forEach((l, i) => { for (let j = 0; j < 4; j++) { if (noise(i, j, 100) < h * 0.8) continue; const [x, y, dx, dy] = l.at(l.len * (0.27 + j * 0.155)), s = -1, X = x - dy * 4.6 * s, Y = y + dx * 4.6 * s; if (Math.hypot(X - G[0], Y - G[1]) > rc - 5) continue; for (let f = -5; f <= 5; f += 2) { p(X + dx * f - dy * -s * 1.4 * 0, Y + dy * f, POD[7]); p(X + dx * f + dy * s * 1.6, Y + dy * f - dx * s * 1.6, POD[8]); } orb(p, X, Y, 2.7, POD); } }); // podocytes: their feet leave the fine slits that do the filtering
  if (dead) for (let n = 0; n < 5; n++) if (noise(n, 3, 101) < dead) { const a = noise(n, 4, 101) * TAU, d = 8 + 16 * noise(n, 5, 101); oval(p, G[0] + Math.cos(a) * d, G[1] + Math.sin(a) * d, 7 + 5 * dead, 6 + 3 * dead, a, (e, X, Y, x, y) => SCAR[Math.round(clamp(7 + Math.sin((x + y) * 1.1) * 2 - e * 2, 2, 11))]); }
  const guards = Math.round(46 * sore + 16 * dead); for (let n = 0; n < guards; n++) { const x = noise(n, 1, 102) * W, y = noise(n, 2, 102) * H; if (Math.hypot(x - G[0], y - G[1]) > 46 && TUBES.every((q) => q.f.d[Math.floor(y) * W + Math.floor(x)] > q.R + 1)) orb(p, x, y, 2.3, GUARD, 0.95); }
  const flow = []; for (const q of TUBES) { const way = WAY.find((w) => w.id === q.id), open = q.r * (1 + 0.35 * dead - 0.3 * sore); for (let i = 0; i < q.f.d.length; i++) if (q.f.d[i] < open - 0.4 && c.data[i] >= 0) flow.push(i, way.a + q.f.s[i] - way.start, q.f.d[i] * q.f.e[i]); } // every pixel of the filtrate, to let it stream
  const made = { c, ...m, wet, flow }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}
function stripe(p, line, r, col) { // a round vessel along a line
  for (const [w, fn] of [[r + 1, () => col[0]], [r, (o, nx, ny, x, y) => tone(col, 6.2 - (o / r) * (nx * 0.6 + ny * 0.8) * 3.6, x, y)]]) for (let s = 0; s <= line.len; s += 0.6) { const [x, y, dx, dy] = line.at(s); for (let o = -w; o <= w; o += 0.6) p(x - dy * o, y + dx * o, fn(o, -dy, dx, Math.floor(x - dy * o), Math.floor(y + dx * o))); }
}

// ---- what moves -------------------------------------------------------------------------------------------------------------------------
// Sodium, blue: each one has its place where it goes back into the blood. Sugar, gold: all of it goes back in the proximal tubule. Waste, olive: all of it leaves.
const SALT = 46, OUT = Array.from({ length: SALT }, (_, i) => { const v = (i + 0.5) / SALT, w = noise(i, 1, 111), [id, a, b] = v < 0.65 ? ['proximal', 0.08, 0.95] : v < 0.9 ? ['thick', 0.05, 0.85] : v < 0.98 ? ['distal', 0.1, 0.95] : ['duct', 2, 2], [from, to] = span(id); return { i, off: turn(i * 0.618034), leave: a > 1 ? 1e9 : lerp(from, to, lerp(a, b, w)), side: i % 2 ? 1 : -1, keep: noise(i, 2, 111) }; });
export function draw(level, { t = 0 } = {}) {
  const { c: base, h, u, dead, flow } = still(level), c = new Canvas(W, H); c.data.set(base.data); const p = pen(c), rate = 1 - 0.6 * dead;
  for (let k = 0; k < flow.length; k += 3) { const s = flow[k + 1], o = flow[k + 2], v = Math.sin((s / ALL) * TAU * 34 - t * TAU * 6 + Math.abs(o) * 0.55 + Math.sin(s / 17) * 1.3); if (v > 0.55) c.data[flow[k]] = mix(c.data[flow[k]], WHITE, 0.2 * (v - 0.55) / 0.45 + 0.06); else if (v < -0.6) c.data[flow[k]] = mix(c.data[flow[k]], CORTEX[0], 0.16); } // the filtrate streams
  for (const [n, v] of VESSELS.entries()) { const count = Math.round(v.line.len / 17 * (1 - 0.5 * dead)); for (let j = 0; j < count; j++) { const [x, y, dx, dy] = v.line.at(turn(j / count + t * Math.max(1, Math.round(60 / v.line.len + 0.3)) + n * 0.17) * v.line.len); disc(p, x, y, Math.min(3.1, v.r * 0.74), 0.72, Math.atan2(dy, dx)); } }
  LOOPS.forEach((l, i) => { if (noise(i, 2, 99) < dead * 1.1) return; for (let j = 0; j < 4; j++) { const [x, y, dx, dy] = l.at(turn(j / 4 + t + i * 0.11) * l.len); disc(p, x, y, 2.6, 0.72, Math.atan2(dy, dx)); } });
  // the filter: water, salt and sugar slip out of the coils and gather in the capsule
  for (let j = 0; j < Math.round(30 * rate); j++) { const w = turn(t + noise(j, 1, 112)), a = noise(j, 2, 112) * TAU, r = lerp(24, 38, Math.min(1, w * 2.4)), m = Math.atan2(EXIT[1] - G[1], EXIT[0] - G[0]), d = turn((a - m) / TAU + 0.5) - 0.5, b = m + d * TAU * (1 - smooth((w - 0.3) / 0.7)); if (Math.abs(turn(b / TAU - 0.25 + 0.5) - 0.5) < 0.05) continue; dot(p, G[0] + Math.cos(b) * r, G[1] + Math.sin(b) * r, [NA, NA, PURE, WASTE][j % 4], clamp(w * 6)); }
  const reach = (off) => turn(off + t / 2); // two loops for the whole way, so every place holds a pair
  for (const q of OUT) for (const half of [0, 0.5]) { // sodium
    if (q.keep > rate) continue; const s = reach(q.off + half) * ALL, stuck = q.i % 6 < h * 3.4 && h > 0.05, gone = s - q.leave; if (gone < 0 || stuck) { const [x, y, dx, dy, w] = along(s), o = Math.sin(q.i * 2.4 + s / 30) * (w.r - 1.6); dot(p, x - dy * o, y + dx * o, NA); }
    else if (gone < 46) { const [x, y, dx, dy, w] = along(q.leave), k = gone / 46, o = q.side * lerp(w.r - 1, w.R + 7, smooth(k)); dot(p, x - dy * o, y + dx * o, NA, clamp((1 - k) * 4)); }
  }
  for (let j = 0; j < 12; j++) { const s = reach(j / 12) * ALL, [a, b] = span('proximal'), leave = lerp(a, b, 0.12 + 0.6 * noise(j % 6, 1, 113)); if ((j % 6) / 6 > rate) continue; const [x, y, dx, dy, w] = along(Math.min(s, leave)), k = clamp((s - leave) / 46); if (k < 1) sugar(p, x - dy * (j % 2 ? 1 : -1) * k * (w.R + 6), y + dx * (j % 2 ? 1 : -1) * k * (w.R + 6), clamp((1 - k) * 4), 0.5); }
  for (let j = 0; j < 18; j++) { const [x, y, dx, dy, w] = along(reach(j / 18) * ALL), o = Math.sin((j % 9) * 1.9) * (w.r - 2); dot(p, x - dy * o, y + dx * o, WASTE); }
  if (h > 0.3) for (const half of [0, 0.5]) for (let j = 0; j < Math.round(h * 6); j++) { const [x, y, dx, dy] = along(reach((j >> 1) % 5 / 10 + (j % 2) * 0.05 + half) * ALL); if (j % 2) disc(p, x, y, 2.6, 0.75, Math.atan2(dy, dx)); else { orb(p, x, y, 2.2, SCAR); p(x - 1, y - 1, WHITE); } } // a torn filter lets blood cells and protein through
  for (const q of PUMPS.slice(0, pumps(level))) piston(p, q, turn(t * 3 + q.off), u);
  for (let j = 0; j < 5; j++) { const y = turn(j / 5 + t) * 100 + 160, k = clamp((y - 166) / 20); dot(p, 30 + Math.sin(j * 2) * 2.5, y, j % 2 ? WASTE : NA, 0.7 * k * clamp((260 - y) / 20)); } // other nephrons drain into the same duct
  return c;
}
// A sodium pump, drawn as a small silver piston through the wall: the head dips into the filtrate, takes sodium, and pushes it out on the blood side.
function piston(p, { x, y, nx, ny, r, R }, v, u) {
  const put = (o, w, col, k = 1) => p(x + nx * o - ny * w, y + ny * o + nx * w, col, k), dip = v < 0.35 ? smooth(v / 0.35) : 1 - smooth((v - 0.35) / 0.4), head = lerp(r + 3.5, r - 2.6, dip), from = r + 1.5, to = R + 4.5;
  for (let o = from - 1; o <= to + 1; o += 0.5) for (let w = -4.4; w <= 4.4; w += 0.5) { const a = Math.abs(w); if (o < from || o > to || a > 3.5) put(o, w, STEEL[0], 0.85); else put(o, w, a > 2.2 ? STEEL[Math.round(clamp(8.6 - w * (nx > 0 || ny < 0 ? 1.1 : -1.1), 3, 12))] : o > to - 1.4 ? STEEL[9] : STEEL[2]); } // the cylinder
  for (let o = head; o <= to - 1; o += 0.5) for (const w of [-0.5, 0, 0.5]) put(o, w, STEEL[w < 0 ? 12 : 8]); // the rod
  for (let o = head - 0.8; o <= head + 1.4; o += 0.5) for (let w = -3; w <= 3; w += 0.5) put(o, w, Math.abs(w) > 2.6 ? STEEL[3] : o < head ? STEEL[12] : STEEL[7]); // the head
  if (v > 0.35) { const k = (v - 0.35) / 0.65, o = lerp(r - 1, R + 12, k); dot(p, x + nx * o - ny * 1.6, y + ny * o + nx * 1.6, NA, clamp((1 - k) * 5)); if (u > 0.4) dot(p, x + nx * (o - 3) + ny * 1.6, y + ny * (o - 3) - nx * 1.6, NA, clamp((1 - k) * 5)); }
}
const dot = (p, x, y, col, k = 1) => { p(x, y, col[11], k); p(x + 1, y, col[8], k); p(x, y + 1, col[7], k); p(x + 1, y + 1, col[5], k); p(x - 1, y, col[8], 0.6 * k); p(x, y - 1, col[9], 0.6 * k); };

export const CELL_SPOT = (() => { const [a, b] = span('proximal'), [x, y, dx, dy, q] = along(lerp(a, b, 0.62)); return [x - dy * (q.R - 3), y + dx * (q.R - 3)]; })(); // where the lens opens for one cell
export function parts() {
  const top = PUMPS[0];
  const mid = (id, k) => { const [a, b] = span(id); return along(lerp(a, b, k)).slice(0, 2); };
  return { glomerulus: G, pump: [top.x + top.nx * top.R, top.y + top.ny * top.R], afferent: [44, 150], efferent: [108, 146], proximal: mid('proximal', 0.5), loop: [163, 281], thick: mid('thick', 0.25), macula: [82, 156], distal: mid('distal', 0.5), duct: [32, 256] };
}
