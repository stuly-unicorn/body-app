// One nephron for studying, laid out by depth: cortex at the top, medulla below. Every dot leaves the tube where that substance is really taken back.
//
//   draw({ sec, on, pick }) -> Canvas, W x H.  sec: seconds since the start.  on: true with a high ADH level.  pick: the id of a part to bring forward
//   hit(x, y) -> the id of the part at that place, or null.  parts: { id: [x, y] }.  strength(id, on) -> mOsm/kg at the end of a part
//
// Of 40 dots each, sodium: 26 leave in the proximal tubule, 10 in the ascending limb, 2 in the distal tubule, 2 in the collecting duct. Water: 27 in the proximal tubule,
// 6 in the descending limb, and with ADH 3 late in the distal tubule and 4 in the collecting duct. Without ADH, 4 end up in the urine. All glucose leaves in the proximal tubule.
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import { shades, smooth, blend, tone, pen, orb, oval, disc, tube, curve, field, clamp, lerp, TAU, RED, BLUE, SEED } from '../micro-kit.js';

export const W = 296, H = 330, CORTEX = 122, DEEP = 312;
const G = [136, 54], RG = 25;
const TISSUE = [shades('#101a2c', '#18263e', '#22344e', '#2e4460', '#3c5674'), shades('#1a1230', '#2a1c48', '#3c2a60', '#503a78', '#665090')];
const FLUID = [shades('#8ab0b0', '#a8cccc', '#c4e2e0', '#dcf2ee', '#f2fffc'), shades('#4c8c94', '#64a8ac', '#80c0be', '#a0d6d0', '#c8ece6'), shades('#8a5a14', '#ac7a20', '#cc9a34', '#e4b850', '#f8dc88')]; // thin, like blood, strong
const PCT = shades('#5a2a20', '#94503c', '#c8805c', '#eaac84', '#ffd8b8'), THIN = shades('#5a4444', '#947470', '#c4a49c', '#e4ccc4', '#fff0ea'), THICK = shades('#4a2444', '#7c4672', '#ac709c', '#d4a0c4', '#f4d4ea'), DCT = shades('#26345c', '#465c94', '#7088c0', '#a0b4e0', '#d8e4fc'), DUCT = shades('#1a4444', '#347070', '#589c96', '#8cc4ba', '#cceee4');
export const NA = shades('#8a5a08', '#d09018', '#f8c43c', '#ffe48c', '#fffbe4'), WATER = shades('#0c4a8a', '#2084d0', '#50b8f8', '#a4e0ff', '#f0fbff'), SWEET = shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa');

const LINE = curve([[120, 36], [108, 24], [92, 16], [78, 24], [80, 42], [94, 56], [88, 72], [70, 70], [62, 54], [58, 34], [42, 26], [32, 42], [36, 62], [46, 78], [44, 94], [56, 106], [62, 122], [62, 170], [62, 230], [62, 284], [70, 304], [83, 312], [96, 304], [104, 284], [104, 230], [104, 170], [105, 118], [112, 96], [128, 86], [146, 87], [163, 82], [174, 68], [173, 48], [183, 35], [195, 45], [195, 64], [202, 81], [214, 86], [226, 76], [240, 82]]);
const CD = curve([[240, 58], [240, 120], [240, 200], [240, 270], [240, 345]]), JOIN = 24;
const near = (line, x, y) => { let least = 1e9, at = 0; for (let s = 0; s <= line.len; s += 0.5) { const [X, Y] = line.at(s), d = Math.hypot(X - x, Y - y); if (d < least) { least = d; at = s; } } return at; };
const END = { pct: near(LINE, 62, 128), desc: near(LINE, 83, 312), thin: near(LINE, 104, 226), thick: near(LINE, 128, 86), dct: LINE.len }, ALL = LINE.len + CD.len - JOIN;
const which = (s) => (s < END.pct ? 'pct' : s < END.desc ? 'desc' : s < END.thin ? 'thin' : s < END.thick ? 'thick' : 'dct');
const SHAPE = { pct: [6.4, 5.6, PCT], desc: [3.8, 2, THIN], thin: [3.8, 2, THIN], thick: [5, 4.4, THICK], dct: [5.2, 4.2, DCT], cd: [7, 4.8, DUCT] };
const route = (s) => (s <= LINE.len ? LINE.at(s) : CD.at(JOIN + s - LINE.len));
const FN = field(LINE, W, H, 15), FC = field(CD, W, H, 14);
const LOOP = curve([[176, 124], [176, 200], [176, 268], [182, 288], [192, 294], [202, 288], [208, 268], [208, 200], [208, 124]]);

