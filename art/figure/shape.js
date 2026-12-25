// Draws the shapes of the detailed body from the section files: which section owns each pixel, its light and its material.
// Only tools/make-figure.js, the preview and the tests run this. The phone uses the stored pictures.
import { Mask, blob, ellipse } from '../pixel.js';
import { FRONT, BACK } from '../body.js';
import { SECTIONS } from '../../data/sections.js';
import { K, W, H, painter } from './kit.js';
import { MID, PIECES, who, pack } from '../figure.js';
import * as head from './head.js';
import * as bones from './bones.js';
import { TEARS, SIDEWAYS } from './damage.js';
import { wave } from './kit.js';

const DRAW = Object.fromEntries(await Promise.all(SECTIONS.map(async (s) => [s.id, await import(`./${s.id}.js`)])));
const PAIRED = new Set(SECTIONS.filter((s) => s.paired).map((s) => s.id)), GAP = 6; // GAP: furrows inside a section up to twice this wide are closed

export function shape(view) {
  const n = W * H, owner = new Int8Array(n).fill(-1), light = new Float32Array(n), kind = new Uint8Array(n), skin = new Uint8Array(n), list = view === 'front' ? FRONT : BACK;
  const areas = list.filter(([id]) => !DRAW[id].region?.[view]).map(([id, pts]) => [id, pts]).concat(Object.entries(DRAW).flatMap(([id, d]) => (d.region?.[view] ?? []).map((pts) => [id, pts])));
  const number = (id, side) => PIECES.findIndex((q) => q.section === id && q.side === (PAIRED.has(id) ? who(view, side) : null));
  for (const side of [-1, 1]) for (const [id, pts] of areas) { const k = number(id, side); blob(W, H, pts.map(([d, y]) => [MID + side * d * K, y * K])).each((x, y) => { owner[y * W + x] = k; }); }
  // Close the furrows and small holes inside a section, so there is flesh in them and one outline goes around it.
  PIECES.forEach((q, k) => { const m = new Mask(W, H).map((i) => owner[i] === k), g = q.section === 'hands' ? 2 : GAP; if (m.d.some(Boolean)) m.grow(g).shrink(g).each((x, y) => { if (owner[y * W + x] < 0) owner[y * W + x] = k; }); });
  const HAND = PIECES.map((q) => q.section === 'hands'); // the gaps between fingers stay open
  for (let r = 0; r < 14; r++) { const next = owner.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (owner[i] >= 0) continue; const near = [owner[i - 1], owner[i + 1], owner[i - W], owner[i + W]].filter((v) => v >= 0); if (near.length >= 2 && (r < 3 || !near.every((v) => HAND[v]))) next[i] = Math.max(...near); } owner.set(next); }

  // The hollow above the collarbones belongs to the muscle above it.
  for (let x = 0; x < W; x++) for (let y = 41 * K; y < 50 * K; y++) { if (owner[y * W + x] >= 0) continue; const up = owner[(y - 1) * W + x]; if (up < 0) continue; let end = y; while (end < y + 4 * K && owner[end * W + x] < 0) end++; if (end < y + 4 * K) for (let j = y; j < end; j++) owner[j * W + x] = up; }
  const body = new Mask(W, H).map((i) => owner[i] >= 0), skull = ellipse(W, H, MID, 19 * K, 12 * K, 15.5 * K).or(blob(W, H, [[-7, 28], [7, 28], [7, 40], [-7, 40]].map(([d, y]) => [MID + d * K, y * K])));
  let m = body.or(skull).grow(10).shrink(2); m.each((x, y) => { skin[y * W + x] = 1; }); for (const c of [2, 2, 3, 4, 5]) { const e = m.shrink(1); m.minus(e).each((x, y) => { skin[y * W + x] = c; }); m = e; }
  body.each((x, y) => { light[y * W + x] = 0.06; kind[y * W + x] = 1; });
  for (const side of [-1, 1]) {
    const half = (x) => (side > 0 ? x >= MID : x < MID);
    for (const [id, d] of Object.entries(DRAW)) { const k = number(id, side); d[view]?.(painter({ light, kind, side, mine: (x, y) => owner[y * W + x] === k && half(x), shapes: list.filter(([q]) => q === id) })); }
    head[view](painter({ light, kind, side, mine: (x, y) => skin[y * W + x] > 0 && half(x), shapes: [] }));
  }
  const edge = []; body.each((x, y) => { const i = y * W + x, v = owner[i]; if ([x < W - 1 ? i + 1 : i, i + W, x ? i - 1 : i, i - W].some((j) => owner[j] >= 0 && owner[j] !== v)) edge.push(i); });
  for (const i of edge) if (kind[i] !== 3) light[i] *= 0.25; // a dark furrow between two sections
  return { muscles: pack({ owner, light, kind, skin }), under: under(view, owner) };
}

// What lies under the muscles, for the real body: the light on the bones, and for every pixel the nearest tear and how deep in it is.
function under(view, owner) {
  const n = W * H, light = new Float32Array(n), kind = new Uint8Array(n), tear = new Uint8Array(n), depth = new Float32Array(n).fill(9);
  for (const side of [-1, 1]) bones[view](painter({ light, kind, side, mine: (x, y) => owner[y * W + x] >= 0 && (side > 0 ? x >= MID : x < MID), shapes: [] }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, q = PIECES[owner[i]]; if (!q) continue;
    const side = q.side ? (x >= MID ? 1 : -1) : 1, d = ((x + 0.5 - MID) / K) * side, h = (y + 0.5) / K, [a, b] = SIDEWAYS.has(q.section) ? [y, x] : [x, y]; // a: across the fibers, b: along them
    const torn = (wave(a / 1.7, b / 9, 71) - 0.5) * 0.5 + (wave(x / 7, y / 7, 72) - 0.5) * 0.3, thread = wave(a / 2.2, b / 26, 73) > 0.76;
    (TEARS[q.section][view] ?? []).forEach((list, z) => { for (const [tx, ty, w, r] of list) { let v = Math.hypot((d - tx) / w, (h - ty) / r); if (v < 1.5) v = Math.max(0, v + torn); if (thread && v < 0.95) v = 0.72 + v * 0.25; if (v < depth[i]) { depth[i] = v; tear[i] = z; } } });
  }
  return Int32Array.from(owner, (_, i) => (Math.min(63, Math.floor(light[i] * 64)) * 4 + 2) << 16 | (kind[i] ? 200 : 40) << 8 | (tear[i] * 64 + Math.min(63, Math.floor(depth[i] * 20))));
}
