// Metal parts shared by every titanium picture: plates, sleeves, carbon fiber, power cores, flames and shock absorbers.
import { Canvas, curve, ramp, mix } from './pixel.js';
import { W, H, C, L, O, fan } from './tissue.js';
import { M, put, ring, tubeAlong, glowLine, halo, bolt } from './kit.js';

export const MID = 74, CARBON = ramp('#04060b', '#141b29', '#253046', '#3d4f6b', '#7d95b8');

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
