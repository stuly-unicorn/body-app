// The kidneys from the front, cut open, in the same fine style as the lungs: 296 x 304 pixels, made with the tools in art/fine/kit.js.
//   draw(level, { t }) -> Canvas.  level: -12 (worst) to 0 (healthy) to 24 (best).  t: 0 to 1, one loop without a seam
//   What each upgrade changes: 1 to 3 gold filters, 4 clear water, 5 funnel, 6 pipe rings, 7 blue water, 8 golden caps, 9 to 16 one crystal cone each,
//   17 and 18 armor, 19 and 20 pumps, 21 gears, 22 tank, 23 and 24 ribbons of water. The names are in data/kidneys.js
import { FW, FH, P, C, Canvas, INK, WHITE, TAU, B, O, T, join, lerp, wave, turn, clamp, mix, hex, soft, noise, tone, tint, between, shades, amount, done, sheet, track, tubeMap, solid, flesh, skinLine, skinInside, flow, halo, sphere, rod, plate, screw, gear, cable, reactor, relief, vessel, coolant, energy, slab, Mask, clipped } from './kit.js';
export { FW, FH };
const CORTEX = shades('#2a0a12', '#64202a', '#9c3a3a', '#c95e50', '#e68a6c', '#f8bc98', '#ffe8d4'), SORE = shades('#30060a', '#7c0e18', '#b8221e', '#e4452a', '#fb7c48', '#ffbc80', '#fff0c8');
const SCAR = shades('#241a20', '#54424a', '#80686c', '#a48c88', '#c2aea4', '#ddd0c4', '#f6f0e6'), GONE = shades('#100c12', '#221a24', '#362c36', '#4c414a', '#655860', '#83767a', '#a89c9c');
const PYRAMID = shades('#22050f', '#56101f', '#8c2030', '#bb3a44', '#dd6862', '#f6a690', '#ffe0d0'), CRYSTAL = shades('#032030', '#0a4668', '#127ea6', '#2abcdc', '#7ceaff', '#d8fcff', '#ffffff');
const FAT = shades('#5a3418', '#a06e34', '#cfa254', '#ecc97c', '#fbe8ae', '#fffbe0'), PALE = shades('#4a2a34', '#9a6a6a', '#cfa294', '#eccdb4', '#fbeed6', '#ffffff');
const AMBER = shades('#5a3a08', '#a87818', '#e2b43c', '#f8dc78', '#fff4bc', '#ffffff'), MURK = shades('#1c1206', '#40280e', '#694518', '#8e6528', '#ae8844', '#d0b478'), CLEAR = shades('#1c4458', '#4f8fae', '#98cde0', '#d2f2fa', '#ffffff'), SALT = shades('#4a5878', '#8494b4', '#bccadf', '#e4ecf6', '#ffffff');
const BEAD = shades('#3a0410', '#8c1424', '#d0323a', '#f4685a', '#ffa88c', '#ffe4d0');
const ghost = (colors, k = 0.55) => tint(colors, C.fleshIn, k), rad = Math.PI / 180;

// ---- anatomy: our left kidney (the person's right), the other one is its mirror and sits a little higher -------------------------------
const EDGE = [[68, 38], [92, 40], [112, 56], [119, 78], [113, 98], [100, 110], [95, 121], [99, 133], [112, 145], [119, 164], [111, 188], [90, 203], [64, 203], [39, 188], [23, 159], [17, 121], [24, 82], [43, 50]];
const MID = [66, 121], HUB = [82, 121], COUNT = 8;
const TORSO = B([[-60, -40], [-6, -40], [8, 20], [13, 80], [13, 130], [8, 180], [-4, 230], [-18, 290], [-30, 380], [326, 380], [314, 290], [300, 230], [288, 180], [283, 130], [283, 80], [288, 20], [302, -40], [356, -40]]);
const SIDES = [-1, 1], at = (way) => ([x, y]) => (way < 0 ? [x, y] : [FW - x, y - 7]);
const URETER = [[82, 121], [101, 123], [119, 134], [126, 160], [124, 190], [122, 222], [130, 254], [138, 270]], AORTA = [[158, -10], [157, 100], [156, 214], [172, 262], [196, 316]], AORTA2 = [[156, 208], [146, 244], [116, 316]], CAVA = [[137, -10], [137, 110], [138, 214], [150, 262], [172, 316]], CAVA2 = [[138, 212], [126, 250], [98, 316]];

