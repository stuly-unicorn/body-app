// The core from the front, in fine detail: lower ribs, belly muscles, side muscles, tops of the hip bones, and the spine that shines through from behind.
// Same anatomy as ../core.js, twice as fine. Points are written as [distance from the middle, y] in the old size and placed on either side with side().
import { FW, FH, P, C, Mask, FILM, INK, WHITE, TAU, B, L, O, T, join, lerp, wave, turn, clamp, mix, soft, noise, tone, tint, between, done, sheet, stamp, clipped, track, relief, solid, bone, cartilage, muscle, fanMap, band, flow, spark, menders, halo, rod, plate, screw, carbon, coolant, energy, gear, armor, section, Canvas, cords, CORD } from './kit.js';

const MID = 148, BOTH = [-1, 1], NAVEL = [148, 196];
const side = (s, pts) => pts.map(([d, y]) => [MID + s * d * 2, y * 2]); // s = -1 left of the picture (the right side of the body), 1 the other
const both = (pts) => BOTH.map((s) => side(s, pts)); // in every list of two, 0 is left of the picture and 1 is right of it
const mid = (pts) => B([...side(1, pts), ...side(-1, pts).reverse()]); // a shape that is the same on both sides, from the top middle down
const lit = (s, outer, inner, extra) => (s < 0 ? { a: side(s, outer), b: side(s, inner), ...extra } : { a: side(s, inner), b: side(s, outer), ...extra }); // light falls on edge a, so that is always the left one
const memo = new Map(), shape = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
const vessels = (c, lists, r, colors, alpha = 0.9) => { const m = join(...lists.map((p) => T(p.points ?? p, r))); m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.55 * alpha)); solid(c, m, colors, { round: Math.max(2, r * 1.4), grain: 0.2, rim: 0, outline: false, alpha }); }; // like vessel(), but many at once, which is much quicker
const once = (make) => { let s = null; return () => (s ??= sheet(make)); };

// ---- anatomy ------------------------------------------------------------------------------

const HALF = [[62, -30], [62, 0], [61, 22], [58.5, 44], [55.5, 64], [55, 80], [58, 96], [63, 112], [66, 130], [67, 150], [67, 180]];
const WAIST = { 3: [62, 42], 4: [65.5, 62], 5: [66.5, 80], 6: [65.5, 96], 7: [65, 112] }, FLANK = { 1: [65, 2], 2: [69, 20], 3: [68.5, 42], 4: [63, 62], 5: [57, 80] };
const half = (s, puffed, k) => side(s, HALF.map(([d, y], i) => (puffed[i] ? [lerp(d, puffed[i][0], k), lerp(y, puffed[i][1], k)] : [d, y])));
const skin = (a, b) => B([...half(1, WAIST, a), ...half(-1, FLANK, b).reverse()]);

// Ribs 6 to 10: bone from the side round to the front, then cartilage up to the breastbone or to the rib above.
const RIBS = [
  [[[54, -16], [56, -6], [50, 4], [36, 8]], [[36, 8], [22, 2], [8, -10]]],
  [[[55, -4], [57.5, 8], [53, 19], [40, 24]], [[40, 24], [28, 18], [16, 6], [6, -4]]],
  [[[55, 11], [57.5, 23], [54, 34], [44, 39]], [[44, 39], [35, 35], [25, 21]]],
  [[[54, 26], [56.5, 37], [54, 47], [47, 52]], [[47, 52], [40, 49], [33, 37]]],
  [[[52, 41], [54, 50], [52.5, 58], [49, 63]], [[49, 63], [44, 60], [39, 51]]],
];
const RIB = RIBS.map(([b]) => both(b).map(track)), GRISTLE = RIBS.map(([, g]) => both(g).map(track)); // [i][0 right, 1 left].at(0 side .. 1 front)
const HIP = [[24, 175], [19, 150], [15.5, 132], [16.5, 120], [24, 109], [36, 102], [48, 103], [57, 110.5], [61.5, 121], [61.5, 132], [57.5, 140], [54.5, 150], [54, 175]];
const HOLLOW = [[27, 175], [23, 150], [20, 134], [21, 123], [28, 113], [37, 107.5], [47, 108.5], [53, 115], [56, 124], [54, 134], [50, 143], [47, 154], [45, 175]]; // the shallow inside of the wing
const wing = (n) => shape(`hip${n}`, () => B(side(BOTH[n], HIP))), hollow = (n) => shape(`hollow${n}`, () => B(side(BOTH[n], HOLLOW)));

// Three layers of side muscle. The outer one slants down and inward, the one below it up and inward, the deepest runs straight across.
const OUTER = BOTH.map((s) => ({ a: side(s, [[52.6, 42], [43, 53], [34, 62], [25.4, 70]]), b: side(s, [[53, 92], [46, 101.5], [37, 109.5], [25.6, 119]]), tear: 0.4, tendon: 0.76, strands: 12 }));
const INNER = BOTH.map((s) => ({ a: side(s, [[53, 106], [44, 94], [34, 83], [25, 76]]), b: side(s, [[59, 120], [46, 120], [34, 122], [24, 129]]), tendon: 0.76, strands: 8 }));
const ACROSS = BOTH.map((s) => ({ a: side(s, [[49, 30], [37, 30], [24, 24]]), b: side(s, [[52, 72], [38, 73], [24, 74]]), tendon: 0.74, strands: 9 }));
const PSOAS = BOTH.map((s) => lit(s, [[17, 44], [24, 80], [33, 115], [42, 156]], [[9, 40], [13, 80], [20, 115], [29, 156]], { strands: 3 })); // from the spine to the thigh
const EDGE = BOTH.map((s) => lit(s, [[61, -20], [60.4, 10], [58, 34], [54.6, 56], [54, 72]], [[55, -20], [54, 10], [51, 34], [49, 56], [51, 70]], { strands: 3 })); // rim of the broad back muscle
const SEAT = BOTH.map((s) => lit(s, [[61, 113], [64.6, 124], [65.6, 138], [65.4, 158]], [[57, 114], [61, 126], [57.6, 140], [55, 158]], { strands: 2 })); // outside of the hip

// The straight belly muscle: four bellies on each side with tendon lines in between, and a pale line down the middle.
const ROWS = [12, 36, 62, 88, 172], TEARS = { 1: [0.47, 0.56], 3: [0.25, 0.22] };
const outside = (y) => (y < 30 ? lerp(21.6, 24, clamp((y - 9) / 21)) : y < 100 ? 24 : lerp(24, 13.6, clamp((y - 100) / 68) ** 1.25));
const SEAM = [16, 123], ZIP = [-12, 42, 71, 97, 139]; // where the gap in the middle is, and how far down it is closed after each of steps 19 to 22
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const zipAt = (closed) => { const n = Math.min(3, Math.floor(closed)); return lerp(ZIP[n], ZIP[n + 1], closed - n); };
const gapAt = (y, closed) => 7.6 * ease((y - SEAM[0] + 12) / 22) * ease((SEAM[1] + 16 - y) / 30) * ease((y - zipAt(closed)) / 14); // half its width at height y
function belly(closed) { // [row][side], pushed apart by the gap
  const key = closed.toFixed(2); if (memo.has(`belly${key}`)) return memo.get(`belly${key}`);
  const made = ROWS.slice(0, 4).map((top, i) => BOTH.map((s, n) => {
    const end = ROWS[i + 1], line = (pick) => side(s, Array.from({ length: 9 }, (_, j) => { const q = j / 8, bow = Math.sin(q * Math.PI) ** 0.6, tilt = pick ? (i ? -1.5 : -3.6) * (1 - q) - (i < 3 ? 1.5 * q : 0) : 0, y = lerp(top + 0.5, end - 0.5, q) + tilt, g = gapAt(y, closed); return pick ? [outside(y) + 0.9 * bow + g * 0.5, y] : [1.9 - 0.6 * bow + g, y]; })), [inner, outer] = [line(0), line(1)];
    return { a: s < 0 ? outer : inner, b: s < 0 ? inner : outer, tear: TEARS[i]?.[n] ?? 0.5, root: i === 0 ? 0.16 : i === 3 ? 0.035 : 0.09, tendon: i === 3 ? 1.1 : 0.91, strands: 6 };
  }));
  if (memo.size > 400) for (const old of memo.keys()) if (old.startsWith('belly')) memo.delete(old); memo.set(`belly${key}`, made); return made;
}
const GROIN = both([[60, 121], [48, 135], [35, 147], [22, 157]]); // the band from the hip bone down to the middle

