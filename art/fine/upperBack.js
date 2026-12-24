// The upper back from behind, from the base of the neck to below the shoulder blades, in fine detail. Same anatomy as ../upperBack.js, twice as fine.
// Points are written as [distance from the middle, y] and placed on either side with side(). The left of the picture is the left side of the body.
import { FW, FH, P, C, Mask, INK, WHITE, TAU, B, L, O, T, join, lerp, clamp, turn, wave, mix, tint, between, tone, noise, soft, amount, sheet, stamp, clipped, track, relief, solid, bone, cartilage, muscle, fanMap, flow, spark, halo, rod, sphere, plate, screw, carbon, cable, gear, energy, coolant, section } from './kit.js';
import { curve, limb } from '../pixel.js';

const MID = 148, BOTH = [-1, 1], PITCH = 24.8, LEVELS = Array.from({ length: 14 }, (_, i) => -10 + i * PITCH); // C6 at the top, then C7, T1 ... T12
const side = (s, pts) => pts.map(([d, y]) => [MID + s * d, y]), both = (pts) => BOTH.map((s) => side(s, pts));
const mirrored = (pts) => cut([...side(1, pts), ...side(-1, pts).reverse()]); // a shape that is the same on both sides, from the top middle down
const kept = new Map(), once = (key, make) => { if (!kept.has(key)) { if (kept.size > 90) kept.delete(kept.keys().next().value); kept.set(key, make()); } return kept.get(key); };

// Many smooth shapes in one mask, and many tubes in one mask. Quicker than B() and T() for each of them, because only the rows of a shape are looked at.
function cut(...shapes) {
  const m = new Mask(FW, FH);
  for (const pts of shapes) { const p = curve(pts, true, 5), ys = p.map((q) => q[1]); for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(FH, Math.max(...ys) + 1); y++) { const cy = y + 0.5, xs = []; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; if ((y1 <= cy) !== (y2 <= cy)) xs.push(x1 + ((cy - y1) / (y2 - y1)) * (x2 - x1)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 < xs[i + 1]; x++) m.add(x, y); } }
  return m;
}
function tubes(list, r, m = new Mask(FW, FH)) { const f = typeof r === 'function' ? r : () => r; for (const pts of list) { const p = curve(pts, false, 6), n = p.length - 1; for (let i = 0; i < n; i++) limb(FW, FH, p[i], p[i + 1], f(i / n), f((i + 1) / n), m); } return m; }

// ---- posture --------------------------------------------------------------------------------

const BEND = [[252, -18], [188, -22], [124, -20], [56, -16]], DROOP = 12; // [height, sideways push], straightened from the bottom up in steps 19 to 22. The left shoulder hangs until step 23
const snap = (t) => (t >= 1 ? 1 : t < 0.75 ? 1.14 * (1 - (1 - t / 0.75) ** 2) : 1.14 - 0.14 * ((t - 0.75) / 0.25)); // overshoots a little, then settles
const postureAt = (step) => { const bend = BEND.map((_, i) => 1 - snap(amount(step, 19 + i))), droop = DROOP * (1 - snap(amount(step, 23))); return { bend, droop, key: bend.map((b) => b.toFixed(2)).join(), hurt: BEND.map((_, i) => 1 - amount(step, 19 + i)) }; };
const STRAIGHT = postureAt(48);
const push = (p, y) => BEND.reduce((n, [at, by], i) => n + by * p.bend[i] * Math.exp(-(((y - at) / 38) ** 2)), 0), lean = (p, y) => -Math.atan((push(p, y + 4) - push(p, y - 4)) / 8);
const near = (x) => { const t = clamp((Math.abs(x - MID) - 24) / 96); return 1 - t * t * (3 - 2 * t); }; // 1 at the spine, 0 out at the sides
const sway = (p, pts) => pts.map(([x, y]) => [x + push(p, y) * near(x), y]);
const hang = (p, s) => (s < 0 ? [-p.droop * 0.6, p.droop] : [0, 0]); // how far a shoulder blade is out of place
// A muscle stays attached: its origin follows the spine, its insertion follows the shoulder blade (grip 1) or the ribs (grip 0).
const attached = (name, p, s, grip = 1) => once(`${name}/${s}/${p.key}/${p.droop.toFixed(1)}`, () => { const def = MUSCLES[name], [hx, hy] = hang(p, s), move = (pts) => sway(p, side(s, pts)).map(([x, y], i) => [x + hx * grip * i / (pts.length - 1), y + hy * grip * i / (pts.length - 1)]); return { ...def, a: move(def.a), b: move(def.b) }; });

// ---- outline ------------------------------------------------------------------------------------

const EDGE = [[46, -60], [46, -8], [52, 14], [70, 30], [100, 44], [136, 58], [172, 74], [202, 140], [202, 370]], PUFFY = { 1: [60, -12], 2: [74, 2], 3: [96, 12], 4: [122, 28], 5: [146, 46] };
const half = (s, k, droop) => side(s, EDGE.map(([d, y], i) => [PUFFY[i] ? lerp(d, PUFFY[i][0], k) : d, (PUFFY[i] ? lerp(y, PUFFY[i][1], k) : y) + (i > 1 && i < 7 ? droop * Math.min(1, (i - 1) / 3) : 0)]));
const outline = (left, right, droop) => B([...half(1, right, 0), ...half(-1, left, droop).reverse()]);
const SORE = [
  { kind: 'heat', x: 70, y: 246, r: 46 }, { kind: 'bruise', x: 226, y: 246, rx: 44, ry: 28 }, { kind: 'heat', x: 262, y: 188, r: 40 },
  { kind: 'bruise', x: 44, y: 156, rx: 34, ry: 34 }, { kind: 'swell', x: 74, y: 34, r: 44 }, { kind: 'swell', x: 224, y: 30, r: 44 },
];

// ---- muscles ----------------------------------------------------------------------------------------

const MUSCLES = {
  minor: { a: [[8, 24], [36, 49], [68, 80]], b: [[8, 40], [36, 65], [67, 97]], tear: 0.52, tendon: 0.86, root: 0.05, strands: 3 }, // the two rhomboids
  major: { a: [[8, 48], [36, 73], [67, 104]], b: [[8, 116], [38, 138], [70, 158]], tear: 0.52, tendon: 0.88, root: 0.05, strands: 8 },
  low: { a: [[8, 164], [38, 143], [78, 105]], b: [[8, 330], [48, 226], [86, 113]], tear: 0.5, tendon: 0.86, root: 0.03, strands: 9 }, // lower trapezius
  high: { a: [[4, -34], [34, -8], [42, 20], [62, 40], [96, 55], [128, 65], [156, 72]], b: [[-6, 28], [12, 46], [36, 63], [62, 75], [96, 84], [126, 85], [156, 84]], tendon: 0.87, strands: 7 }, // upper trapezius
  column: { a: [[31, 330], [37, 266], [50, 208]], b: [[58, 330], [60, 266], [57, 206]], tendon: 0.78, strands: 4 }, // the long back muscle beside the spine, with a slip to every rib
  slip1: { a: [[40, 306], [48, 266], [63, 227]], b: [[52, 310], [60, 270], [71, 230]], tendon: 0.88, strands: 2 },
  slip2: { a: [[42, 340], [52, 296], [68, 252]], b: [[54, 344], [63, 300], [76, 255]], tendon: 0.88, strands: 2 },
  broad: { a: [[30, 326], [62, 288], [108, 262], [164, 206]], b: [[34, 420], [86, 392], [130, 330], [176, 240]], strands: 9 }, // the broad back muscle
  bigRound: { a: [[82, 186], [110, 168], [156, 134]], b: [[88, 210], [120, 194], [162, 158]], root: 0.06, strands: 4 },
  smallRound: { a: [[106, 154], [124, 132], [146, 110]], b: [[114, 160], [132, 142], [150, 121]], tendon: 0.72, strands: 3 },
};
const TORN = [[['minor', 'major'], -1], [['minor', 'major'], 1], [['low'], -1], [['low'], 1]]; // healed in this order during steps 7 to 18

// ---- bones, vessels and nerves ------------------------------------------------------------------------------

