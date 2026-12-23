// The titanium upgrades of the glutes, steps 25 to 48: a radial engine that powers the hip.
import { Canvas, mix } from './pixel.js';
import { W, H, C, B, L, O, band, bone, muscle, fan, skinFill, skinEdge } from './tissue.js';
import { M, poly, put, ring, tint, bolt, once } from './kit.js';
import { plate, carbon, slab, slice, weave, cable, anchor } from './metal.js';
import { shapes as S } from './glutes.js';

const TURN = Math.PI * 2, X = 76, Y = 83, N = 7; // the middle of the engine, over the hip joint, and its number of cylinders
const spot = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r], angle = (k) => (k / N - 0.25) * TURN; // cylinder 0 points straight up
const GEAR = [116, 117], SKIN = S.skin();

// ---- the hip under the engine --------------------------------------------------------

// Muscle lets the bones shine through. Metal shines more than bone, as it does on a real X-ray.
function through(c, under, drawIt) {
  const own = new Canvas(W, H); drawIt(own);
  own.data.forEach((v, i) => { if (v < 0) return; const b = under.data[i]; c.data[i] = b < 0 ? v : mix(v, b, C.titan.includes(b) ? 0.58 : 0.3); });
}
function hip(c, n) {
  skinFill(c, SKIN);
  S.BACK.forEach((m, i) => (n >= 16 ? weave(c, m, i ? 92 : 86) : muscle(c, m, { angle: i ? 92 : 86, round: 6 })));
  if (n >= 16) weave(c, S.BELOW, 96); else muscle(c, S.BELOW, { angle: 96, round: 5 });
  const bones = new Canvas(W, H), cover = (list) => { for (const [m, at, bolts] of list) if (n >= at) plate(bones, m.shrink(1), bolts, 6); };
  const wing = S.PELVIS.minus(S.THIGH.grow(1));
  bone(bones, S.PELVIS, 7); cover([[slice(wing, 0, 34), 3, [[60, 20], [80, 12], [98, 20]]], [slice(wing, 34, 80), 4, [[48, 44], [76, 48], [96, 44]]], [slice(wing, 80, 140), 5, [[58, 96], [62, 124]]]]);
  bone(bones, S.THIGH, 7); cover([[slab(S.THIGH, (x, y) => x < 98 && y < 103), 6, [[74, 80], [88, 92]]], [slab(S.THIGH, (x, y) => y < 113 && (x >= 98 || y >= 103)), 7, [[112, 80], [100, 106]]], [slice(S.THIGH, 113, 200), 8, [[98, 122], [102, 146]]]]);
  bone(bones, S.TAIL, 4); if (n >= 2) plate(bones, S.TAIL, [[9, 108]], 4);
  bone(bones, S.SACRUM, 7); cover([[slice(S.SACRUM, 0, 60), 1, [[17, 27], [33, 48]]], [slice(S.SACRUM, 60, 120), 2, [[14, 92]]]]);
  for (const [x, y] of S.HOLES) { O(x, y, 3, 2.3).each((i, j) => bones.set(i, j, C[n >= (y > 60 ? 2 : 1) ? 'titan' : 'bone'][1])); O(x, y - 0.4, 2.2, 1.5).each((i, j) => bones.set(i, j, C[n >= (y > 60 ? 2 : 1) ? 'titan' : 'bone'][0])); }
  S.RIDGE.each((x, y) => bones.blend(x, y, C[n >= (y >= 60 ? 2 : 1) ? 'titan' : 'bone'][4], 0.7));
  c.draw(bones, 0, 0);
  [[S.SIDE_ONE, 9], [S.UPPER, 11], [S.LOWER, 13]].forEach(([def, at], i) => through(c, bones, (k) => (n >= at ? carbon(k, def, i + 1) : fan(k, def, 3, i + 1))));
  if (n >= 15) cable(c, { ...S.CORD, r: 3.4 }); else band(c, S.CORD, 3, 4);
  if (n >= 10) anchor(c, 81, 14, -16, 10, 5); if (n >= 12) anchor(c, 41, 43, 106, 8, 5); if (n >= 14) anchor(c, 21, 84, 110, 9, 5);
  skinEdge(c, SKIN);
}

// ---- the engine -------------------------------------------------------------------------

const part = (v) => ((v % 1) + 1) % 1; // what is left after whole turns
// A part that is painted once and then stamped quickly. spark = the pixels that light up, with how strongly they do.
const parts = new Map();
function stamp(c, key, drawIt) {
  if (!parts.has(key)) { const own = new Canvas(W, H), spark = drawIt(own) ?? [], at = []; own.data.forEach((v, i) => { if (v >= 0) at.push(i); }); parts.set(key, { at, colors: at.map((i) => own.data[i]), spark }); }
  const p = parts.get(key); p.at.forEach((i, k) => { c.data[i] = p.colors[k]; });
  return p.spark;
}
const LIT = [C.carbon[0], C.cyan[0], C.cyan[1], C.cyan[2], C.cyan[3], C.cyan[4]]; // from off to white hot
const heat = (v) => { const f = Math.max(0, Math.min(0.999, v)) * 5, i = Math.floor(f); return mix(LIT[i], LIT[i + 1], f - i); };

