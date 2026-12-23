// Titanium for the shoulder: the ball sits inside a turret bearing, turned by a motor on the ridge of the shoulder blade.
import { Canvas, Mask, line, path, curve, mix } from './pixel.js';
import { W, H, C, B, L, O, join, fan, bone, skinFill, skinEdge, layer } from './tissue.js';
import { put, ring, glowLine, halo, tint, bolt, once } from './kit.js';
import { plate, carbon, slab, slice, anchor, outside } from './metal.js';
import { shapes as S } from './shoulders.js';

const TURN = Math.PI * 2, part = (v) => ((v % 1) + 1) % 1;
const skin = S.skin();

// ---- 1 to 16: plates and carbon fiber ----------------------------------------------

// The tendon ends that grip the ball turn to metal together with their muscle.
const TO_METAL = new Map([0, 0.35].flatMap((f) => C.tendon.map((v, k) => [mix(v, C.bone[3], f), C.titan[k]])));
function cuff(c, i, on) {
  if (on) carbon(c, S.muscles[i], i + 1); else fan(c, S.muscles[i], 3, i + 1);
  if (i === 3) return;
  const own = new Canvas(W, H); S.roots(own, S.muscles[i], i);
  own.data.forEach((v, k) => { if (v >= 0) c.data[k] = on ? TO_METAL.get(v) ?? C.titan[3] : v; });
}
function base(c, n) {
  skinFill(c, skin); S.behind(c);
  if (n >= 16) for (const g of S.GHOSTS) { let i = 0; path(curve(g, false, 6), (x, y) => { if (i++ % 4 < 2) c.set(x, y, C.armor[3]); }); }
  put(c, S.COLLARBONE, n >= 1 ? C.titan : S.faded(0.13), 4); if (n >= 1) for (const [x, y] of [[24, 43], [48, 31], [66, 26], [84, 27]]) bolt(c, x, y);
  // The front muscle lies under the blade, and the thin middle of the blade lets it show through.
  const front = new Canvas(W, H), blade = new Canvas(W, H); cuff(front, 3, n >= 15); c.draw(front, 0, 0);
  bone(blade, S.BLADE, 4);
  path(curve(S.SOCKET, false, 5), (x, y) => { blade.set(x, y, C.cartilage[2]); blade.set(x - 1, y, C.cartilage[3]); });
  const own = new Canvas(W, H);
  for (const [at, y0, y1, bolts] of [[2, 98, 150, [[53, 114], [62, 113], [49, 102]]], [3, 66, 98, [[43, 70], [46, 92]]], [4, 0, 66, [[43, 44], [42, 60]]]]) if (n >= at) { const m = slice(S.BLADE, y0, y1); m.each((x, y) => own.set(x, y, C.titan[0])); plate(own, m.shrink(1), bolts, 5); }
  blade.data.forEach((v, i) => { if (own.data[i] >= 0) c.data[i] = own.data[i]; else if (v >= 0) c.data[i] = S.thin.d[i] ? mix(c.data[i], v, front.data[i] < 0 ? 0.88 : 0.72) : v; });
  // 7, 8: the ball with the top of the arm bone, then the shaft.
  bone(c, S.ARM, 6);
  if (n >= 8) { plate(c, slice(S.ARM, 74, 112), [[118, 84], [119, 106]], 6); plate(c, slice(S.ARM, 112, 160), [[120, 118], [121, 144]], 6); }
  if (n >= 7) plate(c, slice(S.ARM, 0, 74), [[119, 54], [117, 69]], 6);
  put(c, S.BALL, n >= 7 ? C.titan : C.bone, 11);
  if (n < 7) S.BALL.each((x, y) => {
    const dx = x + 0.5 - 106, dy = y + 0.5 - 57.5, k = C.bone.indexOf(c.get(x, y));
    if (k > 0 && Math.hypot(dx, dy) > 10.8 && -0.93 * dx - 0.36 * dy > 6) c.set(x, y, C.cartilage[Math.max(1, k - 1)]);
  });
  // 9 to 16: the four cuff muscles, each followed by the plate that holds it to the blade.
  cuff(c, 2, n >= 13); cuff(c, 1, n >= 11); cuff(c, 0, n >= 9);
  const spine = new Canvas(W, H), all = join(S.RIDGE, S.TIP); bone(spine, all, 4);
  if (n >= 5) plate(spine, slab(S.RIDGE, (x) => x < 92), [[50, 59], [68, 52], [86, 42]], 4);
  if (n >= 6) plate(spine, slab(all, (x) => x >= 92), [[98, 35], [111, 32]], 4);
  c.draw(spine, 0, 0);
  if (n >= 10) anchor(c, 52, 44, -72, 7.5, 5.5); if (n >= 12) anchor(c, 50, 83, 86, 9, 5.5); if (n >= 14) anchor(c, 57, 103, 52, 8, 5.5); if (n >= 16) anchor(c, 79, 98, -54, 9.5, 5.5);
  skinEdge(c, skin);
}

