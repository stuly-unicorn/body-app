// The chest from the front, in fine detail: collarbones, breastbone, ribs, two chest muscles on each side, and behind them the lungs and the heart.
// Same anatomy as ../chest.js, twice as fine. Points are written as [distance from the middle, y] in the old size and placed on either side with side().
import { FW, FH, P, C, Canvas, Mask, FILM, INK, WHITE, TAU, B, L, O, T, join, slab, lerp, wave, turn, clamp, mix, soft, noise, tone, tint, between, shades, done, sheet, stamp, clipped, track, solid, bone, cartilage, muscle, fanMap, vessel, flesh, flow, spark, crack, glint, halo, rod, plate, screw, carbon, coolant, energy, gear, armor, section } from './kit.js';

const MID = 148, BOTH = [-1, 1], CORE = [148, 120];
const side = (s, pts) => pts.map(([d, y]) => [MID + s * d * 2, y * 2]); // s = -1 left of the picture (the right side of the body), 1 the other
const both = (pts) => BOTH.map((s) => side(s, pts));

// ---- anatomy ------------------------------------------------------------------------------

const HALF = [[17, -20], [17, -6], [21, 3], [32, 8.5], [46, 11.5], [60, 14.5], [73, 22], [90, 46], [94, 90], [80, 106], [69, 94], [60, 79], [59.5, 92], [59, 106], [57.5, 122], [55, 138], [53, 175]];
const TOP = { 2: [22, 1], 3: [33, 3.5], 4: [48, 4], 5: [63, 7.5], 6: [77, 17] }, FLANK = { 10: [71, 90], 11: [65, 81], 12: [67.5, 93], 13: [68.5, 107], 14: [66, 123], 15: [59, 139] };
const half = (s, puffed, k) => side(s, HALF.map(([d, y], i) => (puffed[i] ? [lerp(d, puffed[i][0], k), lerp(y, puffed[i][1], k)] : [d, y])));
const skin = (a, b) => B([...half(1, TOP, a), ...half(-1, FLANK, b).reverse()]);

// Ribs 1 to 10: bone from the side round to the front, then cartilage on to the breastbone or to the rib above.
const RIBS = [
  [[[14, 29], [17, 32], [15, 36], [10, 37]], [[10, 36], [5, 34]]],
  [[[23, 27], [29, 34], [26, 42], [17, 46]], [[17, 46], [5, 43.5]]],
  [[[32, 35], [37.5, 44], [34, 53], [22, 57.5]], [[22, 57.5], [13, 56], [5, 52]]],
  [[[38, 45], [43.5, 55], [40, 65], [26, 69.5]], [[26, 69.5], [15, 66.5], [5, 60]]],
  [[[43, 56], [48, 67], [44.5, 77], [29.5, 82]], [[29.5, 82], [17, 77.5], [5, 67.5]]],
  [[[46, 68], [51, 79], [47.5, 89], [33, 94.5]], [[33, 94.5], [24, 91], [14, 81], [5, 74]]],
  [[[48, 80], [53, 91], [49.5, 101], [36.5, 107]], [[36.5, 107], [28, 104], [17, 91], [5, 80]]],
  [[[49, 92], [53.5, 103], [50.5, 113], [41, 118.5]], [[41, 118.5], [34, 116], [26, 105]]],
  [[[49, 104], [53, 114], [50.5, 123.5], [44.5, 129]], [[44.5, 129], [39, 127], [33, 118]]],
  [[[47, 116], [50.5, 125], [49, 133.5], [46.5, 138]], [[46.5, 138], [42, 136], [38.5, 129.5]]],
];
const RIB = RIBS.map(([b]) => both(b).map(track)); // RIB[i][0 right, 1 left].at(0 side .. 1 front)
const COLLAR = both([[7, 27.5], [18, 26.6], [30, 25], [42, 21.2], [55, 22]]), COLLAR_LINE = COLLAR.map(track);
const mid = (pts) => B([...side(1, pts), ...side(-1, pts).reverse()]); // a shape that is the same on both sides, from the top middle down
const STERNUM = [
  mid([[0, 29], [4, 27.2], [9, 28.6], [8.8, 33.6], [7, 37], [5.6, 42.2], [0, 42.6]]),
  mid([[0, 44.6], [4.8, 44.6], [5.5, 48], [4.9, 51.5], [5.8, 54], [5.4, 58], [6.5, 61.5], [6.1, 65], [6.8, 68.5], [6, 73], [5.6, 78], [2.4, 82], [0, 82.4]]),
  mid([[0, 83.6], [2.6, 84], [2.2, 90], [0.8, 94], [0, 94.4]]),
];
const NOTCH = [track([[137, 88], [148, 90], [159, 88]]), ...[108, 126, 142].map((y) => track([[138, y], [148, y + 1.5], [158, y]]))]; // where the parts of the breastbone grew together

// The two chest muscles on each side sweep to one spot on the upper arm. The gap between them shows the ribs.
const upper = (s) => ({ a: side(s, [[42, 26], [52, 30], [61.5, 38], [68.5, 49.5]]), b: side(s, [[9.5, 32.5], [24, 40.5], [44, 48], [68, 58]]), tear: 0.55, tendon: 0.82, root: 0.03 });
const lower = (s) => ({ a: side(s, [[7.6, 42], [22, 47.6], [42, 50.6], [67.5, 57.4]]), b: side(s, [[9, 71.5], [21, 77.5], [36, 79], [53, 74], [69, 66]]), tear: 0.5, tendon: 0.83, root: 0.04 });
const PECS = [upper(-1), lower(-1), upper(1), lower(1)]; // healed in this order during steps 7 to 18
const lit = (s, outer, inner, extra) => (s < 0 ? { a: side(s, outer), b: side(s, inner), ...extra } : { a: side(s, inner), b: side(s, outer), ...extra }); // light falls on edge a, so that is always the left one
const DEEP = BOTH.map((s) => ({ a: side(s, [[25, 54], [38, 43], [49.5, 31]]), b: side(s, [[37, 76], [45, 58], [52, 33]]), tendon: 0.86, strands: 3 })); // the small chest muscle below the big one
const SLOPE = BOTH.map((s) => ({ a: side(s, [[17, -30], [18, -3], [25, 7.5], [41, 13.2], [62, 18]]), b: side(s, [[10, -30], [11, 2], [17, 14], [32, 21.5], [57, 22]]), tendon: 0.9, strands: 4 }));
const STRAP = BOTH.map((s) => lit(s, [[17, -30], [16.6, 0], [13, 17], [8.6, 28.4]], [[12, -30], [11.6, 0], [8.6, 17], [5, 28]], { tendon: 0.74, strands: 3 })); // neck muscle down to the breastbone
const CAP = BOTH.map((s) => lit(s, [[63, 17], [75, 24], [86, 50], [90, 92]], [[62, 23], [68.4, 36], [73, 54], [79, 92]], { strands: 4 })); // front of the shoulder muscle
const WING = BOTH.map((s) => lit(s, [[60, 82], [58.4, 94], [57.6, 108], [55.8, 124], [53.4, 140], [51, 175]], [[58.6, 81], [55.2, 94], [55.2, 108], [53, 124], [50.4, 140], [46, 175]], { strands: 2 })); // edge of the broad back muscle

