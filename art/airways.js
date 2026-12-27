// The first microscope view of the lungs: a bronchus cut open, its branches down to the alveoli, and the blood vessels that go with them.
//
//   draw(level, { t }) -> Canvas, W x H, with its own background. level: 0 to 24. t: 0 to 1, one whole breath, in and out, without a seam
//   parts()  where the things are that can be named: { id: [x, y] }
//   blood(level)  the share of the capillaries with blood in them, in percent.  oxygen(level)  how many oxygen particles come in with a breath
//
// Real anatomy: a bronchus has cartilage plates, a band of smooth muscle and a lining with cilia and goblet cells. Bronchioles have no cartilage, only muscle. The last ones
// open into alveolar ducts and sacs. The pulmonary artery runs beside the airway and carries dark blood, the veins run apart from it and carry bright blood back.
// Training does not grow new alveoli. It opens more of the capillaries around them, and breaths get deeper.
import { Canvas, hex, mix, noise } from './pixel.js';
import { soft, turn } from './gut-kit.js';
import { N, shades, smooth, blend, tone, pen, orb, disc, curve, field, clamp, lerp, TAU, WHITE, RED, BLUE, SEED } from './micro-kit.js';

export const W = 296, H = 304;
const LINING = shades('#4a1a2c', '#8a3c4c', '#c06c74', '#e49c98', '#f8c8bc', '#fff0e8'), MUSCLE = shades('#3c0c18', '#702030', '#a03c44', '#c4605c', '#e08c80', '#f8c0b0'), COAT = shades('#3a1a2c', '#5c3044', '#80485a', '#a46672', '#c48a8e', '#e4b8b4'), PLATE = shades('#2c3c5c', '#54709a', '#84a4c8', '#b4cce4', '#dcecf8', '#ffffff');
const AIR = shades('#0c0a1a', '#141428', '#1e2238', '#2c344c', '#3c4a62', '#54687c'), SAC = shades('#4a1c30', '#7c3a4c', '#ac5e6c', '#d08a90', '#ecb8b4', '#ffe6dc'), BACK = shades('#140810', '#240e1a', '#361826', '#4a2434', '#603446'), SLIME = shades('#1c4a5a', '#3a8494', '#6cc0c8', '#a8e6e6', '#e4ffff');
const OXY = shades('#0c4a7a', '#1c88c8', '#50c4f8', '#a8e8ff', '#ffffff'), WASTE = shades('#3a3448', '#645c78', '#948ca8', '#c4bcd0', '#f0ecf8');

// ---- the airways: r is half the opening, k the thickness of the wall, g 0 in the bronchus to 1 where the alveoli begin ------------------------------
const PIPES = [
  { pts: [[164, -16], [160, 24], [152, 58], [146, 80]], r: [16, 11], k: [16, 12], g: [0, 0.2] },
  { pts: [[147, 72], [138, 92], [116, 112], [94, 134]], r: [10, 7], k: [11, 8], g: [0.25, 0.45] }, { pts: [[96, 132], [78, 156], [68, 186]], r: [6.4, 5], k: [6.4, 3.4], g: [0.55, 1] },
  { pts: [[145, 72], [152, 92], [174, 109], [200, 124]], r: [10.4, 7.4], k: [11, 8], g: [0.25, 0.45] }, { pts: [[198, 123], [226, 138], [244, 164]], r: [6.4, 5], k: [6.4, 3.4], g: [0.55, 1] }, { pts: [[198, 122], [192, 152], [170, 184]], r: [6.4, 5], k: [6.4, 3.4], g: [0.55, 1] },
].map((q) => { const line = curve(q.pts); return { ...q, line, f: field(line, W, H, q.r[0] + q.k[0] + 3) }; });
// For every pixel: how far outside the opening (0 = its edge), in shares of the wall. One field for all of them, so the branches flow into each other.
const WALLS = (() => { const b = new Float32Array(W * H).fill(9), px = new Float32Array(W * H).fill(99), s = new Float32Array(W * H), g = new Float32Array(W * H), e = new Int8Array(W * H); for (let n = 0; n < PIPES.length; n++) { const q = PIPES[n]; for (let i = 0; i < W * H; i++) { if (q.f.d[i] > 90) continue; const u = q.f.s[i] / q.line.len, out = q.f.d[i] - lerp(q.r[0], q.r[1], u), v = out / lerp(q.k[0], q.k[1], u); if (v < b[i]) { b[i] = v; px[i] = out; s[i] = q.f.s[i] + n * 97; g[i] = lerp(q.g[0], q.g[1], u); e[i] = q.f.e[i]; } } } return { b, px, s, g, e }; })();

