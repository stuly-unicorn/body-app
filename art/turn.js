// Turns the detailed body. The front and back pictures are wrapped around a simple solid body: every row of every limb is a
// rounded slice with a depth from the tables below. A view at an angle only says which stored pixel shows where, so level
// colors, injuries, titanium and taps all turn along by themselves.
import { mix, hex } from './pixel.js';
import { K, W, H, colorsOf } from './figure/kit.js';
import { geometry, stepColors, PIECES, SKIN, MID } from './figure.js';

const N = W * H, ARM = new Set(['shoulders', 'biceps', 'elbows', 'hands']), NIGHT = hex('#050a16'), SKULL_COLOR = colorsOf(stepColors(null), false);
// [height, how far the body reaches to the front, and to the back], in the units of art/body.js. These draw the side view.
const BODY = [[5, 8, 8], [12, 10.4, 11.4], [18, 10.6, 11.6], [23, 10, 9.6], [27, 9, 6.6], [31, 6.4, 6.2], [36, 5.4, 7], [41, 5.6, 8.4], [46, 7.4, 9.6], [54, 11.2, 11], [62, 12, 11], [69, 11, 10], [77, 9.6, 8.6], [87, 9, 7.6], [95, 9.2, 8.2], [103, 9.4, 10.8], [111, 9.4, 13], [119, 9.8, 12.4], [126, 10.6, 9.8], [136, 10.2, 8.8], [146, 8, 7.2], [152, 7.8, 6.4], [159, 6.2, 6.6], [167, 5.6, 9], [174, 5.2, 8.4], [182, 4.6, 5.8], [189, 4.4, 4.8], [193, 5.6, 5.4], [197, 9.4, 6], [201, 13.4, 6.2], [205, 15.6, 6], [209, 15.6, 5.6]];
const LIMB = [[43, 3, 3], [47, 6, 6], [54, 7.6, 7.4], [62, 7, 7], [72, 6.8, 6.2], [80, 6, 6], [88, 4.8, 5], [95, 5.6, 5.2], [103, 4.4, 4.2], [111, 3.2, 3.2], [117, 3.4, 3.2], [124, 2.8, 2.5], [136, 1.8, 1.8]];
const smooth = (t) => t * t * (3 - 2 * t), at = (table, y) => { let i = 0; while (i < table.length - 2 && table[i + 1][0] < y) i++; const [a, b] = [table[i], table[i + 1]], t = smooth(Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const SEAM = [[43, 20], [52, 23], [58, 25.4], [62, 27.6], [70, 31]], seam = (y) => { let i = 0; while (i < SEAM.length - 2 && SEAM[i + 1][0] < y) i++; const [a, b] = [SEAM[i], SEAM[i + 1]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); }; // behind, the shoulder blade stays on the trunk

// Every row as slices: { arm, front: [from, to], back: [from, to] } in pixels as seen from the front.
let rows = null;
function slices() {
  if (rows) return rows;
  const runs = (view, y) => {
    const { owner, kind } = geometry(view), h = (y + 0.5) / K, lists = [[], [], [], []]; // trunk or left leg, right leg, left arm, right arm
    for (let X = 0; X < W; X++) {
      const i = y * W + (view === 'front' ? X : W - 1 - X); if (!kind[i]) continue;
      const id = PIECES[owner[i]]?.section, right = X >= MID, arm = ARM.has(id) && (view === 'front' || id !== 'shoulders' || Math.abs(X + 0.5 - MID) / K > seam(h));
      const list = lists[arm ? (right ? 3 : 2) : h > SPLIT && right ? 1 : 0], last = list.at(-1);
      if (last && (X - last[1] <= 3 || !arm || h < 112)) last[1] = X + 1; else list.push([X, X + 1]);
    }
    return lists;
  };
  rows = Array.from({ length: H }, (_, y) => {
    const front = runs('front', y), back = runs('back', y);
    return front.flatMap((list, n) => { const other = back[n]; if (!list.length || !other.length) { const one = list.length ? list : other; return one.map((r) => ({ arm: n > 1, front: r, back: r })); } return list.map((r, i) => ({ arm: n > 1, front: r, back: other.length === list.length ? other[i] : other.reduce((a, b) => (Math.abs(a[0] + a[1] - r[0] - r[1]) < Math.abs(b[0] + b[1] - r[0] - r[1]) ? a : b)) })); });
  });
  return rows;
}

// The outline of one slice as points around it: share across (-1 to 1), depth, share along the curve.
const ring = (power) => { const n = 28, half = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (Math.PI * i) / n; half.push([Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / power), Math.max(0, Math.cos(a)) ** (2 / power)]); } let s = 0; const long = half.map((p, i) => (s += i ? Math.hypot(p[0] - half[i - 1][0], p[1] - half[i - 1][1]) : 0)); return half.map((p, i) => [...p, (long[i] / s) * 2 - 1]); };
const TRUNK = ring(2.35), ROUND = ring(2.05);