// The vertebrae from behind. [x, y] around the middle of each one, turned with the spine.
const on = (p, i, pts) => { const y = LEVELS[i], a = lean(p, y), c = Math.cos(a), n = Math.sin(a), x = MID + push(p, y); return pts.map(([u, v]) => [x + u * c - v * n, y + u * n + v * c]); };
const whole = (pts) => [...pts, ...pts.slice().reverse().map(([x, y]) => [-x, y])];
const LAMINA = whole([[0, -9], [5, -8.4], [8, -11.6], [11.6, -11.8], [13.6, -7], [12, -1], [13, 5], [12, 10], [8.4, 11.8], [5, 9.6], [0, 10]]);
const REACH = (i) => (i < 2 ? 8 : i < 4 ? 14 : i < 11 ? 19 : 13); // how far the spike of each bone hangs down: longest in the middle
const spike = (i) => { const r = REACH(i), w = i < 4 || i > 10 ? 1.16 : 1; return whole([[0, -8], [2.2 * w, -5], [3 * w, 1], [2.6 * w, r - 7], [4.1 * w, r - 2.4], [2.6 * w, r + 1.6], [0, r + 2.4]]); };
function arms(p, list, r1, r2, from, m) { for (const i of list) for (const s of BOTH) { const far = i < 2 ? 17 : i > 11 ? 19 : 24 - Math.max(0, i - 8) * 0.8, [a, b] = on(p, i, [[s * from, -4], [s * far, -8.4]]); limb(FW, FH, a, b, r1, r2, m); } return m; } // the side wings of the bones
const spineSheet = (p) => once(`spine/${p.key}`, () => sheet((c) => {
  const all = LEVELS.map((_, i) => i);
  cartilage(c, cut(...all.map((i) => on(p, i, whole([[0, 8], [9, 8.4], [11, 12], [9, 15.8], [0, 16.4]])))), 4);
  const arches = arms(p, all, 3.4, 4.3, 9, cut(...all.map((i) => on(p, i, LAMINA)))); bone(c, arches, { round: 6, seed: 4, glass: 0 });
  for (const i of all) for (const s of BOTH) { const [[a, b], [x, y], [u, v]] = on(p, i, [[s * 9.4, -10.6], [s * 9, 6], [s * 22.6, -8.4]]); for (let q = -3; q <= 3; q++) { c.blend(a + q, b + Math.abs(q) * 0.3, P.cartilage[9], 0.85); c.blend(x + q * 0.8, y - Math.abs(q) * 0.5, P.bone[3], 0.5); } if (i > 1 && i < 12) O(u, v, 2.2, 1.9).each((m, n) => c.blend(m, n, P.bone[6], 0.5)); } // joint surfaces, and the dent where the rib leans on
  const spikes = cut(...all.map((i) => on(p, i, spike(i)))); spikes.grow(3).minus(spikes).and(arches).each((x, y) => c.blend(x, y, INK, 0.3)); bone(c, spikes, { round: 4, seed: 6, glass: 0 });
  for (const i of all) { const r = REACH(i), t = track(on(p, i, [[-0.6, -4], [-0.4, r * 0.4], [-0.6, r - 1]])); for (let k = 0; k <= 20; k++) { const [x, y] = t.at(k / 20); c.blend(x, y, WHITE, 0.45); c.blend(x + 2.4, y, P.bone[5], 0.4); } } // the sharp crest
}));

const RIBS = LEVELS.map((y, i) => { const e = i === 2 ? 0.36 : i === 3 ? 0.62 : 1; return i < 2 ? null : [[15, -2], [31, -5], [70 * e, 2], [106 * e, 15], [138 * e, 32], [160 * e, 48]].map(([d, j]) => [d, y + j]); }); // the top two are short, the rest wrap around the sides
const ribLine = (p, s, i, drop = 0) => sway(p, side(s, RIBS[i].map(([d, y], n) => [d, y + (n ? drop : drop * 0.9 + 1)])));
const FAR = tint(P.bone, C.flesh, 0.24), LONG = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const lines = (p) => once(`lines/${p.key}`, () => { const at = (drop) => LONG.flatMap((i) => BOTH.map((s) => track(ribLine(p, s, i, drop)))); return { artery: at(7.2), nerve: at(10.4).map((q) => track([0, 0.14, 0.28, 0.42, 0.58, 0.72].map((u) => q.at(u).slice(0, 2)))) }; }); // below every rib run an artery and a nerve
// Several vessels of one kind at once, much quicker than one by one.
function pipes(c, list, r, colors, alpha = 0.9) { const m = tubes(list.map((q) => (q.points ? q.points.filter((_, i) => i % 6 === 0 || i === q.points.length - 1) : q)), r); m.grow(1).minus(m).each((x, y) => c.blend(x, y, colors[0], 0.55 * alpha)); solid(c, m, colors, { round: Math.max(2, r * 1.4), grain: 0.2, rim: 0, outline: false, alpha }); }
const cage = (p) => once(`cage/${p.key}`, () => sheet((c) => {
  const lie = RIBS.map((q, i) => (q ? BOTH.map((s) => track(ribLine(p, s, i))) : null)), m = tubes(BOTH.flatMap((s) => RIBS.flatMap((q, i) => (q ? [ribLine(p, s, i)] : []))), (t) => 3.4 + 1.5 * clamp(t * 5));
  bone(c, m, { round: 6, colors: FAR, seed: 8, glass: 0 });
  for (const q of lie) if (q) for (const r of q) for (let n = 16; n < r.len - 4; n++) { const [x, y] = r.at(n / r.len, 1.4 * Math.sin(n / 19)); c.blend(x, y, FAR[3], 0.28); c.blend(x, y - 1, FAR[12], 0.2); } // fine load lines
  const { artery, nerve } = lines(p); pipes(c, artery, 0.9, tint(P.blood, C.flesh, 0.18));
  const sick = (y) => clamp(BEND.reduce((n, [at], i) => n + p.hurt[i] * Math.max(0, 1 - Math.abs(y - at) / 44), 0)); // a nerve is pinched where the spine is still bent
  pipes(c, nerve, 0.8, tint(P.nerve, C.flesh, 0.2), 0.85); nerve.forEach((q) => { const [x, y] = q.at(0.02), k = sick(y), colors = between(P.nerve, P.torn, 0.8 * k); if (k > 0.05) for (let n = 0; n < 64; n++) { const [a, b] = q.at(n / q.len); for (const o of [-1, 0, 1]) c.blend(a, b + o, colors[8 - o * 3], 0.85 * k * (1 - n / 64)); } sphere(c, x + (x < MID + push(p, y) ? -5 : 5), y - 1, 3, colors); });
}));
// The thin muscles between the ribs. Their fibers run down and outward.
function lattice(c, p, colors) {
  const top = (i, s) => { const line = new Float32Array(FW).fill(-1), t = track(ribLine(p, s, i)); for (let n = 0; n <= t.len * 2; n++) { const [x, y] = t.at(n / (t.len * 2)); if (x >= 0 && x < FW) line[Math.floor(x)] = y; } return line; };
  for (const s of BOTH) { let a = top(4, s); for (let i = 5; i < 14; i++) { const b = top(i, s); for (let x = 0; x < FW; x++) { if (a[x] < 0 || b[x] < 0) continue; const d = Math.abs(x - MID), fade = clamp((d - 26) / 14); for (let y = Math.ceil(a[x]); y < b[x]; y++) { const f = turn((d - y) / 4.6), u = (y - a[x]) / (b[x] - a[x]); c.blend(x, y, tone(colors, 2.6 + 4.4 * Math.sin(f * Math.PI) - u * 1.6 + (noise(Math.floor((d - y) / 4.6), i, 4) - 0.5) * 2, x, y), 0.24 * fade); } } a = b; } }
}

