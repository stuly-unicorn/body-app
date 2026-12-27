// One absorbing cell of the small intestine, for the lessons. The picture is art/gut-brush.js.
//   draw({ sec, on, pick }) -> Canvas, W x H.   on: true with sodium in the gut, false without, so that SGLT1 stands still.   hit(x, y), parts: { id: [x, y] }
//   simple  the same picture for level 1, with fewer parts
import * as A from '../gut-brush.js'; import { turn } from '../gut-kit.js'; import { dimmer, around } from './map.js';
export const { W, H } = A, STEP = 24; const P = A.parts(STEP), { doors, pumps, exits } = A.spots(STEP), at = (d) => [d.h.x + d.side * 4, d.y];
function where(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return null; for (const d of doors) { const [X, Y] = at(d); if (Math.hypot(X - x, (Y - y) * 0.8) < 6) return d.kind ? 'pept' : 'sglt'; } for (const q of pumps) if (Math.hypot(q.x - x, A.FOOT - y) < 11) return 'pump'; if (exits.some((e) => Math.abs(e - x) < 8) && Math.abs(y - A.FOOT - 2) < 9) return 'glut';
  if (y < A.TOP) return y > 76 ? 'hairs' : null; if (y < A.TOP + 24 && Math.min(Math.abs(x - A.LEFT), Math.abs(x - A.RIGHT)) < 8) return 'junction'; for (const [X, Y] of [[92, 262], [236, 264], [86, 196], [112, 232]]) if (Math.hypot(X - x, (Y - y) * 1.3) < 14) return 'power'; if (x > 206 && x < 264 && y > 184 && y < 238) return 'pack'; if (y > A.FOOT + 13) return x < 218 ? 'blood' : 'lymph'; return null;
}
const dim = dimmer(W, H, where), paint = (sec, on) => A.draw(STEP, { t: turn(sec / 11), lesson: true, sodium: on !== false }); export const hit = around(where, 9);
export const draw = ({ sec = 0, on = true, pick = null } = {}) => dim(paint(sec, on), pick, 0);
export const parts = { hairs: [A.hairs[4].x, 100], sglt: at(doors.find((d) => !d.kind)), pept: at(doors.find((d) => d.kind)), junction: P.junction, pump: P.pump, glut: P.glut, power: [92, 262], pack: [238, 206], blood: P.blood, lymph: P.lymph };

const EASY = { hairs: 'hairs', sglt: 'doors', pept: 'doors', pump: 'pump', power: 'power', blood: 'blood', lymph: 'fat' }, easy = (x, y) => { const id = where(x, y); return id ? EASY[id] ?? null : null; }, dimEasy = dimmer(W, H, easy);
export const simple = { W, H, parts: { hairs: parts.hairs, doors: parts.sglt, pump: parts.pump, power: parts.power, blood: parts.blood, fat: parts.lymph }, hit: around(easy, 9), draw: ({ sec = 0, pick = null } = {}) => dimEasy(paint(sec, true), pick, 0) };