// Blood and nerves on their way to the arms, [distance, y] on both sides.
const NECK_ARTERY = both([[8.6, -12], [8.4, 6], [7.6, 18], [6, 34]]).map(track), NECK_VEIN = both([[12.8, -12], [12.4, 6], [11.4, 18], [9, 30]]).map(track);
const ARM_ARTERY = both([[6, 36], [11, 23], [21, 18.4], [33, 21.5], [46, 33], [58, 50], [65.5, 68], [68, 84], [76, 104]]).map(track), ARM_VEIN = both([[8, 34], [15, 24.4], [25, 22.4], [36, 26], [47, 38], [57, 55], [63, 70], [66, 82], [73, 104]]).map(track);
const ARM_NERVE = both([[10, -6], [14, 9], [24, 15], [36, 19.4], [50, 33], [61, 51], [68, 70], [71, 84], [78, 104]]).map(track);
const RIB_ARTERY = [5, 6, 7, 8].map((i) => RIB[i].map((r) => track([0.12, 0.3, 0.5, 0.7, 0.92].map((t, n) => { const [x, y] = r.at(t); return [x, y + 8.6 - Math.abs(n - 2.6)]; })))).flat(); // one below every rib
const GROOVE = both([[70, 44], [61, 33.5], [52, 27.6], [45, 25]]).map(track); // the vein between the chest and the shoulder
const AORTA = track([[153, 214], [154, 236], [152, 260], [152, 310]]), CAVA = track([[140, 310], [140, 260], [139, 236], [138, 214]]); // they come out from behind the diaphragm

const CRACKS = [[[68, 62], [71, 64], [73, 62], [76, 66], [80, 65]], [[29, 98], [31, 101], [29, 103], [32, 107]], [[120, 109], [118, 112], [121, 114], [119, 119]], [[25, 118], [27, 121], [24, 123], [26, 127]]].map((p) => p.map(([x, y]) => [x * 2, y * 2])), GOLD = CRACKS.map(track);
const SORE = [
  { kind: 'heat', x: 68, y: 92, r: 44 }, { kind: 'bruise', x: 224, y: 224, rx: 44, ry: 30 }, { kind: 'heat', x: 232, y: 120, r: 42 },
  { kind: 'bruise', x: 120, y: 226, rx: 38, ry: 30 }, { kind: 'swell', x: 224, y: 44, r: 44 }, { kind: 'swell', x: 44, y: 212, r: 50 },
];
const WRAPS = [[[48, 6], [28, 66], 23], [[62, 8], [44, 68], 23], [[248, 6], [268, 66], 23], [[234, 8], [252, 68], 23], [[30, 268], [126, 280], 24], [[266, 268], [170, 280], 24], [[30, 284], [126, 296], 24], [[266, 284], [170, 296], 24]];

// ---- lungs, heart and diaphragm: they move with every breath and every beat ----------------------------------------

const LUNG = shades('#141a3e', '#2b2c58', '#51406c', '#7c5a80', '#a97c94', '#d3a6ae', '#f4dcd6'), HEART = shades('#26081a', '#561428', '#8c2434', '#bc3e40', '#de6a58', '#f4a184', '#ffd8c0');
const DOME = [[-56, 134], [-49, 113], [-41, 101], [-27, 93.5], [-12, 95.5], [0, 99], [12, 98], [26, 96.5], [40, 103], [49, 114], [56, 134]];
const dome = (b) => { const line = new Float32Array(FW).fill(999); for (const [x, y] of track(DOME.map(([d, y]) => [MID + d * 2, (y + b * 4.4 * Math.sqrt(1 - Math.abs(d) / 57)) * 2])).points) for (let q = -3; q <= 3; q++) { const i = Math.round(x) + q; if (i >= 0 && i < FW) line[i] = Math.min(line[i], y); } return line; };
const TREE = []; // the airways, from the windpipe out to the tips
{ const grow = (x, y, a, long, n, seed) => { const e = [x + Math.cos(a) * long, y + Math.sin(a) * long]; TREE.push([x, y, ...e, n]); if (n > 0) for (const way of [-1, 1]) grow(...e, a + way * (0.36 + 0.3 * noise(seed, n, way + 5)), long * (0.7 + 0.16 * noise(seed, n, way + 8)), n - 1, seed * 2 + way + 2); };
  for (const [s, y] of [[-1, 96], [1, 100]]) for (const [a, long] of [[1.02, 40], [0.45, 30], [-0.75, 32]]) grow(MID + s * 26, y, s > 0 ? a : Math.PI - a, long, 4, 3 + long + s); }