// ---- 17 to 24: the turret ------------------------------------------------------------

const HUB = [106, 57], TEETH = 25, SMALL = 8, TO = -Math.PI + 0.14, GEAR = [HUB[0] + Math.cos(TO) * 33.5, HUB[1] + Math.sin(TO) * 33.5];
// How far each pixel lies from the hub, and in which direction (0 to 1 = once around, clockwise).
const far = new Float32Array(W * H), way = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - HUB[0], dy = y + 0.5 - HUB[1]; far[y * W + x] = Math.hypot(dx, dy); way[y * W + x] = part(Math.atan2(dy, dx) / TURN); }

// A toothed wheel. shift = how many teeth it has turned.
function cog([x0, y0], hole, root, tip, teeth, shift) {
  const m = new Mask(W, H);
  for (let y = Math.floor(y0 - tip); y <= y0 + tip; y++) for (let x = Math.floor(x0 - tip); x <= x0 + tip; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d < hole || d > tip) continue;
    if (d <= root || Math.abs(part(Math.atan2(dy, dx) / TURN * teeth - shift) - 0.5) < 0.33 - 0.12 * (d - root) / (tip - root)) m.add(x, y);
  }
  return m;
}
function bigRing(c, shift, lit) {
  put(c, cog(HUB, 17.5, 23.4, 27, TEETH, shift), C.titan, 3);
  for (let y = 30; y < 84; y++) for (let x = 79; x < 134; x++) { // five long windows show how fast it turns
    const i = y * W + x, u = part(way[i] * 5 - shift / 5), d = Math.abs(far[i] - 20.4); if (d > 1.6 || u > 0.56) continue;
    c.set(x, y, d > 0.9 || u < 0.03 || u > 0.53 ? C.titan[0] : lit ? C.cyan[3] : C.carbon[2]);
  }
  for (let k = 0; k < 5; k++) { const a = (k + 0.78 + shift / 5) / 5 * TURN; bolt(c, Math.round(HUB[0] + Math.cos(a) * 20.4 - 0.5), Math.round(HUB[1] + Math.sin(a) * 20.4 - 0.5)); }
}
function smallGear(c, shift, lit) {
  const s = ((TO + Math.PI) / TURN) * SMALL + (TO / TURN) * TEETH - 0.5 - shift; // its teeth fit between those of the big ring
  put(c, cog(GEAR, 0, 6.6, 10.2, SMALL, s), C.titan, 3);
  put(c, O(...GEAR, 3.4), lit ? C.cyan : C.armor, 2);
}
function motor(c) { // hangs under the ridge, with cooling fins and a round gearbox
  const drum = put(c, L([56, 67], [66, 57], 7.5, 9), C.titan, 7);
  for (let k = 0; k < 4; k++) { const x = 54.5 + k * 3.4, y = 68.5 - k * 3.4; line(x - 5.4, y - 5.4, x + 5.4, y + 5.4, (px, py) => { if (drum.has(px, py)) c.set(px, py, C.titan[0]); if (drum.has(px + 1, py)) c.set(px + 1, py, C.titan[4]); }); }
  put(c, O(...GEAR, 12.6), C.armor, 6);
}
function strut(c) { // holds the still part of the bearing to the edge of the blade
  put(c, L([97, 70], [83, 91], 6, 5), C.armor, 5);
  put(c, O(82, 93, 5.6), C.titan, 4); put(c, O(82, 93, 2.4), C.armor, 2);
}
function race(c) { // the ring that stays still, bolted to the blade through the plate behind it
  put(c, O(...HUB, 11), C.titan, 11);
  put(c, ring(...HUB, 17, 6.5), C.armor, 4);
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TURN, x = HUB[0] + Math.cos(a) * 13.7, y = HUB[1] + Math.sin(a) * 13.7; put(c, O(x, y, 1.9), C.titan, 2); }
}
function core(c, power, t) {
  put(c, ring(...HUB, 10.6, 2), C.titan, 2);
  O(...HUB, 8.6).each((x, y) => {
    const i = y * W + x, d = far[i] / 8.6, blade = part(way[i] * 6 + d * 0.9 - t * 2);
    c.set(x, y, !power ? (blade < 0.5 ? C.carbon[1] : C.carbon[2]) : d < 0.36 ? C.cyan[4] : blade < 0.35 ? C.cyan[3] : d > 0.86 ? C.cyan[1] : C.cyan[2]);
  });
}
function sleeve(c, lit) { // hangs from the big ring and holds the arm bone
  const tube = slab(L([117.5, 80], [120, 134], 9.6, 9), (x, y) => y >= 84 && y < 132);
  put(c, tube, C.armor, 8);
  for (const [y0, y1] of [[88, 94], [125, 132]]) put(c, slice(tube.grow(1), y0, y1), C.titan, 4);
  put(c, B([[104, 72], [112, 72], [121, 67], [127, 68], [129, 78], [127, 90], [109, 90], [105, 82]]), C.armor, 5);
  for (const [x, y] of [[109, 77], [123, 72], [118, 85]]) { put(c, O(x + 0.5, y + 0.5, 2.4), C.titan, 2); }
  if (lit) glowLine(c, [[118, 99], [118, 120]]);
}
// Three armor plates over the top, one behind the other like the shell of a crab, held by the bony tip.
const shell = (a0, a1, r0, r1) => new Mask(W, H).map((i) => { const x = i % W + 0.5 - HUB[0], y = ((i / W) | 0) + 0.5 - HUB[1]; return way[i] > a0 && way[i] < a1 && far[i] > r0 && Math.hypot(x / 37, y / 38) < r1; });
function pauldron(c, lit) {
  for (const [a0, a1, r1, from, to] of [[0.86, 0.97, 0.97, 0.895, 0.952], [0.75, 0.88, 1, 0.788, 0.862], [0.625, 0.77, 1.03, 0.65, 0.748]]) {
    put(c, shell(a0, a1, 25.4, r1), C.armor, 5);
    put(c, shell(a0, a1, 25.4, r1).minus(shell(-1, 2, 0, r1 - 0.075)), C.titan, 2);
    if (lit) shell(from, to, 28, 1).each((x, y) => { const d = Math.abs(far[y * W + x] - 30.6); if (d < 0.6) c.set(x, y, C.cyan[3]); else if (d < 1.6) c.blend(x, y, C.cyan[2], 0.5); });
    else for (const a of [from, to]) put(c, O(Math.round(HUB[0] + Math.cos(a * TURN) * 30.3) + 0.5, Math.round(HUB[1] + Math.sin(a * TURN) * 30.3) + 0.5, 1.9), C.titan, 2);
  }
}

