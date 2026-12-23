// More titanium upgrades, drawn the same way as in titanium.js: steps 25 to 48 of the neck, lower back, quads and hamstrings.
//   more[section](canvas, step, { t })   t = 0 to 1 through a loop of idle movement
// These four are put together again from their parts, because much of their metal lies underneath the muscles.
import { Canvas, line, path, curve, mix, noise } from './pixel.js';
import { W, H, C, B, L, O, join, fan, band, bone, muscle, skinFill, skinEdge, layer } from './tissue.js';
import { M, poly, put, ring, tubeAlong, glowLine, halo, tint, bolt, sparkle, once } from './kit.js';
import { CARBON, plate, carbon, reactor, flame, shock } from './metal.js';
import { shapes as neckShapes } from './neck.js';
import { shapes as spineShapes } from './lowerBack.js';
import { shapes as quadShapes } from './quads.js';
import { shapes as hamShapes } from './hamstrings.js';

// ---- shared ------------------------------------------------------------------

const metal = (c, mask, round) => put(c, mask, C.titan, round);
const slab = (mask, keep) => mask.map((i) => mask.d[i] && keep(i % W, (i / W) | 0)); // the part of a shape that passes a test
// Carbon fiber for a muscle that is a plain shape instead of a fan.
function weave(c, mask, angle) {
  muscle(c, mask, { angle, colors: CARBON, round: 6 });
  mask.shrink(1).each((x, y) => { if ((Math.floor(x / 2) + Math.floor(y / 2)) % 2) c.blend(x, y, CARBON[0], 0.28); });
}
const cable = (c, { from, to, r }) => { put(c, L(from, to, r), C.carbon, r); line(...from, ...to, (x, y) => { if ((x + y) % 4 < 2) c.set(x, y, C.carbon[4]); }); for (const p of [from, to]) put(c, O(p[0], p[1], r + 0.8), C.titan, 3); };
// A bolted plate where a muscle holds on to the bone. turn = its tilt in degrees.
function anchor(c, x, y, turn = 0, w = 7.5, h = 5) {
  const a = (turn * Math.PI) / 180, at = (i, j) => [x + i * Math.cos(a) - j * Math.sin(a), y + i * Math.sin(a) + j * Math.cos(a)];
  put(c, B([at(-w + 1, -h), at(w - 1, -h), at(w, 0), at(w - 1, h), at(1 - w, h), at(-w, 0)]), C.titan, 3.5);
  for (const i of [-w * 0.55, w * 0.5]) { const [px, py] = at(i, 0); bolt(c, Math.round(px), Math.round(py)); }
}
// Draws a muscle on its own sheet and lets the bones in `under` shine through it. Metal shines more than bone, as it does on a real X-ray.
function over(c, under, see, drawIt) {
  const own = new Canvas(W, H); drawIt(own);
  own.data.forEach((v, i) => { if (v < 0) return; const b = under.data[i]; c.data[i] = b < 0 ? v : mix(v, b, C.titan.includes(b) ? Math.min(0.62, see * 1.8) : see); });
}
const wave = (t) => (1 - Math.cos(t * Math.PI * 2)) / 2; // 0 to 1 and back, smoothly
const outside = (skin, x, y) => !skin.has(x, y);

// ---- neck: shock absorbers ------------------------------------------------------

