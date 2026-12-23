// Metal parts shared by every titanium picture: plates, sleeves, carbon fiber, power cores, flames and shock absorbers.
import { Canvas, curve, line, ramp, mix } from './pixel.js';
import { W, H, C, B, L, O, fan, muscle } from './tissue.js';
import { M, put, ring, tubeAlong, glowLine, halo, bolt } from './kit.js';

// The darkest carbon is a touch lighter than the film, or the glow behind the picture would shine through it.
export const MID = 74, CARBON = ramp('#05070c', '#141b29', '#253046', '#3d4f6b', '#7d95b8');

export const plate = (c, mask, bolts = [], round = 3) => { put(c, mask, C.titan, round); for (const [x, y] of bolts) bolt(c, Math.round(x), Math.round(y)); };
// Part of a curved bone wrapped in metal, from f to g along its length.
export function sleeve(c, pts, r, f = 0.08, g = 0.92, bolts = true) {
  const p = curve(pts, false, 10), a = Math.round(f * (p.length - 1)), b = Math.round(g * (p.length - 1)), cut = p.slice(a, b + 1);
  tubeAlong(c, [cut[0], cut[Math.floor(cut.length / 3)], cut[Math.floor((cut.length * 2) / 3)], cut.at(-1)], r, C.titan, r + 0.6);
  if (bolts) for (const q of [cut[2], cut.at(-3)]) bolt(c, Math.round(q[0]), Math.round(q[1]));
}
// A muscle rebuilt from carbon fiber, with metal where its tendon was.
export function carbon(c, def, seed = 0) {
  const own = new Canvas(W, H); fan(own, def, 3, seed, { colors: CARBON });
  own.data.forEach((v, i) => {
    if (v < 0) return;
    const metal = C.tendon.indexOf(v), x = i % W, y = (i / W) | 0;
    c.data[i] = metal >= 0 ? C.titan[metal] : v !== CARBON[0] && (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? mix(v, CARBON[0], 0.28) : v; // woven look
  });
}
export function reactor(c, x, y, r, power, t) { // a round power core
  if (power) halo(c, x, y, r * 2.1, C.cyan[2], 0.3 + 0.25 * power);
  put(c, O(x, y, r), C.titan, 4); put(c, ring(x, y, r - 2, 2.4), C.armor, 2, { outline: false });
  for (let k = 0; k < 8; k++) { const a = ((k + t) / 8) * Math.PI * 2; bolt(c, Math.round(x + Math.cos(a) * (r - 2.6)), Math.round(y + Math.sin(a) * (r - 2.6))); }
  O(x, y, r - 5).each((px, py) => {
    const d = Math.hypot(px + 0.5 - x, py + 0.5 - y) / (r - 5), a = Math.atan2(py + 0.5 - y, px + 0.5 - x) / Math.PI / 2, blade = ((a * 6 + d * 0.9 - t * 2) % 1 + 1) % 1;
    c.set(px, py, !power ? (blade < 0.5 ? C.carbon[1] : C.carbon[2]) : d < 0.36 ? C.cyan[4] : blade < 0.35 ? C.cyan[3] : d > 0.86 ? C.cyan[1] : C.cyan[2]);
  });
}
export function flame(c, x, y, wide, long, t) { for (let j = 0; j < long; j++) { const f = j / long, half = wide * (1 - f) ** 0.7 * (0.85 + 0.15 * Math.sin(j * 1.7 + t * 12.6)); for (let i = -Math.ceil(half); i <= half; i++) { const d = Math.abs(i) / (half || 1); if (d <= 1) c.set(x + i, y + j, C.cyan[d < 0.35 && f < 0.6 ? 4 : d < 0.65 && f < 0.8 ? 3 : d < 0.9 ? 2 : 1]); } } }
// A shock absorber: a chrome rod slides into a cylinder, with a coil spring wound around both.
//   squeeze 0..1 pushes the spring together, lit makes the fluid inside glow
export function shock(c, a, b, { r = 5, coils = 8, squeeze = 0, lit = false, body = C.armor } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o];
  const top = 7 + squeeze * len * 0.1, end = len * 0.7, wide = r + 3.2, pitch = (end - top - 4) / coils;
  for (let k = 0; k < coils; k++) put(c, L(at(top + 3 + (k + 0.5) * pitch, wide - 1), at(top + 3 + (k + 1) * pitch, 1 - wide), 0.9), C.carbon, 1); // far side of the spring
  put(c, L(at(4), at(len * 0.6), r * 0.5), M.chrome, r * 0.6);
  put(c, L(at(len * 0.42), at(len - 6), r), body, r + 1);
  if (lit) glowLine(c, [at(len * 0.47, -0.5), at(len - 9, -0.5)]);
  for (let k = 0; k <= coils; k++) put(c, L(at(top + 3 + k * pitch, 1 - wide), at(top + 3 + (k + 0.5) * pitch, wide - 1), 1.3), C.titan, 1.6); // near side
  for (const s of [top, end + 2]) put(c, L(at(s, 1.5 - wide), at(s, wide - 1.5), 2.2), C.titan, 2.6);
  for (const s of [1, len - 1]) { const [x, y] = at(s); put(c, O(x, y, r * 0.75 + 1), C.titan, 3); bolt(c, Math.round(x), Math.round(y)); }
}