const kept = new Map(), keep = (key, make) => { if (!kept.has(key)) { if (kept.size > 90) kept.delete(kept.keys().next().value); kept.set(key, make()); } return kept.get(key); };
// Swollen while it is sore, small and pitted once it is scarred.
const size = (h) => 1 + 0.07 * Math.sin(clamp(h / 0.62) * Math.PI) ** 0.9 - 0.17 * clamp((h - 0.5) / 0.5);
const bodyOf = (way, h) => keep(`body${way}${h}`, () => {
  const k = size(h), pits = clamp((h - 0.45) / 0.55), move = ([x, y]) => at(way)([MID[0] + (x - MID[0]) * k + (1 - k) * 18, MID[1] + (y - MID[1]) * k]);
  let pts = EDGE; if (pits) { const p = track([...EDGE, EDGE[0]]); pts = Array.from({ length: 90 }, (_, i) => { const [x, y, a] = p.at(i / 90), n = pits * (Math.abs(Math.sin((i / 90) * 13 * Math.PI + way)) ** 0.7 * 7.5 - 5 + 3 * noise(i >> 3, way + 2, 41)); return [x + Math.sin(a) * n, y - Math.cos(a) * n]; }); }
  const mask = B(pts.map(move)), hub = move(HUB), rays = Array.from({ length: COUNT }, (_, i) => {
    const deg = [62, 99, 134, 164, 196, 226, 261, 298][i], a = way < 0 ? deg * rad : Math.PI - deg * rad, ux = Math.cos(a), uy = Math.sin(a), from = [hub[0], hub[1] + uy * 27 * k]; let far = 8; while (far < 120 && mask.has(Math.round(from[0] + ux * far), Math.round(from[1] + uy * far))) far += 0.5;
    const r0 = 14 * k, r1 = Math.max(far - 16.5 * k, 26 * k), half = Math.min(0.36, (13.6 * k) / r1), on = (r, off) => [from[0] + Math.cos(a + off) * r, from[1] + Math.sin(a + off) * r];
    return { a, from, r0, r1, half, tip: on(r0, 0), base: on(r1, 0), on, mask: B([on(r0 - 1, 0), on(r0 + 4, 0.1), on(lerp(r0, r1, 0.6), half * 0.8), on(r1 - 3, half), on(r1 + 1, half * 0.62), on(r1 + 3, 0), on(r1 + 1, -half * 0.62), on(r1 - 3, -half), on(lerp(r0, r1, 0.6), -half * 0.8), on(r0 + 4, -0.1)]) };
  });
  return { mask, hub, rays, k, move };
});

const room = () => keep('room', () => sheet((c) => {
  flesh(c, TORSO); const dim = ghost(P.bone, 0.62), disc = ghost(P.cartilage, 0.66);
  for (let n = 0; n < 3; n++) for (const s of SIDES) solid(c, T([[148 + s * 16, -14 + n * 30], [148 + s * 60, -6 + n * 34], [148 + s * 110, 18 + n * 40], [148 + s * 142, 60 + n * 44]], 4.4 - n * 0.4), ghost(P.bone, 0.74), { round: 5, grain: 0.5, rim: 0 });
  for (let y = -10; y < FH; y += 27) { solid(c, O(148, y + 23, 15, 3.6), disc, { round: 4, grain: 0.2, rim: 0 }); for (const s of SIDES) solid(c, T([[148 + s * 10, y + 8], [148 + s * 24, y + 7], [148 + s * 35, y + 3]], (k) => 3.6 - k * 1.4), dim, { round: 4, grain: 0.4, rim: 0 }); solid(c, B([[131, y - 1], [148, y + 1], [165, y - 1], [162, y + 9], [165, y + 18], [148, y + 17], [131, y + 18], [134, y + 9]]), dim, { round: 8, grain: 0.7, rim: 0 }); }
  for (const s of SIDES) solid(c, B([[148 + s * 42, 262], [148 + s * 84, 226], [148 + s * 124, 214], [148 + s * 140, 236], [148 + s * 124, 286], [148 + s * 90, 330], [148 + s * 60, 330]]), ghost(P.bone, 0.84), { round: 26, grain: 0.7, rim: 0 }); // the hip bones
  skinInside(c, TORSO, 0.8); skinLine(c, TORSO);
}));

