// The microbes that this week's points bring in. They fall into the stomach and float there on the lake until Monday.
import { W, H, TAU, clamp, glow } from './gut-kit.js';
import { mix } from './pixel.js';
import { lerp } from './tissue.js';
import { N } from './gut-towers.js';
import { citizen } from './gut-microbe.js';

// Which microbe belongs to which food. A point without a tag brings a rod.
export const kindOf = (tag) => ({ fermented: 1, fiber: 4, new: 2 })[tag] ?? 0;
const SPOTS = [[236, 94], [212, 95], [259, 94], [224, 109], [248, 107], [200, 106], [176, 107], [152, 103]], WATER = 91;

// kinds: one for every point, oldest first. The newest one can still be on its way down: fall runs 0 to 1.
export function drawGuests(c, kinds, t, fall = 1) {
  const p = (x, y, color, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; c.data[i] = k >= 1 ? color : mix(c.data[i], color, k); };
  kinds.slice(-SPOTS.length).forEach((kind, k, list) => {
    const [x0, y0] = SPOTS[k], newest = k === list.length - 1 && fall < 1, w = t * TAU + k * 1.9, s = kind === 4 ? 0.95 : 1.1, before = c.data.slice(60 * W, 124 * W);
    let x = x0, y = y0 + Math.sin(w) * 0.9;
    if (newest) { // down the throat, then a jump into the lake
      const u = fall ** 1.3; if (u < 0.35) { x = lerp(193, 205, u / 0.35); y = lerp(-4, 34, u / 0.35); } else { const v = (u - 0.35) / 0.65; x = lerp(205, x0, v); y = lerp(34, y0, v * v) - Math.sin(v * Math.PI) * 12; }
    }
    glow(p, x, y - 8, 14, N.amber, 0.5); citizen(p, kind, x, y, s, w, { legs: false, look: x0 < 236 ? 0.4 : -0.4, mouth: 1.6, wave: Math.sin(w) || 0.01 });
    if (newest && fall < 0.9) return;
    for (let yy = Math.max(WATER, Math.round(y) - 3); yy < Math.min(123, y + 5); yy++) for (let xx = Math.floor(x - 15); xx < x + 15; xx++) { const i = yy * W + xx, old = before[(yy - 60) * W + xx]; if (c.data[i] !== old) c.data[i] = mix(c.data[i], old, 0.62); } // the part under water
    const ring = newest ? clamp((fall - 0.9) / 0.1) : 0; for (let i = -9; i <= 9; i++) if (Math.abs(i) > 5) p(x + i * (1 + ring), Math.max(WATER, y - 1) + (Math.abs(i) > 7 ? 0 : 1), N.white, 0.7);
  });
  return c;
}
