// Draws the app icon from the body map: the skull and shoulders on film. Run: node tools/make-icons.js
import { Canvas, hex } from '../art/pixel.js';
import { drawBody, stepColors } from '../art/body.js';
import { savePng } from '../samples/png.js';

const steps = { neck: 18, shoulders: 3, chest: 24, upperBack: 24 };
const body = drawBody('front', (id) => stepColors(steps[id] ?? 24));
for (const [size, px] of [[180, 3], [192, 3], [512, 8]]) {
  const n = Math.ceil(size / px), c = new Canvas(size, size); c.data.fill(hex('#0a1122'));
  const x0 = 56 - Math.floor(n / 2), y0 = 3 - Math.max(0, Math.floor((n - 58) / 2));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = body.get(x0 + Math.floor(x / px), y0 + Math.floor(y / px)); if (v >= 0) c.data[y * size + x] = v; }
  savePng(new URL(`../icons/icon-${size}.png`, import.meta.url).pathname, c);
}