// ---- a salt crystal: a small cube, lit from the top left ---------------------------------------------------------------------------------------
function cube(c, x0, y0, r) { x0 = Math.round(x0); y0 = Math.round(y0); r = Math.max(1, Math.round(r));
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { if (Math.max(Math.abs(x), Math.abs(y)) > r) { c.blend(x0 + x, y0 + y, INK, 0.55); continue; } const lip = r > 1 && (x === -r || y === -r), low = r > 1 && (x === r || y === r); c.set(x0 + x, y0 + y, SALT[lip ? 12 : low ? 3 : clamp(Math.round(8.4 - (x + y) * 0.9 + ((x + y) % 2 ? 0.4 : -0.4)), 2, 11)]); } if (r > 1) c.set(x0 - r + 1, y0 - r + 1, WHITE); }

// Where the filters sit: little knots of vessels, all through the outer layer.
const beadsOf = (way, h) => keep(`beads${way}${h}`, () => { const { mask, rays, hub, k } = bodyOf(way, h), { d } = relief(mask, 24), out = [], S = 8.4; let any = new Mask(FW, FH); for (const r of rays) any = any.or(r.mask.grow(3));
  for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const x = (i + (j % 2) / 2 + (noise(i, j, 51) - 0.5) * 0.35) * S, y = (j * 0.87 + (noise(i, j, 52) - 0.5) * 0.3) * S, X = Math.round(x), Y = Math.round(y), e = d[Y * FW + X]; if (!mask.has(X, Y) || e < 5.4 || any.has(X, Y) || Math.hypot((x - hub[0]) * 1.5, y - hub[1]) < 50 * k) continue; out.push({ x, y, turn: noise(i, j, 53) }); } return out; });