const BLADE = [[76, 58], [92, 62], [106, 70], [112, 79], [118, 73], [128, 78], [137, 88], [137, 117], [128, 125], [119, 143], [107, 166], [97, 188], [91, 204], [83, 211], [76, 205], [71, 188], [67, 160], [64, 132], [63, 112], [65, 92], [70, 72]];
const RIDGE = [[63, 108], [74, 100], [90, 93], [108, 86], [126, 78], [140, 71], [158, 66], [164, 80], [146, 86], [128, 92], [110, 99], [92, 106], [78, 114], [66, 119]];
const RIDGE_LINE = [[70, 109], [92, 99.6], [110, 92.6], [128, 85], [146, 76]];
const BLADE_ARTERY = [[[130, 98], [120, 110], [108, 119], [94, 125], [80, 138], [74, 156]], [[132, 134], [116, 140], [102, 150], [92, 168], [86, 190]], [[108, 119], [104, 132], [104, 147]], [[92, 126], [88, 140], [84, 152]]], BLADE_NERVE = [[[128, 100], [116, 116], [108, 130], [98, 146], [90, 164]], [[116, 116], [102, 122], [88, 132]]];
const vesselsOf = (kind, s) => once(`${kind}/${s}`, () => (kind === 'artery' ? BLADE_ARTERY : BLADE_NERVE).map((q) => track(side(s, q))));
const bladeMask = (s) => once(`blade mask ${s}`, () => cut(side(s, BLADE))), ridgeMask = (s) => once(`ridge mask ${s}`, () => cut(side(s, RIDGE)));
const blade = (s) => once(`blade ${s}`, () => sheet((c) => { // a shoulder blade with its thin hollow, thick outer border, ridge, socket and the head of the arm bone
  bone(c, O(MID + s * 158, 104, 20, 21), { round: 16, seed: 9 }); const m = bladeMask(s), ridge = ridgeMask(s);
  bone(c, m, { round: 8, seed: 5, glass: 0 }); const { d } = relief(m, 14);
  m.each((x, y) => { const e = d[y * FW + x]; if (e > 5) c.blend(x, y, C.flesh, 0.34 * clamp((e - 5) / 7) * (0.8 + 0.4 * soft(x, y, 16, 3))); }); // so thin that light shines through
  ridge.each((x, y) => { for (let j = 1; j < 15; j++) { const X = x + (s < 0 ? 0 : 1), Y = y + j; if (m.has(X, Y) && !ridge.has(X, Y)) { c.blend(X, Y, INK, 0.05 * (1 - j / 15) * 1.2); } } }); // the ridge throws a shadow
  for (const [q, k] of [[[[124, 122], [114, 140], [102, 164], [92, 190]], 0.5], [[[72, 128], [88, 134], [108, 140]], 0.24], [[[73, 148], [88, 152], [104, 154]], 0.24], [[[76, 170], [86, 172], [96, 172]], 0.22], [[[74, 122], [80, 158], [84, 194]], 0.3], [[[98, 112], [92, 146], [86, 180]], 0.18]]) { const t = track(side(s, q)); for (let n = 0; n <= t.len; n++) { const [x, y] = t.at(n / t.len); c.blend(x, y, P.bone[12], k); c.blend(x + 1, y + 1, P.bone[2], k * 0.8); } } // the thick border, and faint lines where muscle holds on
  for (const [x, y] of side(s, [[100, 116], [116, 104]])) { c.set(x, y, P.bone[1]); c.set(x + 1, y, P.bone[2]); c.set(x, y + 1, P.bone[10]); } // holes for the vessels that feed the bone
  solid(c, T(side(s, [[136.6, 88], [139, 102], [136.6, 117]]), 1.9), P.cartilage, { round: 2 }); bone(c, ridge, { round: 7, seed: 7, glass: 0 });
  const t = track(side(s, RIDGE_LINE)); for (let n = 0; n <= t.len; n++) { const [x, y] = t.at(n / t.len, s * -2.6); c.blend(x, y, WHITE, 0.4); const [u, v] = t.at(n / t.len, s * 2.6); c.blend(u, v, P.bone[4], 0.45); }
}));
const bladeLines = (s) => once(`blade lines ${s}`, () => sheet((c) => { pipes(c, vesselsOf('artery', s), 1.2, P.blood); pipes(c, vesselsOf('nerve', s), 1, P.nerve); }));

// ---- putting layers down --------------------------------------------------------------------------------------

function lay(c, s, [dx, dy] = [0, 0]) { dx = Math.round(dx); dy = Math.round(dy); if (!dx && !dy) return stamp(c, s); for (let i = 0; i < s.data.length; i++) { const v = s.data[i]; if (v < 0) continue; const x = i % FW + dx, y = ((i / FW) | 0) + dy; if (x >= 0 && y >= 0 && x < FW && y < FH) c.data[y * FW + x] = v; } }
function shadow(c, s, dx, dy, k = 0.34) { for (let i = 0; i < s.data.length; i++) if (s.data[i] >= 0) { const x = i % FW + dx, y = ((i / FW) | 0) + dy; if (x < 0 || y < 0 || x >= FW || y >= FH) continue; const j = y * FW + x; if (s.data[j] < 0 && c.data[j] >= 0) c.data[j] = mix(c.data[j], INK, k); } }

// ---- the frame: plates on the shoulder blades, their ridges and the spine --------------------------------------------

const WINDOW = (s) => once(`window ${s}`, () => join(O(MID + s * 96, 142, 13, 13), O(MID + s * 109.6, 131, 8.4, 8.4))); // two gears run in here
const bladePlate = (s) => once(`blade plate ${s}`, () => sheet((c) => {
  plate(c, cut(side(s, [[76, 64], [90, 67], [104, 76], [106, 83], [88, 90], [74, 96], [70, 90], [72, 76]])), { bevel: 3, engrave: 0, size: 2, screws: side(s, [[80, 72], [78, 86]]) });
  plate(c, cut(side(s, [[70, 121], [82, 116], [98, 109], [114, 103], [129, 98], [132, 112], [123, 126], [113, 144], [102, 166], [93, 188], [86, 204], [79, 200], [75, 184], [71, 158], [68, 134]])), {
    screws: side(s, [[76, 127], [123, 107], [78, 156], [105, 156], [85, 194]]), size: 2.5, seams: [side(s, [[70, 168], [84, 170], [104, 162]]), side(s, [[116, 102], [118, 118], [121, 130]])], vents: [174, 178, 182].map((y) => [MID + s * 86 - 5 + (y - 178) * -0.2 * s, y, 11, 2]) });
  const w = WINDOW(s); w.grow(2).minus(w).each((x, y) => c.set(x, y, tone(P.titan, x * 0.5 + y * 0.6 < (MID + s * 101) * 0.5 + 84 ? 2.4 : 11, x, y))); w.each((x, y) => c.set(x, y, tone(P.carbon, 0.8 + (y % 4 === 0 ? 1.4 : 0), x, y)));
}));
const RAIL = (s) => once(`rail ${s}`, () => track(side(s, RIDGE_LINE)));
const ridgePlate = (s) => once(`ridge plate ${s}`, () => sheet((c) => {
  const r = RAIL(s), at = (t, o) => r.at(t, o * s).slice(0, 2); plate(c, ridgeMask(s).shrink(3), { bevel: 3, engrave: 0, size: 2, screws: [0.02, 0.2, 0.92].map((t) => at(t, 0)), seams: [0.12, 0.28, 0.84].map((t) => [at(t, -8), at(t, 8)]) });
  for (let i = 0; i <= 90; i++) { const t = lerp(0.34, 0.78, i / 90); for (const [o, color] of [[-3, P.titan[1]], [-2, P.carbon[0]], [-1, P.carbon[1]], [0, P.carbon[2]], [1, P.carbon[1]], [2, P.titan[11]]]) c.set(...r.at(t, o), color); } // a slot for the slide
}));
const PLATED = (n, i) => n >= 5 + Math.floor((13 - i) / 3.5); // from the lowest bone up
const spinePlates = (n) => once(`spine plates ${Math.min(8, n)}`, () => sheet((c) => {
  const all = LEVELS.map((_, i) => i).filter((i) => PLATED(n, i)), at = (i, pts) => on(STRAIGHT, i, pts); if (!all.length) return;
  plate(c, arms(STRAIGHT, all, 2.6, 3.6, 12, cut(...all.map((i) => at(i, whole([[0, -8], [6, -8], [9, -10.4], [12, -9.6], [12.6, -4], [11.4, 0], [12, 6], [9.6, 10], [5, 8.6], [0, 9]]))))), { bevel: 2.6, engrave: 0, size: 1.7, screws: all.flatMap((i) => at(i, [[-22, -8], [22, -8]])), seams: all.flatMap((i) => BOTH.map((s) => at(i, [[s * 13.4, -10], [s * 13, 1]]))), vents: all.flatMap((i) => BOTH.flatMap((s) => at(i, [[s * 8 - 2, 2], [s * 8 - 2, 5]]).map(([x, y]) => [x, y, 5, 2]))) });
  const m = cut(...all.map((i) => at(i, spike(i)))).shrink(1); m.grow(2).minus(m).each((x, y) => { if (c.get(x, y) >= 0) c.blend(x, y, INK, 0.5); }); plate(c, m, { bevel: 2.4, engrave: 0, colors: P.armor }); for (const i of all) for (const [x, y] of at(i, [[0, -3]])) screw(c, x, y, 1.6);
}));
// Little shock absorbers left and right of the spine, from bone to bone.
function absorber(c, a, b, out) { const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], cut = 0.66 - 0.18 * out; rod(c, at(cut), at(1), 1.1, P.chrome); rod(c, at(0), at(cut), 2.2, P.armor, { bias: 2.4 }); sphere(c, ...at(1), 2, P.titan); }

