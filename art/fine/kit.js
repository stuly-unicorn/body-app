// Tools for the fine pictures of the body sections: 296 x 304 pixels, exactly twice as fine as the first ones, so any old
// coordinate times two is the same place. Everything is lit from the top left and shaded in 13 steps with a checkered edge between
// two shades, like the gut, the brain and the liver.
//
// Every tool draws with c.set, c.blend and c.get only, so it also works on clipped(c, mask).
import { Canvas as Plain, Mask, curve, fill, limb, ellipse, depth, ramp, hex, mix, noise } from '../pixel.js';
import { C } from '../tissue.js';
import { fine, soft, clamp, turn, TAU } from '../gut-kit.js';

// A canvas that also takes positions between two pixels.
export class Canvas extends Plain { get(x, y) { return super.get(Math.round(x), Math.round(y)); } }
export { Mask, mix, hex, noise, soft, clamp, turn, TAU, C };
export const FW = 296, FH = 304, N = 13;
export const lerp = (a, b, t) => a + (b - a) * t;
export const wave = (t) => (1 - Math.cos(t * TAU)) / 2; // 0 to 1 and back once per loop
export const done = (step, a, b) => Math.max(0, Math.min(b - a + 1, step - a + 1)); // how many of the steps a..b are done, with fractions
export const amount = (step, n) => done(step, n, n);
export const shades = (...colors) => fine(ramp(...colors), N);
export const tint = (colors, color, k) => colors.map((v) => mix(v, color, k));
export const between = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : a.map((v, i) => mix(v, b[i], k)));
export const FILM = hex('#04060b'), WHITE = hex('#ffffff'), INK = hex('#070a14');

export const P = {
  bone: shades('#2a2f48', '#6e6a78', '#a89f94', '#d0c6ac', '#eae2ca', '#fbf6e4', '#ffffff'),
  marrow: shades('#4a1420', '#8c2c34', '#c05448', '#e08a68', '#f6c49a'),
  muscle: shades('#2a0a18', '#5e1828', '#93303a', '#c04f4c', '#de7866', '#f4a68c', '#ffdcc8'),
  weak: shades('#221827', '#473248', '#6d4e60', '#8f6b76', '#ad8b8f', '#c9adaa', '#e6d3cc'), // a muscle that still has to come back
  tendon: shades('#3c1a36', '#864660', '#bd7484', '#e0a0a4', '#f4c8c0', '#ffe8dc', '#ffffff'),
  torn: shades('#2a0414', '#6e0c26', '#b01a34', '#e83c40', '#ff7a62', '#ffb498'),
  fresh: shades('#3a0b22', '#8a2c46', '#c85060', '#f08478', '#ffc0a8', '#fff0e0'), // newly knitted tissue
  cartilage: shades('#1a3450', '#4a7c9e', '#7fb4d0', '#b2dcea', '#dff4fa', '#ffffff'),
  titan: shades('#0c1322', '#2c3a54', '#4e627f', '#7389a8', '#9cb2cb', '#c8d8e8', '#ffffff'),
  chrome: shades('#0a1020', '#33435e', '#7c93b0', '#c9d8e8', '#5b708e', '#aabfd4', '#ffffff'),
  armor: shades('#050912', '#111b30', '#1d2f4e', '#2d4870', '#446a9c', '#6f98c8', '#b4d4f0'),
  carbon: shades('#04060a', '#0e131d', '#1a2230', '#2a3648', '#40526a', '#647c98', '#a2bad2'),
  copper: shades('#2a0f08', '#6a2c14', '#a85426', '#d98440', '#f6b878', '#ffe8c8'),
  gold: shades('#3e2204', '#80500a', '#bd8414', '#eab630', '#ffdc6a', '#fff4bc', '#ffffff'),
  cyan: shades('#052430', '#0a5468', '#10909e', '#22cce4', '#7deeff', '#d8fcff', '#ffffff'),
  blood: shades('#30040c', '#7a0c1c', '#bc1e2c', '#e8483c', '#ff8a6c', '#ffd0b8'),
  vein: shades('#0a1440', '#1c3484', '#3560c4', '#5c92ec', '#9cc6ff', '#e0f0ff'),
  nerve: shades('#3a2a06', '#8a6a14', '#d0a830', '#f6dc6c', '#fff6c4', '#ffffff'),
  gauze: shades('#4a475a', '#87818c', '#b4aca8', '#d6cec0', '#ece6d6', '#fbf8ee', '#ffffff'),
  guard: shades('#1c1440', '#4a3c8c', '#8878cc', '#bcb0f0', '#e4defc', '#ffffff'),
};
const FLESH = C.flesh, FLESH_IN = C.fleshIn, RIM = C.rim, HOT = hex('#e0182e'), EMBER = hex('#ff7a3c');
const chk = (x, y) => ((x + y) & 1 ? 0.25 : -0.25);
export const tone = (colors, v, x, y) => colors[Math.round(clamp(v + chk(x, y), 0, N - 1))];

// ---- shapes ------------------------------------------------------------------------------

export const up = (points) => points.map(([x, y]) => [x * 2, y * 2]); // coordinates of an old 148 x 152 picture
export const B = (points) => fill(FW, FH, curve(points, true, 12)); // a smooth closed shape through the points
export const L = (a, b, r1, r2 = r1) => limb(FW, FH, a, b, r1, r2); // a thick line, r1 at one end and r2 at the other
export const O = (x, y, rx, ry = rx) => ellipse(FW, FH, x, y, rx, ry);
export const join = (...masks) => masks.reduce((a, b) => a.or(b));
export const T = (points, r, closed = false) => { const p = curve(points, closed, 8), m = new Mask(FW, FH), f = typeof r === 'function' ? r : () => r; for (let i = 0; i + 1 < p.length; i++) limb(FW, FH, p[i], p[i + 1], f(i / (p.length - 1)), f((i + 1) / (p.length - 1)), m); return m; }; // a tube along a curve, r a number or (0..1) => number
export const slab = (mask, keep) => mask.map((i) => mask.d[i] && keep(i % FW, (i / FW) | 0)); // the part of a shape that passes a test
export const smooth = (points, detail = 10) => curve(points, false, detail);
// The same canvas, but only the pixels inside the mask can be changed.
export const clipped = (c, mask) => ({ w: c.w, h: c.h, data: c.data, get: (x, y) => c.get(x, y), set: (x, y, v) => { x = Math.round(x); y = Math.round(y); if (mask.has(x, y)) c.set(x, y, v); }, blend: (x, y, v, k) => { x = Math.round(x); y = Math.round(y); if (mask.has(x, y)) c.blend(x, y, v, k); } });
export const stamp = (c, layer, k = 1) => { for (let i = 0; i < layer.data.length; i++) { const v = layer.data[i]; if (v >= 0) { if (k >= 1 || c.data[i] < 0) c.data[i] = v; else c.data[i] = mix(c.data[i], v, k); } } };
export const sheet = (drawIt) => { const c = new Canvas(FW, FH); drawIt(c); return c; };

