// From a bronchus to the alveoli. The picture is art/airways.js.
//   draw({ sec, ill, pick }) -> Canvas, W x H.   ill: null (relaxed), 'asthma' or 'copd'.   hit(x, y, ill) -> the id of the part there, or null.   parts: { id: [x, y] }
import * as A from '../airways.js'; import { turn } from '../gut-kit.js'; import { dimmer, around } from './map.js';
export const { W, H } = A; const BREATH = 5;
const VESSEL = A.VESSELS.map((v) => ({ id: v.col === A.VESSELS[0].col ? 'artery' : 'vein', pts: Array.from({ length: Math.ceil(v.line.len / 3) }, (_, i) => v.line.at(i * 3)), r: Math.max(...v.r) }));
function where(x, y, ill) {
  x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return null;
  for (const [n, q] of (ill === 'copd' ? A.WORN : A.CLUSTERS).entries()) if (q.sacs.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + 1.5) || (q.open && y > 182 && q.f.d[y * W + x] < 11)) return n === 2 ? 'net' : 'sacs';
  const i = y * W + x, { px, b, g } = A.WALLS; if (px[i] < 0 || b[i] < 1) return g[i] > 0.5 ? 'bronchiole' : px[i] < -4 ? 'bronchus' : px[i] < 7 ? 'cilia' : 'cartilage';
  for (const v of VESSEL) if (v.pts.some(([X, Y]) => Math.hypot(X - x, Y - y) < v.r + 1)) return v.id; return null;
}
const dim = dimmer(W, H, where); export const hit = around(where, 10);
export const draw = ({ sec = 0, ill = null, pick = null } = {}) => dim(A.draw(0, { t: turn(sec / BREATH), tight: ill === 'asthma', worn: ill === 'copd', lesson: true }), pick, ill);
const P = A.parts(), wall = (deep) => { const [x, y, dx, dy] = A.PIPES[0].line.at(44); return [x + dy * deep, y - dx * deep]; };
export const parts = { bronchus: [160, 20], cilia: wall(18), cartilage: wall(25), bronchiole: P.bronchiole, sacs: [182, 232], net: [254, 212], artery: P.artery, vein: P.vein };