// ---- carbon muscles and shoulder anchors --------------------------------------------------------------------------------

const bundles = (c, def, n) => { const f = fanMap(def); for (let k = 1; k < n; k++) for (let i = 0, m = Math.ceil(f.len * 1.3); i <= m; i++) { const [x, y] = f.point(k / n, i / m); c.blend(x, y, P.carbon[0], 0.85); c.blend(x, y + 1, P.carbon[10], 0.45); } };
const woven = (name, s, seed, n) => once(`carbon ${name}${s}`, () => sheet((c) => { const def = attached(name, STRAIGHT, s); carbon(c, def, { seed }); bundles(c, def, n); }));
const ANCHOR = [112, 72], anchor = (s) => once(`anchor ${s}`, () => sheet((c) => {
  for (const q of [[[104, 66], [90, 60], [74, 51]], [[102, 72], [88, 69], [70, 63]], [[104, 78], [92, 78], [78, 75]]]) cable(c, side(s, q), 2, { colors: P.titan, ends: false }); for (const [x, y] of side(s, [[74, 51], [70, 63], [78, 75]])) { solid(c, O(x, y, 3.6), P.titan, { round: 3 }); screw(c, x, y, 1.6); }
  plate(c, cut(side(s, [[100, 62], [112, 58], [128, 64], [142, 71], [143, 82], [128, 88], [112, 88], [100, 82]])), { bevel: 3, engrave: 0, size: 2.2, screws: side(s, [[131, 71], [131, 82], [139, 77]]), seams: [side(s, [[124, 60], [124, 90]])] });
  const w = O(MID + s * ANCHOR[0], ANCHOR[1] + 0.5, 10); w.grow(1).minus(w).each((x, y) => c.set(x, y, P.titan[11])); w.each((x, y) => c.set(x, y, P.carbon[1]));
}));

// ---- the jetpack -----------------------------------------------------------------------------------------------------------

const CORE = [MID, 146], CORE_R = 20, POD = 57, TOP = 68, END = 190, NOZZLE = 193; // the middle of each thruster lies 57 to the side
const lightOn = (q) => clamp(0.16 - q * 0.5 + 0.66 * Math.sqrt(Math.max(0, 1 - q * q))), barrel = (q) => 1 + 9.4 * lightOn(q) + (q > 0.84 ? 1.6 : 0); // how bright a round upright body is at -1 (left) to 1 (right)
const sag = (q, deep = 3.6) => deep * Math.sqrt(Math.max(0, 1 - q * q)); // rings bend down in the middle, because you look at them from slightly above
const podWide = (y) => (y < 80 ? lerp(16.6, 19.4, clamp((y - 66) / 14)) : y < 160 ? 19.4 : lerp(19.4, 14.4, clamp((y - 160) / 30) ** 1.5));
const RINGS = [[70, 2], [84, 1.6], [156, 1.8], [171, 1.6], [187, 2.4]], WIN = [90, 150], WIN_W = 13.4;
function pod(c, s) { // the still parts of one thruster
  const x0 = MID + s * POD, inside = (x, y) => { const w = podWide(y), q = (x + 0.5 - x0) / w; return Math.abs(q) <= 1 && y >= TOP - sag(q, 5.4) && y <= END + sag(q); };
  for (let y = 58; y < 200; y++) for (let x = Math.floor(x0 - 22); x < x0 + 22; x++) {
    if (!inside(x, y)) { if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) c.set(x, y, P.titan[0]); continue; }
    const w = podWide(y), dx = x + 0.5 - x0, q = dx / w, h = y - sag(q); let v = barrel(q) + (noise(x, y >> 3, 5) - 0.5) * 0.9 + (soft(x * 5, y, 20, 6) - 0.5) * 1.2, colors = P.titan;
    for (const [at, r] of RINGS) { const e = h - at; if (Math.abs(e) <= r) v += e < -r + 1 ? 2.6 : e > r - 1 ? -2.2 : 0.8; else if (e > r && e < r + 1.4) v -= 3.6; }
    if (h > 159 && h < 169) { colors = P.armor; v += turn(Math.asin(clamp(q, -1, 1)) / TAU * 26) < 0.42 ? -4 : 1; } // cooling ribs all the way round
    if (h > 174 && h < 184 && Math.abs(q) < 0.8) { const g = turn((h - 174) / 5); v += g < 0.34 ? -5 : g < 0.5 ? 2 : 0; }
    if (h > 74 && h < 81) { colors = P.armor; v += 0.6; }
    c.set(x, y, tone(colors, v, x, y));
    const e = Math.max(Math.abs(dx) - WIN_W, WIN[0] - h, h - WIN[1]); if (e < 0) c.set(x, y, P.carbon[0]); else if (e < 1.2) c.set(x, y, P.titan[dx < 0 || h < 100 ? 2 : 1]); else if (e < 2.4) c.set(x, y, tone(P.titan, barrel(q) + 2.4, x, y));
  }
  for (const h of [87, 153.4]) for (let k = -4; k <= 4; k++) { const q = Math.sin(k * 0.34); c.set(x0 + q * 18.4, h + sag(q), P.titan[12]); c.set(x0 + q * 18.4 + 1, h + sag(q) + 1, P.titan[1]); } // rivets
  const line = (pts, r, colors) => solid(c, T(side(s, pts), r), colors, { round: r + 0.6, rim: 0 }); // fuel comes from the mount below, and climbs the outside of the thruster
  line([[POD + 18, 180], [POD + 23, 172], [POD + 22.6, 140], [POD + 22, 104], [POD + 17, 92]], 1.7, P.copper); for (const y of [168, 138, 108]) { rod(c, [x0 + s * 17, y], [x0 + s * 24.4, y], 1.8, P.titan); screw(c, x0 + s * 22.6, y, 1.3); }
}
const FUEL = both([[7, 206], [9, 222], [20, 229], [32, 220], [40, 204], [44, 186]]), CHILL = both([[12, 92], [14, 76], [24, 66], [36, 66], [42, 78]]), CHILL_LINE = CHILL.map(track), FUEL_LINE = FUEL.map(track);
function mount(c) { // a spine of armor that holds the core. Two clamps grip the bones above and below it
  for (const y of [92, 200]) { plate(c, cut([[118, y - 4], [124, y - 7], [172, y - 7], [178, y - 4], [178, y + 4], [172, y + 7], [124, y + 7], [118, y + 4]]), { bevel: 3, engrave: 0, size: 2.2, screws: [[124, y], [172, y]], seams: [[[132, y - 9], [132, y + 9]], [[164, y - 9], [164, y + 9]]] }); }
  plate(c, mirrored([[0, 80], [9, 80], [14, 86], [15, 104], [18, 116], [25, 128], [28, 146], [25, 164], [18, 176], [15, 188], [14, 206], [9, 213], [0, 213]]), { colors: P.armor, bevel: 4, engrave: 7, size: 2.4, seams: [[[128, 112], [168, 112]], [[128, 180], [168, 180]]], screws: [[140, 88], [156, 88], [140, 205], [156, 205], [126, 136], [170, 136], [126, 157], [170, 157]], vents: [97, 101, 105, 187, 191, 195].map((y) => [141, y, 14, 2]) });
  solid(c, O(...CORE, CORE_R + 2), P.titan, { round: 5 }); O(...CORE, CORE_R - 1).each((x, y) => c.set(x, y, P.carbon[0]));
}
function braces(c, s) { // a band around each thruster above and below, and struts to the mount
  const x0 = MID + s * POD;
  for (const [a, b] of [[[14, 96], [42, 122]], [[14, 122], [42, 98]], [[14, 172], [42, 194]], [[14, 196], [42, 170]]]) { const [p, q] = side(s, [a, b]); rod(c, p, q, 2.3, P.titan); }
  for (const [x, y] of side(s, [[28, 109.4], [28, 183]])) { solid(c, O(x, y, 4.6), P.armor, { round: 4 }); screw(c, x, y, 2.2); }
  for (const h of [86, 160]) { for (let y = h - 6; y < h + 11; y++) for (let x = Math.floor(x0 - 23); x < x0 + 23; x++) { const q = (x + 0.5 - x0) / (podWide(h) + 2), e = y - sag(q) - h; if (Math.abs(q) > 1 || e < -5 || e > 5) continue; c.set(x, y, Math.abs(e) > 4.2 ? P.armor[0] : tone(P.armor, barrel(q) + (e < -2.8 ? 2.8 : e > 2.8 ? -2.4 : 0.6), x, y)); } for (const k of [-0.62, 0, 0.62]) screw(c, x0 + k * 20, h + sag(k), 2); }
  for (const y of [98, 122, 172, 194]) screw(c, x0 - s * 15.4, y, 2.4); for (const y of [96, 122, 172, 196]) screw(c, MID + s * 13, y, 2.2);
}
const pack = (n) => once(`pack ${n}`, () => sheet((c) => { // the still part of the whole jetpack at this level
  const sides = BOTH.filter((s) => n >= (s < 0 ? 18 : 19)); for (const s of sides) solid(c, T(FUEL[s < 0 ? 0 : 1], 2.4), P.copper, { round: 3, rim: 0 }); mount(c); for (const s of sides) { pod(c, s); if (n >= 21) { braces(c, s); } }
}));

