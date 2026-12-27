// The whole liver for level 3: healthy, or with a gallstone stuck in the common bile duct. The liver itself is art/liver.js, untouched by any drink.
//   draw({ sec, block }) -> Canvas, W x H.   block: null, or 'stone'.   WIDE  how wide the duct is above and below the stone
import { hex } from '../pixel.js';
import { W, H, draw as liver } from '../liver.js';
import { shades, pen, orb, curve, clamp, lerp, smooth } from '../micro-kit.js';

export { W, H };
export const STONE = [168, 262], WIDE = { null: [3.6, 3.6], stone: [6.2, 2.4] };
const BILE = shades('#06180c', '#0e3a1a', '#1c6430', '#348a3c', '#64b44c', '#a4dc74', '#e4ffc0'), EMPTY = shades('#20241c', '#3c4434', '#606a50', '#8c9674', '#b8c09c', '#dce0c4'), GRAVEL = shades('#4a2c08', '#8c5c18', '#caa03c', '#ecd07c', '#fff6d0');
const DUCT = curve([[166.5, 181], [167, 200], [167.4, 226], [168, 262], [171, 282], [174, 300]]);
export function draw({ sec = 0, block = null } = {}) {
  const c = liver(0, { t: (sec / 6) % 1, clear: 1 }); if (!block) return c; const p = pen(c), free = (x, y, v, k) => { if (y > 180 && x < 176 + (y > 270 ? 6 : 0)) p(x, y, v, k); };
  for (let s = 0; s < DUCT.len; s += 0.5) { // the duct: wide and full above the stone, thin and pale below it
    const [x, y, dx, dy] = DUCT.at(s), above = y < STONE[1], r = above ? lerp(3.8, WIDE.stone[0], smooth(s / 26)) : lerp(WIDE.stone[0], WIDE.stone[1], smooth((y - STONE[1]) / 8)), col = above ? BILE : EMPTY;
    for (let o = -r - 1; o <= r + 1; o += 0.5) free(x - dy * o, y + dx * o, Math.abs(o) > r ? col[0] : col[Math.round(clamp(7 + (o / r) * 3.6 + (above ? 1.4 * Math.sin(s / 9 - sec * 0.7) : 0), 1, 12))]);
  }
  orb(p, ...STONE, 6, GRAVEL); for (const [i, j] of [[-2, 2], [2, -1], [1, 3], [-3, -1]]) p(STONE[0] + i, STONE[1] + j, hex('#7a5014'), 0.8);
  for (const [x, y, r] of [[126, 244, 3.8], [133, 241, 3.2], [131, 248, 3.4], [121, 240, 2.8]]) orb(p, x, y, r, GRAVEL, 0.92); // more stones in the gallbladder
  return c;
}
