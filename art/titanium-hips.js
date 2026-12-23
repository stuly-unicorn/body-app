// Titanium for the hip: a gyro joint. Three rings hang inside each other around a glowing ball, each on its own pins,
// so the ball stays in balance however the leg moves. The rings are worked out in 3D, so whatever is nearer covers what is farther.
import { Canvas, mix, line } from './pixel.js';
import { W, H, C, B, L, O, fan, band, bone, muscle, skinFill, skinEdge } from './tissue.js';
import { put, ring, tubeAlong, glowLine, halo, bolt, once } from './kit.js';
import { plate, carbon, weave, cable, anchor, reactor, slab, slice } from './metal.js';
import { shapes as S } from './hips.js';

// ---- 1 to 16: plated bones and carbon muscles -------------------------------------

function pelvis(c, n) {
  const part = (mask, round, at, bolts, inset = 1) => { bone(c, mask, round); if (n >= at) plate(c, mask.shrink(inset), bolts, round); };
  part(S.SPINE, 6, 6, [[134, 4]]); put(c, S.DISC, C.cartilage, 3);
  part(S.SACRUM, 8, 6, [[118, 28], [144, 24], [122, 50], [144, 76]]);
  for (const [x, y] of [[132, 36], [136, 51], [141, 65]]) { const k = n >= 6 ? C.titan : C.bone; O(x, y, 3.4, 2.4).each((i, j) => c.set(i, j, k[1])); O(x, y - 0.4, 2.4, 1.5).each((i, j) => c.set(i, j, k[0])); }
  part(S.LOW_LOOP, 5, 4, [[94, 121], [112, 128], [129, 118]]);
  part(S.FRONT_BAR, 6, 5, [[108, 92], [124, 97], [143, 101]]);
  bone(c, S.WING, 11);
  if (n >= 7) plate(c, slab(S.WING.shrink(1), (x, y) => x < 77 - y * 0.13), [[42, 30], [52, 17], [67, 11]], 8);
  if (n >= 8) plate(c, slab(S.WING.shrink(1), (x, y) => x >= 77 - y * 0.13), [[80, 10], [96, 15], [106, 30], [104, 47]], 8);
  put(c, B([[147, 92], [156, 92], [156, 116], [146, 116]]), C.cartilage, 3);
  S.HOLLOW.each((x, y) => c.set(x, y, n >= 7 ? C.titan[0] : C.bone[0]));
}
function thigh(c, n) {
  const all = S.NECK.or(S.SHAFT), inside = all.shrink(1);
  bone(c, all, 7);
  if (n >= 1) plate(c, slice(inside, 117, 999), [[39, 124], [40, 143]], 6);
  if (n >= 2) plate(c, slice(inside, -9, 117), [[26, 96], [36, 90], [37, 109]], 7);
  bone(c, O(...S.HEAD, S.HEAD_R), 11); if (n >= 3) plate(c, O(...S.HEAD, S.HEAD_R - 1), [], 11);
}
const clamps = (c) => { for (const [x, y, turn] of [[55, 16, -32], [79, 10, 3], [101, 19, 40]]) anchor(c, x, y, turn, 8, 4.6); }; // along the top edge of the hip bone
function hipBase(c, n) {
  const skin = S.skin(), bones = new Canvas(W, H), leg = new Canvas(W, H);
  skinFill(c, skin);
  if (n >= 16) { weave(c, S.FRONT, 88); S.INNER.forEach((m, i) => weave(c, m, i ? 148 : 128)); } else { muscle(c, S.FRONT, { angle: 88, round: 5 }); S.INNER.forEach((m, i) => muscle(c, m, { angle: i ? 148 : 128, round: 6 })); }
  pelvis(bones, n); thigh(leg, n);
  c.draw(bones, 0, 0); S.lining(c); c.draw(leg, 0, 0); bones.draw(leg, 0, 0);
  const from = new Canvas(W, H); from.data.set(c.data);
  const pull = (def, at, seed, see, inside) => { // the bones shine through
    const own = new Canvas(W, H); if (n >= at) carbon(own, def, seed); else fan(own, def, 3, seed);
    own.data.forEach((v, i) => { if (v < 0 || (inside && !inside.d[i])) return; const b = from.data[i], k = C.titan.indexOf(b); c.data[i] = bones.data[i] < 0 ? v : n >= at && k >= 0 ? mix(v, C.titan[Math.min(3, k)], see * 1.05) : mix(v, b, see); });
  };
  pull(S.FAN, 9, 2, 0.5, S.FAN_AREA); pull(S.LONG, 11, 1, 0.42);
  pull(S.OUTER, 13, 3, 0.2);
  if (n < 15) band(c, S.CORD, 3, 4);
  else if (n < 17) { cable(c, { ...S.CORD, r: 3.4 }); anchor(c, 51.5, 61, 12, 5.5, 4.4); anchor(c, 40.5, 109, 12, 5.5, 4.4); } // later the steel cup sits here
  if (n >= 10) clamps(c);
  if (n >= 12) anchor(c, 51, 122, 24, 8.5, 5.5);
  if (n >= 14) { anchor(c, 38, 41, 48, 8, 5); anchor(c, 29, 146, 84, 7, 5); }
  skinEdge(c, skin);
}