function frame(c) { // a ring with three arms, bolted to the hip bone only
  for (const p of [[53, 27], [100, 27], [60, 126]]) put(c, L([X, Y], p, 5.5, 4.5), C.armor, 5);
  anchor(c, 53, 26, -34, 10, 6); anchor(c, 100, 26, 34, 10, 6); anchor(c, 59, 128, 8, 10, 6);
  put(c, ring(X, Y, 24, 10), C.armor, 5); O(X, Y, 13).each((x, y) => c.set(x, y, C.carbon[1]));
  for (let k = 0; k < N; k++) bolt(c, ...spot(angle(k + 0.5), 18.5).map(Math.round));
}
const PIPE = 33.6; // how far out the middle of the exhaust ring lies
function collector(c) { // the exhaust ring that joins all seven heads, with a collar where it enters each one
  put(c, ring(X, Y, PIPE + 4, 8), C.armor, 4);
  for (let k = 0; k < N; k++) for (const o of [0.29, 0.71]) put(c, L(spot(angle(k + o), PIPE - 4), spot(angle(k + o), PIPE + 4), 1.5), C.titan, 2);
}
const GLOW = []; ring(X, Y, PIPE + 2, 4).each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y; GLOW.push([x, y, (Math.atan2(dy, dx) / TURN + 0.25) * N, Math.abs(Math.hypot(dx, dy) - PIPE)]); });
// One cylinder pointing outward. lift = how far its head is pushed out.
function cylinder(c, k, lift) {
  const a = angle(k), ux = Math.cos(a), uy = Math.sin(a), at = (s, o) => [X + ux * s - uy * o, Y + uy * s + ux * o], lean = uy * 0.68 - ux * 0.73, spark = []; // light falls from the top left
  const top = 32 + lift, barrel = poly([at(17, -8), at(top + 2, -8), at(top + 2, 8), at(17, 8)]);
  barrel.grow(1).each((x, y) => c.set(x, y, C.titan[0]));
  barrel.each((x, y) => {
    const dx = x + 0.5 - X, dy = y + 0.5 - Y, s = dx * ux + dy * uy, o = -dx * uy + dy * ux, u = o / 8.2, v = lean * u * 0.8 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.62, rod = Math.abs(o - 6.2);
    if (rod < 1) c.set(x, y, M.chrome[o < 6.2 ? 4 : 2]); else if (rod < 2) c.set(x, y, C.titan[0]); // the pushrod tube in front
    else if (s < 31 && part((s - 18.4) / 3.7) < 0.64) c.set(x, y, C.titan[v > 0.8 ? 4 : v > 0.42 ? 3 : v > 0.1 ? 2 : 1]); // a cooling fin
    else { c.set(x, y, C.carbon[0]); if (s > 18) spark.push([x, y, s > 30.6 ? 1 : 0.45 + (s - 18) / 40]); }
  });
  const h = top + 1;
  put(c, B([at(h, -8.6), at(h + 5, -9), at(h + 8, -6.5), at(h + 8.6, 0), at(h + 8, 6.5), at(h + 5, 9), at(h, 8.6), at(h - 0.4, 0)]), C.titan, 4.5);
  put(c, L(at(h + 5, -3.4), at(h + 5, 3.4), 1.6), C.armor, 2);
  L(at(h + 5, -3), at(h + 5, 3), 1).each((x, y) => spark.push([x, y, 1]));
  return spark;
}
function crank(c, power, t) {
  stamp(c, 'case', (k) => { put(k, O(X, Y, 19), C.armor, 5); O(X, Y, 15.4).each((x, y) => k.set(x, y, C.carbon[0])); for (let i = 0; i < N; i++) bolt(k, ...spot(angle(i + 0.5), 17).map(Math.round)); });
  O(X, Y, 15).each((x, y) => {
    const dx = x + 0.5 - X, dy = y + 0.5 - Y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / TURN;
    const near = (part((a - t) * 3 + 0.5 - (r - 8) * 0.035) - 0.5) / 3 * TURN * r, wide = r < 13.4 ? 3 + Math.sin((r - 8) * 0.5) * 1.6 : -9; // three stout blades
    if (r < 6) c.set(x, y, power ? heat(r < 2.4 ? 1 : part(a * 6 + r * 0.15 - t * 2) < 0.4 ? 0.78 : 0.58) : C.carbon[part(a * 6 + r * 0.15) < 0.5 ? 1 : 2]);
    else if (r < 6.9) c.set(x, y, C.titan[0]); else if (r < 8.6) c.set(x, y, C.titan[dx + dy < -4 ? 4 : dx + dy < 5 ? 3 : 2]); else if (r < 9.5) c.set(x, y, C.titan[0]);
    else if (Math.abs(near) < wide) c.set(x, y, C.titan[near < -1 ? 4 : near < 1.2 ? 3 : 2]); else if (Math.abs(near) < wide + 1.1) c.set(x, y, C.titan[0]);
    else c.set(x, y, power ? heat(0.42 - r * 0.018) : C.carbon[0]);
  });
}
function bracket(c) { put(c, L([95, 121], [112, 118], 5), C.armor, 5); bolt(c, 95, 121); bolt(c, 102, 119); } // holds the gear on the thigh bone
function driveShaft(c, t, lit) { // it turns, so the thigh stays free to swing
  const [gx, gy] = GEAR, a = Math.atan2(gy - Y, gx - X), ux = Math.cos(a), uy = Math.sin(a);
  L(spot(a, 20), GEAR, 5).each((x, y) => c.set(x, y, C.titan[0]));
  L(spot(a, 20), GEAR, 4).each((x, y) => { const dx = x + 0.5 - X, dy = y + 0.5 - Y, s = dx * ux + dy * uy, o = -dx * uy + dy * ux, v = o < -1.6 ? 4 : o < 1 ? 3 : o < 2.6 ? 2 : 1; c.set(x, y, part((s + o * 1.1) / 8 - t * 3) < 0.4 ? (lit ? C.cyan : C.armor)[Math.max(1, v - 1)] : M.chrome[v]); });
  stamp(c, 'gear', (k) => { put(k, O(gx, gy, 11), C.titan, 4); put(k, O(gx, gy, 6.4), C.armor, 3); });
  for (let k = 0; k < 8; k++) bolt(c, Math.round(gx + Math.cos((k + t) / 8 * TURN) * 8.6), Math.round(gy + Math.sin((k + t) / 8 * TURN) * 8.6));
  if (lit) O(gx, gy, 3.6).each((x, y) => c.set(x, y, heat(1 - Math.hypot(x + 0.5 - gx, y + 0.5 - gy) * 0.14)));
}
const EDGE = Array.from({ length: H }, (_, y) => { let x = W - 1; while (x > 0 && !SKIN.has(x, y)) x--; return x; }); // where the outer thigh ends
const LINE = L([117, 126], [115.4, 160], 2.6);
function thighEnergy(c, go, t) { // light runs down the outer thigh, and glows on the dark film beside it
  const flow = (y) => (go ? 0.35 + 0.65 * (1 + Math.cos((y / 38 - t * 2) * TURN)) / 2 : 0.3);
  if (go) for (let y = 84; y < H; y++) { // each wave is a swell of light that hugs the skin
    const v = flow(y) * Math.min(1, (y - 84) / 40), wide = 11 * v;
    for (let d = -4; d < wide; d++) { const k = d === 0 ? v : d < 0 ? v * (0.4 + d * 0.08) : 0.85 - 0.6 * (d / wide); if (d <= 0 || d < wide - 2 || (d + y) % 2) tint(c, EDGE[y] + d, y, d === 0 ? C.cyan[3] : C.cyan[2], k); }
  }
  LINE.grow(2).each((x, y) => c.set(x, y, C.carbon[0])); LINE.each((x, y) => c.set(x, y, heat(0.3 + 0.62 * flow(y) - Math.abs(x + 0.5 - 117 + (y - 126) * 0.047) * 0.1)));
  stamp(c, 'clamp', (k) => { put(k, L([111, 143], [121, 143], 2.2), C.titan, 3); });
}
function shine(c, x0, y0, r, k) { // a soft glow without hard steps
  for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0) / r; if (d < 1 && c.get(x, y) >= 0) c.blend(x, y, C.cyan[2], k * (1 - d * d)); }
}
// How brightly cylinder k burns: they fire one after another, once around the star in every loop.
const fire = (k, t) => { const p = part(t - k / N); return p > 0.86 ? (1 + Math.cos((1 - p) / 0.14 * Math.PI)) / 2 : p < 0.4 ? (1 + Math.cos(p / 0.4 * Math.PI)) / 2 : 0; };

