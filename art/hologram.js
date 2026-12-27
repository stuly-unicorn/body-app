// The room around the body: a window frame and a floor, the ring the body stands on, and the table
// with its seven pads. It is see-through where the window is: the view behind it is art/space.png, made by tools/make-space.js.
// One pixel here is 1.5 points on the phone. Nothing in it moves, so it is drawn once for every screen size.
import { hex, ramp, mix, noise } from './pixel.js';

export const POINT = 1.5;
const LIGHT = hex('#4fe3ff'), BRIGHT = hex('#d8fbff'), PAD = hex('#1c5f80'), NIGHT = hex('#04050c'), DECK = ramp('#070b16', '#0c1424', '#142036', '#1d3050');
const FRAME = ramp('#04070d', '#0a111d', '#121d2f', '#1b2b43', '#263b5a'), FLOOR = ramp('#05070f', '#080d19', '#0d1424', '#131b30');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
const pick = (colors, v, x, y) => colors[Math.max(0, Math.min(colors.length - 1, Math.floor(v * (colors.length - 1) + bayer(x, y))))];

// All sizes in points. table: where the table starts. sill: the bottom of the window. feet: the middle of the ring.
// big: how much larger the pads are on an iPad. pads: [x, y] of each pad.
// Returns { w, h, rgba }, with alpha 0 to 255.
export function drawRoom({ width, height, table, sill, feet, stand, pads, big = 1 }) {
  const w = Math.ceil(width / POINT), h = Math.ceil(height / POINT), rgb = new Int32Array(w * h), alpha = new Float32Array(w * h), p = (v) => v / POINT, mid = (w - 1) / 2;
  const add = (x, y, color, a) => {
    x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
    const i = y * w + x, k = Math.min(1, a), all = k + alpha[i] * (1 - k); rgb[i] = mix(rgb[i], color, k / all); alpha[i] = all;
  };
  const soft = (x, y, a) => { x = Math.round(x); y = Math.round(y); add(x, y, LIGHT, Math.floor(a * 20 + bayer(x, y)) / 20); };
  const ring = (x, y, rx, ry, a) => { const seen = new Set(); for (let t = 0; t < Math.PI * 2; t += 0.5 / rx) { const i = Math.round(x + Math.cos(t) * rx), j = Math.round(y + Math.sin(t) * ry), k = j * w + i; if (!seen.has(k)) { seen.add(k); add(i, j, LIGHT, a); } } };
  const deck = Math.round(p(table)), foot = Math.round(p(feet)), ledge = Math.round(p(sill));

  // The window: a post on each side, clamps, and a sill with small lights. Below it lies the floor.
  const bar = (x0, y0, bw, bh, upright) => { for (let y = y0; y < y0 + bh; y++) for (let x = x0; x < x0 + bw; x++) add(x, y, pick(FRAME, 1 - Math.abs((upright ? (x - x0) / bw : (y - y0) / bh) - 0.28) * 1.25 + (noise(x >> 1, y >> 3, 3) - 0.5) * 0.12, x, y), 1); };
  bar(0, 0, 5, ledge, true); bar(w - 5, 0, 5, ledge, true);
  for (const y of [0.24, 0.62]) for (const x of [0, w - 10]) bar(x, Math.round(ledge * y), 10, 6, false);
  for (let y = ledge; y < deck; y++) for (let x = 0; x < w; x++) add(x, y, pick(FLOOR, 0.75 - ((y - ledge) / (deck - ledge)) * 0.5 - Math.abs(x - mid) / 500, x, y), 1);
  for (let k = -9; k <= 9; k++) for (let y = ledge; y < deck; y++) add(mid + k * (17 + (y - ledge) * 0.42), y, NIGHT, 0.6);
  for (const t of [0.26, 0.5, 0.78]) for (let x = 0; x < w; x++) add(x, ledge + t * (deck - ledge), NIGHT, 0.5);
  bar(0, ledge - 4, w, 8, false);
  for (let x = Math.round(mid) % 26; x < w; x += 26) { add(x, ledge - 1, LIGHT, 0.9); add(x + 1, ledge - 1, LIGHT, 0.5); }

  // The table, with a lit edge.
  for (let y = deck; y < h; y++) for (let x = 0; x < w; x++) add(x, y, DECK[Math.floor(Math.max(0, Math.min(2.99, 2.6 - (y - deck) / 26 + bayer(x, y) - 0.5)))], 1);
  for (let x = 0; x < w; x++) for (const [y, a] of [[-1, 0.3], [0, 1], [1, 0.35]]) add(x, deck + y, LIGHT, a);

  // The ring under the feet.
  const rx = p(stand), ry = 7;
  for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / (ry + 2)); if (d < 1) soft(mid + x, foot + y, 0.5 * (1 - d)); }
  ring(mid, foot, rx, ry, 0.9); ring(mid, foot, rx * 0.83, 5, 0.45);

  // The pads, with light rising from them.
  for (const [px, py] of pads) {
    const X = p(px), Y = p(py), tall = Math.min(40 * big, Y - deck);
    for (let y = -Math.floor(tall); y < 0; y++) { const r = 15 * big - y * 0.2; for (let x = -Math.floor(r); x <= r; x++) soft(X + x, Y + y, 0.05 + 0.28 * ((y + tall) / tall) ** 2); }
    const rx = 19 * big, ry = 4 * big; for (let y = -Math.floor(ry); y <= ry; y++) for (let x = -Math.floor(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d < 1) add(X + x, Y + y, d < 0.5 ? BRIGHT : PAD, 0.9); }
    ring(X, Y, rx, ry, 1); ring(X, Y, 22 * big, 5.4 * big, 0.4);
  }
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < rgb.length; i++) rgba.set([rgb[i] >> 16, (rgb[i] >> 8) & 255, rgb[i] & 255, Math.round(alpha[i] * 255)], i * 4);
  return { w, h, rgba };
}