// ---- the gyro: small 3D maths -------------------------------------------------------

const MIDDLE = [70, 87], BALL = 11.5, TURN = Math.PI * 2, [CX, CY] = MIDDLE;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const spin = (v, axis, a) => { const s = cross(axis, v), d = dot(axis, v) * (1 - Math.cos(a)); return v.map((k, i) => k * Math.cos(a) + s[i] * Math.sin(a) + axis[i] * d); };
const LIGHT = unit([-0.55, -0.6, 0.62]), LEAN = 0.52, DIR = -1.13; // x to the right, y down, z toward us
const AXIS = [Math.cos(DIR) * Math.cos(LEAN), Math.sin(DIR) * Math.cos(LEAN), Math.sin(LEAN)], SIDE = unit(cross(AXIS, [0, 0, 1]));
const RINGS = [ // from the outside in. turns = whole turns in one loop. ease lets it linger where it looks best and hurry past where it is seen edge-on
  { R: 33.5, w: 5.4, h: 3.4, colors: C.titan, knob: C.armor, start: 0, turns: 1, ease: 0.048, when: 0.125 },
  { R: 25.5, w: 4.6, h: 3, colors: C.armor, knob: C.titan, start: 0.066, turns: -1, ease: 0.034, when: 0.702 },
  { R: 18, w: 3.6, h: 2.6, colors: C.titan, knob: C.armor, start: 0.301, turns: 2, ease: 0, when: 0 },
];
const START = 0.77, REST = 0.1; // where the loop begins, and the moment in it at which the rings stand still before full power
// Where every ring stands. Each one turns on pins held by the ring around it.
function pose(count, t, sway = 0) {
  let pin = AXIS, face = SIDE; t += START;
  return RINGS.slice(0, count).map((r, i) => {
    face = spin(face, pin, (r.start + r.turns * t + r.ease * Math.sin(2 * TURN * (t + r.when)) + sway * (i + 1)) * TURN);
    const next = cross(face, pin), out = { ...r, face, pin, next, from: i ? RINGS[i - 1].R - RINGS[i - 1].w : 43 };
    pin = next; return out;
  });
}
const tone = (normal, colors) => colors[1 + Math.max(0, Math.min(3, Math.floor((dot(normal, LIGHT) * 0.66 + 0.34) * 4)))];
// Looks straight into the picture through every pixel and keeps whatever is nearest.
function gyro(rings, lit) {
  const color = new Int32Array(W * H).fill(-1), near = new Float32Array(W * H).fill(-999), R = 40;
  for (let y = CY - R; y <= CY + R; y++) for (let x = CX - R; x <= CX + R; x++) {
    const px = x + 0.5 - CX, py = y + 0.5 - CY, d2 = px * px + py * py, i = y * W + x; if (d2 > R * R) continue;
    const hit = (z, look) => { if (z > near[i]) { near[i] = z; color[i] = look([px, py, z]); } };
    rings.forEach((r, k) => {
      const n = r.face, q = px * n[0] + py * n[1], in0 = r.R - r.w, a = 1 - n[2] * n[2];
      if (Math.abs(n[2]) > 0.02) { // the flat side that faces us
        const s = n[2] > 0 ? r.h : -r.h, z = (s - q) / n[2], rad = Math.sqrt(Math.max(0, d2 + z * z - s * s));
        if (rad <= r.R && rad >= in0) hit(z, (p) => {
          const out = unit(add(p, n, -s)), up = n.map((v) => v * Math.sign(n[2])), rim = rad > r.R - 1.2 ? 0.9 : rad < in0 + 1 ? -0.9 : 0;
          const arc = Math.atan2(dot(out, r.next), dot(out, r.pin)) / TURN, step = ((arc * 8 + 8.5) % 1 - 0.5) * TURN * rad / 8; // bolts between the pins
          if (Math.abs(step) < 1.1 && Math.abs(rad - (r.R - r.w / 2)) < 1.1) return r.colors[step < 0 ? 0 : 1];
          return tone(unit(add(up, out, rim)), r.colors);
        });
      }
      if (a > 0.0004) for (const [rad, sign] of [[r.R, 1], [in0, -1]]) { // the outside and the inside of the band
        const e = q * n[2], f = e * e - a * (d2 - q * q - rad * rad); if (f < 0) continue;
        const z = (e + sign * Math.sqrt(f)) / a, s = q + z * n[2]; if (Math.abs(s) > r.h) continue;
        hit(z, (p) => {
          const out = unit(add(p, n, -s)).map((v) => v * sign), edge = Math.abs(s) > r.h - 0.9;
          if (sign < 0 && lit) return edge ? C.cyan[2] : C.cyan[lit > 1 ? 3 : 1];
          if (sign > 0 && !edge && Math.abs(s) < 0.8) return lit ? C.cyan[3] : r.colors[0];
          return tone(edge ? unit(add(out, n, Math.sign(s) * 0.8)) : out, r.colors);
        });
      }
      // The pins that hold this ring in the one around it, and a knob where they go through.
      for (const [b, rad, lo, hi, look] of [[r.pin, 2.1, r.R - 1, r.from + 1, C.titan], [r.pin, 3.7, in0 - 0.6, r.R + 1.2, r.knob], ...(k === 2 ? [[r.next, 2, BALL - 3, in0 + 1, C.titan]] : [])]) {
        const qb = px * b[0] + py * b[1], ab = 1 - b[2] * b[2];
        const e = qb * b[2], f = e * e - ab * (d2 - qb * qb - rad * rad); if (f < 0 || ab < 0.01) continue;
        const z = (e + Math.sqrt(f)) / ab, s = qb + z * b[2]; if (Math.abs(s) < lo || Math.abs(s) > hi) continue;
        hit(z, (p) => tone(unit(add(p, b, -s)), look));
      }
    });
  }
  return { color, near };
}
// Dark outlines wherever something nearer ends, then the picture itself. pick(depth, x, y) chooses which part to draw.
function drawGyro(c, g, pick) {
  for (let y = CY - 40; y <= CY + 40; y++) for (let x = CX - 40; x <= CX + 40; x++) {
    const i = y * W + x, z = g.near[i];
    let edge = -999; for (const j of [i + 1, i - 1, i + W, i - W]) if (g.near[j] > z + 2.2 && g.near[j] > edge) edge = g.near[j];
    if (edge > -999) { if (pick(edge, x, y)) c.data[i] = C.titan[0]; } else if (g.color[i] >= 0 && pick(z, x, y)) c.data[i] = g.color[i];
  }
}