// ---- the sacs: alveoli in clusters around a duct. Two are cut open, one is whole, with its net of capillaries ------------------------------------------
const cluster = (duct, spots, open) => { const line = curve(duct); return { duct: line, open, f: open ? field(line, W, H, 30) : null, mid: spots.reduce(([a, b], [x, y]) => [a + x / spots.length, b + y / spots.length], [0, 0]), sacs: spots.map(([x, y, r], i) => { let to = null, least = 1e9; for (let l = 6; l <= line.len; l += 2) { const [X, Y] = line.at(l), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; to = [X, Y]; } } return { x, y, r, i, to }; }) }; }; // to: where the sac opens into the duct
const CLUSTERS = [
  cluster([[68, 180], [62, 204], [60, 232], [64, 254]], [[42, 198, 13], [83, 202, 13], [34, 220, 14], [87, 226, 14], [38, 246, 14], [86, 250, 13], [52, 268, 13], [74, 270, 13]], true),
  cluster([[172, 180], [162, 204], [154, 230], [156, 258]], [[138, 196, 14], [186, 206, 14], [128, 220, 14], [182, 232, 15], [126, 246, 14], [182, 258, 14], [138, 270, 14], [164, 278, 14]], true),
  cluster([[244, 164], [248, 190], [248, 220]], [[226, 180, 13], [262, 178, 14], [240, 194, 14], [270, 200, 14], [222, 204, 14], [252, 214, 15], [232, 226, 14], [268, 226, 13], [250, 238, 13]], false),
];
const VESSELS = [ // artery: dark blood, beside the airway. vein: bright blood, on its own way back
  { col: BLUE, r: [7, 5], pts: [[124, -12], [122, 30], [110, 76], [78, 108], [50, 140], [36, 176], [24, 204]] }, { col: BLUE, r: [5, 3.6], pts: [[118, 52], [140, 104], [166, 136], [158, 166], [132, 184], [116, 208]] }, { col: BLUE, r: [4.6, 3.6], pts: [[146, 112], [184, 142], [214, 156], [214, 186]] },
  { col: RED, r: [3.4, 6.6], pts: [[26, 252], [36, 286], [96, 288], [150, 297], [204, 288], [274, 262], [288, 206], [284, 130], [262, 70], [252, 20], [250, -14]] }, { col: RED, r: [3.2, 4], pts: [[104, 236], [108, 262], [106, 288]] }, { col: RED, r: [3.2, 4], pts: [[202, 232], [208, 260], [206, 287]] },
].map((v) => ({ ...v, line: curve(v.pts) }));

export const blood = (level) => Math.round(lerp(45, 100, clamp(level / 24)));
export const oxygen = (level) => Math.round(lerp(12, 36, clamp(level / 24)));
const breath = (t) => (t < 0.44 ? smooth(t / 0.44) : 1 - smooth((t - 0.44) / 0.5)); // in, a little slower out, and a short rest

