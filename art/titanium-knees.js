// Titanium knee: a spring joint. A big flat spiral spring is wound around a power core in the middle of the joint.
// One end is an arm clamped along the thigh bone, the other an arm clamped along the shin bone, so the knee still bends.
import { Canvas, curve, limb, line, mix } from './pixel.js';
import { W, H, C, B, L, O, fan, band, bone, skinFill, skinEdge, layer } from './tissue.js';
import { put, poly, glowLine, halo, tint, bolt, once } from './kit.js';
import { plate, carbon, reactor, slab, slice, cable, anchor, wave, outside } from './metal.js';
import { shapes as S } from './knees.js';

const TURN = Math.PI * 2, skin = S.skin();
const HUB = [75, 70], WIDE = 25, NARROW = 12.5; // the spring: its middle, outer and inner radius

// ---- bones, cables and carbon fiber -------------------------------------------------

const cover = (c, m, bolts) => { m.each((x, y) => c.set(x, y, C.titan[1])); plate(c, m.shrink(1), bolts, 6); }; // no bone peeks out at the corners
function bones(c, n) {
  const clear = S.WINDOW.shrink(1), clearest = clear.shrink(1);
  const lining = (m, keep) => { m.edge().each((x, y) => { if (keep(x, y)) c.set(x, y, C.cartilage[2]); }); m.grow(1).minus(m).each((x, y) => { if (keep(x, y)) c.set(x, y, C.cartilage[4]); }); };
  bone(c, S.FEMUR, 8);
  for (const [y0, y1, at, bolts] of [[36, 99, 5, [[57, 50], [54, 66], [92, 52], [95, 66]]], [15, 36, 7, [[60, 20], [69, 31]]], [-20, 15, 8, [[56, 3], [66, 10]]]]) if (n >= at) cover(c, slice(S.FEMUR, y0, y1), bolts);
  S.WINDOW.each((x, y) => c.blend(x, y, C.flesh, clearest.has(x, y) ? 0.8 : clear.has(x, y) ? 0.62 : (x + y) % 2 ? 0.45 : 0.15));
  if (n >= 6) { put(c, S.WINDOW.grow(2).and(S.FEMUR).minus(clear), C.armor, 2); for (const p of [[62, 71], [66, 57], [76, 50], [88, 54], [92, 66]]) bolt(c, ...p); }
  bone(c, S.TIBIA, 7);
  if (n >= 2) cover(c, slice(S.TIBIA, 90, 131), [[57, 99], [90, 99], [66, 124], [88, 117]]);
  if (n >= 3) cover(c, slice(S.TIBIA, 131, 200), [[62, 136], [68, 145]]);
  lining(S.FEMUR, (x, y) => y > 47 && (y > 66 || x > 80));
  S.TIBIA.edge().each((x, y) => { if (y < 97) c.set(x, y, C.cartilage[2]); }); S.TIBIA.grow(1).minus(S.TIBIA).each((x, y) => { if (y < 96) c.set(x, y, C.cartilage[4]); });
}
function base(c, n) {
  const rope = (def, at, seed) => { if (n >= at) cable(c, def); else band(c, def, 3, seed); }, pull = (def, at, seed) => { if (n >= at) carbon(c, def, seed); else fan(c, def, 3, seed); };
  skinFill(c, skin);
  pull(S.CALF, 13, 1); pull(S.QUAD, 9, 2);
  const own = new Canvas(W, H); bones(own, n); c.draw(own, 0, 0);
  put(c, S.MENISCUS, n >= 22 ? C.cyan : C.cartilage, 4);
  rope(S.BACK_CROSS, 15, 3); rope(S.FRONT_CROSS, 15, 2);
  bone(c, S.FIBULA, 5); if (n >= 4) plate(c, S.FIBULA, [[50, 105], [46, 118], [40, 138]], 5);
  pull(S.HAMSTRING, 11, 4); rope(S.OUTER, 14, 1);
  if (n >= 12) anchor(c, 47.5, 104, 84, 8, 5);
  // Kneecap, its pale blue back and the tendon below it.
  bone(c, S.CAP, 6); S.CAP.edge().each((x, y) => { if (x < 107 && Math.abs(y - 60) < 9) { c.set(x, y, C.cartilage[3]); c.set(x - 1, y, mix(C.cartilage[3], C.bone[0], 0.35)); } });
  if (n >= 1) plate(c, S.CAP.shrink(1), [[107, 51], [112, 58], [108, 67]], 6);
  rope(S.CORD, 16, 5);
  if (n >= 10) anchor(c, 105, 42, 24, 9, 5);
  skinEdge(c, skin);
}

// ---- the spring ----------------------------------------------------------------------