const crystalOf = (u, i) => clamp(u * 24 - 8 - i); // upgrades 9 to 16: one filter in both kidneys each
function still(c, way, h, u) {
  const { mask, hub, rays, k } = bodyOf(way, h), rim = relief(mask, 9), whole = relief(mask, 44), shift = (x, y) => clamp(h * 1.55 - 0.62 * soft(x, y, 24, 31 + way) + (h > 0 ? 0.06 : 0)) * (h > 0 ? 1 : 0);
  const mood = (healthy, v) => (v <= 0 ? [healthy, healthy, 0] : v < 0.4 ? [healthy, SORE, v / 0.4] : v < 0.72 ? [SORE, SCAR, (v - 0.4) / 0.32] : [SCAR, GONE, (v - 0.72) / 0.28]);
  mask.grow(1).minus(mask).each((x, y) => c.blend(x, y, CORTEX[0], 0.95));
  mask.each((x, y) => { // a rounded shell, then the flat cut with a fine grain that points to the middle
    const i = y * FW + x, e = rim.d[i], a = Math.atan2(y - hub[1], x - hub[0]), [p, q, w] = mood(CORTEX, shift(x, y)), cut = e >= 8.5;
    let v = cut ? 6.7 + (whole.lit[i] - 0.52) * 5 + Math.sin(a * 58 + soft(x, y, 7, 33) * 5) * 0.55 : 0.4 + rim.lit[i] * 11.6; if (e >= 7.4 && e < 8.6) v = 2.4; else if (e >= 8.6 && e < 9.8 && cut) v += 1.6;
    v += (soft(x, y, 6, 34) - 0.5) * 1.3; let color = mix(tone(p, v, x, y), tone(q, v, x, y), w); if (e < 2.2 && rim.lit[i] < 0.34) color = mix(color, C.rim, 0.45); c.set(x, y, color);
  });
  // Scars pull in from the edge like wedges.
  if (h > 0.35) for (let n = 0; n < 11; n++) { const a = (way < 0 ? 0.32 + n * 0.51 : 2.82 - n * 0.51) + noise(n, way + 3, 35) * 0.3, on = clamp((h - 0.35 - n * 0.035) / 0.3); if (!on || Math.cos(a) * -way > 0.75) continue; let r = 20; while (r < 120 && mask.has(Math.round(hub[0] + Math.cos(a) * r), Math.round(hub[1] + Math.sin(a) * r))) r++; const deep = (12 + 20 * noise(n, 5, 36)) * on; for (let q = 0; q < deep; q += 0.5) { const wide = 3.6 * (1 - q / deep) * on + 0.6; for (let o = -wide; o <= wide; o += 0.5) { const x = hub[0] + Math.cos(a) * (r - q) - Math.sin(a) * o + Math.sin(q / 4 + n) * 1.2, y = hub[1] + Math.sin(a) * (r - q) + Math.cos(a) * o; if (mask.has(Math.round(x), Math.round(y))) c.set(x, y, tone(SCAR, 9.6 - Math.abs(o) * 1.5 - (o > 0 ? 1.5 : 0) - clamp(h - 0.8) * 14, Math.round(x), Math.round(y))); } } }
  // The hollow in the middle, padded with fat.
  const hollow = B(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU, r = k + (noise(i, way + 5, 37) - 0.5) * 0.12; return [hub[0] + Math.cos(a) * r * 17, hub[1] + Math.sin(a) * r * 45]; })).and(mask);
  solid(c, hollow, between(between(FAT, tint(FAT, hex('#6a4a48'), 0.6), clamp(h * 1.3)), between(P.armor, P.titan, 0.2), clamp(u * 24 - 16) ), { round: 6, bias: -1.6, grain: 1.5, rim: 0, seed: 38 });
  // The filters' cones: striped, and pointing to the middle.
  rays.forEach((r, i) => { const cr = crystalOf(u, i), { lit, d } = relief(r.mask, 7), hurt = clamp(shift(...r.base.map(Math.round)) + (noise(i, way + 4, 39) - 0.5) * 0.3 * (h > 0 ? 1 : 0)), [p, q, w] = mood(PYRAMID, hurt);
    if (cr) r.mask.grow(3).minus(r.mask).each((x, y) => c.blend(x, y, cr > 0.5 ? P.titan[Math.round(9 - 5 * ((x - r.base[0]) + (y - r.base[1]) > 0 ? 1 : 0))] : INK, 0.9 * cr)); r.mask.grow(1).minus(r.mask).each((x, y) => c.blend(x, y, cr ? CRYSTAL[0] : p[0], 0.85));
    r.mask.each((x, y) => { const j = y * FW + x, a = Math.atan2(y - r.from[1], x - r.from[0]), rr = Math.hypot(x - r.from[0], y - r.from[1]), off = Math.atan2(Math.sin(a - r.a), Math.cos(a - r.a)), f = turn((off / r.half) * 3.2 + 0.5), s = (rr - r.r0) / (r.r1 - r.r0);
      let v = 1.4 + lit[j] * 8.6 + (f < 0.3 ? -2.3 : f > 0.72 ? 1.2 : 0) + s * 0.8 + (noise(Math.floor((off / r.half) * 9), y >> 2, 40) - 0.5) * 0.9; let color = mix(tone(p, v, x, y), tone(q, v, x, y), w);
      if (cr) { const g = turn(rr / 7.5), cell = 2.2 + lit[j] * 9 + (g < 0.16 ? -3.4 : g < 0.32 ? 2 : 0) + (f < 0.16 ? -2 : 0) + (d[j] < 2 ? 1.5 : 0); color = mix(color, tone(CRYSTAL, cell, x, y), cr); } c.set(x, y, color); }); });
  // Vessels between the cones, with an arch over each of them.
  const alive = 1 - clamp((h - 0.3) / 0.6), red = between(ghost(SCAR, 0.1), P.blood, alive), blue = between(ghost(GONE, 0.1), P.vein, alive);
  for (let i = 0; i < COUNT; i++) { const r = rays[i], n = rays[i + 1]; const seam = n ? r.a + Math.atan2(Math.sin(n.a - r.a), Math.cos(n.a - r.a)) / 2 : null, org = n ? [hub[0], (r.from[1] + n.from[1]) / 2] : hub, on = (q, o) => [org[0] + Math.cos(seam) * q - Math.sin(seam) * o, org[1] + Math.sin(seam) * q + Math.cos(seam) * o], out = n ? (r.r1 + n.r1) / 2 : 0, thick = 1.5 * (1 - 0.35 * clamp(h));
    if (n) { vessel(c, [on(9, 1.4), on(out * 0.6, 1.5), on(out + 2, 1)], thick, blue); vessel(c, [on(9, -1.4), on(out * 0.6, -1.3), on(out + 3, -1)], thick, red); }
    vessel(c, [r.on(r.r1 + 4, -r.half * 1.05), r.on(r.r1 + 6, -r.half * 0.5), r.on(r.r1 + 6.6, 0), r.on(r.r1 + 6, r.half * 0.5), r.on(r.r1 + 4, r.half * 1.05)], 1.05, red); }
  // The little filters. Healthy ones are red knots; hurt ones go out one by one; upgraded ones turn to gold.
  const golden = clamp(u * 8); for (const b of beadsOf(way, h)) { const dead = clamp((h * 1.25 - b.turn) * 4), gold = golden > b.turn ? 1 : 0; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const q = Math.hypot(x, y); if (q > 3.1) continue; const X = Math.round(b.x) + x, Y = Math.round(b.y) + y; if (!mask.has(X, Y)) continue; if (q > 2.3) { c.blend(X, Y, INK, 0.42); continue; } const v = 7.4 - (x + y) * 1.7 + ((x * 2 + y) % 3 === 0 ? -1.4 : 0); c.set(X, Y, mix(tone(gold ? P.gold : BEAD, v, X, Y), tone(h > 0.75 ? GONE : SCAR, v - 2.6, X, Y), dead)); } }
}