// Positions along a curve, evenly spaced: at(0..1) -> [x, y, angle].
export function track(points) {
  const p = curve(points, false, 12), d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const len = d.at(-1); return { len, points: p, at(t, side = 0) { const want = clamp(t) * len; let a = 0, b = d.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (d[m] <= want) a = m; else b = m; } const k = (want - d[a]) / (d[b] - d[a] || 1), dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], n = Math.hypot(dx, dy) || 1; return [lerp(p[a][0], p[b][0], k) - (dy / n) * side, lerp(p[a][1], p[b][1], k) + (dx / n) * side, Math.atan2(dy, dx)]; } };
}
// For every pixel of a tube: how far along it is (0..1) and how far to the side (-1..1).
export function tubeMap(points, r) {
  const t = track(points), f = typeof r === 'function' ? r : () => r, out = new Map(), n = Math.ceil(t.len * 1.6);
  for (let i = 0; i <= n; i++) { const s = i / n, R = f(s); for (let o = -Math.ceil(R * 1.6); o <= R * 1.6; o++) { const side = o / 1.6; if (Math.abs(side) > R) continue; const [x, y] = t.at(s, side), k = Math.floor(y) * FW + Math.floor(x); if (x >= 0 && y >= 0 && x < FW && y < FH && !out.has(k)) out.set(k, [s, side / R]); } }
  return Object.assign(out, { len: t.len, at: t.at });
}

// ---- light -------------------------------------------------------------------------------------

const lights = new WeakMap();
// How bright every pixel of a rounded shape is (0..1), and how deep inside it lies. Remembered per shape.
export function relief(mask, round = 10) {
  const known = lights.get(mask); if (known?.round === round) return known;
  const d = depth(mask, round), h = new Float32Array(d.length), lit = new Float32Array(d.length);
  mask.each((x, y) => { const i = y * FW + x; if (d[i]) h[i] = round * Math.sqrt(1 - (1 - Math.min(1, d[i] / round)) ** 2); });
  const s = new Float32Array(d.length), at = (x, y) => h[Math.min(FH - 1, Math.max(0, y)) * FW + Math.min(FW - 1, Math.max(0, x))];
  mask.each((x, y) => { let v = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += at(x + i, y + j); s[y * FW + x] = v / 9; });
  const S = (x, y) => (x < 0 || y < 0 || x >= FW || y >= FH ? 0 : s[y * FW + x]);
  mask.each((x, y) => { const edgeX = x < 1 || x > FW - 2, edgeY = y < 1 || y > FH - 2, gx = edgeX ? 0 : (S(x + 1, y) - S(x - 1, y)) / 2, gy = edgeY ? 0 : (S(x, y + 1) - S(x, y - 1)) / 2; lit[y * FW + x] = clamp((gx * 0.52 + gy * 0.6 + 0.62) / Math.hypot(gx, gy, 1)); });
  const made = { round, lit, d }; lights.set(mask, made); return made;
}
// The basic rounded shape: dark outline, 13 shades, a little texture, and blue X-ray light on the far edge.
//   round  how far the rounding reaches in from the edge.  grain  strength of the uneven surface.  rim  strength of the blue light
export function solid(c, mask, colors, { round = 10, bias = 0, grain = 0.5, rim = 0.35, outline = true, seed = 1, alpha = 1 } = {}) {
  const { lit, d } = relief(mask, round);
  if (outline) mask.grow(1).minus(mask).each((x, y) => c.blend(x, y, colors[0], 0.9 * alpha));
  mask.each((x, y) => {
    const i = y * FW + x, v = 0.6 + lit[i] * 10.6 + bias + (soft(x, y, 7, seed) - 0.5) * 2 * grain; let color = tone(colors, v, x, y);
    if (rim && d[i] < 2.4 && lit[i] < 0.34) color = mix(color, RIM, rim * (d[i] < 1.5 ? 1 : 0.5));
    if (alpha >= 1) c.set(x, y, color); else c.blend(x, y, color, alpha);
  });
}
// A shaded round bar from a to b, worked out directly from the distance to its middle line. Much quicker than solid(), so use it for things that move.
export function rod(c, a, b, r, colors, { outline = true, bias = 0, dark = 0, caps = true } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = r + (outline ? 1 : 0);
  for (let y = Math.floor(Math.min(a[1], b[1]) - R); y <= Math.max(a[1], b[1]) + R; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
    const px = x + 0.5 - a[0], py = y + 0.5 - a[1], s = px * ux + py * uy, k = clamp(s, 0, len); if (!caps && s !== k) continue;
    const ox = px - ux * k, oy = py - uy * k, d = Math.hypot(ox, oy); if (d > R) continue; if (d > r) { c.blend(x, y, colors[0], 0.9); continue; }
    const q = d / r, light = clamp((-(ox / r) * 0.52 - (oy / r) * 0.6 + 0.62 * Math.sqrt(1 - q * q))), color = tone(colors, 0.6 + light * 11.2 + bias, x, y); c.set(x, y, dark ? mix(color, INK, dark) : color);
  }
}
const BANDS = Array.from({ length: 9 }, (_, i) => (i / 7) ** 1.4);
export function halo(c, x0, y0, r, color, k = 0.6, over = true) { // soft light in flat bands. over = false only lights the empty film
  for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const v = (1 - Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r) * 7 + chk(x, y); if (v < 1) continue; const a = k * BANDS[Math.floor(v)], under = c.get(x, y); if (under < 0) c.set(x, y, mix(FILM, color, a)); else if (over) c.blend(x, y, color, a); }
}
export function sphere(c, x0, y0, r, colors, k = 1) { // a round, glossy body
  for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
    const dx = (x + 0.5 - x0) / r, dy = (y + 0.5 - y0) / r, d = Math.hypot(dx, dy); if (d > 1) continue; const z = Math.sqrt(1 - d * d);
    c.blend(x, y, tone(colors, d > 1 - 1.1 / r ? 0.8 : 1.8 + (-dx * 0.5 - dy * 0.6 + z * 0.62) * 9 + 3 * clamp((dx * 0.7 + dy * 0.7 - 0.4) / 0.5), x, y), k);
  }
  if (r > 2.4) { c.blend(x0 - r * 0.4, y0 - r * 0.45, WHITE, 0.85 * k); if (r > 5) c.blend(x0 - r * 0.4 + 1, y0 - r * 0.45, WHITE, 0.6 * k); }
}

// ---- skin and trouble -----------------------------------------------------------------------------

// The see-through body: X-ray blue, a lighter layer under the skin, and faint clouds of soft tissue.
export function flesh(c, skin, seed = 2) {
  const d = depth(skin, 14);
  skin.each((x, y) => { const e = d[y * FW + x], cloud = soft(x, y, 26, seed) * 0.6 + soft(x, y, 11, seed + 1) * 0.4, v = e < 2.5 ? 0.95 : e < 9 ? 0.62 * (1 - (e - 2.5) / 7) : 0; c.set(x, y, mix(mix(FLESH, INK, 0.12 + 0.2 * (1 - cloud)), FLESH_IN, clamp(v + (cloud > 0.62 ? 0.16 : 0) + chk(x, y) * 0.25))); });
}
export const skinLine = (c, skin, isHot = () => 0) => skin.edge().each((x, y) => c.set(x, y, mix(RIM, C.hotRim, clamp(Number(isHot(x, y))))));
export function skinInside(c, skin, k = 0.5) { const d = depth(skin, 7); skin.each((x, y) => { const e = d[y * FW + x]; if (e < 6) c.blend(x, y, RIM, (1 - e / 6) ** 2 * 0.4 * k); }); } // light caught by the skin in front of everything