// The skull is lit anew, because its front and back pictures have their light on different sides. This is the light they have now.
const glow = {}, SKULL = 31.5;
function skullLight(view) {
  if (glow[view]) return glow[view];
  const { light, kind, owner } = geometry(view), out = new Float32Array(N), r = 4, end = SKULL * K, on = (i) => kind[i] === 3 && owner[i] < 0;
  for (let y = 0; y < end; y++) for (let x = r; x < W - r; x++) { if (!on(y * W + x)) continue; let sum = 0, n = 0; for (let j = Math.max(0, y - r); j <= Math.min(end, y + r); j++) for (let i = x - r; i <= x + r; i++) if (on(j * W + i)) { sum += light[j * W + i]; n++; } out[y * W + x] = sum / (n || 1); }
  return (glow[view] = out);
}
const SPLIT = 111.5; // here the trunk becomes two legs
const profile = (u, power) => (1 - Math.min(1, Math.abs(u)) ** power) ** (1 / power);

// angle in degrees: 0 is the front, 90 shows their right side, 180 the back. Returns { from, light, near }:
// from: the stored pixel for every place, plus N when it is in the back picture, or -1 - number of the skin color, or -9 for nothing.
const store = { from: new Int32Array(N), light: new Float32Array(N), near: new Float32Array(N), away: new Uint8Array(N), bone: new Float32Array(N), face: new Float32Array(N) }; // face: 1 where the body faces us, 0 at its edge. // bone: the new light of the skull, or -1
export function turned(angle) {
  const { from, light, near, away, bone, face } = store, a = (angle * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), k = Math.min(1, Math.abs(sin) * 1.6), w = (1 + cos) / 2, bones = [skullLight('front'), skullLight('back')];
  from.fill(-9); near.fill(-1e9); light.fill(1); bone.fill(-1); store.blend = Math.min(1, Math.abs(sin) * 4);
  slices().forEach((list, y) => {
    if (!list.length) return; const h = (y + 0.5) / K, base = y * W;
    for (const { arm, front, back } of list) {
      const x0 = front[0] * w + back[0] * (1 - w), x1 = front[1] * w + back[1] * (1 - w), mid = (x0 + x1) / 2 - MID, half = (x1 - x0) / 2; let [f, b] = at(arm ? LIMB : BODY, h);
      if (h < 23) { f = Math.min(f, (half / K) * 1.04); b = Math.min(b, (half / K) * 1.14); } // the dome of the skull
      if (arm) { f = Math.min(f, (half / K) * 1.25); b = Math.min(b, (half / K) * 1.25); }
      const shift = arm ? Math.max(0, h - 88) * 0.06 * K : 0, shape = arm || h > SPLIT ? ROUND : TRUNK;
      const near0 = arm ? 1 : smooth(Math.min(1, Math.abs(h - SPLIT) / 11)), slide = k * near0 * (h < SKULL ? 0.35 : 1), trim = (h < 32 ? 5 : 3) * slide, hip = !arm && h > SPLIT && near0 < 1 ? Math.max(Math.abs(mid - half), Math.abs(mid + half)) : 0; // legs grow out of the trunk without a step
      for (const [behind, part, deep] of [[0, front, f * K], [N, back, -b * K]]) {
        const wide = part[1] - part[0]; let px, pd, pt;
        for (let i = 0; i < shape.length; i++) {
          const [u, z0, s] = shape[i], X = mid + u * half, z = hip && i && i < shape.length - 1 ? profile(X / hip, 2.35) * (1 - near0) + z0 * near0 : z0, Z = shift + z * deep, sx = MID + X * cos + Z * sin, d = Z * cos - X * sin, t = part[0] + trim + ((u + (s - u) * slide + 1) / 2) * (wide - 2 * trim - 0.02);
          if (i && (behind ? sx < px : sx > px)) { // this side faces us
            const lo = Math.min(sx, px), hi = Math.max(sx, px), run = sx - px, nz = Math.abs(run) / Math.hypot(run, d - pd), nx = ((behind ? 1 : -1) * (d - pd)) / Math.hypot(run, d - pd);
            for (let x = Math.max(0, Math.ceil(lo - 0.5)); x < hi - 0.5 && x < W; x++) {
              const q = (x + 0.5 - px) / run, dd = pd + (d - pd) * q, j = base + x; if (dd <= near[j]) continue;
              const X0 = Math.max(part[0], Math.min(part[1] - 1, Math.floor(pt + (t - pt) * q)));
              const i0 = behind ? base + W - 1 - X0 : base + X0, old = h < SKULL ? bones[behind ? 1 : 0][i0] : 0;
              near[j] = dd; face[j] = nz; bone[j] = -1; from[j] = behind ? N + base + W - 1 - X0 : base + X0; light[j] = 1 - k * (0.62 * (1 - nz) ** 1.6 + 0.12 * nx);
              const gap = !old && h < 29.5 && !geometry(behind ? 'back' : 'front').kind[i0]; // a crack in the drawing
              if (old || gap) { const up = (18 - h) / 14, l = 1 / Math.hypot(1, up * 0.7), want = 0.3 + 0.56 * Math.max(0, nz * 0.8 * l - nx * 0.3 * l + up * 0.42 * l), now = geometry(behind ? 'back' : 'front').light[i0], detail = gap ? 0 : Math.max(-0.5, Math.min(0.5, now / old - 1)) * Math.min(1, Math.max(0, Math.min(X0 - part[0], part[1] - 1 - X0) - 3) / 9); light[j] = 1; bone[j] = gap ? want : now + (want * (1 + detail) - now) * k; }
            }
          }
          px = sx; pd = d; pt = t;
        }
      }
    }
  });
  // A soft shadow where a limb passes in front of something.
  for (let y = 0; y < H; y++) for (let x = 5; x < W - 5; x++) { const j = y * W + x; if (from[j] < 0) continue; for (let i = 1; i <= 4; i++) if (near[j + i] - near[j] > 14 || near[j - i] - near[j] > 14) { light[j] *= 0.45 + i * 0.12; break; } }
  // The glass around it: a big round one for the head, and a glow along the rest.
  away.fill(20); const hx = MID + sin * 0.2 * K, rx = (12 + 1.4 * Math.abs(sin)) * K, ry = 15.5 * K, hy = 19 * K;
  for (let y = Math.floor(hy - ry); y < hy + ry; y++) for (let x = Math.floor(hx - rx); x < hx + rx; x++) if (((x + 0.5 - hx) / rx) ** 2 + ((y + 0.5 - hy) / ry) ** 2 <= 1) away[y * W + x] = 0;
  for (let i = 0; i < N; i++) if (from[i] >= 0) away[i] = 0;
  for (let i = W; i < N; i++) away[i] = Math.min(away[i], away[i - 1] + 1, away[i - W] + 1);
  for (let i = N - W - 1; i >= 0; i--) { away[i] = Math.min(away[i], away[i + 1] + 1, away[i + W] + 1); if (from[i] < 0 && away[i] <= 8) from[i] = -1 - [0, 0, 0, 0, 4, 3, 2, 1, 1][away[i]]; }
  return (turned.now = store);
}