// Blood and nerves.
const AORTA = track([[156, -12], [157, 60], [156, 130], [153, 192]]), CAVA = track([[142, 206], [139, 130], [138, 60], [139, -12]]);
const LEG_ARTERY = [[[153, 188], [137, 212], [112, 246], [92, 312]], [[153, 188], [167, 212], [188, 246], [206, 312]]].map(track), LEG_VEIN = [[[78, 312], [102, 254], [126, 222], [142, 200]], [[194, 312], [178, 252], [160, 222], [142, 200]]].map(track);
const wallArtery = (closed) => shape(`wall${closed.toFixed(2)}`, () => BOTH.map((s) => ['a', 'v'].map((w) => track(side(s, [[31, 153], [27, 138], [21, 124], [16, 110], [13.4, 94], [12.6, 76], [13.8, 58], [11.6, 40], [12.6, 22], [10, -6]].map(([d, y]) => [d + (w === 'v' ? 2.3 : 0) + gapAt(y, closed) * 0.8, y])))))); // the vessels of the belly wall, seen through the muscle
const TWIGS = [[[13.4, 94], [18, 88], [21, 80]], [[13, 70], [8, 64], [6, 56]], [[13.8, 58], [19, 52], [21.4, 44]], [[11.6, 38], [7, 32], [5.6, 25]], [[16, 110], [10, 104], [8, 96]]];
const FLANK_VEIN = both([[34, 153], [38, 138], [44, 122], [47.6, 106], [47, 92], [49.6, 74], [51, 62]]).map(track), HIP_ARTERY = both([[33, 153], [44, 138], [53.6, 127], [55, 114], [49, 104], [43, 94]]).map(track);
const NERVES = [[[54, 60], [47, 68.5], [37, 78.5], [26, 87]], [[54, 75], [47, 84], [37.4, 94], [26.4, 103]]].map((p) => both(p).map(track)); // they run between the side muscles to the belly
const RIB_ARTERY = [0, 1, 2, 3].map((i) => RIB[i].map((r) => track([0.1, 0.3, 0.5, 0.7, 0.94].map((t, n) => { const [x, y] = r.at(t); return [x, y + 9.4 - Math.abs(n - 2.6)]; })))).flat(); // one below every rib

const SORE = [
  { kind: 'heat', x: 216, y: 52, r: 42 }, { kind: 'bruise', x: 68, y: 200, rx: 42, ry: 36 }, { kind: 'heat', x: 116, y: 132, r: 44 },
  { kind: 'bruise', x: 208, y: 220, rx: 40, ry: 26 }, { kind: 'swell', x: 256, y: 160, r: 50 }, { kind: 'swell', x: 36, y: 60, r: 46 },
];
const WRAPS = [[[8, 262], [288, 258], 23], [[8, 277], [288, 273], 24], [[8, 292], [288, 288], 24]];

// ---- things that never change, drawn once ------------------------------------------------------------------

const FAR = tint(P.bone, C.flesh, 0.5), FARTHER = tint(P.bone, C.flesh, 0.72);
const back = once((c) => { // the back halves of the ribs
  bone(c, join(...[[[8, -8], [24, -7], [42, 3], [53, 16]], [[9, 9], [26, 10], [43, 20], [52, 32]], [[9, 25], [27, 28], [42, 39], [49, 51]], [[10, 41], [22, 46], [31, 55], [36, 64]]].flatMap((p, i) => both(p).map((q) => T(q, (t) => 4.8 - (i > 2 ? t * 2 : 0))))), { colors: FARTHER, round: 6, glass: 0 });
});
const backbone = (all) => once((c) => { // all = false: only the top, which is all that armor leaves in view
  if (all) bone(c, mid([[0, 126], [15, 127], [18, 138], [15, 158], [0, 160]]), { round: 14, colors: tint(P.bone, C.flesh, 0.24) });
  if (all) for (const [d, y] of [[7, 136], [6.4, 147]]) for (const s of BOTH) { for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if ((i / 3.6) ** 2 + (j / 2.7) ** 2 < 1) c.set(MID + s * d * 2 + i, y * 2 + j, P.bone[j < 0 ? 0 : 1]); }
  const tops = Array.from({ length: all ? 8 : 2 }, (_, i) => -16 + i * 33.6), wide = (i) => 18 + i * 0.7;
  if (all) bone(c, join(...tops.flatMap((y, i) => BOTH.map((s) => T([[MID + s * 14, y + 13], [MID + s * (i > 2 ? 26 : 22), y + 9], [MID + s * (i > 2 ? 38 : 28), y + 8]], (t) => 4.6 - t * 1.4)))), { colors: FAR, round: 5, glass: 0 });
  solid(c, join(...tops.map((y, i) => L([MID - wide(i) + 4, y + 29.8], [MID + wide(i) - 4, y + 29.8], 4))), tint(P.cartilage, C.flesh, 0.12), { round: 4, grain: 0.2 });
  bone(c, join(...tops.map((y, i) => { const w = wide(i); return B([[MID - w, y], [MID, y + 1.6], [MID + w, y], [MID + w - 3.6, y + 13], [MID + w, y + 26], [MID, y + 24.6], [MID - w, y + 26], [MID - w + 3.6, y + 13]]); })), { round: 11, colors: tint(P.bone, C.flesh, 0.1) });
  tops.forEach((y, i) => { const w = wide(i) - 4; for (let x = -w; x <= w; x++) { const q = (x / w) ** 2; c.blend(MID + x, y + 4.6 - q * 1.4, P.bone[3], 0.35); c.blend(MID + x, y + 5.6 - q * 1.4, P.bone[12], 0.3); c.blend(MID + x, y + 21.4 + q * 1.4, P.bone[3], 0.35); if ((x + 40) % 5 === 0) for (let j = 8; j < 19; j++) c.blend(MID + x + Math.sin(j / 5) * 0.8, y + j, P.bone[4], 0.16); } for (const s of BOTH) { c.blend(MID + s * 6, y + 13, P.bone[1], 0.7); c.blend(MID + s * 6 + 1, y + 13, P.bone[2], 0.5); } }); // hard end plates and the fine beams that carry the load
});
const spine = backbone(true), spineTop = backbone(false);
const pelvis = once((c) => { // both wings of the hip bone, with a thick crest and a shallow, thin middle
  for (const n of [0, 1]) {
    bone(c, wing(n), { round: 12, seed: 4 + n }); const m = hollow(n), { lit: light, d } = relief(m, 15);
    m.each((x, y) => { const i = y * FW + x; c.blend(x, y, tone(P.bone, 3.2 + (1 - light[i]) * 5.4 + (soft(x, y, 12, 8) - 0.5) * 1.6, x, y), clamp(d[i] / 6) * 0.82); });
    const s = BOTH[n]; for (const p of [[[25, 142], [28, 124], [36, 113], [46, 109]], [[31, 148], [34, 131], [42, 119], [52, 116]], [[38, 150], [41, 138], [48, 128], [55, 125]], [[20, 126], [30, 121], [42, 122], [54, 130]], [[21, 136], [32, 131], [43, 133], [50, 140]]]) { const g = track(side(s, p)); for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); c.blend(x, y, P.bone[2], 0.26); c.blend(x, y + 1, P.bone[11], 0.2); } }
    const lip = track(side(s, [[20, 113], [26, 107], [36, 103.6], [48, 104.6], [56, 111.4], [59.8, 121]])); for (let i = 0; i <= lip.len; i++) { const [x, y] = lip.at(i / lip.len); c.blend(x, y, P.bone[12], 0.5); c.blend(x, y + 3, P.bone[4], 0.3); }
    const joint = track(side(s, [[17.4, 122], [16.4, 132], [19, 146]])); for (let i = 0; i <= joint.len; i++) { const [x, y] = joint.at(i / joint.len); c.blend(x, y, P.cartilage[8], 0.8); c.blend(x + s, y, P.bone[2], 0.6); }
  }
});
const cage = once((c) => {
  for (let i = RIBS.length - 1; i >= 0; i--) cartilage(c, join(...both(RIBS[i][1]).map((p) => T(p, (t) => 6 - t * 0.8))), 6);
  GRISTLE.forEach((two, i) => two.forEach((g) => { for (let n = 4; n < g.len - 4; n++) { const [x, y] = g.at(n / g.len, 1.4); if (noise(n >> 2, i, 6) > 0.35) c.blend(x, y, P.cartilage[4], 0.3); } }));
  for (let i = RIBS.length - 1; i >= 0; i--) bone(c, join(...both(RIBS[i][0]).map((p) => T(p, (t) => 5.2 + t * 0.9 + 1.1 * clamp((t - 0.86) / 0.14)))), { round: 8, seed: i + 2, glass: 0.1 }); // from the bottom up, so every rib keeps its outline
  RIB.forEach((two, i) => two.forEach((r) => { for (let n = 8; n < r.len - 6; n++) for (const o of [-1.8, 2]) { const [x, y] = r.at(n / r.len, o + 1.2 * Math.sin(n / 21)); c.blend(x, y, P.bone[4], 0.16 + 0.1 * noise(n >> 3, i, 5)); } }));
  bone(c, mid([[0, -10], [4.4, -8], [4, 3], [2.2, 10], [0.7, 14], [0, 14.4]]), { round: 7, seed: 5 }); // the tip of the breastbone
});
// The thin muscles between two ribs. Their fibers slant down and forward.
function lattice(c, colors) {
  for (let i = 0; i < 4; i++) for (const n of [0, 1]) { const a = RIB[i][n], b = RIB[i + 1][n]; for (let k = 0; k <= 150; k++) { const t = k / 150, [ax, ay] = a.at(t), [bx, by] = b.at(t), w = Math.hypot(bx - ax, by - ay); for (let j = 0; j <= w * 1.5; j++) { const u = j / (w * 1.5), x = Math.floor(lerp(ax, bx, u)), y = Math.floor(lerp(ay, by, u)), s = (t * a.len + u * w * 0.8) / 4, fade = clamp((0.9 - t) * 5); if (fade > 0) c.blend(x, y, tone(colors, 3 + 4.4 * Math.sin(turn(s) * Math.PI) - u * 2.4 + (noise(Math.floor(s), i, 4) - 0.5) * 2, x, y), 0.4 * fade); } } }
}

