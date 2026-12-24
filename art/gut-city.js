// Puts the stages of the living gut together. Each stage has its own file and says what stands still and what moves:
//   gut-life.js 17-24 microbes, gut-settle.js 25-33 first homes and reactor, gut-rise.js 34-43 high-rises and traffic, gut-finale.js 44-48.
// Every pixel remembers how near it is (z), so a car can pass behind one tower and in front of the next.
import { mix } from './pixel.js';
import { done, amount } from './tissue.js';
import { W, H, DECK, pen, turn, clamp } from './gut-kit.js';
import * as life from './gut-life.js';
import * as settle from './gut-settle.js';
import * as rise from './gut-rise.js';
import * as finale from './gut-finale.js';

const STAGES = [life, settle, rise, finale];
let rows = null;
function groundOf({ COLON, HOLLOW }) { // the ground and the ceiling in every part of the large intestine, for each x
  if (rows) return rows;
  const range = (a, b) => (x, y) => { const s = COLON.S[y * W + x]; return HOLLOW.has(x, y) && s > a && s < b; };
  const low = (inside) => Array.from({ length: W }, (_, x) => { for (let y = H - 1; y > 0; y--) if (inside(x, y)) return y; return 0; }), high = (inside) => Array.from({ length: W }, (_, x) => { for (let y = 0; y < H; y++) if (inside(x, y)) return y; return 0; });
  const across = range(132, 360), pit = low(range(-1, 60));
  return (rows = { floor: low(across), roof: high(across), lower: low(range(516, 640)).map((y) => Math.min(y, 348)), cave: high(range(540, 700)), pit, pitRow: Array.from({ length: W }, (_, x) => pit[clamp(x, 27, 72)]), deckRow: Array(W).fill(DECK) });
}

// What every stage gets to work with.
//   S(n)              0 to 1: how far step n is done
//   on(clip, layer)   a pen for things that stand still: they hide what is farther away
//   at(layer, clip)   a pen for things that move: they are hidden by what is nearer
function tools(c, z, step, t, place, clip, blinks) {
  const S = (n) => amount(step, n);
  return {
    c, z, step, t, place, clip, blinks, S, ground: groundOf(place), power: done(step, 31, 33) / 3, fire: S(48),
    on: (shape, layer) => { const p = pen(c, z, shape, layer, true); p.at = (x, y) => (shape.has(Math.floor(x), Math.floor(y)) ? Math.floor(y) * W + Math.floor(x) : -1); return p; },
    at: (layer, shape = place.HOLLOW) => pen(c, z, shape, layer),
  };
}
export function buildStages(c, z, step, place, clip) {
  const { COLON, HOLLOW, POUCH } = place, blinks = [], k = tools(c, z, step, 0, place, clip, blinks);
  for (const stage of STAGES) if (step > stage.FROM - 1) stage.still(k);
  if (k.power) { // very bright pixels light up their neighbors a little
    const from = c.data.slice(), lit = (v) => Math.max(v >> 16, (v >> 8) & 255, v & 255) > 235 && Math.min(v >> 16, (v >> 8) & 255, v & 255) < 190;
    for (const m of [HOLLOW, POUCH]) m.each((x, y) => { const v = from[y * W + x]; if (lit(v)) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (m.has(x + i, y + j) && !lit(from[(y + j) * W + x + i])) c.data[(y + j) * W + x + i] = mix(c.data[(y + j) * W + x + i], v, 0.2 * k.power); });
  }
  const edge = []; for (const [m, inGut] of [[HOLLOW, true], [POUCH, false]]) m.grow(1).minus(m).each((x, y) => { const i = y * W + x; if (z[i] === 9) edge.push([i, inGut ? turn(COLON.S[i] / 116) : turn((Math.atan2(y - 64, x - 224) / (Math.PI * 2)) * 2), inGut]); });
  return { edge, blinks: blinks.filter(([i, color]) => i >= 0 && c.data[i] === color) }; // windows that blink count only if nothing hides them
}
// part: 'back' (before the microbes), 'life', 'front' (after them), 'top' (after the lake is drawn)
export function runStages(c, z, step, t, place, clip, { blinks, edge }, part) {
  if (part === 'back') for (const [i, , off, n] of blinks) if (Math.floor(t * 4 + n) % 4 === 0) c.data[i] = off;
  const k = { ...tools(c, z, step, t, place, clip, []), edge };
  for (const stage of STAGES) if (step > stage.FROM - 1) stage.live(k, part);
}