// What turns inside a thruster, seen through its window: three fans that push air down, the burner, and the wheel that drives them.
const STAGES = [['fan', 91, 9, 13, 1], ['vane', 101, 4, 15], ['fan', 106, 8, 13, 1], ['vane', 115, 4, 15], ['fan', 120, 7, 15, 1], ['ring', 127.6, 2], ['burner', 130, 10], ['ring', 140.4, 2], ['fan', 143, 7, 11, -1]];
function turbine(c, x0, power, t, full) {
  const speed = full ? 6 : power ? 3 : 1;
  for (let y = WIN[0]; y < WIN[1] + 5; y++) for (let x = Math.floor(x0 - WIN_W); x < x0 + WIN_W; x++) {
    const q = (x + 0.5 - x0) / 14.4, h = y - sag(q * 14.4 / 19.4); if (h < WIN[0] || h >= WIN[1]) continue; const st = STAGES.find(([, a, b]) => h >= a && h < a + b); if (!st) { c.set(x, y, P.carbon[0]); continue; }
    const [kind, a, b, many, way] = st, f = (h - a) / b, th = Math.asin(clamp(q, -1, 1)) / TAU, light = barrel(q); let color;
    if (kind === 'ring') color = tone(P.titan, light + (f < 0.5 ? 2 : -2.6), x, y);
    else if (kind === 'vane') color = turn(th * many - f * 0.5) < 0.5 ? tone(P.armor, light * 0.72, x, y) : P.carbon[0];
    else if (kind === 'fan') { const g = turn(th * many + way * f * 0.55 - way * speed * t), on_ = g < 0.62; color = on_ ? tone(P.titan, light * 0.55 + 6 * (1 - g / 0.62) - (f > 0.86 ? 2 : 0), x, y) : tone(P.carbon, 1.4 * light / 9, x, y); if (power) color = mix(color, P.cyan[on_ ? 8 : 4], (way < 0 ? 0.6 : 0.16 + 0.24 * ((h - 90) / 40)) * power); }
    else { const g = turn(th * 12 + 0.5), hole = Math.hypot((g - 0.5) * 2.2, (f - 0.5) * 1.5) < 0.62; color = hole ? (power ? tone(P.cyan, 8.4 + 2.4 * wave(t * 2 + Math.floor(th * 12 + 0.5) / 6) + (full ? 1.6 : 0), x, y) : tone(P.carbon, 1, x, y)) : tone(P.copper, light * 0.86 + (g < 0.12 ? -3 : 0), x, y); if (power && !hole) color = mix(color, P.cyan[9], 0.25 * power); }
    c.set(x, y, color);
  }
  for (let y = 58; y < 75; y++) for (let x = Math.floor(x0 - 15); x < x0 + 15; x++) { // the air intake on top
    const dx = (x + 0.5 - x0) / 13.8, dy = (y + 0.5 - 66.4) / 4.4, d = Math.hypot(dx, dy); if (d > 1.12) continue; if (d > 0.96) { c.set(x, y, tone(P.chrome, dy < 0 ? 3 : 10, x, y)); continue; }
    const g = turn((Math.atan2(dy, dx) / TAU) * 9 + d * 0.5 - speed * t); c.set(x, y, d < 0.26 ? tone(P.titan, 9 - dx * 8 - dy * 4, x, y) : g < 0.55 ? tone(P.titan, 3 + 6 * (1 - g / 0.55) - dy * 2, x, y) : P.carbon[power ? 3 : 0]);
  }
}
const local = (x, y, x0, y0, a) => { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, n = Math.sin(a), k = Math.cos(a); return [dx * n + dy * k, dx * k - dy * n]; }; // [along, across] for something that points down and is turned by a
const TILT = (t, s, full) => s * (0.02 + (full ? 0.05 : 0.075) * Math.sin(t * TAU)), NOZZLE_LONG = 29;
function nozzle(c, s, t, power, full) { // petals on a ring that swivels in all directions, pulled by two small pistons
  const x0 = MID + s * POD, a = TILT(t, s, full), wide = (u) => (u < 6 ? 14.4 : 12.4 + 7 * ((u - 6) / 23) ** 0.8), at = (u, v) => [x0 + u * Math.sin(a) + v * Math.cos(a), NOZZLE + u * Math.cos(a) - v * Math.sin(a)];
  for (let y = NOZZLE - 6; y < NOZZLE + 40; y++) for (let x = Math.floor(x0 - 26); x < x0 + 26; x++) {
    const [u0, v] = local(x, y, x0, NOZZLE, a), w = wide(clamp(u0, 0, NOZZLE_LONG)), q = v / w, u = u0 - sag(q); if (Math.abs(v) > w + 1 || u < -3 || u > NOZZLE_LONG + 1) continue; if (Math.abs(v) > w || u > NOZZLE_LONG) { c.set(x, y, P.titan[0]); continue; }
    if (u < 6) { c.set(x, y, tone(P.armor, barrel(q) + (u < 0 ? 1.8 : u > 4.6 ? -4 : 0.4), x, y)); continue; }
    const g = turn(Math.asin(clamp(q, -1, 1)) / TAU * 16 + 0.5), up = (u - 6) / 23; let color = tone(P.titan, barrel(q) + (g < 0.13 ? -5 : (0.5 - g) * 2.4) + (Math.abs(u - 15) < 0.6 ? -3 : Math.abs(u - 16.2) < 0.6 ? 2 : 0) + (u > 26 ? 1.8 : 0), x, y);
    if (g >= 0.13) color = mix(color, mix(P.copper[7], P.vein[6], clamp(up * 2.2 - 0.7)), 0.34 * Math.sin(clamp(up) * Math.PI)); // hot metal turns gold and blue
    if (power && u > 25.4) color = mix(color, P.cyan[u > 27.4 ? 11 : 8], power * (full ? 0.95 : 0.7)); c.set(x, y, color);
  }
  for (const v of [-1, 1]) { const p = [x0 + v * 15.6, NOZZLE - 12], q = at(15, v * 16.6), m = 0.5 + v * 0.5 * Math.sin(a * 12); rod(c, [lerp(p[0], q[0], 0.45), lerp(p[1], q[1], 0.45)], q, 1.2, P.chrome); rod(c, p, [lerp(p[0], q[0], 0.5 + 0.12 * m), lerp(p[1], q[1], 0.5 + 0.12 * m)], 2.5, P.titan); screw(c, ...p, 2); screw(c, ...q, 2); }
  return at(NOZZLE_LONG + 1, 0);
}
// A steady flame with the bright diamonds that very fast exhaust really shows.
function flame(c, [x0, y0], a, wide, long, t) {
  for (let y = Math.floor(y0 - 2); y < Math.min(FH, y0 + long); y++) for (let x = Math.floor(x0 - wide - 14); x < x0 + wide + 14; x++) {
    const [u, v] = local(x, y, x0, y0, a), q0 = v / wide, u1 = u - sag(q0, 2.6), f = u1 / long; if (f < -0.02 || f > 1) continue;
    const w = wide * (1 - Math.max(0, f)) ** 0.62 * (1 + 0.07 * Math.sin(f * 21 - t * TAU * 3) + 0.05 * Math.sin(f * 37 - t * TAU * 4 + 1)), q = Math.abs(v) / (w || 1); if (q > 1) continue;
    const cell = turn(u1 / 17 + 0.02 * Math.sin(t * TAU)), jewel = clamp(1.35 - (Math.abs(v) / (wide * 0.66 * (1 - f * 0.7)) + Math.abs(cell - 0.5) * 2)) * (1 - f * 0.4), core = clamp(1 - q * 1.2) * (1 - f * 0.5);
    c.blend(x, y, tone(P.cyan, 6 + core * 5 + jewel * 5 - f * 2.2 + Math.sin(f * 30 - t * TAU * 3 + q * 2) * 0.6, x, y), clamp((1.06 - f) * 2.2) * clamp((1 - q) * 3.4) * 0.96);
  }
}