const tip = (on) => (on ? 1200 : 600);
export const around = (y, on) => lerp(300, tip(on), clamp((y - CORTEX) / (DEEP - CORTEX))); // the tissue at this depth
function inTube(s, on) { // the fluid, along the nephron
  if (s < END.pct) return 300; const y = LINE.at(s)[1]; if (s < END.desc) return around(y, on);
  if (s < END.thick) return lerp(tip(on), 100, clamp((s - END.desc) / (END.thick - 14 - END.desc)) ** 0.8);
  return on ? lerp(100, 300, smooth((s - END.thick - 60) / (END.dct - END.thick - 70))) : lerp(100, 80, (s - END.thick) / (END.dct - END.thick));
}
const inDuct = (y, on) => (on ? around(y, true) : lerp(80, 50, clamp((y - 60) / 260)));
export const strength = (id, on) => ({ glomerulus: 300, pct: 300, desc: tip(on), thin: on ? 700 : 350, thick: 100, dct: on ? 300 : 80, cd: on ? 1200 : 50, vasa: 325 })[id];
const fluid = (v) => (v < 300 ? blend(FLUID[0], FLUID[1], (v - 50) / 250) : blend(FLUID[1], FLUID[2], ((v - 300) / 900) ** 0.75));
const LIQUID = Array.from({ length: 48 }, (_, i) => fluid(50 + i * 24.5)), liquid = (v) => LIQUID[Math.round(clamp((v - 50) / 24.5, 0, 47))], GROUND = Array.from({ length: 24 }, (_, i) => blend(TISSUE[0], TISSUE[1], i / 23));

