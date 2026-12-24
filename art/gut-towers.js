// The buildings of the microbe city. Many borrow their shape from real microbes: rods, balls, spirals and forks.
import { mix, noise, hex, ramp } from './pixel.js';

export const N = { pink: hex('#ff4fbf'), cyan: hex('#4df3ff'), lime: hex('#b9ff56'), amber: hex('#ffc452'), violet: hex('#b07bff'), white: hex('#ffffff'), red: hex('#ff4a5e') };
const fine = (colors) => Array.from({ length: 9 }, (_, i) => mix(colors[Math.min(3, Math.floor(i / 2))], colors[Math.min(3, Math.floor(i / 2)) + 1], i === 8 ? 1 : (i % 2) / 2));
export const SK = Object.fromEntries(Object.entries({ // nine shades of every building material
  indigo: ramp('#0a0922', '#1f2362', '#36429c', '#6377dc', '#b9c6ff'), plum: ramp('#16061f', '#481a66', '#7a2ca4', '#b656dc', '#f3b4ff'), teal: ramp('#031a24', '#0c5060', '#158492', '#34c2c2', '#b6fff0'),
  rose: ramp('#22051a', '#74184c', '#ba2b6c', '#f2589a', '#ffc0d8'), gold: ramp('#241004', '#783c13', '#c07022', '#f7ae48', '#ffecb8'), glass: ramp('#04162e', '#114282', '#2472cc', '#66b6f8', '#e0f6ff'),
}).map(([k, v]) => [k, fine(v)]));
export const WARM = ramp('#ffd987', '#ffbf5c', '#fff4d2');
const COOL = ramp('#7feaff', '#4fbcff', '#dcfbff'), HOT = ramp('#ff8fd8', '#ffb9ea', '#ffe3f6'), GREEN = ramp('#0f4a3a', '#1c8a55', '#4fd06a', '#b4f77a');
const clamp = (v, a = 1, b = 8) => Math.max(a, Math.min(b, Math.round(v)));

export function lamp(p, x, y, power) { for (let j = 0; j < 6; j++) p(x, y - j, SK.indigo[5]); p(x + 1, y - 6, SK.indigo[6]); p(x, y - 6, SK.indigo[7]); p(x + 2, y - 5, N.white); p(x + 1, y - 5, N.amber); p(x + 3, y - 5, N.amber); if (power) for (const [i, j, k] of [[2, -4, 0.7], [1, -4, 0.45], [3, -4, 0.45], [2, -3, 0.45], [1, -2, 0.22], [2, -2, 0.3], [3, -2, 0.22], [2, -6, 0.5]]) p(x + i, y + j, N.amber, k * 0.49); }
export function plant(p, x, y, id) { // small glowing trees
  const pink = id % 3 === 0, [a, b, d] = pink ? [SK.rose[4], SK.rose[6], SK.rose[8]] : [GREEN[1], GREEN[2], GREEN[3]], tall = 3 + (id % 3);
  for (let j = 0; j < tall; j++) p(x, y - j, hex('#7a4a8a')); for (const [i, j, v] of [[-2, 0, a], [-1, 0, a], [0, 0, a], [1, 0, a], [2, 0, a], [-2, -1, b], [-1, -1, b], [0, -1, a], [1, -1, b], [2, -1, a], [-1, -2, d], [0, -2, b], [1, -2, b], [0, -3, d]]) p(x + i, y - tall + j + 1, v);
}

