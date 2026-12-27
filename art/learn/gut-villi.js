// The lining of the small intestine, for the lessons. The picture is art/gut-villi.js, healthy, or with flat villi and deep crypts as in celiac disease.
//   draw({ sec, on, pick }) -> Canvas, W x H.   on: true healthy, false celiac disease.   hit(x, y, on), parts: { id: [x, y] } (places that hold for both)
//   simple  the same picture for level 1, with fewer and larger parts
import * as A from '../gut-villi.js'; import { turn } from '../gut-kit.js'; import { dimmer, around } from './map.js';
export const { W, H } = A, STEP = 24, SICK = 6, LIFT = 40; // 24: the healthy lining. LIFT: how much deeper the crypts are in celiac disease, in pixels
export const look = (on) => (on === false ? { step: SICK, lift: LIFT } : { step: STEP, lift: 0 }), SHAPE = { true: A.shape(STEP), false: A.shape(SICK, LIFT) };
const dist = (pts, x, y) => { let least = 1e9; for (const [X, Y] of pts) least = Math.min(least, Math.hypot(X - x, Y - y)); return least; };
export function where(x, y, on = true) {
  if (x < 0 || y < 0 || x >= W || y >= H) return null; const s = SHAPE[on !== false], { step, lift } = look(on), q = A.place(s, x, y); if (y > A.FLOOR + 54) return 'below'; if (q.d < -s.brush - 1) return null; if (y > s.foot + 8 && q.d < A.SKIN) return 'crypt'; if (q.d < 1) return 'brush'; if (q.d < A.SKIN) return 'cell';
  const n = A.still(step, lift).nets.find((_, i) => i === q.i); if (!n) return null; if (dist(n.lact, x, y) < 4.4) return 'lacteal'; return Math.min(dist(n.up, x, y), dist(n.down, x, y)) < 5 ? 'capillary' : null;
}
const dim = dimmer(W, H, where); export const hit = around(where, 9);
const paint = (sec, on) => { const { step, lift } = look(on); return A.draw(step, { t: turn(sec / 9), lesson: true, lift }); };
export const draw = ({ sec = 0, on = true, pick = null } = {}) => dim(paint(sec, on), pick, on !== false);
// places in the third villus that belong to the same part in both pictures (tests/learn-gut.test.js checks them)
export const parts = { brush: [160, 246], cell: [170, 246], lacteal: [186, 262], capillary: [199, 262], crypt: [143, 312], below: [40, 352] };

const EASY = { brush: 'finger', cell: 'finger', lacteal: 'fat', capillary: 'blood', crypt: 'nursery' };
const easy = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return null; const id = where(x, y, true); if (id) return EASY[id] ?? null; return y < A.FLOOR - SHAPE.true.tall - 14 ? 'food' : null; };
const dimEasy = dimmer(W, H, easy);
export const simple = { W, H, parts: { food: [150, 60], finger: parts.cell, blood: parts.capillary, fat: parts.lacteal, nursery: parts.crypt }, hit: around(easy, 9), draw: ({ sec = 0, pick = null } = {}) => dimEasy(paint(sec, true), pick, 0) };
