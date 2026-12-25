// Pictures to judge the detailed body while drawing it.
//   node tools/figure-preview.js <out.png> <section|all> [front|back]
// One section: the level colors at step 6, 14, 24 and the real view at 0, 8, 16, 24, 30, 36, 42, 48, enlarged. all: whole bodies.
import { Canvas } from '../art/pixel.js';
import { savePng } from '../samples/png.js';
import { SECTIONS } from '../data/sections.js';
const F = await import('../art/figure.js'), { shape } = await import('../art/figure/shape.js'); for (const v of ['front', 'back']) F.usePacked(v, shape(v));
const [out, id, only] = process.argv.slice(2), K = F.K;
const shot = (view, s, real, t = 0.3) => { const c = F.drawFigure(view, () => s, { real }); return real ? F.drawAlive(c, view, () => s, t) : c; };
if (id === 'all') { const list = [['front', 20, 0], ['front', 20, 1], ['back', 20, 0], ['back', 20, 1], ['front', 46, 1]], c = new Canvas(F.W * list.length, F.H); c.data.fill(0x05070d); list.forEach(([v, s, r], i) => c.draw(shot(v, s, r), i * F.W, 0)); savePng(out, c, 1); }
else {
  const views = ['front', 'back'].filter((v) => (!only || v === only) && (id === 'head' || F.bodyArea(v, id, SECTIONS.find((s) => s.id === id).paired ? 'left' : null).length)), list = [[6, 0], [14, 0], [24, 0], [0, 1], [8, 1], [16, 1], [24, 1], [30, 1], [36, 1], [42, 1], [48, 1]];
  const boxes = views.map((v) => { if (id === 'head') return [30 * K, 0, 82 * K, (v === 'front' ? 50 : 110) * K]; const a = F.bodyArea(v, id, SECTIONS.find((s) => s.id === id).paired ? 'left' : null), xs = a.map((p) => p[0]), ys = a.map((p) => p[1]), g = 5 * K; return [Math.min(...xs) - g, Math.min(...ys) - g, Math.max(...xs) + g, Math.max(...ys) + g]; });
  const wide = Math.max(...boxes.map((b) => b[2] - b[0])) + 8, tall = Math.max(...boxes.map((b) => b[3] - b[1])) + 8, cols = 6, c = new Canvas(wide * cols, tall * views.length * 2); c.data.fill(0x3a4250);
  views.forEach((v, r) => list.forEach(([s, real], i) => { const p = shot(v, s, real), [x0, y0, x1, y1] = boxes[r], ox = (i % cols) * wide + 4, oy = (r * 2 + Math.floor(i / cols)) * tall + 4; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = p.get(x, y); c.set(ox + x - x0, oy + y - y0, k < 0 ? 0x05070d : k); } }));
  savePng(out, c, Math.max(1, Math.min(4, Math.floor(1900 / c.w), Math.floor(1700 / c.h))));
  for (const v of views) { const b = F.drawFigure(v, () => 48, { real: true }); let n = 0; const t0 = performance.now(); while (n < 20) F.drawAlive(b, v, () => 48, n++ / 20); console.log(v, 'one moving frame of the whole body:', ((performance.now() - t0) / 20).toFixed(1), 'ms'); }
}