// ---- 17 to 24: the parts around it -----------------------------------------------------

const BOWL = O(...MIDDLE, 35.5), rad = (a) => (a * Math.PI) / 180, around = (r, a) => [CX + r * Math.cos(rad(a)), CY + r * Math.sin(rad(a))];
const arc = (r0, r1, a0, a1) => BOWL.map((i) => { const x = i % W + 0.5 - CX, y = ((i / W) | 0) + 0.5 - CY, d = Math.hypot(x, y), a = (Math.atan2(y, x) * 180) / Math.PI; return d >= r0 && d <= r1 && a >= a0 && a <= a1; });
const YOKES = [[-65, -122, -34, [-112, -94, -44]], [115, 101, 164, [132, 145, 157]]]; // where the pin sits, both ends, bolts
// Power lines: three up to the clamps on the hip bone, one along each bar of the pelvis, one down the thigh bone.
const LINES = [[[64, 41], [60, 31], [57, 21]], [[76, 40], [78, 27], [79, 15]], [[100, 50], [101, 38], [101, 25]], [[107, 92], [120, 95], [131, 98], [140, 101]], [[93, 117], [98, 123], [112, 127], [124, 121], [131, 116]], [[40, 129], [40, 140], [40, 158]]];
const wall = (x, y) => { // a deep steel cup, lit where its far side faces the light
  const dx = x + 0.5 - CX, dy = y + 0.5 - CY, v = dot(unit([-dx, -dy, 24]), LIGHT);
  return v > 0.93 ? mix(C.armor[1], C.armor[2], 0.6) : v > 0.72 ? C.armor[1] : v > 0.42 ? mix(C.armor[0], C.armor[1], 0.6) : mix(C.armor[0], C.armor[1], 0.25);
};
function frame(c, n) {
  if (n >= 23) halo(c, ...MIDDLE, 54, C.cyan[2], n >= 24 ? 0.3 : 0.16);
  if (n >= 22) {
    LINES.forEach((p, i) => tubeAlong(c, i < 5 ? [around(33, [-113, -84, -48, 8, 53][i]), ...p] : [[40, 122], ...p], 1.9, C.carbon));
    clamps(c); anchor(c, 142, 101.5, 12, 4, 5); anchor(c, 134, 114, -36, 4, 5);
  }
  BOWL.each((x, y) => { const d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY); c.set(x, y, n >= 23 ? mix(wall(x, y), C.cyan[1], Math.max(0, Math.ceil((1 - d / 35) * 7) / 7) * (n >= 24 ? 0.7 : 0.45)) : wall(x, y)); });
  if (n < 21) { // the neck of the thigh bone still carries the core until the last ring takes hold of it
    put(c, S.NECK.and(BOWL), C.titan, 7); put(c, L([51, 88.5], [57, 100], 2.6), C.armor, 2.4); put(c, O(...MIDDLE, BALL + 2.6), C.armor, 3);
  }
  put(c, ring(...MIDDLE, 35.5, 2.2), C.armor, 2);
  if (n >= 18) for (const [pin, from, to, bolts] of YOKES) {
    put(c, arc(36.5, 46, from, to), C.armor, 5); for (const b of bolts) bolt(c, ...around(41.5, b).map(Math.round));
    const [x, y] = around(39.5, pin); put(c, O(x, y, 6.6), C.titan, 4); put(c, O(x, y, 2.6), C.carbon, 2);
  }
}
// Thin arcs of light: where the front edge of each ring was a moment ago, fading on the dark wall behind the rings.
function trails(c, g, t) {
  const seen = new Uint8Array(W * H);
  [0.8, 0.6, 0.4].forEach((k, back) => pose(2, t - (back + 1) * 0.026).forEach((r) => { let last; for (let q = 0; q <= 60; q++) {
    const a = (q / 60) * TURN, p = [0, 1].map((i) => MIDDLE[i] + r.R * (r.pin[i] * Math.cos(a) + r.next[i] * Math.sin(a)));
    if (last) line(...last, ...p, (x, y) => { const i = y * W + x; if (!seen[i] && g.color[i] < 0 && c.data[i] !== C.titan[0]) { seen[i] = 1; c.blend(x, y, C.cyan[back ? 2 : 3], k); } }); last = p;
  } }));
}
function pulses(c, t) { // bursts of light run outward along the bones
  for (const p of LINES) {
    let far = 0; glowLine(c, p);
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      line(...a, ...b, (x, y, f) => {
        const w = (((far + f * len) / 26 - t * 2) % 1 + 1) % 1; if (w < 0.62) return;
        for (const o of [-1, 1]) for (const [k, v] of [[1, 0.85], [2, 0.45]]) { c.blend(x + o * k, y, C.cyan[k > 1 ? 2 : 3], v * w); c.blend(x, y + o * k, C.cyan[k > 1 ? 2 : 3], v * w); }
      });
      line(...a, ...b, (x, y, f) => { if ((((far + f * len) / 26 - t * 2) % 1 + 1) % 1 >= 0.62) c.set(x, y, C.cyan[4]); });
      far += len;
    }
  }
}