const kept = new Map();
function still(level, tight = false, worn = false) {
  const key = Math.round(clamp(level, 0, 24) * 10) + (tight ? 1000 : 0) + (worn ? 2000 : 0); if (kept.has(key)) return kept.get(key);
  const u = (key % 1000) / 240, c = new Canvas(W, H), p = pen(c), { b, px, s, g, e } = WALLS, wide = tight ? (k) => -1 - 2.2 * clamp(k * 2) : worn ? (k) => -0.6 - 1.3 * clamp(k * 2) : () => 1.6 * u; // the muscle is a little more relaxed
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.data[y * W + x] = tone(BACK, 5 + (soft(x, y, 60, 141) - 0.5) * 4 + (soft(x + y, y, 18, 142) - 0.5) * 1.1, x, y);
  const vessel = new Uint8Array(W * H); for (const v of VESSELS) for (const [extra, f] of [[1, null], [0, 1]]) for (let l = 0; l <= v.line.len; l += 0.6) { const [x, y, dx, dy] = v.line.at(l), r = lerp(v.r[0], v.r[1], l / v.line.len) * (0.94 + 0.14 * u) + extra; for (let o = -r; o <= r; o += 0.6) { const X = x - dy * o, Y = y + dx * o; if (f && X >= 0 && Y >= 0 && X < W && Y < H) vessel[Math.floor(Y) * W + Math.floor(X)] = 1; p(X, Y, f ? tone(v.col, 6 - (o / r) * (-dy * 0.6 + dx * 0.8) * 3.4, Math.floor(X), Math.floor(Y)) : v.col[0]); } }
  for (let i = 0; i < W * H; i++) {
    const w = b[i], out = px[i] - wide(g[i]); if (w > 1 && px[i] > 0) { if (w < 1.4 && px[i] < 24 && w * 1 < 1 + 0.09) p(i % W, (i / W) | 0, COAT[0], 0.8); continue; }
    vessel[i] = 0; const x = i % W, y = (i / W) | 0, G = g[i], lit = e[i] < 0 ? 0.9 : -0.7; let v;
    if (out < 0) v = tone(AIR, 4.6 + (soft(x, y, 20, 143) - 0.5) * 2 + out * 0.12, x, y);
    else {
      const skin = lerp(6.4, 2.8, clamp(G * 1.15)), long = lerp(4.6, 3.6, G), k = Math.floor(s[i] / long), f = turn(s[i] / long);
      if (out < skin) { // the lining: tall cells with a core at the bottom. Goblet cells make the mucus
        const h = out / skin; v = tone(LINING, 9.4 - h * 3.6 + lit * 0.6 + (noise(k, e[i], 144) - 0.5) * 1.2, x, y); if (Math.min(f, 1 - f) * long < 0.5) v = LINING[4]; if (G < 0.7 && noise(k, e[i] + 2, 145) < 0.17 - 0.1 * G) { if (h < 0.62) v = SLIME[Math.round(8 - h * 5)]; } if (Math.hypot((f - 0.5) * long, (h - 0.7) * skin) < 1.3) v = SEED[7];
      } else {
        const deep = (out - skin) / Math.max(0.5, out / Math.max(w, 0.01) - skin); // 0 right under the lining, 1 at the outside
        const band = G < 0.5 ? 0.34 : 0.92; if (deep < band) v = tone(MUSCLE, 7 + Math.sin(s[i] * 0.9 + out * 1.3) * 1.5 + lit, x, y); // smooth muscle, wound around the tube
        else { v = tone(COAT, 6 + lit + (soft(x, y, 5, 146) - 0.5) * 2, x, y); if (G < 0.5) { const m = turn(s[i] / 27 + (e[i] > 0 ? 0.45 : 0)), cart = Math.min(m, 1 - m) * 27 - 3.4, inn = Math.min(cart, (deep - band) * 9, (1 - deep) * 9); if (inn > 0) { v = inn < 0.9 ? PLATE[3] : tone(PLATE, 8.4 + lit * 1.4, x, y); if (noise(x >> 1, y >> 1, 147) < 0.1 && inn > 1.4) v = PLATE[4]; } } } // plates of cartilage keep the bronchus open
      }
    }
    if (tight && out < 0 && out > -1.5 && G > 0.15 && soft(x, y, 7, 199) > 0.52) v = SLIME[6]; // extra mucus
    if (worn && out < 0 && out > -2.8 && G < 0.9 && soft(x, y, 9, 198) > 0.4 + 0.25 * G) v = tone(SLIME, 6.6 + out, x, y);
    c.data[i] = v;
  }
  const made = { c, u, wide, vessel }; kept.set(key, made); if (kept.size > 6) kept.delete(kept.keys().next().value); return made;
}

