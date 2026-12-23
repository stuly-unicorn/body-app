// Renders any close-up at the steps you list, side by side.
// Run: node samples/preview.js <art file name> <output.png> <scale> <step> [step ...]
import { Canvas } from '../art/pixel.js';
import { W, H, BG } from '../art/tissue.js';
import { savePng } from './png.js';
const [name, file, scale, ...steps] = process.argv.slice(2);
const { draw } = await import(`../art/${name}.js`), cols = Math.min(3, steps.length), rows = Math.ceil(steps.length / cols);
const c = new Canvas(W * cols, H * rows); c.data.fill(BG);
steps.forEach((s, i) => c.draw(draw(+s), (i % cols) * W, Math.floor(i / cols) * H));
savePng(file, c, +scale);
