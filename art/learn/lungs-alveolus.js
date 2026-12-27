// One alveolus and its capillary. The picture is art/alveolus.js.
//   draw({ sec, ill, pick }) -> Canvas, W x H.   ill: null, or 'scar' for a wall that is thick with scar tissue, as in fibrosis.   hit(x, y) -> the id of the part there, or null.   parts: { id: [x, y] }
import * as A from '../alveolus.js'; import { turn } from '../gut-kit.js'; import { dimmer, around } from './map.js';
export const { W, H } = A; const BREATH = 6, P = A.parts();
function where(x, y) {
  x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return null; const i = y * W + x, e = A.POLAR.e[i], a = A.POLAR.a[i], d = A.PATH.d[i], door = a > A.DOOR[0] && a < A.DOOR[1];
  if (Math.hypot(x - P.two[0], y - P.two[1]) < 15 || Math.hypot(x - 222, y - 82) < 15) return 'two'; if (Math.hypot(x - P.eater[0], y - P.eater[1]) < 13) return 'eater';
  if (door && e > -8) return 'air'; if (e > 9) return 'air'; if (e > -7) return 'one'; if (d < A.PIPE + 3) return x < 126 ? 'dark' : 'bright'; if (e > -26 && y < 96) return 'fibers'; return null;
}
const dim = dimmer(W, H, where); export const hit = around(where, 8);
export const draw = ({ sec = 0, ill = null, pick = null } = {}) => dim(A.draw(0, { t: turn(sec / BREATH), scar: ill === 'scar', lesson: true }), pick, 0);
export const parts = { air: [148, 110], one: P.one, two: P.two, eater: P.eater, dark: P.dark, bright: P.bright, fibers: P.fibers };