// ---- the belly muscle ----------------------------------------------------------------------------------------

function abs(c, k, weak, closed) {
  const rows = belly(closed), red = between(P.muscle, P.weak, weak), pale = tint(P.tendon, P.weak[7], weak * 0.35), here = new Mask(FW, FH);
  const plated = clamp(k.level - 12, 0, 4); if (plated) carbon(c, shape(`suit${plated}`, () => { const end = ROWS[plated]; return mid([[0, 15], [19.4, 14], [23.4, 24], [24.4, 60], ...(end > 80 ? [[24.4, 88]] : []), ...(end > 100 ? [[23, 118], [18, 146]] : []), [outside(end), end], [0, end]].filter(([, y]) => y <= end)); }), { angle: 0.2 }); // a flexible suit below the armor
  rows.forEach((pair, i) => pair.forEach((def, n) => {
    if (k.level >= 13 + i) return; const s = BOTH[n], map = fanMap(def);
    muscle(c, def, { progress: i === 1 ? k.knit(2) : i === 3 ? k.knit(3) : 3, weak, seed: 3 + i * 2 + n });
    for (const [p, [t, u]] of map.at) { // every belly bulges: light on its upper half, shade where it dips down to the next tendon line
      if (c.data[p] < 0) continue; const x = p % FW, y = (p / FW) | 0, long = i === 3 ? 2.6 : 1, q = t * long, low = i === 3 ? 0 : clamp((t - 0.62) / 0.3), high = clamp(1 - Math.abs(q - 0.24) / 0.17) * clamp(1 - Math.abs(u - 0.4) / 0.42), from = s > 0 ? u : 1 - u; here.d[p] = 1;
      if (low) c.blend(x, y, red[1], 0.42 * low); if (high) c.blend(x, y, red[11], 0.34 * high * (0.8 + ((x + y) & 1) * 0.4));
      const open = gapAt(y / 2, closed); if (open > 0.6) { const raw = clamp(open / 3) * clamp(1 - (from * map.wide - noise(y >> 1, n, 8) * 4) / 6); if (raw > 0) c.blend(x, y, tone(P.torn, 6 + noise(x, y >> 1, 3) * 4 - from * 20, x, y), raw * 0.95); } // the edges of the gap are raw
    }
  }));
  // The three tendon lines zigzag across, with short silky fibers that run up and down.
  ROWS.slice(1, 4).forEach((y0, i) => BOTH.forEach((s, n) => { if (k.level >= 13 + i) return; const g = gapAt(y0, closed) * 2; for (let d = 3; d < 49; d++) { const x = MID + (s < 0 ? -1 : 0) + s * Math.round(d + g - (d / 49) * g * 0.5), yc = y0 * 2 - (d / 49) * 3 + 2.6 * Math.sin(d / 4.4 + i * 2 + n) + 1.6 * Math.sin(d / 2.1 + i), high = 2.6 + 2.6 * noise(d >> 1, i * 2 + n, 21), rim = clamp((49 - d) / 3); for (let j = -Math.ceil(high); j <= high + 1; j++) { const y = Math.round(yc + j); if (c.get(x, y) < 0) continue; if (j > high) { c.blend(x, y, red[0], 0.7); continue; } c.blend(x, y, tone(pale, 8.4 - Math.abs(j) * 0.7 - j * 0.35 + (d % 2 ? 1.2 : -1) - (s > 0 ? d : 49 - d) * 0.05, x, y), (Math.abs(j) > high - 1 ? 0.6 : 0.95) * rim); } } }));
  // The pale line in the middle: crossed fibers where it is closed, stretched threads where it is not.
  const zip = zipAt(closed) * 2; if (k.level < 16) for (let y = 26; y < FH; y++) {
    const g = gapAt(y / 2, closed) * 2; if (g > 1.2) continue; const w = y < NAVEL[1] ? 2.7 : 1.9;
    for (let x = -4; x < 4; x++) { const e = Math.abs(x + 0.5) / (w + g), v = 7.2 - e * 2.8 - x * 0.5 + (soft(x + y * 0.5, y, 5, 41) - 0.5) * 3 + (turn((x + y) / 9) < 0.25 ? 0.8 : turn((x - y) / 11) < 0.25 ? -1 : 0); if (e < 1) c.set(MID + x, y, tone(pale, v, x, y)); else if (e < 1.35) c.blend(MID + x, y, red[0], 0.7); }
  }
  if (closed < 4) for (let y = 36; y < 264; y += 1) { const g = gapAt(y / 2, closed) * 2, near = clamp(1 - (y - zip) / 34); if (g < 2 || (near > 0 ? y % 5 : y % 19)) continue; const slant = (y % 2 ? 1 : -1) * (near ? 5 : 2); for (let x = -g - 2; x <= g + 2; x += 0.5) { const q = x / (g + 2), sag = (1 - q * q) * (near ? 1.5 : 4); c.blend(MID + x, y + q * slant + sag, pale[Math.abs(q) > 0.7 ? 7 : 11], near ? 0.95 : 0.55); if (near) c.blend(MID + x, y + 1 + q * slant + sag, pale[4], 0.6); } }
  if (gapAt(NAVEL[1] / 2, closed) < 0.5 && k.level < 16) navel(c, pale);
  if (plated > 3) return; const behind = spine().data; for (let i = 0; i < behind.length; i++) if (here.d[i] && behind[i] >= 0) c.data[i] = mix(c.data[i], behind[i], 0.13); // the spine shines through
}
function navel(c, pale) { for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x * 1.16, y), up = (x * 0.5 + y * 0.8) / 8; if (d < 7.6) c.set(MID + x, NAVEL[1] + y, d < 1.8 ? P.muscle[1] : d < 4 ? tone(P.muscle, 3.4 + up * 4, x, y) : tone(pale, 5.8 + (d < 5.6 ? up * 5 : -up * 5) + (turn(Math.atan2(y, x) / TAU * 9) < 0.25 ? -1.6 : 0), x, y)); else if (d < 8.6) c.blend(MID + x, NAVEL[1] + y, pale[1], 0.6); } }

// ---- the machine -------------------------------------------------------------------------------------------------

const cutOut = (line, a, b) => [0, 1, 2, 3, 4, 5, 6].map((n) => line.at(lerp(a, b, n / 6)).slice(0, 2));
const EYE_AT = [0.68, 0.44, 0.42, 0.42, 0.4]; // where the emitter sits on each rib
const EYES = RIB.map((two, i) => two.map((r) => r.at(EYE_AT[i]).slice(0, 2))), HIP_EYES = BOTH.map((s) => side(s, [[50, 106.6], [58.8, 120.6], [56.6, 142]]));
const ribPlate = (i) => shape(`rib${i}`, () => { const e = EYE_AT[i], gap = 8.4 / RIB[i][0].len, parts = [[0.02, e - gap], [e + gap, 0.96]]; return { mask: join(...RIB[i].flatMap((r) => parts.map(([a, b]) => T(cutOut(r, a, b), (t) => 4.6 + (a > 0.1 ? t * 1.1 : 0))))), screws: RIB[i].flatMap((r) => [e - gap - 0.07, e + gap + 0.07, 0.9].map((t) => r.at(t).slice(0, 2))), seams: RIB[i].flatMap((r) => [e - gap - 0.15, lerp(e + gap, 0.96, 0.6)].map((t) => [r.at(t, -7).slice(0, 2), r.at(t, 7).slice(0, 2)])) }; });
const rimPlate = (n) => wing(n).minus(hollow(n).shrink(1)).shrink(2), panel = (n) => hollow(n).shrink(3), WHEEL = BOTH.map((s) => [MID + s * 77, 252]);
const RAIL = both([[27.6, 73], [27.8, 95], [28, 115.6]]), RAIL_LINE = RAIL.map(track), bracket = (n) => join(...PINS[n].map(([x, y]) => B([[x - 8, y - 6], [x + 7, y - 7], [x + 8, y + 6], [x - 7, y + 7]])));
const PINS = OUTER.map((m) => [0.45, 0.72, 0.97].map((u) => fanMap(m).point(u, 0.06))), GRIPS = OUTER.map((m) => [0.45, 0.72, 0.97].map((u) => fanMap(m).point(Math.min(u, 0.93), 0.42)));