function neckBase(c, n) {
  const S = neckShapes, { FRONT, BACK, STRAP, NAPE } = S.muscles, skin = S.skin();
  skinFill(c, skin);
  if (n >= 9) carbon(c, BACK, 3); else fan(c, BACK, 3, 3);
  if (n >= 13) carbon(c, FRONT, 1); else fan(c, FRONT, 3, 1);
  // 2-6: the vertebrae, two at a time from the bottom up. The cushions between them stay soft.
  for (let i = 1; i + 1 < S.count; i++) S.disc(c, i, n >= 20 ? C.cyan : C.cartilage);
  for (let i = 0; i < S.count; i++) { const on = n >= 2 + Math.floor((S.count - 1 - i) / 2); S.vertebra(c, i, on ? C.titan : C.bone); if (on && i > 1) { const [x, y] = S.on(i, 0, -0.5); bolt(c, Math.round(x), Math.round(y)); } }
  if (n >= 11) carbon(c, NAPE, 8); else fan(c, NAPE, 3, 8);
  S.skull(c);
  if (n >= 7) plate(c, slab(S.SKULL.shrink(2), (x, y) => y > 3 + (x - 20) * 0.16 && x < 74), [[31, 9], [46, 15], [61, 19]], 5);
  if (n >= 8) { metal(c, slab(S.JAW.shrink(2), (x, y) => x < 98 || y > 24), 4); for (const [x, y] of [[89, 6], [92, 29], [110, 32], [126, 33]]) bolt(c, x, y); }
  put(c, S.COLLARBONE, n >= 1 ? C.titan : C.bone, 4); if (n >= 1) for (const [x, y] of [[100, 130], [82, 136]]) bolt(c, x, y);
  S.seeThrough(c, 0.88, (k) => { if (n >= 15) carbon(k, STRAP, 5); else fan(k, STRAP, 3, 5); });
  // 10, 12, 14, 16: a clamp where each muscle holds on.
  if (n >= 10) anchor(c, 46, 30, 8); if (n >= 12) anchor(c, 31, 26, 80, 7, 4.6); if (n >= 14) anchor(c, 91, 48, 76, 7.5, 4.6); if (n >= 16) anchor(c, 101, 122, 72, 8, 5);
  skinEdge(c, skin);
}
function neck(c, step, t) {
  const n = step - 24, skin = neckShapes.skin();
  c.data.set(once(`titanium-neck-${n}`, (k) => neckBase(k, n)).data);
  if (n < 17) return;
  const hit = n >= 24 ? wave(t) : 0;
  if (n >= 24) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // the blow, spreading out and fading
    const d = Math.hypot(x - 62, (y - 78) * 0.92), w = ((d / 18 - t) % 1 + 1) % 1; if (d < 40 || d > 98) continue;
    if (w < 0.24) tint(c, x, y, w > 0.13 ? C.cyan[3] : C.cyan[2], (outside(skin, x, y) ? 0.95 : 0.2) * (1 - (d - 40) / 66));
  }
  if (n >= 20) for (let i = 1; i < 9; i++) { const [x, y] = neckShapes.on(i, 1, 6), k = n >= 24 ? 0.35 + 0.65 * Math.max(0, 1 - Math.abs(((i / 9 - t) % 1 + 1) % 1 - 0.5) * 3) : 0.4; halo(c, x, y, 9, C.cyan[2], k * 0.8); }
  if (n >= 21) { // armor along the back of the neck, in pieces so that it can bend
    const shell = skin.grow(3).minus(skin.shrink(8));
    for (const [y0, y1] of [[28, 46], [49, 67], [70, 88], [91, 111]]) { const m = slab(shell, (x, y) => y >= y0 + x * 0.12 && y < y1 + x * 0.12 && x < 44); put(c, m, C.armor, 5); if (n >= 23) skin.shrink(2).edge().and(m.shrink(2)).each((x, y) => { c.set(x, y, C.cyan[3]); c.blend(x + 1, y, C.cyan[2], 0.6); }); else bolt(c, 23 + (y0 > 80 ? -5 : y0 > 60 ? 2 : y0 > 40 ? 5 : 2), (y0 + y1) / 2 + 2); }
  }
  put(c, B([[14, 122], [30, 116], [46, 118], [58, 126], [56, 136], [40, 134], [30, 142], [14, 142]]), C.armor, 5); for (const [x, y] of [[49, 125], [50, 131]]) bolt(c, x, y);
  if (n >= 19) shock(c, [91, 42], [88, 133], { r: 3.2, coils: 9, squeeze: hit, lit: n >= 23, body: C.armor });
  if (n >= 18) shock(c, [48, 21], [40, 126], { r: 5, coils: 9, squeeze: hit, lit: n >= 23 });
  reactor(c, 24, 130, n >= 22 ? 13 : 11, n >= 24 ? 1.6 : n >= 22 ? 1 : 0, t);
}

// ---- lower back: an armored spine --------------------------------------------------

