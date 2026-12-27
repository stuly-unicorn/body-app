// A coronary artery cut open lengthwise, with a slice across it in the corner. The picture is art/artery.js.
//   draw({ sec, on, pick }): on = with plaque.  narrow: how much of the diameter the plaque takes.  flowLeft: by Poiseuille's law, with the same pressure
import { mix, hex } from '../pixel.js';
import { turn } from '../gut-kit.js';
import * as A from '../artery.js';
export const { W, H } = A;
let share = 0.5; while (A.narrowing(share) < 0.5 && share < 0.95) share += 0.01; // about half of the diameter
export const PLAQUE = share, narrow = A.narrowing(share), flowLeft = (k) => (1 - k) ** 4;
const T = 5, MEDIA = 19, OUT = 9, SHAPES = [A.walls(0), A.walls(share)], MIDDLE = 156;
export const layerAt = (on, x, y) => {
  x = Math.max(0, Math.min(W - 1, Math.floor(x))); const { top, face, floor } = SHAPES[on ? 1 : 0], up = top[x] - y, down = y - floor[x], over = Math.max(up, down);
  if (y > top[x] && y < face[x]) return 'lumen'; if (on && y >= face[x] && y < floor[x] && floor[x] - face[x] > 8) return y < face[x] + T + 1 ? 'intima' : 'plaque'; if (over < T + 1) return 'intima'; if (over < T + MEDIA) return 'media'; if (over < T + MEDIA + OUT + 1) return 'adventitia'; return 'muscle';
};
export function draw({ sec = 0, on = false, pick = null } = {}) {
  const c = A.draw(on ? share : 0, { t: turn(sec / 7) }); if (!pick || pick === 'slice') return c;
  for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (Math.hypot(x - 285, y - 242) < 42) continue; if (layerAt(on, x, y) !== pick) c.data[i] = mix(c.data[i], hex('#0c1220'), 0.5); } return c;
}
export const spots = (on) => { const { top, face, floor } = SHAPES[on ? 1 : 0], x = 66, m = MIDDLE; return { lumen: [m, (top[m] + face[m]) / 2], intima: [x, top[x] - 2], media: [x, top[x] - T - MEDIA / 2], adventitia: [x, floor[x] + T + MEDIA + 4], muscle: [96, 250], ...(on ? { plaque: [m, (face[m] + floor[m]) / 2 + 3] } : {}), slice: [285, 242] }; };
export const parts = spots(true);
export const hit = (x, y, on) => (Math.hypot(x - 285, y - 242) < 42 ? 'slice' : layerAt(on, x, y));
// For the lessons: the same places with and without plaque. The plaque lies in the intima, so a tap on it opens the intima.
const LESSON_AT = { lumen: [156, 78], intima: [66, 46], media: [66, 33], adventitia: [66, 19], muscle: [96, 250], slice: [285, 242] }, wide = (id) => (id === 'plaque' ? 'intima' : id);
export const lesson = { W, H, parts: LESSON_AT, draw, hit: (x, y, on) => { const id = hit(x, y, on); if (id !== 'lumen') return wide(id); const near = [-4, 4].map((d) => layerAt(on, x, y + d)).find((q) => q === 'intima'); return near ?? id; } };