// Honeycomb: how close a point is to a cell wall (0 = on it), and the middle of the cell it is in.
function honey(x, y, size) {
  const q = (x * 0.57735 - y / 3) / size, r = (y * 0.66667) / size, s = -q - r; let a = Math.round(q), b = Math.round(r); const d = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - r), dd = Math.abs(d - s); if (da > db && da > dd) a = -b - d; else if (db > dd) b = -a - d;
  const cx = size * 1.73205 * (a + b / 2), cy = size * 1.5 * b, dx = Math.abs(x - cx), dy = Math.abs(y - cy); return { wall: Math.min(size * 0.86603 - dx, (size * 1.73205 - (dx + dy * 1.73205)) / 2), a, b, cx, cy };
}

// The armor over the belly: five rows that lie over each other like scales and slide a little with every breath.
const SCALES = [[12.6, 34], [36, 60], [62, 85.6], [87.6, 117], [119, 150]], SLIDE = [-6, -3.4, 0, 2.6, 5];
const socket = (c, x0, y0, r) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d < r) c.set(x, y, d > r - 1 ? P.carbon[0] : d > r - 2.4 ? tone(P.carbon, 4.4 + (dx * 0.62 + dy * 0.74) / d * 3, x, y) : P.carbon[1]); } }; // a round, sunken seat for something that turns
const wide = (y) => outside(y) + 0.6, tile = ([a, b]) => { const w = wide; return join(...BOTH.map((s) => B(side(s, [[2.6, a + 1.4], [4, a], [w(a) - 4.4, a - (a > 20 ? 0.8 : 2)], [w(a) - 0.6, a + 2.4], [w((a + b) / 2) + 0.4, (a + b) / 2], [w(b) - 0.8, b - 3.6], [w(b) - 5, b - 0.4], [4, b], [2.6, b - 1.4]])))); };
const BELLIES = SCALES.map(([a, b]) => BOTH.map((s) => { const ys = [0, 0.25, 0.5, 0.75, 1].map((q) => lerp(a, b, q)); return lit(s, ys.map((y) => [wide(y) + 0.4, y]), ys.map((y) => [2.4, y]), { strands: 6, root: 0.1, tendon: 0.91 }); })); // in every plate you look into the muscle it protects
const layer = (odd, hot) => shape(`layer${odd}${hot}`, () => { // every second row on one sheet, because they do not touch. Returns the pixels of [row][side], and where its tiles meet
  const mine = SCALES.map((q, i) => i).filter((i) => i % 2 === odd), top = join(...mine.map((i) => tile(SCALES[i]))), parts = SCALES.map(() => [[], []]), glow = SCALES.map(() => []), rowOf = (y) => mine.find((i) => y < (SCALES[i][1] + 1) * 2) ?? mine.at(-1);
  const low = mine.filter((i) => i), tongue = join(...low.flatMap((i) => { const a = SCALES[i][0]; return BOTH.map((s) => B(side(s, [[4, a - 4.4], [wide(a) - 3.4, a - 5], [wide(a) - 2.6, a + 5], [4, a + 5]]))); }));
  const c = sheet((c) => {
    solid(c, tongue, hot ? P.cyan : P.carbon, { round: 4, grain: 0.2, bias: hot ? 1.5 : -0.8 }); for (const i of low) for (const s of BOTH) for (const d of [8, 18]) rod(c, [MID + s * d * 2, SCALES[i][0] * 2 - 8], [MID + s * d * 2, SCALES[i][0] * 2 + 6], 1.8, P.chrome); // the part that slides below the row above
    plate(c, top, { bevel: 3, engrave: 0, seed: 13 + odd, seams: mine.flatMap((i) => { const [a, b] = SCALES[i], m = (a + b) / 2; return BOTH.flatMap((s) => [-3, 3].map((q) => side(s, [[wide(a) - 5, m + q], [wide(a) + 3, m + q]]))); }) });
    const { d: deep } = relief(top, 12);
    const flesh = sheet((s) => mine.forEach((i) => BELLIES[i].forEach((def, n) => cords(s, def, { seed: 3 + i * 2 + n })))), where = new Map(); for (const i of mine) for (const def of BELLIES[i]) for (const [p, at] of fanMap(def).at) where.set(p, at);
    top.each((x, y) => { // the belly bulges behind the frame: light on its upper half, dark where it dips below the frame
      const p = y * FW + x, e = deep[p] - 4.4, v = flesh.data[p], at = where.get(p); if (e < 0) return; if (e < 1.2 || v < 0 || !at) { c.set(x, y, P.carbon[0]); return; } const i = rowOf(y), [t, u, w] = at, s = x < MID ? -1 : 1, from = s > 0 ? u : 1 - u;
      c.set(x, y, v); c.blend(x, y, CORD[11], 0.46 * clamp(1 - Math.abs(t - 0.36) / 0.26) * clamp(1 - Math.abs(from - 0.45) / 0.4)); c.blend(x, y, CORD[1], 0.5 * clamp((Math.abs(from - 0.48) - 0.24) / 0.26)); c.blend(x, y, CORD[0], 0.55 * clamp((t - 0.7) / 0.3) + 0.5 * clamp(1 - (e - 1.2) / 3));
      if (t > 0.1 && t < 0.9 && [0.27, 0.5, 0.73].some((q) => Math.abs(u - q) * w < 0.75)) glow[i].push([x, y, Math.hypot(x - NAVEL[0], y - NAVEL[1])]);
    });
    for (const i of mine) { const [a, b] = SCALES[i]; for (const s of BOTH) for (const [d, y] of [[4.6, a + 2.6], [wide(a) - 3.6, a + 2.2], [4.6, b - 2.4], [wide(b) - 3.8, b - 3]]) screw(c, MID + s * d * 2, y * 2, 2); }
  });
  c.data.forEach((v, p) => { if (v >= 0) parts[rowOf((p / FW) | 0)][p % FW < MID ? 0 : 1].push(p, v); }); return { parts: parts.map((two) => two.map((p) => Int32Array.from(p))), glow };
});
function scales(c, k, t) {
  const b = wave(t), rows = [4, 3, 2, 1, 0].filter((i) => k.level >= 13 + Math.min(i, 3)), more = k.level >= 24 ? 1.5 : 1;
  for (const i of rows) {
    const { parts: { [i]: parts }, glow: { [i]: glow } } = layer(i % 2, k.level >= 24 ? 1 : 0), dy = Math.round(SLIDE[i] * (0.15 + 0.85 * b) * more), dx = Math.round((i < 4 ? 1.6 : 0.8) * b * more);
    parts.forEach((p, n) => { const move = dy * FW + (n ? dx : -dx); for (let q = 0; q < p.length; q += 2) { const at = p[q] + move; if (at >= 0 && at < c.data.length) c.data[at] = p[q + 1]; } });
    if (k.level >= 19) { const power = k.level >= 24 ? 1 : 0.7; for (const [x, y, d] of glow) c.blend(x + (x < MID ? -dx : dx), y + dy, P.cyan[9], power * (0.4 + 0.6 * wave(d / 95 - t) ** 3)); }
  }
}

// A small emitter: a knurled ring that turns around a lens.
function eye(c, [x0, y0], r, t, power) {
  for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > r + 0.9) continue; const up = -(dx * 0.62 + dy * 0.74) / (d || 1), notch = turn((Math.atan2(dy, dx) / TAU) * 10 - t * 2);
    c.set(x, y, d > r ? P.titan[0] : d > r * 0.62 ? tone(P.titan, 6.6 + up * 3.6 + (notch < 0.34 ? -3.4 : 0.8), x, y) : d > r * 0.5 ? P.carbon[0] : tone(power ? P.cyan : P.armor, (power ? 8.6 : 4.6) - up * 2 * (d / r) + (1 - d / r) * 3 + (dx < 0 && dy < 0 && d > r * 0.16 && d < r * 0.42 ? 2 : 0), x, y));
  }
}
function damper(c, a, b, out) { const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], cut = 0.64 - 0.22 * out; rod(c, at(cut), at(1), 1.2, P.chrome); rod(c, at(0.05), at(cut), 2.4, P.armor, { bias: 1.5 }); rod(c, at(cut), at(cut + 0.04), 2.8, P.titan); screw(c, ...at(0), 2); screw(c, ...at(1), 2); }
const DAMPERS = [0, 1, 2, 3].flatMap((i) => [0, 1].map((n) => ({ level: i + 2, a: RIB[i][n].at(0.8), b: RIB[i + 1][n].at(i > 2 ? 0.76 : 0.72), late: i * 0.12 })));