const TRAILS = [[0, 55.5, 14], [1 / 3, 50, 11], [2 / 3, 55.5, 14]]; // where it starts, how far out, how thick
function trails(c, t) { // light left behind by an arm that spins too fast to see
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = far[i]; if (d < 34 || d > 56 || (y > 90 && x < 110 && outside(skin, x, y))) continue; // not in the gap under the arm
    for (const [at, out, thick] of TRAILS) {
      const f = part(t + at - way[i]) / 0.42, wide = thick * Math.min(1, f * 9) ** 0.6 * (1 - f) ** 0.7; if (f > 1 || d > out || d < out - wide) continue;
      const v = (1 - f) ** 0.8 * (0.5 + 0.5 * (d - out + wide) / wide) * Math.min(1, (Math.min(x, y, W - 1 - x) + 1) / 7) + ((x + y) % 2 ? 0.03 : -0.03);
      if (!outside(skin, x, y)) tint(c, x, y, C.cyan[2], 0.55 * v); else if (v > 0.17) c.set(x, y, C.cyan[v > 0.8 ? 4 : v > 0.55 ? 3 : v > 0.32 ? 2 : 1]);
    }
  }
}

export default function shoulders(c, step, t) {
  const n = step - 24;
  c.data.set(once(`titanium-shoulders-${n}`, (k) => {
    base(k, n);
    if (n >= 17) strut(k);
    if (n >= 19) motor(k);
    if (n >= 17) race(k);
  }).data);
  if (n < 17) return;
  const go = n >= 24, lit = n >= 23, shift = go ? t * 10 : 0; // ten teeth in every loop
  if (go) trails(c, t);
  if (n >= 18) bigRing(c, shift, lit);
  if (n >= 19) smallGear(c, shift, lit);
  if (n >= 20) { if (lit) halo(c, ...HUB, 15, C.cyan[2], 0.35); core(c, lit, lit ? t : 0); }
  if (n >= 21) c.draw(layer(`titanium-shoulders-sleeve-${lit}`, (k) => sleeve(k, lit)), 0, 0);
  if (n >= 22) c.draw(layer(`titanium-shoulders-top-${lit}`, (k) => pauldron(k, lit)), 0, 0);
}
