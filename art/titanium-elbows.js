// Titanium upgrades for the elbow, steps 25 to 48: a massive machine hinge with gear wheels.
import { Canvas, path, curve, mix } from './pixel.js';
import { W, H, C, L, O, fan, band, bone, muscle, strap, crack, skinFill, skinEdge } from './tissue.js';
import { M, poly, put, ring, tubeAlong, glowLine, halo, tint, sparkle, once } from './kit.js';
import { plate, carbon, reactor, slab, slice, weave, cable, anchor, over, wave } from './metal.js';
import { shapes as S } from './elbows.js';

const RING = [[47, 105], [58, 108], [70, 105]]; // the strap around the top of the radius
const seam = (y) => 61 + (y - 48) * 0.25; // between the round outer end and the spool-shaped inner end of the upper arm bone
const AXLE = [74, 87, 8]; // middle and thickness of the hinge

// ---- the bones, muscles and cables --------------------------------------------------

function bodyBase(c, n) {
  const skin = S.skin(), bones = new Canvas(W, H), metal = new Canvas(W, H), smooth = (m, low, high) => m.edge().each((x, y) => { if (y >= low && y <= high) bones.set(x, y, C.cartilage[3]); });
  skinFill(c, skin);
  S.BRACHIALIS.forEach((m, i) => (n >= 14 ? weave(c, m, i ? 100 : 80) : muscle(c, m, { angle: i ? 100 : 80, round: 5 })));
  if (n >= 14) weave(c, S.DEEP, 88); else muscle(c, S.DEEP, { angle: 88, round: 4 });
  bone(bones, S.ULNA, 6); bone(bones, S.RADIUS, 5); bone(bones, S.HUMERUS, 8); bone(bones, S.RADIUS_HEAD, 4);
  S.HOLLOW.each((x, y) => bones.blend(x, y, C.bone[1], 0.55)); S.HOLLOW.edge().each((x, y) => bones.set(x, y, C.bone[1]));
  smooth(S.HUMERUS, 78, 90); smooth(S.RADIUS_HEAD, 88, 93); smooth(S.ULNA, 0, 96);
  strap(bones, RING, 1.8, C.tendon, 4);
  c.draw(bones, 0, 0);
  S.CRACKS.forEach((l, i) => { if (n < [7, 5, 4, 2][i]) crack(c, l, 1); }); // the plates cover the gold cracks one by one
  // 1-8: both forearm bones, then the upper arm bone from the joint upward.
  for (const [m, at, bolts, round] of [
    [slice(S.ULNA, 80, 118), 1, [[91, 98], [79, 112]], 6], [slice(S.ULNA, 118, 160), 2, [[84, 124], [81, 146]], 6], [S.RADIUS.minus(S.RADIUS_HEAD), 4, [[59, 114], [49, 146]], 5], [S.RADIUS_HEAD, 3, [[51, 97], [65, 97]], 4],
    [slab(S.HUMERUS, (x, y) => y >= 48 && x < seam(y)), 5, [[50, 62], [57, 79]], 7], [slab(S.HUMERUS, (x, y) => y >= 48 && x >= seam(y)), 6, [[99, 64], [87, 80]], 7], [slice(S.HUMERUS, 22, 48), 7, [[70, 28]], 6], [slice(S.HUMERUS, -9, 22), 8, [[70, 5]], 6],
  ]) if (n >= at) { m.each((x, y) => metal.set(x, y, C.titan[0])); plate(metal, m.shrink(1), bolts, round); }
  if (n >= 6) { S.HOLLOW.each((x, y) => metal.blend(x, y, C.titan[1], 0.45)); S.HOLLOW.edge().each((x, y) => metal.set(x, y, C.titan[1])); }
  if (n >= 13) { tubeAlong(metal, RING, 2.2, C.carbon); path(curve(RING, false, 6), (x, y) => { if (x % 4 < 2) metal.set(x, y, C.carbon[4]); }); for (const [x, y] of [RING[0], RING[2]]) put(metal, O(x, y, 3.2), C.titan, 3); } else if (n >= 3) strap(metal, RING, 1.8, C.tendon, 4);
  c.draw(metal, 0, 0); bones.draw(metal, 0, 0);
  if (n >= 13) cable(c, { ...S.LIGAMENT, r: 2.6 }); else band(c, S.LIGAMENT, 3, 4);
  if (n >= 9) carbon(c, S.OUTER, 2); else fan(c, S.OUTER, 3, 2);
  if (n >= 11) carbon(c, S.INNER, 3); else fan(c, S.INNER, 3, 3);
  over(c, bones, 0.42, (k) => { if (n >= 15) carbon(k, S.BICEPS, 1); else fan(k, S.BICEPS, 3, 1); });
  // 10, 12, 16: a clamp where each muscle holds on.
  if (n >= 10) anchor(c, 49, 44, 28, 8, 5.4); if (n >= 12) anchor(c, 105, 62, 12, 7.5, 5.4); if (n >= 16) anchor(c, 63, 117, 8, 7.5, 5.4);
  skinEdge(c, skin);
}