// The pale funnel that collects the water, with one cup for each cone.
const funnel = (way, h) => keep(`funnel${way}${h}`, () => { const { rays, hub, k } = bodyOf(way, h), node = (y) => [hub[0] + way * 1.5, hub[1] + y * k], nodes = [node(27), node(0), node(-27)], own = (i) => nodes[i < 3 ? 0 : i < 5 ? 1 : 2];
  const cups = rays.map((r, i) => T([r.on(r.r0 + 3, 0), r.on(r.r0 - 4, 0), own(i)], (s) => (s < 0.4 ? 5.6 - s * 7 : 2.8) * k)), stems = [0, 2].map((n) => T([nodes[n], [lerp(nodes[n][0], hub[0], 0.5) - way, lerp(nodes[n][1], hub[1], 0.55)], [hub[0] - way * 4, hub[1]]], (s) => (4.2 + s * 2.4) * k)), duct = [hub, ...URETER.slice(1).map((p) => at(way)(p))];
  return { cups, stems, nodes, own, duct, tube: T(duct, (s) => lerp(8.8, 3.8, clamp(s * 3.6) ** 0.8)) }; });

const SALTS = Array.from({ length: 60 }, (_, i) => ({ ray: i % COUNT, s: noise(i, 1, 61), o: (noise(i, 2, 61) - 0.5) * 1.3, r: 1 + noise(i, 3, 61) * 2.6, late: noise(i, 4, 61) }));
function salt(c, way, h) { const { rays } = bodyOf(way, h); SALTS.forEach((q, i) => { const on = clamp((h * 1.25 - q.late * 0.95) * 3); if (!on) return; const r = rays[q.ray], rr = lerp(r.r0 - 6, r.r1 + 8, (q.s + (way > 0 ? 0.31 : 0)) % 1), [x, y] = r.on(rr, r.half * q.o * (rr / r.r1)); cube(c, x, y, q.r * on * (0.75 + 0.45 * h)); if (i % 3 === 0) cube(c, x + 4, y + 3, q.r * 0.6 * on); }); }