// Every pixel around a point, with its distance and direction worked out once.
const disk = (key, [x0, y0], R) => shape(`disk${key}`, () => { const list = []; for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(FH - 1, y0 + R); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x <= Math.min(FW - 1, x0 + R); x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d < R) list.push([x, y, d, Math.atan2(dy, dx) / TAU, -(dx * 0.62 + dy * 0.74) / (d || 1)]); } return list; }); // [x, y, distance, turn 0..1, how much a wall that faces this way catches the light]
// The flywheel in each hip: 24 teeth around six coils. A small gear drives it.
function flywheel(c, n, t, power) {
  const spin = ((n ? 1 : -1) * t) / 3, way = n ? 1 : -1, [x0, y0] = WHEEL[n];
  for (const [x, y, d, a, up] of disk(`wheel${n}`, WHEEL[n], 21)) {
    const w = turn((a - spin) * 24), tip = w > 0.25 && w < 0.75 ? 20 : 17.8, m = turn((a - spin) * 6); if (d > tip + 1) continue; let color;
    if (d > tip) color = P.titan[0]; else if (d > 15) color = tone(P.titan, 6.8 + up * 3 * ((d - 16) / 2) + (d > tip - 1 ? 2 : 0), x, y); else if (d > 14) color = power ? P.cyan[8] : P.carbon[0];
    else if (d > 7.4) color = m < 0.24 ? tone(P.titan, 6.4 + up * 2, x, y) : m < 0.32 || m > 0.92 ? (power ? tone(P.cyan, 7 + 3 * wave(a * 2 - t), x, y) : P.carbon[0]) : tone(P.copper, 6 + up * 1.4 + (Math.floor(d) % 2 ? -2.4 : 1), x, y);
    else if (d > 6.4) color = P.carbon[0]; else color = tone(power ? P.cyan : P.titan, (power ? 7.4 : 6.6) + (d > 3 ? up * 3 : -up * 2) + (power ? 3 - d * 0.5 : 0), x, y);
    c.set(x, y, color);
  }
  screw(c, x0, y0, 2.2); const g = [x0 + way * 18.4, y0 - 17.4]; gear(c, ...g, 6.6, 8, -((way * t) / 1) * TAU + 0.39, { hub: false, colors: P.chrome }); screw(c, ...g, 2);
}
// Turnbuckles that keep the side muscle tight.
function tighteners(c, n, t) { PINS[n].forEach((p, i) => { const g = GRIPS[n][i], pull = 0.05 * wave(t - i * 0.15), at = (q) => [lerp(p[0], g[0], q), lerp(p[1], g[1], q)], len = Math.hypot(g[0] - p[0], g[1] - p[1]), nx = -(g[1] - p[1]) / len, ny = (g[0] - p[0]) / len, e = at(0.94 - pull); rod(c, p, e, 1.5, P.chrome); rod(c, at(0.42 - pull), at(0.72 - pull), 3, P.titan, { bias: 1.4 * Math.sin(t * TAU + i) * 0.6 }); rod(c, [e[0] - nx * 5, e[1] - ny * 5], [e[0] + nx * 5, e[1] + ny * 5], 2.4, P.titan); bolt(c, ...p, 4.4, 0.12 * Math.sin(t * TAU + i)); }); }
function bolt(c, x0, y0, r, angle) { // a big six-sided bolt
  for (let y = Math.floor(y0 - r - 2); y <= y0 + r + 2; y++) for (let x = Math.floor(x0 - r - 2); x <= x0 + r + 2; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), f = turn(((Math.atan2(dy, dx) - angle) / TAU) * 6) - 0.5, h = d * Math.cos((f * TAU) / 6); if (h > r + 1) continue; c.set(x, y, h > r ? P.titan[0] : tone(P.chrome, h > r - 1.3 ? 6.8 - ((dx * 0.62 + dy * 0.74) / d) * 5 : d < r * 0.4 ? 2.4 : 8.4, x, y)); }
}

// The emitter is drawn large on a layer of its own, then put down smaller, so that it fits inside one row of abs.
const SCALE = 0.56;
const boxes = shape('boxes', () => Array.from({ length: 61 }, (_, i) => { const a = (i - 30.5) / SCALE, b = (i - 29.5) / SCALE, list = []; for (let q = Math.floor(a); q < b; q++) list.push([q, Math.min(b, q + 1) - Math.max(a, q)]); return list; }));
function smaller(c, big) { // every pixel is the average of the pixels it covers
  const [x0, y0] = NAVEL; for (let j = 0; j < 61; j++) for (let i = 0; i < 61; i++) {
    let r = 0, g = 0, b = 0, n = 0, all = 0; for (const [q, v] of boxes[j]) for (const [p, u] of boxes[i]) { const w = u * v, color = big.get(x0 + p, y0 + q); all += w; if (color >= 0) { r += (color >> 16) * w; g += ((color >> 8) & 255) * w; b += (color & 255) * w; n += w; } }
    if (n < all * 0.3) continue; const color = (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n); if (n > all * 0.95) c.set(x0 + i - 30, y0 + j - 30, color); else c.blend(x0 + i - 30, y0 + j - 30, color, n / all);
  }
}
// The emitter at the navel. First a six-sided shutter, then three rings deep in the belly that turn against each other.
const HUB = 42, ringOf = (r0, r1, d, up) => 6.4 + up * 3.4 * (((d - r0) / (r1 - r0)) * 2 - 1) - 4.4 * clamp(1 - (r1 - d) / 2.6) * clamp(up + 0.2); // each ring lies deeper, in the shadow of the one around it
const collar = () => shape('collar', () => {
  const at = (a, r) => [NAVEL[0] + Math.cos(a) * r, NAVEL[1] + Math.sin(a) * r], c = sheet((c) => {
    plate(c, O(...NAVEL, HUB).minus(O(...NAVEL, 35.4)), { bevel: 2.6, engrave: 0 }); for (let k = 0; k < 24; k++) if (k % 4) screw(c, ...at((k / 24) * TAU + Math.PI / 6, 38.8), 1.4);
    solid(c, join(...[0, 1, 2].map((k) => { const a = (k / 3) * TAU + Math.PI / 2; return L(at(a, 40), at(a, 47), 7, 4.6); })), P.titan, { round: 4 }); solid(c, join(...[0, 1, 2].map((k) => O(...at((k / 3) * TAU - Math.PI / 2, 40), 8.6))), P.carbon, { round: 3 }); for (let k = 0; k < 3; k++) screw(c, ...at((k / 3) * TAU + Math.PI / 2, 45), 2.8);
  }), list = []; c.data.forEach((v, p) => { if (v >= 0) list.push(p, v); }); return Int32Array.from(list);
});
function shutter(c, t) {
  const R = 23, open = 8.6 + 2.6 * wave(t), swing = 0.05 * wave(t);
  for (const [x, y, d, a, up] of disk('small', NAVEL, 25)) {
    if (d > R + 1) continue; if (d > R) { c.set(x, y, P.titan[0]); continue; } if (d > R - 6) { c.set(x, y, tone(P.titan, 6.8 + up * 4 * ((d - R + 3) / 3) + (d < R - 5 ? -4 : 0), x, y)); continue; }
    const q = turn((a - swing) * 6), h = d * Math.cos(((q - 0.5) * TAU) / 6), along = d * Math.sin(((q - 0.5) * TAU) / 6); // the hole is a hexagon
    if (h < open) c.set(x, y, tone(d < 3.4 ? P.cyan : P.armor, d < 3.4 ? 4.6 - d * 0.5 : 1 + (Math.floor(d) % 3 === 0 ? 1.8 : 0) - up, x, y)); else c.set(x, y, h < open + 1 ? P.titan[11] : tone(P.titan, 5 + up * 2 + (along + h * 0.55 > open * 0.95 ? 2.2 : 0) - (Math.abs(along + h * 0.55 - open * 0.95) < 0.7 ? 5 : 0), x, y));
  }
  for (let k = 0; k < 6; k++) screw(c, NAVEL[0] + Math.cos((k / 6) * TAU) * (R - 3), NAVEL[1] + Math.sin((k / 6) * TAU) * (R - 3), 1.7);
}
function emitter(c, t, power, blaze) {
  const A = t / 5, D = -t / 6, E = t / 3; // whole steps of 40 teeth, 12 coils and 18 slots, so the loop has no seam
  for (const [x, y, d, a, up] of disk('big', NAVEL, 36)) {
    let color; const slit = power ? mix(P.cyan[7], WHITE, 0.2 + 0.45 * wave(a * 3 - t) + blaze * 0.25) : P.carbon[0];
    if (d > 27) { const tip = turn((a - A) * 40), lamp = turn((a - A) * 10), out = tip > 0.25 && tip < 0.75 ? 35 : 32.8; if (d > out) color = INK; else if (d > out - 0.9) color = P.titan[10]; else if (d > 28.6 && d < 31 && lamp > 0.26 && lamp < 0.74) color = d > 30.2 ? P.carbon[0] : power ? tone(P.cyan, 7.4 + 3 * wave(a * 2 + t) + blaze * 1.5, x, y) : P.carbon[2]; else color = tone(P.titan, ringOf(27, 34.6, d, up) + (lamp < 0.05 || lamp > 0.95 ? -4.4 : 0), x, y); }
    else if (d > 25.2) color = slit;
    else if (d > 18) { const f = turn((a - D) * 12), w = turn((a - D) * 96); color = f < 0.26 ? tone(P.armor, ringOf(18, 25.2, d, up) + 0.6 + (f < 0.05 || f > 0.21 ? -4 : 0), x, y) : tone(P.copper, ringOf(18, 25.2, d, up) - 0.6 + (w < 0.36 ? -2.8 : 1) + power * 1.2 * wave(a * 3 + t), x, y); }
    else if (d > 16.2) color = slit;
    else if (d > 10.6) { const f = turn((a - E) * 18), hole = f > 0.3 && f < 0.7; color = hole && d < 13.6 ? (power ? tone(P.cyan, 6 + 3 * wave(a * 3 - t), x, y) : INK) : tone(P.chrome, ringOf(10.6, 16.2, d, up) + (turn((a - E) * 6) < 0.07 ? -4 : 0) + 1, x, y); }
    else if (d > 9.4) color = power ? P.cyan[11] : P.titan[1];
    else { const h = honey(x + 0.5 - NAVEL[0], y + 0.5 - NAVEL[1], 3.8), ring = Math.hypot(h.cx, h.cy) > 1, on = ring ? wave(Math.atan2(h.cy, h.cx) / TAU - t) : 1; color = h.wall < 0.55 ? (power ? P.cyan[4 + blaze * 3] : P.carbon[1]) : power ? mix(tone(P.cyan, 7 + 5 * on, x, y), WHITE, 0.2 + 0.5 * on * (ring ? 0.6 : 1) + blaze * 0.2) : tone(P.armor, 4 - up * 1.4 + (ring ? 0 : 1.5), x, y); } // seven six-sided lenses
    c.set(x, y, color);
  }
  const rim = collar(); for (let q = 0; q < rim.length; q += 2) c.data[rim[q]] = rim[q + 1];
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU - Math.PI / 2, x = NAVEL[0] + Math.cos(a) * 40, y = NAVEL[1] + Math.sin(a) * 40; gear(c, x, y, 6.8, 8, -t * TAU + a, { hub: false, colors: P.chrome }); screw(c, x, y, 2.4); } // three small gears drive the outer ring
}

