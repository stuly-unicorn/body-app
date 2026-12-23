// Draws the app icon from the body map: head and shoulders on film, with clear space all around so the
// rounded corners of a phone icon never cut into it. Run: node tools/make-icons.js
import { Canvas, hex } from '../art/pixel.js';
import { drawBody, stepColors } from '../art/body.js';
import { savePng } from '../samples/png.js';

const steps = { neck: 18, shoulders: 3, chest: 24, upperBack: 24 }, FILM = hex('#0a1122'), RIM = hex('#4a7fc0');
const body = drawBody('front', (id) => stepColors(steps[id] ?? 24));
const MIDDLE = 56, TOP = 2, SIZE = 50; // a square of the body map, in art pixels: skull, neck and the tops of the shoulders

// Trim the shoulders and chest in a soft curve, like a bust, and close the outline along the cut.
const bust = new Canvas(SIZE, SIZE), half = SIZE / 2;
const inside = (x, y) => {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || body.get(MIDDLE - half + x, TOP + y) < 0) return false;
  const u = Math.abs(x + 0.5 - half) / half, v = Math.max(0, (y + 0.5 - 30) / (SIZE - 30));
  return u ** 3.2 + v ** 3.2 <= 1;
};
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (inside(x, y)) {
  const cut = [[1, 0], [-1, 0], [0, 1]].some(([i, j]) => !inside(x + i, y + j)) && y > 30;
  bust.set(x, y, cut ? RIM : body.get(MIDDLE - half + x, TOP + y));
}
for (const [size, px] of [[180, 3], [192, 3], [512, 8]]) {
  const c = new Canvas(size, size); c.data.fill(FILM);
  c.draw(bust, Math.round((size - SIZE * px) / 2), Math.round((size - SIZE * px) / 2), px);
  savePng(new URL(`../icons/icon-${size}.png`, import.meta.url).pathname, c);
}