// b: { x (left), y (ground), w, h, kind, skin, neon, down (hangs from the ceiling) }
// grown 0 to 1, power 0 to 1 = how many windows are lit, id makes every building different, blinks collects windows that go on and off.
export function building(p, b, grown, power, id, blinks) {
  const { x, y, w, kind, down = false } = b, h = Math.round(b.h * grown), col = SK[b.skin], light = N[b.neon], mid = (w - 1) / 2, R = (k) => noise(id, k, 101);
  if (h < 3) return;
  const px = (i, j, color, k) => p(x + i, down ? y + j : y - j, color, k), dots = R(1) > 0.62 ? COOL : R(1) > 0.5 ? HOT : WARM, dark = mix(col[0], hex('#2b3f86'), 0.3);
  const window = (i, j, ww = 1, hh = 2) => {
    const n = noise(i + id * 31, j, 102), lit = n < 0.14 + 0.54 * power, color = noise(i + id * 7, j, 103) > 0.9 ? light : dots[Math.floor(noise(i + id * 13, j, 104) * 3)];
    for (let a = 0; a < ww; a++) for (let q = 0; q < hh; q++) px(i + a, j + q, lit ? (q || hh === 1 ? color : mix(color, col[3], 0.28)) : q ? mix(dark, col[5], 0.25) : dark);
    if (lit && noise(i, j + id, 105) > 0.9 && p.at) for (let a = 0; a < ww; a++) for (let q = 0; q < hh; q++) blinks.push([p.at(x + i + a, down ? y + j + q : y - j - q), q || hh === 1 ? color : mix(color, col[3], 0.28), dark, noise(i, j, id) * 4]);
  };
  const edge = (a, z, j) => { px(a - 1, j, col[0], 0.7); px(z + 1, j, col[0], 0.7); };
  const mast = (i, j, n) => { for (let q = 0; q < n; q++) px(i, j + q, q === n - 1 ? N.red : q % 3 === 2 ? col[8] : col[5]); if (n > 5) { px(i - 1, j + 2, col[5]); px(i + 1, j + 2, col[5]); px(i - 1, j + 4, col[6]); px(i + 1, j + 4, col[6]); } };
  const sign = (i, j, n) => { for (let q = 0; q < n; q++) for (let a = 0; a < 4; a++) { const rim = !a || a === 3 || !q || q === n - 1; px(i + a, j + q, rim ? (power ? light : col[4]) : noise(a + id, q, 106) > 0.46 && q % 4 ? (power ? N.white : col[6]) : mix(light, 0, 0.78)); } };
  const box = (a, z, from, to, depth) => { // straight walls: a bright front and a darker side
    for (let j = from; j < to; j++) { edge(a, z, j); for (let i = a; i <= z; i++) { const side = i > z - depth; px(i, j, j % 4 === 0 ? col[side ? 1 : 3] : side ? col[2] : i === a ? col[6] : col[4]); } }
    for (let j = from + 1; j + 2 < to; j += 4) { for (let i = a + 1; i < z - depth; i += 2) window(i, j); if (depth > 2) window(z - depth + 2, j); }
    for (let i = a - 1; i <= z + 1; i++) { px(i, to - 1, i > z - depth ? col[4] : col[8]); if (i >= a && i <= z) px(i, to - 2, col[1], 0.6); }
  };

  if (kind === 'block') {
    const depth = w > 11 ? 4 : 3, steps = h > 60 ? [[0, 0.55, 0], [0.55, 0.82, 1], [0.82, 1, 3]] : h > 26 ? [[0, 0.74, 0], [0.74, 1, 2]] : [[0, 1, 0]];
    for (const [from, to, inset] of steps) { const a = Math.round(from * h), z = Math.round(to * h); box(inset, w - 1 - inset, a, z, depth); if (inset) for (const i of [inset - 1, w - inset]) { px(i, a, GREEN[2]); px(i, a + 1, GREEN[3]); } }
    const top = steps.at(-1)[2]; if (!down) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) px(top + 1 + i, h + j, j === 2 ? col[8] : i === 3 ? col[2] : col[5]); mast(w - 3 - top, h, h > 30 ? 9 : 5); }
    if (h > 24 && R(2) > 0.3) sign(-2, Math.round(h * 0.34), Math.min(17, Math.round(h * 0.36))); for (let k = 0; k < 4; k++) { const j = 4 * (2 + Math.floor(R(10 + k) * (h / 4 - 4))); if (j < h * 0.7 && h > 20) { px(w, j, col[7]); px(w + 1, j, col[7]); px(w + 1, j + 1, GREEN[3]); px(w, j + 1, GREEN[2]); } }
  } else if (kind === 'glass') { // glass with a frame of crossing beams
    const cut = (j) => Math.max(0, Math.ceil((j - (h - 9)) / 2)), X = (w - 1) * 2;
    for (let j = 0; j < h; j++) {
      const a = cut(j), z = w - 1 - a; if (z < a) break; edge(a, z, j); const row = Math.floor(j / 3), full = noise(id, row, 107) < 0.08 + 0.34 * power;
      for (let i = a; i <= z; i++) { const shine = (i + j * 0.5 + id * 5) % 19 < 4 ? 1.6 : 0, v = 5.6 - (i / w) * 3.6 + shine; px(i, j, mix(col[clamp(v)], light, 0.16 + 0.2 * (j / h))); if (j % 3 === 0) px(i, j, col[1], 0.55); else if (full && i > a && i < z && noise(i + id, row, 108) < 0.8) px(i, j, dots[Math.floor(noise(i, row, 109) * 3)], 0.92); }
      const beam = j % X < X / 2 ? j % X : X - (j % X); for (const i of [Math.round(beam), w - 1 - Math.round(beam)]) if (i >= a && i <= z) px(i, j, col[8], 0.85); if (power > 0.3) px(a, j, light);
    }
    if (!down) { for (let i = 3; i < w - 3; i++) px(i, h - 6, N.white, 0.5 + 0.5 * power); mast(Math.round(mid), h - 1, 10); }
  } else if (kind === 'capsule') { // shaped like a rod-shaped bacterium, with its DNA glowing inside
    const r = w / 2, glassy = h > 30 ? [h * 0.36, h * 0.6] : [0, 0];
    for (let j = 0; j < h; j++) {
      const e = Math.max(0, j - (h - r)), half = Math.sqrt(Math.max(0, r * r - e * e)); if (half < 0.8) continue; const a = Math.round(mid - half + 0.5), z = Math.round(mid + half - 0.5); edge(a, z, j); const inside = j > glassy[0] && j < glassy[1];
      for (let i = a; i <= z; i++) { const v = (i - mid) / r, tone = 5.2 - v * 3.2; if (inside) { const s = Math.abs(i - mid - Math.sin(j * 0.55 + id) * r * 0.42), u = Math.abs(i - mid + Math.sin(j * 0.55 + id) * r * 0.42); px(i, j, s < 0.8 ? light : u < 0.8 ? N.white : j % 4 === 0 && Math.abs(i - mid) < r * 0.4 ? mix(light, 0, 0.4) : mix(col[clamp(tone - 2.5)], hex('#0a1040'), 0.35)); if (Math.abs(v + 0.6) < 0.12) px(i, j, col[8], 0.6); } else px(i, j, j % 5 === 0 ? col[clamp(tone - 2)] : j % 5 === 4 ? col[clamp(tone + 1)] : col[clamp(tone)]); }
      if (!inside && j % 5 === 1 && j < h - r * 0.6) for (let i = a + 1; i < z; i += 3) window(i, j, 2, 2);
    }
    for (let j = 0; j < 4; j++) px(Math.round(mid - r * 0.45), h - Math.round(r * 0.75) - j + 1, N.white, 0.75);
    if (!down) for (const s of [-1, 0, 1]) for (let q = 0; q < (h > 30 ? 9 : 5); q++) px(Math.round(mid + s * (1 + q * 0.35) + Math.sin(q * 0.9 + s) * 0.8), h + q - 1, q > (h > 30 ? 7 : 3) ? light : col[7]);
  } else if (kind === 'stack') { // a pile of round homes, like cocci
    const list = []; for (let j = 0, r = w / 2; r > 2.2; r *= 0.86) { if (j + r * 2 > h) break; list.push([j + r, r]); j += r * 1.72; }
    for (let j = 0; j < h - 3; j++) for (const i of [-1, 0, 1]) px(mid + i, j, col[i < 0 ? 6 : i ? 2 : 4]);
    for (const [q, r] of list) {
      for (let j = Math.floor(q - r - 1); j <= q + r + 1; j++) for (let i = Math.floor(mid - r - 1); i <= mid + r + 1; i++) { const dx = i + 0.5 - mid - 0.5, dy = j + 0.5 - q, d = Math.hypot(dx, dy); if (d <= r) px(i, j, col[clamp(4.8 - ((dx * 0.6 - dy * 0.8) / r) * 3.6)]); else if (d < r + 0.9) px(i, j, col[0], 0.8); }
      const e = Math.round(q); for (let i = Math.ceil(mid - r + 1); i < mid + r - 0.5; i++) { px(i, e - 1, col[1]); px(i, e + 2, col[1], 0.7); } for (let i = Math.ceil(mid - r + 1); i < mid + r - 1.5; i += 2) window(i, e); for (let i = Math.ceil(mid - r - 1); i <= mid + r + 1; i++) px(i, e - 2, i % 2 ? col[8] : power ? light : col[6]); px(mid - r * 0.4, q + r * 0.55, N.white); px(mid - r * 0.4 - 1, q + r * 0.45, N.white, 0.6);
    }
    if (list.length) mast(Math.round(mid), Math.round(list.at(-1)[0] + list.at(-1)[1]), 6);
  } else if (kind === 'twist') { // every floor is turned a little further than the one below
    for (let j = 0; j < h; j++) {
      const a = j * 0.07 + id, r = (w / 2 + 0.6) * (1 - 0.28 * (j / h)), corner = (k) => mid + Math.cos(a + (k * Math.PI) / 2) * r; edge(Math.round(Math.min(...[0, 1, 2, 3].map(corner))), Math.round(Math.max(...[0, 1, 2, 3].map(corner))), j);
      for (let k = 0; k < 4; k++) { const face = a + (k * Math.PI) / 2 + Math.PI / 4; if (Math.sin(face) <= 0) continue; const [l, z] = [corner(k), corner(k + 1)].sort((m, n) => m - n), tone = 4.4 - Math.cos(face) * 3; for (let i = Math.round(l); i <= Math.round(z); i++) px(i, j, j % 4 === 0 ? col[clamp(tone - 2)] : col[clamp(tone)]); if (j % 4 === 1 || j % 4 === 2) { const n = Math.max(1, Math.floor((z - l) / 2.4)); for (let q = 0; q < n; q++) { const lit = noise(q + k * 9 + id, Math.floor(j / 4), 110) < 0.16 + 0.56 * power; px(lerp2(l, z, (q + 0.5) / n), j, lit ? dots[(q + k + Math.floor(j / 4)) % 3] : dark); } } }
      for (let k = 0; k < 4; k++) if (Math.sin(a + (k * Math.PI) / 2) > -0.1) px(Math.round(corner(k)), j, power ? (j % 9 < 2 ? N.white : light) : col[7]);
    }
    for (let i = Math.round(mid - w * 0.36); i <= mid + w * 0.36; i++) px(i, h, col[8]); mast(Math.round(mid), h + 1, 7);
  } else if (kind === 'spire') { // a needle with a round lookout near the top
    const cup = Math.round(h * 0.66), half = (j) => (j < h * 0.2 ? w * 0.2 + (w * 0.3) * (1 - j / (h * 0.2)) ** 2 : j < cup ? w * 0.2 * (1 - 0.35 * (j / cup)) : Math.max(0.4, w * 0.11 * (1 - (j - cup) / (h - cup))));
    for (let j = 0; j < h; j++) { const q = half(j), a = Math.round(mid - q), z = Math.round(mid + q); edge(a, z, j); for (let i = a; i <= z; i++) { if (j < h * 0.09 && Math.abs(i - mid) < w * 0.2) { px(i, j, power ? WARM[1] : col[0]); continue; } px(i, j, col[clamp(5.4 - ((i - mid) / (q + 0.5)) * 2.6 - (j % 5 === 0 ? 1.6 : 0))]); } if (j > h * 0.1 && j < cup && j % 3) px(Math.round(mid), j, power ? (j % 3 === 1 ? N.white : light) : col[1]); }
    const rx = w / 2 + 1.5; for (const [j, k, tone] of [[-3, 0.35, 2], [-2, 0.62, 3], [-1, 0.86, 4], [0, 1, 1], [1, 1, 1], [2, 0.94, 8], [3, 0.7, 7], [4, 0.45, 8]]) for (let i = Math.round(mid - rx * k); i <= Math.round(mid + rx * k); i++) px(i, cup + j, col[clamp(tone - (i > mid + rx * 0.4 ? 1 : 0))]);
    for (let i = Math.round(mid - rx + 1); i < mid + rx - 0.5; i += 2) { px(i, cup, dots[2]); px(i, cup + 1, power ? dots[0] : col[5]); } for (let i = Math.round(mid - rx); i <= mid + rx; i += 3) px(i, cup - 1, power ? light : col[6]); for (let j = cup + 7; j < h - 2; j += 4) { px(mid - 1, j, light); px(mid + 1, j, light); } px(mid, h, N.white); px(mid, h + 1, N.red);
  } else if (kind === 'fork') { // splits in two, like Bifidobacterium
    const split = Math.round(h * 0.42), arm = w / 2 - 3.2, off = (j) => { const u = Math.max(0, Math.min(1, (j - split) / 13)); return u * u * (3 - 2 * u) * arm; };
    for (let j = 0; j < h; j++) for (const s of j < split ? [0] : [-1, 1]) { const e = Math.max(0, j - (h - 3)), m = mid + s * off(j), q = (s ? 3 : 4.4) - e * 0.8, a = Math.round(m - q), z = Math.round(m + q); edge(a, z, j); for (let i = a; i <= z; i++) px(i, j, j % 4 === 0 ? col[clamp(3.4 - ((i - m) / q) * 1.8)] : col[clamp(5 - ((i - m) / q) * 3)]); if (j % 4 === 1 && j < h - 4) for (let i = a + 1; i < z; i += 2) window(i, j); if (power && s) px(s < 0 ? a : z, j, light); }
    for (const up of h > 60 ? [18, 32] : [15]) if (split + up < h - 4) for (let i = Math.round(mid - arm + 2); i <= mid + arm - 2; i++) { const j = split + up; px(i, j - 1, col[2]); px(i, j, i % 2 ? dots[2] : col[3]); px(i, j + 1, i % 2 ? dots[0] : col[3]); px(i, j + 2, col[8]); px(i, j + 3, GREEN[(i + id) % 2 ? 2 : 3]); if ((i + id) % 3 === 0) px(i, j + 4, GREEN[3]); }
    for (let i = Math.round(mid - 1); i <= mid + 1; i++) for (let j = 0; j < 3; j++) px(i, split + 3 + j, GREEN[1 + j]); for (const s of [-1, 1]) mast(Math.round(mid + s * arm), h - 1, s < 0 ? 8 : 5);
  } else if (kind === 'cells') { // a wall of glowing bubbles, like cells under a microscope
    for (let j = 0; j < h; j++) { const e = Math.max(0, j - (h - 6)), q = mid + Math.sin(j * 0.22 + id) * 0.9 - (e * e) / 9, a = Math.round(mid - q), z = Math.round(mid + q); edge(a, z, j); for (let i = a; i <= z; i++) { const row = Math.floor(j / 4), shift = i + (row % 2) * 2 + 40, cell = Math.floor(shift / 4), u = shift % 4, v = j % 4, n = noise(cell + id, row, 111); if (!u || !v || i === a || i === z) px(i, j, col[i > mid + w * 0.22 ? 4 : 6]); else { const lit = n < 0.2 + 0.62 * power, tint = [N.amber, N.pink, N.cyan, N.lime, WARM[2]][Math.floor(noise(cell, row, id + 112) * 5)]; px(i, j, lit ? (u === 1 && v === 3 ? N.white : mix(tint, col[3], v === 1 ? 0.35 : 0.08)) : dark); } } }
    plant(px2(px), Math.round(mid - 2), -(h - 1), id); mast(Math.round(mid + 3), h - 3, 6);
  } else if (kind === 'ring') { // a tower with a hole in the middle
    const r = w / 2, q = r + 5; for (let j = 0; j < 7; j++) for (let i = Math.round(mid - 5 + j * 0.3); i <= mid + 5 - j * 0.3; i++) px(i, j, j % 3 === 1 && i % 2 ? dots[0] : col[i < mid ? 5 : 3]);
    for (let j = 3; j <= q + r + 1; j++) for (let i = -1; i <= w; i++) { const dx = i - mid, dy = j - q, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / (Math.PI * 2) + 1; if (j > h + 3) continue; if (d > r + 0.9) continue; if (d > r) { px(i, j, col[0], 0.8); continue; } if (d < r * 0.46) { px(i, j, light, power ? (i + j) % 2 ? 0.5 : 0.32 : 0.08); continue; } if (d < r * 0.46 + 1.1) { px(i, j, power ? N.white : col[7]); continue; } const v = (d - r * 0.75) / (r * 0.26); px(i, j, d > r - 1 ? col[8 - (dx > 0 ? 3 : 0)] : col[clamp(5 - ((dx * 0.6 - dy * 0.8) / d) * v * 3)]); if (Math.abs(v) < 0.42 && (a * 22) % 1 < 0.5) px(i, j, noise(Math.floor(a * 22), Math.round(v * 2), id) < 0.25 + 0.6 * power ? dots[Math.floor(a * 22) % 3] : dark); }
  } else if (kind === 'terrace') { // steps with hanging gardens
    const level = 6, n = Math.floor(h / level); for (let k = 0; k < n; k++) { const inset = Math.floor((k * (w * 0.62)) / n / 2), a = inset, z = w - 1 - inset, from = k * level; box(a, z, from, from + level, 3); for (let i = a - 1; i <= z + 1; i++) { const g = noise(i + id, k, 113); px(i, from + level, GREEN[g > 0.6 ? 3 : 2]); if (g > 0.72) px(i, from + level + 1, GREEN[3]); if (g < 0.34) for (let q = 1; q < 2 + g * 8; q++) px(i, from + level - q, GREEN[q > 1 ? 1 : 2]); } if (k % 2 === 0 && k) plant(px2(px), k % 4 ? a : z, -(from + 1), id + k); }
    mast(Math.round(mid), n * level, 7);
  } else if (kind === 'slant') { // a sloping roof of solar cells
    const roof = (i) => Math.round(h - (w - 1 - i) * 0.9); for (let i = 0; i < w; i++) { const side = i > w - 4; for (let j = 0; j < roof(i); j++) px(i, j, j % 4 === 0 ? col[side ? 1 : 3] : side ? col[2] : i ? col[4] : col[6]); for (let q = 0; q < 4; q++) px(i, roof(i) + q - 2, q === 3 ? N.white : i % 3 === 0 || q === 0 ? hex('#0e2a66') : i % 3 === 1 ? hex('#3f8bff') : hex('#9fd2ff')); }
    for (let j = 1; j + 2 < roof(0); j += 4) for (let i = 1; i < w - 4; i += 2) window(i, j); for (let j = 0; j < roof(0); j++) px(-1, j, col[0], 0.7); for (let j = 0; j < h; j++) px(w, j, col[0], 0.7); if (h > 24) sign(1, Math.round(h * 0.2), 11);
  } else if (kind === 'dome') { // a garden under glass
    for (let j = 0; j < h; j++) { const q = (w / 2) * Math.sqrt(Math.max(0, 1 - ((j + 0.3) / h) ** 2)), a = Math.round(mid - q + 0.5), z = Math.round(mid + q - 0.5); edge(a, z, j); for (let i = a; i <= z; i++) { const v = (i - mid) / (q + 0.01), rib = Math.abs(((Math.asin(Math.max(-1, Math.min(1, v))) / 0.52 + 10) % 1) - 0.5) > 0.38; px(i, j, j < 1 ? (i % 3 ? N.amber : N.white) : noise(i + id, j, 114) < 0.5 * (1 - j / h) + 0.12 ? GREEN[j < 2 ? 1 : noise(i, j, 115) > 0.5 ? 2 : 3] : mix(col[2], hex('#0b3a4a'), 0.5)); if (rib || j % 4 === 3) px(i, j, col[8], 0.32); if (i === a || i === z || j === h - 1) px(i, j, col[7]); } }
    for (let k = 0; k < 4; k++) px(mid - w * 0.3 + k, h * 0.55 + k * 0.8, N.white, 0.8);
  } else if (kind === 'pod') { // a round hut with one big window
    for (let j = 0; j < h; j++) { const q = (w / 2) * Math.sqrt(Math.max(0, 1 - ((j - 1) / (h - 0.6)) ** 2)), a = Math.round(mid - q + 0.5), z = Math.round(mid + q - 0.5); edge(a, z, j); for (let i = a; i <= z; i++) px(i, j, col[clamp(4.6 - ((i - mid) / q) * 2.4 + (j / h) * 1.6)]); }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) px(Math.round(w * 0.2) + i, j, j === 3 ? col[7] : WARM[1]); const e = Math.round(w * 0.66); for (const [i, j, v] of [[0, 2, WARM[0]], [1, 2, WARM[1]], [0, 3, N.white], [1, 3, WARM[0]], [-1, 2, col[1]], [-1, 3, col[1]], [2, 2, col[1]], [2, 3, col[1]], [0, 1, col[1]], [1, 1, col[1]], [0, 4, col[1]], [1, 4, col[1]]]) px(e + i, j, v); for (let j = 0; j < 4; j++) px(mid + 1, h + j, j === 3 ? light : col[6]);
  } else if (kind === 'shop') { // a small shop with a striped roof and a sign
    box(0, w - 1, 0, h, 2); for (let i = 1; i < w - 2; i++) for (let j = 1; j < 4; j++) px(i, j, i > w * 0.55 && i < w * 0.55 + 2.5 ? (j === 3 ? col[7] : hex('#5a2a12')) : noise(i, j, id) > 0.72 ? light : power ? WARM[2] : WARM[1]); for (let i = -1; i <= w; i++) { px(i, 5, (i + 20) % 4 < 2 ? N.white : light); px(i, 4, (i + 20) % 4 < 2 ? hex('#c9c4e8') : mix(light, 0, 0.3)); if ((i + 20) % 4 === 1) px(i, 3, N.white, 0.6); }
    for (let i = 1; i < w - 1; i++) for (let j = h; j < h + 5; j++) px(i, j, j === h || j === h + 4 || i === 1 || i === w - 2 ? (power ? light : col[6]) : noise(i + id, j - h, 116) > 0.42 ? (power ? N.white : col[7]) : mix(light, 0, 0.75));
  } else if (kind === 'tank') { // glowing algae that make power from light
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = (i - mid) / (w / 2), cap = j < 2 || j > h - 3; if (j === h - 1 && Math.abs(v) > 0.7) continue; px(i, j, cap ? SK.glass[clamp(5.4 - v * 3)] : i === 0 || i === w - 1 ? SK.glass[5] : mix(ramp('#1f7a2a', '#3fb93a', '#8bf052', '#e6ff9a')[Math.max(0, Math.min(3, Math.round(1.8 - v * 1.5 + (noise(i, j, id) - 0.5))))], 0, 0.02)); if (!cap && Math.abs(v + 0.5) < 0.14) px(i, j, N.white, 0.7); } edge(0, w - 1, 0);
    for (let j = 0; j < h; j++) { px(-1, j, hex('#8bf052'), 0.35); px(w, j, hex('#8bf052'), 0.35); }
  }
}
const lerp2 = (a, b, t) => Math.round(a + (b - a) * t), px2 = (px) => (i, j, color, k) => px(i, -j, color, k); // lets a plant stand on a roof