// ---- the shield ------------------------------------------------------------------------------------------------------

// The shield is as clear as glass in the middle, so the muscles stay in sight. Its cells only show toward the rim.
// A dome of six-sided cells. They get narrower toward its edge, as on a real ball. [middle, half width, half height, size of a cell]
const DOMES = { 21: [148, 196, 62, 62, 10], 22: [148, 142, 78, 132, 12], 23: [148, 152, 138, 144, 15] };
const dome = (n) => shape(`dome${n}`, () => {
  const [x0, y0, rx, ry, size] = DOMES[n], R = (rx + ry) / 2, at = [], kind = [], cell = [], base = [], near = [], index = new Map(), cells = [];
  for (let y = Math.max(0, Math.floor(y0 - ry)); y <= Math.min(FH - 1, y0 + ry); y++) for (let x = Math.max(0, Math.floor(x0 - rx)); x <= Math.min(FW - 1, x0 + rx); x++) {
    const nx = (x + 0.5 - x0) / rx, ny = (y + 0.5 - y0) / ry, d = Math.hypot(nx, ny); if (d > 1) continue; const f = d < 0.01 ? 1 : Math.asin(d) / d, h = honey(nx * f * R, ny * f * R, size), key = h.a * 997 + h.b, steep = Math.min(2.6, 1 / Math.sqrt(1.0001 - d * d));
    if (!index.has(key)) { const q = Math.hypot(h.cx, h.cy) / R, s = q < 0.01 ? 1 : Math.sin(Math.min(q, 1.57)) / q; index.set(key, cells.length); cells.push({ x: x0 + (h.cx / R) * s * rx, y: y0 + (h.cy / R) * s * ry, far: q, id: noise(h.a, h.b, 7), late: noise(h.a, h.b, 9) }); }
    const shine = clamp(1 - Math.hypot((nx + 0.5) * 1.5 + (ny + 0.62), (ny + 0.62) * 1.5 - (nx + 0.5)) / 0.34);
    at.push(y * FW + x); cell.push(index.get(key)); kind.push((1 - d) * R < 1.5 ? 3 : (1 - d) * R < 4 ? 2 : h.wall < 0.62 * steep ? 1 : 0); base.push(0.2 * d ** 7 + 0.1 * shine); near.push(clamp((d - 0.6) / 0.36) ** 1.5);
  }
  return { at: Int32Array.from(at), cell: Int16Array.from(cell), kind: Uint8Array.from(kind), base: Float32Array.from(base), near: Float32Array.from(near), cells };
});
// power 0..1. patchy: some cells are still missing and the others come and go. hits: places where something bounces off
function shield(c, level, t, { power = 0.7, patchy = 0, hits = [] } = {}) {
  const s = dome(Math.min(23, level)), fill = new Float32Array(s.cells.length), edge = new Float32Array(s.cells.length);
  s.cells.forEach((q, i) => { let b = wave(q.far * 0.85 - t + q.late * 0.08) ** 4; for (const [hx, hy, reach, k] of hits) { const e = Math.hypot(q.x - hx, q.y - hy); b += k * clamp(1 - Math.abs(e - reach) / 26) + k * 0.6 * clamp(1 - e / 40); } const here = patchy ? (q.id > 0.74 ? 0.16 : 0.45 + 0.55 * wave(t + q.late)) : 1; fill[i] = (0.04 + (power === 1 ? 0.46 : 0.3) * Math.min(1.3, b) * power + (q.id > 0.8 ? 0.06 : 0)) * here * power; edge[i] = (0.3 + 0.5 * Math.min(1.2, b)) * here * power; });
  for (let n = 0; n < s.at.length; n++) {
    const i = s.at[n], kind = s.kind[n], x = i % FW, y = (i / FW) | 0, k = kind === 3 ? 0.9 * power + 0.08 : kind === 2 ? 0.5 * power : (kind === 1 ? edge[s.cell[n]] : fill[s.cell[n]]) * s.near[n] + s.base[n] * power, a = Math.min(0.92, Math.round(k * 22 + ((x + y) & 1 ? 0.25 : -0.25)) / 22); if (a <= 0) continue;
    const under = c.data[i]; c.data[i] = mix(under < 0 ? FILM : under, kind === 3 ? P.cyan[11] : kind === 1 ? P.cyan[9] : P.cyan[7], a);
  }
}
// Full power: hot splinters fly in from three corners and break on the shield. at = where they hit, from = where they come from.
const RX = 138, RY = 144, onRim = ([x, y], k = 1) => { const dx = (x - 148) / RX, dy = (y - 152) / RY, d = Math.hypot(dx, dy); return [148 + (dx / d) * RX * k, 152 + (dy / d) * RY * k]; };
const SHARDS = [{ from: [296, 2], late: 0 }, { from: [0, 24], late: 0.36 }, { from: [292, 296], late: 0.7 }].map((s) => { const at = onRim(s.from); return { ...s, at, angle: Math.atan2(s.from[1] - at[1], s.from[0] - at[0]) }; });
const HIT = 0.42, hitsAt = (t) => SHARDS.map(({ at, late }) => { const v = (turn(t + late) - HIT) / (1 - HIT); return [...at, 8 + v * 120, v < 0 ? 0 : 0.85 * clamp(v / 0.16) * (1 - v)]; });
const dot = (c, x, y, color, k) => { if (k < 0.12) return; const under = c.get(x, y); if (under < 0) { if (k > 0.3) c.set(x, y, mix(FILM, color, k)); } else c.blend(x, y, color, k); };
function shards(c, t) {
  const HEAT = P.copper; for (const { from, at, late, angle } of SHARDS) {
    const u = turn(t + late), ux = Math.cos(angle), uy = Math.sin(angle);
    if (u < HIT) { const q = (u / HIT) ** 1.2, x0 = lerp(from[0] + ux * 16, at[0] + ux * 5, q), y0 = lerp(from[1] + uy * 16, at[1] + uy * 5, q); for (let l = -5; l < 40; l += 0.7) { const w = l < 0 ? 4.6 * (1 + l / 5.4) : 4.6 * (1 - l / 40) ** 1.3; for (let o = -w; o <= w; o += 0.7) dot(c, x0 + ux * l - uy * o, y0 + uy * l + ux * o, l < 7 ? HEAT[clamp(Math.round(12.6 - Math.abs(o) * 1.3 - Math.max(0, l) * 0.35), 4, 12)] : HEAT[Math.max(4, Math.round(10 - l / 6))], l < 7 ? 1 : 0.85 * (1 - l / 42)); } continue; }
    const v = (u - HIT) / (1 - HIT), k = (1 - v) ** 1.3; halo(c, ...onRim(at, 0.97), 24, P.cyan[12], 0.85 * k * clamp(v / 0.14));
    for (let n = 0; n < 15; n++) { const a = angle + (n / 14 - 0.5) * 2.9, far = (10 + 34 * noise(n, late * 100, 3)) * (1 - (1 - v) ** 2), x = at[0] + Math.cos(a) * far, y = at[1] + Math.sin(a) * far; for (let q = 0; q < 6; q++) { dot(c, x - Math.cos(a) * q, y - Math.sin(a) * q, HEAT[12 - q], k * (1 - q / 8)); if (q < 3 && n % 3 === 0) dot(c, x - Math.cos(a) * q + 1, y - Math.sin(a) * q, HEAT[10 - q], k * 0.9); } }
  }
}
// Six-sided waves of light that run from the emitter to the edge of the shield.
function ripples(c, t) {
  for (let n = 0; n < 3; n++) {
    const u = turn(t + n / 3), R = 46 + u * 150, k = 0.5 * clamp(u / 0.12) * (1 - u) ** 1.2; if (k < 0.05) continue; const at = (i) => [NAVEL[0] + Math.cos((i / 6) * TAU + TAU / 12) * R, NAVEL[1] + Math.sin((i / 6) * TAU + TAU / 12) * R];
    for (let i = 0; i < 6; i++) { const [a, b] = [at(i), at(i + 1)], m = Math.ceil(R * 1.2); for (let j = 0; j < m; j++) { const x = lerp(a[0], b[0], j / m), y = lerp(a[1], b[1], j / m), nx = (NAVEL[0] - x) / R, ny = (NAVEL[1] - y) / R; if (Math.hypot((x - 148) / RX, (y - 152) / RY) > 0.98) continue; for (let q = 0; q < 3; q++) c.blend(x + nx * q, y + ny * q, P.cyan[q ? 9 : 11], k * (q ? 0.4 : 0.8)); } }
  }
}
// The light around the shield at full power. It always covers the same pixels.
const AURA = () => shape('aura', () => { const at = [], k = [], a = []; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = (x + 0.5 - 148) / RX, dy = (y + 0.5 - 152) / RY, d = Math.hypot(dx, dy); if (d <= 1) continue; const out = (d - 1) * 141 / 11; if (out < 1) { at.push(y * FW + x); k.push(0.4 + 0.6 * (1 - out) ** 1.5); a.push(Math.atan2(dy, dx) / TAU); } } return { at, k, a }; });
function aura(c, t) { const { at, k, a } = AURA(); for (let n = 0; n < at.length; n++) { const i = at[n], v = Math.round((k[n] * (0.7 + 0.2 * wave(a[n] * 6 - t)) + ((i + ((i / FW) | 0)) & 1 ? 0.02 : -0.02)) * 16) / 16; c.data[i] = mix(c.data[i] < 0 ? FILM : c.data[i], P.cyan[8], clamp(v)); } }

