// Draws the detailed body once and stores its shapes in art/figure/front.png and back.png, which the app loads.
// Run it again after a change in art/figure/ or art/body.js: node tools/make-figure.js, then npm run stamp.
import { savePng } from '../samples/png.js';
import { W, H } from '../art/figure/kit.js';
import { shape } from '../art/figure/shape.js';
const folder = process.argv[2] ?? new URL('../art/figure', import.meta.url).pathname;
for (const view of ['front', 'back']) { const s = shape(view); savePng(`${folder}/${view}.png`, { w: W, h: H, data: s.muscles }, 1); savePng(`${folder}/${view}-under.png`, { w: W, h: H, data: s.under }, 1); }