const FAR_METAL = C.titan.map((v) => mix(v, C.flesh, 0.42)); // the far side of the pelvis lies deeper, so it is dimmer
function fin(c, i, open, lit) { // a plate on the tip of a spike. Separate plates, so the back still bends
  const [x, y] = spineShapes.tip(i, 6, 1), a = open ? -0.5 : -0.95, len = open ? 37 : 27, tip = [x - Math.cos(a) * len, y + Math.sin(a) * len], nx = Math.sin(a), ny = Math.cos(a);
  const at = (f, o) => [x + (tip[0] - x) * f + nx * o, y + (tip[1] - y) * f + ny * o];
  put(c, poly([at(0, -6), at(0.45, -7.5), at(1, 0), at(0.55, 5.5), at(0.2, 9), at(0, 8)]), C.armor, 5);
  put(c, poly([at(0, -4), at(0.4, -4.5), at(0.72, 0), at(0.35, 4), at(0, 5)]), C.titan, 3);
  if (lit) glowLine(c, [at(0.1, 0.5), at(0.97, 0)]);
  bolt(c, Math.round(x - 1), Math.round(y));
}
function backBase(c, n) {
  const S = spineShapes, { LONG_UPPER, LONG_LOWER, PSOAS } = S.muscles, skin = S.skin();
  skinFill(c, skin); S.behind(c);
  if (n >= 8) { put(c, S.wing.shrink(3), FAR_METAL, 6); for (const [x, y] of [[96, 104], [120, 112], [100, 138], [84, 146]]) { c.set(x, y, FAR_METAL[0]); c.set(x - 1, y - 1, FAR_METAL[4]); } }
  if (n >= 14) carbon(c, PSOAS, 4); else fan(c, PSOAS, 3, 4);
  if (n >= 11) carbon(c, LONG_LOWER, 2); else fan(c, LONG_LOWER, 3, 2);
  if (n >= 9) carbon(c, LONG_UPPER, 1); else fan(c, LONG_UPPER, 3, 1);
  for (let i = 1; i < 6; i++) if (n >= 13) cable(c, { ...S.tie(i), r: 1.8 }); else band(c, S.tie(i), 3, i);
  // 1-8: the base of the spine, then one bone at a time from the bottom up.
  if (n >= 1) { bone(c, S.sacrum, 7); plate(c, S.sacrum.shrink(2), [[68, 128], [53, 143]], 6); } else bone(c, S.sacrum, 7);
  const on = (i) => n >= 8 - Math.max(1, i);
  S.SPINE.forEach((v, i) => c.draw(layer(`titanium-arch-${i}-${on(i)}`, (k) => S.paintArch(k, v, on(i) ? metal : bone)), 0, -S.SAG));
  S.SPINE.forEach((v, i) => S.disc(c, i, n >= 22 ? C.cyan : C.cartilage));
  S.SPINE.forEach((v, i) => { c.draw(layer(`titanium-block-${i}-${on(i)}`, (k) => S.paintBlock(k, v, on(i) ? metal : bone)), 0, -S.SAG); if (on(i)) for (const x of [-8, 7]) { const [a, b] = S.on(i, x, 0); bolt(c, Math.round(a), Math.round(b)); } });
  if (n >= 16) cable(c, { ...S.LINK, r: 2.4 }); else band(c, S.LINK, 3, 5);
  if (n >= 10) anchor(c, 22, 100, 97, 9, 4.6); if (n >= 12) anchor(c, 35, 128, 96, 9, 6); if (n >= 15) anchor(c, 95, 20, 76, 8, 5.4);
  skinEdge(c, skin);
}
function lowerBack(c, step, t) {
  const n = step - 24, S = spineShapes;
  c.data.set(once(`titanium-lowerBack-${n}`, (k) => backBase(k, n)).data);
  if (n < 17) return;
  const beat = (i) => (n >= 24 ? Math.max(0, 1 - Math.abs((((6 - i) / 7 - t) % 1 + 1.5) % 1 - 0.5) * 4) : 0.25); // light climbs from the base to the top
  if (n >= 21) { const p = [0, 1, 2, 3, 4, 5, 6].map((i) => S.on(i, 17, 0)); tubeAlong(c, [...p, [80, 126]], 2, C.carbon); if (n >= 23) glowLine(c, curve([...p, [80, 126]], false, 6)); for (const [x, y] of p) put(c, L([x - 4, y], [x + 1, y], 1.8), C.titan, 2); }
  if (n >= 22) for (let i = 0; i < 7; i++) { const [x, y] = S.on(i, 0, 11); halo(c, x, y, 11 + 5 * beat(i), C.cyan[2], 0.22 + 0.4 * beat(i)); S.disc(c, i, C.cyan); }
  for (const [k, list] of [[20, [1, 2]], [19, [3, 4]], [18, [5, 6]]]) if (n >= k) for (const i of list) fin(c, i, n >= 24, n >= 23);
  if (n >= 24) for (let i = 1; i < 7; i++) { const [x, y] = S.tip(i, 6, 1), p = [x - Math.cos(0.5) * 36, y - Math.sin(0.5) * 36]; halo(c, ...p, 5 + 6 * beat(i), C.cyan[3], 0.35 + 0.5 * beat(i)); sparkle(c, Math.round(p[0]), Math.round(p[1]), 0xffffff, beat(i) > 0.4 ? 3 : 1); }
  reactor(c, 60, 134, n >= 23 ? 13 : 11.5, n >= 24 ? 1.6 : n >= 23 ? 1 : 0, t);
}