// Lines of energy: along the fibers of the side muscles, up the middle to the ribs, and down to the flywheels.
const IN_SIDE = OUTER.flatMap((m) => [0.14, 0.36, 0.58, 0.8].map((u) => track([0.98, 0.76, 0.5, 0.26, 0.04].map((t) => fanMap(m).point(u, t)))));
const UP_RIBS = GRISTLE.flatMap((two) => two.map((g) => track([1, 0.8, 0.6, 0.4, 0.2, 0].map((t) => g.at(t).slice(0, 2)))));
const MIDDLE = track([[148, 158], [148, 90], [148, 26]]), HOSES = BOTH.map((s) => [[MID + s * 30, 212], [MID + s * 47, 222], [MID + s * 58, 232], [MID + s * 64, 242]]), RIM_LINE = both([[21, 113], [27, 107.6], [36, 104.8], [47, 105.6], [54.6, 111], [58.8, 121], [58.8, 131]]).map(track);
const BEAMS = [...EYES.slice(1).flat(), ...HIP_EYES.flat()].map((p) => track([p, onRim(p, 0.985)]));

export const { draw, focus, surface } = section({
  id: 'core', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => (x > 200 && y > 68 && y < 232 ? 1 : 0) || (x < 80 && y < 152 ? 1 : 0),

  still(c, k) {
    const on = (n) => k.level >= n, weak = 1 - done(k.step, 23, 24) / 2, closed = done(k.step, 19, 22), red = between(P.muscle, P.weak, weak), fiber = [on(11), on(9)]; // color comes back in the last two steps
    stamp(c, back()); if (!on(16)) PSOAS.forEach((m, i) => muscle(c, m, { weak: 0, seed: 11 + i, colors: tint(red, C.flesh, 0.5) }));
    ACROSS.forEach((m, i) => muscle(c, m, { weak: 0, seed: 13 + i, colors: tint(red, INK, 0.45), cord: tint(P.weak, INK, 0.5), alpha: 0.66 }));
    stamp(c, on(16) ? spineTop() : spine()); if (!on(16)) { vessels(c, LEG_VEIN, 4, P.vein); vessels(c, LEG_ARTERY, 3.6, P.blood); } vessels(c, [CAVA], 5, P.vein); vessels(c, [AORTA], 4.6, P.blood);
    const deep = c.data.slice();
    INNER.forEach((m, i) => (fiber[i] ? cords(c, m, { seed: 18 + i }) : muscle(c, m, { weak: 0, seed: 15 + i, colors: tint(red, INK, 0.36), cord: tint(P.tendon, INK, 0.36) })));
    stamp(c, pelvis()); SEAT.forEach((m, i) => muscle(c, m, { weak, seed: 23 + i })); vessels(c, HIP_ARTERY, 1.6, P.blood);
    EDGE.forEach((m, i) => muscle(c, m, { weak: 0, seed: 21 + i, colors: tint(red, INK, 0.2) }));
    const below = c.data.slice(), hips = [0, 1].filter((n) => on(6 + n)), bolted = [0, 1].filter((n) => on(n ? 10 : 12));
    if (hips.length) plate(c, shape(`rims${hips}`, () => join(...hips.map(rimPlate))), { bevel: 3, engrave: 0, size: 2.2, screws: hips.flatMap((n) => side(BOTH[n], [[20, 119], [26, 109.6], [42, 104.2], [55.6, 111.6], [58.6, 130.6], [51.6, 151]])), seams: hips.flatMap((n) => [[[27, 104], [32, 113]], [[45.4, 99], [44.4, 110]], [[54, 129], [64, 127]], [[49, 146.6], [60, 148.4]]].map((p) => side(BOTH[n], p))) });
    if (on(8)) {
      const list = (pts) => both(pts).flat(), lines = (...sets) => sets.flatMap((p) => both(p));
      armor(c, shape('panels', () => join(panel(0), panel(1))), { screws: list([[27, 118], [38, 111.4], [49.6, 113.6], [52.4, 126], [25, 138]]), seams: lines([[33, 106], [34, 120]], [[47, 134], [58, 132]], [[20, 131], [31, 129]]), vents: BOTH.flatMap((s) => [0, 1, 2, 3].map((i) => [MID + s * 80 - 6 + i * 4, 278, 2, 9])) });
      WHEEL.forEach(([x, y], n) => { socket(c, x, y, 23); socket(c, x + BOTH[n] * 18.4, y - 17.4, 8.8); });
    }
    for (const n of [1, 0]) { if (!fiber[n]) { muscle(c, OUTER[n], { progress: k.knit(1 - n), weak, seed: 1 + n }); continue; } cords(c, OUTER[n], { seed: 1 + n }); }
    for (const n of [0, 1]) band(c, GROIN[n], 3.2, { seed: 28 + n, flare: 0.3, colors: tint(P.tendon, P.weak[7], weak * 0.35) });
    const nerves = [0, 1].filter((n) => !fiber[n]).flatMap((n) => NERVES.map((p) => p[n])); if (nerves.length) vessels(c, nerves, 1.2, P.nerve, 0.8); vessels(c, FLANK_VEIN, 1.7, P.vein, 0.85);
    lattice(c, tint(red, C.flesh, 0.2)); vessels(c, RIB_ARTERY, 1.2, P.blood, 0.85); stamp(c, cage());
    const ribs = [0, 1, 2, 3, 4].filter((i) => on(1 + i));
    for (const odd of [0, 1]) { const some = ribs.filter((i) => i % 2 === odd), parts = some.map(ribPlate); if (some.length) plate(c, shape(`ribs${some}`, () => join(...parts.map((p) => p.mask))), { bevel: 3, engrave: 0, size: 2, screws: parts.flatMap((p) => p.screws), seams: parts.flatMap((p) => p.seams) }); } for (const i of ribs) for (const [x, y] of EYES[i]) socket(c, x, y, 7.8);
    for (const n of hips) for (const [x, y] of HIP_EYES[n]) socket(c, x, y, 8);
    if (bolted.length) plate(c, shape(`anchors${bolted}`, () => join(...bolted.flatMap((n) => [bracket(n), T(RAIL[n], 4.4)]))), { bevel: 3, engrave: 0, size: 2.2, screws: bolted.flatMap((n) => [0.06, 0.28, 0.5, 0.72, 0.94].map((t) => RAIL_LINE[n].at(t).slice(0, 2))) });
    abs(c, k, weak, closed);
    const wall = wallArtery(closed); if (!on(16)) { vessels(c, wall.map((p) => p[1]), 1.6, P.vein, 0.62); vessels(c, TWIGS.flatMap((p) => both(p.map(([d, y]) => [d + gapAt(y, closed) * 0.8, y]))), 0.9, P.blood, 0.6); vessels(c, wall.map((p) => p[0]), 1.5, P.blood, 0.8); } else solid(c, L([MID, 30], [MID, 306], 3), P.carbon, { round: 3 });
    k.deep = new Mask(FW, FH); k.open = new Mask(FW, FH); k.wall = wall; for (let i = 0; i < deep.length; i++) { k.deep.d[i] = c.data[i] === deep[i] ? 1 : 0; k.open.d[i] = c.data[i] === below[i] ? 1 : 0; } // what is still open to the eye
  },

  moving(c, k, t) {
    const on = (n) => k.level >= n, deep = clipped(c, k.deep), low = clipped(c, k.open), closed = done(k.step, 19, 22), sides = [on(11), on(9)];
    flow(deep, AORTA, t, { gap: 13, size: 3, trips: 3 }); flow(deep, CAVA, t, { gap: 15, size: 3, trips: 2, colors: P.vein, k: 0.6 });
    for (const n of [0, 1]) { flow(deep, LEG_ARTERY[n], t, { gap: 13, size: 3, trips: 2 }); flow(low, HIP_ARTERY[n], t, { gap: 14, size: 2, trips: 2 }); if (!on(16)) { flow(c, k.wall[n][0], t, { gap: 15, size: 2, trips: 3 }); flow(c, k.wall[n][1], 1 - t, { gap: 19, size: 2, trips: 2, colors: P.vein, k: 0.5 }); } flow(c, FLANK_VEIN[n], t, { gap: 18, size: 2, trips: 2, colors: P.vein, k: 0.6 }); if (!sides[n]) NERVES.forEach((p, i) => spark(c, p[n], t + n * 0.45 + i * 0.3, { color: P.nerve[10], k: k.step < 24 ? 0.6 : 0.95 })); }
    if (k.step >= 18 && k.step < 22) { const y = zipAt(closed) * 2; menders(c, [[MID - 10, Math.max(34, y + 6)], [MID + 8, Math.max(44, y + 16)], [MID - 8, Math.max(56, y + 28)], [MID + 6, Math.max(66, y + 40)]], t, 23); }
    const power = on(20) ? 1 : 0; for (const d of DAMPERS) if (on(d.level)) damper(c, d.a, d.b, wave(t - d.late));
    if (on(20)) { for (const p of UP_RIBS) energy(c, p, t, { wide: 2, pulses: 1 }); RIM_LINE.forEach((p) => energy(c, p, t, { wide: 2, pulses: 2 })); }
    EYES.forEach((two, i) => { if (on(1 + i)) two.forEach((p, n) => eye(c, p, 6.4, (n ? 1 : -1) * t, power)); }); HIP_EYES.forEach((list, n) => { if (on(6 + n)) for (const p of list) eye(c, p, 6.6, (n ? -1 : 1) * t, power); });
    if (on(8)) for (const n of [0, 1]) flywheel(c, n, t, power);
    if (on(20)) for (const p of IN_SIDE) energy(c, p, t, { wide: on(24) ? 2 : 1, pulses: 2 });
    for (const n of [0, 1]) if (on(n ? 10 : 12)) tighteners(c, n, t);
    if (on(20)) for (const h of HOSES) coolant(c, h, 3, t, { trips: 1 });
  },
  over(c, k, t) {
    const on = (n) => k.level >= n; if (!on(13)) return; const full = on(24) ? 1 : 0;
    if (on(19)) energy(c, MIDDLE, t, { wide: 2, pulses: 3 });
    scales(c, k, t); if (on(19)) energy(c, MIDDLE, t, { wide: 2, pulses: 3 });
    const heart = () => { if (on(19)) halo(c, ...NAVEL, full ? 52 : 40, P.cyan[8], full ? 0.6 : 0.42); if (!on(17)) return; const big = new Canvas(FW, FH); if (on(18)) emitter(big, turn(t), on(19) ? 1 : 0, full); else shutter(big, turn(t)); smaller(c, big); };
    if (on(16) && !on(17)) { for (const [x, y, d, , up] of disk('cap', NAVEL, 9)) c.set(x, y, d > 8 ? P.titan[0] : tone(P.titan, 6.8 + up * (d > 6 ? 4 : -1.4) + (Math.abs(d - 5.6) < 0.6 ? -4 : 0), x, y)); bolt(c, ...NAVEL, 3.4, 0); }
    if (!full) heart(); if (on(21)) shield(c, k.level, t, full ? { power: 1, hits: hitsAt(t) } : { power: on(23) ? 0.8 : 0.9, patchy: on(22) ? 0 : 1 });
    if (full) { for (const p of BEAMS) energy(c, p, t, { wide: 1, pulses: 1, k: 0.8 }); aura(c, t); ripples(c, t); heart(); halo(c, ...NAVEL, 15, WHITE, 0.6 + 0.1 * wave(t)); shards(c, t); }
  },

  muscles(c, m) {
    const flesh = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed });
    for (const n of [0, 1]) { flesh(SKINNED.thigh[n], 41 + n); flesh(SKINNED.low[n], 43 + n); flesh(SKINNED.side[n], 21 + n); flesh(SKINNED.front[n], 23 + n); for (let i = 3; i >= 0; i--) flesh(SKINNED.fingers[i][n], 25 + i); }
    SKINNED.rows.forEach((two, i) => two.forEach((d, n) => flesh(d, 31 + i * 2 + n))); solid(c, L([MID, -10], [MID, 312], 1.9), m.cord, { round: 3 });
    for (const n of [0, 1]) band(c, both([[66, 115], [52, 128], [36, 146], [22, 166]])[n], 3.4, { colors: m.cord, seed: 28 + n, flare: 0.1 }); navel(c, m.bone);
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 12) { const m = OUTER[step <= 9 ? 1 : 0]; return { kind: 'knit', points: [0.3, 0.5, 0.7, 0.92].map((u) => fanMap(m).point(u, m.tear)) }; }
    if (step <= 18) { const row = belly(0)[step <= 15 ? 1 : 3]; return { kind: 'knit', points: row.flatMap((m) => [0.15, 0.5, 0.85].map((u) => fanMap(m).point(u, m.tear))) }; }
    if (step <= 22) { const y = 52 + (step - 19) * 58; return { kind: 'move', points: [[MID, y - 20], [MID, y], [MID, y + 20]] }; }
    if (step <= 24) return { kind: step <= 23 ? 'free' : 'color', points: step <= 23 ? [[68, 260], [148, 260], [228, 260]] : [[100, 100], [196, 100], [68, 184], [228, 184], [148, 276]] };
    const n = step - 24, s = [-1, 1];
    const points = n <= 5 ? EYES[n - 1] : n <= 7 ? HIP_EYES[n - 6] : n === 8 ? WHEEL : n <= 12 ? (n % 2 ? [0.2, 0.5, 0.8].map((u) => fanMap(OUTER[n < 11 ? 1 : 0]).point(u, 0.45)) : PINS[n < 11 ? 1 : 0]) : n <= 16 ? s.map((q) => [MID + q * 26, SCALES[n - 13][0] + SCALES[n - 13][1]]) : n === 20 ? [[60, 170], [236, 170]] : [NAVEL];
    return { kind: 'power', points };
  },
});