// Two strips of metal wound into each other. Each one starts at the hub and leaves at the edge as an arm.
const STRIPS = [
  { leaves: 190, arm: [[50.5, 65], [54, 49], [59.5, 34], [61.5, 12]], locks: [0.62, 0.97] },
  { leaves: 25, arm: [[98, 81], [90, 98], [80, 118], [69.5, 139]], locks: [0.7, 0.97] },
].map((s) => ({ ...s, leaves: (s.leaves / 360) * TURN }));
const turned = (wound) => (1.22 + 0.42 * wound) * TURN; // how far each strip runs around the hub
// wound 0..1 = how tight, strips = how many are fitted, light(f) = 0..1 at f along the strip, from the hub (0) to the edge (1)
function spring(c, wound, strips, light, charge = 0) {
  const long = turned(wound), bend = 1 - 0.2 * wound, half = 2 - 0.62 * wound, [x0, y0] = HUB;
  for (let y = y0 - 29; y < y0 + 29; y++) for (let x = x0 - 29; x < x0 + 29; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (r > WIDE + 4 || r < NARROW - 1) continue;
    let near = 99, rim = 0, along = 0;
    for (let k = 0; k < strips; k++) for (let back = (((STRIPS[k].leaves - a) % TURN) + TURN) % TURN; back <= long; back += TURN) {
      const s = back / long, at = WIDE - (WIDE - NARROW) * s ** bend; rim = Math.max(rim, at);
      if (Math.abs(r - at) < Math.abs(near)) { near = r - at; along = 1 - s; }
    }
    if (Math.abs(near) > half) { if (Math.abs(near) < half + 0.9) c.set(x, y, C.titan[0]); else if (r < rim) c.set(x, y, mix(Math.abs(near) > half + 2.6 ? C.armor[1] : C.carbon[0], C.cyan[1], Math.min(0.85, charge * (1.1 - (r - NARROW) / 16)))); continue; }
    const v = near / half, shine = Math.cos(2 * (a + 2.3)), tone = Math.sqrt(1 - v * v) * 0.5 - ((dx / r) * 0.55 + (dy / r) * 0.7) * v * 0.7 + shine * 0.3 + 0.14, glow = light(along);
    const own = C.titan[tone > 0.85 ? 4 : tone > 0.45 ? 3 : tone > 0.12 ? 2 : 1];
    c.set(x, y, glow > 0 ? mix(own, C.cyan[Math.abs(v) < 0.45 ? 4 : Math.abs(v) < 0.8 ? 3 : 2], glow) : own);
  }
  for (const s of STRIPS.slice(0, strips)) { const a = s.leaves - long, at = (r) => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r]; put(c, L(at(10), at(12.5), 1.9), C.titan, 2); } // the hub grips the strips here, so you can see it turn
}

const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const shadow = (c, mask) => mask.each((x, y) => { if (c.get(x + 2, y + 2) >= 0 && !mask.has(x + 2, y + 2)) c.blend(x + 2, y + 2, C.titan[0], 0.6); }); // lifts a part off the bone behind it
function arm(c, { arm: p, locks }, light, cuffed) {
  const body = L(p[0], p[1], 2, 4.6), middle = curve(p, false, 14).slice(10), last = middle.length - 1;
  for (let i = 0; i < last; i += 3) limb(W, H, middle[i], middle[Math.min(last, i + 3)], 4.8, 4.8, body);
  shadow(c, body); put(c, body, C.titan, 5);
  const groove = (i, k) => { const glow = light(1 + (i / last) * 0.6); return glow > 0.7 ? C.cyan[2 + 2 * k] : glow > 0.35 ? C.cyan[1 + 2 * k] : glow > 0.05 ? C.cyan[k] : C.armor[1]; };
  middle.forEach((q, i) => O(...q, 1.7).each((x, y) => c.set(x, y, groove(i, 0)))); // a dark groove that the light runs through
  for (let i = 0; i < last; i++) line(...middle[i], ...middle[i + 1], (x, y) => c.set(x, y, groove(i, 1)));
  for (const f of cuffed ? locks : locks.slice(1)) { // brackets that bolt the arm down
    const i = Math.round(f * last), [x, y] = middle[i], d = near(middle[i], middle[i - 4]), ux = (x - middle[i - 4][0]) / d, uy = (y - middle[i - 4][1]) / d, at = (a, o) => [x + ux * a - uy * o, y + uy * a + ux * o];
    const plateShape = poly([at(-3, -9), at(3, -9), at(4, -7), at(4, 7), at(3, 9), at(-3, 9), at(-4, 7), at(-4, -7)]);
    shadow(c, plateShape); put(c, plateShape, C.titan, 3); for (const o of [-6.5, 6]) bolt(c, ...at(0, o).map(Math.round));
  }
}

// ---- armor ----------------------------------------------------------------------------

