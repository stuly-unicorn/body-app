// Darkens everything but one part of a picture. where(x, y, state) says which part a place belongs to; the answers are kept, two pixels at a time.
import { mix, hex } from '../pixel.js';
const NIGHT = hex('#0c1220');
export function dimmer(W, H, where) {
  const maps = new Map(), w = Math.ceil(W / 2);
  return (c, pick, state) => {
    if (!pick) return c; if (!maps.has(state)) { const m = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) m.push(where(x + 1, y + 1, state)); maps.set(state, m); }
    const m = maps.get(state); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[(y >> 1) * w + (x >> 1)] !== pick) { const i = y * W + x; c.data[i] = mix(c.data[i], NIGHT, 0.55); } return c;
  };
}
// The nearest place with something to name, for a finger that lands a little beside it
export const around = (where, reach) => (x, y, state) => { const own = where(x, y, state); if (own) return own; for (let r = 2; r <= reach; r += 2) for (let a = 0; a < 16; a++) { const id = where(x + Math.cos(a * 0.3927) * r, y + Math.sin(a * 0.3927) * r, state); if (id) return id; } return null; };