const copy = (s) => { const c = new Canvas(FW, FH); c.data.set(s.data); return c; };
function breath(b) { // 0 breathed out .. 1 breathed in
  const c = copy(room()), low = dome(b), wide = b * 1.1;
  // The diaphragm: a thin dome of muscle that hangs from the lowest ribs.
  for (let x = 44; x < 252; x++) for (let y = Math.round(low[x]); y < low[x] + 56; y++) { const e = y - low[x], d = (x - MID) / 104, fiber = Math.sin((x - MID) * 0.9 / (1 + e * 0.006) + Math.sin(y / 17) * 0.8), v = 7.4 - e * 0.13 - d * 1.6 + fiber * 1.3 - (e < 1 ? 5 : 0) + (e > 1 && e < 4 ? 2.4 : 0); c.blend(x, y, tone(P.muscle, v, x, y), 0.86 * clamp(1.15 - e / 48) * clamp((1 - Math.abs(d)) * 7)); }
  const inside = slab(join( // the left one makes room for the heart
    B(side(-1, [[5, 40], [8, 26], [14, 18.6], [21, 19.4], [29, 27], [36 + wide, 38], [42 + wide, 54], [46.4 + wide, 72], [48.6 + wide, 92], [49 + wide, 116], [44, 134], [10, 134], [6, 100], [5, 70]])),
    B(side(1, [[5, 40], [8, 27], [14, 19.4], [21, 20], [29, 27.4], [36 + wide, 38], [42 + wide, 54], [46.4 + wide, 72], [48.6 + wide, 92], [49 + wide, 116], [44, 134], [16, 134], [19, 100], [24, 86], [19, 72], [9, 62], [5, 52]])),
  ), (x, y) => y < low[x] - 1), air = clipped(c, inside.shrink(2));
  solid(c, inside, LUNG, { round: 16, grain: 1.7, bias: 0.2, rim: 0.2, alpha: 0.92 });
  inside.each((x, y) => { const n = noise(x >> 1, y >> 1, 71); if (n > 0.93) c.blend(x, y, LUNG[11], 0.3); else if (n < 0.07) c.blend(x, y, LUNG[1], 0.35); }); // the tiny air sacs
  for (const [x, y, u, v, n] of TREE) { const drop = (q) => q + b * 7 * clamp((q - 90) / 110); for (let i = 0, k = Math.ceil(Math.hypot(u - x, v - y)); i <= k; i++) { const px = lerp(x, u, i / k), py = drop(lerp(y, v, i / k)); air.blend(px, py, P.cartilage[9], 0.3 + n * 0.09); if (n > 1) { air.blend(px + 1, py, P.cartilage[5], 0.5); if (n > 2) air.blend(px, py - 1, P.cartilage[11], 0.35); } } }
  for (const f of [side(-1, [[4, 66], [24, 65], [48, 60]]), side(-1, [[49, 78], [38, 92], [26, 108]]), side(1, [[49, 74], [38, 90], [28, 106]])]) { const p = track(f); for (let i = 0; i < p.len; i++) { const [x, y] = p.at(i / p.len); air.blend(x, y + b * 5, LUNG[0], 0.75); air.blend(x, y + 1 + b * 5, LUNG[10], 0.4); } } // the clefts between the lobes
  return c;
}
const HEART_SHAPE = [[138, 128], [150, 119], [166, 119], [180, 130], [191, 148], [199, 170], [199, 187], [190, 195], [174, 194], [154, 189], [138, 178], [131, 160], [132, 142]];
function heart(c, beat) { // 0 relaxed .. 1 squeezed. It leans to the left side of the body and rests on the dome
  const q = 1 - beat * 0.08, H = (pts) => pts.map(([x, y]) => [160 + (x - 160) * q, 160 + (y - 160) * q + beat]);
  const m = B(H(HEART_SHAPE));
  solid(c, m, HEART, { round: 17, grain: 1.1 }); const wall = clipped(c, m.shrink(1));
  m.each((x, y) => { if (Math.sin((x * 0.62 - y * 0.38) * 0.9 + soft(x, y, 12, 5) * 4) > 0.72) c.blend(x, y, HEART[2], 0.28); }); // its fibers wind round
  for (const [p, r, colors] of [[[[166, 122], [172, 146], [178, 166], [192, 190]], 1.5, P.blood], [[[175, 158], [184, 164], [194, 170]], 1, P.blood], [[[176, 166], [168, 178], [166, 190]], 1, P.blood], [[[162, 124], [167, 148], [173, 168], [186, 192]], 1.2, P.vein], [[[136, 140], [142, 160], [156, 178], [172, 188]], 1.3, P.blood]]) vessel(wall, H(p), r, colors, 0.85);
  return c;
}
const kept = new Map(), PHASES = 7, BEATS = 4, keep = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
const bare = () => keep('bare', () => sheet((c) => flesh(c, skin(0, 0)))), room = () => keep('room', () => { const c = copy(bare()); stamp(c, behind()); return c; }), calm = () => keep('calm', () => breath(0)), rest = () => keep('rest', () => heart(copy(calm()), 0)); // the empty body, then with lungs, then with the heart
// Only the difference to the resting picture is kept, so bruises and heat in front stay as they are.
function change(kind, n) {
  return keep(kind + n, () => { const air = kind === 'air', a = (air ? calm() : rest()).data, b = (air ? breath(n / PHASES) : heart(copy(calm()), n / BEATS)).data, over = air ? keep('heart', () => B(HEART_SHAPE).grow(1)).d : null, list = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && !over?.[i]) list.push(i, (b[i] >> 16) - (a[i] >> 16), ((b[i] >> 8) & 255) - ((a[i] >> 8) & 255), (b[i] & 255) - (a[i] & 255)); return Int32Array.from(list); });
}
const byte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
function shift(c, open, list) { for (let n = 0; n < list.length; n += 4) { const i = list[n]; if (!open.d[i]) continue; const x = i % FW, y = (i / FW) | 0, v = c.data[i]; c.set(x, y, (byte((v >> 16) + list[n + 1]) << 16) | (byte(((v >> 8) & 255) + list[n + 2]) << 8) | byte((v & 255) + list[n + 3])); } }
const pump = (t) => { const s = turn(t); return s < 0.16 ? Math.sin((s / 0.16) * Math.PI / 2) : s < 0.5 ? Math.cos(((s - 0.16) / 0.34) * Math.PI / 2) : 0; }; // a quick squeeze, a slow release

// ---- bones -------------------------------------------------------------------------------------------------