export default function hips(c, step, t) {
  const n = step - 24, go = n >= 24, power = go ? 1.6 : n >= 23 ? 1 : 0;
  c.data.set(once(`titanium-hips-${n}`, (k) => { hipBase(k, n); if (n >= 17) frame(k, n); }).data);
  if (n < 17) return;
  if (go) pulses(c, t); else if (power) for (const p of LINES) glowLine(c, p);
  const rings = pose(Math.max(0, Math.min(3, n - 18)), go ? t : REST, n === 23 ? 0.012 * Math.sin(t * TURN) : 0), g = gyro(rings, go ? 2 : power);
  if (go) trails(c, g, t);
  const ball = new Canvas(W, H), disc = O(...MIDDLE, BALL + 1); reactor(ball, ...MIDDLE, BALL, power, t);
  if (go) for (const [m, k] of [[ring(...MIDDLE, BALL - 1.8, 3.4), 2], [ring(...MIDDLE, BALL - 3, 1.2), 3], [O(...MIDDLE, 3.4), 4]]) m.each((x, y) => ball.set(x, y, C.cyan[k])); // at full power the whole ball burns
  drawGyro(c, g, () => true); // everything, then the ball over it, then again what passes in front of the ball
  disc.each((x, y) => { const i = y * W + x; c.data[i] = ball.data[i]; });
  drawGyro(c, g, (z, x, y) => z > 0 && Math.hypot(x + 0.5 - CX, y + 0.5 - CY) < BALL + 2);
}