const shellOf = (way) => keep(`shell${way}`, () => { const { mask, hub } = bodyOf(way, 0), ring = mask.grow(6).minus(mask.shrink(5)); return [0, 1, 2, 3].map((n) => slab(ring, (x, y) => { const a = turn(Math.atan2(y - hub[1], (x - hub[0]) * -way) / TAU), s = (a - 0.22) / 0.56 * 4; return s > n + 0.035 && s < n + 0.965; })); });

const TANK = B([[112, 276], [122, 260], [138, 254], [158, 254], [174, 260], [184, 276], [182, 296], [170, 312], [126, 312], [114, 296]]);
const FIXED = (h, u) => keep(`fixed${h}/${u}`, () => sheet((c) => {
  c.data.set(room().data); const L = u * 24, alive = 1 - clamp((h - 0.3) / 0.7) * 0.7, red = between(ghost(SCAR, 0.3), P.blood, alive), blue = between(ghost(GONE, 0.3), P.vein, alive);
  const tone1 = h > 0 ? hex('#e0301c') : mix(hex('#ff9a50'), P.cyan[7], clamp(L - 6)), strength = h > 0 ? 0.62 * Math.sin(clamp(h * 1.05) * Math.PI) : 0.34 + 0.3 * u;
  for (const way of SIDES) { const { mask } = bodyOf(way, h), out = relief(mask, 9) && keep(`out${way}${h}`, () => { const o = new Mask(FW, FH).map((i) => !mask.d[i]); return relief(o, 26).d; }); TORSO.minus(mask).each((x, y) => { const e = out[y * FW + x]; if (e < 26) { const near = (1 - e / 26) ** 1.5 * 7, band = Math.floor(near + ((x + y) % 2 ? 0.25 : -0.25)); if (band > 0) c.blend(x, y, tone1, (band / 7) * strength); } }); }
  vessel(c, [[154, 92], [134, 97], [106, 112], [88, 114]], 4.2, red); // the artery to the person's right kidney runs behind the vena cava
  for (const p of [CAVA2, CAVA]) vessel(c, p, 7.6, blue); for (const p of [AORTA2, AORTA]) vessel(c, p, 6.6, red);
  for (const way of SIDES) { const m = at(way), art = way < 0 ? [[154, 92], [134, 97], [106, 112], [88, 114]] : [[141, 99], [130, 102], [106, 112], [88, 114]], vein = way < 0 ? [[137, 114], [112, 118], [90, 123]] : [[159, 118], [140, 112], [112, 118], [90, 123]];
    solid(c, B([[56, 41], [66, 22], [81, 17], [97, 29], [104, 47], [88, 39], [72, 37]].map(([x, y]) => m([lerp(MID[0], x, size(h)) + (1 - size(h)) * 18, lerp(MID[1], y, size(h))]))), between(between(FAT, tint(FAT, hex('#5a4650'), 0.7), clamp(h * 1.2)), P.gold, clamp(L - 7)), { round: 9, grain: 1.2, seed: 42 }); // the little cap on top
    if (way > 0) vessel(c, art.map(m), 4.2, red); still(c, way, h, u); vessel(c, vein.map(way < 0 ? ([x, y]) => [x, y] : m), 5, blue); vessel(c, [art[2], art[3]].map(m), 3.4, red);
    const f = funnel(way, h), pale = between(between(PALE, SCAR, clamp(h * 1.2)), P.titan, clamp(L - 4) * 0.85); for (const q of f.cups) solid(c, q, pale, { round: 4, grain: 0.3, rim: 0 }); solid(c, join(f.tube, ...f.stems), pale, { round: 6, grain: 0.3, rim: 0.2 });
    salt(c, way, h);
    if (L > 5) { const p = track(f.duct.slice(1)); [0.12, 0.3, 0.48, 0.66, 0.84].forEach((s, n) => { if (L < 5 + n * 0.6) return; const [x, y, a] = p.at(s), nx = -Math.sin(a), ny = Math.cos(a), w = s < 0.2 ? 5.6 : 4.8; rod(c, [x - nx * w, y - ny * w], [x + nx * w, y + ny * w], 2.6, P.titan); }); }
    shellOf(way).forEach((q, n) => { if (L < 16.2 + n * 0.5) return; const pts = []; q.each((x, y) => pts.push([x, y])); const mid = pts[pts.length >> 1], ends = [pts[Math.floor(pts.length * 0.12)], mid, pts[Math.floor(pts.length * 0.88)]]; plate(c, q, { bevel: 3, engrave: 0, screws: ends, size: 2.2, seed: 20 + n }); });
  }
  // The bladder, where the clean water ends up.
  const glass = clamp(L - 21), wall = between(between(PALE, SCAR, h), P.titan, glass * 0.9); solid(c, TANK, wall, { round: 9, grain: 0.5 });
  if (L > 5) for (const x of [128, 168]) rod(c, [x - 7, 257], [x + 7, 257], 3, P.titan);
  if (glass) for (const s of SIDES) for (const y of [272, 288]) screw(c, 148 + s * 33, y, 2.4);
}));