// Rings of pressed air that drift down around the flames and fade.
function rings(c, x0, t) { for (let i = 0; i < 3; i++) { const u = turn(t + i / 3), k = 0.62 * Math.min(1, u * 5) * (1 - u) ** 0.8, y0 = NOZZLE + 30 + u * 74, rx = 17 + u * 17, ry = 3.4 + u * 2.4; for (let n = 0; n < 130; n++) { const a = (n / 130) * TAU, x = x0 + Math.cos(a) * rx, y = y0 + Math.sin(a) * ry; if (y >= FH) continue; c.blend(x, y, P.cyan[Math.sin(a) > 0 ? 11 : 8], k * (Math.sin(a) > 0 ? 1 : 0.5)); c.blend(x, y + 1, P.cyan[8], k * 0.5); } } }

// Wings: slim feathers of metal on one hinge. Each one has a spar, seams, and a small flap that never stops working.
const HINGE = [82, 116], FEATHERS = [{ long: 102, folded: 0.98, open: -1.28, wide: 21 }, { long: 100, folded: 1.17, open: -0.93, wide: 20 }, { long: 80, folded: 1.34, open: -0.56, wide: 18 }, { long: 66, folded: 1.5, open: -0.16, wide: 15 }];
function feather(c, s, k, t, { open, lit }) {
  const F = FEATHERS[k], a = (open ? F.open + 0.022 * Math.sin((t - k * 0.12) * TAU) : F.folded + 0.012 * Math.sin((t - k * 0.12) * TAU)), long = F.long * (open ? 1 : 0.86), ux = s * Math.cos(a), uy = Math.sin(a), vx = -s * Math.sin(a), vy = Math.cos(a), x0 = MID + s * HINGE[0], y0 = HINGE[1] + k * 5, W = F.wide * (open ? 1 : 0.84);
  const x1 = Math.min(x0, x0 + ux * long) - W, x2 = Math.max(x0, x0 + ux * long) + W, y1 = Math.min(y0, y0 + uy * long) - W, y2 = Math.max(y0, y0 + uy * long) + W, front = 6.6 + (vx * 0.52 + vy * 0.6) * 5, back = 6.6 - (vx * 0.52 + vy * 0.6) * 5, colors = k % 2 ? P.armor : P.titan, flap = 1.2 + 2.2 * wave(t * 2 + k * 0.3);
  for (let y = Math.max(0, Math.floor(y1)); y <= Math.min(FH - 1, y2); y++) { let from = Math.max(0, Math.floor(x1)), to = Math.min(FW - 1, x2); const dy = y + 0.5 - y0;
    for (const [q, w, a1, a2] of [[vx, vy, -W * 0.5 - 2, W * 0.6 + 6], [ux, uy, -4, long + 2]]) if (Math.abs(q) > 0.05) { const m = (a1 - dy * w) / q + x0, n = (a2 - dy * w) / q + x0; from = Math.max(from, Math.floor(Math.min(m, n)) - 1); to = Math.min(to, Math.max(m, n) + 1); } // only the part of this row that the feather crosses
    for (let x = from; x <= to; x++) {
      const dx = x + 0.5 - x0, u = dx * ux + dy * uy; if (u < -3 || u > long + 1) continue; const v = dx * vx + dy * vy, f = clamp(u / long), g = lerp(0.6, 1, clamp(f / 0.14)), lead = -W * 0.4 * g * (1 - 0.75 * clamp((f - 0.6) / 0.4) ** 2), trail = W * 0.6 * g * (1 - clamp((f - 0.42) / 0.58) ** 1.7) + (f >= 1 ? -1 : 0);
      const tab = f > 0.3 && f < 0.62 ? flap : 0; if (v < lead - 1 || v > trail + tab + 1) continue; const e1 = v - lead, e2 = trail - v; if (e1 < 0 || e2 < -tab || u < -2 || u > long) { c.set(x, y, colors[0]); continue; }
      let v0 = 6.4 + 1.5 * Math.sin(u / 11 + v / 7 + k) + (noise(x >> 2, y >> 1, 7) - 0.5) * 0.8, set = colors;
      if (e1 < 2.6) v0 = front + 2.4; else if (e1 < 3.6) v0 = 2; else if (tab && e2 < 3) { set = P.chrome; v0 = e2 > 2 ? 0.6 : 8.6 + (e2 < -tab + 1 ? 2 : 0) + (turn(u / 6) < 0.16 ? -5 : 0); } else if (e2 < 2) v0 = back + 1; else { const r = turn(u / 15); if (r < 0.07) v0 = 1.6; else if (r < 0.14) v0 += 2.6; }
      let color = tone(set, v0, x, y); const rib = Math.abs(v - lead * 0.1); if (rib < 1.6 && f > 0.1 && f < 0.9 && !(tab && e2 < 3)) { color = lit ? mix(P.cyan[rib < 0.7 ? 10 : 6], WHITE, (rib < 0.7 ? 0.5 : 0.1) * (0.3 + 0.7 * wave(u / 46 - t * 2)) * (open ? 1 : 0.6)) : colors[rib < 0.7 ? 0 : 2]; }
      if (open && lit && (e1 < 1.2 || (e2 < 1 && !tab))) color = mix(color, P.cyan[10], 0.75); c.set(x, y, color);
    }
  }
}
function wing(c, s, t, look) {
  for (let k = 3; k >= 0; k--) feather(c, s, k, t, look); const x = MID + s * HINGE[0], y = HINGE[1] + 6;
  sphere(c, x, y, 13, P.armor); gear(c, x, y, 10, 12, (s * (0.6 * Math.sin(t * TAU)) * TAU) / 12, { colors: P.copper, hub: false }); screw(c, x, y, 4);
}

// ---- light ------------------------------------------------------------------------------------------------------------------------

const KEEL = [track([[MID, 82], [MID, 40], [MID, -8]]), track([[MID, 212], [MID, 260], [MID, 310]])];
const FIBERS = () => once('fibers', () => BOTH.flatMap((s) => [['high', 0.3], ['high', 0.7], ['low', 0.35], ['low', 0.75]].map(([name, u]) => track([0.02, 0.2, 0.4, 0.6, 0.8].map((q) => fanMap(attached(name, STRAIGHT, s)).point(u, q))))));
const RIMS = () => once('rims', () => BOTH.flatMap((s) => { const list = []; for (const m of [cut(side(s, [[70, 121], [98, 109], [129, 98], [132, 112], [123, 126], [102, 166], [86, 204], [79, 200], [71, 158], [68, 134]])), ridgeMask(s).shrink(4)]) m.edge().each((x, y) => list.push([x, y])); return list; }));

// ---- the section --------------------------------------------------------------------------------------------------------------------