// ---- the hinge ------------------------------------------------------------------------

// One ring of the hinge, lit like a round bar.
function knuckle(c, x0, x1, colors) {
  const [, y, r] = AXLE;
  for (let py = y - r - 1; py <= y + r; py++) for (let px = x0 - 1; px <= x1; px++) {
    const f = (py + 0.5 - y) / r, side = px < x0 || px >= x1;
    c.set(px, py, side || Math.abs(f) > 1 ? colors[0] : colors[f < -0.78 ? 3 : f < -0.36 ? 4 : f < 0.18 ? 3 : f < 0.62 ? 2 : 1]);
    if (!side && px === x1 - 1 && f > -0.8) c.set(px, py, colors[f < 0 ? 2 : 1]);
  }
}
const bigBolt = (c, x, y) => { put(c, O(x + 0.5, y + 0.5, 2.6), C.titan, 2); c.set(x, y, C.titan[0]); c.set(x + 1, y + 1, C.titan[1]); c.set(x - 1, y - 1, C.titan[4]); };
const UPPER = [[44, 54], [63, 85], [94, 104]], LOWER = [[55, 62], [86, 93]];
const UPPER_LEAF = slab(S.HUMERUS.shrink(2), (x, y) => y > 49 && y < 74), CUT = O(AXLE[0], AXLE[1], 15);
const LOWER_LEAF = poly([[54, 90], [63, 90], [63, 97], [85, 97], [85, 90], [94, 90], [97, 97], [97, 109], [94, 120], [92, 137], [88, 142], [79, 142], [76, 138], [76, 121], [71, 116], [60, 109], [54, 102]]).minus(CUT);
// The open space between the two leaves. It is dark at first and glows when the core is on.
const GAP = slab(O(74, 80, 60), (x, y) => (y >= 73 && y < 80 && x >= 45 && x < 103) || (CUT.has(x, y) && y > 90 && x > 62 && x < 86));
function hingeBase(c, n) {
  const [x, y] = AXLE;
  GAP.each((px, py) => (py < 80 || n >= 19) && c.set(px, py, n >= 24 ? C.cyan[3] : n >= 22 ? C.cyan[1] : C.flesh));
  put(c, L([36, y], [112, y], 3.4), M.chrome, 4); // the axle itself
  if (n >= 18) { // lower leaf: a fork that holds two rings and is bolted to the ulna
    put(c, LOWER_LEAF, C.titan, 5);
    put(c, poly([[79, 111], [92, 111], [89, 136], [79, 136]]), C.armor, 3);
    for (const p of [[68, 109], [91, 103]]) bigBolt(c, ...p);
    for (const [a, b] of LOWER) knuckle(c, a, b, C.titan);
  }
  put(c, UPPER_LEAF, C.armor, 6); // upper leaf: follows the wide end of the upper arm bone
  for (const [a, b] of UPPER) { put(c, poly([[a, 66], [b, 66], [b, y], [a, y]]), C.armor, 4, { outline: false }); knuckle(c, a, b, C.armor); }
  for (const p of [[52, 64], [63, 57], [85, 57], [97, 64]]) bigBolt(c, ...p);
  if (n >= 21) for (const s of [-1, 1]) { put(c, L([x + s * 22, 64], [x + s * 43, 62], 5), C.armor, 5); bigBolt(c, x + s * 22, 64); } // arms for the small gears
}