const copy = (s) => { const c = new Canvas(FW, FH); c.data.set(s.data); return c; }, FLOWS = [[AORTA, 0], [CAVA, 1]].map(([p, v]) => [track(p), v]);
export function draw(level, { t = 0 } = {}) {
  const h = clamp(-level / 12), u = clamp(level / 24), L = u * 24, c = copy(FIXED(h, u)), alive = 1 - clamp((h - 0.35) / 0.65) * 0.9, water = h > 0 ? between(AMBER, MURK, clamp(h * 1.4)) : between(between(AMBER, CLEAR, clamp(L - 3)), P.cyan, clamp(L - 6));
  for (const [p, v] of FLOWS) flow(c, p, v ? 1 - t : t, { colors: v ? P.vein : P.blood, gap: 15, size: 2, k: 0.7 * alive, trips: 2 });
  for (const way of SIDES) {
    const { hub, rays, mask } = bodyOf(way, h), f = funnel(way, h), power = clamp(L - 19);
    const inner = keep(`inner${way}${h}`, () => { const m = join(f.tube, ...f.stems).shrink(2); const map = tubeMap(f.duct, 9); return { m, map }; });
    // Water that runs down the funnel. Salt slows it to a trickle.
    const p = keep(`duct${way}${h}`, () => track(f.duct)); inner.m.each((x, y) => { const s = Math.hypot(x - hub[0], y - hub[1]), v = 6.4 + 2.6 * wave(s / 24 - t * 2) - (h ? 2 * h : 0); c.blend(x, y, tone(water, v, x, y), 0.86 - 0.3 * h); });
    flow(c, p, t, { colors: water, gap: 17, size: 2, k: 0.95 * alive, trips: 3 });
    rays.forEach((r, i) => { const cr = crystalOf(u, i), k = Math.max(0.55 * alive * (h ? 1 - h : 1), cr); if (cr) halo(c, ...r.on(lerp(r.r0, r.r1, 0.6), 0), 19, P.cyan[9], (0.18 + 0.2 * wave(t + i / 8)) * cr); // drops that run down every cone
      for (let n = 0; n < 5; n++) { const s = turn(t + n / 5 + i * 0.37), off = r.half * 0.62 * (((n * 2) % 5) / 2 - 1), rr = lerp(r.r1, r.r0 - 8, s), [x, y] = r.on(rr, off * (rr / r.r1)); c.blend(x, y, cr ? WHITE : water[11], 0.85 * k); c.blend(x, y - 1, water[9], 0.5 * k); if (cr) { c.blend(x + 1, y, P.cyan[10], 0.6 * cr); c.blend(x - 1, y, P.cyan[10], 0.6 * cr); } } });
    const golden = clamp(L / 3); if (golden || h < 0.5) beadsOf(way, h).forEach((b, i) => { const lit = wave(t * 2 + b.turn * 5) ** 3; if (golden > b.turn) { halo(c, b.x, b.y, 5.5, P.gold[9], 0.2 + 0.3 * lit); c.blend(b.x - 1, b.y - 1, WHITE, 0.9 * lit); } else if (h * 1.25 < b.turn) c.blend(b.x - 1, b.y - 1, WHITE, 0.6 * lit); });
    if (h > 0.05) { const hot = 0.26 * Math.sin(clamp(h * 1.15) * Math.PI) * wave(t); mask.each((x, y) => { const e = soft(x, y, 24, 31 + way); if (e < 0.5) c.blend(x, y, hex('#ff5a2a'), hot * (0.5 - e) * 2); }); }
    if (L > 14) for (const [n, r] of rays.entries()) if (crystalOf(u, n) >= 1) energy(c, [r.on(r.r0 + 2, 0), f.own(n)], t + n / 8, { k: 0.8, pulses: 1 });
    if (L > 18) { if (power) halo(c, ...hub, 46, P.cyan[7], 0.42 * power); reactor(c, Math.round(hub[0]), Math.round(hub[1]), 17, power, t * 2 * -way); }
    if (L > 20) { const [gx, gy] = at(way)([25, 184]); gear(c, gx, gy, 12, 12, (way * t * TAU) / 12 * 2, { colors: P.copper }); gear(c, gx + way * -17, gy + 13, 8, 8, (-way * t * TAU) / 8 * 1.0 + 0.3, { colors: P.titan }); }
  }
  // The water in the bladder, with small waves.
  const fill = 268 + 14 * h - 4 * clamp(L - 21), inside = keep('tank', () => TANK.shrink(6)); inside.each((x, y) => { const top = fill + Math.sin((x / 34 + t) * TAU) * 1.4; if (y < top) { c.blend(x, y, INK, 0.8); return; } const v = 8.6 - (y - top) * 0.13 + Math.sin((x / 21 - t + y / 26) * TAU) * 1; c.set(x, y, y - top < 1.2 ? water[11] : tone(water, v - h * 2.4, x, y)); });
  if (h > 0.3) for (let n = 0; n < 16 * h; n++) cube(c, 124 + noise(n, 1, 71) * 48, 299 - noise(n, 2, 71) * 9 * h, 1 + noise(n, 3, 71) * 2.4 * h);
  for (let n = 0; n < 9; n++) { const s = turn(t + n / 9), x = 126 + noise(n, 4, 71) * 44, y = lerp(302, fill + 3, s); if (h < 0.4) { c.blend(x, y, WHITE, 0.7 * Math.sin(s * Math.PI)); if (L > 21) c.blend(x + 1, y, water[10], 0.6); } }
  if (L > 22) storm(c, clamp((L - 22) / 2), t);
  return c;
}