// One cluster, with the sacs as wide as the breath makes them.
function drawCluster(p, q, n, full, u) {
  const grow = 1 + (0.05 + 0.08 * u) * full, sacs = q.sacs.map((a) => ({ ...a, X: q.mid[0] + (a.x - q.mid[0]) * (1 + (grow - 1) * 0.55), Y: q.mid[1] + (a.y - q.mid[1]) * (1 + (grow - 1) * 0.55), R: a.r * grow })), live = 0.45 + 0.55 * u;
  const x0 = Math.floor(Math.min(...sacs.map((a) => a.X - a.R)) - 3), x1 = Math.ceil(Math.max(...sacs.map((a) => a.X + a.R)) + 3), y0 = Math.floor(Math.min(...sacs.map((a) => a.Y - a.R)) - 3), y1 = Math.ceil(Math.max(...sacs.map((a) => a.Y + a.R)) + 3);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let first = 1e9, next = 1e9, a = null; for (const m of sacs) { const d = Math.hypot(x + 0.5 - m.X, y + 0.5 - m.Y) - m.R; if (d < first) { next = first; first = d; a = m; } else if (d < next) next = d; }
    const dx = (x + 0.5 - a.X) / a.R, dy = (y + 0.5 - a.Y) / a.R, edge = Math.min(-first, (next - first) / 2);
    if (q.open) {
      const X = clamp(x, 0, W - 1), Y = clamp(y, 0, H - 1), top = q.duct.at(0)[1]; let hall = y > top + 1 ? q.f.d[Y * W + X] - 9 * (1 + (grow - 1) * 0.5) : 1e9; const vx = a.to[0] - a.X, vy = a.to[1] - a.Y, k = clamp(((x + 0.5 - a.X) * vx + (y + 0.5 - a.Y) * vy) / (vx * vx + vy * vy)); hall = Math.min(hall, Math.hypot(x + 0.5 - a.X - vx * k, y + 0.5 - a.Y - vy * k) - 6.6); // the duct, and the mouth of each sac
      const mix2 = (v) => mix(v, AIR[5], 0.16 + 0.7 * (1 - smooth((y - top) / 46)) * smooth(1 - q.f.d[Y * W + X] / 16)); if (hall < 0) { p(x, y, mix2(tone(SAC, 4.6 + (edge > 0 ? (dx * 0.6 + dy * 0.8) * 2.2 : 0) - clamp(1.6 + hall, 0, 1.6) * 0.9, x, y))); continue; }
      if (first > 2.4) { if (hall < 1.5) p(x, y, SAC[8]); else if (hall < 12 && next < 9) p(x, y, tone(SAC, 3.6, x, y)); else if (hall < 2.2) p(x, y, SAC[2]); continue; } // a little tissue between the sacs
      if (edge > 1.7) { p(x, y, mix2(edge < 2.7 ? SAC[10] : tone(SAC, 5 + (dx * 0.6 + dy * 0.8) * 2.8, x, y))); continue; } // looking into the hollow
      const ang = Math.atan2(y - a.Y, x - a.X), bead = Math.floor((ang / TAU + 1) * 15), on = noise(bead + a.i * 40, n, 148) < live; p(x, y, on && edge > -0.8 ? (turn((ang / TAU + 1) * 15) < 0.62 ? (noise(bead + a.i * 40, n, 149) < 0.45 ? BLUE[7] : RED[7]) : SAC[8]) : SAC[7]); // the thin wall, with capillaries inside it
    } else {
      if (first > 1) continue; if (first > 0) { p(x, y, SAC[0], 0.85); continue; }
      const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)); let v = tone(SAC, 4.2 + 5.6 * clamp(0.3 - dx * 0.42 - dy * 0.5 + nz * 0.42) - (edge < 1.6 ? 2 : 0), x, y);
      const gx = dx * (1.5 - 0.5 * nz) * a.r / 6.4, gy = dy * (1.5 - 0.5 * nz) * a.r / 6.4; let one = 9, two = 9, id = 0; for (let j = Math.floor(gy) - 1; j <= gy + 1; j++) for (let i = Math.floor(gx) - 1; i <= gx + 1; i++) { const d = Math.hypot(gx - i - 0.5 - (noise(i, j, 150 + a.i) - 0.5) * 0.7, gy - j - 0.5 - (noise(i, j, 170 + a.i) - 0.5) * 0.7); if (d < one) { two = one; one = d; id = noise(i, j, 190 + a.i); } else if (d < two) two = d; }
      if (two - one < 0.2 && edge > 1 && id < live + 0.12) v = blend(BLUE, RED, smooth((x - x0) / (x1 - x0) * 1.5 - 0.25))[Math.round(clamp(5.4 + nz * 2.6 - (dx + dy) * 1.6, 3, 10))]; // the net of capillaries: dark blood in, bright blood out
      p(x, y, v);
    }
  }
}