// A gear wheel. `turn` counts teeth, so that whole numbers look the same again.
function gear(c, x, y, r, teeth, turn, holes, power) {
  const m = O(x, y, r + 2.4), root = r - 2.4;
  put(c, m.map((i) => { if (!m.d[i]) return 0; const dx = i % W + 0.5 - x, dy = ((i / W) | 0) + 0.5 - y, d = Math.hypot(dx, dy); if (d < root) return 1; const f = Math.atan2(dy, dx) / Math.PI / 2 * teeth - turn; return Math.abs(f - Math.round(f)) < 0.31 - 0.11 * (d - root) / 4.8; }), C.titan, 3.4);
  const inner = root * 0.44, outer = root - 2.6;
  ring(x, y, outer, outer - inner).each((px, py) => { // windows between thick spokes
    const dx = px + 0.5 - x, dy = py + 0.5 - y, d = Math.hypot(dx, dy), f = Math.atan2(dy, dx) / Math.PI / 2 * holes - turn * holes / teeth, off = Math.abs(f - Math.round(f)) / holes * Math.PI * 2 * d;
    if (off > 1.5) c.set(px, py, !power ? C.carbon[off > 2.4 ? 1 : 0] : off > 2.4 ? C.cyan[2] : C.cyan[1]);
  });
  put(c, O(x, y, inner), C.titan, 3); put(c, O(x, y, inner * 0.45), power ? C.cyan : C.armor, 2);
}
const BIG = [46, 15.5, 12], SMALL = [10.33, 8]; // distance from the middle, size and teeth
function gears(c, n, t) {
  const [x0, y] = AXLE, lean = -1.5, go = n >= 24;
  for (const s of [-1, 1]) {
    const x = x0 + s * BIG[0], a = s < 0 ? lean : -Math.PI - lean, far = BIG[1] + SMALL[0], turn = -s * t * 4;
    if (n >= 21) gear(c, x + Math.cos(a) * far, y + Math.sin(a) * far, SMALL[0], SMALL[1], (a + Math.PI) / Math.PI / 2 * SMALL[1] - 0.5 + a / Math.PI / 2 * BIG[2] - turn, 4, go);
    gear(c, x, y, BIG[1], BIG[2], turn, 6, go);
    if (go) { const k = wave(t * 4), px = x + Math.cos(a) * BIG[1], py = y + Math.sin(a) * BIG[1]; sparkle(c, Math.round(px), Math.round(py), C.cyan[3 + (k > 0.5)], 2 + 2 * k); } // a spark where the teeth meet
  }
}

// ---- energy -----------------------------------------------------------------------------

const LINES = [[[74, 76], [74, 40], [74, -3]], [[58, 98], [60, 110], [58, 122], [52, 138], [49, 155]], [[85, 104], [85.5, 118], [84, 134], [83, 155]]].map((l) => curve(l, false, 6));
function channel(c, l) { path(l, (x, y) => { for (let o = -2; o <= 2; o++) c.set(x + o, y, Math.abs(o) > 1 ? C.titan[0] : C.carbon[1]); }); } // a groove for the light
function pulse(c, l, f) { // a drop of light on its way out from the core
  const k = f * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), x = l[i][0] + (l[i + 1][0] - l[i][0]) * (k - i), y = l[i][1] + (l[i + 1][1] - l[i][1]) * (k - i);
  halo(c, x, y, 9, C.cyan[2], 0.7); O(x, y, 2.2, 5).each((px, py) => c.set(px, py, C.cyan[3])); O(x, y, 1.3, 3.6).each((px, py) => c.set(px, py, C.cyan[4]));
}

function race(c, x, y, r, way, t) { // a ring of light that runs around an end of the axle
  O(x, y, r + 2.4).each((px, py) => { if (c.get(px, py) < 0) tint(c, px, py, mix(C.cyan[1], C.rim, 0.5), 0.4); });
  ring(x, y, r + 1.2, 2.8).each((px, py) => {
    const dx = px + 0.5 - x, dy = py + 0.5 - y, d = Math.hypot(dx, dy) - r, a = Math.atan2(dy, dx) / Math.PI / 2, f = (((a * way - t) * 3) % 1 + 1) % 1;
    if (f > 0.2) c.set(px, py, f > 0.93 ? C.cyan[4] : Math.abs(d) < 0.8 ? C.cyan[3] : C.cyan[2]);
  });
}

export default function elbows(c, step, t) {
  const n = step - 24, [x, y] = AXLE, go = n >= 24;
  c.data.set(once(`titanium-elbows-${n}`, (k) => { bodyBase(k, n); if (n >= 17) hingeBase(k, n); if (n >= 23) for (const l of LINES) { channel(k, l); glowLine(k, l); } }).data);
  if (n < 17) return;
  if (go) for (const l of LINES) for (let k = 0; k < 2; k++) pulse(c, l, (t + k / 2) % 1);
  if (go) for (const s of [-1, 1]) race(c, x + s * BIG[0], y, BIG[1] + 6, -s, t);
  if (n >= 20) gears(c, n, go ? t : 0);
  if (n >= 19) reactor(c, x, y, 12, go ? 0.6 : n >= 22 ? 0.2 : 0, t);
}