// The last upgrades: ribbons of clean water circle both kidneys.
const ray = (c, x, y, color, k) => { x = Math.round(x); y = Math.round(y); if (c.get(x, y) >= 0) c.blend(x, y, color, k); };
function storm(c, k, t) { for (const way of SIDES) { const { mask, hub } = bodyOf(way, 0); for (let n = 0; n < 5; n++) { const line = keep(`ribbon${way}${n}`, () => track([...EDGE, EDGE[0]].map(([x, y]) => at(way)([MID[0] + (x - MID[0]) * (1.2 + n * 0.055), MID[1] + (y - MID[1]) * (1.13 + n * 0.035)])))), long = 0.2 + 0.06 * n, m = Math.ceil(line.len * long); for (let g = 0; g < 2; g++) for (let q = 0; q < m; q++) { const s = turn(way * -t + g / 2 + n * 0.23 + (way * q / m) * long), [x, y] = line.at(s), a = k * (1 - q / m) * 0.9, bob = Math.sin(s * TAU * 3) * 2; if (mask.has(Math.round(x), Math.round(y + bob))) continue; ray(c, x, y + bob, q < 5 ? WHITE : P.cyan[10], a); ray(c, x, y + bob + 1, P.cyan[8], a * 0.7); ray(c, x + way, y + bob - 1, P.cyan[7], a * 0.35); } } void hub; } }