// ---- what moves ----------------------------------------------------------------------------------------------------------------------------------------
const ROUTES = [[0, 1, 2, 0], [0, 3, 5, 1], [0, 3, 4, 2]].map(([a, b, d, end]) => { const legs = [a, b, d].map((n) => PIPES[n].line).concat(CLUSTERS[end].duct), all = legs.reduce((n, l) => n + l.len, 0); return { end, at(v) { let s = clamp(v) * all; for (const l of legs) { if (s <= l.len || l === legs.at(-1)) return l.at(s); s -= l.len; } } }; });
const dot = (p, x, y, col, k = 1) => { for (const [a, b, n, w] of [[0, 0, 12, 1], [1, 0, 9, 1], [0, 1, 8, 1], [1, 1, 5, 1], [-1, 0, 7, 0.7], [0, -1, 9, 0.7], [2, 0, 5, 0.6], [0, 2, 5, 0.6]]) p(x + a, y + b, col[n], k * w); };
// The same three clusters after emphysema: the walls between the sacs are gone, so there are fewer and larger ones.
const WORN = [[[46, 204, 19], [87, 212, 18], [42, 244, 21], [82, 254, 20]], [[142, 206, 20], [187, 214, 19], [136, 252, 22], [179, 262, 21]], [[233, 184, 18], [263, 190, 18], [234, 220, 19], [264, 226, 17]]].map((spots, n) => { const q = CLUSTERS[n]; return { ...q, sacs: spots.map(([x, y, r], i) => { let to = null, least = 1e9; for (let l = 6; l <= q.duct.len; l += 2) { const [X, Y] = q.duct.at(l), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; to = [X, Y]; } } return { x, y, r, i, to }; }) }; });
export { PIPES, WALLS, CLUSTERS, WORN, VESSELS, SAC };
// Only for the lessons, all off by default. tight: the muscle around the airways has squeezed them, as in asthma. worn: COPD, narrow airways with mucus and merged alveoli. lesson: more gas to see
export function draw(level, { t = 0, tight = false, worn = false, lesson = false } = {}) {
  const { c: base, u, wide, vessel } = still(level, tight, worn), c = new Canvas(W, H); c.data.set(base.data); const p = pen(c), full = breath(t) * (tight || worn ? 0.6 : 1), inside = (x, y, v, k) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H && vessel[y * W + x]) p(x, y, v, k); }, { px, s, g, e } = WALLS;
  for (const [n, v] of VESSELS.entries()) { const count = Math.round((v.line.len / 26) * (0.7 + 0.5 * u)); for (let j = 0; j < count; j++) { const l = turn(j / count + t * Math.max(1, Math.round(90 / v.line.len)) + n * 0.21) * v.line.len, [x, y, dx, dy] = v.line.at(l); disc(inside, x, y, Math.min(3.4, lerp(v.r[0], v.r[1], l / v.line.len) * 0.64), 0.7, Math.atan2(dy, dx), 0.95); } }
  for (let i = 0; i < W * H; i++) { const out = px[i] - wide(g[i]); if (out > 0 || out < -3.4 || g[i] > 0.8) continue; const wave = Math.sin(s[i] * 0.42 - t * TAU * 6), tall = 2.7 + wave * 0.6; if (out > -tall && Math.floor(s[i] * 0.9 + (wave * out) / 4) % 2 === 0) c.data[i] = mix(c.data[i], LINING[9], 0.75); else if (out > -tall - 0.8 && out <= -tall && g[i] < 0.5) c.data[i] = mix(c.data[i], SLIME[8], 0.4); } // the cilia beat in waves and carry the mucus up
  for (let j = 0; j < Math.round(7 - 5 * u); j++) { const q = PIPES[j % 3 ? 0 : 1 + 2 * (j % 2)], l = (1 - turn(j / 7 + t)) * q.line.len, [x, y, dx, dy] = q.line.at(l), r = lerp(q.r[0], q.r[1], l / q.line.len) + wide(0.1) - 3.6, m = j % 2 ? 1 : -1, k = clamp((q.line.len - l) / 10) * clamp(l / 10); p(x - dy * r * m, y + dx * r * m, hex('#5a4a3a'), k); p(x - dy * r * m + 1, y + dx * r * m, hex('#8a7458'), k); } // dust, stuck in the mucus, on its way out
  const groups = worn ? WORN : CLUSTERS; groups.forEach((q, n) => drawCluster(p, q, n, full, u));
  const many = lesson ? 28 : oxygen(level); for (let j = 0; j < 36; j++) { // oxygen comes in with the breath, carbon dioxide goes out with it
    if (j >= many) break; const q = ROUTES[j % 3], sac = groups[q.end].sacs[(j * 5) % groups[q.end].sacs.length], off = (noise(j, 1, 151) - 0.5) * 0.5, inside = t < 0.5, v = inside ? t / 0.5 : (t - 0.5) / 0.5, go = clamp(v * 1.35 - 0.35 * noise(j, 2, 151)), way = inside ? smooth(go) : 1 - smooth(go), deep = clamp((way - 0.8) / 0.2), [x, y, dx, dy] = q.at(clamp(way / 0.92)), k = clamp(go * 8) * clamp((1 - go) * 6), o = off * (tight || worn ? 6 : 13) * (1 - 0.62 * way);
    if (q.end === 2 && way > 0.86) continue; dot(p, lerp(x - dy * o, sac.x + off * 8, smooth(deep)), lerp(y + dx * o, sac.y + off * 6, smooth(deep)), inside ? OXY : WASTE, k);
  }
  return c;
}
export const SAC_SPOT = [182, 232]; // where the lens opens for one alveolus
export const parts = () => ({ bronchus: [160, 26], cartilage: (() => { const q = PIPES[0], [x, y, dx, dy] = q.line.at(47); return [x + dy * 25, y - dx * 25]; })(), cilia: [142, 38], bronchiole: PIPES[5].line.at(34).slice(0, 2), sacs: [182, 232], net: [252, 212], artery: VESSELS[0].line.at(150).slice(0, 2), vein: [274, 98] });
