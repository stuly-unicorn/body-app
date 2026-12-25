// The blocks around the achievements: gold once reached, stone with bright ore for the next one, plain stone for the rest.
import { Canvas, hex, mix, noise } from './pixel.js';

export const EDGE = 5; // how thick the frame is, in art pixels
const STONE = ['#28313d', '#333e4b', '#3d4958', '#495767'].map(hex), GOLD = ['#a8740f', '#cf951d', '#eab630', '#f8d65c'].map(hex);
const [WHITE, BLACK, DEEP, GEM, SHINE] = ['#ffffff', '#04060b', '#0b5f78', '#25cdea', '#d4fcff'].map(hex);
const ORES = [['.gg.', 'gsgd', 'ggdd', '.dd.'], ['gg.', 'sgd', '.dd'], ['sg', 'gd']], CRACK = [[0, 0], [1, 0], [2, 1], [3, 1], [4, 2], [4, 3]];

// The small gold block with a star that opens all achievements from the main screen.
const STAR = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.##...##.', '.#.....#.'];
export function badge() {
  const n = 13, c = new Canvas(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((x === 0 || x === n - 1) && (y === 0 || y === n - 1)) continue;
    c.set(x, y, x === 0 || y === 0 ? GOLD[3] : x === n - 1 || y === n - 1 ? mix(GOLD[0], BLACK, 0.35) : GOLD[noise(x >> 1, y >> 1, 3) > 0.6 ? 1 : 0]);
  }
  STAR.forEach((row, y) => [...row].forEach((k, x) => { if (k === '#') c.set(x + 2, y + 2, y < 5 ? WHITE : hex('#ffe9a8')); }));
  return c;
}

// kind: 'reached', 'next' or 'later'. The middle stays empty, because the picture and the text go there.
export function block(kind, w, h) {
  const c = new Canvas(w, h), tones = kind === 'reached' ? GOLD : STONE, inside = (x, y) => x >= EDGE && y >= EDGE && x < w - EDGE && y < h - EDGE;
  const put = (x, y, color) => { if (x > 0 && y > 0 && x < w - 1 && y < h - 1 && !inside(x, y)) c.set(x, y, color); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (inside(x, y)) continue;
    const n = noise(x >> 1, y >> 1, 3) * 0.7 + noise(x, y, 5) * 0.3, streak = kind === 'reached' && (x + y) % 29 < 4;
    c.set(x, y, tones[Math.min(3, Math.floor(n * 3.4) + (streak ? 1 : 0))]);
  }
  // Along the frame: ore in the next block, cracks in the others.
  const around = 2 * (w + h) - 4 * EDGE;
  if (kind !== 'reached') for (let d = 8, i = 0; d < around - 6; i++, d += (kind === 'next' ? 6 : 17) + Math.floor(noise(i, 1, 8) * 12)) {
    const [x, y] = d < w ? [d, 0] : d < w + h - EDGE ? [w - EDGE, d - w + 1] : d < 2 * w + h - 2 * EDGE ? [2 * w + h - 2 * EDGE - d, h - EDGE] : [0, around - d];
    const down = Math.floor(noise(i, 2, 8) * 3); // uneven, the way ore sits in rock
    if (kind === 'next') ORES[Math.floor(noise(i, 3, 8) * 3)].forEach((row, j) => [...row].forEach((k, m) => { if (k !== '.') put(x + m, y + j + down, k === 's' ? SHINE : k === 'g' ? GEM : DEEP); }));
    else for (const [a, b] of CRACK) put(x + a, y + b, mix(tones[0], BLACK, 0.45));
  }
  // Light falls from the top left: the block stands out, and its window is cut in.
  const tint = (x, y, to, k) => c.set(x, y, mix(c.get(x, y), to, k));
  for (let x = 0; x < w; x++) { tint(x, 0, WHITE, 0.38); tint(x, h - 1, BLACK, 0.6); if (x >= EDGE - 1 && x <= w - EDGE) { tint(x, EDGE - 1, BLACK, 0.6); tint(x, h - EDGE, WHITE, 0.22); } }
  for (let y = 1; y < h - 1; y++) { tint(0, y, WHITE, 0.38); tint(w - 1, y, BLACK, 0.6); if (y >= EDGE && y < h - EDGE) { tint(EDGE - 1, y, BLACK, 0.6); tint(w - EDGE, y, WHITE, 0.22); } }
  for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) c.data[y * w + x] = -1;
  return c;
}