const make = (droop) => {
  const calm = outline(0, 0, droop);
  return section({
    id: 'upperBack', sore: SORE, skin: (a, b) => outline(a, b, droop), hot: (x, y) => y < 90 && !calm.has(x, y),

    still(c, k) {
      const n = k.level, has = (m) => n >= m, p = postureAt(k.step), red = between(P.muscle, P.weak, k.weak), [hx, hy] = hang(p, -1), soft_ = (name, s, grip, seed) => muscle(c, attached(name, p, s, grip), { weak: k.weak, seed });
      lattice(c, p, tint(red, C.flesh, 0.3)); stamp(c, cage(p)); const ribs = c.data.slice();
      for (const s of BOTH) { soft_('slip2', s, 0, 28 + s); soft_('slip1', s, 0, 25 + s); soft_('column', s, 0, 31 + s); soft_('broad', s, 0, 33 + s); }
      for (const s of BOTH) { const by = hang(p, s); shadow(c, blade(s), Math.round(by[0]) + 3, Math.round(by[1]) + 5, 0.36); lay(c, blade(s), by); if (!has(s < 0 ? 1 : 2)) lay(c, bladeLines(s), by); if (has(s < 0 ? 1 : 2)) lay(c, bladePlate(s)); if (has(s < 0 ? 3 : 4)) lay(c, ridgePlate(s)); }
      const blades = c.data.slice(); for (const s of BOTH) { soft_('smallRound', s, 1, 35 + s); soft_('bigRound', s, 1, 37 + s); }
      TORN.forEach(([names, s], i) => names.forEach((name, j) => { if (has(9 + i)) stamp(c, woven(name, s, 15 + i, [2, 5, 6][i > 1 ? 2 : j])); else muscle(c, attached(name, p, s), { progress: k.knit(i), weak: k.weak, seed: i * 3 + j + 1 }); }));
      BOTH.forEach((s, i) => { if (has(i ? 15 : 13)) stamp(c, woven('high', s, 21 + i, 5)); else soft_('high', s, 1, 41 + i); if (has(i ? 16 : 14)) stamp(c, anchor(s)); });
      stamp(c, spineSheet(p)); if (has(5)) stamp(c, spinePlates(n));
      k.ribs = new Mask(FW, FH); k.blades = new Mask(FW, FH); for (let i = 0; i < ribs.length; i++) { k.ribs.d[i] = c.data[i] === ribs[i] ? 1 : 0; k.blades.d[i] = c.data[i] === blades[i] && c.data[i] !== ribs[i] ? 1 : 0; } k.posture = p; k.shift = [hx, hy];
    },

    moving(c, k, t) {
      const has = (m) => k.level >= m, { artery, nerve } = lines(k.posture), open = clipped(c, k.ribs), top = clipped(c, k.blades);
      artery.forEach((q, i) => flow(open, q, t + i * 0.13, { gap: 15, size: 2, trips: 2 }));
      nerve.forEach((q, i) => { const [, y] = q.at(0), sick = BEND.some(([at], n) => k.posture.hurt[n] > 0.5 && Math.abs(y - at) < 34); spark(open, q, t + (i >> 1) * 0.17 + (i % 2) * 0.5, { k: sick ? 0.35 : 0.95, color: sick ? P.torn[10] : P.nerve[10] }); });
      for (const s of BOTH) { if (has(s < 0 ? 1 : 2)) continue; const by = s < 0 ? k.shift : [0, 0], moved = { get: (x, y) => top.get(x + by[0], y + by[1]), set: (x, y, v) => top.set(x + by[0], y + by[1], v), blend: (x, y, v, q) => top.blend(x + by[0], y + by[1], v, q) }; vesselsOf('artery', s).forEach((q, i) => flow(moved, q, t + i * 0.3, { gap: 13, size: 2, trips: 2 })); vesselsOf('nerve', s).forEach((q, i) => spark(moved, q, t + 0.3 + i * 0.2 + (s > 0 ? 0.4 : 0), { k: 0.9 })); }
      for (const s of BOTH) {
        if (has(s < 0 ? 1 : 2)) { const x = MID + s * 96; gear(c, x, 142, 11.6, 15, (s * t * 3 * TAU) / 15); gear(c, x + s * 13.4, 131, 6.8, 8, (-s * t * 3 * TAU) / 8 + 0.24, { colors: P.copper, hub: false }); screw(c, x + s * 13.4, 131, 2); }
        if (has(s < 0 ? 3 : 4)) { const r = RAIL(s), u = 0.42 + 0.28 * wave(t + (s > 0 ? 0.5 : 0)), at = (v) => r.at(v).slice(0, 2); rod(c, at(0.35), at(u), 1.1, P.chrome, { outline: false }); rod(c, at(u - 0.045), at(u + 0.045), 3.4, P.titan); rod(c, at(u - 0.01), at(u + 0.01), 1.4, P.copper, { outline: false }); }
        if (has(s < 0 ? 14 : 16)) { const x = MID + s * ANCHOR[0], y = ANCHOR[1] + 0.5; gear(c, x, y, 8.4, 10, (s * t * 2 * TAU) / 10, { hub: false }); sphere(c, x, y, 3.6, P.copper); screw(c, x, y, 1.6); }
      }
      if (has(5)) for (let i = 0; i < 13; i++) if (PLATED(k.level, i) && PLATED(k.level, i + 1)) for (const s of BOTH) absorber(c, [MID + s * 19.4, LEVELS[i] - 2], [MID + s * 19.4, LEVELS[i + 1] - 13], wave(t - i / 13 + (s > 0 ? 0.5 : 0)));
      if (has(23)) for (const q of KEEL) energy(c, q, t, { wide: has(24) ? 2 : 1, pulses: 2 });
      if (has(24)) { for (const q of FIBERS()) energy(c, q, t, { k: 0.8, pulses: 2 }); for (const [x, y] of RIMS()) top.blend(x, y, P.cyan[9], 0.3 + 0.5 * wave((Math.abs(x - MID) + Math.abs(y - 146)) / 80 - t) ** 2); }
    },

    over(c, k, t) {
      const n = k.level, has = (m) => n >= m, lit = has(23) ? 1 : 0, full = has(24); if (!has(17)) return;
      if (has(22)) for (const s of BOTH) wing(c, s, t, { open: full, lit });
      if (full) for (const s of BOTH) halo(c, MID + s * POD, 256, 58, P.cyan[8], 0.66);
      const still = pack(n); shadow(c, still, 3, 4); stamp(c, still);
      if (lit) for (const q of FUEL_LINE) flow(c, q, t, { colors: P.gold, gap: 9, size: 2, trips: 2, k: 0.7 });
      if (has(21)) for (const q of CHILL) coolant(c, q, 2.6, t, { trips: 2, colors: lit ? P.cyan : P.armor });
      for (const s of BOTH) { if (!has(s < 0 ? 18 : 19)) continue; turbine(c, MID + s * POD, lit, t, full); if (full) flame(c, [MID + s * POD + (NOZZLE_LONG + 2) * Math.sin(TILT(t, s, full)), NOZZLE + NOZZLE_LONG], TILT(t, s, full), 19.4, 84, t); if (full) rings(c, MID + s * POD, t + (s > 0 ? 1 / 6 : 0)); if (has(20)) nozzle(c, s, t, lit, full); }
      core(c, lit, t, full);
    },

    muscles(c, m) { skinned(c, m); },

    focus(step) {
      if (step <= 6) return null; const p = postureAt(Math.min(step, 48));
      if (step <= 18) { const [names, s] = TORN[Math.floor((step - 7) / 3)], at = (name, u) => fanMap(attached(name, p, s)).point(u, MUSCLES[name].tear); return { kind: 'knit', points: names.length > 1 ? [at('minor', 0.2), at('minor', 0.8), at('major', 0.25), at('major', 0.55), at('major', 0.85)] : [0.1, 0.35, 0.6, 0.85].map((u) => at('low', u)) }; }
      if (step <= 22) { const y = BEND[Math.ceil(step) - 19][0]; return { kind: 'move', points: [-24, 0, 24].map((j) => [MID, y + j]) }; }
      if (step <= 23) return { kind: 'move', points: side(-1, [[64, 96], [76, 68], [84, 160]]) };
      if (step <= 24) return { kind: 'color', points: [...side(-1, [[36, 80], [44, 190]]), ...side(1, [[36, 80], [44, 190]])] };
      const n = step - 24, s = n % 2 ? -1 : 1, near_ = (q) => ({ kind: 'power', points: q });
      if (n <= 2) return near_(side(s, [[96, 142], [80, 180], [122, 108]])); if (n <= 4) return near_(side(s, [[80, 104], [110, 92], [140, 78]]));
      if (n <= 8) return near_([[[MID, 296], [MID, 246]], [[MID, 200], [MID, 170]], [[MID, 130], [MID, 80]], [[MID, 30], [MID, 6]]][n - 5]);
      if (n <= 12) return near_(side(s, n < 11 ? [[30, 60], [38, 100], [56, 130]] : [[30, 170], [40, 200], [60, 130]])); if (n <= 16) return near_(side(n < 15 ? -1 : 1, n % 2 ? [[40, 40], [70, 58], [30, 10]] : [[112, 72], [134, 78]]));
      if (n === 18 || n === 19) return near_(side(n === 18 ? -1 : 1, [[57, 76], [57, 120], [57, 180]])); if (n === 20) return near_([-1, 1].flatMap((q) => side(q, [[46, 210], [68, 210]]))); if (n === 21) return near_([-1, 1].flatMap((q) => side(q, [[28, 109], [28, 183]])));
      if (n === 22) return near_([-1, 1].flatMap((q) => side(q, [[92, 130], [102, 180]]))); return near_(n === 24 ? [CORE, ...side(-1, [[57, 250], [120, 50]]), ...side(1, [[57, 250], [120, 50]])] : [CORE]);
    },
  });
};
// The core: a turbine wheel in a ring of bolts and copper coils. It lights up in step 47.
function core(c, lit, t, full) {
  const [x0, y0] = CORE, R = CORE_R; if (lit) halo(c, x0, y0, full ? 58 : 40, P.cyan[8], full ? 0.7 : 0.55);
  for (let y = y0 - R - 1; y <= y0 + R; y++) for (let x = x0 - R - 1; x <= x0 + R; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy), e = R - d; if (e < -0.5) continue; const a = Math.atan2(dy, dx), slope = -(Math.cos(a) * 0.62 + Math.sin(a) * 0.74); let color;
    if (e < 0.6) color = P.titan[0]; else if (e < 4.4) color = tone(P.titan, 6.8 - slope * 4.4 * ((e - 2.5) / 2), x, y); else if (e < 5.2) color = P.carbon[0];
    else if (e < 9) { const w = turn((a / TAU) * 40), f = turn((a / TAU) * 8 + 0.5); color = f < 0.16 ? tone(P.titan, 7, x, y) : tone(P.copper, 6.4 + slope * 2 + (w < 0.36 ? -3 : 0.8) + lit * 1.4 * wave((a / TAU) * 2 - t), x, y); }
    else if (e < 10.2) color = lit ? mix(P.cyan[8], WHITE, 0.3) : P.carbon[1];
    else { const r = d / (R - 10.2), f = turn((a / TAU) * 7 + r * 0.9 - t * (full ? 3 : 1)); color = r < 0.3 ? (lit ? mix(P.cyan[11], WHITE, 0.7) : tone(P.titan, 7 + slope * 5, x, y)) : tone(P.titan, 1.6 + 7 * f, x, y); if (lit && r >= 0.3) color = mix(color, tone(P.cyan, 4 + f * 6 + (1 - r) * 4 + (full ? 1.6 : 0), x, y), 0.88); }
    c.set(x, y, color);
  }
  for (let k = 0; k < 10; k++) screw(c, x0 + Math.cos((k + 0.5) / 10 * TAU) * (R - 2.2), y0 + Math.sin((k + 0.5) / 10 * TAU) * (R - 2.2), 1.3); if (full) halo(c, x0, y0, 20, WHITE, 0.55 + 0.1 * wave(t));
}