// A cuff around the leg from x0 to x1. mid = its height at x = 60, lean = how it follows the tilt of the leg, tall = half its height.
//   inner = the side of the joint: 1 below, -1 above
function cuff(c, { x0, x1, mid, lean, tall, inner, seams }, lit) {
  const off = (x, y) => (y - (mid + (x - 60) * lean + 4 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI))) * inner, part = (a, b, u0 = 0, u1 = 1) => slab(skin.grow(3), (x, y) => { const d = off(x, y), u = (x - x0) / (x1 - x0); return d >= a && d < b && u >= u0 && u <= u1; });
  let from = -1; for (const to of [...seams, 2]) { put(c, part(-tall, tall, from + 0.012, to - 0.012), C.armor, 5); from = to; }
  part(-tall, tall).each((x, y) => { const side = Math.abs((x - x0) / (x1 - x0) - 0.42) * 2 - 0.62; if (side > 0) c.blend(x, y, C.armor[0], Math.min(0.55, (Math.round(side * 6) / 6) * 1.2)); }); // darker where it curves away
  put(c, part(tall - 3.5, tall + 0.5), C.titan, 2.4);
  if (lit) part(-1.5, 0.5, seams.at(-1) + 0.07, 0.93).each((x, y) => c.set(x, y, off(x, y) < -0.5 ? C.cyan[3] : C.cyan[2]));
}
const CUFFS = [{ x0: 13, x1: 112, mid: 16, lean: -0.13, tall: 11, inner: 1, seams: [0.3, 0.68] }, { x0: 8, x1: 90, mid: 131, lean: 0.17, tall: 10, inner: -1, seams: [0.4] }];
// The kneecap guard floats in front of the knee in three pieces, so it never blocks the joint.
const GUARD = [
  { go: [1, -1], shape: B([[105, 29], [114, 27], [123, 36], [127, 48], [119, 50], [113, 40]]), colors: C.armor, bolts: [[114, 33]] },
  { go: [1, 1], shape: B([[119, 72], [128, 71], [125, 84], [117, 95], [107, 97], [114, 85]]), colors: C.armor, bolts: [[116, 89]] },
  { go: [2, 0], shape: B([[114, 41], [125, 40], [132, 50], [134, 61], [131, 73], [123, 82], [114, 81], [118.5, 70], [120, 60], [118, 50]]), colors: C.titan, bolts: [[121, 45], [120, 76]] },
];

export default function knees(c, step, t) {
  const n = step - 24, go = n >= 24, wound = go ? wave(t) : 0;
  const light = n < 23 ? () => 0 : (f) => Math.max(go ? 0.12 : 0, (go ? 1 : 0.75) * Math.min(1, Math.max(0, 1.5 - Math.abs((((f * 1.25 - t) % 1) + 1) % 1 - 0.5) * 6)));
  c.data.set(once(`titanium-knees-${n}`, (k) => { base(k, n); if (n >= 20) for (const s of CUFFS) cuff(k, s, n >= 23); }).data);
  if (n < 17) return;
  const strips = STRIPS.slice(0, n >= 19 ? 2 : n >= 18 ? 1 : 0);
  if (go) for (let y = 0; y < H; y++) for (let x = 112; x < W; x++) { // short arcs of power roll forward from the knee
    const dx = x - HUB[0], dy = y - HUB[1], r = Math.hypot(dx, dy), a = Math.abs(Math.atan2(dy, dx)), f = (r - 56) / 16; if (f < 0 || f > 0.94 || !outside(skin, x, y)) continue;
    const w = (((f * 2 - t) % 1) + 1) % 1, thick = 0.42 * (1 - (a / 0.72) ** 2), k = Math.sin(f * Math.PI); if (w < thick) tint(c, x, y, k < 0.45 ? C.cyan[1] : w > thick * 0.3 && w < thick * 0.7 && k > 0.8 ? C.cyan[4] : k > 0.7 ? C.cyan[3] : C.cyan[2], k < 0.25 ? 0.5 : 0.95);
  }
  if (n >= 22) for (const p of [[51, 84], [100, 85]]) halo(c, ...p, 9, C.cyan[2], 0.5); // glowing gel at both ends of the cushion
  for (const s of strips) arm(c, s, light, n >= 20);
  put(c, O(...HUB, 15.5).and(S.FEMUR), C.armor, 4); // its mount sits on the thigh bone only
  if (go) halo(c, ...HUB, 34, C.cyan[2], 0.12 + 0.28 * wound);
  reactor(c, ...HUB, 11, go ? 1.6 : n >= 22 ? 1 : 0, t);
  if (strips.length) shadow(c, O(...HUB, 26));
  if (strips.length) spring(c, wound, strips.length, light, n < 22 ? 0 : 0.6 + 0.5 * wound); // the core shines out between the turns
  if (n < 21) return;
  const main = GUARD[2].shape;
  if (n >= 23) main.grow(3).minus(main.grow(1)).minus(S.CAP.grow(1)).each((x, y) => { if (x < 121) tint(c, x + Math.round(wound), y, C.cyan[2], 0.75); }); // the glow that keeps the guard floating
  GUARD.forEach((g, i) => c.draw(layer(`titanium-knees-guard-${i}`, (k) => { put(k, g.shape, g.colors, 5); for (const p of g.bolts) bolt(k, ...p); }), Math.round(g.go[0] * wound), Math.round(g.go[1] * wound)));
  if (n >= 23) { const push = Math.round(2 * wound); glowLine(c, curve([[126 + push, 50], [128 + push, 61], [125 + push, 73]], false, 6)); }
}