export default function glutes(c, step, t) {
  const n = step - 24, go = n >= 24;
  c.data.set(once(`titanium-glutes-${n}`, (k) => { hip(k, n); if (n >= 17) frame(k); if (n >= 21) collector(k); if (n >= 22) bracket(k); }).data);
  if (n < 17) return;
  if (n >= 23) for (const [x, y, k, d] of GLOW) { const v = go ? 0.5 + 0.5 * fire(k, t) : 0.4; if (d < 1) c.set(x, y, heat(v)); else c.blend(x, y, C.cyan[2], v * 0.6); }
  if (n >= 23) thighEnergy(c, go, t);
  if (n >= 22) driveShaft(c, go ? t : 0, n >= 23);
  for (let k = 0; k < N; k++) if (n >= (k > 1 && k < 6 ? 19 : 20)) {
    const g = go ? fire(k, t) : 0; if (g) shine(c, ...spot(angle(k), 38), 17, 0.8 * g);
    const lift = go ? Math.round(g * 5) / 2 : 0;
    for (const [x, y, v] of stamp(c, `cylinder-${k}-${lift}`, (own) => cylinder(own, k, lift))) if (n >= 23) c.set(x, y, heat(v * (go ? 0.42 + 0.58 * g : 0.42)));
  }
  if (n >= 18) crank(c, n >= 23, go ? t : 0);
}