const kept = new Map();
function still(on, pick) {
  const key = `${on}${pick}`; if (kept.has(key)) return kept.get(key);
  const c = new Canvas(W, H), p = pen(c);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.data[y * W + x] = tone(GROUND[Math.round(clamp((around(y + (soft(x, y, 40, 9) - 0.5) * 12, on) - 300) / 900) * 23)], 4.4 + (soft(x, y, 34, 11) - 0.5) * 2, x, y);
  for (let x = 0; x < W; x += 1) if (x % 8 < 4) p(x, CORTEX, hex('#8ea4c8'), 0.4); // where the cortex ends
  const faded = (id) => pick && pick !== id && pick !== 'adh', put = (id, fn) => { const q = faded(id) ? (x, y, v, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; p(x, y, mix(v, c.data[y * W + x], 0.62), k); } : p; if (!faded(id)) return fn(p); const copy = new Canvas(W, H); copy.data.set(c.data); fn(pen(copy)); for (let i = 0; i < W * H; i++) c.data[i] = mix(c.data[i], copy.data[i], 0.34); return q; };
  put('vasa', (q) => { // the vessels: in through the afferent arteriole, out through the efferent one, then beside the loop
    const seg = (pts, r, from, to) => { const l = curve(pts), n = Math.ceil(l.len / 3); for (let i = 0; i < n; i++) { const a = l.at((i / n) * l.len), b = l.at(Math.min(l.len, ((i + 1) / n) * l.len + 1)); tube(q, [a, b], r, blend(RED, BLUE, lerp(from, to, i / n))); } };
    seg([[208, 124], [214, 112], [250, 108], [300, 110]], 3.2, 0.9, 1); seg([[144, 78], [150, 98], [164, 108], [176, 124]], 3, 0, 0.1); seg([[176, 124], [176, 200], [176, 268], [182, 288], [192, 294]], 2.8, 0.1, 0.5); seg([[192, 294], [202, 288], [208, 268], [208, 200], [208, 124]], 3, 0.5, 0.9);
  });
  put('glomerulus', (q) => {
    const seg = curve([[-6, 100], [50, 112], [84, 114], [112, 106], [128, 78]]); tube(q, Array.from({ length: 40 }, (_, i) => seg.at((i / 39) * seg.len)), 4, RED);
    oval(q, ...G, RG + 3, RG + 3, 0, (d, u, v, dx, dy) => (d > 0.95 ? PCT[2] : d > 0.89 ? PCT[9] : liquid(300)[7]));
    tube(q, [[G[0] - 3, G[1] + 24], [G[0] - 3, G[1] + 12]], 2.8, RED); tube(q, [[G[0] + 4, G[1] + 24], [G[0] + 4, G[1] + 12]], 2.5, RED);
    for (const [dx, dy, r, a] of [[-10, 5, 6, 0.4], [10, 5, 6, -0.4], [-11, -6, 6, -0.3], [11, -6, 6, 0.3], [0, -11, 6.5, 0], [0, 1, 6, 0]]) tube(q, Array.from({ length: 19 }, (_, i) => { const w = (i / 18) * TAU, x = Math.cos(w) * r * 1.15, y = Math.sin(w) * r * 0.85; return [G[0] + dx + x * Math.cos(a) - y * Math.sin(a), G[1] + dy + x * Math.sin(a) + y * Math.cos(a)]; }), 2.7, RED); // the tuft of capillaries
    for (let j = 0; j < 11; j++) { const a = 2.2 + (j / 11) * TAU; if (Math.sin(a) > 0.75) continue; orb(q, G[0] + Math.cos(a) * 19, G[1] + Math.sin(a) * 19, 2.6, SEED); } // podocytes
  });
  const wall = (id, i, d, s, x, y, val) => { const [r, k, col] = SHAPE[id], out = d - r; if (out > k + 0.9) return; const i2 = c.data[i]; let v;
    if (out < 0) v = tone(liquid(val), 6.6 - (d / r) ** 2 * 1.8 + (soft(x, y, 7, 13) - 0.5) * 1, x, y);
    else if (out > k) v = mix(i2, col[0], 0.75);
    else { const long = k < 3 ? 15 : 7.4, f = turn(s / long); v = tone(col, 7.6 - (out / k) * 2.6, x, y); if (Math.min(f, 1 - f) * long < 0.5) v = col[3]; if (id === 'pct' && out < 1.8) v = Math.floor(s * 1.1) % 2 ? col[12] : col[8]; if (k > 3 ? Math.hypot((f - 0.5) * long, out - k * 0.62) < 1.35 : Math.abs(f - 0.5) * long < 2.2 && out > 0.5) v = SEED[7]; }
    c.data[i] = faded(id) ? mix(i2, v, 0.34) : v; };
  for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (FC.d[i] < 14) wall('cd', i, FC.d[i], FC.s[i], x, y, inDuct(y, on)); }
  for (let i = 0; i < W * H; i++) { if (FN.d[i] > 14) continue; const s = FN.s[i], id = which(s), x = i % W, y = (i / W) | 0; if (s > LINE.len - 8 && FC.d[i] < 7) continue; if (s < 1 && Math.hypot(x - G[0], y - G[1]) < RG) continue; wall(id, i, FN.d[i], s, x, y, inTube(s, on)); }
  const arrow = (id, s, side, col) => { if (faded(id)) return; const [x, y, dx, dy] = route(s), a = SHAPE[id], n = [-dy * side, dx * side], r0 = a[0] + a[1] + 2.5; for (let j = 0; j <= 9; j += 0.5) { const wide = j < 5 ? 0.9 : (9 - j) * 0.95; for (let o = -wide - 1; o <= wide + 1; o += 0.5) p(x + n[0] * (r0 + j) + dx * o, y + n[1] * (r0 + j) + dy * o, Math.abs(o) > wide ? hex('#0c1220') : col[7], Math.abs(o) > wide ? 0.55 : 1); } };
  const L = (id, y, down = true) => { const [a, b] = { desc: [END.pct, END.desc], thin: [END.desc, END.thin], thick: [END.thin, END.thick] }[id]; for (let s = a; s < b; s++) if (Math.abs(LINE.at(s)[1] - y) < 0.8) return s; return down ? a : b; };
  arrow('pct', near(LINE, 70, 70), -1, NA); arrow('pct', near(LINE, 32, 42), 1, WATER); arrow('pct', near(LINE, 88, 72), -1, WATER); arrow('pct', near(LINE, 46, 78), 1, NA);
  for (const y of [160, 210, 260]) arrow('desc', L('desc', y), 1, WATER); arrow('thin', L('thin', 252), 1, NA); for (const y of [200, 170, 140]) arrow('thick', L('thick', y), 1, NA);
  arrow('dct', near(LINE, 195, 52), -1, NA); if (on) arrow('dct', near(LINE, 214, 86), 1, WATER); arrow('cd', LINE.len + 60, -1, NA); if (on) for (const y of [180, 225, 270]) arrow('cd', LINE.len + y - 82, -1, WATER);
  kept.set(key, c); if (kept.size > 8) kept.delete(kept.keys().next().value); return c;
}