// spots: [{ x, y, r, k }]. Returns the pixels, so a frame can let them throb: throb(c, list, t).
export function heat(c, skin, spots, strength = 1) {
  const list = [];
  for (const { x: cx, y: cy, r, k = 1 } of spots) if (k > 0) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (!skin.has(x, y)) continue; const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r + (soft(x, y, 13, 31) - 0.5) * 0.4, v = (1 - d) * 6 + chk(x, y); if (v < 0.6) continue;
    const a = clamp(Math.ceil(v) / 6) ** 0.9 * 0.78 * k * strength; c.blend(x, y, mix(HOT, EMBER, clamp((0.36 - d) * 1.6)), a); list.push(y * FW + x, a);
  }
  return list;
}
export const throb = (c, list, t, color = EMBER) => { const k = 0.32 * wave(t); for (let n = 0; n < list.length; n += 2) if (c.data[list[n]] >= 0) c.data[list[n]] = mix(c.data[list[n]], color, list[n + 1] * k); };
export function bruise(c, skin, spots, strength = 1) { // [{ x, y, rx, ry, k }]: purple in the middle, blue and a little green outside
  for (const s of spots) { const k = (s.k ?? 1) * strength; if (k <= 0) continue; for (let y = Math.floor(s.y - s.ry * 1.2); y <= s.y + s.ry * 1.2; y++) for (let x = Math.floor(s.x - s.rx * 1.2); x <= s.x + s.rx * 1.2; x++) { if (!skin.has(x, y)) continue; const d = Math.hypot((x - s.x) / s.rx, (y - s.y) / s.ry) + (soft(x, y, 9, 33) - 0.5) * 0.7 + (soft(x, y, 4, 34) - 0.5) * 0.25; if (d < 1) c.blend(x, y, d < 0.42 ? hex('#7a1f8e') : d < 0.72 ? hex('#5230a8') : hex('#3c6a78'), (d < 0.72 ? 0.72 : 0.4) * k * (0.8 + chk(x, y) * 0.5)); } }
}
// Defenders from the blood that patrol a sore area, with a few lost red cells. k fades them out. Draw this every frame.
export function defenders(c, skin, { x, y, r }, k, t, seed = 1, many = 5) {
  for (let i = 0; i < many + 5; i++) {
    const red = i >= many, a = noise(seed, i, 35) * TAU + Math.sin(t * TAU + i * 2.4) * 0.35, d = r * (0.22 + 0.62 * noise(seed, i, 36)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8, size = (red ? 2.4 : 4.6) * clamp(k * 1.6 - i * 0.07); if (size < 1.2 || !skin.has(Math.round(px), Math.round(py))) continue;
    if (red) { sphere(c, px, py, size, P.blood); c.blend(px, py, P.blood[2], 0.7); continue; }
    sphere(c, px, py, size, P.guard); for (let n = 0; n < 3; n++) { const b = i + n * 2.1 + t * TAU * (i % 2 ? 1 : -1); sphere(c, px + Math.cos(b) * size * 0.4, py + Math.sin(b) * size * 0.4, size * 0.34, [...P.guard.slice(0, 5), ...Array(8).fill(hex('#7a3cd0'))]); }
  }
}

// Repair cells that crawl back and forth along a tear and spin new thread. Every section shows them where the next tear will knit.
export function menders(c, points, t, seed = 1, many = 5) {
  const p = track(points); for (let i = 0; i < many; i++) {
    const place = (u) => p.at(0.5 + 0.46 * Math.sin(u * TAU + i * 1.9), (noise(seed, i, 37) - 0.5) * 13 + 3 * Math.sin(u * TAU * 2 + i)); let [x, y] = place(t); const r = 2.9 + (i % 2) * 0.6;
    for (let n = 1; n < 12; n++) { const [a, b] = place(t - n * 0.012); c.blend(a, b, P.tendon[11], 0.8 * (1 - n / 12)); } sphere(c, x, y, r, P.fresh); c.set(x, y, P.torn[2]); c.blend(x + 1, y, P.torn[2], 0.7);
  }
}

// ---- living tissue ----------------------------------------------------------------------------------------

// Ivory with fine pores, faint growth lines and a slightly glassy middle, so it looks like an X-ray and not like plastic.
export function bone(c, mask, { round = 12, seed = 3, glass = 0.16, colors = P.bone } = {}) {
  solid(c, mask, colors, { round, grain: 0.9, seed, bias: 0.1 });
  const { d, lit } = relief(mask, round);
  mask.each((x, y) => {
    const i = y * FW + x, e = d[i]; if (e < 2) return;
    if (e > round * 0.62 && glass) c.blend(x, y, mix(FLESH_IN, colors[8], 0.45), glass * clamp((e - round * 0.62) / (round * 0.3))); // the hollow middle
    const pore = noise(x, y, seed + 40); if (pore > 0.988) { c.blend(x, y, colors[3], 0.6); if (lit[i] > 0.4) c.blend(x + 1, y + 1, colors[12], 0.4); } else if (pore < 0.02) c.blend(x, y, colors[12], 0.4);
    if (Math.abs(e - 3.4) < 0.6 && lit[i] > 0.62) c.blend(x, y, colors[12], 0.4); // light along the hard outer layer
  });
}
export const cartilage = (c, mask, round = 5) => solid(c, mask, P.cartilage, { round, grain: 0.2 });

// The fibers of a muscle or a flat tendon that sweep from a wide origin to a narrow end.
//   a, b: its two edges, each listed from origin to insertion. Light falls on edge a.
const fanMaps = new WeakMap();
export function fanMap(def) {
  if (fanMaps.has(def)) return fanMaps.get(def);
  const a = track(def.a), b = track(def.b), K = Math.ceil(Math.max(a.len, b.len) * 1.5), at = new Map(); let wide = 0;
  for (let k = 0; k <= K; k++) { const [ax, ay] = a.at(k / K), [bx, by] = b.at(k / K), w = Math.hypot(bx - ax, by - ay), n = Math.ceil(w * 1.6) + 1; wide = Math.max(wide, w); for (let j = 0; j <= n; j++) { const u = j / n, x = Math.floor(lerp(ax, bx, u)), y = Math.floor(lerp(ay, by, u)); if (x >= 0 && y >= 0 && x < FW && y < FH) at.set(y * FW + x, [k / K, u, w]); } }
  const m = new Mask(FW, FH); for (const i of at.keys()) m.d[i] = 1;
  const made = { at, mask: m, len: (a.len + b.len) / 2, wide, point: (u, t) => { const [ax, ay] = a.at(t), [bx, by] = b.at(t); return [lerp(ax, bx, u), lerp(ay, by, u)]; } };
  fanMaps.set(def, made); return made;
}
const GAPS = [11, 9, 5.5, 0], tearGap = (p) => { const i = Math.min(2, Math.floor(p)); return lerp(GAPS[i], GAPS[i + 1], p - i); };
const knitting = (p, whole) => (p >= 3 ? whole : p < 1 ? between(P.torn, P.fresh, p * 0.6) : between(P.fresh, whole, (p - 1) / 2));
// A muscle. def also takes: tendon 0..1 (where red turns into tendon at the end), root 0..1 (the same at the start), strands (bundles).
//   progress 0..3 with def.tear 0..1: 0 torn across at that place, 1 first threads, 2 half joined, 3 whole
//   weak 0..1: how much it is still grayed out.  colors: the ramp for the red part, for example a level color
export function muscle(c, def, { progress = 3, weak = 0, colors = P.muscle, cord = P.tendon, seed = 5, alpha = 1 } = {}) {
  const { tear = 0.6, tendon = 1.1, root = -0.1 } = def, map = fanMap(def), strands = def.strands ?? Math.max(3, Math.round(map.wide / 7)), red = between(colors, P.weak, weak), pale = tint(cord, P.weak[7], weak * 0.35), raw = knitting(progress, red), gap = progress < 3 ? tearGap(progress) / map.len : 0;
  const cut = (t, s) => gap > 0 && Math.abs(t - tear) < gap + (noise(s, t < tear ? 5 : 6, seed) - 0.5) * (11 / map.len) * Math.min(1, gap * map.len / 5.5);
  const across01 = (t, u, w) => clamp(u * strands + (soft(t * map.len, u * 40, 22, seed) - 0.5) * Math.min(0.9, (6 * strands) / (w + 1)), 0, strands - 0.001), threadOf = (i, t, u, w) => { const q = across01(t, u, w), s = Math.floor(q); return s * 4 + (Math.floor(q * 4) % 4); }; // which bundle a pixel belongs to. Fibers bend a little, but never wobble
  let whole = map.mask; if (gap > 0) { whole = new Mask(FW, FH); for (const [i, [t, u, w]] of map.at) if (!cut(t, threadOf(i, t, u, w))) whole.d[i] = 1; } // an open tear has no outline across it
  whole.grow(1).minus(whole).each((x, y) => c.blend(x, y, red[0], 0.85 * alpha));
  for (const [i, [t, u, w]] of map.at) {
    const x = i % FW, y = (i / FW) | 0, q = across01(t, u, w), s = Math.floor(q), f = q - s, fineLine = Math.floor(q * 4); if (cut(t, s * 4 + (fineLine % 4))) continue;
    const across = Math.sin(clamp(0.06 + u * 0.94) * Math.PI), light = 3.1 + across * 3.8 + (0.42 - u) * 4.2, bundle = Math.sin(f * Math.PI) * 2.6 + (0.4 - f) * 1.7; // the whole belly is round, and so is every bundle in it
    let v = light + bundle + (noise(fineLine, Math.floor(t * map.len / 9), seed + 1) - 0.5) * 1.7; if (f < 0.13 && w > strands * 2.2) v -= 3.2; // dark lines between the bundles
    const isCord = t > tendon + (noise(s * 4 + (fineLine % 4), 9, seed) - 0.5) * 0.12 || t < root + (noise(s * 4 + (fineLine % 4), 8, seed) - 0.5) * 0.12;
    if (!isCord && (Math.floor(t * map.len + soft(x, y, 9, seed) * 3) % 4) === 0) v -= 0.7; // the fine cross stripes of muscle fibers
    if (isCord) v = 5.2 + across * 3.6 + (fineLine % 2 ? 1.5 : -0.9) + (noise(fineLine, Math.floor(t * map.len / 16), seed + 2) - 0.5) * 2;
    const near = progress < 3 ? clamp(1 - (Math.abs(t - tear) * map.len - gap * map.len) / 15) : 0; let color = tone(isCord ? pale : red, v, x, y); if (near > 0) color = mix(color, tone(raw, v, x, y), near);
    if (alpha >= 1) c.set(x, y, color); else c.blend(x, y, color, alpha);
  }
  if (progress < 3) threads(c, progress, seed, strands * 2, (u, k) => map.point(u, tear + (k - 0.5) * (gap * 2 + 9 / map.len)));
  return map.mask;
}
// Threads that reach across a tear from both sides, then cross-link. at(u 0..1 across, k 0..1 along) -> [x, y]
function threads(c, progress, seed, many, at) {
  for (let i = 0; i < many; i++) {
    const u = (i + 0.5) / many + (noise(i, 1, seed) - 0.5) * 0.06, reach = clamp(progress * 1.15 - noise(i, 2, seed) * 0.55 - (i % 2) * 0.5) / 2; if (reach <= 0) continue;
    for (const way of [0, 1]) for (let k = 0; k <= reach; k += 0.02) { const s = way ? 1 - k : k, [x, y] = at(clamp(u + Math.sin(s * 9 + i) * 0.02), s); c.set(x, y, P.tendon[i % 3 ? 10 : 12]); if (reach > 0.4) c.blend(x + 1, y, P.tendon[5], 0.6); }
    if (reach < 0.5) for (const s of [reach, 1 - reach]) { const [x, y] = at(u, s); c.set(x, y, WHITE); c.blend(x + 1, y, P.fresh[10], 0.7); c.blend(x, y + 1, P.fresh[10], 0.7); }
  }
}
// A ligament or a round tendon along a line of points: silky fibers with flared, gripping ends. r = half its width in the middle.
//   progress 0..3 with tear 0..1, like muscle().  flare 0 for a tendon that runs on past the edge
const bandMaps = new Map();
export function band(c, points, r, { progress = 3, tear = 0.5, colors = P.tendon, seed = 7, flare = 0.7 } = {}) {
  const key = `${points}/${r}/${flare}`; if (!bandMaps.has(key)) bandMaps.set(key, tubeMap(points, (s) => r * (0.86 + flare * Math.abs(2 * s - 1) ** 3)));
  const map = bandMaps.get(key), gap = progress < 3 ? tearGap(progress) / map.len * Math.min(1, map.len / 46) : 0, raw = knitting(progress, colors), m = new Mask(FW, FH), out = [], many = Math.max(4, Math.round(r * 1.5));
  for (const [i, [s, o]] of map) {
    const f = (o + 1) / 2 * many + Math.sin(s * map.len / 13) * 0.35, n = Math.floor(f); if (flare && (s < 0.03 || s > 0.97) && noise(n, s < 0.5 ? 1 : 2, seed) > 0.6) continue;
    if (gap > 0 && Math.abs(s - tear) < gap + (noise(n, s < tear ? 5 : 6, seed) - 0.5) * (12 / map.len) * Math.min(1, gap * map.len / 5)) continue;
    m.d[i] = 1; const v = 4.4 + Math.sqrt(1 - o * o) * 4 - o * 2.4 + ((f - n) < 0.3 ? -2.4 : 0.8) + (noise(n, Math.floor(s * map.len / 11), seed) - 0.5) * 2, near = progress < 3 ? clamp(1 - (Math.abs(s - tear) - gap) * map.len / 12) : 0; out.push(i, v, near);
  }
  m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.85));
  for (let q = 0; q < out.length; q += 3) { const i = out[q], x = i % FW, y = (i / FW) | 0; c.set(x, y, out[q + 2] > 0 ? mix(tone(colors, out[q + 1], x, y), tone(raw, out[q + 1], x, y), out[q + 2]) : tone(colors, out[q + 1], x, y)); }
  if (progress < 3) threads(c, progress, seed, Math.max(4, Math.round(r * 1.6)), (u, k) => map.at(tear + (k - 0.5) * (gap * 2 + 8 / map.len), (u * 2 - 1) * r * 0.85));
  return m;
}
// A blood vessel or a nerve. Draw it once; flow() or spark() moves something along it every frame.
export function vessel(c, points, r, colors = P.blood, alpha = 0.9) { const m = T(points, r); m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.55 * alpha)); solid(c, m, colors, { round: Math.max(2, r * 1.4), grain: 0.2, rim: 0, outline: false, alpha }); }
export function flow(c, points, t, { colors = P.blood, gap = 13, size = 1, k = 0.85, trips = 1 } = {}) { const p = points.len ? points : track(points), n = Math.max(1, Math.round(p.len / gap)); for (let i = 0; i < n; i++) { const [x, y] = p.at(turn((i + t * trips) / n)); c.blend(x, y, colors[11], k); if (size > 1) { c.blend(x + 1, y, colors[9], k * 0.8); c.blend(x, y + 1, colors[8], k * 0.7); } if (size > 2) { c.blend(x - 1, y, colors[9], k * 0.8); c.blend(x, y - 1, colors[10], k * 0.8); } } }
export function spark(c, points, t, { color = P.nerve[10], long = 0.12, k = 0.9, r = 1 } = {}) { const p = points.len ? points : track(points), n = Math.ceil(p.len * long); for (let i = 0; i < n; i++) { const s = turn(t) * (1 + long) - (i / n) * long; if (s < 0 || s > 1) continue; const [x, y] = p.at(s), a = k * (1 - i / n); c.blend(x, y, i < 2 ? WHITE : color, a); if (r > 1) { c.blend(x + 1, y, color, a * 0.6); c.blend(x, y + 1, color, a * 0.6); } } if (turn(t) < 1) { const s = turn(t) * (1 + long); if (s <= 1) { const [x, y] = p.at(s); halo(c, x, y, 5 * r, color, 0.5 * k); } } } // one pulse runs along it per loop

