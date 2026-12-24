// The room behind the body: a tall field of light, the ring it stands on, and the table with its five pads.
// One pixel here is 1.5 points on the phone. Nothing in it moves, so it is drawn once for every screen size.
import { Canvas, hex, ramp, mix } from './pixel.js';

export const POINT = 1.5;
const LIGHT = hex('#4fe3ff'), BRIGHT = hex('#d8fbff'), GRID = hex('#5a86b8'), PAD = hex('#1c5f80'), TOP = hex('#04050c'), LOW = hex('#0a1122'), DECK = ramp('#070b16', '#0c1424', '#142036', '#1d3050');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;

// All sizes in points. table: where the table starts. feet: the middle of the ring. pads: [x, y] of each pad.
// head: how far down the text beside the head reaches.
export function drawRoom({ width, height, table, feet, stand, pads, head }) {
  const w = Math.ceil(width / POINT), h = Math.ceil(height / POINT), c = new Canvas(w, h), p = (v) => v / POINT, mid = (w - 1) / 2;
  const add = (x, y, color, a) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h && a > 0) c.blend(x, y, color, Math.min(1, a)); };
  const soft = (x, y, a) => { x = Math.round(x); y = Math.round(y); add(x, y, LIGHT, Math.floor(a * 20 + bayer(x, y)) / 20); };
  const ring = (x, y, rx, ry, a) => { const seen = new Set(); for (let t = 0; t < Math.PI * 2; t += 0.5 / rx) { const i = Math.round(x + Math.cos(t) * rx), j = Math.round(y + Math.sin(t) * ry), k = j * w + i; if (!seen.has(k)) { seen.add(k); add(i, j, LIGHT, a); } } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.data[y * w + x] = mix(TOP, LOW, y / h);

  const deck = Math.round(p(table)), foot = Math.round(p(feet)), L = Math.round(p(21)), R = w - 1 - L, half = (R - L) / 2;
  for (let y = 8; y < deck; y += 12) for (let x = Math.round(mid) % 12; x < w; x += 12) add(x, y, GRID, 0.2);
  // The field of light, with fine lines like an old screen.
  for (let y = 0; y < deck - 3; y++) for (let x = L; x <= R; x++) soft(x, y, (0.035 + 0.2 * Math.abs((x - mid) / half) ** 7 + 0.2 * (y / deck) ** 7 + 0.1 * Math.max(0, 1 - y / 70)) * (y % 3 === 2 ? 1.5 : 1));
  for (const [x, s] of [[L, 1], [R, -1]]) {
    for (let y = 0; y < deck - 4; y++) if (y % 12 < 10) { add(x, y, LIGHT, 0.85); add(x + s, y, LIGHT, 0.25); }
    const a = Math.round(p(head)) + 14, b = deck - 20;
    for (let k = 0; k < 11; k++) for (const [y, d] of [[a, 1], [b, -1]]) { add(x + s * (6 + k), y, BRIGHT, 0.8); if (k) add(x + s * 6, y + d * k, BRIGHT, 0.8); }
    for (let y = a + 18, n = 0; y < b - 14; y += 8, n++) for (let k = 0; k < (n % 5 ? 3 : 6); k++) add(x + s * (4 + k), y, LIGHT, 0.5);
  }

  // The table, with a lit edge.
  for (let y = deck; y < h; y++) for (let x = 0; x < w; x++) c.data[y * w + x] = DECK[Math.floor(Math.max(0, Math.min(2.99, 2.6 - (y - deck) / 26 + bayer(x, y) - 0.5)))];
  for (let x = 0; x < w; x++) for (const [y, a] of [[-1, 0.3], [0, 1], [1, 0.35]]) add(x, deck + y, LIGHT, a);

  // The ring under the feet.
  const rx = p(stand), ry = 7;
  for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / (ry + 2)); if (d < 1) soft(mid + x, foot + y, 0.5 * (1 - d)); }
  ring(mid, foot, rx, ry, 0.9); ring(mid, foot, rx * 0.83, 5, 0.45);

  // The pads, with light rising from them.
  for (const [px, py] of pads) {
    const X = p(px), Y = p(py), tall = Math.min(40, Y - deck);
    for (let y = -Math.floor(tall); y < 0; y++) { const r = 15 - y * 0.2; for (let x = -Math.floor(r); x <= r; x++) soft(X + x, Y + y, 0.05 + 0.28 * ((y + tall) / tall) ** 2); }
    for (let y = -4; y <= 4; y++) for (let x = -19; x <= 19; x++) { const d = Math.hypot(x / 19, y / 4); if (d < 1) add(X + x, Y + y, d < 0.5 ? BRIGHT : PAD, 0.9); }
    ring(X, Y, 19, 4, 1); ring(X, Y, 22, 5.4, 0.4);
  }
  return c;
}