// The left shoulder hangs until step 23, and the outline hangs with it. So there is one picture book per height of the shoulder.
const books = new Map();
function book(step) { const droop = postureAt(step).droop, key = droop.toFixed(2); if (!books.has(key)) { if (books.size > 5) books.delete([...books.keys()].find((q) => q !== '0.00' && q !== '12.00') ?? '0.00'); books.set(key, make(droop)); } return books.get(key); }
export const draw = (step, look) => book(step).draw(step, look), focus = (step) => book(step).focus(step), surface = (step, colors) => book(step).surface(step, colors);

// ---- the muscle picture, which the scan sweep starts from ---------------------------------------------------------------------------

const SKINNED = {
  rhomboid: { a: [[2, 96], [40, 104], [72, 112]], b: [[2, 220], [44, 206], [78, 206]], strands: 8 },
  broad: { a: [[0, 198], [40, 200], [82, 198], [122, 180], [172, 130]], b: [[0, 460], [90, 460], [170, 410], [206, 310], [206, 190]], strands: 24 },
  bigRound: { a: [[78, 190], [112, 172], [168, 128]], b: [[90, 212], [124, 194], [172, 152]], root: 0.05, strands: 4 },
  smallRound: { a: [[98, 172], [124, 146], [166, 112]], b: [[106, 182], [134, 158], [168, 130]], strands: 3 },
  below: { a: [[66, 112], [104, 102], [164, 88]], b: [[80, 200], [112, 166], [166, 116]], root: 0.04, tendon: 0.9, strands: 9 }, // fills the blade below its ridge
  cap: { a: [[150, 70], [166, 82], [190, 130]], b: [[88, 106], [122, 120], [172, 166]], root: 0.05, strands: 9 },
  low: { a: [[1, 108], [34, 108], [72, 106]], b: [[1, 344], [36, 240], [82, 118]], root: 0.05, tendon: 0.88, strands: 12 },
  middle: { a: [[1, 20], [40, 52], [92, 82], [126, 80]], b: [[1, 110], [32, 110], [64, 108], [96, 98]], root: 0.12, tendon: 0.88, strands: 8 },
  high: { a: [[5, -60], [38, -10], [46, 18], [66, 34], [100, 49], [134, 62], [156, 74]], b: [[0, 24], [16, 38], [42, 56], [70, 72], [100, 82], [128, 80], [156, 80]], tendon: 0.9, strands: 9 },
};
function skinned(c, m) { // drawn upright first. Then every row slides sideways as far as the spine is bent there
  const p = postureAt(m.step), upright = sheet((q) => {
    const flesh = (name, s, seed, grip = 1) => { const def = SKINNED[name], [hx, hy] = hang(p, s), move = (pts) => side(s, pts).map(([x, y], i) => { const k = grip * clamp(i / (pts.length - 1) * 1.6); return [x + hx * k, y + hy * k]; }); muscle(q, once(`skinned ${name}${s}/${p.droop.toFixed(1)}`, () => ({ ...def, a: move(def.a), b: move(def.b) })), { colors: m.colors, cord: m.cord, seed }); };
    BOTH.forEach((s, i) => { flesh('rhomboid', s, 3 + i); flesh('below', s, 5 + i); flesh('smallRound', s, 7 + i); flesh('bigRound', s, 9 + i); flesh('broad', s, 11 + i, 0.4); flesh('cap', s, 13 + i); });
    BOTH.forEach((s, i) => { flesh('low', s, 15 + i); flesh('middle', s, 17 + i); flesh('high', s, 19 + i); const [hx, hy] = hang(p, s); solid(q, tubes([side(s, [[72, 109], [92, 101], [110, 93], [128, 86], [148, 76]]).map(([x, y]) => [x + hx, y + hy])], (t) => 4.6 - 1.4 * Math.sin(t * Math.PI)), m.bone, { round: 5 }); });
    solid(q, L([MID, -10], [MID, FH + 8], 1.6), m.cord, { round: 2 }); solid(q, join(...LEVELS.map((y, i) => O(MID, y + REACH(i) - 3, 3.2, 4.6))), m.bone, { round: 4 });
  });
  for (let y = 0; y < FH; y++) { const by = push(p, y); for (let x = 0; x < FW; x++) { const from = Math.round(x - by * near(x - by * near(x))), v = upright.data[y * FW + clamp(from, 0, FW - 1)]; if (v >= 0) c.data[y * FW + x] = v; } }
}