// ---- cracks, knots, bandage ---------------------------------------------------------------------------------

// sealed 0..1: gold flows along the crack from its first point. Move a glint along sealed ones with glint().
export function crack(c, points, sealed = 0, seed = 9) {
  const p = track(points), n = Math.ceil(p.len), at = (i) => { const [x, y, a] = p.at(i / n), j = (noise(i >> 2, 3, seed) - 0.5) * 2.6; return [x - Math.sin(a) * j, y + Math.cos(a) * j]; }, end = n * sealed;
  for (let i = 0; i <= n; i++) { const [x, y] = at(i), w = 1.5 * Math.sin(clamp(0.12 + (i / n) * 0.8) * Math.PI) + 0.4; if (i <= end) { for (let j = -5; j <= 5; j++) for (let q = -5; q <= 5; q++) { const d = Math.hypot(q, j); if (d < 5.2 && c.get(x + q, y + j) >= 0) c.blend(x + q, y + j, P.gold[7], 0.055 * (1 - d / 5.5)); } } else { for (let q = -w; q <= w; q++) c.set(x + q, y, P.torn[q < 0 ? 0 : 1]); c.blend(x + w + 1, y, WHITE, 0.55); c.blend(x - w - 1, y, P.bone[2], 0.5); if (i % 9 === 4) for (let q = 0; q < 5; q++) c.set(x + (i % 2 ? 1 : -1) * (q + 1), y + q * 0.7, P.torn[1]); } }
  for (let i = 0; i <= end; i++) { const [x, y] = at(i), w = 1.4 * Math.sin(clamp(0.12 + (i / n) * 0.8) * Math.PI) + 0.5; for (let q = -w - 1; q <= w + 1; q++) c.set(x + q, y, P.gold[Math.abs(q) > w ? 3 : q < 0 ? 11 : 8]); if (i % 9 === 4) for (let q = 0; q < 5; q++) c.set(x + (i % 2 ? 1 : -1) * (q + 2), y + q * 0.7, P.gold[7]); }
  if (sealed > 0 && sealed < 1) { const [x, y] = at(Math.floor(end)); halo(c, x, y, 8, P.gold[10], 0.8); }
}
export const glint = (c, points, t, color = P.gold[11]) => { const [x, y] = (points.len ? points : track(points)).at(turn(t)); for (const [i, j, k] of [[0, 0, 1], [1, 0, 0.7], [-1, 0, 0.7], [0, 1, 0.7], [0, -1, 0.7], [2, 0, 0.35], [-2, 0, 0.35], [0, 2, 0.35], [0, -2, 0.35]]) c.blend(x + i, y + j, i || j ? color : WHITE, k); };
// A hard, bunched lump in a muscle. tight 1 = hard and swollen, 0 = gone. angle = direction of the fibers in degrees.
export function knot(c, { x: cx, y: cy, r, long, angle = 80 }, tight, colors = P.muscle) {
  if (tight <= 0) return; const a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), tails = long * 1.5;
  for (let y = Math.floor(cy - tails); y <= cy + tails; y++) for (let x = Math.floor(cx - tails); x <= cx + tails; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, run = dx * ux + dy * uy, off = dx * uy - dy * ux, far = Math.abs(run) / tails; if (far >= 1 || c.get(x, y) < 0) continue; const half = r * (0.5 + 0.5 * tight) * (0.2 + 0.8 * Math.exp(-(Math.abs(run / (long * 0.66)) ** 3))) * (1 - far ** 4), u = off / half; if (Math.abs(u) > 1) continue; const hold = Math.min(1, tight * 1.15) * (far > 0.7 ? 1 - (far - 0.7) / 0.3 : 1), q = (u + 1) * r * 0.42 + 0.5 * tight * Math.sin(run * 0.34 + 1), f = q - Math.floor(q); c.blend(x, y, tone(colors, 2.2 + Math.sqrt(1 - u * u) * 3 - u * 1.8 + Math.sin(f * Math.PI) * 2 - (f < 0.16 ? 2.4 : 0) - run / long, x, y), hold); }
}
// One turn of bandage from a to b across the skin. keep 0..1 = how much of it is still on.
export function wrap(c, skin, a, b, r = 7.4, keep = 1, seed = 11) {
  if (keep <= 0) return; const end = [lerp(a[0], b[0], keep), lerp(a[1], b[1], keep)], m = L(a, end, r).and(skin.grow(2)), { lit } = relief(m, r), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  m.grow(2).minus(m).and(skin.grow(2)).each((x, y) => c.blend(x, y, INK, 0.5));
  m.each((x, y) => { const s = ((x - a[0]) * dx + (y - a[1]) * dy) / len, o = (-(x - a[0]) * dy + (y - a[1]) * dx) / len, thread = (Math.floor(s) + Math.floor(o)) % 2 ? 0.5 : -0.5, fold = Math.sin(s / 17 + seed) * 0.9 + (soft(x, y, 10, seed) - 0.5) * 1.6; let v = 2.2 + lit[y * FW + x] * 8.2 + thread * 1.5 + fold; if (Math.abs(Math.abs(o) - r + 1.8) < 0.6) v -= 2.2; if (Math.floor(s) % 4 === 0) v -= 0.9; if (o > r * 0.45) v -= 1.2; const under = c.get(x, y); c.set(x, y, mix(under < 0 ? FLESH : under, tone(P.gauze, v, x, y), 0.93)); });
}