// The muscle picture, which the scan sweep starts from.
const SKINNED = {
  thigh: BOTH.map((s) => lit(s, [[66, 116], [70, 140], [72, 184]], [[58, 122], [46, 142], [34, 184]], { strands: 5 })),
  low: BOTH.map((s) => ({ a: side(s, [[62, 112], [40, 104], [16, 100]]), b: side(s, [[60, 124], [40, 144], [18, 172]]), strands: 8 })),
  side: BOTH.map((s) => lit(s, [[61, 44], [57, 66], [56.6, 84], [60, 100], [64, 116]], [[44, 52], [42, 70], [42, 88], [44, 104], [48, 118]], { strands: 5 })),
  front: BOTH.map((s) => ({ a: side(s, [[52, 2], [42, 10], [32, 20], [25, 30]]), b: side(s, [[56, 92], [46, 104], [36, 114], [24, 128]]), tendon: 0.8, strands: 15 })),
  fingers: [0, 1, 2, 3].map((i) => BOTH.map((s) => ({ a: side(s, [[62, -22 + i * 15], [52, -20 + i * 15], [38 + i * 2.6, -8 + i * 15]]), b: side(s, [[62, -7 + i * 15], [54, -2 + i * 15], [37 + i * 2.6, -4 + i * 15]]), strands: 3 }))),
  rows: [[-26, 34], [36.4, 60.4], [63, 86.6], [89.2, 176]].map(([y, z]) => BOTH.map((s) => lit(s, [0, 0.2, 0.5, 0.8, 1].map((q) => [outside(lerp(y, z, q)) + 1 * Math.sin(q * Math.PI), lerp(y, z, q) - 1.2 * (1 - q)]), [0, 0.2, 0.5, 0.8, 1].map((q) => [1.4, lerp(y, z, q)]), { strands: 6, root: 0.05, tendon: z > 170 ? 1.1 : 0.95 }))),
};