// ---- quads: turbo pistons ----------------------------------------------------------

// The smooth pale blue lining where two bones meet, until metal covers it.
const cartilage = (c, top, low, y0, y1) => { top.edge().each((x, y) => { if (y > y0) c.set(x, y, C.cartilage[3]); }); low.edge().each((x, y) => { if (y < y1) c.set(x, y, C.cartilage[2]); }); };
const slice = (mask, y0, y1, x0 = -99, x1 = 999) => slab(mask, (x, y) => y >= y0 && y < y1 && x >= x0 && x < x1);
function quadBase(c, n) {
  const S = quadShapes, skin = S.skin(), F = S.FEMUR;
  skinFill(c, skin);
  if (n >= 15) weave(c, S.INSIDE, 62); else muscle(c, S.INSIDE, { angle: 62, round: 7 });
  const bones = new Canvas(W, H);
  bone(bones, S.SHIN, 7); bone(bones, F, 7); cartilage(bones, F, S.SHIN, 124, 146);
  for (const [m, at, bolts] of [[S.SHIN, 2, [[58, 148], [90, 148]]], [slice(F, 87, 150, 0, 74), 3, [[56, 116]]], [slice(F, 87, 150, 74), 4, [[91, 116]]], [slice(F, 62, 87), 5, [[70, 74]]], [slice(F, 38, 62), 6, [[68, 48]]], [slice(F, 14, 38), 7, [[65, 24]]], [slice(F, -9, 14), 8, [[63, 4]]]]) if (n >= at) plate(bones, m.shrink(1), bolts, 6);
  c.draw(bones, 0, 0);
  if (n >= 9) carbon(c, S.OUTER, 2); else fan(c, S.OUTER, 3, 2);
  if (n >= 11) carbon(c, S.INNER, 3); else fan(c, S.INNER, 3, 3);
  over(c, bones, 0.34, (k) => { if (n >= 13) carbon(k, S.LONG, 1); else fan(k, S.LONG, 3, 1); });
  if (n >= 14) carbon(c, S.TAILOR, 8); else fan(c, S.TAILOR, 3, 8);
  bone(c, S.KNEECAP, 7); if (n >= 1) plate(c, S.KNEECAP.shrink(1), [[73, 107], [68, 116], [79, 116]], 6);
  if (n >= 10) anchor(c, 54, 102, 48, 8, 5); if (n >= 12) anchor(c, 92, 107, -42, 8, 5);
  if (n >= 16) cable(c, { from: [73.5, 126], to: [74.5, 148], r: 3.6 }); else band(c, S.CORD, 3, 4);
  skinEdge(c, skin);
}
function piston(c, a, b, drive, lit) { // drive 0..1: how far the rod is pushed out
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], end = len * (0.6 - 0.12 * drive);
  put(c, L(at(end - 6), at(len - 3), 3.4), M.chrome, 4);
  put(c, L(at(2), at(end - 8), 9), C.titan, 9);
  put(c, L(at(8), at(end - 14), 5.4), C.armor, 5);
  for (const s of [2, end - 7]) { put(c, L(at(s, -8), at(s, 8), 2.4), C.titan, 3); for (const o of [-7, 6]) { const [x, y] = at(s, o); bolt(c, Math.round(x), Math.round(y)); } }
  if (lit) glowLine(c, [at(11), at(end - 16)]); else line(...at(11), ...at(end - 16), (x, y) => c.set(x, y, C.armor[0]));
  put(c, L(at(len - 9, -3), at(len - 9, 3), 2), C.titan, 2); put(c, O(...at(len), 6), C.titan, 4); put(c, O(...at(len), 2.6), C.carbon, 2);
}
function jet(c, x, y, a, wide, long, t) { // a flame in any direction
  const ux = Math.cos(a), uy = Math.sin(a);
  for (let py = Math.floor(y - long); py < y + long; py++) for (let px = Math.floor(x - long); px < x + long; px++) {
    const dx = px + 0.5 - x, dy = py + 0.5 - y, f = (dx * ux + dy * uy) / long; if (f < 0 || f > 1) continue;
    const d = Math.abs(dy * ux - dx * uy) / (wide * (1 - f) ** 0.7 * (0.85 + 0.15 * Math.sin(f * long * 1.7 + t * 12.6)) || 1);
    if (d <= 1) c.set(px, py, C.cyan[d < 0.4 && f < 0.6 ? 4 : d < 0.7 && f < 0.8 ? 3 : 2]);
  }
}
function turbo(c, x, y, r, power, t) { // a snail-shaped housing around a fan
  if (power) halo(c, x, y, r * 1.75, C.cyan[2], 0.25 + 0.2 * power);
  put(c, B([[x + r * 0.2, y - r], [x + r * 1.5, y - r * 1.12], [x + r * 1.55, y - r * 0.42], [x + r * 1.02, y - r * 0.2], [x + r, y + r * 0.4], [x + r * 0.35, y + r], [x - r * 0.5, y + r * 0.92], [x - r, y + r * 0.2], [x - r * 0.8, y - r * 0.6]]), C.titan, 6);
  put(c, O(x, y, r * 0.7), C.armor, 3); O(x, y, r * 0.58).each((px, py) => c.set(px, py, C.carbon[0]));
  for (let k = 0; k < 9; k++) { const a = (k / 9 + t) * Math.PI * 2, q = a + 0.55; line(x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16, x + Math.cos(q) * r * 0.52, y + Math.sin(q) * r * 0.52, (px, py) => c.set(px, py, power ? C.cyan[3] : C.titan[3])); }
  put(c, O(x, y, r * 0.17), power ? C.cyan : C.titan, 2, { outline: false });
  for (const a of [0.9, 2.2, 3.4, 4.4]) bolt(c, Math.round(x + Math.cos(a) * r * 0.86), Math.round(y + Math.sin(a) * r * 0.86));
}
function quads(c, step, t) {
  const n = step - 24;
  c.data.set(once(`titanium-quads-${n}`, (k) => quadBase(k, n)).data);
  if (n < 17) return;
  const go = n >= 24, drive = go ? wave(t) : 0.5;
  if (n >= 21) for (const s of [-1, 1]) [[24, 58, 12], [40, 72, 0], [56, 86, -11]].forEach(([y0, y1, in0], k) => { // exhaust pipes, three on each side
    const X = (x) => 73 + s * x, x = 57 + in0 * 0.35, a = Math.PI / 2 - s * 0.42, tip = [X(x), y1];
    if (go) { halo(c, tip[0] + Math.cos(a) * 12, tip[1] + Math.sin(a) * 12, 15, C.cyan[2], 0.45); jet(c, tip[0] + Math.cos(a) * 3, tip[1] + Math.sin(a) * 3, a, 5, 27 - 4 * Math.sin((t + k / 3 + (s > 0 ? 0.5 : 0)) * Math.PI * 2), t + k * 0.3); }
    tubeAlong(c, [[X(32 - k * 2), y0], [X(44), y0 + 5], [X(x - 4), y1 - 13], tip], 3.6, C.titan);
    const e = [tip[0] + Math.cos(a) * 1.5, tip[1] + Math.sin(a) * 1.5], nx = -Math.sin(a), ny = Math.cos(a); put(c, L([e[0] - nx * 3.6, e[1] - ny * 3.6], [e[0] + nx * 3.6, e[1] + ny * 3.6], 2), C.armor, 2);
  });
  if (n >= 19) { tubeAlong(c, [[42, 12], [58, 5], [90, 5], [105, 12]], 4, C.titan); for (const x of [60, 87]) put(c, L([x, 1], [x, 9], 1.6), C.armor, 2); }
  piston(c, [40, 6], [56, 104], drive, n >= 23);
  if (n >= 18) piston(c, [107, 6], [91, 106], 1 - drive, n >= 23);
  if (n >= 20) turbo(c, 73, 40, 17, go ? 1.6 : n >= 22 ? 1 : 0, t);
}