// ---- machines ------------------------------------------------------------------------------------------------------

export function screw(c, x, y, r = 3) { // a round head with a six-sided socket
  for (let j = -Math.ceil(r + 1); j <= r + 1; j++) for (let i = -Math.ceil(r + 1); i <= r + 1; i++) { const d = Math.hypot(i, j); if (d > r + 0.8) continue; const v = d > r - 0.2 ? 0.6 : d < r * 0.42 ? 1.2 + (i + j > 0 ? 3 : 0) : 7.5 - (i * 0.6 + j * 0.7) * (5 / r); c.set(x + i, y + j, tone(P.titan, v, x + i, y + j)); }
}
// A machined plate: flat brushed top, bright and dark bevels, an engraved line inside the edge, screws, and grooves.
//   screws [[x, y], ...]   seams [[points], ...] grooves across it   vents [[x, y, w, h], ...] small slots
export function plate(c, mask, { screws = [], seams = [], vents = [], colors = P.titan, bevel = 4, engrave = 6, size = 3, seed = 13, shine = 0 } = {}) {
  const { lit, d } = relief(mask, bevel);
  mask.grow(2).minus(mask).each((x, y) => c.blend(x, y, INK, 0.45)); mask.grow(1).minus(mask).each((x, y) => c.blend(x, y, colors[0], 0.95));
  mask.each((x, y) => {
    const i = y * FW + x, e = d[i]; let v = e < bevel ? 0.8 + lit[i] * 11.4 : 6.7 + (soft(x, y * 7, 24, seed) - 0.5) * 2 + (noise(x >> 3, y, seed) - 0.5) * 1.1 + 2.5 * Math.sin((x * 0.7 + y) / 19 + seed); // broad soft reflections on brushed metal
    if (engrave && Math.abs(e - engrave) < 0.5) v -= 2.8; else if (engrave && Math.abs(e - engrave - 1) < 0.5) v += 1.4;
    if (shine) v += 4 * Math.max(0, 1 - Math.abs(((x + y * 0.6) / 60 - shine * 6) % 6) * 2.4);
    c.set(x, y, tone(colors, v, x, y));
  });
  for (const s of seams) { const p = track(s), n = Math.ceil(p.len * 1.3); for (let k = 0; k <= n; k++) { const [x, y] = p.at(k / n); if (mask.has(Math.round(x), Math.round(y))) { c.set(x, y, colors[1]); if (mask.has(Math.round(x + 1), Math.round(y + 1))) c.set(x + 1, y + 1, colors[11]); } } }
  for (const [x, y, w, h] of vents) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (mask.has(Math.round(x + i), Math.round(y + j))) c.set(x + i, y + j, j === h - 1 || i === w - 1 ? colors[11] : INK);
  for (const [x, y] of screws) if (mask.has(Math.round(x), Math.round(y))) screw(c, x, y, size);
}
// A muscle or any shape rebuilt from woven carbon fiber. Pass a fan definition (with a, b) or a mask.
export function carbon(c, what, { seed = 15, angle = 0.7, cap = true } = {}) {
  const map = what.d ? null : fanMap(what), mask = map ? map.mask : what, { lit, d } = relief(mask, 12), ca = Math.cos(angle), sa = Math.sin(angle), wide = map?.wide ?? 0;
  mask.grow(1).minus(mask).each((x, y) => c.blend(x, y, P.carbon[0], 0.95));
  mask.each((x, y) => { const i = y * FW + x, m = map?.at.get(i), p = m ? m[0] * map.len : x * ca + y * sa, q = m ? m[1] * wide : -x * sa + y * ca, a = Math.floor(p / 4), b = Math.floor(q / 4), over = (((a + b) % 4) + 4) % 4 < 2, f = over ? turn(q / 4) : turn(p / 4), v = 1.2 + lit[i] * 5.6 + (over ? 1.9 : 0) + Math.sin(f * Math.PI) * 1.5 + (d[i] < 1.5 ? -1 : 0) + 1.8 * Math.max(0, Math.sin((p + q * 0.5) / 26 + seed)) ** 6; const end = m && cap && ((what.tendon && m[0] > what.tendon) || (what.root && m[0] < what.root)); c.set(x, y, end ? tone(P.titan, 1 + lit[i] * 10 + (Math.floor(p) % 5 === 0 ? -2 : 0), x, y) : tone(P.carbon, v, x, y)); });
}
// A muscle rebuilt from bundles of carbon cord. Unlike carbon() it keeps the fibers, so it is still clear which muscle it is.
export const CORD = shades('#05080e', '#111a28', '#20304a', '#38506e', '#587a9e', '#8cb0d4', '#d8eafa');
export const cords = (c, def, { seed = 5, alpha = 1 } = {}) => muscle(c, def, { colors: CORD, cord: P.titan, seed, alpha });
// Light that runs along the fibers of a muscle. at: which fibers, 0 to 1 across. from, to: which part of their length.
const threadTracks = new Map();
export function glowFibers(c, def, t, { k = 1, at = [0.2, 0.5, 0.8], from = 0.06, to = 0.8, wide = 1, pulses = 1 } = {}) {
  const map = fanMap(def); at.forEach((u, i) => { const key = `${def.a}/${u}/${from}/${to}`; if (!threadTracks.has(key)) threadTracks.set(key, track(Array.from({ length: 12 }, (_, n) => map.point(u, lerp(from, to, n / 11))))); energy(c, threadTracks.get(key), t + i * 0.37, { k, wide, pulses }); });
}
export function cable(c, points, r = 4, { colors = P.carbon, ends = true, glow = 0 } = {}) { // braided, with metal fittings
  const map = tubeMap(points, r), m = new Mask(FW, FH); for (const i of map.keys()) m.d[i] = 1; m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.95));
  for (const [i, [s, o]] of map) { const p = s * map.len, a = turn((p + o * r) / 5), b = turn((p - o * r) / 5), v = 2 + Math.sqrt(1 - o * o) * 5 - o * 2.4 + (a < 0.5 !== b < 0.5 ? 2 : -0.6) + (a < 0.12 || b < 0.12 ? -1.6 : 0); c.set(i % FW, (i / FW) | 0, tone(colors, v, i % FW, (i / FW) | 0)); }
  if (glow) { const n = Math.ceil(map.len); for (let k = 0; k <= n; k++) { const [x, y] = map.at(k / n); c.blend(x, y, P.cyan[9], 0.8 * glow); } }
  if (ends) for (const s of [0, 1]) { const [x, y, a] = map.at(s), w = s ? -1 : 1, q = [x + Math.cos(a) * w * r * 2.2, y + Math.sin(a) * w * r * 2.2]; solid(c, L([x, y], q, r + 1.4), P.titan, { round: r + 1 }); screw(c, x, y, Math.max(2, r * 0.7)); }
}
// A coil spring from a to b around a rod. squeeze 0..1 presses it together from the b side.
export function spring(c, a, b, { r = 9, coils = 9, squeeze = 0, wire = 2, rod: rod_ = true, colors = P.titan } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], end = len * (1 - 0.3 * squeeze), pitch = end / coils;
  for (let k = 0; k < coils; k++) rod(c, at((k + 0.5) * pitch, r), at((k + 1) * pitch, -r), wire * 0.8, colors, { dark: 0.5 });
  if (rod_) rod(c, at(0), at(len), r * 0.36, P.chrome);
  for (let k = 0; k <= coils - 0.5; k++) rod(c, at(k * pitch, -r), at((k + 0.5) * pitch, r), wire, colors);
  return { at, end };
}
// A hydraulic piston from a (fixed) to b (its eye). out 0..1 = how far the rod is pushed out. lit 0..1 = glowing fluid.
export function piston(c, a, b, { r = 9, out = 0.5, lit = 0, t = 0, colors = P.titan } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], cut = len * (0.68 - 0.16 * out);
  rod(c, at(cut - r), at(len - r * 0.6), r * 0.42, P.chrome);
  rod(c, at(r * 0.4), at(cut), r, colors);
  { const [p, q] = [at(r * 1.7), at(cut - r * 1.5)], R = r * 0.46, n = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let y = Math.floor(Math.min(p[1], q[1]) - R); y <= Math.max(p[1], q[1]) + R; y++) for (let x = Math.floor(Math.min(p[0], q[0]) - R); x <= Math.max(p[0], q[0]) + R; x++) { const w = (x + 0.5 - p[0]) * ux + (y + 0.5 - p[1]) * uy, k = clamp(w, 0, n), d = Math.hypot(x + 0.5 - p[0] - ux * k, y + 0.5 - p[1] - uy * k); if (d > R) continue; c.set(x, y, d > R - 1 ? colors[1] : lit ? mix(P.armor[1], tone(P.cyan, 5 + 4 * wave((w / len) * 2 - t), x, y), lit) : tone(P.armor, 2.4, x, y)); } }
  for (const s of [r * 0.9, cut * 0.5, cut - r * 0.2]) rod(c, at(s, -r * 1.02), at(s, r * 1.02), 2.2, colors);
  rod(c, at(cut + 1, -r * 0.7), at(cut + 1, r * 0.7), 2.4, P.armor);
  for (const p of [a, b]) { sphere(c, p[0], p[1], r * 0.86, colors); screw(c, p[0], p[1], Math.max(2, r * 0.4)); }
}
export function gear(c, x0, y0, r, teeth, angle, { colors = P.titan, hub = true } = {}) { // turning it by 1 / teeth of a turn per loop makes a seamless loop: angle = t / teeth * TAU
  for (let y = Math.floor(y0 - r - 3); y <= y0 + r + 3; y++) for (let x = Math.floor(x0 - r - 3); x <= x0 + r + 3; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - angle, w = turn((a / TAU) * teeth), tip = w > 0.22 && w < 0.72 ? r : r - Math.max(2.2, r * 0.17); if (d > tip + 0.9) continue; if (d > tip) { c.set(x, y, colors[0]); continue; }
    const hole = turn((a / TAU) * 5), open = r > 11 && d > r * 0.36 && d < r * 0.66 && hole > 0.2 && hole < 0.8; let v = 6.8 - (dx * 0.5 + dy * 0.6) / r * 5 + (d > tip - 1.4 ? 2 : 0) + Math.sin(d * 1.5) * 0.35; if (open) { c.blend(x, y, INK, 0.8); continue; } if (r > 11 && Math.abs(d - r * 0.69) < 0.7) v -= 2.4; c.set(x, y, tone(colors, v, x, y));
  }
  if (hub) { sphere(c, x0, y0, r * 0.26, colors); screw(c, x0, y0, Math.max(1.6, r * 0.13)); }
}
// A round power core with turbine blades. power 0..1. t turns it.
export function reactor(c, x0, y0, r, power, t, { blades = 8, colors = P.titan } = {}) {
  if (power) halo(c, x0, y0, r * 2, P.cyan[7], 0.5 * power);
  solid(c, O(x0, y0, r), colors, { round: r * 0.3, grain: 0.3 }); solid(c, O(x0, y0, r * 0.8), P.armor, { round: r * 0.16, grain: 0 });
  const R = r * 0.68; for (let y = Math.floor(y0 - R); y <= y0 + R; y++) for (let x = Math.floor(x0 - R); x <= x0 + R; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy) / R; if (d > 1) continue; const f = turn((Math.atan2(dy, dx) / TAU) * blades + d * 1.5 - t); c.set(x, y, d < 0.3 ? tone(power ? P.cyan : P.carbon, power ? 8 + 4 * power * (1 - d * 2) : 4, x, y) : mix(tone(P.carbon, 1.5 + 6 * f, x, y), tone(P.cyan, 3 + 7 * f * (1.1 - d * 0.5), x, y), power * 0.9)); }
  const n = Math.max(6, Math.round(r / 2.6)); for (let k = 0; k < n; k++) { const a = (k / n) * TAU + 0.3; screw(c, x0 + Math.cos(a) * r * 0.9, y0 + Math.sin(a) * r * 0.9, Math.max(1.2, r * 0.07)); }
}
// A clear tube with glowing fluid that streams through it. Draw it every frame.
export function coolant(c, points, r, t, { colors = P.cyan, k = 1, trips = 2 } = {}) {
  const key = `tube${points}/${r}`; if (!bandMaps.has(key)) bandMaps.set(key, tubeMap(points, r)); const map = bandMaps.get(key), n = Math.max(1, Math.round(map.len / 30));
  for (const [i, [s, o]] of map) { const x = i % FW, y = (i / FW) | 0, q = Math.abs(o); c.blend(x, y, q > 0.78 ? P.titan[3] : tone(colors, 3.4 + (1 - q) * 2.6 + 3.6 * wave(s * n - t * trips) ** 2 + (o < -0.3 && o > -0.6 ? 2.6 : 0), x, y), (q > 0.78 ? 0.9 : 0.94) * k); }
}
// A thin line of energy in an engraved groove. k = how bright. Pulses run along it.
export function energy(c, points, t, { k = 1, color = P.cyan[8], wide = 1, pulses = 2 } = {}) { const p = points.len ? points : track(points), n = Math.ceil(p.len * 1.2); for (let i = 0; i <= n; i++) { const s = i / n, [x, y] = p.at(s), v = wave(s * pulses - t) ** 3; c.blend(x, y, mix(color, WHITE, 0.35 + 0.55 * v), k * (0.6 + 0.4 * v)); for (const [q, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.blend(x + q, y + j, color, k * (0.2 + 0.4 * v)); if (wide > 1) for (const [q, j] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]]) c.blend(x + q, y + j, color, k * (0.07 + 0.2 * v)); } }
// Heavy blue armor in layers, with a lit edge once it has power.
export function armor(c, mask, { seams = [], screws = [], power = 0, t = 0, vents = [] } = {}) { plate(c, mask, { colors: P.armor, bevel: 5, engrave: 8, seams, screws, vents, seed: 21 }); if (power) mask.shrink(3).edge().each((x, y) => c.blend(x, y, P.cyan[8], power * (0.45 + 0.4 * wave((x + y) / 150 - t) ** 2))); }
export function jet(c, x0, y0, angle, wide, long, t, colors = P.cyan) { // a steady flame in any direction (radians)
  const ux = Math.cos(angle), uy = Math.sin(angle); for (let y = Math.floor(y0 - long); y < y0 + long; y++) for (let x = Math.floor(x0 - long); x < x0 + long; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, f = (dx * ux + dy * uy) / long; if (f < 0 || f > 1) continue; const q = Math.abs(dy * ux - dx * uy) / (wide * (1 - f) ** 0.75 * (0.86 + 0.14 * Math.sin(f * 17 - t * TAU * 2)) || 1); if (q > 1) continue; const v = 12.5 - q * 5.5 - f * 5 + Math.sin(f * 26 - t * TAU * 3) * 1.1, color = tone(colors, v, x, y), k = clamp((1.12 - f) * 1.7) * clamp((1 - q) * 3), under = c.get(x, y); if (under < 0) c.set(x, y, mix(FILM, color, k)); else c.blend(x, y, color, k); }
}