const once = (make) => { let s = null; return () => (s ??= sheet(make)); };
const FAR = tint(P.bone, C.flesh, 0.56), FARTHER = tint(P.bone, C.flesh, 0.74), DISC = tint(P.cartilage, C.flesh, 0.55);
const behind = once((c) => { // far away: shoulder blades, the back half of the ribs, the spine, and the windpipe in front of it
  for (const p of both([[47, 30], [56, 33], [58, 44], [54, 56], [46, 84], [41, 78], [38, 50]])) bone(c, B(p), { colors: FARTHER, round: 9, glass: 0 });
  for (const n of [0, 1]) bone(c, join(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => i % 2 === n).flatMap((i) => both(i < 8 ? [[5, 30 + i * 11.5], [18 + i * 1.4, 29 + i * 11.6], [Math.min(47, 30 + i * 3.4), 36 + i * 11.6]] : i < 9 ? [[8, 122], [22, 123], [36, 131], [43, 139]] : [[8, 134], [18, 136], [28, 143]]).map((p) => T(p, (t) => (i < 8 ? 3.8 : 4 - t * 2))))), { colors: FARTHER, round: 5, glass: 0 });
  const spine = [...Array(14).keys()].map((i) => -8 + i * 22.8);
  solid(c, join(...spine.map((y) => L([MID - 9, y + 20.6], [MID + 9, y + 20.6], 2.6))), DISC, { round: 3 });
  bone(c, join(...spine.map((y) => join(L([MID - 17, y + 5], [MID + 17, y + 5], 2.8), O(MID - 17, y + 5, 3.4, 3), O(MID + 17, y + 5, 3.4, 3)))), { colors: FARTHER, round: 5, glass: 0 });
  bone(c, join(...spine.map((y) => B([[MID - 12, y], [MID, y + 1], [MID + 12, y], [MID + 10.4, y + 9], [MID + 12, y + 18], [MID, y + 17], [MID - 12, y + 18], [MID - 10.4, y + 9]]))), { colors: FAR, round: 8, glass: 0.1 });
  for (const y of spine) for (const s of BOTH) { c.blend(MID + s * 5, y + 9, FAR[2], 0.7); c.blend(MID + s * 5, y + 10, FAR[2], 0.5); }
  solid(c, L([MID, -20], [MID, 66], 8.4), tint(P.tendon, C.flesh, 0.42), { round: 8 }); for (let y = -4; y < 66; y += 7) solid(c, T([[MID - 7.6, y], [MID, y + 2.6], [MID + 7.6, y]], 2.1), tint(P.cartilage, C.flesh, 0.18), { round: 2.4, grain: 0.1 }); // rings keep the windpipe open
  vessel(c, CAVA.points, 3.8, tint(P.vein, C.flesh, 0.2)); vessel(c, AORTA.points, 3.6, tint(P.blood, C.flesh, 0.16));
});
const cage = once((c) => {
  for (let i = RIBS.length - 1; i >= 0; i--) {
    const [hard, soft_] = RIBS[i], ring = join(...both(soft_).map((p) => T(p, (t) => 5.2 - t * 0.6))), stay = join(...both(hard).map((p) => T(p, (t) => 4.6 + t * 1.1 + 0.9 * clamp((t - 0.86) / 0.14))));
    cartilage(c, ring, 5.4); bone(c, stay, { round: 7, seed: i + 2, glass: 0.1 });
    for (const r of RIB[i]) for (let n = 8; n < r.len - 6; n++) { const [x, y] = r.at(n / r.len, 1.6 * Math.sin(n / 21)); c.blend(x, y, P.bone[4], 0.2 + 0.1 * noise(n >> 3, i, 5)); } // a fine load line inside every rib
  }
  for (const s of BOTH) { // upper arm bones in their sockets, and the hooks the small chest muscles hold on to
    solid(c, B(side(s, [[53, 29], [55.6, 34], [55.4, 43], [52, 47], [51, 38]])), P.cartilage, { round: 4 });
    bone(c, join(O(MID + s * 123, 75, 15.2, 16), O(MID + s * 134, 80, 11, 15), L([MID + s * 132, 92], [MID + s * 138, 116], 12, 8.8), L([MID + s * 138, 116], [MID + s * 164, 204], 8.8, 8.4)), { round: 14, seed: 6 });
    const cap = track(side(s, [[58, 31], [54.6, 36], [55.4, 43.6]])); for (let i = 0; i <= cap.len; i++) { const [x, y] = cap.at(i / cap.len); for (let q = 0; q < 3; q++) c.blend(x + s * q, y, P.cartilage[10 - q * 2], 0.8 - q * 0.2); }
    bone(c, join(T(side(s, [[46, 34], [48.4, 30.5], [52, 31.6]]), 4.4)), { round: 5, seed: 4 });
    bone(c, B(side(s, [[52, 18.6], [59, 18.2], [67, 21.6], [71, 28], [67, 29.4], [60, 25.6]])), { round: 6, seed: 9 });
  }
});
const keel = once((c) => { for (const m of STERNUM) bone(c, m, { round: 9, seed: 5 }); for (const n of NOTCH) for (let i = 0; i <= n.len; i++) { const [x, y] = n.at(i / n.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], 0.35); c.blend(x, y + 1, P.bone[12], 0.35); } } });
const beams = once((c) => { COLLAR.forEach((p, n) => { bone(c, join(T(p, (t) => 7 - 1.2 * Math.sin(t * Math.PI) - t * 0.4), O(p[0][0], p[0][1], 8, 8)), { round: 8, seed: 7 + n }); for (const o of [-2, 2]) for (let i = 14; i < COLLAR_LINE[n].len - 6; i++) { const [x, y] = COLLAR_LINE[n].at(i / COLLAR_LINE[n].len, o * Math.sin(i / 34)); c.blend(x, y, P.bone[4], 0.24); } }); });
// The thin muscles between two ribs. Their fibers slant down and forward.
function lattice(c, colors) {
  for (let i = 0; i < 9; i++) for (const n of [0, 1]) { const a = RIB[i][n], b = RIB[i + 1][n]; for (let k = 0; k <= 130; k++) { const t = k / 130, [ax, ay] = a.at(t), [bx, by] = b.at(t), w = Math.hypot(bx - ax, by - ay); for (let j = 0; j <= w * 1.5; j++) { const u = j / (w * 1.5), x = Math.floor(lerp(ax, bx, u)), y = Math.floor(lerp(ay, by, u)), f = turn((t * a.len + u * w * 0.8) / 3.6), fade = clamp((0.78 - t) * 4); if (fade > 0) c.blend(x, y, tone(colors, 3.4 + 4.6 * Math.sin(f * Math.PI) - u * 2.4 + (noise(Math.floor((t * a.len + u * w * 0.8) / 3.6), i, 4) - 0.5) * 2, x, y), 0.36 * fade); } } }
}

// ---- the machine ----------------------------------------------------------------------------------------------------

const cutOut = (line, a, b) => [0, 1, 2, 3, 4, 5, 6].map((n) => line.at(lerp(a, b, n / 6)).slice(0, 2));
const memo = new Map(), shape = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
const RIB_LEVEL = [8, 8, 8, 8, 7, 7, 6, 6, 5, 5]; // steps 29 to 32, from the bottom up
const ribPlates = (n) => shape(`rib${n}`, () => { const which = RIB_LEVEL.map((l, i) => (l === n ? i : -1)).filter((i) => i >= 0), lines = which.flatMap((i) => RIB[i]); return { mask: join(...lines.flatMap((r) => [[0.17, 0.5], [0.565, 0.93]].map(([a, b]) => T(cutOut(r, a, b), 4.3)))), screws: lines.flatMap((r) => [0.25, 0.64].map((t) => r.at(t).slice(0, 2))), seams: lines.flatMap((r) => [0.4, 0.8].map((t) => [r.at(t, -6).slice(0, 2), r.at(t, 6).slice(0, 2)])), hinges: lines.map((r) => r.at(0.533)) }; });
const collarPlate = (n) => shape(`collar${n}`, () => T(cutOut(COLLAR_LINE[n], 0.1, 0.94), (t) => 4.8 - 0.9 * Math.sin(t * Math.PI)));
const JOINTS = RIBS.map(([b], i) => BOTH.map((s, n) => RIB[i][n].at(1))); // where rib turns into cartilage
const ANCHORS = PECS.map((_, i) => side(i < 2 ? -1 : 1, i % 2 ? [[57, 59], [66, 57.8], [70.4, 61], [69, 66.6], [61, 70], [56.4, 67]] : [[55, 40.6], [62, 40], [68.6, 48], [70.4, 55.4], [64, 55.6], [56.6, 49]])), PIN = PECS.map((_, i) => [MID + (i < 2 ? -1 : 1) * (i % 2 ? 127 : 126), i % 2 ? 126.5 : 97]);
const MOUNT = shape('mount', () => join(O(...CORE, 36), ...[[-0.62, 45], [0.62, 45], [Math.PI - 0.62, 45], [Math.PI + 0.62, 45]].map(([a, r]) => L(CORE, [CORE[0] + Math.cos(a) * r, CORE[1] + Math.sin(a) * r], 7, 5.4))));
const SHELL = [[[47.4, 8], [58, 9], [71, 14.6], [84, 24], [84, 33], [72, 30.6], [61, 25.6], [52, 20.6], [47, 16.6]], [[57.4, 27.4], [66, 32], [74, 34], [85, 37], [85, 50], [74, 47.6], [65, 41], [58.4, 34]], [[70.6, 49.4], [76, 51.4], [88, 53], [88, 68], [76, 66], [71.4, 58]]].map((p) => both(p)); // three layers on each shoulder, so it can still turn
const armorPiece = (i, n) => shape(`shell${i}${n}`, () => B(SHELL[i][n]).and(skin(0, 0).grow(5)));
const LOUVERS = both([[58, 14.6], [62.4, 16.6], [66.8, 19]]);
const IN_MUSCLE = [[[15, 50], [26, 41.5], [42, 41], [55, 45]], [[17.4, 58], [32, 58.6], [46, 59.6], [57, 62]], [[15.6, 67], [28, 71.6], [42, 71.4], [56, 66]]].flatMap(both).map(track);
const MORE = [[[13, 47], [22, 37.6], [36, 33.6], [52, 38]], [[17, 62.6], [32, 65], [46, 65.4], [56, 64]]].flatMap(both).map(track); // extra strands that only light up at full power
const TO_SHOULDER = both([[9, 45], [8, 35], [12, 28], [30, 25], [42, 21.2], [54, 22], [63, 30], [68, 42]]).map(track);
const HOSES = [both([[8.6, 75], [12, 82], [22, 94.4], [30, 109], [36, 122], [42, 133]]), ...[5, 6, 7, 8].map((i) => RIB[i].map((r, n) => { const s = n ? 1 : -1; return [[MID + s * [36, 46, 58, 70][i - 5], [174, 193, 214, 240][i - 5]], ...[0.96, 0.72, 0.5, 0.3].map((t) => { const [x, y] = r.at(t); return [x, y + 6.4]; })]; }))];
// Every pixel around the core, from the inside out, with its distance and direction worked out once.
const POLAR = shape('polar', () => { const list = []; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = x + 0.5 - CORE[0], dy = y + 0.5 - CORE[1], d = Math.hypot(dx, dy); if (d < 176) list.push([y * FW + x, d, Math.atan2(dy, dx)]); } list.sort((p, q) => p[1] - q[1]); return { at: Int32Array.from(list, (p) => p[0]), d: Float32Array.from(list, (p) => p[1]), a: Float32Array.from(list, (p) => p[2]) }; });
const within = (r) => { let a = 0, b = POLAR.d.length; while (a < b) { const m = (a + b) >> 1; if (POLAR.d[m] < r) a = m + 1; else b = m; } return a; };
const around = (from, to, paint) => { for (let n = within(from), m = within(to); n < m; n++) { const i = POLAR.at[n]; paint(POLAR.d[n], POLAR.a[n], i % FW, (i / FW) | 0, i); } };
const slope = (a) => -(Math.cos(a) * 0.62 + Math.sin(a) * 0.74); // how much a surface that faces this way catches the light

