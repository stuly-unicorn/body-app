// Turns "this part at this step" into a picture, using the section's own close-up or a zoom on the body map.
import { Canvas, mix, hex, noise } from '../art/pixel.js';
import { W, H, C } from '../art/tissue.js';
import { drawBody, bodyPlace, stepColors, LEVELS } from '../art/body.js';
import { SECTIONS, sectionOf, sideOf } from '../data/sections.js';
import { HEAL, EVOLVE } from './body-rules.js';

const art = {};
// Loads the close-ups. If one is missing or broken, that section falls back to the body map.
export const loadArt = () => Promise.all(SECTIONS.filter((s) => s.art).map(async (s) => {
  try { art[s.id] = await import(`../art/${s.art}.js`); } catch (e) { console.error(`Could not load the ${s.name} picture`, e); }
}));

const NIGHT = hex('#0f1a33');
const quiet = LEVELS.unset.map((c) => mix(c, NIGHT, 0.45));

export function picture(part) {
  const section = sectionOf(part), side = sideOf(part), close = art[section.id];
  if (close) return {
    w: W, h: H, mirror: side === 'left',
    draw(step, options) {
      const canvas = close.draw(step, options);
      if (step > HEAL && (section.artSteps ?? HEAL) <= HEAL) energize(canvas, (step - HEAL) / EVOLVE);
      return canvas;
    },
    focus: (step) => (step <= (section.artSteps ?? HEAL) ? close.focus(step) : { kind: 'power', points: [[W / 2, H / 2]] }),
  };
  // Zoom on the body map: this part in its color, everything else quiet.
  const [x1, y1, x2, y2] = bodyPlace(section.view, section.id, side).box, w = 74, h = 76, cx = Math.round((x1 + x2) / 2 - w / 2), cy = Math.round((y1 + y2) / 2 - h / 2);
  return {
    w: W, h: H, mirror: false,
    draw(step) {
      const whole = drawBody(section.view, (id, s) => (id === section.id && s === side ? stepColors(step) : quiet)), canvas = new Canvas(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) canvas.data[y * W + x] = whole.get(cx + (x >> 1), cy + (y >> 1));
      return canvas;
    },
    focus: (step) => ({ kind: step > HEAL ? 'power' : step > 18 ? 'color' : step > 6 ? 'knit' : 'cool', points: [[(x1 + x2 - 2 * cx), (y1 + y2 - 2 * cy)]] }),
  };
}

// Stand-in for titanium that is not drawn yet: the outline fills with energy from the bottom up.
function energize(canvas, amount) {
  const line = H - H * amount;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (canvas.data[y * W + x] === C.rim && y >= line) canvas.data[y * W + x] = noise(x, y, 2) > 0.8 ? C.cyan[4] : C.cyan[2];
}