// ---- a whole section ----------------------------------------------------------------------------------------------------

// Puts the parts of a section together and takes care of everything all sections share.
//   section({
//     id,
//     skin(a, b)      the outline as a mask. a and b are its two swellings, 1 = full, 0 = gone (steps 5 and 6)
//     sore            six sore areas, gone one per step (steps 1 to 6): { kind: 'heat' | 'bruise' | 'swell', x, y, r } or rx, ry for a bruise
//     wraps           [[from, to, step that removes it (23 or 24)], ...] turns of bandage
//     hot(x, y)       which part of the outline is angry red while it is swollen (returns true or 0..1)
//     still(c, k)     paints everything that stands still, back to front, for this step. Drawn once per step and kept
//     moving(c, k, t) paints what moves, every frame, but behind bandages and armor. t runs 0 to 1 and has to loop
//     over(c, k, t)   optional: paints what moves in front of everything, such as a power core on the armor
//     muscles(c, m)   the muscle picture: m = { step, colors (13 shades of the level color), cord, bone (pale ramps), skin }
//     front(c, k)     optional, still: things outside the skin or over its outline, such as armor
//     finish(c, k, t) optional, last: may return a different canvas, for example with the ground or lifted into the air (k.surface on the muscle picture)
//     focus(step)     where the change of a step happens: { kind, points }
//   })
// k = { step, skin, sore, heal(n) 0..1 for healing step n, knit(i) 0..3 for torn thing i (steps 7-9, 10-12, 13-15, 16-18),
//       weak (how gray the muscles still are, 1 to 0 at step 24), metal(n) 0..1 for titanium level n (1 to 24), level (0 to 24) }
export function section(def) {
  const skins = new Map(), kept = new Map(), { sore: SORE = [], wraps: WRAPS = [], hot = () => false } = def;
  const skinAt = (step) => { const a = 1 - amount(step, 5), b = 1 - amount(step, 6), key = `${a.toFixed(2)}/${b.toFixed(2)}`; if (!skins.has(key)) { if (skins.size > 16) skins.clear(); skins.set(key, def.skin(a, b)); } return skins.get(key); };
  const facts = (step) => ({ step, skin: skinAt(step), heal: (n) => amount(step, n), knit: (i) => done(step, 7 + i * 3, 9 + i * 3), weak: 1 - amount(step, 24), metal: (n) => amount(step, 24 + n), level: Math.max(0, step - 24), sore: SORE.map((s, i) => ({ ...s, k: 1 - amount(step, i + 1) })).filter((s) => s.k > 0) });
  function dress(c, step, skin) {
    for (const [a, b, off] of WRAPS) wrap(c, skin, a, b, 7.4, 1 - amount(step, off));
    const hang = amount(step, 23) * Math.min(1, (1 - amount(step, 24)) * 2.5), last = WRAPS.find((w) => w[2] === 24); // the loose end
    if (last && hang > 0.15) { const t = Math.min(1 - amount(step, 24), 0.86), x = lerp(last[0][0], last[1][0], t), y = lerp(last[0][1], last[1][1], t), pts = [[x - 2, y], [x + 12 * hang, y + 10], [x + 8 * hang, y + 10 + 22 * hang], [x + 18 * hang, y + 14 + 40 * hang]]; solid(c, T(pts, 4.4), P.gauze, { round: 5, rim: 0 }); }
  }
  function still(step) {
    const key = step.toFixed(3); if (kept.has(key)) return kept.get(key);
    const c = new Canvas(FW, FH), k = facts(step), warm = k.sore.filter((s) => s.kind !== 'bruise'), blue = k.sore.filter((s) => s.kind === 'bruise'), puffed = Math.max(1 - amount(step, 5), 1 - amount(step, 6));
    flesh(c, k.skin); heat(c, k.skin, warm); bruise(c, k.skin, blue); def.still(c, k); if (step <= 24) for (let i = 0; i < c.data.length; i++) if (!k.skin.d[i]) c.data[i] = -1; // while healing, nothing sticks out of the skin
    bruise(c, k.skin, blue, 0.5); const list = heat(c, k.skin, warm, 0.4);
    skinInside(c, k.skin); skinLine(c, k.skin, (x, y) => (puffed > 0.05 ? Number(hot(x, y)) * puffed : 0));
    const before = c.data.slice(); dress(c, step, k.skin); def.front?.(c, k); // front: things outside the skin or over its outline, such as armor
    const free = new Mask(FW, FH); for (let i = 0; i < before.length; i++) free.d[i] = before[i] === c.data[i] ? 1 : 0; // what no bandage or armor covers
    const made = { c, k, list, free }; kept.set(key, made); if (kept.size > 5) kept.delete(kept.keys().next().value); return made;
  }
  function draw(step, { t = 0 } = {}) {
    const { c: base, k, list, free } = still(step), c = new Canvas(FW, FH), under = clipped(c, free); c.data.set(base.data);
    if (list.length) throb(c, list, t); for (const [i, s] of k.sore.entries()) if (s.kind !== 'bruise') defenders(under, k.skin, { x: s.x, y: s.y, r: s.r }, s.k, t, i + 3);
    def.moving?.(under, k, t); if (step >= 6 && step < 18) menders(under, def.focus(Math.floor(step) + 1).points, t, Math.floor(step)); def.over?.(c, k, t); return def.finish ? def.finish(c, k, t) : c;
  }
  function surface(step, colors) {
    const c = new Canvas(FW, FH), skin = skinAt(step), ramp13 = fine(colors, N), pale = (n) => P.bone.map((b, i) => mix(b, ramp13[i], n));
    flesh(c, skin); def.muscles(c, { step, skin, colors: ramp13, cord: pale(0.3), bone: pale(0.18) }); c.data.forEach((v, i) => { if (v >= 0 && !skin.d[i]) c.data[i] = -1; });
    skinInside(c, skin); skinLine(c, skin); dress(c, step, skin); return def.finish ? def.finish(c, { ...facts(step), surface: true }, 0) : c;
  }
  const keep = ([x, y]) => [clamp(x, 4, FW - 5), clamp(y, 4, FH - 5)];
  const focus = (step) => { if (step <= 6 && !def.focus?.(step)) { const s = SORE[Math.max(0, Math.ceil(step) - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 16, s.y + 10], [s.x + 16, s.y - 10]].map(keep) }; } const f = def.focus(step); return { ...f, points: f.points.map(keep) }; };
  return { draw, focus, surface };
}