// The housing: a ring of shutters that slowly opens and closes.
function iris(c, R, t) {
  const open = 7 + 6 * wave(t);
  around(0, R, (d, a, x, y) => { let v, colors = P.titan;
    if (d > R - 1) v = 0.5; else if (d > R - 7) v = 6.8 + slope(a) * 5 * ((d - R + 4) / 3); else if (d > R - 8.4) v = 0.6;
    else if (d > open) { const f = turn(((a - Math.acos(open / d)) / TAU) * 8 + 0.2 * wave(t)); v = f < 0.09 ? 0.6 : 3.4 + f * 6; if (d < open + 1) v = 10; }
    else { colors = d < 4 ? P.titan : P.armor; v = d < 4 ? 6 - slope(a) * d * -0.8 : 1 + 4 * (d / open) + (turn((a / TAU) * 12) < 0.12 ? -2 : 0); }
    c.set(x, y, tone(colors, v, x, y)); });
  for (let k = 0; k < 8; k++) screw(c, CORE[0] + Math.cos((k + 0.5) / 8 * TAU) * (R - 4), CORE[1] + Math.sin((k + 0.5) / 8 * TAU) * (R - 4), 1.7);
}
// The reactor: a collar with bolts, copper coils, and two turbine wheels that turn against each other around the core.
function turbine(c, R, power, t, blaze = 0) {
  around(0, R, (d, a, x, y) => { const e = R - d; let color;
    if (e < 1) color = P.titan[0]; else if (e < 6) color = tone(P.titan, 6.8 - slope(a) * 4.6 * ((e - 3.5) / 2.5), x, y); else if (e < 7) color = P.carbon[0];
    else if (e < 13.6) { const f = turn((a / TAU) * 12 + 0.5), q = (e - 10.3) / 3.3; if (f < 0.2) color = f < 0.03 || f > 0.17 ? (power ? P.cyan[8] : P.titan[1]) : tone(P.titan, 6.4 - slope(a) * 3 * q, x, y); else { const w = turn((a / TAU) * 84); color = tone(P.copper, 5.6 + Math.sqrt(1 - Math.min(1, q * q)) * 2.6 - slope(a) * 2.4 * q + (w < 0.34 ? -3 : 0.8) + power * 1.6 * wave((a / TAU) * 3 - t), x, y); } }
    else if (e < 15.4) color = power ? mix(P.cyan[7], WHITE, 0.25 + 0.4 * wave((a / TAU) * 2 + t)) : P.carbon[1];
    else { const r = d / (R - 15.4), big = r > 0.56, f = big ? turn((a / TAU) * 12 + r * 1.7 - t * 2) : turn((a / TAU) * 7 - r * 2.2 + t * 2), v = 1.4 + 7 * f - (f < 0.1 ? 1.4 : 0) + (Math.abs(r - 0.56) < 0.05 ? -5 : 0);
      if (r < 0.24) color = power ? mix(P.cyan[11], WHITE, clamp(1.3 - r * 4 + blaze)) : tone(P.titan, 7 + slope(a) * r * 14, x, y);
      else { color = tone(big ? P.titan : P.chrome, v, x, y); if (power) color = mix(color, tone(P.cyan, 3.6 + f * 6.4 + (1 - r) * 3 + blaze * 2, x, y), 0.88 * power); } }
    c.set(x, y, color); });
  for (let k = 0; k < 16; k++) screw(c, CORE[0] + Math.cos((k + 0.5) / 16 * TAU) * (R - 3.4), CORE[1] + Math.sin((k + 0.5) / 16 * TAU) * (R - 3.4), 1.5);
}
// A real planetary gear set: the inner ring (48 teeth) drives eight small gears (8), and they push the outer ring (64) the other way.
const SUN = 48, PLANET = 8, RING = 64, STEP = 8, TOOTH = 37 / SUN; // every part moves on by 8 teeth per loop
function rings(c, t, blaze = 0) {
  const inner = (STEP / SUN) * t * TAU, outer = (-STEP / RING) * t * TAU;
  around(34, 59, (d, a, x, y) => { let color;
    if (d < 41) { const w = turn(((a - inner) / TAU) * SUN), tip = w > 0.25 && w < 0.75 ? 39 : 35.8; if (d < tip) color = tone(P.titan, (d > tip - 1 ? 9 : 6) + slope(a) * 2.6 * ((d - 36) / 2) + (turn(((a - inner) / TAU) * 12) < 0.08 ? -4 : 0), x, y); else if (d < tip + 1) color = P.titan[0]; else color = INK; }
    else if (d < 46.8) color = blaze ? tone(P.cyan, 6.4 + 4.4 * wave((a / TAU) * 5 - t * 2 + d / 16), x, y) : mix(INK, P.cyan[2], 0.35);
    else { const w = turn(((a - outer) / TAU) * RING), tip = w > 0.25 && w < 0.75 ? 46.8 : 50, lamp = turn(((a - outer) / TAU) * 16); if (d < tip) color = INK; else if (d < tip + 1 || d > 58) color = P.armor[0]; else if (d > 52.4 && d < 55.8 && lamp > 0.24 && lamp < 0.76) color = tone(P.cyan, 5.4 + 3 * wave((a / TAU) * 2 + t) + blaze * 2 + (d < 53.4 ? -2 : 0), x, y); else color = tone(P.armor, 6.8 + slope(a) * 3.4 * ((d - 54) / 4) + (lamp < 0.06 || lamp > 0.94 ? -5 : 0), x, y); }
    c.set(x, y, color); });
  for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU, x = CORE[0] + Math.cos(a) * 43.2, y = CORE[1] + Math.sin(a) * 43.2; gear(c, x, y, 7.2, PLANET, -(STEP / PLANET) * t * TAU + a, { hub: false, colors: P.chrome }); screw(c, x, y, 2.4); }
}
function blazing(c, t) { // full power: a corona of flames around the rings, long soft beams that turn slowly, and rings of light that spread out
  const T1 = t * TAU, reach = 58 + turn(t) * 112, fade = (1 - turn(t)) * clamp(turn(t) * 6);
  around(57, 176, (d, a, x, y, i) => {
    const far = 1 - (d - 57) / 119, ray = Math.max(0, Math.cos(a * 8 - T1)) ** 4 + 0.7 * Math.max(0, Math.cos(a * 12 + T1 + 1)) ** 8, wall = Math.max(0, 1 - Math.abs(d - reach) / 6) * 0.5 * fade;
    const v = Math.round((ray * 0.66 * far ** 1.3 + 0.36 * far ** 2.4 + wall) * 14 + ((x + y) & 1 ? 0.3 : -0.3)) / 14; let under = c.data[i]; if (v > 0 && under >= 0) under = mix(under, P.cyan[8], Math.min(0.78, v));
    if (d < 92) { const high = 17 + 6 * Math.sin(a * 8 - T1) + 5 * Math.sin(a * 13 + T1 * 2) + 4 * Math.sin(a * 21 - T1 * 2), f = 1 - (d - 57) / high; if (f > 0) under = mix(under < 0 ? FILM : under, tone(P.cyan, 5 + f * 8, x, y), clamp(f * 2.2) * 0.94); }
    if (under >= 0) c.data[i] = under;
  });
}
function damper(c, a, b, out) { const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], cut = 0.62 - 0.2 * out; rod(c, at(cut), at(1), 1.5, P.chrome); rod(c, at(0.05), at(cut), 3.2, P.armor, { bias: 1.5 }); rod(c, at(cut), at(cut + 0.04), 3.8, P.titan); screw(c, ...at(0), 2.6); screw(c, ...at(1), 2.2); }
const DAMPERS = [[8, 5], [6, 6], [4, 7]].flatMap(([i, l]) => [0, 1].map((n) => ({ level: l, a: RIB[i][n].at(0.72, n ? 1.5 : -1.5), b: RIB[i + 1][n].at(0.72), late: i * 0.12 })));
const RIMS = shape('rims', () => { const list = [], cover = join(...PECS.map((p) => fanMap(p).mask)); const add = (m) => m.edge().each((x, y) => { if (!cover.has(x, y)) list.push([x, y, Math.hypot(x - CORE[0], y - CORE[1])]); }); for (const n of [5, 6, 7]) add(ribPlates(n).mask); for (const n of [0, 1]) add(collarPlate(n)); return list; });
const SHELL_RIMS = shape('shellRims', () => { const list = []; for (const i of [0, 1, 2]) for (const n of [0, 1]) armorPiece(i, n).shrink(3).edge().each((x, y) => list.push([x, y, Math.hypot(x - CORE[0], y - CORE[1])])); return list; });
const fiberLines = (c, def, n) => { const f = fanMap(def); for (let k = 1; k < n; k++) for (let i = 0, m = Math.ceil(f.len * 1.3); i <= m; i++) { const [x, y] = f.point(k / n, i / m); c.blend(x, y, P.carbon[0], 0.85); c.blend(x, y + 1, P.carbon[10], 0.5); } }; // the bundles stay visible in the carbon