// Paints a turned view into c from finished pictures of the front and the back.
export function paintTurned(c, { from, light, bone, blend }, front, back) {
  const a = front.data, b = back.data, out = c.data;
  for (let i = 0; i < N; i++) { const f = from[i]; if (f < 0) { out[i] = f === -9 ? -1 : SKIN[-1 - f]; continue; } const v = f < N ? a[f] : b[f - N], l = light[i]; if (bone[i] >= 0) { out[i] = mix(v, SKULL_COLOR(bone[i], 3, i % W, (i / W) | 0), blend); continue; } out[i] = v < 0 ? NIGHT : l > 0.995 ? v : (((v >> 16) * l) << 16) | ((((v >> 8) & 255) * l) << 8) | ((v & 255) * l); }
  return c;
}
// Which section is where, as numbers in PIECES, for taps and outlines.
export function ownersOf({ from }) { const a = geometry('front').owner, b = geometry('back').owner, out = new Int8Array(N).fill(-1); for (let i = 0; i < N; i++) { const f = from[i]; if (f >= 0) out[i] = f < N ? a[f] : b[f - N]; } return out; }

// The dots of the sections. dots: [{ part, id, side, view, at: [x, y] }], from the front and back pictures. Returns { part: [x, y] }.
// A dot stays on its spot while that faces us. Toward the side it glides to the middle of what can be seen of the section.
export function dotsOf({ from, face }, dots, owner) {
  const sum = PIECES.map(() => [0, 0, 0]), found = {}; for (let i = 0; i < N; i++) { const o = owner[i]; if (o >= 0) { const q = sum[o], w = face[i]; q[0] += w; q[1] += w * (i % W); q[2] += w * ((i / W) | 0); } }
  for (const { part, id, side, view, at: [x, y] } of dots) {
    const n = PIECES.findIndex((q) => q.section === id && q.side === side), [all, sx, sy] = sum[n]; if (all < 420) continue; // hardly in sight
    const off = view === 'back' ? N : 0; let near = 26, spot = null; for (let row = y - 1; row <= y + 1; row++) for (let j = row * W; j < (row + 1) * W; j++) { const f = from[j] - off; if (f < 0 || f >= N) continue; const e = (f % W - x) ** 2 + (((f / W) | 0) - y) ** 2; if (e < near) { near = e; spot = j; } }
    const still = spot === null ? 0 : smooth(Math.max(0, Math.min(1, (face[spot] - 0.45) / 0.4))), old = found[part]; if (old && old.still >= still) continue;
    let X = Math.round((sx / all) * (1 - still) + (spot === null ? 0 : (spot % W) * still)), Y = Math.round((sy / all) * (1 - still) + (spot === null ? 0 : ((spot / W) | 0) * still));
    if (owner[Y * W + X] !== n && still < 1) { let best = 1e9, a = X, b = Y; for (let i = 0; i < N; i++) if (owner[i] === n) { const e = (i % W - X) ** 2 + (((i / W) | 0) - Y) ** 2; if (e < best) { best = e; a = i % W; b = (i / W) | 0; } } X = a; Y = b; }
    found[part] = { still, at: [X, Y] };
  }
  return Object.fromEntries(Object.entries(found).map(([part, { at: spot }]) => [part, spot]));
}
