// The brain from its left side (the face would be on the left).
//
//   draw({ sec, block, pick, simple }) -> Canvas, W x H.   hit(x, y, block) -> id or null.   parts: { id: [x, y] }
//   block   null: healthy.  'aca', 'mca', 'pca': the area of that artery is pale.  'early', 'late', 'open': a closed middle cerebral artery over time
//   simple  only six parts, for level 1: the motor strip and Broca belong to the frontal lobe, the sensory strip to the parietal lobe, Wernicke to the temporal lobe
//   lost(block) -> { core, risk }: the share of the middle cerebral artery's area that is dead, and that is short of blood but alive
//
// The areas of the arteries and the growth of the core are drawn by hand, as a sketch: in people they differ a lot.
import { Canvas, hex, mix, noise, curve as smoothLine } from '../pixel.js';
import { cortex, cerebellum, stem, lobe, bend, GROOVES } from '../brain-shape.js';
import { tissue } from '../brain-tissue.js';
import { soft, turn, glow, W, H as TALL } from '../gut-kit.js';
import { curve, pen, smooth, clamp, orb, shades } from '../micro-kit.js';
import { around } from './map.js';
export { W }; export const H = 296;

const IDS = [null, 'frontal', 'motor', 'sensory', 'parietal', 'temporal', 'occipital', 'cerebellum', 'stem', 'broca', 'wernicke'], HUE = [0, '#5c8cf0', '#ff9b3d', '#ffd84a', '#3cc890', '#f070b0', '#38b8e8', '#a888f0', '#b8b0a0', '#2c5cd8', '#c03c84'].map((v) => (v ? hex(v) : 0));
const MIDDLE = smoothLine(GROOVES.middle, false, 10), area = new Uint8Array(W * H);
cortex.each((x, y) => {
  if (y >= H) return; const n = lobe[y * W + x], [bx, by] = bend(x, y); let v = { 1: 5, 2: 6, 3: 4, 4: 2, 6: 1 }[n] ?? 0;
  if (n === 3 && Math.min(...MIDDLE.map(([X, Y]) => Math.hypot(X - bx, Y - by))) < 25) v = 3;
  if (n === 6 && Math.hypot((x - 113) / 16, (y - 146) / 13) < 1) v = 9; if ((n === 1 || n === 3) && Math.hypot((x - 206) / 19, (y - 148) / 12) < 1) v = 10; area[y * W + x] = v;
});
cerebellum.each((x, y) => { if (!area[y * W + x]) area[y * W + x] = 7; }); stem.each((x, y) => { if (y < H && !area[y * W + x]) area[y * W + x] = 8; });
const FEW = area.map((v) => ({ 2: 1, 9: 1, 3: 4, 10: 5 })[v] ?? v);

// ---- the areas of the three arteries ---------------------------------------------------------------------------------------------------------------
const LAND = { aca: new Float32Array(W * H), mca: new Float32Array(W * H), pca: new Float32Array(W * H) }, EDGE = smoothLine([[34, 132], [36, 104], [50, 76], [76, 52], [112, 36], [154, 29], [196, 33], [232, 47]], false, 10);
cortex.each((x, y) => {
  if (y >= H) return; const i = y * W + x, w = (soft(x, y, 14, 5) - 0.5) * 12, a = 1 - smooth((Math.min(...EDGE.map(([X, Y]) => Math.hypot(X - x, Y - y))) - 17 + w) / 6), low = y > 190 && lobe[i] === 1 ? smooth((y - 198 + w * 0.5) / 7) : 0, b = Math.max(lobe[i] === 2 ? 1 : 0, low);
  LAND.pca[i] = b; LAND.aca[i] = a * (1 - b); LAND.mca[i] = (1 - a) * (1 - b);
});
const SIZE = { early: 30, late: 94, open: 38 }; // how far the dead core reaches from the deep fissure, where other arteries can help least
const core = (x, y, block) => { const d = Math.hypot((x - 158) / 1.3, y - 142) + (soft(x, y, 16, 91) - 0.5) * 22 + (soft(x, y, 6, 92) - 0.5) * 8; return smooth((SIZE[block] - d) / 5); };
export const lost = (block) => { let all = 0, dead = 0; if (!SIZE[block]) return { core: 0, risk: 0 }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = LAND.mca[y * W + x]; if (k) { all += k; dead += k * core(x, y, block); } } return { core: dead / all, risk: block === 'open' ? 0 : 1 - dead / all }; };