export const { draw, focus, surface } = section({
  id: 'chest', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => (x > 176 && y < 68 ? 1 : 0) || (x < 60 && y > 148 ? 1 : 0),

  still(c, k) {
    const on = (n) => k.level >= n, weak = 1 - done(k.step, 23, 24) / 2, red = between(P.muscle, P.weak, weak); // color comes back in the last two steps
    const inner = rest().data, empty = bare().data; for (let i = 0; i < inner.length; i++) if (inner[i] >= 0 && inner[i] !== empty[i]) c.data[i] = inner[i]; const deep = c.data.slice(); // lungs, heart, spine
    SLOPE.forEach((m, i) => muscle(c, m, { weak, seed: 11 + i })); WING.forEach((m, i) => muscle(c, m, { weak, seed: 13 + i }));
    lattice(c, tint(red, C.flesh, 0.12)); for (const a of RIB_ARTERY) vessel(c, a.points, 1.1, P.blood, 0.85);
    stamp(c, cage()); DEEP.forEach((m, i) => muscle(c, m, { weak, seed: 15 + i, colors: tint(P.muscle, INK, 0.25) }));
    for (const n of [0, 1]) { vessel(c, NECK_ARTERY[n].points, 2.6, P.blood); vessel(c, NECK_VEIN[n].points, 3, P.vein); vessel(c, ARM_VEIN[n].points, 2.8, P.vein); vessel(c, ARM_ARTERY[n].points, 2.3, P.blood); vessel(c, ARM_NERVE[n].points, 1.4, P.nerve, 0.85); }
    const veins = c.data.slice();
    CRACKS.forEach((p, i) => { if (i && k.level < [0, 6, 6, 5][i]) crack(c, p, k.heal(19 + i), i + 9); });
    for (const n of [5, 6, 7, 8]) if (on(n)) { const { mask, screws, seams, hinges } = ribPlates(n); plate(c, mask, { bevel: 3, engrave: 0, size: 2, screws, seams, seed: 13 + n }); for (const [x, y, a] of hinges) rod(c, [x - Math.sin(a) * 3.6, y + Math.cos(a) * 3.6], [x + Math.sin(a) * 3.6, y - Math.cos(a) * 3.6], 1.8, P.armor, { bias: 2 }); }
    if (on(8)) JOINTS.forEach((two, i) => { if (i > 3) two.forEach(([x, y, a]) => { const ux = Math.cos(a), uy = Math.sin(a), at = (p, q) => [x + ux * p - uy * q, y + uy * p + ux * q]; for (let p = -5; p <= 5; p += 0.5) for (let q = -7; q <= 7; q += 0.5) { const e = Math.abs(p), [X, Y] = at(p, q); c.set(X, Y, tone(P.titan, Math.abs(q) > 6.4 || e > 4.5 ? 0.8 : 6.6 - q * (uy < 0.3 ? 0.7 : 0.5) + (e < 0.8 ? -4 : e > 3.4 ? 2.4 : 0), Math.round(X), Math.round(Y))); } }); }); // sleeves hold on to the cartilage
    for (const i of [1, 0, 3, 2]) { if (!on(9 + i * 2)) { muscle(c, PECS[i], { progress: k.knit(i), weak, seed: i + 1 }); continue; } carbon(c, PECS[i], { cap: on(10 + i * 2), seed: 15 + i }); fiberLines(c, PECS[i], i % 2 ? 7 : 5); }
    CAP.forEach((m, i) => muscle(c, m, { weak, seed: 17 + i })); STRAP.forEach((m, i) => muscle(c, m, { weak, seed: 19 + i }));
    for (const g of GROOVE) vessel(c, g.points, 1.5, P.vein);
    ANCHORS.forEach((p, i) => { if (!on(10 + i * 2)) return; const s = i < 2 ? -1 : 1, low = i % 2; plate(c, B(p), { bevel: 3, engrave: 0, size: 2, screws: low ? [[MID + s * 117, 124], [MID + s * 137, 124], [MID + s * 120, 134]] : [[MID + s * 114, 86], [MID + s * 136, 106], [MID + s * 123, 84]] }); solid(c, O(...PIN[i], 8), P.carbon, { round: 2 }); });
    stamp(c, beams()); stamp(c, keel()); if (!on(2)) crack(c, CRACKS[0], k.heal(19), 9);
    for (const n of [0, 1]) if (on(3 + n)) { const r = COLLAR_LINE[n]; plate(c, collarPlate(n), { bevel: 3, engrave: 0, size: 2, screws: [0.15, 0.33, 0.52, 0.7, 0.89].map((t) => r.at(t).slice(0, 2)), seams: [0.24, 0.61, 0.8].map((t) => [r.at(t, -7).slice(0, 2), r.at(t, 7).slice(0, 2)]), vents: [0.4, 0.44, 0.48].map((t) => { const [x, y] = r.at(t); return [x - 0.5, y - 2, 2, 5]; }) }); }
    if (on(1)) { plate(c, STERNUM[0].shrink(3), { bevel: 3, engrave: 0, size: 2, screws: [[136, 61], [160, 60], [157, 80]] }); solid(c, join(O(143, 71, 9), O(156, 69, 6.4)), P.carbon, { round: 2 }); }
    if (on(2)) { plate(c, STERNUM[1].shrink(3), { bevel: 3, engrave: 0, size: 2, screws: [[148, 94], [148, 158]], seams: [[[136, 101], [160, 101]], [[136, 151], [160, 151]]] }); solid(c, L([148, 107], [148, 145], 4.4), P.carbon, { round: 2 }); plate(c, STERNUM[2].shrink(1.5), { bevel: 2, engrave: 0, size: 1.6, screws: [[148, 173]] }); }
    if (on(17)) plate(c, MOUNT, { bevel: 4, engrave: 0, size: 2.6, seams: [0, 0.25, 0.5, 0.75].map((q) => [28, 37].map((d) => [CORE[0] + Math.cos(q * TAU) * d, CORE[1] + Math.sin(q * TAU) * d])), vents: [-6, -2, 2, 6].flatMap((q) => [[CORE[0] - 33, CORE[1] + q - 0.5 + (q > 0 ? 4 : -4), 4, 2], [CORE[0] + 29, CORE[1] + q - 0.5 + (q > 0 ? 4 : -4), 4, 2]]), screws: [-0.62, 0.62, Math.PI - 0.62, Math.PI + 0.62].map((a) => [CORE[0] + Math.cos(a) * 44, CORE[1] + Math.sin(a) * 44]) });
    k.lungs = new Mask(FW, FH); k.veins = new Mask(FW, FH); for (let i = 0; i < deep.length; i++) { if (!k.skin.d[i]) { c.data[i] = -1; continue; } k.lungs.d[i] = c.data[i] === deep[i] ? 1 : 0; k.veins.d[i] = c.data[i] === veins[i] ? 1 : 0; } // what is still open to the eye
  },
  front(c, k) {
    if (k.level < 22) return;
    for (const n of [0, 1]) { const at = (pts) => side(n ? 1 : -1, pts); armor(c, armorPiece(2, n), { screws: at([[72.6, 55]]) }); armor(c, armorPiece(1, n), { seams: [at([[67.6, 30], [66.4, 44]])], screws: at([[62, 33.4], [71.4, 41]]) }); armor(c, armorPiece(0, n), { screws: at([[50.6, 14], [71.6, 24.4]]), seams: [at([[54.6, 7], [53.6, 24]])] }); }
  },

  moving(c, k, t) {
    const on = (n) => k.level >= n, b = Math.round(wave(t) * PHASES), beat = Math.round(pump(t * 3) * BEATS), open = clipped(c, k.veins);
    if (b) shift(c, k.lungs, change('air', b)); if (beat) shift(c, k.lungs, change('beat', beat));
    for (const n of [0, 1]) { flow(open, NECK_ARTERY[n], 1 - t, { gap: 12, size: 2, trips: 3 }); flow(open, ARM_ARTERY[n], t, { gap: 15, size: 2, trips: 3 }); flow(open, NECK_VEIN[n], t, { gap: 14, size: 2, trips: 2, colors: P.vein, k: 0.6 }); flow(open, ARM_VEIN[n], 1 - t, { gap: 17, size: 2, trips: 2, colors: P.vein, k: 0.6 }); spark(open, ARM_NERVE[n], t + n * 0.45, { color: P.nerve[10], k: k.step < 24 ? 0.6 : 0.95 }); }
    flow(c, AORTA, t, { gap: 14, size: 3, trips: 3, k: 0.7 }); flow(c, CAVA, t, { gap: 16, size: 3, trips: 2, colors: P.vein, k: 0.5 }); for (const a of RIB_ARTERY) flow(open, a, t, { gap: 16, trips: 2 });
    if (k.step >= 19 && !on(1)) GOLD.forEach((p, i) => { if (k.heal(19 + i) >= 1) glint(c, p, t + i * 0.27); });
    if (on(1) && !on(23)) { gear(c, 143, 71, 8, 10, (t / 10) * TAU * 3, { hub: false }); gear(c, 156, 69, 5.4, 6, (-t / 6) * TAU * 3 + 0.3, { hub: false, colors: P.copper }); screw(c, 143, 71, 2.8); screw(c, 156, 69, 1.6); } // two gears in the top plate
    if (on(2) && !on(17)) { const y = 116 + 16 * wave(t); rod(c, [148, 108], [148, 144], 1.4, P.chrome); rod(c, [148, y - 5], [148, y + 5], 3.4, P.titan); rod(c, [145, y], [151, y], 1.2, P.armor); } // a slide that gives when the chest widens
    for (const d of DAMPERS) if (on(d.level)) damper(c, d.a, d.b, wave(t - d.late));
    PIN.forEach(([x, y], i) => { if (on(10 + i * 2)) { gear(c, x, y, 6.8, 9, ((i < 2 ? 1 : -1) * t / 9) * TAU * 2, { hub: false }); screw(c, x, y, 2.4); } }); // tighteners in the anchors
    if (on(21)) { HOSES.slice(1).flat().forEach((p) => coolant(c, p, 2, t, { trips: 2 })); HOSES[0].forEach((p) => coolant(c, p, 2.9, t, { trips: 3 })); for (const p of TO_SHOULDER) energy(c, p, t, { wide: 2, pulses: 2 }); }
    if (on(20)) for (const p of IN_MUSCLE) energy(c, p, t, { wide: 2, pulses: 2 }); if (on(24)) for (const p of MORE) energy(c, p, t + 0.3, { wide: 2, pulses: 2 });
    if (on(24)) for (const [x, y, d] of RIMS) c.blend(x, y, P.cyan[9], 0.35 + 0.55 * wave(d / 70 - t) ** 2);
  },
  over(c, k, t) {
    const on = (n) => k.level >= n; if (!on(17)) return;
    if (on(22)) { if (on(24)) for (const [x, y, d] of SHELL_RIMS) c.blend(x, y, P.cyan[9], 0.45 + 0.5 * wave(d / 70 - t) ** 2); LOUVERS.forEach((list, n) => list.forEach(([x, y], i) => { const s = n ? 1 : -1, w = 1.6 * wave(t - i * 0.12), at = (a, q) => [x + a * 3 - s * q * 1.8, y + a * s * 0.4 + q * 6]; rod(c, at(0, -0.5), at(0, 0.7), 2.4, on(24) ? P.cyan : P.carbon, { bias: on(24) ? 2 : -3 }); rod(c, at(-0.5 - w * 0.6, -0.5), at(-0.5 - w * 0.6, 0.7), 1.2, P.armor, { bias: 3 }); })); } // vents that open and close
    if (on(24)) blazing(c, t); else if (on(19)) halo(c, ...CORE, on(23) ? 84 : 66, P.cyan[8], on(23) ? 0.55 : 0.5);
    if (on(23)) rings(c, t, on(24) ? 1 : 0);
    if (!on(18)) iris(c, 27, t); else turbine(c, 34, on(19) ? 1 : 0, t, on(24) ? 1 : 0);
    if (on(24)) halo(c, ...CORE, 30, WHITE, 0.62 + 0.1 * wave(t));
  },

  muscles(c, m) {
    const flesh_ = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    for (const n of [0, 1]) { flesh_(SKINNED.throat[n], 29 + n); flesh_(SLOPE[n], 11 + n); flesh_(SKINNED.side[n], 23 + n); flesh_(SKINNED.wing[n], 21 + n); }
    for (const n of [0, 1]) { for (let i = 4; i >= 0; i--) flesh_(SKINNED.fingers[i][n], 25 + i); for (const row of SKINNED.front) flesh_(row[n], 31); flesh_(SKINNED.arm[n], 33); }
    solid(c, L([MID, 160], [MID, 310], 2), m.cord, { round: 3 }); for (const n of [0, 1]) { flesh_(SKINNED.low[n], 2 + n); flesh_(SKINNED.high[n], 4 + n); } for (const n of [0, 1]) { flesh_(SKINNED.cap[n], 35 + n); flesh_(STRAP[n], 19 + n); }
    solid(c, mid([[0, 30.4], [4.6, 29.4], [3.6, 40], [2.6, 60], [2.2, 80], [0, 87]]), m.bone, { round: 5 }); COLLAR.forEach((p) => solid(c, T(p, (t) => 6.4 - 1.4 * Math.sin(t * Math.PI)), m.bone, { round: 6 }));
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) { const m = PECS[Math.floor((step - 7) / 3)]; return { kind: 'knit', points: [0.12, 0.36, 0.62, 0.88].map((u) => fanMap(m).point(u, m.tear)) }; }
    if (step <= 22) return { kind: 'gold', points: CRACKS[Math.ceil(step) - 19] };
    if (step <= 24) return { kind: 'free', points: WRAPS.filter((w) => w[2] === Math.ceil(step)).map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
    const n = step - 24, some = (lines, t = 0.5) => lines.map((r) => r.at(t).slice(0, 2)), ribs = (l) => RIB_LEVEL.flatMap((v, i) => (v === l ? some(RIB[i], 0.6) : []));
    const points = n === 1 ? [[148, 70]] : n === 2 ? [[148, 100], [148, 150], [148, 176]] : n <= 4 ? [0.2, 0.5, 0.8].map((t) => COLLAR_LINE[n - 3].at(t).slice(0, 2)) : n <= 8 ? ribs(n) : n <= 16 ? (n % 2 ? [0.2, 0.5, 0.8].map((t) => fanMap(PECS[(n - 9) >> 1]).point(0.5, t)) : [PIN[(n - 10) >> 1]]) : n === 20 ? some(IN_MUSCLE) : n === 21 ? [...some(TO_SHOULDER, 0.9), ...some(RIB[7], 0.6)] : n === 22 ? [[262, 44], [34, 44]] : [CORE];
    return { kind: 'power', points };
  },
});