// ---- hamstrings: launch cables ---------------------------------------------------------

function hamBase(c, n) {
  const S = hamShapes, skin = S.skin(), F = S.FEMUR;
  skinFill(c, skin);
  if (n >= 16) weave(c, S.SIDE, 94); else muscle(c, S.SIDE, { angle: 94, round: 6 });
  if (n >= 15) weave(c, S.INSIDE, 100); else muscle(c, S.INSIDE, { angle: 100, round: 6 });
  const bones = new Canvas(W, H);
  bone(bones, S.FIBULA, 4); bone(bones, S.SHIN, 7); bone(bones, F, 7); bone(bones, S.SIT_BONE, 7); cartilage(bones, F, S.SHIN, 118, 143);
  for (const [m, at, bolts] of [[S.SIT_BONE, 1, [[46, 2], [58, 1]]], [slice(F, -9, 27), 2, [[90, 8]]], [slice(F, 27, 60), 3, [[84, 44]]], [slice(F, 60, 94), 4, [[79, 76]]], [slice(F, 94, 150, 76), 5, [[93, 116]]], [slice(F, 94, 150, 0, 76), 6, [[58, 116]]], [S.SHIN, 7, [[62, 146], [90, 146]]], [S.FIBULA, 8, [[107, 147]]]]) if (n >= at) plate(bones, m === S.FIBULA ? m.grow(1) : m.shrink(1), bolts, 6);
  c.draw(bones, 0, 0);
  const pull = (def, at, seed, see) => over(c, bones, see, (k) => { if (n >= at) carbon(k, def, seed); else fan(k, def, 3, seed); });
  pull(S.DEEP, 12, 3, 0.12); pull(S.MIDDLE, 11, 2, 0.12); pull(S.OUTER, 9, 1, 0.3);
  if (n >= 14) cable(c, { ...S.CORD, r: 4 }); else band(c, S.CORD, 3, 4);
  if (n >= 1) plate(c, S.SIT_BONE.shrink(1), [[45, 2], [59, 2], [54, 9]], 6); // on top, where the tendons hold on
  if (n >= 10) anchor(c, 104, 145, 90, 6.5, 5.5); if (n >= 13) anchor(c, 48, 145, 90, 6.5, 6.5); // below the knee joint, never across it
  skinEdge(c, skin);
}
function reel(c, x, y, r, n, t) { // a round reel with the cable wound on it
  put(c, O(x, y, r), C.titan, 4);
  ring(x, y, r - 3, r - 9).each((px, py) => { const d = Math.hypot(px + 0.5 - x, py + 0.5 - y), a = Math.atan2(py + 0.5 - y, px + 0.5 - x) / Math.PI / 2; c.set(px, py, C.carbon[Math.floor(d) % 3 === 0 ? 0 : ((a * 26 + d * 0.3 - t * 2) % 1 + 1) % 1 < 0.35 ? 4 : 3]); });
  for (let k = 0; k < 10; k++) { const a = ((k + t) / 10) * Math.PI * 2; bolt(c, Math.round(x + Math.cos(a) * (r - 1.8)), Math.round(y + Math.sin(a) * (r - 1.8))); }
}
const RUNS = [{ s: -1, wheel: [40, 108], foot: [54, 146] }, { s: 1, wheel: [108, 108], foot: [96, 146] }], HUB = [73, 26, 23];
function launchLine(c, { s, wheel: [x, y], foot }, n, t) {
  const from = [HUB[0] + s * 18, HUB[1] + 8], pts = [[from, [x + s * 6, y - 3]], [[x - s * 6, y + 2], foot]], lit = n >= 23;
  if (n >= 24) for (const [a, b] of pts) line(...a, ...b, (px, py) => { for (let o = -8; o <= 8; o++) tint(c, px + o, py, C.cyan[2], 0.5 * (1 - Math.abs(o) / 9)); });
  for (const [a, b] of pts) { put(c, L(a, b, n >= 24 ? 2.2 : 1.7), n >= 24 ? C.cyan : C.carbon, 2); line(...a, ...b, (px, py, f) => { const go = lit && ((f * 3 - t * 2) % 1 + 1) % 1 < (n >= 24 ? 0.7 : 0.35); c.set(px, py, go ? C.cyan[4] : (px + py) % 4 < 2 ? C.carbon[4] : C.carbon[2]); if (go) c.set(px + 1, py, C.cyan[n >= 24 ? 4 : 3]); }); }
  if (n >= 24) { halo(c, x, y, 17, C.cyan[2], 0.6); halo(c, foot[0], 146, 15, C.cyan[2], 0.5); }
  put(c, O(x, y, 9), C.titan, 4); put(c, ring(x, y, 6.6, 2), C.carbon, 2, { outline: false }); put(c, O(x, y, 3), n >= 23 ? C.cyan : C.armor, 2); for (let k = 0; k < 5; k++) { const a = ((k + t * s) / 5) * Math.PI * 2; c.set(x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, C.titan[4]); }
  put(c, poly([[foot[0] - 6, 142], [foot[0] + 6, 142], [foot[0] + 7, 150], [foot[0] - 7, 150]]), C.armor, 3); bolt(c, Math.round(foot[0]), 146);
}
function hamstrings(c, step, t) {
  const n = step - 24, skin = hamShapes.skin(), [x, y, r] = HUB;
  c.data.set(once(`titanium-hamstrings-${n}`, (k) => hamBase(k, n)).data);
  if (n < 17) return;
  if (n >= 24) for (let k = 0; k < 16; k++) { // streaks of speed shoot up through the dark on both sides
    const lane = [3, 12, 22, 7, 17, 27, 10, 31][k >> 1], px = k % 2 ? lane : W - 2 - lane, long = 30 + noise(k, 3, 5) * 26, py = (((k * 0.37 - t) % 1) + 1) % 1 * 212 - 58;
    line(px, py, px, py + long, (a, b, f) => { if (f < 0.72 && outside(skin, a, b)) for (const o of [0, 1]) tint(c, a + o, b, f < 0.1 ? 0xffffff : k % 3 ? C.cyan[3] : C.cyan[2], (o ? 0.5 : 0.95) * (1 - f)); });
  }
  put(c, B([[52, -6], [94, -6], [102, 14], [98, 40], [73, 54], [48, 40], [44, 14]]), C.armor, 6);
  if (n >= 20) { // a cuff around the thigh keeps both cables in line
    put(c, slab(skin.grow(2), (px, py) => { const low = 70 + 5 * Math.sin((px - 24) / 98 * Math.PI); return py >= low && py < low + 13; }), C.armor, 5);
    for (const px of [60, 73, 87]) bolt(c, px, 80);
  }
  for (const run of RUNS) if (n >= (run.s > 0 ? 18 : 19)) launchLine(c, run, n, t);
  if (n >= 20) for (const px of [42, 105]) put(c, B([[px - 6, 72], [px + 6, 72], [px + 7, 79], [px + 6, 86], [px - 6, 86], [px - 7, 79]]), C.titan, 4);
  reel(c, x, y, r, n, n >= 24 ? t : 0);
  if (n >= 24) { halo(c, x, y, 40, C.cyan[2], 0.3); ring(x, y, r + 5, 2).each((px, py) => { const a = Math.atan2(py + 0.5 - y, px + 0.5 - x) / Math.PI / 2; if ((((a * 4 - t) % 1) + 1) % 1 < 0.66) c.set(px, py, C.cyan[3]); }); }
  if (n >= 21) reactor(c, x, y, 11, n >= 24 ? 1.6 : n >= 22 ? 1 : 0, t); else put(c, O(x, y, 6), C.armor, 4);
}

export const more = Object.fromEntries(Object.entries({ neck, lowerBack, quads, hamstrings }).map(([id, drawIt]) => [id, (c, step, { t = 0 } = {}) => { drawIt(c, step, t); return c; }]));