// ---- helpers for sections that are put together again from their parts ---------------------

export const metal = (c, mask, round) => put(c, mask, C.titan, round);
export const slab = (mask, keep) => mask.map((i) => mask.d[i] && keep(i % W, (i / W) | 0)); // the part of a shape that passes a test
// Carbon fiber for a muscle that is a plain shape instead of a fan.
export function weave(c, mask, angle) {
  muscle(c, mask, { angle, colors: CARBON, round: 6 });
  mask.shrink(1).each((x, y) => { if ((Math.floor(x / 2) + Math.floor(y / 2)) % 2) c.blend(x, y, CARBON[0], 0.28); });
}
export const cable = (c, { from, to, r }) => { put(c, L(from, to, r), C.carbon, r); line(...from, ...to, (x, y) => { if ((x + y) % 4 < 2) c.set(x, y, C.carbon[4]); }); for (const p of [from, to]) put(c, O(p[0], p[1], r + 0.8), C.titan, 3); };
// A bolted plate where a muscle holds on to the bone. turn = its tilt in degrees.
export function anchor(c, x, y, turn = 0, w = 7.5, h = 5) {
  const a = (turn * Math.PI) / 180, at = (i, j) => [x + i * Math.cos(a) - j * Math.sin(a), y + i * Math.sin(a) + j * Math.cos(a)];
  put(c, B([at(-w + 1, -h), at(w - 1, -h), at(w, 0), at(w - 1, h), at(1 - w, h), at(-w, 0)]), C.titan, 3.5);
  for (const i of [-w * 0.55, w * 0.5]) { const [px, py] = at(i, 0); bolt(c, Math.round(px), Math.round(py)); }
}
// Draws a muscle on its own sheet and lets the bones in `under` shine through it. Metal shines more than bone, as it does on a real X-ray.
export function over(c, under, see, drawIt) {
  const own = new Canvas(W, H); drawIt(own);
  own.data.forEach((v, i) => { if (v < 0) return; const b = under.data[i]; c.data[i] = b < 0 ? v : mix(v, b, C.titan.includes(b) ? Math.min(0.62, see * 1.8) : see); });
}
export const wave = (t) => (1 - Math.cos(t * Math.PI * 2)) / 2; // 0 to 1 and back, smoothly
export const outside = (skin, x, y) => !skin.has(x, y);
// The smooth pale blue lining where two bones meet, until metal covers it.
export const cartilage = (c, top, low, y0, y1) => { top.edge().each((x, y) => { if (y > y0) c.set(x, y, C.cartilage[3]); }); low.edge().each((x, y) => { if (y < y1) c.set(x, y, C.cartilage[2]); }); };
export const slice = (mask, y0, y1, x0 = -99, x1 = 999) => slab(mask, (x, y) => y >= y0 && y < y1 && x >= x0 && x < x1);
export function piston(c, a, b, drive, lit) { // drive 0..1: how far the rod is pushed out
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], end = len * (0.6 - 0.12 * drive);
  put(c, L(at(end - 6), at(len - 3), 3.4), M.chrome, 4);
  put(c, L(at(2), at(end - 8), 9), C.titan, 9);
  put(c, L(at(8), at(end - 14), 5.4), C.armor, 5);
  for (const s of [2, end - 7]) { put(c, L(at(s, -8), at(s, 8), 2.4), C.titan, 3); for (const o of [-7, 6]) { const [x, y] = at(s, o); bolt(c, Math.round(x), Math.round(y)); } }
  if (lit) glowLine(c, [at(11), at(end - 16)]); else line(...at(11), ...at(end - 16), (x, y) => c.set(x, y, C.armor[0]));
  put(c, L(at(len - 9, -3), at(len - 9, 3), 2), C.titan, 2); put(c, O(...at(len), 6), C.titan, 4); put(c, O(...at(len), 2.6), C.carbon, 2);
}
export function jet(c, x, y, a, wide, long, t) { // a flame in any direction
  const ux = Math.cos(a), uy = Math.sin(a);
  for (let py = Math.floor(y - long); py < y + long; py++) for (let px = Math.floor(x - long); px < x + long; px++) {
    const dx = px + 0.5 - x, dy = py + 0.5 - y, f = (dx * ux + dy * uy) / long; if (f < 0 || f > 1) continue;
    const d = Math.abs(dy * ux - dx * uy) / (wide * (1 - f) ** 0.7 * (0.85 + 0.15 * Math.sin(f * long * 1.7 + t * 12.6)) || 1);
    if (d <= 1) c.set(px, py, C.cyan[d < 0.4 && f < 0.6 ? 4 : d < 0.7 && f < 0.8 ? 3 : 2]);
  }
}