// ---- the picture -----------------------------------------------------------------------------------------------------------------------------------
const kept = new Map(), PALE = hex('#6c6478'), DEAD = hex('#3a3444'), RISK = hex('#b478e0'), INK = hex('#0e1524');
const flesh = (() => { const c = new Canvas(W, TALL); tissue(c, () => 0, () => [0, 0]); return c.data; })();
function still(block, pick, simple) {
  const key = `${block}${pick}${simple}`; if (kept.has(key)) return kept.get(key); const c = new Canvas(W, H), map = simple ? FEW : area;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = map[i]; let v = flesh[i];
    if (v < 0) { c.data[i] = mix(INK, hex('#1a2540'), clamp(1 - Math.hypot(x - 166, y - 130) / 210) * 0.9 + ((x + y) % 2 ? 0.03 : 0)); continue; }
    const m = a === 7 || a === 8 ? 0 : 1;
    if (LAND[block]) v = mix(v, PALE, 0.8 * m * LAND[block][i]);
    else if (SIZE[block]) { const k = m * LAND.mca[i], d = core(x, y, block); if (block !== 'open') v = mix(v, RISK, 0.62 * k * (1 - d)); v = mix(v, DEAD, 0.84 * k * d); }
    else { v = mix(v, HUE[a], a > 8 ? 0.6 : 0.36); if ([1, W].some((s) => map[i + s] !== a && map[i + s])) v = mix(v, hex('#1a1024'), 0.6); }
    if (pick && IDS[a] !== pick) v = mix(v, INK, 0.6); c.data[i] = v;
  }
  kept.set(key, c); if (kept.size > 8) kept.delete(kept.keys().next().value); return c;
}
const DOWN = curve([[166, 58], [160, 96], [168, 140], [186, 182], [198, 220], [206, 256], [214, 300]]), SPARK = shades('#7a4a10', '#d8902c', '#ffd070', '#fff0c0', '#ffffff');
export function draw({ sec = 0, block = null, pick = null, simple = false } = {}) {
  const c = new Canvas(W, H), map = simple ? FEW : area; c.data.set(still(block, pick, simple).data); const p = pen(c);
  if (!block) for (let k = 0; k < 14; k++) { const x = 44 + noise(k, 1, 71) * 240, y = 40 + noise(k, 2, 71) * 160, v = Math.sin(sec * 0.9 + k * 2.4), a = map[Math.floor(y) * W + Math.floor(x)]; if (v > 0.2 && a && (!pick || IDS[a] === pick)) glow(p, x, y, 5, hex('#fff2e0'), 0.45 * v); }
  if (!block && pick === (simple ? 'frontal' : 'motor')) for (let j = 0; j < 7; j++) { const s = turn(j / 7 + sec / 4), [x, y] = DOWN.at(s * DOWN.len); orb(p, x, y, 2.2, SPARK, clamp(s * 9) * clamp((1 - s) * 9)); } // the way down to the spinal cord
  return c;
}
export const parts = { frontal: [84, 92], motor: [160, 72], sensory: [186, 84], parietal: [222, 96], temporal: [140, 188], occipital: [270, 140], broca: [113, 146], wernicke: [206, 148], cerebellum: [250, 224], stem: [203, 262] };
const at = (map) => (x, y) => { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= W || y >= H ? null : IDS[map[y * W + x]]; };
export const hit = around(at(area), 8), hitFew = around(at(FEW), 8);