// The muscle picture, which the scan sweep starts from.
const SKINNED = {
  cap: BOTH.map((s) => lit(s, [[61, 16], [75, 22], [90, 46], [94, 92]], [[53, 23], [63, 34], [71, 50], [78, 90]], { strands: 6 })),
  arm: BOTH.map((s) => lit(s, [[80, 62], [86, 80], [90, 110]], [[69, 58], [69, 78], [76, 104]], { strands: 3 })),
  wing: BOTH.map((s) => lit(s, [[66, 82], [60.6, 92], [60, 108], [58.6, 124], [56, 140], [54, 175]], [[56, 74], [53, 94], [52, 108], [50, 124], [48, 140], [44, 175]], { strands: 3 })),
  side: BOTH.map((s) => ({ a: side(s, [[53, 80], [42, 85], [31, 93], [26.6, 104]]), b: side(s, [[60, 150], [54, 164], [44, 174], [28, 184]]), strands: 11, tendon: 0.93 })),
  throat: BOTH.map((s) => lit(s, [[10, -30], [8, 6], [5, 31]], [[0.6, -30], [0.6, 6], [0.6, 31]], { strands: 2, tendon: 0.85 })),
  high: BOTH.map((s) => ({ a: side(s, [[46, 25], [56, 28.6], [65, 36.6], [71.6, 50]]), b: side(s, [[4.6, 31.4], [20, 38.6], [42, 46], [70.6, 57]]), tendon: 0.84, root: 0.03 })),
  low: BOTH.map((s) => ({ a: side(s, [[4, 33], [20, 38.6], [42, 46], [69, 56]]), b: side(s, [[3.4, 76], [18, 82], [36, 82], [54, 75.6], [69.6, 65.6]]), tendon: 0.85, root: 0.03 })),
  fingers: [0, 1, 2, 3, 4].map((i) => BOTH.map((s) => ({ a: side(s, [[60.4 - i * 0.6, 74 + i * 12], [53, 77 + i * 12], [43 - i, 86 + i * 12]]), b: side(s, [[59.6 - i * 0.6, 87 + i * 12], [52, 91.6 + i * 12], [42 - i, 90 + i * 12]]), strands: 3 }))),
  front: [[78, 100], [101.4, 123], [124.4, 147], [148.4, 178]].map(([y, z]) => BOTH.map((s) => lit(s, [[23.6, y + 0.6], [26.4, (y + z) / 2], [24, z - 0.6]], [[1.6, y], [1.2, (y + z) / 2], [1.6, z]], { strands: 5, root: 0.06, tendon: 0.94 }))),
};