// ---- the dots: when they set off, and where they leave ---------------------------------------------------------------------------------------------
const spread = (n, a, b) => Array.from({ length: n }, (_, i) => lerp(a, b, (i + 0.5) / n)), duct = (y) => LINE.len + y - 82;
const plan = (list, col, seed) => list.map((stop, i) => ({ stop, col, side: noise(i, 1, seed) < 0.5 ? 1 : -1, off: noise(i, 2, seed) - 0.5, start: turn(i * 0.618034 + seed * 0.37) }));
export const fates = (on) => ({
  sodium: [...spread(26, 24, END.pct - 6), ...spread(2, END.desc + 24, END.thin), ...spread(8, END.thin + 8, END.thick - 14), ...spread(2, END.thick + 26, END.dct - 60), ...spread(2, duct(110), duct(170))],
  water: [...spread(27, 24, END.pct - 6), ...spread(6, END.pct + 24, END.desc - 24), ...(on ? [...spread(3, END.dct - 46, END.dct - 14), ...spread(4, duct(130), duct(300))] : [...spread(3, duct(230), duct(310)), ...Array(4).fill(Infinity)])],
  sugar: spread(8, 30, END.pct * 0.55),
});
const DOTS = [true, false].map((on) => { const f = fates(on); return [...plan(f.sodium, NA, 1), ...plan(f.water, WATER, 2), ...plan(f.sugar, SWEET, 3)]; }), TRIP = 26; // seconds from the glomerulus to the end
export function draw({ sec = 0, on = true, pick = null } = {}) {
  const c = new Canvas(W, H); c.data.set(still(on, pick).data); const p = pen(c);
  for (let j = 0; j < 9; j++) { const s = turn(j / 9 + sec / 11) * LOOP.len, [x, y, dx, dy] = LOOP.at(s); if (!pick || pick === 'vasa') disc(p, x, y, 2.2, 0.7, Math.atan2(dy, dx)); }
  for (const e of DOTS[on ? 0 : 1]) {
    const s = turn(e.start + sec / TRIP) * (ALL + 20), over = s - e.stop, at = Math.min(s, e.stop), id = at <= LINE.len ? which(at) : 'cd', [r, k] = SHAPE[id]; if (over > 26 || s > ALL) continue; if (pick && pick !== id && pick !== 'adh') continue;
    const [x, y, dx, dy] = route(at), inner = e.off * (r - 1.6) * 1.8, way = over > 0 ? lerp(inner, e.side * (r + k + 12), smooth(over / 22)) : inner; orb(p, x - dy * way, y + dx * way, 1.9, e.col, clamp(s / 6) * clamp((26 - over) / 8));
  }
  return c;
}
const spotAt = (x, y) => LINE.at(near(LINE, x, y)).slice(0, 2);
export const parts = { glomerulus: G, pct: spotAt(80, 42), desc: [62, 200], thin: [104, 262], thick: [104, 172], dct: spotAt(183, 35), cd: [240, 200], vasa: [176, 220] };
export function hit(x, y) {
  x = Math.floor(clamp(x, 0, W - 1)); y = Math.floor(clamp(y, 0, H - 1)); if (Math.hypot(x - G[0], y - G[1]) < RG + 4) return 'glomerulus'; let best = null, least = 17;
  for (let j = -16; j <= 16; j += 2) for (let i = -16; i <= 16; i += 2) { const X = x + i, Y = y + j, d = Math.hypot(i, j); if (X < 0 || Y < 0 || X >= W || Y >= H || d >= least) continue; const n = Y * W + X; if (FN.d[n] < 9) { least = d; best = which(FN.s[n]); } else if (FC.d[n] < 11) { least = d; best = 'cd'; } }
  for (let s = 0; s < LOOP.len; s += 3) { const [X, Y] = LOOP.at(s), d = Math.hypot(X - x, Y - y); if (d < least - 3) { least = d + 3; best = 'vasa'; } } return best;
}
